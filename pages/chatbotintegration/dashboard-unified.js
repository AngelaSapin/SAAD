/**
 * SPIST Unified Admin Dashboard JavaScript
 * Version 4.1.0 — 2025-06-14
 * 
 * Handles all page navigation, data loading, and CRUD operations
 * for News, Events, and other admin features.
 */
console.log('[Dashboard] v4.1-20250614 loaded');

// ==========================================
// CSRF-AWARE FETCH WRAPPER
// ==========================================
// Automatically attaches X-CSRF-Token header + credentials to every request
const _originalFetch = window.fetch;
window.fetch = function(url, options = {}) {
    const token = sessionStorage.getItem('csrf_token') || '';

    // Always send credentials (session cookie) for same-origin API calls
    if (!options.credentials) {
        options.credentials = 'same-origin';
    }

    if (token) {
        options.headers = options.headers || {};
        // If headers is a Headers object, convert to plain object
        if (options.headers instanceof Headers) {
            const h = {};
            options.headers.forEach((v, k) => { h[k] = v; });
            options.headers = h;
        }
        // Don't overwrite if already set — set both casing variants for server compatibility
        if (!options.headers['X-CSRF-TOKEN'] && !options.headers['X-CSRF-Token']) {
            options.headers['X-CSRF-TOKEN'] = token;
        }
    }
    return _originalFetch.call(this, url, options);
};

// ==========================================
// GLOBAL STATE
// ==========================================
let newsArticles = [];
let calendarEvents = [];
let quillEditor = null;
let deleteCallback = null;

// Pagination state
const PAGE_SIZE = 10;
let newsCurrentPage = 1;
let eventsCurrentPage = 1;

const API_BASE = '../../api';

// ==========================================
// PAGE NAVIGATION
// ==========================================
function navigateTo(page) {
    // Unload support tickets polling when navigating away
    if (typeof SupportTickets !== 'undefined') SupportTickets.unload();

    // Remove active class from all nav links and content areas
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    document.querySelectorAll('.content-area').forEach(area => area.classList.remove('active'));
    
    // Activate the selected nav link
    const navLink = document.querySelector(`.nav-link[data-page="${page}"]`);
    if (navLink) {
        navLink.classList.add('active');
    }
    
    // Activate the selected content area
    const contentArea = document.getElementById(`page-${page}`);
    if (contentArea) {
        contentArea.classList.add('active');
    }
    
    // Load data for the page
    switch(page) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'news-manager':
            loadNewsArticles();
            break;
        case 'calendar-manager':
            loadCalendarEvents();
            break;
        case 'image-gallery':
            loadGallery();
            break;
        case 'analytics':
            loadAnalytics();
            break;
        case 'chatbot-responses':
            loadChatbotResponses();
            break;
        case 'site-settings':
            loadSiteSettings();
            break;
        case 'broadcast':
            loadBroadcasts();
            break;
        case 'announcements':
            loadAnnouncements();
            break;
        case 'subscribers':
            loadSubscribers();
            break;
        case 'support-tickets':
            if (typeof SupportTickets !== 'undefined') SupportTickets.load();
            break;
        case 'profile':
            loadProfile();
            break;
    }
}

// Initialize navigation
document.addEventListener('DOMContentLoaded', () => {
    // Setup navigation links
    document.querySelectorAll('.nav-link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateTo(page);
            // Close mobile sidebar on navigation
            closeMobileSidebar();
        });
    });
    
    // Mobile hamburger menu setup
    setupMobileMenu();
    
    // Initialize Quill editor for news content
    initQuillEditor();
    
    // Load initial dashboard data
    loadDashboardData();
    
    // Setup filters
    setupFilters();
    
    // Setup logout
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
});

// ==========================================
// MOBILE SIDEBAR MENU
// ==========================================
function setupMobileMenu() {
    const toggleBtn = document.getElementById('mobileMenuToggle');
    const sidebar = document.getElementById('sidebarNav');
    if (!toggleBtn || !sidebar) return;

    // Create overlay
    const overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    overlay.id = 'sidebarOverlay';
    document.body.appendChild(overlay);

    toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('mobile-open');
        overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', closeMobileSidebar);
}

function closeMobileSidebar() {
    const sidebar = document.getElementById('sidebarNav');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('active');
}

// ==========================================
// QUILL RICH TEXT EDITOR
// ==========================================
function initQuillEditor() {
    if (document.getElementById('newsContentEditor')) {
        quillEditor = new Quill('#newsContentEditor', {
            theme: 'snow',
            placeholder: 'Write your article content here...',
            modules: {
                toolbar: [
                    [{ 'header': [1, 2, 3, false] }],
                    ['bold', 'italic', 'underline', 'strike'],
                    [{ 'color': [] }, { 'background': [] }],
                    [{ 'list': 'ordered' }, { 'list': 'bullet' }],
                    [{ 'align': [] }],
                    ['link', 'image'],
                    ['clean']
                ]
            }
        });
    }
}

