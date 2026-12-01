// SPIST Website - Modern JavaScript
// Theme Toggle & Navigation

// Dark Mode Toggle
const themeToggle = document.getElementById('themeToggle');
const body = document.body;

// Check for saved theme preference or default to light mode
const currentTheme = localStorage.getItem('theme') || 'light';
if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    themeToggle.querySelector('i').classList.replace('fa-moon', 'fa-sun');
}

// Theme toggle functionality
themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    
    const icon = themeToggle.querySelector('i');
    if (body.classList.contains('dark-mode')) {
        icon.classList.replace('fa-moon', 'fa-sun');
        localStorage.setItem('theme', 'dark');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        localStorage.setItem('theme', 'light');
    }
});

// Mobile Menu Toggle
const mobileToggle = document.querySelector('.mobile-toggle');
const navMenu = document.querySelector('.nav-menu');

if (mobileToggle) {
    // Toggle menu
    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        mobileToggle.classList.toggle('active');
    });
    
    // Close menu when clicking on a link
    const navLinks = navMenu.querySelectorAll('a');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
        });
    });
    
    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            mobileToggle.classList.remove('active');
        }
    });
}

// Smooth Scroll for Hero Arrow
const heroScroll = document.querySelector('.hero-scroll');
if (heroScroll) {
    heroScroll.addEventListener('click', () => {
        document.querySelector('.about').scrollIntoView({ behavior: 'smooth' });
    });
}

// Add scroll effect to header
let lastScroll = 0;
const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll <= 0) {
        header.style.boxShadow = '0 2px 10px var(--shadow)';
    } else {
        header.style.boxShadow = '0 4px 20px var(--shadow-lg)';
    }
    
    lastScroll = currentScroll;
});

// Back to Top Button
let backToTopBtn = document.querySelector('.back-to-top');

// Create back to top button if it doesn't exist
if (!backToTopBtn) {
    backToTopBtn = document.createElement('button');
    backToTopBtn.className = 'back-to-top';
    backToTopBtn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopBtn.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopBtn);
}

// Show/hide back to top button
window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
        backToTopBtn.classList.add('show');
    } else {
        backToTopBtn.classList.remove('show');
    }
});

// Scroll to top when clicked
backToTopBtn.addEventListener('click', () => {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
});

// Search Button Functionality with Modern Overlay
let searchOverlay = null;
let searchInput = null;

