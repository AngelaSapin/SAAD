// Chatbot Admin Authentication Helper
const ChatbotAuth = {
    // Check if user is logged in
    isLoggedIn() {
        return localStorage.getItem('chatbot_admin_logged_in') === 'true';
    },

    // Check session with server
    async checkSession() {
        try {
            const response = await fetch('../../api/chatbot-auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action: 'check' })
            });

            const data = await response.json();
            
            if (!data.authenticated) {
                this.logout();
                return false;
            }
            
            // Update user info in localStorage
            if (data.user) {
                localStorage.setItem('chatbot_admin_user', JSON.stringify(data.user));
            }
            
            return true;
        } catch (error) {
            console.error('Session check error:', error);
            return false;
        }
    },

    // Require authentication (redirect if not logged in)
    async requireAuth() {
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }

        const sessionValid = await this.checkSession();
        if (!sessionValid) {
            window.location.href = 'login.html';
            return false;
        }

        return true;
    },

    // Logout user
    async logout() {
        try {
            await fetch('../../api/chatbot-auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ action: 'logout' })
            });
        } catch (error) {
            console.error('Logout error:', error);
        }

        localStorage.removeItem('chatbot_admin_logged_in');
        localStorage.removeItem('chatbot_admin_user');
        window.location.href = 'login.html';
    },

    // Get current user info
    getUser() {
        const userStr = localStorage.getItem('chatbot_admin_user');
        try {
            return userStr ? JSON.parse(userStr) : null;
        } catch (e) {
            return null;
        }
    },

    // Initialize activity timeout refresh
    initActivityTimeout() {
        let activityTimer;
        
        // Reset timer on user activity
        const resetTimer = () => {
            clearTimeout(activityTimer);
            // Check session every 5 minutes
            activityTimer = setTimeout(() => {
                this.checkSession();
            }, 5 * 60 * 1000);
        };
        
        // Track user activity
        ['mousedown', 'keypress', 'scroll', 'touchstart'].forEach(event => {
            document.addEventListener(event, resetTimer, true);
        });
        
        resetTimer();
    }
};

// Initialize on page load
document.addEventListener('DOMContentLoaded', async () => {
    // Skip auth check on public pages
    const publicPages = ['login.html', 'signup.html', 'forgotpass.html', 'gateaway.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (publicPages.includes(currentPage)) {
        // Redirect to dashboard if already logged in
        if (currentPage !== 'gateaway.html' && ChatbotAuth.isLoggedIn()) {
            const valid = await ChatbotAuth.checkSession();
            if (valid) {
                window.location.href = 'dashboard.html';
            }
        }
        return;
    }
    
    // Require authentication for all other pages
    const authenticated = await ChatbotAuth.requireAuth();
    if (authenticated) {
        ChatbotAuth.initActivityTimeout();
        
        // Update user info in header if present
        const user = ChatbotAuth.getUser();
        if (user) {
            const userNameElement = document.querySelector('.user-name');
            const userRoleElement = document.querySelector('.user-role');
            const userAvatarElement = document.querySelector('.user-avatar');
            
            if (userNameElement) {
                userNameElement.textContent = user.fullName || 'User';
            }
            if (userRoleElement) {
                userRoleElement.textContent = user.role === 'admin' ? 'Chatbot Administrator' : 'Chatbot Manager';
            }
            if (userAvatarElement) {
                const initials = user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
                userAvatarElement.textContent = initials;
            }
        }
        
        // Setup logout button
        const logoutLink = document.querySelector('.nav-link[data-page="logout"]');
        if (logoutLink) {
            logoutLink.addEventListener('click', async (e) => {
                e.preventDefault();
                if (confirm('Are you sure you want to logout?')) {
                    await ChatbotAuth.logout();
                }
            });
        }
    }
});
