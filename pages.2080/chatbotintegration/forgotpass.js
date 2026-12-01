// forgotpass.js - Forgot Password Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    const forgotPassForm = document.getElementById('forgotPassForm');
    const resetBtn = document.getElementById('resetBtn');
    const successMessage = document.getElementById('successMessage');

    // Form submission
    if (forgotPassForm) {
        forgotPassForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form values
            const email = document.getElementById('email').value;
            
            // Validate SPIST email
            if (!email.endsWith('@spist.edu.ph')) {
                Toast.error('Please use your official SPIST email address.', 'Invalid Email');
                return;
            }
            
            // Show loading state
            const originalText = resetBtn.innerHTML;
            resetBtn.disabled = true;
            resetBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending Reset Link...';
            
            try {
                // Real API call
                const response = await fetch('../../api/chatbot-auth.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        action: 'forgot-password',
                        email: email
                    })
                });
                
                const data = await response.json();
                
                if (data.success) {
                    // Show success message
                    successMessage.style.display = 'flex';
                    successMessage.style.animation = 'slideDown 0.3s ease';
                    
                    // Also show toast
                    Toast.success('Password reset instructions have been sent to your email.', 'Email Sent!');
                    
                    // Reset form
                    forgotPassForm.reset();
                    resetBtn.disabled = false;
                    resetBtn.innerHTML = originalText;
                } else {
                    Toast.error(data.message || 'Failed to send reset email.', 'Error');
                    resetBtn.disabled = false;
                    resetBtn.innerHTML = originalText;
                }
                
            } catch (error) {
                console.error('Forgot password error:', error);
                Toast.error('Unable to connect to server. Please try again.', 'Connection Error');
                resetBtn.disabled = false;
                resetBtn.innerHTML = originalText;
            }
        });
    }
    
    // NEW: Handle back to login text click (not a link)
    const backToLoginText = document.querySelector('.back-to-login-text');
    if (backToLoginText) {
        // Make it look and behave like a link
        backToLoginText.style.cursor = 'pointer';
        backToLoginText.style.color = '#1c6e1f';
        backToLoginText.style.display = 'inline-block';
        backToLoginText.style.textDecoration = 'none'; // No underline by default
        
        // Click functionality
        backToLoginText.addEventListener('click', function() {
            window.location.href = 'login.html';
        });
        
        // Add underline on hover
        backToLoginText.addEventListener('mouseenter', function() {
            this.style.textDecoration = 'underline';
        });
        
        backToLoginText.addEventListener('mouseleave', function() {
            this.style.textDecoration = 'none';
        });
    }
    
    // Handle back to portal link click
    const backToPortal = document.getElementById('backToPortal');
    if (backToPortal) {
        backToPortal.addEventListener('click', function(e) {
            e.preventDefault();
            window.location.href = 'gateaway.html';
        });
    }
    
    // Add hover effects
    if (resetBtn) {
        resetBtn.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.boxShadow = '0 10px 30px rgba(28, 110, 31, 0.3)';
            }
        });
        
        resetBtn.addEventListener('mouseleave', function() {
            if (!this.disabled) {
                this.style.boxShadow = '';
            }
        });
    }
    
    // Add focus effects for accessibility
    const inputs = document.querySelectorAll('input[type="email"]');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.style.boxShadow = '0 0 0 3px rgba(28, 110, 31, 0.1)';
        });
        
        input.addEventListener('blur', function() {
            this.style.boxShadow = '';
        });
    });
    
    // Add enter key support
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && !resetBtn.disabled) {
            forgotPassForm.dispatchEvent(new Event('submit'));
        }
    });
});