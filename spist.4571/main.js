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

// Animate elements on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe all cards and sections
document.querySelectorAll('.campus-card, .action-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'all 0.6s ease';
    observer.observe(el);
});

console.log('🎓 SPIST Website Loaded Successfully!');