// ==========================================
// DASHBOARD DATA
// ==========================================
async function loadDashboardData() {
    try {
        // Load news, events, and chatbot responses in parallel
        const [newsResponse, eventsResponse, chatbotResponse] = await Promise.all([
            fetch(`${API_BASE}/news-api.php`),
            fetch(`${API_BASE}/events-api.php`),
            fetch(`${API_BASE}/chatbot-responses-api.php?type=responses`)
        ]);
        
        const newsData = await newsResponse.json();
        const eventsData = await eventsResponse.json();
        const chatbotData = await chatbotResponse.json();
        
        // Update stats
        if (newsData.success) {
            newsArticles = newsData.articles || [];
            document.getElementById('stat-news-count').textContent = newsArticles.length;
            document.getElementById('stat-featured-count').textContent = 
                newsArticles.filter(a => a.featured).length;
            
            // Update recent news list
            renderRecentNews(newsArticles.slice(0, 5));
        }
        
        if (eventsData.success) {
            calendarEvents = eventsData.events || [];
            document.getElementById('stat-events-count').textContent = calendarEvents.length;
            
            // Count upcoming events
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const upcoming = calendarEvents.filter(e => new Date(e.date) >= today);
            document.getElementById('stat-upcoming-count').textContent = upcoming.length;
            
            // Update upcoming events list
            renderUpcomingEvents(upcoming.slice(0, 5));
        }

        // Update chatbot topics count dynamically
        if (chatbotData.success) {
            const responses = chatbotData.responses || [];
            const topicsEl = document.getElementById('stat-chatbot-topics');
            const keywordsEl = document.getElementById('stat-chatbot-keywords');
            if (topicsEl) topicsEl.textContent = responses.length;
            if (keywordsEl) {
                const totalKeywords = responses.reduce((sum, r) => sum + (r.keywords ? r.keywords.length : 0), 0);
                keywordsEl.textContent = totalKeywords;
            }
        }

        // Load support ticket stats for dashboard
        try {
            const ticketResp = await fetch(`${API_BASE}/tickets-api.php?action=stats`);
            const ticketData = await ticketResp.json();
            if (ticketData.success) {
                const s = ticketData.stats;
                const openEl = document.getElementById('stat-tickets-open');
                const unreadEl = document.getElementById('stat-tickets-unread');
                if (openEl) openEl.textContent = (s.open || 0) + (s.active || 0);
                if (unreadEl) unreadEl.textContent = s.unread || 0;
            }
        } catch (e) {
            // Tickets API may not be available yet
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

function renderRecentNews(articles) {
    const container = document.getElementById('recentNewsList');
    
    if (!articles || articles.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #999;">
                <i class="fas fa-newspaper" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <p>No articles yet</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = articles.map(article => `
        <div class="user-item" style="cursor: pointer;" onclick="navigateTo('news-manager')">
            <div class="user-avatar-small" style="background: ${getCategoryColor(article.category)}; color: white;">
                ${article.category ? article.category.charAt(0) : 'N'}
            </div>
            <div class="user-info-small" style="flex: 1;">
                <div class="user-name-small">${escapeHtml(article.title)}</div>
                <div class="user-status">${article.date} · ${article.category || 'Uncategorized'}</div>
            </div>
            ${article.featured ? '<span class="badge badge-info">Featured</span>' : ''}
        </div>
    `).join('');
}

function renderUpcomingEvents(events) {
    const container = document.getElementById('upcomingEventsList');
    
    if (!events || events.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: #999;">
                <i class="fas fa-calendar" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
                <p>No upcoming events</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = events.map(event => `
        <div class="user-item" style="cursor: pointer;" onclick="navigateTo('calendar-manager')">
            <div class="user-avatar-small" style="background: ${getEventTypeColor(event.type)}; color: white;">
                <i class="fas ${getEventTypeIcon(event.type)}"></i>
            </div>
            <div class="user-info-small" style="flex: 1;">
                <div class="user-name-small">${escapeHtml(event.title)}</div>
                <div class="user-status">${formatDate(event.date)} · ${event.type || 'Event'}</div>
            </div>
        </div>
    `).join('');
}

// ==========================================
// NEWS MANAGER
// ==========================================
async function loadNewsArticles() {
    const container = document.getElementById('newsArticlesList');
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading articles...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/news-api.php`);
        const data = await response.json();
        
        if (data.success) {
            newsArticles = data.articles || [];
            filterAndRenderNews();
        } else {
            throw new Error(data.message || 'Failed to load articles');
        }
    } catch (error) {
        console.error('Error loading news:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle" style="color: #c62828;"></i>
                <h3>Failed to Load Articles</h3>
                <p>${error.message ? error.message.replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'Unknown error'}</p>
                <button class="btn btn-primary" onclick="loadNewsArticles()">
                    <i class="fas fa-redo"></i> Try Again
                </button>
            </div>
        `;
    }
}

function filterAndRenderNews() {
    newsCurrentPage = 1; // Reset to page 1 on filter change
    const search = document.getElementById('newsSearchInput')?.value.toLowerCase() || '';
    const category = document.getElementById('newsCategoryFilter')?.value || '';
    const status = document.getElementById('newsStatusFilter')?.value || '';
    
    let filtered = [...newsArticles];
    
    // Apply search filter
    if (search) {
        filtered = filtered.filter(a => 
            a.title?.toLowerCase().includes(search) ||
            a.summary?.toLowerCase().includes(search) ||
            a.author?.toLowerCase().includes(search)
        );
    }
    
    // Apply category filter
    if (category) {
        filtered = filtered.filter(a => a.category === category);
    }
    
    // Apply status filter
    if (status) {
        if (status === 'published') {
            filtered = filtered.filter(a => a.published !== false);
        } else if (status === 'draft') {
            filtered = filtered.filter(a => a.published === false);
        }
    }
    
    renderNewsArticles(filtered);
}

function buildPaginationHtml(currentPage, totalItems, prefix) {
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (totalPages <= 1) return '';
    let html = `<div class="pagination-controls" style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:16px;">`;
    html += `<button class="btn btn-sm" onclick="${prefix}GoPage(${currentPage - 1})" ${currentPage <= 1 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i> Prev</button>`;
    html += `<span style="font-size:.85rem;color:#666;">Page ${currentPage} of ${totalPages} (${totalItems} items)</span>`;
    html += `<button class="btn btn-sm" onclick="${prefix}GoPage(${currentPage + 1})" ${currentPage >= totalPages ? 'disabled' : ''}>Next <i class="fas fa-chevron-right"></i></button>`;
    html += `</div>`;
    return html;
}

window.newsGoPage = function(page) { newsCurrentPage = page; filterAndRenderNews(); };
window.eventsGoPage = function(page) { eventsCurrentPage = page; filterAndRenderEvents(); };

function renderNewsArticles(articles) {
    const container = document.getElementById('newsArticlesList');
    
    if (!articles || articles.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-newspaper"></i>
                <h3>No Articles Found</h3>
                <p>Create your first news article to get started.</p>
                <button class="btn btn-primary" onclick="openNewsModal()">
                    <i class="fas fa-plus"></i> Add Article
                </button>
            </div>
        `;
        return;
    }

    // Pagination
    const totalItems = articles.length;
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (newsCurrentPage > totalPages) newsCurrentPage = totalPages;
    const pageArticles = articles.slice((newsCurrentPage - 1) * PAGE_SIZE, newsCurrentPage * PAGE_SIZE);
    
    container.innerHTML = `
        <div class="articles-grid">
            ${pageArticles.map(article => `
                <div class="article-card" data-article-id="${article.id}">
                    <div class="article-image">
                        ${article.image 
                            ? `<img src="${article.image}" alt="${escapeHtml(article.title)}" onerror="this.parentElement.innerHTML='<i class=\\'fas fa-newspaper\\'></i>'">`
                            : '<i class="fas fa-newspaper"></i>'
                        }
                    </div>
                    <div class="article-content">
                        <h3 class="article-title">${escapeHtml(article.title)}</h3>
                        <div class="article-meta">
                            <span><i class="fas fa-user"></i> ${escapeHtml(article.author || 'Unknown')}</span>
                            <span><i class="fas fa-calendar"></i> ${article.date || 'No date'}</span>
                        </div>
                        <p class="article-excerpt">${escapeHtml(article.summary || 'No summary available')}</p>
                        <div class="article-badges">
                            ${article.published !== false 
                                ? '<span class="badge-small badge-published">Published</span>'
                                : '<span class="badge-small badge-draft">Draft</span>'
                            }
                            ${article.featured 
                                ? '<span class="badge-small badge-featured">Featured</span>'
                                : ''
                            }
                            ${article.category 
                                ? `<span class="badge-small badge-category">${article.category}</span>`
                                : ''
                            }
                        </div>
                    </div>
                    <div class="article-actions">
                        <button class="btn-action btn-edit" data-action="edit-news" data-id="${article.id}">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-action btn-view" data-action="view-news" data-id="${article.id}">
                            <i class="fas fa-eye"></i> View
                        </button>
                        <button class="btn-action btn-delete" data-action="delete-news" data-id="${article.id}" data-title="${escapeHtml(article.title).replace(/"/g, '&quot;')}">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
        ${buildPaginationHtml(newsCurrentPage, totalItems, 'news')}
    `;
    
    // Add event delegation for buttons
    container.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', handleNewsAction);
    });
}

function handleNewsAction(e) {
    const btn = e.currentTarget;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const title = btn.dataset.title;
    
    switch(action) {
        case 'edit-news':
            editNews(id);
            break;
        case 'view-news':
            viewArticle(id);
            break;
        case 'delete-news':
            confirmDeleteNews(id, title);
            break;
    }
}

function openNewsModal(article = null) {
    const modal = document.getElementById('newsModal');
    const title = document.getElementById('newsModalTitle');
    
    // Reset form
    document.getElementById('newsForm').reset();
    document.getElementById('newsId').value = '';
    
    // Reset image state
    if (typeof currentImageUrl !== 'undefined') currentImageUrl = '';
    if (typeof hideImagePreview === 'function') hideImagePreview();
    if (typeof switchImageTab === 'function') switchImageTab('upload');
    
    // Set default date to today
    document.getElementById('newsDate').value = new Date().toISOString().split('T')[0];
    
    // Reset Quill editor
    if (quillEditor) {
        quillEditor.root.innerHTML = '';
    }
    
    if (article) {
        title.textContent = 'Edit Article';
        document.getElementById('newsId').value = article.id;
        document.getElementById('newsTitle').value = article.title || '';
        document.getElementById('newsSummary').value = article.summary || '';
        document.getElementById('newsAuthor').value = article.author || '';
        document.getElementById('newsDate').value = article.date || '';
        document.getElementById('newsCategory').value = article.category || '';
        document.getElementById('newsCampus').value = article.campus || 'both';
        document.getElementById('newsImage').value = article.image || '';
        document.getElementById('newsFeatured').checked = article.featured || false;
        document.getElementById('newsPublished').checked = article.published !== false;
        
        if (quillEditor && article.content) {
            quillEditor.root.innerHTML = article.content;
        }
        
        // If editing and article has image, show it
        if (article.image && typeof showImagePreview === 'function') {
            currentImageUrl = article.image;
            showImagePreview(article.image);
        }
    } else {
        title.textContent = 'Add New Article';
    }
    
    modal.classList.add('active');
}

function closeNewsModal() {
    document.getElementById('newsModal').classList.remove('active');
}

async function editNews(id) {
    // Use == for loose equality since id from data-attribute is string but JSON has number
    const article = newsArticles.find(a => a.id == id);
    if (article) {
        openNewsModal(article);
    } else {
        showToast('Article not found in cache. Refreshing...', 'warning');
        await loadNewsArticles();
    }
}

async function saveNews() {
    const id = document.getElementById('newsId').value;
    const title = document.getElementById('newsTitle').value.trim();
    const summary = document.getElementById('newsSummary').value.trim();
    const author = document.getElementById('newsAuthor').value.trim();
    const date = document.getElementById('newsDate').value;
    const category = document.getElementById('newsCategory').value;
    const campus = document.getElementById('newsCampus').value;
    const image = document.getElementById('newsImage').value.trim();
    const featured = document.getElementById('newsFeatured').checked;
    const published = document.getElementById('newsPublished').checked;
    const rawContent = quillEditor ? quillEditor.root.innerHTML : '';
    const content = typeof DOMPurify !== 'undefined' ? DOMPurify.sanitize(rawContent) : rawContent;
    
    // Validation
    if (!title || !author || !date || !category) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const articleData = {
        title,
        summary,
        author,
        date,
        category,
        campus,
        image,
        featured,
        published,
        content
    };
    
    // Include ID when updating
    if (id) {
        articleData.id = parseInt(id);
    }
    
    try {
        let response;
        
        if (id) {
            // Update existing article
            response = await fetch(`${API_BASE}/news-api.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(articleData)
            });
        } else {
            // Create new article
            response = await fetch(`${API_BASE}/news-api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(articleData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            showToast(id ? 'Article updated successfully!' : 'Article created successfully!', 'success');
            closeNewsModal();
            loadNewsArticles();
            loadDashboardData();
        } else {
            throw new Error(result.message || 'Failed to save article');
        }
    } catch (error) {
        console.error('Error saving article:', error);
        showToast(error.message, 'error');
    }
}

function confirmDeleteNews(id, title) {
    document.getElementById('deleteMessage').textContent = `Are you sure you want to delete "${title}"?`;
    deleteCallback = () => deleteNews(id);
    document.getElementById('confirmDeleteBtn').onclick = deleteCallback;
    document.getElementById('deleteModal').classList.add('active');
}

async function deleteNews(id) {
    try {
        const response = await fetch(`${API_BASE}/news-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: parseInt(id) })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Article deleted successfully!', 'success');
            closeDeleteModal();
            loadNewsArticles();
            loadDashboardData();
        } else {
            throw new Error(result.message || 'Failed to delete article');
        }
    } catch (error) {
        console.error('Error deleting article:', error);
        showToast(error.message, 'error');
    }
}

function viewArticle(id) {
    window.open(`../../pages/article.html?id=${id}`, '_blank');
}

// ==========================================
// CALENDAR EVENTS MANAGER
// ==========================================
async function loadCalendarEvents() {
    const container = document.getElementById('eventsTableContainer');
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading events...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/events-api.php`);
        const data = await response.json();
        
        if (data.success) {
            calendarEvents = data.events || [];
            filterAndRenderEvents();
        } else {
            throw new Error(data.message || 'Failed to load events');
        }
    } catch (error) {
        console.error('Error loading events:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle" style="color: #c62828;"></i>
                <h3>Failed to Load Events</h3>
                <p>${error.message ? error.message.replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'Unknown error'}</p>
                <button class="btn btn-primary" onclick="loadCalendarEvents()">
                    <i class="fas fa-redo"></i> Try Again
                </button>
            </div>
        `;
    }
}

function filterAndRenderEvents() {
    eventsCurrentPage = 1; // Reset to page 1 on filter change
    const month = document.getElementById('eventMonthFilter')?.value || '';
    const type = document.getElementById('eventTypeFilter')?.value || '';
    
    let filtered = [...calendarEvents];
    
    // Apply month filter
    if (month) {
        filtered = filtered.filter(e => {
            const eventMonth = e.date?.split('-')[1];
            return eventMonth === month;
        });
    }
    
    // Apply type filter
    if (type) {
        filtered = filtered.filter(e => e.type === type);
    }
    
    // Sort by date
    filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    renderCalendarEvents(filtered);
}

function renderCalendarEvents(events) {
    const container = document.getElementById('eventsTableContainer');
    
    if (!events || events.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar"></i>
                <h3>No Events Found</h3>
                <p>Create your first calendar event to get started.</p>
                <button class="btn btn-primary" onclick="openEventModal()">
                    <i class="fas fa-plus"></i> Add Event
                </button>
            </div>
        `;
        return;
    }

    // Pagination
    const totalItems = events.length;
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    if (eventsCurrentPage > totalPages) eventsCurrentPage = totalPages;
    const pageEvents = events.slice((eventsCurrentPage - 1) * PAGE_SIZE, eventsCurrentPage * PAGE_SIZE);
    
    container.innerHTML = `
        <table class="events-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Event Title</th>
                    <th>Type</th>
                    <th>Location</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${pageEvents.map(event => `
                    <tr data-event-id="${event.id}">
                        <td>
                            <strong>${formatDate(event.date)}</strong>
                        </td>
                        <td>
                            <strong>${escapeHtml(event.title)}</strong>
                            ${event.description ? `<br><small style="color: #666;">${escapeHtml(event.description.substring(0, 50))}${event.description.length > 50 ? '...' : ''}</small>` : ''}
                        </td>
                        <td>
                            <span class="event-type-badge type-${event.type || 'academic'}">
                                ${event.type ? event.type.charAt(0).toUpperCase() + event.type.slice(1) : 'Academic'}
                            </span>
                        </td>
                        <td>${escapeHtml(event.location || 'TBA')}</td>
                        <td>
                            <div style="display: flex; gap: 0.5rem;">
                                <button class="btn-action btn-edit" data-action="edit-event" data-id="${event.id}">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button class="btn-action btn-delete" data-action="delete-event" data-id="${event.id}" data-title="${escapeHtml(event.title).replace(/"/g, '&quot;')}">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
        ${buildPaginationHtml(eventsCurrentPage, totalItems, 'events')}
    `;
    
    // Add event delegation for buttons
    container.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', handleEventAction);
    });
}

function handleEventAction(e) {
    const btn = e.currentTarget;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    const title = btn.dataset.title;
    
    switch(action) {
        case 'edit-event':
            editEvent(id);
            break;
        case 'delete-event':
            confirmDeleteEvent(id, title);
            break;
    }
}

function openEventModal(event = null) {
    const modal = document.getElementById('eventModal');
    const title = document.getElementById('eventModalTitle');
    
    // Reset form
    document.getElementById('eventForm').reset();
    document.getElementById('eventId').value = '';
    
    // Set default date to today
    document.getElementById('eventDate').value = new Date().toISOString().split('T')[0];
    
    if (event) {
        title.textContent = 'Edit Event';
        document.getElementById('eventId').value = event.id;
        document.getElementById('eventTitle').value = event.title || '';
        document.getElementById('eventDate').value = event.date || '';
        document.getElementById('eventType').value = event.type || '';
        document.getElementById('eventLocation').value = event.location || '';
        document.getElementById('eventDescription').value = event.description || '';
    } else {
        title.textContent = 'Add New Event';
    }
    
    modal.classList.add('active');
}

function closeEventModal() {
    document.getElementById('eventModal').classList.remove('active');
}

function editEvent(id) {
    // Use == for loose equality since id from data-attribute is string but JSON has number
    const event = calendarEvents.find(e => e.id == id);
    if (event) {
        openEventModal(event);
    } else {
        showToast('Event not found in cache. Refreshing...', 'warning');
        loadCalendarEvents();
    }
}

async function saveEvent() {
    const id = document.getElementById('eventId').value;
    const title = document.getElementById('eventTitle').value.trim();
    const date = document.getElementById('eventDate').value;
    const type = document.getElementById('eventType').value;
    const location = document.getElementById('eventLocation').value.trim();
    const description = document.getElementById('eventDescription').value.trim();
    
    // Validation
    if (!title || !date || !type) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    const eventData = {
        title,
        date,
        type,
        location,
        description
    };
    
    // Include ID when updating
    if (id) {
        eventData.id = parseInt(id);
    }
    
    try {
        let response;
        
        if (id) {
            // Update existing event
            response = await fetch(`${API_BASE}/events-api.php`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        } else {
            // Create new event
            response = await fetch(`${API_BASE}/events-api.php`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(eventData)
            });
        }
        
        const result = await response.json();
        
        if (result.success) {
            showToast(id ? 'Event updated successfully!' : 'Event created successfully!', 'success');
            closeEventModal();
            loadCalendarEvents();
            loadDashboardData();
        } else {
            throw new Error(result.message || 'Failed to save event');
        }
    } catch (error) {
        console.error('Error saving event:', error);
        showToast(error.message, 'error');
    }
}

function confirmDeleteEvent(id, title) {
    document.getElementById('deleteMessage').textContent = `Are you sure you want to delete "${title}"?`;
    deleteCallback = () => deleteEvent(id);
    document.getElementById('confirmDeleteBtn').onclick = deleteCallback;
    document.getElementById('deleteModal').classList.add('active');
}

async function deleteEvent(id) {
    try {
        const response = await fetch(`${API_BASE}/events-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: parseInt(id) })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Event deleted successfully!', 'success');
            closeDeleteModal();
            loadCalendarEvents();
            loadDashboardData();
        } else {
            throw new Error(result.message || 'Failed to delete event');
        }
    } catch (error) {
        console.error('Error deleting event:', error);
        showToast(error.message, 'error');
    }
}

function closeDeleteModal() {
    document.getElementById('deleteModal').classList.remove('active');
}

// ==========================================
// FILTERS SETUP
// ==========================================
function setupFilters() {
    // News filters
    document.getElementById('newsSearchInput')?.addEventListener('input', debounce(filterAndRenderNews, 300));
    document.getElementById('newsCategoryFilter')?.addEventListener('change', filterAndRenderNews);
    document.getElementById('newsStatusFilter')?.addEventListener('change', filterAndRenderNews);
    
    // Event filters
    document.getElementById('eventMonthFilter')?.addEventListener('change', filterAndRenderEvents);
    document.getElementById('eventTypeFilter')?.addEventListener('change', filterAndRenderEvents);
}

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'fa-check-circle' : 
                 type === 'error' ? 'fa-times-circle' : 'fa-exclamation-circle';
    
    toast.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${escapeHtml(message)}</span>
    `;
    
    container.appendChild(toast);
    
    // Remove after 4 seconds
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateStr) {
    if (!dateStr) return 'No date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}

function getCategoryColor(category) {
    const colors = {
        'Academic': '#1565c0',
        'Admissions': '#00897b',
        'Announcements': '#c62828',
        'Achievements': '#2e7d32',
        'Campus News': '#5e35b1',
        'Events': '#7b1fa2',
        'General': '#455a64',
        'Sports': '#ef6c00'
    };
    return colors[category] || '#1c6e1f';
}

function getEventTypeColor(type) {
    const colors = {
        'academic': '#1565c0',
        'sports': '#ef6c00',
        'cultural': '#7b1fa2',
        'holiday': '#c62828',
        'exam': '#c2185b',
        'meeting': '#2e7d32',
        'school': '#0097a7'
    };
    return colors[type] || '#1c6e1f';
}

function getEventTypeIcon(type) {
    const icons = {
        'academic': 'fa-graduation-cap',
        'sports': 'fa-basketball-ball',
        'cultural': 'fa-music',
        'holiday': 'fa-umbrella-beach',
        'exam': 'fa-file-alt',
        'meeting': 'fa-users',
        'school': 'fa-school'
    };
    return icons[type] || 'fa-calendar';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// ==========================================
// AUTHENTICATION
// ==========================================
function handleLogout() {
    if (confirm('Are you sure you want to logout?')) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        fetch('../../api/chatbot-auth.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ action: 'logout' }),
            signal: controller.signal
        })
            .then(() => { clearTimeout(timeout); window.location.href = 'login.html'; })
            .catch(() => { clearTimeout(timeout); window.location.href = 'login.html'; });
    }
}

// Close modals on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeNewsModal();
        closeEventModal();
        closeDeleteModal();
    }
});

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
            overlay.classList.remove('active');
        }
    });
});

// ==========================================
// IMAGE UPLOAD FUNCTIONALITY
// ==========================================
let currentImageUrl = '';

function switchImageTab(tab) {
    // Update tabs
    document.querySelectorAll('.image-tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`.image-tab[data-tab="${tab}"]`)?.classList.add('active');
    
    // Update content
    document.querySelectorAll('.image-tab-content').forEach(c => c.classList.remove('active'));
    document.getElementById(`tab-${tab}`)?.classList.add('active');
}

function handleImageUpload(input) {
    const file = input.files[0];
    if (!file) return;
    
    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Invalid file type. Only JPG, PNG, GIF, and WebP images are allowed.', 'error');
        input.value = '';
        return;
    }
    
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        showToast('File is too large. Maximum size is 5MB.', 'error');
        input.value = '';
        return;
    }
    
    // Show progress
    const progressContainer = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const uploadStatus = document.getElementById('uploadStatus');
    progressContainer.style.display = 'block';
    progressFill.style.width = '0%';
    uploadStatus.textContent = 'Uploading...';
    
    // Create form data
    const formData = new FormData();
    formData.append('image', file);
    
    // Upload using XMLHttpRequest for progress tracking
    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            progressFill.style.width = percent + '%';
            uploadStatus.textContent = `Uploading... ${percent}%`;
        }
    });
    
    xhr.addEventListener('load', () => {
        try {
            const response = JSON.parse(xhr.responseText);
            if (response.success) {
                progressFill.style.width = '100%';
                uploadStatus.textContent = 'Upload complete!';
                
                // Set the image URL
                currentImageUrl = response.url;
                document.getElementById('newsImage').value = currentImageUrl;
                
                // Show preview
                showImagePreview(currentImageUrl);
                
                // Hide progress after a moment
                setTimeout(() => {
                    progressContainer.style.display = 'none';
                }, 1500);
                
                showToast('Image uploaded successfully!', 'success');
            } else {
                throw new Error(response.message || 'Upload failed');
            }
        } catch (error) {
            progressContainer.style.display = 'none';
            showToast(error.message, 'error');
        }
    });
    
    xhr.addEventListener('error', () => {
        progressContainer.style.display = 'none';
        showToast('Upload failed. Please try again.', 'error');
    });
    
    xhr.open('POST', `${API_BASE}/upload-image.php`);
    xhr.send(formData);
}

function previewImageFromUrl() {
    const url = document.getElementById('newsImage').value.trim();
    if (url) {
        currentImageUrl = url;
        showImagePreview(url);
    } else {
        hideImagePreview();
    }
}

function showImagePreview(url) {
    const container = document.getElementById('imagePreviewContainer');
    const img = document.getElementById('imagePreview');
    
    if (!container || !img) {
        console.error('Image preview elements not found');
        return;
    }
    
    // Convert relative path to proper URL for preview
    // Current page is at: pages/chatbotintegration/dashboard.html
    // API returns: ../uploads/news/... (relative to api/ folder)
    // We need: ../../uploads/news/... (relative to pages/chatbotintegration/)
    let previewUrl = url;
    if (url.startsWith('../uploads/')) {
        // Path from API is relative to api/ folder, convert to be relative from pages/chatbotintegration/
        previewUrl = url.replace('../uploads/', '../../uploads/');
        console.log('Converted path from', url, 'to', previewUrl);
    } else if (url.startsWith('uploads/')) {
        // Absolute path from root
        previewUrl = '../../' + url;
    }
    
    // Show loading state
    container.style.display = 'block';
    img.style.opacity = '0.5';
    
    img.onload = () => {
        img.style.opacity = '1';
        console.log('Image preview loaded successfully:', previewUrl);
    };
    
    img.onerror = () => {
        console.error('Failed to load image preview:', previewUrl);
        // Try with original URL as fallback (for external URLs)
        if (previewUrl !== url) {
            console.log('Trying original URL:', url);
            img.src = url;
        } else {
            container.style.display = 'none';
            const urlTab = document.getElementById('tab-url');
            if (urlTab && urlTab.classList.contains('active')) {
                showToast('Could not load image from URL', 'warning');
            }
        }
    };
    
    img.src = previewUrl;
}

function hideImagePreview() {
    const container = document.getElementById('imagePreviewContainer');
    const img = document.getElementById('imagePreview');
    if (container) container.style.display = 'none';
    if (img) img.src = '';
}

function removeImage() {
    currentImageUrl = '';
    const newsImage = document.getElementById('newsImage');
    const newsImageFile = document.getElementById('newsImageFile');
    if (newsImage) newsImage.value = '';
    if (newsImageFile) newsImageFile.value = '';
    hideImagePreview();
    showToast('Image removed', 'success');
}

// Setup drag and drop
document.addEventListener('DOMContentLoaded', () => {
    const dropzone = document.getElementById('imageDropzone');
    if (dropzone) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, preventDefaults, false);
        });
        
        ['dragenter', 'dragover'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => dropzone.classList.add('dragover'), false);
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            dropzone.addEventListener(eventName, () => dropzone.classList.remove('dragover'), false);
        });
        
        dropzone.addEventListener('drop', handleDrop, false);
    }
});

function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
}

function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    
    if (files.length > 0) {
        const fileInput = document.getElementById('newsImageFile');
        fileInput.files = files;
        handleImageUpload(fileInput);
    }
}

// ==========================================
// IMAGE GALLERY MANAGEMENT
// ==========================================
let galleryAlbums = [];
let galleryImages = [];
let currentAlbumId = null;

async function loadGallery() {
    const container = document.getElementById('galleryContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading gallery...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/gallery-api.php?type=all`);
        const data = await response.json();
        
        if (data.success) {
            galleryAlbums = data.albums || [];
            galleryImages = data.images || [];
            renderGalleryAlbums();
        } else {
            throw new Error(data.message || 'Failed to load gallery');
        }
    } catch (error) {
        console.error('Error loading gallery:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-circle" style="color: #c62828;"></i>
                <h3>Failed to Load Gallery</h3>
                <p>${error.message ? error.message.replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'Unknown error'}</p>
                <button class="btn btn-primary" onclick="loadGallery()">Try Again</button>
            </div>
        `;
    }
}

function renderGalleryAlbums() {
    const container = document.getElementById('galleryContainer');
    
    if (currentAlbumId) {
        renderAlbumImages();
        return;
    }
    
    if (!galleryAlbums || galleryAlbums.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-images"></i>
                <h3>No Albums Yet</h3>
                <p>Create your first album to start organizing images.</p>
                <button class="btn btn-primary" onclick="openAlbumModal()">
                    <i class="fas fa-plus"></i> Create Album
                </button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="gallery-albums-grid">
            ${galleryAlbums.map(album => {
                // Calculate image count from galleryImages array for accurate count
                const imageCount = galleryImages.filter(img => img.albumId == album.id).length;
                // Find cover image - use first image in album if no cover set
                const albumImgs = galleryImages.filter(img => img.albumId == album.id);
                const coverImg = album.coverImage || (albumImgs.length > 0 ? albumImgs[0].url : '');
                return `
                <div class="album-card" onclick="openAlbum(${album.id})">
                    <div class="album-cover">
                        ${coverImg 
                            ? `<img src="${coverImg.replace('../uploads/', '../../uploads/')}" alt="${escapeHtml(album.name)}">`
                            : '<i class="fas fa-folder"></i>'
                        }
                        <span class="album-count">${imageCount} images</span>
                    </div>
                    <div class="album-info">
                        <h4>${escapeHtml(album.name)}</h4>
                        <p>${escapeHtml(album.description || 'No description')}</p>
                    </div>
                    <div class="album-actions" onclick="event.stopPropagation()">
                        <button class="btn-action btn-edit" onclick="editAlbum(${album.id})">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action btn-delete" onclick="deleteAlbum(${album.id}, '${escapeHtml(album.name).replace(/'/g, "\\'")}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;}).join('')}
        </div>
    `;
}

function openAlbum(albumId) {
    currentAlbumId = albumId;
    renderAlbumImages();
}

function renderAlbumImages() {
    const container = document.getElementById('galleryContainer');
    const album = galleryAlbums.find(a => a.id == currentAlbumId);
    const albumImages = galleryImages.filter(img => img.albumId == currentAlbumId);
    
    container.innerHTML = `
        <div class="album-header">
            <button class="btn btn-secondary" onclick="backToAlbums()">
                <i class="fas fa-arrow-left"></i> Back to Albums
            </button>
            <h2>${escapeHtml(album?.name || 'Album')}</h2>
            <button class="btn btn-primary" onclick="openGalleryUploadModal()">
                <i class="fas fa-plus"></i> Add Images
            </button>
        </div>
        
        ${albumImages.length === 0 ? `
            <div class="empty-state">
                <i class="fas fa-image"></i>
                <h3>No Images Yet</h3>
                <p>Add images to this album.</p>
                <button class="btn btn-primary" onclick="openGalleryUploadModal()">
                    <i class="fas fa-upload"></i> Upload Images
                </button>
            </div>
        ` : `
            <div class="gallery-images-grid">
                ${albumImages.map(img => `
                    <div class="gallery-image-card">
                        <img src="${img.url.replace('../uploads/', '../../uploads/')}" alt="${escapeHtml(img.title || 'Image')}" onclick="viewGalleryImage('${img.url.replace('../uploads/', '../../uploads/')}')">
                        <div class="image-overlay">
                            <span>${escapeHtml(img.title || 'Untitled')}</span>
                            <button class="btn-delete-image" onclick="deleteGalleryImage(${img.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                `).join('')}
            </div>
        `}
    `;
}

