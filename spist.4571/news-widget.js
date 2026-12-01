// News Widget JavaScript
// Fetches and displays recent news articles on the homepage

class NewsWidget {
    constructor(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`NewsWidget: Container with id "${containerId}" not found`);
            return;
        }

        this.options = {
            maxArticles: options.maxArticles || 4,
            showExcerpt: options.showExcerpt !== undefined ? options.showExcerpt : true,
            apiUrl: options.apiUrl || '../api/public-news.php'
        };

        this.articles = [];
        this.init();
    }

    async init() {
        this.render();
        await this.loadArticles();
    }

    render() {
        this.container.innerHTML = `
            <div class="news-widget">
                <div class="news-widget-header">
                    <h3 class="news-widget-title">
                        <i class="fas fa-newspaper"></i>
                        Latest News
                    </h3>
                    <a href="../pages/news.html" class="view-all-news">
                        View All <i class="fas fa-arrow-right"></i>
                    </a>
                </div>
                <div class="news-widget-content" id="newsWidgetContent">
                    <div class="news-widget-loading">
                        <i class="fas fa-spinner"></i>
                        <p>Loading latest news...</p>
                    </div>
                </div>
            </div>
        `;
    }

    async loadArticles() {
        const contentDiv = document.getElementById('newsWidgetContent');
        
        try {
            console.log('NewsWidget: Fetching articles from', this.options.apiUrl);
            const response = await fetch(this.options.apiUrl);
            const data = await response.json();

            console.log('NewsWidget: API Response:', data);

            if (data.success && data.articles && data.articles.length > 0) {
                // Take only the most recent articles
                this.articles = data.articles.slice(0, this.options.maxArticles);
                console.log(`NewsWidget: Displaying ${this.articles.length} articles`);
                this.displayArticles();
            } else {
                this.showEmpty();
            }
        } catch (error) {
            console.error('NewsWidget: Error loading articles:', error);
            this.showError();
        }
    }

    displayArticles() {
        const contentDiv = document.getElementById('newsWidgetContent');
        
        contentDiv.innerHTML = this.articles.map(article => 
            this.createArticleHTML(article)
        ).join('');

        // Add click handlers
        this.articles.forEach(article => {
            const element = document.getElementById(`news-item-${article.id}`);
            if (element) {
                element.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.navigateToArticle(article.id);
                });
            }
        });
    }

    createArticleHTML(article) {
        const date = new Date(article.date).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });

        const excerpt = this.options.showExcerpt ? 
            this.createExcerpt(article.content, 100) : '';

        const featuredBadge = article.featured ? 
            '<span class="news-item-badge"><i class="fas fa-star"></i> Featured</span>' : '';

        return `
            <a href="#" class="news-item ${article.featured ? 'featured' : ''}" 
               id="news-item-${article.id}" 
               data-article-id="${article.id}">
                <div class="news-item-header">
                    <h4 class="news-item-title">${this.escapeHtml(article.title)}</h4>
                    ${featuredBadge}
                </div>
                <div class="news-item-meta">
                    <span><i class="fas fa-calendar"></i> ${date}</span>
                    <span><i class="fas fa-user"></i> ${this.escapeHtml(article.author)}</span>
                </div>
                ${this.options.showExcerpt ? `
                    <p class="news-item-excerpt">${this.escapeHtml(excerpt)}</p>
                ` : ''}
                <span class="news-item-category">${this.escapeHtml(article.category)}</span>
            </a>
        `;
    }

    createExcerpt(text, maxLength) {
        // Strip HTML tags from rich text content
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = text;
        const plainText = tempDiv.textContent || tempDiv.innerText || '';
        
        if (plainText.length <= maxLength) return plainText;
        return plainText.substring(0, maxLength).trim() + '...';
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getPlaceholderImage(category) {
        // Generate symbolic thumbnail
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

    navigateToArticle(articleId) {
        // Navigate to news page with article ID in URL hash
        window.location.href = `../pages/news.html#article-${articleId}`;
    }

    showEmpty() {
        const contentDiv = document.getElementById('newsWidgetContent');
        contentDiv.innerHTML = `
            <div class="news-widget-empty">
                <i class="fas fa-newspaper"></i>
                <p>No news articles available at the moment.</p>
            </div>
        `;
    }

    showError() {
        const contentDiv = document.getElementById('newsWidgetContent');
        contentDiv.innerHTML = `
            <div class="news-widget-error">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Unable to load news articles.</p>
            </div>
        `;
    }

    // Public method to refresh the widget
    async refresh() {
        const contentDiv = document.getElementById('newsWidgetContent');
        contentDiv.innerHTML = `
            <div class="news-widget-loading">
                <i class="fas fa-spinner"></i>
                <p>Loading latest news...</p>
            </div>
        `;
        await this.loadArticles();
    }
}

// Initialize news widget when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize homepage news widget
    const homepageNewsWidget = new NewsWidget('homepage-news', {
        maxArticles: 4,
        showExcerpt: true,
        apiUrl: '../api/public-news.php'
    });

    // Make it globally accessible for debugging
    window.newsWidget = homepageNewsWidget;
});
