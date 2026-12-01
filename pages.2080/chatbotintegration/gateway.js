// gateway.js - Gateway Page Functionality

document.addEventListener('DOMContentLoaded', function() {
    // Get the proceed button
    const proceedBtn = document.getElementById('proceedToLoginBtn');
    
    // Add click event to proceed button
    if (proceedBtn) {
        proceedBtn.addEventListener('click', function() {
            // Show loading state
            const originalText = proceedBtn.innerHTML;
            proceedBtn.disabled = true;
            proceedBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Redirecting...';
            
            // Add a subtle animation to the button
            proceedBtn.style.transform = 'translateY(-1px)';
            
            // In a real application, this would redirect to the actual login page
            // For this demo, we'll redirect to login.html after a short delay
            setTimeout(() => {
                window.location.href = 'login.html';
            }, 1500);
        });
    }
    
    // Add enter key support to trigger the button
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && proceedBtn && !proceedBtn.disabled) {
            proceedBtn.click();
        }
    });
    
    // Add hover effect via JavaScript (fallback)
    if (proceedBtn) {
        proceedBtn.addEventListener('mouseenter', function() {
            if (!this.disabled) {
                this.style.boxShadow = '0 10px 30px rgba(92, 219, 60, 0.3)';
            }
        });
        
        proceedBtn.addEventListener('mouseleave', function() {
            if (!this.disabled) {
                this.style.boxShadow = '';
            }
        });
    }
    
    // Add a subtle animation to the lock icon
    const lockIcon = document.querySelector('.proceed-icon i');
    if (lockIcon) {
        // Add a pulsing animation
        setInterval(() => {
            lockIcon.style.transform = 'scale(1.05)';
            setTimeout(() => {
                lockIcon.style.transform = 'scale(1)';
            }, 500);
        }, 3000);
    }
});