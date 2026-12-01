// Chatbot Admin Authentication Helper
const ChatbotAuth = {
    // Check if user is logged in (client-side flag only — always verify with server)
    isLoggedIn() {
        return localStorage.getItem('chatbot_admin_logged_in') === 'true';
    },

    // Check session with server
    async checkSession() {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

            const response = await fetch('../../api/chatbot-auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({ action: 'check' }),
                signal: controller.signal
            });

            clearTimeout(timeout);
            const data = await response.json();
            
            if (!data.authenticated) {
                this.clearLocal();
                return false;
            }
            
            // Update user info in localStorage
            if (data.user) {
                localStorage.setItem('chatbot_admin_user', JSON.stringify(data.user));
            }

            // Store CSRF token if provided
            if (data.csrf_token) {
                sessionStorage.setItem('csrf_token', data.csrf_token);
            }
            
            return true;
        } catch (error) {
            console.error('Session check error:', error.name, error.message);
            this.clearLocal();
            return false;
        }
    },

    // Clear local auth data without server call
    clearLocal() {
        localStorage.removeItem('chatbot_admin_logged_in');
        localStorage.removeItem('chatbot_admin_user');
        sessionStorage.removeItem('csrf_token');
    },

    // Require authentication — blocks page until verified
    async requireAuth() {
        // Fast pre-check: if no local flag, redirect immediately
        if (!this.isLoggedIn()) {
            window.location.href = 'login.html';
            return false;
        }

        // Server-side verification (overlay stays visible during this)
        const sessionValid = await this.checkSession();
        if (!sessionValid) {
            window.location.href = 'login.html';
            return false;
        }

        // Auth confirmed — remove loading overlay
        const overlay = document.getElementById('authLoadingOverlay');
        if (overlay) {
            overlay.style.transition = 'opacity 0.3s ease';
            overlay.style.opacity = '0';
            setTimeout(() => overlay.remove(), 300);
        }

        return true;
    },

    // Logout user
    async logout() {
        try {
            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 5000);
            await fetch('../../api/chatbot-auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                credentials: 'same-origin',
                body: JSON.stringify({ action: 'logout' }),
                signal: controller.signal
            });
            clearTimeout(timeout);
        } catch (error) {
            console.error('Logout error:', error.name);
        }

        this.clearLocal();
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

    // Get CSRF token for API calls
    getCsrfToken() {
        return sessionStorage.getItem('csrf_token') || '';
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
    const publicPages = ['login.html', 'signup.html', 'forgotpass.html', 'gateway.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (publicPages.includes(currentPage)) {
        // Redirect to dashboard if already logged in
        if (currentPage !== 'gateway.html' && ChatbotAuth.isLoggedIn()) {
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
        
        // Update user info in header if present (querySelectorAll to hit all instances)
        const user = ChatbotAuth.getUser();
        if (user) {
            document.querySelectorAll('.user-name').forEach(el => {
                el.textContent = user.fullName || 'User';
            });
            document.querySelectorAll('.user-role').forEach(el => {
                el.textContent = user.role === 'admin' ? 'Chatbot Administrator' : 'Chatbot Manager';
            });
            document.querySelectorAll('.user-avatar').forEach(el => {
                const initials = user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
                el.textContent = initials;
            });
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
