// News Page JavaScript
// Fetches and displays news articles from admin-managed database

class NewsPage {
    constructor() {
        this.articles = [];
        this.filteredArticles = [];
        this.currentCategory = 'all';
        this.currentCampus = 'all';
        this.searchQuery = '';
        // Pagination properties
        this.currentPage = 1;
        this.articlesPerPage = 9;
        this.totalPages = 1;
        this.init();
    }

    // HTML escape helper to prevent XSS
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }

    async init() {
        await this.loadArticles();
        this.setupEventListeners();
        this.displayArticles();
        this.handleUrlHash(); // Check if we need to scroll to specific article
    }

    async loadArticles() {
        const loadingState = document.getElementById('loadingState');
        loadingState.style.display = 'block';

        try {
            console.log('Fetching news from API...');
            const response = await fetch('../api/public-news.php');
            const data = await response.json();
            console.log('API Response:', data);

            if (data.success && data.articles) {
                this.articles = data.articles;
                this.filteredArticles = this.articles;
                console.log(`Loaded ${this.articles.length} articles`);
            } else {
                console.error('Failed to load articles:', data.message);
                this.articles = [];
                this.filteredArticles = [];
            }
        } catch (error) {
            console.error('Error fetching articles:', error);
            this.articles = [];
            this.filteredArticles = [];
        } finally {
            loadingState.style.display = 'none';
        }
    }

    setupEventListeners() {
        // Search input
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchQuery = e.target.value.toLowerCase();
                this.filterArticles();
            });
        }

        // Campus filter buttons
        const campusButtons = document.querySelectorAll('.campus-filter');
        campusButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                campusButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filter articles
                this.currentCampus = btn.dataset.campus;
                this.filterArticles();
            });
        });

        // Category filter buttons
        const categoryButtons = document.querySelectorAll('.category-filter');
        categoryButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active button
                categoryButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Filter articles
                this.currentCategory = btn.dataset.category;
                this.filterArticles();
            });
        });

        // Articles per page selector
        const articlesPerPageSelect = document.getElementById('articlesPerPage');
        if (articlesPerPageSelect) {
            articlesPerPageSelect.addEventListener('change', (e) => {
                const value = e.target.value;
                this.articlesPerPage = value === 'all' ? 999999 : parseInt(value);
                this.currentPage = 1; // Reset to first page
                this.displayArticles();
            });
        }
    }

    filterArticles() {
        this.filteredArticles = this.articles.filter(article => {
            // Campus filter
            const campusMatch = this.currentCampus === 'all' || 
                              !article.campus || 
                              article.campus === 'both' || 
                              article.campus === this.currentCampus;

            // Category filter
            const categoryMatch = this.currentCategory === 'all' || 
                                article.category === this.currentCategory;

            // Search filter
            const searchMatch = this.searchQuery === '' ||
                              article.title.toLowerCase().includes(this.searchQuery) ||
                              article.content.toLowerCase().includes(this.searchQuery) ||
                              article.author.toLowerCase().includes(this.searchQuery);

            return campusMatch && categoryMatch && searchMatch;
        });

        // Reset to first page when filtering
        this.currentPage = 1;
        this.displayArticles();
    }

    displayArticles() {
        const featuredContainer = document.getElementById('featuredNews');
        const newsGrid = document.getElementById('newsGrid');
        const emptyState = document.getElementById('emptyState');

        // Separate featured and regular articles
        const featuredArticles = this.filteredArticles.filter(a => a.featured);
        const regularArticles = this.filteredArticles.filter(a => !a.featured);

        // Calculate pagination
        this.totalPages = Math.ceil(regularArticles.length / this.articlesPerPage);
        const startIndex = (this.currentPage - 1) * this.articlesPerPage;
        const endIndex = startIndex + this.articlesPerPage;
        const paginatedArticles = regularArticles.slice(startIndex, endIndex);

        // Display featured articles (always show all featured)
        if (featuredArticles.length > 0) {
            featuredContainer.innerHTML = `
                <div class="featured-label">
                    <i class="fas fa-star"></i>
                    <span>Featured News</span>
                </div>
                <div class="featured-grid">
                    ${featuredArticles.map(article => this.createFeaturedCard(article)).join('')}
                </div>
            `;
            featuredContainer.style.display = 'block';
        } else {
            featuredContainer.style.display = 'none';
        }

        // Display paginated regular articles
        if (paginatedArticles.length > 0) {
            newsGrid.innerHTML = paginatedArticles.map(article => this.createNewsCard(article)).join('');
            newsGrid.style.display = 'grid';
            emptyState.style.display = 'none';
            
            // Update pagination controls
            this.updatePaginationControls(regularArticles.length, startIndex, endIndex);
        } else if (featuredArticles.length === 0) {
            newsGrid.style.display = 'none';
            emptyState.style.display = 'block';
            document.getElementById('paginationContainer').style.display = 'none';
        } else {
            newsGrid.style.display = 'none';
            emptyState.style.display = 'none';
            document.getElementById('paginationContainer').style.display = 'none';
        }

        // Smooth scroll to top of news section on page change
        if (this.currentPage > 1) {
            const newsSection = document.querySelector('.news-section');
            if (newsSection) {
                newsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    }

    createFeaturedCard(article) {
        const date = new Date(article.date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const excerpt = this.escapeHtml(article.summary || this.createExcerpt(article.content, 150));
        const imageUrl = article.image || this.getPlaceholderImage(article.category);

        const safeTitle = this.escapeHtml(article.title);
        const safeAuthor = this.escapeHtml(article.author);
        const safeCategory = this.escapeHtml(article.category);
        const safeCategoryAttr = encodeURIComponent(article.category || 'News');

        return `
            <div class="featured-article" data-article-id="${article.id}">
                <img src="${imageUrl}" alt="${safeTitle}" class="article-image" 
                     onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22250%22%3E%3Crect fill=%22%234CAF50%22 width=%22400%22 height=%22250%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2224%22 fill=%22white%22%3E${safeCategoryAttr}%3C/text%3E%3C/svg%3E'">
                <div class="article-content">
                    <span class="featured-badge">
                        <i class="fas fa-star"></i> Featured
                    </span>
                    <h2 class="article-title">${safeTitle}</h2>
                    <div class="article-meta">
                        <span class="meta-item">
                            <i class="fas fa-calendar"></i>
                            ${date}
                        </span>
                        <span class="meta-item">
                            <i class="fas fa-user"></i>
                            ${safeAuthor}
                        </span>
                        <span class="meta-item">
                            <i class="fas fa-tag"></i>
                            ${safeCategory}
                        </span>
                    </div>
                    <p class="article-excerpt">${excerpt}</p>
                    
                    <!-- Social Share Buttons -->
                    <div class="share-buttons">
                        <button class="share-btn share-facebook" data-share="facebook" data-id="${article.id}" title="Share on Facebook">
                            <i class="fab fa-facebook-f"></i>
                        </button>
                        <button class="share-btn share-linkedin" data-share="linkedin" data-id="${article.id}" title="Share on LinkedIn">
                            <i class="fab fa-linkedin-in"></i>
                        </button>
                        <button class="share-btn share-copy" data-copy="${article.id}" title="Copy link">
                            <i class="fas fa-link"></i>
                        </button>
                    </div>
                    
                    <a href="article.html?id=${article.id}" class="read-more">
                        Read More <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
            </div>
        `;
    }

    createNewsCard(article) {
        const date = new Date(article.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        const excerpt = this.escapeHtml(article.summary || this.createExcerpt(article.content, 120));
        const imageUrl = article.image || this.getPlaceholderImage(article.category);

        const safeTitle = this.escapeHtml(article.title);
        const safeAuthor = this.escapeHtml(article.author);
        const safeCategory = this.escapeHtml(article.category);
        const safeCategoryAttr = encodeURIComponent(article.category || 'News');

        return `
            <div class="news-card" data-article-id="${article.id}" data-href="article.html?id=${article.id}">
                <img src="${imageUrl}" alt="${safeTitle}" class="article-image"
                     onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22320%22 height=%22200%22%3E%3Crect fill=%22%234CAF50%22 width=%22320%22 height=%22200%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22white%22%3E${safeCategoryAttr}%3C/text%3E%3C/svg%3E'">
                <div class="article-content">
                    <span class="category-badge">${safeCategory}</span>
                    <h3 class="article-title">${safeTitle}</h3>
                    <p class="article-excerpt">${excerpt}</p>
                    <div class="article-meta">
                        <span class="meta-item">
                            <i class="fas fa-calendar"></i>
                            ${date}
                        </span>
                        <span class="meta-item">
                            <i class="fas fa-user"></i>
                            ${safeAuthor}
                        </span>
                    </div>
                    
                    <!-- Social Share Buttons -->
                    <div class="share-buttons">
                        <button class="share-btn share-facebook" data-share="facebook" data-id="${article.id}" title="Share on Facebook">
                            <i class="fab fa-facebook-f"></i>
                        </button>
                        <button class="share-btn share-linkedin" data-share="linkedin" data-id="${article.id}" title="Share on LinkedIn">
                            <i class="fab fa-linkedin-in"></i>
                        </button>
                        <button class="share-btn share-copy" data-copy="${article.id}" title="Copy link">
                            <i class="fas fa-link"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }

    createExcerpt(content, maxLength) {
        // Strip HTML tags from rich text content
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = content;
        const plainText = tempDiv.textContent || tempDiv.innerText || '';
        
        if (plainText.length <= maxLength) return plainText;
        return plainText.substring(0, maxLength).trim() + '...';
    }

    getPlaceholderImage(category) {
        // Generate symbolic thumbnail with emoji
        const symbols = {
            'Academic': { emoji: '📚', color: '#4CAF50' },
            'Campus News': { emoji: '🏫', color: '#2196F3' },
            'Admissions': { emoji: '📝', color: '#FF9800' },
            'General': { emoji: '📰', color: '#757575' },
            'Events': { emoji: '📅', color: '#9C27B0' },
            'Sports': { emoji: '⚽', color: '#F44336' }
        };

        const symbolData = symbols[category] || symbols['General'];
        const color = symbolData.color;
        const darkerColor = this.adjustColor(color, -30);
        
        const svg = `
            <svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250">
                <defs>
                    <linearGradient id="grad${category.replace(/\s/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" style="stop-color:${color};stop-opacity:1" />
                        <stop offset="100%" style="stop-color:${darkerColor};stop-opacity:1" />
                    </linearGradient>
                </defs>
                <rect fill="url(#grad${category.replace(/\s/g, '')})" width="400" height="250"/>
                <text x="50%" y="40%" dominant-baseline="middle" text-anchor="middle" font-size="80" fill="white" opacity="0.9">
                    ${symbolData.emoji}
                </text>
                <text x="50%" y="70%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="600" fill="white">
                    ${category}
                </text>
            </svg>
        `;

        return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
    }

    adjustColor(color, amount) {
        const num = parseInt(color.replace('#', ''), 16);
        const r = Math.max(0, Math.min(255, (num >> 16) + amount));
        const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
        const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
        return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
    }

    shareArticle(platform, articleId) {
        const article = this.articles.find(a => a.id === articleId);
        if (!article) return;

        const title = article.title;
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        const text = `Check out this article: ${title}`;

        let shareUrl = '';

        switch(platform) {
            case 'facebook':
                shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
                break;
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
                break;
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
                break;
        }

        if (shareUrl) {
            window.open(shareUrl, '_blank', 'width=600,height=400');
            this.showShareNotification(`Sharing on ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`);
        }
    }

    copyArticleLink(articleId) {
        const url = `${window.location.origin}${window.location.pathname}#article-${articleId}`;
        
        // Use modern Clipboard API
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url).then(() => {
                this.showShareNotification('✓ Link copied to clipboard!');
            }).catch(() => {
                this.fallbackCopyToClipboard(url);
            });
        } else {
            this.fallbackCopyToClipboard(url);
        }
    }

    fallbackCopyToClipboard(text) {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        try {
            document.execCommand('copy');
            this.showShareNotification('✓ Link copied to clipboard!');
        } catch (err) {
            this.showShareNotification('❌ Failed to copy link');
        }
        
        document.body.removeChild(textArea);
    }

    updatePaginationControls(totalArticles, startIndex, endIndex) {
        const paginationContainer = document.getElementById('paginationContainer');
        const paginationButtons = document.getElementById('paginationButtons');
        const showingFrom = document.getElementById('showingFrom');
        const showingTo = document.getElementById('showingTo');
        const totalArticlesSpan = document.getElementById('totalArticles');

        // Show pagination container
        paginationContainer.style.display = 'flex';

        // Update info text
        showingFrom.textContent = totalArticles > 0 ? startIndex + 1 : 0;
        showingTo.textContent = Math.min(endIndex, totalArticles);
        totalArticlesSpan.textContent = totalArticles;

        // Generate pagination buttons
        const buttons = [];

        // Previous button
        buttons.push(`
            <button class="page-btn page-prev" ${this.currentPage === 1 ? 'disabled' : ''} 
                    onclick="newsPage.goToPage(${this.currentPage - 1})">
                <i class="fas fa-chevron-left"></i>
                Previous
            </button>
        `);

        // Page number buttons
        const maxButtons = 5; // Show max 5 page buttons
        let startPage = Math.max(1, this.currentPage - Math.floor(maxButtons / 2));
        let endPage = Math.min(this.totalPages, startPage + maxButtons - 1);

        // Adjust start if we're near the end
        if (endPage - startPage < maxButtons - 1) {
            startPage = Math.max(1, endPage - maxButtons + 1);
        }

        // First page button
        if (startPage > 1) {
            buttons.push(`
                <button class="page-btn page-number" onclick="newsPage.goToPage(1)">1</button>
            `);
            if (startPage > 2) {
                buttons.push(`<span class="page-ellipsis">...</span>`);
            }
        }

        // Number buttons
        for (let i = startPage; i <= endPage; i++) {
            buttons.push(`
                <button class="page-btn page-number ${i === this.currentPage ? 'active' : ''}" 
                        onclick="newsPage.goToPage(${i})">${i}</button>
            `);
        }

        // Last page button
        if (endPage < this.totalPages) {
            if (endPage < this.totalPages - 1) {
                buttons.push(`<span class="page-ellipsis">...</span>`);
            }
            buttons.push(`
                <button class="page-btn page-number" onclick="newsPage.goToPage(${this.totalPages})">${this.totalPages}</button>
            `);
        }

        // Next button
        buttons.push(`
            <button class="page-btn page-next" ${this.currentPage === this.totalPages ? 'disabled' : ''} 
                    onclick="newsPage.goToPage(${this.currentPage + 1})">
                Next
                <i class="fas fa-chevron-right"></i>
            </button>
        `);

        paginationButtons.innerHTML = buttons.join('');
    }

    goToPage(pageNumber) {
        if (pageNumber < 1 || pageNumber > this.totalPages) return;
        this.currentPage = pageNumber;
        this.displayArticles();
    }

    showShareNotification(message) {
        // Remove any existing notification
        const existingNotif = document.querySelector('.share-notification');
        if (existingNotif) {
            existingNotif.remove();
        }

        // Create notification
        const notification = document.createElement('div');
        notification.className = 'share-notification';
        notification.textContent = message;
        document.body.appendChild(notification);

        // Show with animation
        setTimeout(() => notification.classList.add('show'), 10);

        // Hide and remove after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    handleUrlHash() {
        // Check if URL has a hash like #article-4
        const hash = window.location.hash;
        if (hash && hash.startsWith('#article-')) {
            const articleId = parseInt(hash.replace('#article-', ''));
            
            // Wait a bit for rendering to complete
            setTimeout(() => {
                const articleElement = document.querySelector(`[data-article-id="${articleId}"]`);
                if (articleElement) {
                    articleElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    articleElement.style.animation = 'highlight 2s ease';
                }
            }, 500);
        }
    }
}

// Initialize news page when DOM is ready
let newsPage;
document.addEventListener('DOMContentLoaded', () => {
    newsPage = new NewsPage();

    // Event delegation for share buttons and news card clicks (replaces inline onclick)
    document.addEventListener('click', (e) => {
        // Handle share buttons
        const shareBtn = e.target.closest('[data-share]');
        if (shareBtn) {
            e.stopPropagation();
            e.preventDefault();
            const platform = shareBtn.dataset.share;
            const id = parseInt(shareBtn.dataset.id);
            newsPage.shareArticle(platform, id);
            return;
        }

        // Handle copy link buttons
        const copyBtn = e.target.closest('[data-copy]');
        if (copyBtn) {
            e.stopPropagation();
            e.preventDefault();
            const id = parseInt(copyBtn.dataset.copy);
            newsPage.copyArticleLink(id);
            return;
        }

        // Handle news card clicks (navigate to article)
        const newsCard = e.target.closest('.news-card[data-href]');
        if (newsCard && !e.target.closest('.share-buttons')) {
            window.location.href = newsCard.dataset.href;
        }
    });
});
