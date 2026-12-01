// Symbolic Image Generator for News Articles
// Generates category-based symbolic thumbnails when no image is provided

function generateSymbolicThumbnail(category) {
    const symbols = {
        'Academic': {
            icon: '🎓',
            emoji: '📚',
            color: '#4CAF50',
            faIcon: 'fa-graduation-cap'
        },
        'Campus News': {
            icon: '🏫',
            emoji: '🏛️',
            color: '#2196F3',
            faIcon: 'fa-school'
        },
        'Admissions': {
            icon: '📝',
            emoji: '📋',
            color: '#FF9800',
            faIcon: 'fa-clipboard-list'
        },
        'General': {
            icon: '📰',
            emoji: '📢',
            color: '#757575',
            faIcon: 'fa-newspaper'
        },
        'Events': {
            icon: '📅',
            emoji: '🎉',
            color: '#9C27B0',
            faIcon: 'fa-calendar-alt'
        },
        'Sports': {
            icon: '⚽',
            emoji: '🏆',
            color: '#F44336',
            faIcon: 'fa-trophy'
        }
    };

    const symbolData = symbols[category] || symbols['General'];
    
    // Generate SVG with FontAwesome icon style
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250">
            <defs>
                <linearGradient id="grad${category.replace(/\s/g, '')}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:${symbolData.color};stop-opacity:1" />
                    <stop offset="100%" style="stop-color:${adjustColor(symbolData.color, -30)};stop-opacity:1" />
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

    return 'data:image/svg+xml;base64,' + btoa(svg);
}

function adjustColor(color, amount) {
    const num = parseInt(color.replace('#', ''), 16);
    const r = Math.max(0, Math.min(255, (num >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00FF) + amount));
    const b = Math.max(0, Math.min(255, (num & 0x0000FF) + amount));
    return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

// Use this function in your news display code
function getArticleImage(article) {
    if (article.image && article.image.trim() !== '') {
        return article.image;
    }
    return generateSymbolicThumbnail(article.category);
}
