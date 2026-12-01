// Toast Notification System
class ToastNotification {
    constructor() {
        this.container = null;
        this.init();
    }

    init() {
        // Create toast container if it doesn't exist
        if (!document.querySelector('.toast-container')) {
            this.container = document.createElement('div');
            this.container.className = 'toast-container';
            document.body.appendChild(this.container);
        } else {
            this.container = document.querySelector('.toast-container');
        }
    }

    show(message, title = '', type = 'info', duration = 4000) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: 'fa-check-circle',
            error: 'fa-exclamation-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };

        toast.innerHTML = `
            <div class="toast-icon">
                <i class="fas ${icons[type]}"></i>
            </div>
            <div class="toast-content">
                ${title ? `<div class="toast-title">${title}</div>` : ''}
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add close functionality
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            this.remove(toast);
        });

        this.container.appendChild(toast);

        // Auto remove after duration
        if (duration > 0) {
            setTimeout(() => {
                this.remove(toast);
            }, duration);
        }

        return toast;
    }

    remove(toast) {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 300);
    }

    success(message, title = 'Success') {
        return this.show(message, title, 'success');
    }

    error(message, title = 'Error') {
        return this.show(message, title, 'error');
    }

    warning(message, title = 'Warning') {
        return this.show(message, title, 'warning');
    }

    info(message, title = 'Info') {
        return this.show(message, title, 'info');
    }
}

// Add slideOutRight animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Create global instance
window.Toast = new ToastNotification();

// Helper function for showing credentials modal
function showCredentialsModal() {
    let modal = document.getElementById('credentialsModal');
    
    if (!modal) {
        // Create modal if it doesn't exist
        modal = document.createElement('div');
        modal.id = 'credentialsModal';
        modal.className = 'credentials-modal';
        modal.innerHTML = `
            <div class="credentials-content">
                <button class="toast-close" onclick="hideCredentialsModal()" style="position: absolute; top: 16px; right: 16px; background: none; border: none; font-size: 20px; cursor: pointer; color: #999;">
                    <i class="fas fa-times"></i>
                </button>
                <div class="credentials-header">
                    <i class="fas fa-key"></i>
                    <h3>Default Login Credentials</h3>
                </div>
                <div class="credentials-field">
                    <label>Email Address</label>
                    <div class="credentials-value">
                        <span>admin@spist.edu.ph</span>
                        <button class="copy-btn" onclick="copyToClipboard('admin@spist.edu.ph', this)">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                </div>
                <div class="credentials-field">
                    <label>Password</label>
                    <div class="credentials-value">
                        <span>admin123</span>
                        <button class="copy-btn" onclick="copyToClipboard('admin123', this)">
                            <i class="fas fa-copy"></i> Copy
                        </button>
                    </div>
                </div>
                <div style="background: #fff3cd; padding: 12px; border-radius: 8px; margin-top: 16px; border: 1px solid #ffc107;">
                    <i class="fas fa-exclamation-triangle" style="color: #856404; margin-right: 8px;"></i>
                    <span style="font-size: 13px; color: #856404;">For demo purposes only. Change password after first login.</span>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    
    modal.classList.add('show');
    
    // Close on outside click
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            hideCredentialsModal();
        }
    });
}

function hideCredentialsModal() {
    const modal = document.getElementById('credentialsModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<i class="fas fa-check"></i> Copied!';
        button.style.background = '#4CAF50';
        
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.style.background = '';
        }, 2000);
        
        Toast.success(`${text} copied to clipboard!`, 'Copied');
    }).catch(err => {
        Toast.error('Failed to copy to clipboard', 'Error');
    });
}

// Password strength checker
function checkPasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (password.length >= 12) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    if (strength <= 2) return 'weak';
    if (strength <= 4) return 'medium';
    return 'strong';
}

function showPasswordStrength(inputElement, strengthElement) {
    const password = inputElement.value;
    
    if (!password) {
        strengthElement.classList.remove('show');
        return;
    }
    
    strengthElement.classList.add('show');
    const strength = checkPasswordStrength(password);
    const bar = strengthElement.querySelector('.password-strength-bar');
    const text = strengthElement.querySelector('.password-strength-text');
    
    bar.className = 'password-strength-bar ' + strength;
    
    const messages = {
        weak: 'Weak password - Add more characters and mix',
        medium: 'Medium strength - Consider adding symbols',
        strong: 'Strong password!'
    };
    
    if (text) {
        text.textContent = messages[strength];
    }
}