function backToAlbums() {
    currentAlbumId = null;
    renderGalleryAlbums();
}

function openAlbumModal(album = null) {
    document.getElementById('albumModal').classList.add('active');
    document.getElementById('albumForm').reset();
    document.getElementById('albumId').value = '';
    document.getElementById('albumModalTitle').textContent = album ? 'Edit Album' : 'Create Album';
    
    if (album) {
        document.getElementById('albumId').value = album.id;
        document.getElementById('albumName').value = album.name || '';
        document.getElementById('albumDescription').value = album.description || '';
        document.getElementById('albumCampus').value = album.campus || 'both';
    }
}

function closeAlbumModal() {
    document.getElementById('albumModal').classList.remove('active');
}

async function saveAlbum() {
    const id = document.getElementById('albumId').value;
    const name = document.getElementById('albumName').value.trim();
    const description = document.getElementById('albumDescription').value.trim();
    const campus = document.getElementById('albumCampus').value;
    
    if (!name) {
        showToast('Please enter album name', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/gallery-api.php`, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: id ? undefined : 'create_album',
                type: 'album',
                id: id ? parseInt(id) : undefined,
                name,
                description,
                campus
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(id ? 'Album updated!' : 'Album created!', 'success');
            closeAlbumModal();
            loadGallery();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function editAlbum(albumId) {
    const album = galleryAlbums.find(a => a.id == albumId);
    if (album) openAlbumModal(album);
}

async function deleteAlbum(albumId, albumName) {
    if (!confirm(`Delete album "${albumName}" and all its images?`)) return;
    
    try {
        const response = await fetch(`${API_BASE}/gallery-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'album', id: albumId })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Album deleted!', 'success');
            loadGallery();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function openGalleryUploadModal() {
    document.getElementById('galleryUploadModal').classList.add('active');
    document.getElementById('galleryImageTitle').value = '';
    document.getElementById('galleryImageFile').value = '';
    document.getElementById('galleryUploadProgress').style.display = 'none';
}

function closeGalleryUploadModal() {
    document.getElementById('galleryUploadModal').classList.remove('active');
}

function handleGalleryImageUpload(input) {
    const file = input.files[0];
    if (!file) return;
    
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
        showToast('Invalid file type', 'error');
        return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
        showToast('File too large (max 10MB)', 'error');
        return;
    }
    
    const progressContainer = document.getElementById('galleryUploadProgress');
    const progressFill = document.getElementById('galleryProgressFill');
    progressContainer.style.display = 'block';
    progressFill.style.width = '0%';
    
    const formData = new FormData();
    formData.append('image', file);
    formData.append('albumId', currentAlbumId);
    
    const xhr = new XMLHttpRequest();
    
    xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            progressFill.style.width = percent + '%';
        }
    });
    
    xhr.addEventListener('load', async () => {
        try {
            const response = JSON.parse(xhr.responseText);
            if (response.success) {
                // Add image to gallery
                const title = document.getElementById('galleryImageTitle').value.trim();
                await fetch(`${API_BASE}/gallery-api.php`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'add_image',
                        albumId: currentAlbumId,
                        url: response.url,
                        title: title || file.name
                    })
                });
                
                showToast('Image added!', 'success');
                closeGalleryUploadModal();
                loadGallery();
            } else {
                throw new Error(response.message);
            }
        } catch (error) {
            showToast(error.message, 'error');
        }
        progressContainer.style.display = 'none';
    });
    
    xhr.open('POST', `${API_BASE}/upload-gallery.php`);
    xhr.send(formData);
}

