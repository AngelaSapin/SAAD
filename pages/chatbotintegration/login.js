// login.js - Login Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');
    const passwordInput = document.getElementById('password');
    
    // Toggle password visibility
    if (toggleLoginPassword && passwordInput) {
        toggleLoginPassword.addEventListener('click', function(e) {
            e.stopPropagation();
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            const icon = this.querySelector('i') || this;
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    }
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form values
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const rememberCheckbox = document.getElementById('remember');
            
            // Show loading state
            const originalText = loginBtn.innerHTML;
            loginBtn.disabled = true;
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            
            try {
                // Real API call
                const response = await fetch('../../api/chatbot-auth.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        action: 'login',
                        email: username,
                        password: password
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Save to localStorage
                    localStorage.setItem('chatbot_admin_logged_in', 'true');
                    localStorage.setItem('chatbot_admin_user', JSON.stringify(data.user));
                    
                    // Store CSRF token
                    if (data.csrf_token) {
                        sessionStorage.setItem('csrf_token', data.csrf_token);
                    }
                    
                    // Save username if remember me is checked
                    if (rememberCheckbox.checked) {
                        localStorage.setItem('spist_username', username);
                        localStorage.setItem('spist_remember', 'true');
                    } else {
                        localStorage.removeItem('spist_username');
                        localStorage.removeItem('spist_remember');
                    }
                    
                    // Show success toast
                    Toast.success('Login successful! Redirecting to dashboard...', 'Welcome Back!');
                    
                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 800);
                } else {
                    Toast.error(data.message || 'Invalid email or password. Please try again.', 'Login Failed');
                    loginBtn.disabled = false;
                    loginBtn.innerHTML = originalText;
                }
            } catch (error) {
                console.error('Login error:', error);
                Toast.error('Unable to connect to server. Please check your connection and try again.', 'Connection Error');
                loginBtn.disabled = false;
                loginBtn.innerHTML = originalText;
            }
        });
    }
    
    // UPDATED: Forgot Password - Redirect to forgotpass.html
    const forgotPasswordLink = document.querySelector('.lg-forgot') || document.querySelector('.forgot-password');
    if (forgotPasswordLink) {
        forgotPasswordLink.addEventListener('click', function(e) {
            e.preventDefault();
            // Redirect to forgot password page
            window.location.href = 'forgotpass.html';
        });
    }
    
    // Remember me functionality
    const rememberCheckbox = document.getElementById('remember');
    const usernameInput = document.getElementById('username');
    
    // Load saved credentials if "Remember me" was checked
    const savedUsername = localStorage.getItem('spist_username');
    const savedRemember = localStorage.getItem('spist_remember');
    
    if (savedRemember === 'true' && savedUsername) {
        usernameInput.value = savedUsername;
        rememberCheckbox.checked = true;
    }
    
    // Add enter key support
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !loginBtn.disabled) {
            loginForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // Add hover effect to login button
    if (loginBtn) {
        loginBtn.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.boxShadow = '0 10px 30px rgba(28, 110, 31, 0.3)';
            }
        });
        
        loginBtn.addEventListener('mouseleave', function() {
            if (!this.disabled) {
                this.style.boxShadow = '';
            }
        });
    }
    
    // Add focus effects for better accessibility
    const inputs = document.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.borderRadius = '5px';
            this.parentElement.style.boxShadow = '0 0 0 3px rgba(28, 110, 31, 0.1)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.boxShadow = '';
        });
    });
});