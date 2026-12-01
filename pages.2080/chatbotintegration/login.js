// login.js - Login Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const googleLoginBtn = document.getElementById('googleLoginBtn');
    const toggleLoginPassword = document.getElementById('toggleLoginPassword');
    const passwordInput = document.getElementById('password');
    
    // Toggle password visibility
    if (toggleLoginPassword && passwordInput) {
        toggleLoginPassword.addEventListener('click', function(e) {
            e.stopPropagation();
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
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
    
    // Google Sign In functionality
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', function() {
            // Show loading state
            const originalText = googleLoginBtn.innerHTML;
            googleLoginBtn.disabled = true;
            googleLoginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Redirecting to Google...';
            
            // Simulate Google authentication redirect
            setTimeout(() => {
                // In a real application, this would redirect to Google OAuth
                // For demo purposes, we'll show an alert and simulate the process
                alert('Redirecting to Google Authentication...\n\nIn production, this would open Google OAuth login.');
                
                // Simulate successful Google login
                const confirmed = confirm('Would you like to simulate a successful Google login? (Demo)\n\nClick OK to simulate login with your Google account.');
                
                if (confirmed) {
                    // Prompt for email in demo mode
                    const googleEmail = prompt('Enter your Google email address (for demo purposes):', 'user@spist.edu.ph');
                    
                    if (googleEmail) {
                        if (googleEmail.includes('@spist.edu.ph')) {
                            alert(`Successfully authenticated with Google as:\n${googleEmail}\n\n(Simulated - In production, this would complete OAuth flow)`);
                            
                            // Optionally auto-fill the email field
                            document.getElementById('username').value = googleEmail;
                            
                            // Focus on password field
                            document.getElementById('password').focus();
                        } else {
                            alert('For SPIST Administration System, please use a @spist.edu.ph Google account.');
                        }
                    }
                }
                
                // Reset button state
                googleLoginBtn.disabled = false;
                googleLoginBtn.innerHTML = originalText;
            }, 1500);
        });
    }
    
    // UPDATED: Forgot Password - Redirect to forgotpass.html
    const forgotPasswordLink = document.querySelector('.forgot-password');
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
    
    // Add hover effect to Google button
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.boxShadow = '0 10px 30px rgba(66, 133, 244, 0.3)';
            }
        });
        
        googleLoginBtn.addEventListener('mouseleave', function() {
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