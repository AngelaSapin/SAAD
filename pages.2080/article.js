// Article Detail Page JavaScript

// Get article ID from URL
const urlParams = new URLSearchParams(window.location.search);
const articleId = urlParams.get('id');

// Load article on page load
document.addEventListener('DOMContentLoaded', () => {
    if (articleId) {
        loadArticle(articleId);
    } else {
        showError();
    }
});

// Load article from API
async function loadArticle(id) {
    const loading = document.getElementById('loading');
    const articleContent = document.getElementById('articleContent');
    const errorState = document.getElementById('errorState');

    try {
        const response = await fetch(`../api/public-news.php?id=${id}`);
        const data = await response.json();

        if (data.success && data.article) {
            displayArticle(data.article);
            loading.style.display = 'none';
            articleContent.style.display = 'block';
        } else {
            showError();
        }
    } catch (error) {
        console.error('Error loading article:', error);
        showError();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Display article content
function displayArticle(article) {
    // Update page title
    document.title = `${article.title} - SPIST`;

    // Breadcrumb
    document.getElementById('breadcrumbTitle').textContent = article.title;

    // Badges
    const badgesContainer = document.getElementById('articleBadges');
    let badgesHTML = '';
    
    if (article.featured) {
        badgesHTML += '<span class="article-badge badge-featured"><i class="fas fa-star"></i> Featured</span>';
    }
    
    badgesHTML += `<span class="article-badge badge-category"><i class="fas fa-tag"></i> ${escapeHtml(article.category)}</span>`;
    badgesContainer.innerHTML = badgesHTML;

    // Title, author, date, category
    document.getElementById('articleTitle').textContent = article.title;
    document.getElementById('articleAuthor').textContent = article.author;
    document.getElementById('articleDate').textContent = formatDate(article.date);
    document.getElementById('articleCategory').textContent = article.category;

    // Image
    if (article.image && article.image.trim() !== '') {
        const imageContainer = document.getElementById('articleImageContainer');
        const imageElement = document.getElementById('articleImage');
        imageElement.src = article.image;
        imageElement.alt = article.title;
        imageContainer.style.display = 'block';
    }

    // Content
    document.getElementById('articleBody').innerHTML = article.content;
}

// Show error state
function showError() {
    document.getElementById('loading').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Share article functions
function shareArticle(platform) {
    const url = encodeURIComponent(window.location.href);
    const title = encodeURIComponent(document.getElementById('articleTitle').textContent);
    
    let shareUrl = '';
    
    switch(platform) {
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?url=${url}&text=${title}`;
            break;
        case 'linkedin':
            shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
            break;
    }
    
    if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400');
        showToast(`Sharing on ${platform.charAt(0).toUpperCase() + platform.slice(1)}...`);
    }
}

// Copy article link
function copyArticleLink() {
    const url = window.location.href;
    
    navigator.clipboard.writeText(url).then(() => {
        showToast('Link copied to clipboard!');
    }).catch(err => {
        console.error('Failed to copy:', err);
        showToast('Failed to copy link');
    });
}

// Show toast notification
function showToast(message) {
    const toast = document.getElementById('shareToast');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
