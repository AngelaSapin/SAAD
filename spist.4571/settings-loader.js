// ========================================
// SPIST Site Settings Loader
// Loads admin-managed settings and applies them to the page
// Include this script on all public pages
// ========================================

(function() {
    'use strict';

    const SPISTSettings = {
        apiUrl: null,
        settings: null,
        
        init: async function() {
            this.apiUrl = this.getApiUrl();
            await this.loadSettings();
            this.applySettings();
        },
        
        getApiUrl: function() {
            const path = window.location.pathname;
            if (path.includes('/spist/')) {
                return '../api/public-settings.php';
            } else if (path.includes('/pages/')) {
                return '../api/public-settings.php';
            } else if (path.includes('/gallery_section_')) {
                return '../api/public-settings.php';
            } else if (path.includes('/anabu/') || path.includes('/carsadangbago/')) {
                return '../api/public-settings.php';
            } else {
                return 'api/public-settings.php';
            }
        },
        
        loadSettings: async function() {
            try {
                const response = await fetch(this.apiUrl);
                if (response.ok) {
                    const data = await response.json();
                    if (data.success) {
                        this.settings = data.settings;
                        // Cache settings in sessionStorage for faster subsequent loads
                        sessionStorage.setItem('spistSettings', JSON.stringify(this.settings));
                        sessionStorage.setItem('spistSettingsTime', Date.now().toString());
                    }
                }
            } catch (error) {
                console.warn('Could not load site settings:', error);
                // Try to use cached settings
                const cached = sessionStorage.getItem('spistSettings');
                if (cached) {
                    this.settings = JSON.parse(cached);
                }
            }
        },
        
        applySettings: function() {
            if (!this.settings) return;
            
            // Check maintenance mode
            if (this.settings.features?.maintenanceMode) {
                this.showMaintenanceBanner(this.settings.features.maintenanceMessage);
            }
            
            // Apply contact info to footer
            this.updateFooterContact();
            
            // Apply social links
            this.updateSocialLinks();
            
            // Apply colors (CSS variables)
            this.applyColors();
            
            // Handle feature toggles
            this.handleFeatureToggles();
        },
        
        showMaintenanceBanner: function(message) {
            // Don't show on admin pages
            if (window.location.pathname.includes('admin')) return;
            
            const banner = document.createElement('div');
            banner.className = 'maintenance-banner';
            banner.innerHTML = `
                <div class="maintenance-content">
                    <i class="fas fa-tools"></i>
                    <span>${message || 'Site is under maintenance'}</span>
                    <button class="close-banner" onclick="this.parentElement.parentElement.remove()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            banner.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                background: linear-gradient(135deg, #f39c12, #e67e22);
                color: white;
                padding: 10px 20px;
                text-align: center;
                z-index: 10000;
                font-family: 'Poppins', sans-serif;
            `;
            document.body.insertBefore(banner, document.body.firstChild);
            
            // Adjust body margin
            document.body.style.marginTop = banner.offsetHeight + 'px';
        },
        
        updateFooterContact: function() {
            const general = this.settings.general;
            if (!general) return;
            
            // Update email
            const emailElements = document.querySelectorAll('[data-setting="email"], .footer-email, .contact-email');
            emailElements.forEach(el => {
                if (general.contactEmail) {
                    el.textContent = general.contactEmail;
                    if (el.tagName === 'A') {
                        el.href = 'mailto:' + general.contactEmail;
                    }
                }
            });
            
            // Update phone
            const phoneElements = document.querySelectorAll('[data-setting="phone"], .footer-phone, .contact-phone');
            phoneElements.forEach(el => {
                if (general.contactPhone) {
                    el.textContent = general.contactPhone;
                    if (el.tagName === 'A') {
                        el.href = 'tel:' + general.contactPhone.replace(/[^0-9+]/g, '');
                    }
                }
            });
            
            // Update address
            const addressElements = document.querySelectorAll('[data-setting="address"], .footer-address, .contact-address');
            addressElements.forEach(el => {
                if (general.address) {
                    el.textContent = general.address;
                }
            });
        },
        
        updateSocialLinks: function() {
            const social = this.settings.social;
            if (!social) return;
            
            // Update social links by platform
            Object.keys(social).forEach(platform => {
                const url = social[platform];
                if (url) {
                    const links = document.querySelectorAll(`[data-social="${platform}"], .social-${platform}, a[href*="${platform}.com"]`);
                    links.forEach(link => {
                        link.href = url;
                        link.style.display = '';
                    });
                } else {
                    // Hide empty social links
                    const links = document.querySelectorAll(`[data-social="${platform}"]`);
                    links.forEach(link => {
                        link.style.display = 'none';
                    });
                }
            });
        },
        
        applyColors: function() {
            const appearance = this.settings.appearance;
            if (!appearance) return;
            
            const root = document.documentElement;
            
            if (appearance.primaryColor) {
                root.style.setProperty('--primary-color', appearance.primaryColor);
                root.style.setProperty('--primary', appearance.primaryColor);
            }
            if (appearance.secondaryColor) {
                root.style.setProperty('--secondary-color', appearance.secondaryColor);
                root.style.setProperty('--secondary', appearance.secondaryColor);
            }
            if (appearance.accentColor) {
                root.style.setProperty('--accent-color', appearance.accentColor);
                root.style.setProperty('--accent', appearance.accentColor);
            }
        },
        
        handleFeatureToggles: function() {
            const features = this.settings.features;
            if (!features) return;
            
            // Toggle chatbot widget
            if (!features.enableChatbot) {
                const chatbotWidget = document.querySelector('.chatbot-widget, #chatbotWidget');
                if (chatbotWidget) {
                    chatbotWidget.style.display = 'none';
                }
            }
            
            // Toggle calendar widget
            if (!features.enableCalendar) {
                const calendarWidget = document.querySelector('.calendar-widget, #calendarWidget, .events-widget');
                if (calendarWidget) {
                    calendarWidget.style.display = 'none';
                }
            }
            
            // Toggle newsletter
            if (!features.enableNewsletter) {
                const newsletterSection = document.querySelector('.newsletter-section, #newsletterSection');
                if (newsletterSection) {
                    newsletterSection.style.display = 'none';
                }
            }
        },
        
        // Helper to get a specific setting
        get: function(path) {
            if (!this.settings) return null;
            
            const parts = path.split('.');
            let current = this.settings;
            
            for (const part of parts) {
                if (current[part] === undefined) return null;
                current = current[part];
            }
            
            return current;
        }
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            SPISTSettings.init();
        });
    } else {
        SPISTSettings.init();
    }
    
    // Expose for custom usage
    window.SPISTSettings = SPISTSettings;
})();
