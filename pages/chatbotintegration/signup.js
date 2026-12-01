// signup.js - Sign Up Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const signupBtn = document.getElementById('signupBtn');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const passwordMatch = document.getElementById('passwordMatch');
    const togglePassword = document.getElementById('togglePassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');

    // Eye toggle functionality for password field
    if (togglePassword) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // Eye toggle functionality for confirm password field
    if (toggleConfirmPassword) {
        toggleConfirmPassword.addEventListener('click', function() {
            const type = confirmPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            confirmPasswordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }

    // Password strength meter
    const strengthContainer = document.getElementById('passwordStrength');
    if (passwordInput && strengthContainer && typeof showPasswordStrength === 'function') {
        passwordInput.addEventListener('input', () => showPasswordStrength(passwordInput, strengthContainer));
    }

    // Check if passwords match
    function checkPasswordMatch() {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        if (password && confirmPassword) {
            if (password === confirmPassword) {
                passwordMatch.style.display = 'flex';
                confirmPasswordInput.style.borderColor = '#4caf50';
            } else {
                passwordMatch.style.display = 'none';
                confirmPasswordInput.style.borderColor = '#ff4444';
            }
        } else {
            passwordMatch.style.display = 'none';
        }
    }

    // Event listeners for password fields
    passwordInput.addEventListener('input', checkPasswordMatch);
    confirmPasswordInput.addEventListener('input', checkPasswordMatch);

    // Form submission
    if (signupForm) {
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form values
            const fullName = document.getElementById('fullName').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const termsAccepted = document.getElementById('terms').checked;
            
            // Validate SPIST email
            if (!email.endsWith('@spist.edu.ph')) {
                Toast.error('Please use your official SPIST email address.', 'Invalid Email');
                return;
            }
            
            // Validate password match
            if (password !== confirmPassword) {
                Toast.error('The passwords you entered do not match. Please try again.', 'Password Mismatch');
                confirmPasswordInput.focus();
                return;
            }
            
            // Validate password length
            if (password.length < 8) {
                Toast.error('Your password must be at least 8 characters long.', 'Password Too Short');
                passwordInput.focus();
                return;
            }
            
            // Validate terms acceptance
            if (!termsAccepted) {
                Toast.warning('Please accept the Terms of Service and Privacy Policy to continue.', 'Terms Required');
                return;
            }
            
            // Show loading state
            const originalText = signupBtn.innerHTML;
            signupBtn.disabled = true;
            signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
            
            try {
                // Real API call
                const response = await fetch('../../api/chatbot-auth.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 'signup',
                        fullName: fullName,
                        email: email,
                        password: password
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Reset form
                    signupForm.reset();
                    signupBtn.disabled = false;
                    signupBtn.innerHTML = originalText;
                    passwordMatch.style.display = 'none';
                    
                    // Show success toast
                    Toast.success('Your account has been created successfully! Redirecting to login...', 'Account Created!');
                    
                    // Redirect to login after delay
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                    
                } else {
                    Toast.error(data.message || 'Failed to create account. Please try again.', 'Signup Failed');
                    signupBtn.disabled = false;
                    signupBtn.innerHTML = originalText;
                }
                
            } catch (error) {
                console.error('Signup error:', error);
                Toast.error('Unable to connect to server. Please check your connection.', 'Connection Error');
                signupBtn.disabled = false;
                signupBtn.innerHTML = originalText;
            }
        });
    }
    
    // Terms link functionality — open modal
    const termsLinks = document.querySelectorAll('.terms-link');
    termsLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const modal = document.getElementById('tosModal');
            if (modal) modal.style.display = 'flex';
        });
    });
    
    // Add enter key support
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !signupBtn.disabled) {
            signupForm.dispatchEvent(new Event('submit'));
        }
    });
    
    // Add hover effects
    if (signupBtn) {
        signupBtn.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.boxShadow = '0 10px 30px rgba(28, 110, 31, 0.3)';
            }
        });
        
        signupBtn.addEventListener('mouseleave', function() {
            if (!this.disabled) {
                this.style.boxShadow = '';
            }
        });
    }
    
    // Add focus effects for accessibility
    const inputs = document.querySelectorAll('input[type="text"], input[type="email"], input[type="password"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.boxShadow = '0 0 0 3px rgba(28, 110, 31, 0.1)';
        });
        
        input.addEventListener('blur', function() {
            this.style.boxShadow = '';
        });
    });
});