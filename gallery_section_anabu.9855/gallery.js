// ========================================
// SPIST Gallery - Dynamic Loading with API Integration
// Version 2.0 - Now fetches from admin API
// ========================================

class GalleryManager {
    constructor() {
        this.images = [];
        this.currentImageIndex = 0;
        this.apiUrl = '../api/public-gallery.php';
        this.campus = this.detectCampus();
        this.init();
    }

    detectCampus() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('anabu')) return 'anabu';
        if (path.includes('carsadang') || path.includes('carbag')) return 'carsadangbago';
        return 'all';
    }

    async init() {
        await this.loadFromAPI();
        this.setupEventListeners();
    }

    async loadFromAPI() {
        try {
            // First try to get images for this campus's album
            const albumResponse = await fetch(`${this.apiUrl}?action=albums&campus=${this.campus}`);
            if (albumResponse.ok) {
                const albumData = await albumResponse.json();
                if (albumData.success && albumData.albums.length > 0) {
                    // Get the first matching album's images
                    const albumId = albumData.albums[0].id;
                    const imagesResponse = await fetch(`${this.apiUrl}?action=images&album=${albumId}`);
                    if (imagesResponse.ok) {
                        const imagesData = await imagesResponse.json();
                        if (imagesData.success && imagesData.images.length > 0) {
                            this.images = imagesData.images;
                            this.renderGallery();
                            return;
                        }
                    }
                }
            }
        } catch (error) {
            console.warn('Could not load gallery from API, using existing HTML:', error);
        }
        
        // Fallback: use existing DOM images
        this.loadFromDOM();
    }

    loadFromDOM() {
        const domImages = document.querySelectorAll('.gallery-image img');
        this.images = Array.from(domImages).map((img, index) => ({
            id: index,
            url: img.src,
            title: img.alt || 'Gallery Image',
            description: img.closest('.gallery-item')?.querySelector('.gallery-caption p')?.textContent || ''
        }));
        console.log('📸 Gallery loaded from DOM with', this.images.length, 'images');
    }

    renderGallery() {
        const container = document.querySelector('.gallery-grid');
        if (!container || this.images.length === 0) return;

        // Fix image URLs
        const fixUrl = (url) => {
            if (!url) return '../pictures/placeholder.jpg';
            if (url.startsWith('http')) return url;
            if (url.startsWith('../')) return url;
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) return '../' + url;
            return url;
        };

        container.innerHTML = this.images.map((image, index) => `
            <div class="gallery-item">
                <div class="gallery-image">
                    <img src="${fixUrl(image.url)}" 
                         alt="${image.title || 'Gallery Image'}" 
                         loading="lazy"
                         onerror="this.src='../pictures/placeholder.jpg'">
                    <div class="gallery-overlay">
                        <button class="view-btn" onclick="galleryManager.openLightbox(${index})">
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

        console.log(`📸 Gallery rendered with ${this.images.length} images from API`);
    }

    setupEventListeners() {
        // Keyboard navigation
        document.addEventListener('keydown', (e) => {
            const lightbox = document.getElementById('lightbox');
            if (lightbox && lightbox.classList.contains('active')) {
                if (e.key === 'Escape') this.closeLightbox();
                if (e.key === 'ArrowLeft') this.changeImage(-1);
                if (e.key === 'ArrowRight') this.changeImage(1);
            }
        });

        // Close on background click
        const lightbox = document.getElementById('lightbox');
        if (lightbox) {
            lightbox.addEventListener('click', (e) => {
                if (e.target.id === 'lightbox') {
                    this.closeLightbox();
                }
            });
        }
    }

    openLightbox(index) {
        this.currentImageIndex = index;
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxCaption = document.getElementById('lightbox-caption');
        
        if (!lightbox || !this.images[index]) return;

        const image = this.images[index];
        const fixUrl = (url) => {
            if (!url) return '../pictures/placeholder.jpg';
            if (url.startsWith('http')) return url;
            if (url.startsWith('../')) return url;
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) return '../' + url;
            return url;
        };

        lightboxImg.src = fixUrl(image.url);
        lightboxImg.alt = image.title || 'Gallery Image';
        if (lightboxCaption) {
            lightboxCaption.textContent = image.title || '';
        }
        
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        const lightbox = document.getElementById('lightbox');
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

        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxCaption = document.getElementById('lightbox-caption');
        const image = this.images[this.currentImageIndex];

        if (!image) return;

        const fixUrl = (url) => {
            if (!url) return '../pictures/placeholder.jpg';
            if (url.startsWith('http')) return url;
            if (url.startsWith('../')) return url;
            if (url.startsWith('uploads/') || url.startsWith('pictures/')) return '../' + url;
            return url;
        };

        // Fade effect
        lightboxImg.style.opacity = '0';
        setTimeout(() => {
            lightboxImg.src = fixUrl(image.url);
            lightboxImg.alt = image.title || 'Gallery Image';
            if (lightboxCaption) {
                lightboxCaption.textContent = image.title || '';
            }
            lightboxImg.style.opacity = '1';
        }, 200);
    }
}

// Initialize
let galleryManager;
document.addEventListener('DOMContentLoaded', () => {
    galleryManager = new GalleryManager();
});

// Legacy function support for inline onclick handlers
function openLightbox(index) {
    if (galleryManager) galleryManager.openLightbox(index);
}
function closeLightbox() {
    if (galleryManager) galleryManager.closeLightbox();
}
function changeImage(direction) {
    if (galleryManager) galleryManager.changeImage(direction);
}