async function deleteGalleryImage(imageId) {
    if (!confirm('Delete this image?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/gallery-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type: 'image', id: imageId })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Image deleted!', 'success');
            loadGallery();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function viewGalleryImage(url) {
    window.open(url, '_blank');
}

// ==========================================
// ANALYTICS DASHBOARD
// ==========================================
async function loadAnalytics() {
    const container = document.getElementById('analyticsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading analytics...</p>
        </div>
    `;
    
    try {
        const periodSelect = document.getElementById('analyticsPeriod');
        const period = periodSelect ? periodSelect.value : '7days';
        const response = await fetch(`${API_BASE}/analytics-api.php?type=summary&period=${encodeURIComponent(period)}`);
        const data = await response.json();
        
        if (data.success) {
            renderAnalytics(data);
        } else {
            throw new Error(data.message || 'Failed to load analytics');
        }
    } catch (error) {
        console.error('Error loading analytics:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-chart-line"></i>
                <h3>Analytics Data</h3>
                <p>Start tracking visitor data to see analytics here.</p>
            </div>
        `;
    }
}

function renderAnalytics(data) {
    const container = document.getElementById('analyticsContainer');
    const { summary, dailyStats, topPages, topQueries } = data;
    
    container.innerHTML = `
        <div class="analytics-stats-grid">
            <div class="stat-card">
                <div class="stat-icon" style="background: #e3f2fd;"><i class="fas fa-eye" style="color: #1565c0;"></i></div>
                <div class="stat-info">
                    <h3>${summary.todayViews}</h3>
                    <p>Today's Views</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #e8f5e9;"><i class="fas fa-users" style="color: #2e7d32;"></i></div>
                <div class="stat-info">
                    <h3>${summary.todayVisitors}</h3>
                    <p>Today's Visitors</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #fff3e0;"><i class="fas fa-chart-bar" style="color: #ef6c00;"></i></div>
                <div class="stat-info">
                    <h3>${summary.totalViews}</h3>
                    <p>Total Views (30 days)</p>
                </div>
            </div>
            <div class="stat-card">
                <div class="stat-icon" style="background: #f3e5f5;"><i class="fas fa-robot" style="color: #7b1fa2;"></i></div>
                <div class="stat-info">
                    <h3>${summary.totalChatbotQueries}</h3>
                    <p>Chatbot Queries</p>
                </div>
            </div>
        </div>
        
        <div class="analytics-charts-grid">
            <div class="chart-card">
                <h3><i class="fas fa-chart-line"></i> Daily Traffic (Last 7 Days)</h3>
                <div class="simple-chart">
                    ${dailyStats.map(day => `
                        <div class="chart-bar-container">
                            <div class="chart-bar" style="height: ${Math.max(day.views * 5, 5)}px;" title="${day.views} views"></div>
                            <span class="chart-label">${day.date.slice(5)}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="chart-card">
                <h3><i class="fas fa-file-alt"></i> Top Pages</h3>
                <div class="top-list">
                    ${Object.keys(topPages).length > 0 
                        ? Object.entries(topPages).map(([page, count]) => `
                            <div class="top-item">
                                <span class="top-item-name">${escapeHtml(page.split('/').pop() || page)}</span>
                                <span class="top-item-count">${count} views</span>
                            </div>
                        `).join('')
                        : '<p style="color: #999;">No data yet</p>'
                    }
                </div>
            </div>
            
            <div class="chart-card">
                <h3><i class="fas fa-question-circle"></i> Top Chatbot Questions</h3>
                <div class="top-list">
                    ${Object.keys(topQueries).length > 0 
                        ? Object.entries(topQueries).map(([query, count]) => `
                            <div class="top-item">
                                <span class="top-item-name">"${escapeHtml(query.substring(0, 40))}${query.length > 40 ? '...' : ''}"</span>
                                <span class="top-item-count">${count}x</span>
                            </div>
                        `).join('')
                        : '<p style="color: #999;">No queries yet</p>'
                    }
                </div>
            </div>
        </div>
    `;
}

// ==========================================
// CHATBOT RESPONSES MANAGEMENT
// ==========================================
let chatbotResponses = [];

async function loadChatbotResponses() {
    const container = document.getElementById('chatbotResponsesList');
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading responses...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/chatbot-responses-api.php?type=responses`);
        const data = await response.json();
        
        if (data.success) {
            chatbotResponses = data.responses || [];
            renderChatbotResponses();
        } else {
            throw new Error(data.message || 'Failed to load responses');
        }
    } catch (error) {
        console.error('Error loading chatbot responses:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-robot"></i>
                <h3>Chatbot Responses</h3>
                <p>Manage your chatbot knowledge base here.</p>
                <button class="btn btn-primary" onclick="openResponseModal()">
                    <i class="fas fa-plus"></i> Add Response
                </button>
            </div>
        `;
    }
}

function renderChatbotResponses() {
    const container = document.getElementById('chatbotResponsesList');
    const search = document.getElementById('responseSearchInput')?.value.toLowerCase() || '';
    
    let filtered = chatbotResponses;
    if (search) {
        filtered = chatbotResponses.filter(r => 
            r.title?.toLowerCase().includes(search) ||
            r.category?.toLowerCase().includes(search) ||
            r.keywords?.some(k => k.toLowerCase().includes(search))
        );
    }
    
    if (!filtered || filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No Responses Found</h3>
                <p>Try a different search or add a new response.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="responses-grid">
            ${filtered.map(resp => `
                <div class="response-card ${resp.active ? '' : 'inactive'}">
                    <div class="response-header">
                        <h4>${escapeHtml(resp.title)}</h4>
                        <span class="response-category">${escapeHtml(resp.category)}</span>
                    </div>
                    <div class="response-keywords">
                        ${(resp.keywords || []).slice(0, 5).map(k => `<span class="keyword-tag">${escapeHtml(k)}</span>`).join('')}
                        ${resp.keywords?.length > 5 ? `<span class="keyword-more">+${resp.keywords.length - 5} more</span>` : ''}
                    </div>
                    <div class="response-preview">${escapeHtml(resp.response?.substring(0, 150))}${resp.response?.length > 150 ? '...' : ''}</div>
                    <div class="response-actions">
                        <button class="btn-action btn-edit" onclick="editResponse(${resp.id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-action btn-delete" onclick="deleteResponse(${resp.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                        <label class="toggle-active">
                            <input type="checkbox" ${resp.active ? 'checked' : ''} onchange="toggleResponse(${resp.id}, this.checked)">
                            <span>Active</span>
                        </label>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function openResponseModal(response = null) {
    document.getElementById('responseModal').classList.add('active');
    document.getElementById('responseForm').reset();
    document.getElementById('responseId').value = '';
    document.getElementById('responseModalTitle').textContent = response ? 'Edit Response' : 'Add Response';
    
    if (response) {
        document.getElementById('responseId').value = response.id;
        document.getElementById('responseTitle').value = response.title || '';
        document.getElementById('responseCategory').value = response.category || '';
        document.getElementById('responseKeywords').value = (response.keywords || []).join(', ');
        document.getElementById('responseText').value = response.response || '';
        document.getElementById('responsePriority').value = response.priority || 5;
        document.getElementById('responseActive').checked = response.active !== false;
    }
}

function closeResponseModal() {
    document.getElementById('responseModal').classList.remove('active');
}

async function saveResponse() {
    const id = document.getElementById('responseId').value;
    const title = document.getElementById('responseTitle').value.trim();
    const category = document.getElementById('responseCategory').value.trim();
    const keywordsStr = document.getElementById('responseKeywords').value;
    const responseText = document.getElementById('responseText').value.trim();
    const priority = parseInt(document.getElementById('responsePriority').value) || 5;
    const active = document.getElementById('responseActive').checked;
    
    if (!title || !responseText) {
        showToast('Please fill in title and response', 'error');
        return;
    }
    
    const keywords = keywordsStr.split(',').map(k => k.trim().toLowerCase()).filter(k => k);
    
    try {
        const response = await fetch(`${API_BASE}/chatbot-responses-api.php`, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                action: id ? undefined : 'create',
                id: id ? parseInt(id) : undefined,
                title,
                category,
                keywords,
                response: responseText,
                priority,
                active
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(id ? 'Response updated!' : 'Response created!', 'success');
            closeResponseModal();
            loadChatbotResponses();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function editResponse(responseId) {
    const resp = chatbotResponses.find(r => r.id == responseId);
    if (resp) openResponseModal(resp);
}

async function deleteResponse(responseId) {
    if (!confirm('Delete this response?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/chatbot-responses-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: responseId })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Response deleted!', 'success');
            loadChatbotResponses();
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function toggleResponse(responseId, active) {
    const resp = chatbotResponses.find(r => r.id == responseId);
    if (!resp) return;
    
    try {
        await fetch(`${API_BASE}/chatbot-responses-api.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...resp, id: responseId, active })
        });
        resp.active = active;
        showToast(`Response ${active ? 'activated' : 'deactivated'}`, 'success');
    } catch (error) {
        showToast('Failed to update', 'error');
    }
}

// ==========================================
// SITE SETTINGS MANAGEMENT
// ==========================================
let siteSettings = {};

async function loadSiteSettings() {
    const container = document.getElementById('siteSettingsContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <p>Loading settings...</p>
        </div>
    `;
    
    try {
        const response = await fetch(`${API_BASE}/site-settings-api.php`);
        const data = await response.json();
        
        if (data.success) {
            siteSettings = data.settings || {};
            renderSiteSettings();
        } else {
            throw new Error(data.message || 'Failed to load settings');
        }
    } catch (error) {
        console.error('Error loading settings:', error);
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-cog"></i>
                <h3>Settings Error</h3>
                <p>${error.message ? error.message.replace(/</g, '&lt;').replace(/>/g, '&gt;') : 'Unknown error'}</p>
            </div>
        `;
    }
}

function renderSiteSettings() {
    const container = document.getElementById('siteSettingsContainer');
    const { general, social, seo, appearance, features, lastUpdated, updatedBy } = siteSettings;
    
    container.innerHTML = `
        <div class="settings-info">
            <small>Last updated: ${lastUpdated || 'Never'} by ${updatedBy || 'Unknown'}</small>
        </div>
        
        <div class="settings-sections">
            <!-- General Settings -->
            <div class="settings-section">
                <h3><i class="fas fa-info-circle"></i> General Information</h3>
                <div class="settings-form">
                    <div class="form-group">
                        <label>Site Name</label>
                        <input type="text" id="setting-siteName" value="${escapeHtml(general?.siteName || '')}">
                    </div>
                    <div class="form-group">
                        <label>Tagline</label>
                        <input type="text" id="setting-siteTagline" value="${escapeHtml(general?.siteTagline || '')}">
                    </div>
                    <div class="form-group">
                        <label>Contact Email</label>
                        <input type="email" id="setting-contactEmail" value="${escapeHtml(general?.contactEmail || '')}">
                    </div>
                    <div class="form-group">
                        <label>Contact Phone</label>
                        <input type="text" id="setting-contactPhone" value="${escapeHtml(general?.contactPhone || '')}">
                    </div>
                </div>
            </div>
            
            <!-- Social Media -->
            <div class="settings-section">
                <h3><i class="fas fa-share-alt"></i> Social Media Links</h3>
                <div class="settings-form">
                    <div class="form-group">
                        <label><i class="fab fa-facebook"></i> Facebook</label>
                        <input type="url" id="setting-facebook" value="${escapeHtml(social?.facebook || '')}" placeholder="https://facebook.com/...">
                    </div>
                    <div class="form-group">
                        <label><i class="fab fa-twitter"></i> Twitter</label>
                        <input type="url" id="setting-twitter" value="${escapeHtml(social?.twitter || '')}" placeholder="https://twitter.com/...">
                    </div>
                    <div class="form-group">
                        <label><i class="fab fa-instagram"></i> Instagram</label>
                        <input type="url" id="setting-instagram" value="${escapeHtml(social?.instagram || '')}" placeholder="https://instagram.com/...">
                    </div>
                    <div class="form-group">
                        <label><i class="fab fa-youtube"></i> YouTube</label>
                        <input type="url" id="setting-youtube" value="${escapeHtml(social?.youtube || '')}" placeholder="https://youtube.com/...">
                    </div>
                </div>
            </div>
            
            <!-- SEO Settings -->
            <div class="settings-section">
                <h3><i class="fas fa-search"></i> SEO Settings</h3>
                <div class="settings-form">
                    <div class="form-group">
                        <label>Meta Title</label>
                        <input type="text" id="setting-metaTitle" value="${escapeHtml(seo?.metaTitle || '')}">
                    </div>
                    <div class="form-group">
                        <label>Meta Description</label>
                        <textarea id="setting-metaDescription" rows="2">${escapeHtml(seo?.metaDescription || '')}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Keywords</label>
                        <input type="text" id="setting-metaKeywords" value="${escapeHtml(seo?.metaKeywords || '')}" placeholder="Comma-separated keywords">
                    </div>
                </div>
            </div>
            
            <!-- Feature Toggles -->
            <div class="settings-section">
                <h3><i class="fas fa-toggle-on"></i> Feature Toggles</h3>
                <div class="settings-toggles">
                    <label class="toggle-setting">
                        <input type="checkbox" id="setting-enableChatbot" ${features?.enableChatbot ? 'checked' : ''}>
                        <span>Enable Chatbot</span>
                    </label>
                    <label class="toggle-setting">
                        <input type="checkbox" id="setting-enableCalendar" ${features?.enableCalendar ? 'checked' : ''}>
                        <span>Enable Calendar Widget</span>
                    </label>
                    <label class="toggle-setting">
                        <input type="checkbox" id="setting-showAnnouncements" ${appearance?.showAnnouncements ? 'checked' : ''}>
                        <span>Show Announcements</span>
                    </label>
                    <label class="toggle-setting">
                        <input type="checkbox" id="setting-enableDarkMode" ${appearance?.enableDarkMode ? 'checked' : ''}>
                        <span>Allow Dark Mode</span>
                    </label>
                    <label class="toggle-setting maintenance">
                        <input type="checkbox" id="setting-maintenanceMode" ${features?.maintenanceMode ? 'checked' : ''}>
                        <span>⚠️ Maintenance Mode</span>
                    </label>
                </div>
            </div>
        </div>
        
        <div class="settings-actions">
            <button class="btn btn-primary" onclick="saveSiteSettings()">
                <i class="fas fa-save"></i> Save All Settings
            </button>
            <button class="btn btn-secondary" onclick="loadSiteSettings()">
                <i class="fas fa-undo"></i> Reset
            </button>
        </div>
    `;
}

async function saveSiteSettings() {
    const updatedSettings = {
        general: {
            siteName: document.getElementById('setting-siteName')?.value || '',
            siteTagline: document.getElementById('setting-siteTagline')?.value || '',
            contactEmail: document.getElementById('setting-contactEmail')?.value || '',
            contactPhone: document.getElementById('setting-contactPhone')?.value || ''
        },
        social: {
            facebook: document.getElementById('setting-facebook')?.value || '',
            twitter: document.getElementById('setting-twitter')?.value || '',
            instagram: document.getElementById('setting-instagram')?.value || '',
            youtube: document.getElementById('setting-youtube')?.value || ''
        },
        seo: {
            metaTitle: document.getElementById('setting-metaTitle')?.value || '',
            metaDescription: document.getElementById('setting-metaDescription')?.value || '',
            metaKeywords: document.getElementById('setting-metaKeywords')?.value || ''
        },
        appearance: {
            enableDarkMode: document.getElementById('setting-enableDarkMode')?.checked || false,
            showAnnouncements: document.getElementById('setting-showAnnouncements')?.checked || false
        },
        features: {
            enableChatbot: document.getElementById('setting-enableChatbot')?.checked || false,
            enableCalendar: document.getElementById('setting-enableCalendar')?.checked || false,
            maintenanceMode: document.getElementById('setting-maintenanceMode')?.checked || false
        }
    };
    
    try {
        const response = await fetch(`${API_BASE}/site-settings-api.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ data: updatedSettings })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Settings saved successfully!', 'success');
            siteSettings = result.settings;
        } else {
            throw new Error(result.message);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Setup response search filter
document.getElementById('responseSearchInput')?.addEventListener('input', debounce(renderChatbotResponses, 300));

// ==========================================
// BROADCAST MANAGEMENT
// ==========================================
let broadcasts = [];

async function loadBroadcasts() {
    const container = document.getElementById('broadcastsList');
    if (!container) return;
    
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading broadcasts...</div>';
    
    try {
        // Load broadcasts and stats in parallel
        const [broadcastsRes, statsRes] = await Promise.all([
            fetch(`${API_BASE}/broadcast-api.php`),
            fetch(`${API_BASE}/broadcast-api.php?stats=true`)
        ]);
        
        const broadcastsData = await broadcastsRes.json();
        const statsData = await statsRes.json();
        
        if (broadcastsData.success) {
            broadcasts = broadcastsData.broadcasts || [];
            renderBroadcasts();
        }
        
        if (statsData.success) {
            document.getElementById('statTotalBroadcasts').textContent = statsData.stats.total_broadcasts || 0;
            document.getElementById('statTotalSent').textContent = statsData.stats.total_sent || 0;
            document.getElementById('statTotalDelivered').textContent = statsData.stats.total_delivered || 0;
            document.getElementById('statDrafts').textContent = statsData.stats.drafts || 0;
        }
    } catch (error) {
        console.error('Error loading broadcasts:', error);
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Failed to load broadcasts</p></div>`;
    }
}

function filterBroadcasts() {
    renderBroadcasts();
}

function renderBroadcasts() {
    const container = document.getElementById('broadcastsList');
    const filter = document.getElementById('broadcastFilter')?.value;
    
    let filtered = broadcasts;
    if (filter) {
        filtered = broadcasts.filter(b => b.status === filter);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bullhorn"></i>
                <h3>No broadcasts found</h3>
                <p>Create your first broadcast to engage with subscribers</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(b => `
        <div class="broadcast-card ${b.status}">
            <div class="broadcast-main">
                <h4>
                    ${escapeHtml(b.title)}
                    <span class="broadcast-status ${b.status}">${b.status === 'sent' ? 'Sent' : 'Draft'}</span>
                </h4>
                <div class="broadcast-message">${escapeHtml(b.message)}</div>
                <div class="broadcast-meta">
                    <span><i class="fas fa-clock"></i> ${formatRelativeDate(b.created_at)}</span>
                    <span><i class="fas fa-bullseye"></i> ${b.target === 'all' ? 'All' : b.target === 'messenger' ? 'Messenger' : 'Website'}</span>
                    ${b.status === 'sent' ? `
                        <span><i class="fas fa-paper-plane"></i> Sent: ${b.recipients_count || 0}</span>
                        <span><i class="fas fa-check-double"></i> Delivered: ${b.delivered_count || 0}</span>
                    ` : ''}
                </div>
            </div>
            <div class="broadcast-actions">
                ${b.status === 'draft' ? `
                    <button class="btn btn-sm btn-primary" onclick="sendBroadcast(${b.id})">
                        <i class="fas fa-paper-plane"></i> Send
                    </button>
                    <button class="btn btn-sm btn-secondary" onclick="editBroadcast(${b.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                ` : ''}
                <button class="btn btn-sm btn-danger" onclick="deleteBroadcast(${b.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function openBroadcastModal(broadcast = null) {
    const modal = document.getElementById('broadcastModal');
    const title = document.getElementById('broadcastModalTitle');
    const form = document.getElementById('broadcastForm');
    
    form.reset();
    document.getElementById('broadcastId').value = '';
    document.getElementById('broadcastCharCount').textContent = '0';
    
    if (broadcast) {
        title.textContent = 'Edit Broadcast';
        document.getElementById('broadcastId').value = broadcast.id;
        document.getElementById('broadcastTitle').value = broadcast.title;
        document.getElementById('broadcastMessage').value = broadcast.message;
        document.getElementById('broadcastTarget').value = broadcast.target;
        document.getElementById('broadcastCharCount').textContent = broadcast.message.length;
    } else {
        title.textContent = 'New Broadcast';
    }
    
    modal.classList.add('active');
    updateTargetCount();
    
    // Add character counter (only once)
    const msgEl = document.getElementById('broadcastMessage');
    if (msgEl && !msgEl._charCountBound) {
        msgEl.addEventListener('input', function() {
            document.getElementById('broadcastCharCount').textContent = this.value.length;
        });
        msgEl._charCountBound = true;
    }
}

function closeBroadcastModal() {
    document.getElementById('broadcastModal').classList.remove('active');
}

async function updateTargetCount() {
    const target = document.getElementById('broadcastTarget')?.value || 'all';
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php?target_count=${target}`);
        const data = await response.json();
        if (data.success) {
            document.getElementById('targetCount').textContent = data.count;
        }
    } catch (error) {
        console.error('Error getting target count:', error);
    }
}

async function saveBroadcast(sendNow = false) {
    const id = document.getElementById('broadcastId').value;
    const title = document.getElementById('broadcastTitle').value.trim();
    const message = document.getElementById('broadcastMessage').value.trim();
    const target = document.getElementById('broadcastTarget').value;
    
    if (!title || !message) {
        showToast('Title and message are required', 'error');
        return;
    }
    
    if (message.length > 2000) {
        showToast('Message is too long (max 2000 characters)', 'error');
        return;
    }
    
    const broadcastData = { title, message, target, send_now: sendNow };
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(id ? { ...broadcastData, id } : broadcastData)
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(result.message || 'Broadcast saved', 'success');
            closeBroadcastModal();
            loadBroadcasts();
        } else {
            throw new Error(result.error || 'Failed to save broadcast');
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function editBroadcast(id) {
    const broadcast = broadcasts.find(b => b.id == id);
    if (broadcast) {
        openBroadcastModal(broadcast);
    }
}

async function sendBroadcast(id) {
    if (!confirm('Are you sure you want to send this broadcast? This cannot be undone.')) return;
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'send', id })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Broadcast sent successfully!', 'success');
            loadBroadcasts();
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function deleteBroadcast(id) {
    if (!confirm('Delete this broadcast?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Broadcast deleted', 'success');
            loadBroadcasts();
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ==========================================
// ANNOUNCEMENTS MANAGEMENT (Website Banners)
// ==========================================
let announcements = [];

async function loadAnnouncements() {
    const container = document.getElementById('announcementsList');
    if (!container) return;
    
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading announcements...</div>';
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php?announcements=true`);
        const data = await response.json();
        
        if (data.success) {
            announcements = data.announcements || [];
            renderAnnouncements();
            
            // Update stats
            const active = announcements.filter(a => a.active).length;
            const total = announcements.length;
            const activeEl = document.getElementById('statActiveAnnouncements');
            const totalEl = document.getElementById('statTotalAnnouncements');
            if (activeEl) activeEl.textContent = active;
            if (totalEl) totalEl.textContent = total;
        }
    } catch (error) {
        console.error('Error loading announcements:', error);
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Failed to load announcements</p></div>`;
    }
}

function renderAnnouncements() {
    const container = document.getElementById('announcementsList');
    
    if (announcements.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-bell"></i>
                <h3>No announcements yet</h3>
                <p>Create announcements to display banners on your website</p>
            </div>
        `;
        return;
    }
    
    const typeColors = {
        info: '#3498db',
        success: '#27ae60',
        warning: '#f39c12',
        urgent: '#e74c3c',
        event: '#9b59b6'
    };
    
    const typeIcons = {
        info: 'fa-info-circle',
        success: 'fa-check-circle',
        warning: 'fa-exclamation-triangle',
        urgent: 'fa-exclamation-circle',
        event: 'fa-calendar'
    };
    
    container.innerHTML = announcements.map(a => `
        <div class="announcement-card" style="border-left: 4px solid ${typeColors[a.type] || '#3498db'}; background: ${a.active ? 'white' : '#f5f5f5'}; padding: 15px; margin-bottom: 15px; border-radius: 8px; display: flex; justify-content: space-between; align-items: flex-start;">
            <div class="announcement-main" style="flex: 1;">
                <h4 style="margin: 0 0 8px 0; display: flex; align-items: center; gap: 8px;">
                    <i class="fas ${typeIcons[a.type] || 'fa-info-circle'}" style="color: ${typeColors[a.type] || '#3498db'};"></i>
                    ${escapeHtml(a.title)}
                    <span style="font-size: 11px; padding: 2px 8px; border-radius: 10px; background: ${a.active ? '#27ae60' : '#95a5a6'}; color: white; font-weight: 500;">
                        ${a.active ? 'Active' : 'Inactive'}
                    </span>
                </h4>
                <div style="color: #666; margin-bottom: 8px; font-size: 14px;">${escapeHtml(a.message)}</div>
                <div style="font-size: 12px; color: #999; display: flex; gap: 15px; flex-wrap: wrap;">
                    <span><i class="fas fa-tag"></i> ${a.type || 'info'}</span>
                    <span><i class="fas fa-sort-numeric-up"></i> Priority: ${a.priority || 5}</span>
                    ${a.link ? `<span><i class="fas fa-link"></i> Has link</span>` : ''}
                    ${a.expiresAt ? `<span><i class="fas fa-clock"></i> Expires: ${formatDate(a.expiresAt)}</span>` : '<span><i class="fas fa-infinity"></i> No expiration</span>'}
                </div>
            </div>
            <div class="announcement-actions" style="display: flex; gap: 5px; margin-left: 15px;">
                <button class="btn btn-sm ${a.active ? 'btn-warning' : 'btn-success'}" onclick="toggleAnnouncement(${a.id})" title="${a.active ? 'Deactivate' : 'Activate'}">
                    <i class="fas ${a.active ? 'fa-eye-slash' : 'fa-eye'}"></i>
                </button>
                <button class="btn btn-sm btn-secondary" onclick="editAnnouncement(${a.id})" title="Edit">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteAnnouncement(${a.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </div>
    `).join('');
}

function openAnnouncementModal(announcement = null) {
    const modal = document.getElementById('announcementModal');
    const title = document.getElementById('announcementModalTitle');
    const form = document.getElementById('announcementForm');
    
    form.reset();
    document.getElementById('announcementId').value = '';
    document.getElementById('announcementActive').checked = true;
    
    if (announcement) {
        title.textContent = 'Edit Announcement';
        document.getElementById('announcementId').value = announcement.id;
        document.getElementById('announcementTitle').value = announcement.title;
        document.getElementById('announcementMessage').value = announcement.message;
        document.getElementById('announcementType').value = announcement.type || 'info';
        document.getElementById('announcementPriority').value = announcement.priority || 5;
        document.getElementById('announcementLink').value = announcement.link || '';
        document.getElementById('announcementActive').checked = announcement.active !== false;
        
        if (announcement.expiresAt) {
            // Convert to datetime-local format
            const date = new Date(announcement.expiresAt);
            document.getElementById('announcementExpires').value = date.toISOString().slice(0, 16);
        }
    } else {
        title.textContent = 'New Announcement';
    }
    
    modal.classList.add('active');
}

function closeAnnouncementModal() {
    document.getElementById('announcementModal').classList.remove('active');
}

async function saveAnnouncement() {
    const id = document.getElementById('announcementId').value;
    const title = document.getElementById('announcementTitle').value.trim();
    const message = document.getElementById('announcementMessage').value.trim();
    const type = document.getElementById('announcementType').value;
    const priority = parseInt(document.getElementById('announcementPriority').value) || 5;
    const link = document.getElementById('announcementLink').value.trim();
    const active = document.getElementById('announcementActive').checked;
    const expiresAt = document.getElementById('announcementExpires').value || null;
    
    if (!title || !message) {
        showToast('Title and message are required', 'error');
        return;
    }
    
    const announcementData = { 
        title, 
        message, 
        type, 
        priority, 
        link: link || null, 
        active, 
        expiresAt 
    };
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: id ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                announcement: true,
                ...(id ? { id, ...announcementData } : announcementData)
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(result.message || 'Announcement saved', 'success');
            closeAnnouncementModal();
            loadAnnouncements();
        } else {
            throw new Error(result.error || 'Failed to save announcement');
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

function editAnnouncement(id) {
    const announcement = announcements.find(a => a.id == id);
    if (announcement) {
        openAnnouncementModal(announcement);
    }
}

async function toggleAnnouncement(id) {
    const announcement = announcements.find(a => a.id == id);
    if (!announcement) return;
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                announcement: true,
                id,
                active: !announcement.active
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast(`Announcement ${announcement.active ? 'deactivated' : 'activated'}`, 'success');
            loadAnnouncements();
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

async function deleteAnnouncement(id) {
    if (!confirm('Delete this announcement?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/broadcast-api.php`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ announcement: true, id })
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Announcement deleted', 'success');
            loadAnnouncements();
        } else {
            throw new Error(result.error);
        }
    } catch (error) {
        showToast(error.message, 'error');
    }
}

// ==========================================
// SUBSCRIBERS MANAGEMENT
// ==========================================
let subscribers = [];

async function loadSubscribers() {
    const container = document.getElementById('subscribersList');
    if (!container) return;
    
    container.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Loading subscribers...</div>';
    
    try {
        // Load subscribers and stats in parallel
        const [subscribersRes, statsRes] = await Promise.all([
            fetch(`${API_BASE}/subscribers-api.php`),
            fetch(`${API_BASE}/subscribers-api.php?stats=true`)
        ]);
        
        const subscribersData = await subscribersRes.json();
        const statsData = await statsRes.json();
        
        if (subscribersData.success) {
            subscribers = subscribersData.subscribers || [];
            renderSubscribers();
        }
        
        if (statsData.success) {
            document.getElementById('statTotalSubscribers').textContent = statsData.stats.total || 0;
            document.getElementById('statActiveSubscribers').textContent = statsData.stats.active || 0;
            document.getElementById('statMessengerSubscribers').textContent = statsData.stats.messenger || 0;
            document.getElementById('statWebsiteSubscribers').textContent = statsData.stats.website || 0;
        }
    } catch (error) {
        console.error('Error loading subscribers:', error);
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-circle"></i><p>Failed to load subscribers</p></div>`;
    }
}

function filterSubscribers() {
    renderSubscribers();
}

function renderSubscribers() {
    const container = document.getElementById('subscribersList');
    const search = document.getElementById('subscriberSearch')?.value.toLowerCase() || '';
    const source = document.getElementById('subscriberSourceFilter')?.value || '';
    const status = document.getElementById('subscriberStatusFilter')?.value || '';
    
    let filtered = subscribers;
    
    if (search) {
        filtered = filtered.filter(s => 
            s.name.toLowerCase().includes(search) ||
            s.identifier.toLowerCase().includes(search)
        );
    }
    if (source) {
        filtered = filtered.filter(s => s.source === source);
    }
    if (status) {
        filtered = filtered.filter(s => s.status === status);
    }
    
    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <h3>No subscribers found</h3>
                <p>Subscribers will appear here when they interact with the chatbot</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = filtered.map(s => `
        <div class="subscriber-card ${s.status === 'inactive' ? 'inactive' : ''}">
            <div class="subscriber-avatar ${s.source}">
                <i class="${s.source === 'messenger' ? 'fab fa-facebook-messenger' : 'fas fa-globe'}"></i>
            </div>
            <div class="subscriber-info">
                <h4>${escapeHtml(s.name)}</h4>
                <p>Joined: ${formatRelativeDate(s.subscribed_date)} • Last active: ${formatRelativeDate(s.last_active)}</p>
            </div>
            <div class="subscriber-stats-mini">
                <strong>${s.total_messages}</strong>
                <span>messages</span>
            </div>
            <div class="subscriber-status ${s.status}">${s.status}</div>
        </div>
    `).join('');
}

function exportSubscribers() {
    const csvRows = [
        ['ID', 'Name', 'Source', 'Identifier', 'Subscribed Date', 'Last Active', 'Messages', 'Status']
    ];
    
    subscribers.forEach(s => {
        csvRows.push([
            s.id,
            s.name,
            s.source,
            s.identifier,
            s.subscribed_date,
            s.last_active,
            s.total_messages,
            s.status
        ]);
    });
    
    const csvContent = csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `subscribers_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    
    showToast('Subscribers exported successfully!', 'success');
}

// ==========================================
// PROFILE PAGE
// ==========================================
function loadProfile() {
    const user = ChatbotAuth ? ChatbotAuth.getUser() : null;
    if (!user) return;

    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const roleEl = document.getElementById('profileRole');
    const avatarEl = document.getElementById('profileAvatar');

    if (nameEl) nameEl.textContent = user.fullName || 'User';
    if (emailEl) emailEl.textContent = user.email || '—';
    if (roleEl) roleEl.textContent = 'Role: ' + (user.role === 'admin' ? 'Administrator' : 'Chatbot Manager');
    if (avatarEl) {
        if (user.picture) {
            avatarEl.style.backgroundImage = `url(${user.picture})`;
            avatarEl.style.backgroundSize = 'cover';
            avatarEl.style.backgroundPosition = 'center';
            avatarEl.textContent = '';
        } else {
            const initials = user.fullName ? user.fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
            avatarEl.textContent = initials;
        }
    }
}

// Helper function to format dates as relative time ("5 min ago", "2 days ago")
function formatRelativeDate(dateStr) {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    
    // Less than a minute
    if (diff < 60000) return 'Just now';
    // Less than an hour
    if (diff < 3600000) return `${Math.floor(diff / 60000)} min ago`;
    // Less than a day
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} hours ago`;
    // Less than a week
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} days ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
