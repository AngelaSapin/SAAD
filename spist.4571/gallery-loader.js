// ========================================
// SPIST Dynamic Gallery Loader
// Fetches gallery content from admin API
// Replaces static HTML with dynamic content
// ========================================

class SPISTGallery {
    constructor(options = {}) {
        this.campus = options.campus || 'all'; // 'anabu', 'carsadangbago', 'all'
        this.albumId = options.albumId || null;
        this.containerId = options.containerId || 'galleryGrid';
        this.apiUrl = this.getApiUrl();
        this.images = [];
        this.albums = [];
        this.currentImageIndex = 0;
        
        this.init();
    }

    getApiUrl() {
        const path = window.location.pathname;
        if (path.includes('/gallery_section_')) {
            return '../api/public-gallery.php';
        } else if (path.includes('/spist/') || path.includes('/pages/')) {
            return '../api/public-gallery.php';
        } else if (path.includes('/anabu/') || path.includes('/carsadangbago/')) {
            return '../api/public-gallery.php';
        } else {
            return 'api/public-gallery.php';
        }
    }

    async init() {
        await this.loadGallery();
        this.renderGallery();
        this.setupLightbox();
        this.setupEventListeners();
    }

    async loadGallery() {
        try {
            let url = this.apiUrl;
            
            if (this.albumId) {
                url += `?action=images&album=${this.albumId}`;
            } else if (this.campus && this.campus !== 'all') {
                url += `?action=albums&campus=${this.campus}`;
            } else {
                url += '?action=all';
            }

            const response = await fetch(url);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    this.albums = data.albums || [];
                    this.images = data.images || [];
                    
                    // If we requested a specific album, filter images
                    if (this.albumId) {
                        this.images = this.images.filter(img => img.albumId == this.albumId);
                    }
                    
                    // If campus filter, get images from those albums
                    if (this.campus && this.campus !== 'all' && !this.albumId) {
                        const campusAlbumIds = this.albums
                            .filter(a => a.campus === this.campus || a.campus === 'both')
                            .map(a => a.id);
                        this.images = this.images.filter(img => campusAlbumIds.includes(img.albumId));
                    }
                }
            }
        } catch (error) {
            console.error('Failed to load gallery:', error);
        }
    }

    renderGallery() {
        const container = document.getElementById(this.containerId);
        if (!container) {
            console.warn('Gallery container not found:', this.containerId);
            return;
        }

        if (this.images.length === 0) {
            container.innerHTML = `
                <div class="gallery-empty">
                    <i class="fas fa-images"></i>
                    <p>No images available yet.</p>
                </div>
            `;
            return;
        }

        // Fix image URLs - ensure proper path
        const fixUrl = (url) => {
            if (!url) return '';
            // If URL starts with ../ and we're in a subfolder, adjust
            if (url.startsWith('../')) {
                return url;
            }
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) {
                return '../' + url;
            }
            return url;
        };

        container.innerHTML = this.images.map((image, index) => `
            <div class="gallery-item" data-index="${index}">
                <div class="gallery-image">
                    <img src="${fixUrl(image.url)}" 
                         alt="${image.title || 'Gallery Image'}" 
                         loading="lazy"
                         onerror="this.src='../pictures/placeholder.jpg'">
                    <div class="gallery-overlay">
                        <button class="view-btn" onclick="spistGallery.openLightbox(${index})">
                            <i class="fas fa-search-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="gallery-caption">
                    <h3>${image.title || 'Untitled'}</h3>
                    <p>${image.description || ''}</p>
                </div>
            </div>
        `).join('');

        console.log(`📸 Gallery loaded with ${this.images.length} images`);
    }

    setupLightbox() {
        // Check if lightbox already exists
        if (document.getElementById('dynamicLightbox')) return;

        const lightboxHTML = `
            <div class="lightbox" id="dynamicLightbox">
                <button class="lightbox-close" onclick="spistGallery.closeLightbox()">
                    <i class="fas fa-times"></i>
                </button>
                <button class="lightbox-nav prev" onclick="spistGallery.changeImage(-1)">
                    <i class="fas fa-chevron-left"></i>
                </button>
                <div class="lightbox-content">
                    <img id="lightboxImage" src="" alt="">
                    <div class="lightbox-caption" id="lightboxCaption"></div>
                </div>
                <button class="lightbox-nav next" onclick="spistGallery.changeImage(1)">
                    <i class="fas fa-chevron-right"></i>
                </button>
                <div class="lightbox-counter" id="lightboxCounter"></div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', lightboxHTML);
    }

    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            const lightbox = document.getElementById('dynamicLightbox');
            if (lightbox && lightbox.classList.contains('active')) {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowLeft') this.changeImage(-1);
                if (e.key === 'ArrowRight') this.changeImage(1);
            }
        });

        const lightbox = document.getElementById('dynamicLightbox');
        if (lightbox) {
            lightbox.addEventListener('click', (e) => {
                if (e.target.id === 'dynamicLightbox') {
                    this.closeLightbox();
                }
            });
        }
    }

    openLightbox(index) {
        this.currentImageIndex = index;
        const lightbox = document.getElementById('dynamicLightbox');
        const img = document.getElementById('lightboxImage');
        const caption = document.getElementById('lightboxCaption');
        const counter = document.getElementById('lightboxCounter');
        
        if (!lightbox || !this.images[index]) return;

        const image = this.images[index];
        const fixUrl = (url) => {
            if (!url) return '';
            if (url.startsWith('../')) return url;
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) return '../' + url;
            return url;
        };

        img.src = fixUrl(image.url);
        img.alt = image.title || 'Gallery Image';
        caption.innerHTML = `<h3>${image.title || ''}</h3><p>${image.description || ''}</p>`;
        counter.textContent = `${index + 1} / ${this.images.length}`;
        
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        const lightbox = document.getElementById('dynamicLightbox');
        if (lightbox) {
            lightbox.classList.remove('active');
            document.body.style.overflow = 'auto';
        }
    }

    changeImage(direction) {
        this.currentImageIndex += direction;
        
        if (this.currentImageIndex >= this.images.length) {
            this.currentImageIndex = 0;
        } else if (this.currentImageIndex < 0) {
            this.currentImageIndex = this.images.length - 1;
        }

        const img = document.getElementById('lightboxImage');
        const caption = document.getElementById('lightboxCaption');
        const counter = document.getElementById('lightboxCounter');
        const image = this.images[this.currentImageIndex];

        if (!image) return;

        const fixUrl = (url) => {
            if (!url) return '';
            if (url.startsWith('../')) return url;
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) return '../' + url;
            return url;
        };

        // Fade effect
        img.style.opacity = '0';
        setTimeout(() => {
            img.src = fixUrl(image.url);
            img.alt = image.title || 'Gallery Image';
            caption.innerHTML = `<h3>${image.title || ''}</h3><p>${image.description || ''}</p>`;
            counter.textContent = `${this.currentImageIndex + 1} / ${this.images.length}`;
            img.style.opacity = '1';
        }, 200);
    }

    // Refresh gallery from API
    async refresh() {
        await this.loadGallery();
        this.renderGallery();
    }
}

// Auto-initialize based on page
let spistGallery;

document.addEventListener('DOMContentLoaded', () => {
    const galleryGrid = document.getElementById('galleryGrid');
    if (!galleryGrid) return;

    // Detect campus from URL
    const path = window.location.pathname.toLowerCase();
    let campus = 'all';
    
    if (path.includes('anabu')) {
        campus = 'anabu';
    } else if (path.includes('carsadang') || path.includes('carbag')) {
        campus = 'carsadangbago';
    }

    // Get album ID from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    const albumId = urlParams.get('album');

    spistGallery = new SPISTGallery({
        campus: campus,
        albumId: albumId,
        containerId: 'galleryGrid'
    });
});