function createSearchOverlay() {
    // Create search overlay element
    const overlay = document.createElement('div');
    overlay.className = 'search-overlay';
    overlay.id = 'searchOverlay';
    
    overlay.innerHTML = `
        <div class="search-overlay-content">
            <div class="search-overlay-header">
                <div class="search-overlay-input-wrapper">
                    <i class="fas fa-search search-overlay-icon"></i>
                    <input type="text" 
                           class="search-overlay-input" 
                           id="searchOverlayInput" 
                           placeholder="Search for programs, news, admissions..."
                           autocomplete="off">
                </div>
                <button class="search-overlay-close" id="closeSearchOverlay" aria-label="Close search">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="search-overlay-hints">
                <p><i class="fas fa-lightbulb"></i> Press <strong>Enter</strong> to search or <strong>Esc</strong> to close</p>
                <div class="search-quick-links">
                    <span class="search-quick-link" data-query="STEM">STEM Program</span>
                    <span class="search-quick-link" data-query="Accountancy">Accountancy</span>
                    <span class="search-quick-link" data-query="Admissions">Admissions</span>
                    <span class="search-quick-link" data-query="Campus">Campus</span>
                    <span class="search-quick-link" data-query="Facilities">Facilities</span>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(overlay);
    return overlay;
}

function openSearchOverlay() {
    if (!searchOverlay) {
        searchOverlay = createSearchOverlay();
        searchInput = document.getElementById('searchOverlayInput');
        setupSearchOverlayListeners();
    }
    
    searchOverlay.classList.add('active');
    setTimeout(() => searchInput.focus(), 100);
}

function closeSearchOverlay() {
    if (searchOverlay) {
        searchOverlay.classList.remove('active');
        searchInput.value = '';
    }
}

function performSearchFromOverlay() {
    const query = searchInput.value.trim();
    
    if (query !== '') {
        // Store search query
        sessionStorage.setItem('searchQuery', query);
        
        // Determine correct path to search page based on current location
        const currentPath = window.location.pathname;
        let searchPagePath = '../pages/search.html'; // Default for most subdirectories
        
        // Debug logging
        console.log('Current path:', currentPath);
        
        // If we're already in the pages folder
        if (currentPath.includes('/pages/')) {
            searchPagePath = 'search.html';
            console.log('Detected: In pages folder');
        } 
        // If we're in the spist folder (main page)
        else if (currentPath.includes('/spist/')) {
            searchPagePath = '../pages/search.html';
            console.log('Detected: In spist folder');
        }
        // If we're in campus folders (anabu, carsadangbago) or gallery folders
        else if (currentPath.includes('/anabu/') || currentPath.includes('/carsadangbago/') || 
                 currentPath.includes('/gallery_section_anabu/') || currentPath.includes('/gallery_section_carbag/') ||
                 currentPath.includes('/brochures/')) {
            searchPagePath = '../pages/search.html';
            console.log('Detected: In campus/gallery folder');
        }
        // If we're at root level
        else if (currentPath.match(/\/spistwebsite\/?$/)) {
            searchPagePath = 'pages/search.html';
            console.log('Detected: At root level');
        }
        
        console.log('Search page path:', searchPagePath);
        console.log('Full URL will be:', new URL(searchPagePath, window.location.href).href);
        
        // Navigate to search page
        window.location.href = searchPagePath;
    }
}

function setupSearchOverlayListeners() {
    // Close button
    const closeBtn = document.getElementById('closeSearchOverlay');
    closeBtn.addEventListener('click', closeSearchOverlay);
    
    // Click outside to close
    searchOverlay.addEventListener('click', (e) => {
        if (e.target === searchOverlay) {
            closeSearchOverlay();
        }
    });
    
    // Enter key to search
    searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            performSearchFromOverlay();
        } else if (e.key === 'Escape') {
            closeSearchOverlay();
        }
    });
    
    // Quick link clicks
    const quickLinks = searchOverlay.querySelectorAll('.search-quick-link');
    quickLinks.forEach(link => {
        link.addEventListener('click', () => {
            searchInput.value = link.dataset.query;
            searchInput.focus();
        });
    });
}

// Initialize search button
const searchBtn = document.querySelector('.search-btn');
if (searchBtn) {
    searchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openSearchOverlay();
    });
}

// Global keyboard shortcut (Ctrl+K or Cmd+K)
document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        openSearchOverlay();
    }
});

// Animate elements on scroll - Enhanced Reveal System
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            // Once revealed, stop observing (one-time animation)
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15,
    rootMargin: '0px 0px -60px 0px'
});

// Apply reveal animations to page sections and elements
function initScrollRevealAnimations() {
    // Section titles & subtitles - fade up
    document.querySelectorAll('.section-title, .section-subtitle').forEach(el => {
        el.classList.add('reveal');
        revealObserver.observe(el);
    });
    
    // About section - slide in from sides
    const aboutVideo = document.querySelector('.about-video');
    const aboutContent = document.querySelector('.about-content');
    if (aboutVideo) {
        aboutVideo.classList.add('reveal-left');
        revealObserver.observe(aboutVideo);
    }
    if (aboutContent) {
        aboutContent.classList.add('reveal-right');
        revealObserver.observe(aboutContent);
    }
    
    // Campus cards - staggered fade up
    document.querySelectorAll('.campus-card').forEach((el, i) => {
        el.classList.add('reveal', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
    
    // Action cards - staggered scale in
    document.querySelectorAll('.action-card').forEach((el, i) => {
        el.classList.add('reveal-scale', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
    
    // Widgets
    document.querySelectorAll('.news-widget, .calendar-widget').forEach((el, i) => {
        el.classList.add('reveal', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
    
    // Footer columns - staggered
    document.querySelectorAll('.footer-column').forEach((el, i) => {
        el.classList.add('reveal', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
    
    // About feature items - stagger
    document.querySelectorAll('.about-features li').forEach((el, i) => {
        el.classList.add('reveal', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
    
    // Badges - stagger
    document.querySelectorAll('.campus-features .badge').forEach((el, i) => {
        el.classList.add('reveal-scale', `stagger-${i + 1}`);
        revealObserver.observe(el);
    });
}

// Gold floating particles in the hero section
function initHeroParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    // Respect reduced motion preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    
    const particlesContainer = document.createElement('div');
    particlesContainer.className = 'hero-particles';
    hero.appendChild(particlesContainer);
    
    const particleCount = 20;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'hero-particle';
        
        // Randomize each particle
        const size = Math.random() * 4 + 2; // 2-6px
        const left = Math.random() * 100;    // 0-100% horizontal
        const duration = Math.random() * 8 + 6; // 6-14s duration
        const delay = Math.random() * 10;    // 0-10s delay
        const opacity = Math.random() * 0.4 + 0.2; // 0.2-0.6 opacity
        
        particle.style.cssText = `
            width: ${size}px;
            height: ${size}px;
            left: ${left}%;
            bottom: -10px;
            animation-duration: ${duration}s;
            animation-delay: ${delay}s;
            opacity: ${opacity};
        `;
        
        particlesContainer.appendChild(particle);
    }
}

// Number counter animation (for stats like "26+ Years")
function initCounterAnimations() {
    const counterElements = document.querySelectorAll('[data-count]');
    if (!counterElements.length) return;
    
    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'));
                const suffix = el.getAttribute('data-suffix') || '';
                const duration = 2000;
                const start = performance.now();
                
                function updateCounter(now) {
                    const elapsed = now - start;
                    const progress = Math.min(elapsed / duration, 1);
                    // Ease-out cubic
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = Math.floor(eased * target);
                    el.textContent = current + suffix;
                    
                    if (progress < 1) {
                        requestAnimationFrame(updateCounter);
                    } else {
                        el.textContent = target + suffix;
                    }
                }
                
                requestAnimationFrame(updateCounter);
                counterObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    counterElements.forEach(el => counterObserver.observe(el));
}

// Parallax effect on hero background
function initParallax() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    // Skip on mobile for performance
    if (window.innerWidth < 768) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    
    let ticking = false;
    
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                const scrolled = window.pageYOffset;
                const heroHeight = hero.offsetHeight;
                
                if (scrolled < heroHeight) {
                    // Subtle parallax on hero content
                    const heroContent = hero.querySelector('.hero-content');
                    if (heroContent) {
                        heroContent.style.transform = `translateY(${scrolled * 0.15}px)`;
                        heroContent.style.opacity = 1 - (scrolled / heroHeight) * 0.5;
                    }
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}

// Initialize all enhancements
document.addEventListener('DOMContentLoaded', () => {
    initScrollRevealAnimations();
    initHeroParticles();
    initCounterAnimations();
    initParallax();
});

console.log('🎓 SPIST Website Loaded Successfully!');
