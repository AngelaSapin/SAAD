// ========================================
// SPIST Analytics Tracker
// Tracks page views and sends to admin dashboard
// Include this script on all public pages
// ========================================

(function() {
    'use strict';

    const SPISTAnalytics = {
        apiUrl: null,
        visitorId: null,
        
        init: function() {
            // Determine API URL based on current page location
            this.apiUrl = this.getApiUrl();
            
            // Get or create visitor ID
            this.visitorId = this.getOrCreateVisitorId();
            
            // Track page view on load
            this.trackPageView();
            
            // Track time on page
            this.setupTimeTracking();
        },
        
        getApiUrl: function() {
            const path = window.location.pathname;
            if (path.includes('/spist/')) {
                return '../api/public-analytics.php';
            } else if (path.includes('/pages/')) {
                return '../api/public-analytics.php';
            } else if (path.includes('/gallery_section_')) {
                return '../api/public-analytics.php';
            } else if (path.includes('/anabu/') || path.includes('/carsadangbago/')) {
                return '../api/public-analytics.php';
            } else {
                return 'api/public-analytics.php';
            }
        },
        
        getOrCreateVisitorId: function() {
            let visitorId = localStorage.getItem('spistVisitorId');
            if (!visitorId) {
                visitorId = 'v_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
                localStorage.setItem('spistVisitorId', visitorId);
            }
            return visitorId;
        },
        
        trackPageView: function() {
            const data = {
                action: 'pageview',
                page: this.getPageName(),
                visitorId: this.visitorId,
                referrer: document.referrer || '',
                userAgent: navigator.userAgent
            };
            
            this.sendToApi(data);
        },
        
        getPageName: function() {
            let path = window.location.pathname;
            
            // Clean up the path
            path = path.replace(/^\/+|\/+$/g, ''); // Remove leading/trailing slashes
            
            if (path === '' || path === 'spist' || path === 'spist/index.html') {
                return 'Home';
            }
            
            // Extract meaningful page name
            if (path.includes('news.html')) return 'News';
            if (path.includes('admissions.html')) return 'Admissions';
            if (path.includes('contact.html')) return 'Contact';
            if (path.includes('careers.html')) return 'Careers';
            if (path.includes('about.html')) return 'About';
            if (path.includes('article.html')) return 'Article';
            if (path.includes('search.html')) return 'Search';
            if (path.includes('chatbot.html')) return 'Chatbot';
            if (path.includes('alumni.html')) return 'Alumni';
            if (path.includes('gallery_section_anabu')) return 'Gallery - Anabu';
            if (path.includes('gallery_section_carbag')) return 'Gallery - Carsadang Bago';
            if (path.includes('anabu')) return 'Anabu Campus';
            if (path.includes('carsadangbago')) return 'Carsadang Bago Campus';
            if (path.includes('brochure')) return 'Brochure';
            
            // Return the path as-is if no match
            return path;
        },
        
        trackEvent: function(eventName, eventData) {
            const data = {
                action: 'event',
                event: eventName,
                data: eventData || {},
                visitorId: this.visitorId
            };
            
            this.sendToApi(data);
        },
        
        setupTimeTracking: function() {
            // Track when user leaves the page
            let startTime = Date.now();
            
            window.addEventListener('beforeunload', () => {
                const timeSpent = Math.round((Date.now() - startTime) / 1000);
                
                // Only track if user spent more than 5 seconds
                if (timeSpent > 5) {
                    // Use sendBeacon for reliable tracking on page unload
                    if (navigator.sendBeacon) {
                        const data = {
                            action: 'event',
                            event: 'time_on_page',
                            data: {
                                page: this.getPageName(),
                                seconds: timeSpent
                            },
                            visitorId: this.visitorId
                        };
                        navigator.sendBeacon(this.apiUrl, JSON.stringify(data));
                    }
                }
            });
        },
        
        sendToApi: function(data) {
            // Use fetch with keepalive for better reliability
            fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data),
                keepalive: true
            }).catch(function(error) {
                // Silently fail - analytics should not break the site
                console.debug('Analytics tracking failed:', error);
            });
        }
    };

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            SPISTAnalytics.init();
        });
    } else {
        SPISTAnalytics.init();
    }
    
    // Expose for custom event tracking
    window.SPISTAnalytics = SPISTAnalytics;
})();
