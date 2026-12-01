/**
 * SPIST Support Tickets — Admin Live Chat Module
 * Handles ticket list, chat view, real-time polling, and notifications
 * v4.1 2025-06-14
 */
console.log('[SupportTickets] v4.1-20250614 loaded');

const SupportTickets = (() => {
    // ==========================================
    // STATE
    // ==========================================
    const API = '../../api/tickets-api.php';
    const PUBLIC_API = '../../api/public-tickets.php';
    const AUTH_API = '../../api/chatbot-auth.php';
    const getCsrf = () => sessionStorage.getItem('csrf_token') || '';
    const fetchOpts = { credentials: 'same-origin' }; // ensure PHP session cookie is sent
    let tickets = [];
    let currentTicketId = null;
    let pollInterval = null;
    let badgePollInterval = null;
    let lastMessageTimestamp = '';
    let isPageActive = false;

    // Helper: POST with auto-CSRF-refresh on 403
    async function postWithRetry(url, body, retryCount = 0) {
        const resp = await fetch(url, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrf()
            },
            body: JSON.stringify({ ...body, csrf_token: getCsrf() })
        });

        // If 403 with retry flag, refresh CSRF and retry once
        if (resp.status === 403 && retryCount < 1) {
            try {
                const errData = await resp.clone().json();
                console.warn('[SupportTickets] 403 response:', errData);
                
                if (errData.retry && errData.csrf_token) {
                    // Server gave us a new CSRF token
                    console.log('[SupportTickets] Refreshing CSRF token from 403 response');
                    sessionStorage.setItem('csrf_token', errData.csrf_token);
                    return postWithRetry(url, body, retryCount + 1);
                }

                // Try refreshing session to get new CSRF
                console.log('[SupportTickets] Refreshing session for new CSRF...');
                const authResp = await fetch(AUTH_API, {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'check' })
                });
                const authData = await authResp.json();
                if (authData.authenticated && authData.csrf_token) {
                    sessionStorage.setItem('csrf_token', authData.csrf_token);
                    console.log('[SupportTickets] Got new CSRF, retrying...');
                    return postWithRetry(url, body, retryCount + 1);
                } else {
                    console.error('[SupportTickets] Session expired — redirecting to login');
                    alert('Your session has expired. Please log in again.');
                    window.location.href = 'login.html';
                    return resp;
                }
            } catch (parseErr) {
                console.error('[SupportTickets] Could not parse 403 response:', parseErr);
            }
        }

        return resp;
    }

    // ==========================================
    // LOAD / REFRESH
    // ==========================================
    async function load() {
        isPageActive = true;
        await Promise.all([loadStats(), loadTickets()]);
        startPolling();
    }

    function unload() {
        isPageActive = false;
        stopPolling();
    }

    async function refresh() {
        await Promise.all([loadStats(), loadTickets()]);
        if (currentTicketId) {
            await loadMessages(currentTicketId, true);
        }
    }

    // ==========================================
    // STATS
    // ==========================================
    async function loadStats() {
        try {
            const resp = await fetch(`${API}?action=stats`, fetchOpts);
            if (!resp.ok) {
                console.error('[SupportTickets] loadStats HTTP', resp.status);
                if (resp.status === 401) {
                    console.error('[SupportTickets] Not authenticated — session may have expired');
                }
                return;
            }
            const data = await resp.json();
            if (!data.success) return;

            const s = data.stats;
            setText('statOpenTickets', s.open);
            setText('statActiveTickets', s.active);
            setText('statUnreadTickets', s.unread);
            setText('statResolvedTickets', s.resolved);
            setText('statTodayTickets', s.today);

            // Update sidebar badge
            const totalActive = s.open + s.active;
            const badge = document.getElementById('ticketsBadge');
            if (badge) {
                if (totalActive > 0) {
                    badge.textContent = totalActive;
                    badge.style.display = 'inline-block';
                } else {
                    badge.style.display = 'none';
                }
            }
        } catch (err) {
            console.error('Failed to load ticket stats:', err);
        }
    }

    // ==========================================
    // TICKET LIST
    // ==========================================
    async function loadTickets() {
        const status = document.getElementById('ticketStatusFilter')?.value || '';
        const source = document.getElementById('ticketSourceFilter')?.value || '';
        const search = document.getElementById('ticketSearchInput')?.value || '';

        try {
            const params = new URLSearchParams({
                action: 'list',
                status, source, search
            });
            const resp = await fetch(`${API}?${params}`, fetchOpts);
            if (!resp.ok) {
                console.error('[SupportTickets] loadTickets HTTP', resp.status);
                return;
            }
            const data = await resp.json();
            if (!data.success) return;

            tickets = data.tickets;
            renderTicketList();
        } catch (err) {
            console.error('Failed to load tickets:', err);
        }
    }

    function renderTicketList() {
        const container = document.getElementById('ticketList');
        if (!container) return;

        if (tickets.length === 0) {
            container.innerHTML = `
                <div class="ticket-empty-state">
                    <i class="fas fa-headset"></i>
                    <h3>No Tickets Found</h3>
                    <p>When users request live support, their tickets will appear here.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = tickets.map(t => {
            const isSelected = currentTicketId === parseInt(t.id);
            const hasUnread = parseInt(t.unread_count) > 0;
            const initials = getInitials(t.sender_name);
            const timeAgo = formatTimeAgo(t.updated_at);
            const preview = t.last_message ? truncate(t.last_message, 50) : 'No messages yet';

            return `
                <div class="ticket-item ${isSelected ? 'selected' : ''} ${hasUnread ? 'has-unread' : ''}"
                     onclick="SupportTickets.selectTicket(${t.id})"
                     data-ticket-id="${t.id}">
                    <div class="ticket-item-avatar source-${t.source}">
                        ${t.source === 'messenger' ? '<i class="fab fa-facebook-messenger"></i>' : initials}
                    </div>
                    <div class="ticket-item-body">
                        <div class="ticket-item-top">
                            <span class="ticket-item-name">${escHtml(t.sender_name)}</span>
                            <span class="ticket-item-time">${timeAgo}</span>
                        </div>
                        <div class="ticket-item-subject">${escHtml(t.subject)}</div>
                        <div class="ticket-item-preview">${escHtml(preview)}</div>
                        <div class="ticket-item-footer">
                            <span class="ticket-item-badge badge-status-${t.status}">${t.status}</span>
                            <span class="ticket-item-badge badge-source-${t.source}">
                                <i class="${t.source === 'messenger' ? 'fab fa-facebook-messenger' : 'fas fa-globe'}"></i>
                                ${t.source}
                            </span>
                            ${hasUnread ? `<span class="ticket-unread-count">${t.unread_count}</span>` : ''}
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function applyFilters() {
        loadTickets();
    }

    function filterByStatus(status) {
        const select = document.getElementById('ticketStatusFilter');
        if (select) select.value = status;
        loadTickets();
    }

    // ==========================================
    // SELECT TICKET → OPEN CHAT
    // ==========================================
    async function selectTicket(ticketId) {
        currentTicketId = ticketId;
        lastMessageTimestamp = '';

        // Update selection UI
        document.querySelectorAll('.ticket-item').forEach(el => el.classList.remove('selected'));
        const item = document.querySelector(`.ticket-item[data-ticket-id="${ticketId}"]`);
        if (item) {
            item.classList.add('selected');
            item.classList.remove('has-unread');
        }

        // Show chat panel
        const placeholder = document.getElementById('ticketChatPlaceholder');
        const active = document.getElementById('ticketChatActive');
        if (placeholder) placeholder.style.display = 'none';
        if (active) active.style.display = 'flex';

        // Find ticket data
        const ticket = tickets.find(t => parseInt(t.id) === ticketId);
        if (ticket) {
            setText('chatUserName', ticket.sender_name);
            setText('chatTicketNumber', '#' + ticket.ticket_number);

            const srcBadge = document.getElementById('chatSourceBadge');
            if (srcBadge) {
                srcBadge.textContent = ticket.source;
                srcBadge.className = `chat-source-badge badge-source-${ticket.source}`;
            }

            updateStatusBadge(ticket.status);

            const prioritySelect = document.getElementById('chatPrioritySelect');
            if (prioritySelect) prioritySelect.value = ticket.priority;

            // Update avatar
            const avatar = document.getElementById('chatUserAvatar');
            if (avatar) {
                if (ticket.source === 'messenger') {
                    avatar.innerHTML = '<i class="fab fa-facebook-messenger"></i>';
                    avatar.style.background = 'linear-gradient(135deg, #0084ff, #00c6ff)';
                } else {
                    avatar.innerHTML = `<i class="fas fa-user"></i>`;
                    avatar.style.background = '';
                }
            }

            // Disable input if ticket is resolved/closed
            const inputArea = document.getElementById('ticketChatInput');
            if (inputArea) {
                if (['resolved', 'closed'].includes(ticket.status)) {
                    inputArea.classList.add('disabled');
                } else {
                    inputArea.classList.remove('disabled');
                }
            }
        }

        // Load messages
        await loadMessages(ticketId, true);
    }

    // ==========================================
    // MESSAGES
    // ==========================================
    async function loadMessages(ticketId, fullLoad = false) {
        try {
            const params = new URLSearchParams({
                action: 'messages',
                id: ticketId
            });
            if (!fullLoad && lastMessageTimestamp) {
                params.set('since', lastMessageTimestamp);
            }

            const resp = await fetch(`${API}?${params}`, fetchOpts);
            const data = await resp.json();
            if (!data.success) return;

            const container = document.getElementById('ticketChatMessages');
            if (!container) return;

            if (fullLoad) {
                container.innerHTML = '';
            }

            if (data.messages.length === 0 && fullLoad) {
                container.innerHTML = `
                    <div class="chat-msg msg-system">
                        <div class="chat-msg-bubble">Waiting for messages...</div>
                    </div>
                `;
                return;
            }

            data.messages.forEach(msg => {
                appendMessage(container, msg);
            });

            // Update last timestamp
            if (data.messages.length > 0) {
                lastMessageTimestamp = data.messages[data.messages.length - 1].created_at;
            }

            // Update status badge
            if (data.ticket_status) {
                updateStatusBadge(data.ticket_status);
            }

            scrollChatToBottom();

            // If new messages arrived during poll, play sound and flash
            if (!fullLoad && data.messages.length > 0) {
                const hasUserMsg = data.messages.some(m => m.sender_type === 'user');
                if (hasUserMsg) {
                    playNotificationSound();
                    showBrowserNotification(data.messages);
                }
            }
        } catch (err) {
            console.error('Failed to load messages:', err);
        }
    }

    function appendMessage(container, msg) {
        // DEDUP: Skip if this message ID is already rendered
        if (msg.id && container.querySelector(`[data-msg-id="${msg.id}"]`)) {
            return;
        }

        const typeClass = `msg-${msg.sender_type}`;
        const time = formatMessageTime(msg.created_at);

        const div = document.createElement('div');
        div.className = `chat-msg ${typeClass}`;
        div.dataset.msgId = msg.id || ('local-' + Date.now());

        if (msg.sender_type === 'system') {
            div.innerHTML = `
                <div class="chat-msg-bubble">${escHtml(msg.message)}</div>
            `;
        } else {
            div.innerHTML = `
                <div class="chat-msg-bubble">${formatChatText(msg.message)}</div>
                <div class="chat-msg-info">
                    <span class="chat-msg-sender">${escHtml(msg.sender_name)}</span>
                    <span>·</span>
                    <span>${time}</span>
                </div>
            `;
        }

        container.appendChild(div);
    }

    function scrollChatToBottom() {
        const container = document.getElementById('ticketChatMessages');
        if (container) {
            setTimeout(() => {
                container.scrollTop = container.scrollHeight;
            }, 50);
        }
    }

    // ==========================================
    // SEND REPLY
    // ==========================================
    async function sendReply(e) {
        e.preventDefault();
        const textarea = document.getElementById('ticketReplyText');
        const message = textarea?.value.trim();
        if (!message || !currentTicketId) return;

        textarea.value = '';
        textarea.style.height = 'auto';
        const charCount = document.getElementById('replyCharCount');
        if (charCount) charCount.textContent = '0/2000';

        try {
            console.log('[SupportTickets] sendReply: ticket=', currentTicketId);
            const resp = await postWithRetry(API, {
                action: 'reply',
                ticket_id: currentTicketId,
                message: message
            });
            
            if (!resp.ok && resp.status !== 403) {
                const errText = await resp.text();
                console.error('[SupportTickets] sendReply HTTP', resp.status, errText);
                alert('Failed to send reply (HTTP ' + resp.status + '). Check console for details.');
                return;
            }
            
            const data = await resp.json();
            console.log('[SupportTickets] sendReply result:', data);
            
            if (!data.success) {
                alert('Failed to send reply: ' + (data.message || 'Unknown error'));
                return;
            }

            // Immediately show the message
            const container = document.getElementById('ticketChatMessages');
            const user = ChatbotAuth.getUser() || {};
            appendMessage(container, {
                id: data.message_id,
                sender_type: 'admin',
                sender_name: user.fullName || 'Admin',
                message: message,
                created_at: new Date().toISOString()
            });
            scrollChatToBottom();
            lastMessageTimestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);

            // Warn if Messenger delivery failed
            if (data.messenger_warning) {
                const warn = document.createElement('div');
                warn.className = 'chat-msg system';
                warn.innerHTML = '<div class="chat-msg-body"><em>Warning: ' + escHtml(data.messenger_warning) + '</em></div>';
                container.appendChild(warn);
                scrollChatToBottom();
            }

            // Refresh ticket list quietly
            loadTickets();
            loadStats();
        } catch (err) {
            console.error('[SupportTickets] sendReply error:', err);
            alert('Failed to send reply. Please try again.');
        }
    }

    // ==========================================
    // TICKET ACTIONS
    // ==========================================
    async function resolveTicket() {
        if (!currentTicketId) return;
        if (!confirm('Mark this ticket as resolved?')) return;
        await updateStatus(currentTicketId, 'resolved');
    }

    async function closeTicket() {
        if (!currentTicketId) return;
        if (!confirm('Close this ticket? The user will be notified.')) return;
        await updateStatus(currentTicketId, 'closed');
    }

    async function updateStatus(ticketId, status) {
        try {
            console.log('[SupportTickets] updateStatus: ticket=', ticketId, 'status=', status);
            const resp = await postWithRetry(API, {
                action: 'update-status',
                ticket_id: ticketId,
                status: status
            });
            const data = await resp.json();
            console.log('[SupportTickets] updateStatus result:', data);
            if (data.success) {
                updateStatusBadge(status);
                // Disable input if resolved/closed
                const inputArea = document.getElementById('ticketChatInput');
                if (inputArea && ['resolved', 'closed'].includes(status)) {
                    inputArea.classList.add('disabled');
                }
                // Refresh
                await Promise.all([loadStats(), loadTickets()]);
                // Reload messages to show system message
                if (currentTicketId === ticketId) {
                    await loadMessages(ticketId, true);
                }
            }
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    }

    async function changePriority() {
        if (!currentTicketId) return;
        const priority = document.getElementById('chatPrioritySelect')?.value;
        if (!priority) return;

        try {
            await postWithRetry(API, {
                action: 'update-priority',
                ticket_id: currentTicketId,
                priority: priority
            });
        } catch (err) {
            console.error('Failed to update priority:', err);
        }
    }

    // ==========================================
    // POLLING (Near Real-Time)
    // ==========================================
    function startPolling() {
        stopPolling();
        // Poll current ticket messages every 3 seconds
        pollInterval = setInterval(() => {
            if (currentTicketId && isPageActive) {
                loadMessages(currentTicketId, false);
            }
        }, 3000);

        // Poll stats + ticket list every 8 seconds 
        badgePollInterval = setInterval(() => {
            if (isPageActive) {
                loadStats();
                loadTickets();
            }
        }, 8000);
    }

    function stopPolling() {
        if (pollInterval) {
            clearInterval(pollInterval);
            pollInterval = null;
        }
        if (badgePollInterval) {
            clearInterval(badgePollInterval);
            badgePollInterval = null;
        }
    }

    // Badge polling for when NOT on the tickets page
    let badgePollIntervalId = null;
    function startBadgePolling() {
        if (badgePollIntervalId) return; // prevent duplicates
        // Lightweight poll just for badge update
        badgePollIntervalId = setInterval(async () => {
            try {
                const resp = await fetch(`${PUBLIC_API}?action=count`, fetchOpts);
                const data = await resp.json();
                if (data.success) {
                    const badge = document.getElementById('ticketsBadge');
                    if (badge) {
                        if (data.count > 0) {
                            badge.textContent = data.count;
                            badge.style.display = 'inline-block';
                        } else {
                            badge.style.display = 'none';
                        }
                    }
                }
            } catch (err) {
                // Silent
            }
        }, 15000);
    }

    // ==========================================
    // NOTIFICATIONS
    // ==========================================
    function playNotificationSound() {
        try {
            const audio = document.getElementById('notificationSound');
            if (audio) {
                audio.currentTime = 0;
                audio.play().catch(() => {});
            }
        } catch (e) {
            // Audio play blocked
        }
    }

    function showBrowserNotification(messages) {
        if (!('Notification' in window)) return;
        if (Notification.permission === 'granted') {
            const msg = messages[messages.length - 1];
            new Notification('New Support Message', {
                body: `${msg.sender_name}: ${truncate(msg.message, 80)}`,
                icon: '../../spist logo.png',
                tag: 'spist-ticket-' + currentTicketId
            });
        } else if (Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }

    // ==========================================
    // UI HELPERS
    // ==========================================
    function updateStatusBadge(status) {
        const badge = document.getElementById('chatStatusBadge');
        if (badge) {
            badge.textContent = status;
            badge.className = `chat-status-badge badge-status-${status}`;
        }
    }

    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    }

    function escHtml(str) {
        const div = document.createElement('div');
        div.textContent = str || '';
        return div.innerHTML;
    }

    function formatChatText(text) {
        let html = escHtml(text);
        html = html.replace(/\n/g, '<br>');
        return html;
    }

    function truncate(str, len) {
        if (!str) return '';
        return str.length > len ? str.substring(0, len) + '...' : str;
    }

    function getInitials(name) {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    function formatTimeAgo(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr.replace(' ', 'T'));
        const now = new Date();
        const diff = Math.floor((now - date) / 1000);

        if (diff < 60) return 'just now';
        if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
        if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
        if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
        return date.toLocaleDateString();
    }

    function formatMessageTime(dateStr) {
        if (!dateStr) return '';
        const date = new Date(dateStr.replace(' ', 'T'));
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    }

    // ==========================================
    // KEYBOARD SHORTCUTS
    // ==========================================
    function setupKeyboardShortcuts() {
        const textarea = document.getElementById('ticketReplyText');
        if (!textarea) return;

        textarea.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const form = document.getElementById('ticketReplyForm');
                if (form) form.dispatchEvent(new Event('submit'));
            }
        });

        textarea.addEventListener('input', function() {
            // Auto-resize
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
            // Char count
            const counter = document.getElementById('replyCharCount');
            if (counter) counter.textContent = this.value.length + '/2000';
        });
    }

    // ==========================================
    // INIT
    // ==========================================
    document.addEventListener('DOMContentLoaded', () => {
        setupKeyboardShortcuts();
        startBadgePolling();

        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            // Will be requested on first new message
        }
    });

    // ==========================================
    // PUBLIC API
    // ==========================================
    return {
        load,
        unload,
        refresh,
        selectTicket,
        sendReply,
        resolveTicket,
        closeTicket,
        changePriority,
        applyFilters,
        filterByStatus,
        loadStats
    };
})();
