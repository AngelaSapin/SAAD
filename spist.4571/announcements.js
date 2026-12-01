// ========================================
// SPIST Announcement Banner System
// Displays admin-managed broadcasts on main site
// ========================================

class SPISTAnnouncements {
    constructor() {
        this.apiUrl = this.getApiUrl();
        this.broadcasts = [];
        this.dismissedIds = this.getDismissedIds();
        this.init();
    }

    getApiUrl() {
        const path = window.location.pathname;
        if (path.includes('/spist/') || path.includes('/pages/') || 
            path.includes('/gallery_section_') || path.includes('/anabu/') || 
            path.includes('/carsadangbago/')) {
            return '../api/public-broadcasts.php';
        }
        return 'api/public-broadcasts.php';
    }

    getDismissedIds() {
        try {
            const dismissed = localStorage.getItem('spistDismissedBroadcasts');
            return dismissed ? JSON.parse(dismissed) : [];
        } catch {
            return [];
        }
    }

    saveDismissedIds() {
        localStorage.setItem('spistDismissedBroadcasts', JSON.stringify(this.dismissedIds));
    }

    async init() {
        await this.loadBroadcasts();
        this.renderBanners();
    }

    async loadBroadcasts() {
        try {
            const response = await fetch(this.apiUrl);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    // Filter out dismissed and inactive broadcasts
                    this.broadcasts = (data.broadcasts || []).filter(b => 
                        b.active && !this.dismissedIds.includes(b.id)
                    );
                }
            }
        } catch (error) {
            console.debug('Could not load broadcasts:', error);
        }
    }

    renderBanners() {
        if (this.broadcasts.length === 0) return;

        // Create container for announcements
        let container = document.getElementById('spistAnnouncementContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'spistAnnouncementContainer';
            container.className = 'announcement-container';
            document.body.insertBefore(container, document.body.firstChild);
        }

        // Render each broadcast
        container.innerHTML = this.broadcasts.map(broadcast => {
            const typeClass = this.getTypeClass(broadcast.type);
            const icon = this.getTypeIcon(broadcast.type);
            
            return `
                <div class="announcement-banner ${typeClass}" data-id="${broadcast.id}">
                    <div class="announcement-content">
                        <i class="${icon}"></i>
                        <div class="announcement-text">
                            <strong>${broadcast.title || ''}</strong>
                            <span>${broadcast.message}</span>
                        </div>
                        ${broadcast.link ? `
                            <a href="${broadcast.link}" class="announcement-link">
                                Learn More <i class="fas fa-arrow-right"></i>
                            </a>
                        ` : ''}
                    </div>
                    <button class="announcement-dismiss" onclick="spistAnnouncements.dismiss(${broadcast.id})" title="Dismiss">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }).join('');

        // Add styles if not present
        this.injectStyles();
    }

    getTypeClass(type) {
        const classes = {
            'info': 'banner-info',
            'warning': 'banner-warning',
            'urgent': 'banner-urgent',
            'success': 'banner-success',
            'event': 'banner-event'
        };
        return classes[type] || 'banner-info';
    }

    getTypeIcon(type) {
        const icons = {
            'info': 'fas fa-info-circle',
            'warning': 'fas fa-exclamation-triangle',
            'urgent': 'fas fa-bell',
            'success': 'fas fa-check-circle',
            'event': 'fas fa-calendar-alt'
        };
        return icons[type] || 'fas fa-bullhorn';
    }

    dismiss(id) {
        this.dismissedIds.push(id);
        this.saveDismissedIds();
        
        const banner = document.querySelector(`.announcement-banner[data-id="${id}"]`);
        if (banner) {
            banner.style.animation = 'slideUp 0.3s ease-out forwards';
            setTimeout(() => banner.remove(), 300);
        }
    }

    injectStyles() {
        if (document.getElementById('spistAnnouncementStyles')) return;

        const styles = document.createElement('style');
        styles.id = 'spistAnnouncementStyles';
        styles.textContent = `
            .announcement-container {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                z-index: 9999;
                display: flex;
                flex-direction: column;
            }

            .announcement-banner {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 12px 20px;
                font-family: 'Poppins', sans-serif;
                animation: slideDown 0.3s ease-out;
            }

            @keyframes slideDown {
                from { transform: translateY(-100%); opacity: 0; }
                to { transform: translateY(0); opacity: 1; }
            }

            @keyframes slideUp {
                from { transform: translateY(0); opacity: 1; }
                to { transform: translateY(-100%); opacity: 0; }
            }

            .announcement-content {
                display: flex;
                align-items: center;
                gap: 12px;
                flex: 1;
            }

            .announcement-content > i {
                font-size: 1.2rem;
            }

            .announcement-text {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                align-items: center;
            }

            .announcement-text strong {
                font-weight: 600;
            }

            .announcement-link {
                display: inline-flex;
                align-items: center;
                gap: 4px;
                padding: 4px 12px;
                background: rgba(255,255,255,0.2);
                border-radius: 20px;
                text-decoration: none;
                font-size: 0.85rem;
                font-weight: 500;
                transition: background 0.2s;
            }

            .announcement-link:hover {
                background: rgba(255,255,255,0.3);
            }

            .announcement-dismiss {
                background: transparent;
                border: none;
                cursor: pointer;
                padding: 8px;
                opacity: 0.7;
                transition: opacity 0.2s;
            }

            .announcement-dismiss:hover {
                opacity: 1;
            }

            /* Color themes */
            .banner-info {
                background: linear-gradient(135deg, #2196F3, #1976D2);
                color: white;
            }

            .banner-warning {
                background: linear-gradient(135deg, #FF9800, #F57C00);
                color: white;
            }

            .banner-urgent {
                background: linear-gradient(135deg, #f44336, #d32f2f);
                color: white;
            }

            .banner-success {
                background: linear-gradient(135deg, #4CAF50, #388E3C);
                color: white;
            }

            .banner-event {
                background: linear-gradient(135deg, #9C27B0, #7B1FA2);
                color: white;
            }

            .banner-info .announcement-link,
            .banner-warning .announcement-link,
            .banner-urgent .announcement-link,
            .banner-success .announcement-link,
            .banner-event .announcement-link {
                color: white;
            }

            .banner-info .announcement-dismiss,
            .banner-warning .announcement-dismiss,
            .banner-urgent .announcement-dismiss,
            .banner-success .announcement-dismiss,
            .banner-event .announcement-dismiss {
                color: white;
            }

            /* Adjust body margin when banners are shown */
            body.has-announcements {
                padding-top: var(--announcement-height, 50px);
            }

            @media (max-width: 768px) {
                .announcement-content {
                    flex-wrap: wrap;
                }
                .announcement-text {
                    flex-direction: column;
                    align-items: flex-start;
                    gap: 4px;
                }
            }
        `;
        document.head.appendChild(styles);
    }
}

// Initialize
let spistAnnouncements;
document.addEventListener('DOMContentLoaded', () => {
    spistAnnouncements = new SPISTAnnouncements();
});
