// ========================================
// SPIST CHATBOT WIDGET - FACEBOOK MESSENGER STYLE
// Inline chat widget that works on all pages
// Version 4.1 - Bulletproof Ticketing - 2025-06-14
// ========================================
console.log('[ChatWidget] v4.1-20250614 loaded');

class SPISTChatWidget {
    constructor() {
        this.isOpen = false;
        this.isTyping = false;
        this.conversationHistory = [];
        this.knowledgeBase = {};
        this.apiUrl = this.getApiUrl();
        this.ticketApiUrl = this.getTicketApiUrl();
        this.sessionId = this.getOrCreateSessionId();
        this.settings = {};
        // Live support state
        this.liveMode = false;
        this.liveTicketId = null;
        this.liveTicketNumber = null;
        this.livePollInterval = null;
        this.liveLastTimestamp = '';
        this.init();
    }

    // Determine API URL based on current page location
    getApiUrl() {
        const path = window.location.pathname.toLowerCase();
        
        // Pages that are one level deep from root
        if (path.includes('/spist/') || 
            path.includes('/pages/') || 
            path.includes('/anabu/') || 
            path.includes('/carsadangbago/') ||
            path.includes('/gallery_section_') ||
            path.includes('/brochures/')) {
            return '../api/public-chatbot.php';
        }
        
        // Root level pages
        return 'api/public-chatbot.php';
    }

    getTicketApiUrl() {
        const path = window.location.pathname.toLowerCase();
        if (path.includes('/spist/') || 
            path.includes('/pages/') || 
            path.includes('/anabu/') || 
            path.includes('/carsadangbago/') ||
            path.includes('/gallery_section_') ||
            path.includes('/brochures/')) {
            return '../api/public-tickets.php';
        }
        return 'api/public-tickets.php';
    }

    // Get or create session ID for tracking
    getOrCreateSessionId() {
        let sessionId = localStorage.getItem('spistChatSessionId');
        if (!sessionId) {
            sessionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
            localStorage.setItem('spistChatSessionId', sessionId);
        }
        return sessionId;
    }

    async init() {
        // Don't create widget on chatbot.html page
        if (window.location.pathname.includes('chatbot.html')) {
            return;
        }

        // Load responses from admin API
        await this.loadResponses();

        // Create widget HTML
        this.createWidget();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load previous conversation
        this.loadConversation();
        
        // Add welcome message if no history
        if (this.conversationHistory.length === 0) {
            this.addWelcomeMessage();
        }

        // Check for existing live ticket
        this.checkExistingTicket();
    }

    // Fetch responses from admin API
    async loadResponses() {
        try {
            const response = await fetch(this.apiUrl);
            if (response.ok) {
                const data = await response.json();
                if (data.success) {
                    // Convert API responses to knowledge base format
                    this.knowledgeBase = {};
                    data.responses.forEach(item => {
                        this.knowledgeBase[item.id] = {
                            keywords: item.keywords,
                            response: item.response
                        };
                    });
                    this.settings = data.settings || {};
                }
            }
        } catch (error) {
            console.warn('Could not load chatbot responses from API, using fallback:', error);
            // Fallback to hardcoded responses
            this.knowledgeBase = this.getFallbackKnowledgeBase();
        }
    }

    // Track query to admin analytics
    async trackQuery(query, matched) {
        try {
            await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'track',
                    sessionId: this.sessionId,
                    query: query,
                    matched: matched,
                    page: window.location.pathname
                })
            });
        } catch (error) {
            // Silently fail - tracking is non-critical
            console.warn('Could not track query:', error);
        }
    }

    createWidget() {
        const widgetHTML = `
            <!-- Chatbot Widget Container -->
            <div class="chatbot-widget" id="chatbotWidget">
                <!-- Floating Button -->
                <button class="chatbot-widget-button" id="chatbotWidgetButton" aria-label="Toggle Chatbot">
                    <i class="fas fa-robot"></i>
                    <span class="chatbot-badge" id="chatbotBadge" style="display: none;">1</span>
                </button>

                <!-- Chat Window -->
                <div class="chatbot-widget-window" id="chatbotWidgetWindow">
                    <!-- Header -->
                    <div class="chatbot-widget-header">
                        <div class="chatbot-header-info">
                            <div class="chatbot-avatar">
                                <i class="fas fa-robot"></i>
                            </div>
                            <div class="chatbot-info">
                                <h4>SPIST Assistant</h4>
                                <p class="chatbot-status">
                                    <span class="status-dot"></span>
                                    <span id="chatbotStatus">Online</span>
                                </p>
                            </div>
                        </div>
                        <div class="chatbot-header-actions">
                            <button class="header-btn" id="clearChatWidget" title="Clear chat">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                            <button class="header-btn" id="minimizeChatWidget" title="Minimize">
                                <i class="fas fa-minus"></i>
                            </button>
                        </div>
                    </div>

                    <!-- Messages Container -->
                    <div class="chatbot-widget-messages" id="chatbotWidgetMessages">
                        <!-- Messages will be added here dynamically -->
                    </div>

                    <!-- Quick Questions (shown initially) -->
                    <div class="chatbot-quick-questions" id="chatbotQuickQuestions">
                        <p class="quick-label">Quick questions:</p>
                        <div class="quick-buttons">
                            <button class="quick-btn" data-question="What programs do you offer?">
                                <i class="fas fa-graduation-cap"></i> Programs
                            </button>
                            <button class="quick-btn" data-question="How do I apply for admission?">
                                <i class="fas fa-user-plus"></i> Admissions
                            </button>
                            <button class="quick-btn" data-question="Where are your campuses located?">
                                <i class="fas fa-map-marker-alt"></i> Campuses
                            </button>
                            <button class="quick-btn" data-question="What are the tuition fees?">
                                <i class="fas fa-money-bill-wave"></i> Tuition
                            </button>
                            <button class="quick-btn" data-question="How can I contact the registrar?">
                                <i class="fas fa-phone"></i> Contact
                            </button>
                            <button class="quick-btn" data-question="What scholarships are available?">
                                <i class="fas fa-award"></i> Scholarships
                            </button>
                        </div>
                    </div>

                    <!-- Input Area -->
                    <div class="chatbot-widget-input">
                        <div class="live-support-link" id="liveSupportLink">
                            <i class="fas fa-headset"></i>
                            <a href="#" id="liveSupportBtn">Talk to a real person</a>
                        </div>
                        <div class="live-support-active" id="liveSupportActive" style="display: none;">
                            <div class="live-active-info">
                                <span class="live-dot"></span>
                                <span>Live — <strong id="liveBannerTicket">#TKT-000</strong></span>
                            </div>
                            <button class="live-end-btn" id="liveSupportEndBtn">
                                <i class="fas fa-times-circle"></i> End Chat
                            </button>
                        </div>
                        <form id="chatbotWidgetForm">
                            <textarea 
                                id="chatbotWidgetTextarea" 
                                placeholder="Type a message..." 
                                rows="1"
                                maxlength="500"
                            ></textarea>
                            <button type="submit" id="chatbotWidgetSend" aria-label="Send message">
                                <i class="fas fa-paper-plane"></i>
                            </button>
                        </form>
                        <div class="char-counter">
                            <span id="chatbotCharCount">0</span>/500
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Inject into body
        document.body.insertAdjacentHTML('beforeend', widgetHTML);
        
        // Get references
        this.widgetButton = document.getElementById('chatbotWidgetButton');
        this.widgetWindow = document.getElementById('chatbotWidgetWindow');
        this.messagesContainer = document.getElementById('chatbotWidgetMessages');
        this.widgetForm = document.getElementById('chatbotWidgetForm');
        this.widgetTextarea = document.getElementById('chatbotWidgetTextarea');
        this.quickQuestions = document.getElementById('chatbotQuickQuestions');
        this.charCount = document.getElementById('chatbotCharCount');
    }

    setupEventListeners() {
        // Toggle widget
        this.widgetButton.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleWidget();
        });

        // Minimize button
        document.getElementById('minimizeChatWidget').addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleWidget();
        });

        // Clear chat button
        document.getElementById('clearChatWidget').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm('Clear conversation history?')) {
                this.clearChat();
            }
        });

        // Form submission
        this.widgetForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = this.widgetTextarea.value.trim();
            if (message) {
                this.sendMessage(message);
                this.widgetTextarea.value = '';
                this.widgetTextarea.style.height = 'auto';
                this.charCount.textContent = '0';
            }
        });

        // Auto-resize textarea
        this.widgetTextarea.addEventListener('input', (e) => {
            const textarea = e.target;
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 100) + 'px';
            this.charCount.textContent = textarea.value.length;
        });

        // Quick question buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const question = btn.getAttribute('data-question');
                this.sendMessage(question);
            });
        });

        // Live support button
        document.getElementById('liveSupportBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.requestLiveSupport();
        });

        // End live chat button
        document.getElementById('liveSupportEndBtn')?.addEventListener('click', (e) => {
            e.stopPropagation();
            this.endLiveChat();
        });

        // Close on outside click
        document.addEventListener('click', (e) => {
            if (this.isOpen && 
                !this.widgetWindow.contains(e.target) && 
                !this.widgetButton.contains(e.target)) {
                this.toggleWidget();
            }
        });

        // Keyboard shortcut (Ctrl+K or Cmd+K)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                this.toggleWidget();
                if (this.isOpen) {
                    this.widgetTextarea.focus();
                }
            }
        });
    }

    toggleWidget() {
        this.isOpen = !this.isOpen;
        
        if (this.isOpen) {
            this.widgetWindow.classList.add('active');
            this.widgetButton.classList.add('active');
            this.widgetButton.querySelector('i').className = 'fas fa-times';
            this.scrollToBottom();
            
            // Focus input after animation
            setTimeout(() => {
                this.widgetTextarea.focus();
            }, 300);
        } else {
            this.widgetWindow.classList.remove('active');
            this.widgetButton.classList.remove('active');
            this.widgetButton.querySelector('i').className = 'fas fa-robot';
        }
    }

    addWelcomeMessage() {
        const welcomeText = `👋 Hello! I'm the SPIST AI Assistant. I'm here to help answer your questions about:

• 📚 Academic programs and admissions
• 🏫 Campus facilities and locations
• 📅 Events and schedules
• 💼 Career opportunities
• 📞 Contact information

How can I help you today?`;
        
        this.addMessage(welcomeText, 'bot', false);
    }

    sendMessage(message) {
        // Add user message
        this.addMessage(message, 'user');
        
        // Hide quick questions after first user message
        if (this.conversationHistory.length > 1) {
            this.quickQuestions.style.display = 'none';
        }

        // If in live mode, send to ticket API instead of chatbot
        if (this.liveMode && this.liveTicketId) {
            this.sendLiveMessage(message);
            return;
        }
        
        // Show typing indicator
        this.showTyping();
        
        // Simulate AI response with delay
        setTimeout(() => {
            this.hideTyping();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
            this.saveConversation();
        }, 800 + Math.random() * 700);
    }

    addMessage(text, type, saveToHistory = true) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `widget-message ${type}-message`;
        
        const bubble = document.createElement('div');
        bubble.className = 'widget-message-bubble';
        bubble.innerHTML = this.formatMessage(text);
        
        const time = document.createElement('span');
        time.className = 'widget-message-time';
        time.textContent = this.getCurrentTime();
        
        messageDiv.appendChild(bubble);
        messageDiv.appendChild(time);
        
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        
        // Store in history
        if (saveToHistory) {
            this.conversationHistory.push({
                type: type,
                message: text,
                timestamp: new Date().toISOString(),
                time: this.getCurrentTime()
            });
        }
    }

    showTyping() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.className = 'widget-typing-indicator';
        typingDiv.id = 'widgetTypingIndicator';
        typingDiv.innerHTML = `
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTyping() {
        this.isTyping = false;
        const typingIndicator = document.getElementById('widgetTypingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    generateResponse(userMessage) {
        const messageLower = userMessage.toLowerCase();
        let matchedTopic = null;
        
        // Check knowledge base (from admin API)
        for (const [topic, data] of Object.entries(this.knowledgeBase)) {
            for (const keyword of data.keywords) {
                if (messageLower.includes(keyword.toLowerCase())) {
                    matchedTopic = topic;
                    // Track successful match
                    this.trackQuery(userMessage, true);
                    return data.response;
                }
            }
        }
        
        // Greeting responses
        if (messageLower.match(/^(hi|hello|hey|good morning|good afternoon|good evening|hola|hi there)/)) {
            this.trackQuery(userMessage, true);
            return `👋 Hello! Welcome to SPIST! How can I assist you today?

I can help with:
• 📚 Academic programs
• 📋 Admissions process
• 📍 Campus locations
• 💰 Tuition fees
• 📞 Contact information
• 🎖️ Scholarships

What would you like to know?`;
        }
        
        // Thank you responses
        if (messageLower.match(/(thank|thanks|thank you|thx|tysm)/)) {
            this.trackQuery(userMessage, true);
            return `You're welcome! 😊 Is there anything else you'd like to know about SPIST?`;
        }
        
        // Goodbye responses
        if (messageLower.match(/(bye|goodbye|see you|take care|gotta go)/)) {
            this.trackQuery(userMessage, true);
            return `Thank you for chatting! If you have more questions, feel free to ask anytime. Have a great day! 👋`;
        }
        
        // Track unmatched query
        this.trackQuery(userMessage, false);
        
        // Default response with helpful context
        return `I understand you're asking about "${userMessage}".

I can help you with:
• Academic programs and courses
• Admission requirements
• Campus locations
• Tuition fees
• Scholarship opportunities

📧 Email: inquiry@spist.edu.ph
📱 Phone: (046) 471-1067

Could you ask about one of these topics, or rephrase your question?`;
    }

    initKnowledgeBase() {
        // This method is deprecated - responses now come from admin API
        // Kept for backwards compatibility during transition
        return this.getFallbackKnowledgeBase();
    }

    // ========================================
    // LIVE SUPPORT METHODS
    // ========================================

    // Check if user already has an open ticket (on page load)
    async checkExistingTicket() {
        try {
            const url = `${this.ticketApiUrl}?action=status&sender_id=${encodeURIComponent(this.sessionId)}`;
            console.log('[ChatWidget] checkExistingTicket →', url);
            const resp = await fetch(url);
            
            if (!resp.ok) {
                console.warn('[ChatWidget] checkExistingTicket HTTP', resp.status);
                return;
            }
            
            const data = await resp.json();
            console.log('[ChatWidget] checkExistingTicket result:', data);
            
            if (data.success && data.has_active_ticket) {
                // Don't reconnect to a ticket the user already ended locally
                const endedTickets = JSON.parse(localStorage.getItem('spistEndedTickets') || '[]');
                if (endedTickets.includes(data.ticket.ticket_number)) {
                    console.log('[ChatWidget] Ticket', data.ticket.ticket_number, 'is in ended list — closing on server');
                    // User ended this ticket locally but server close may have failed.
                    // Try to close it on the server now (background, fire-and-forget).
                    this.forceCloseTicket(data.ticket.id);
                    return;
                }

                console.log('[ChatWidget] Reconnecting to ticket', data.ticket.ticket_number);
                this.liveTicketId = data.ticket.id;
                this.liveTicketNumber = data.ticket.ticket_number;
                // Set timestamp BEFORE entering live mode (which starts polling)
                this.liveLastTimestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
                this.enterLiveMode(false); // Don't add welcome again — this already calls startLivePolling()
            }
        } catch (err) {
            console.warn('[ChatWidget] checkExistingTicket error:', err);
        }
    }

    // Force-close a ticket on the server (fire-and-forget with retry)
    async forceCloseTicket(ticketId) {
        for (let attempt = 1; attempt <= 3; attempt++) {
            try {
                const resp = await fetch(this.ticketApiUrl, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        action: 'close',
                        ticket_id: ticketId,
                        sender_id: this.sessionId
                    })
                });
                const data = await resp.json();
                console.log(`[ChatWidget] forceCloseTicket attempt ${attempt}:`, data);
                if (data.success) return; // done
            } catch (err) {
                console.warn(`[ChatWidget] forceCloseTicket attempt ${attempt} failed:`, err);
            }
            // Wait 1s between retries
            await new Promise(r => setTimeout(r, 1000));
        }
    }

    // User clicks "Talk to a Real Person"
    async requestLiveSupport() {
        this.addMessage('I\'d like to talk to a real person, please.', 'user');
        this.quickQuestions.style.display = 'none';
        this.showTyping();

        try {
            console.log('[ChatWidget] requestLiveSupport → POST', this.ticketApiUrl);
            const resp = await fetch(this.ticketApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'create',
                    source: 'website',
                    sender_id: this.sessionId,
                    sender_name: 'Website Visitor',
                    subject: 'Live Support Request',
                    message: 'User requested live support from the chatbot widget.'
                })
            });
            
            if (!resp.ok) {
                console.error('[ChatWidget] requestLiveSupport HTTP', resp.status, await resp.text());
                this.hideTyping();
                this.addMessage('Sorry, the server returned an error. Please try again later.', 'bot');
                return;
            }
            
            const data = await resp.json();
            console.log('[ChatWidget] requestLiveSupport result:', data);
            this.hideTyping();

            if (data.success) {
                this.liveTicketId = data.ticket_id;
                this.liveTicketNumber = data.ticket_number;

                if (data.existing) {
                    this.addMessage(`You already have an open support ticket (${data.ticket_number}). An admin will respond here shortly. 😊`, 'bot');
                } else {
                    this.addMessage(
                        `🎫 Your support ticket **${data.ticket_number}** has been created!\n\nA real person from SPIST will respond here shortly. In the meantime, you can type your question or concern below.\n\n_You'll see their replies appear right in this chat._`,
                        'bot'
                    );
                }

                this.enterLiveMode(true);
                this.saveConversation();
            } else {
                this.addMessage('Sorry, I couldn\'t create a support ticket right now. Please try again later or contact us at inquiry@spist.edu.ph', 'bot');
            }
        } catch (err) {
            this.hideTyping();
            this.addMessage('Sorry, something went wrong. Please try again or email inquiry@spist.edu.ph', 'bot');
            console.error('Live support request failed:', err);
        }
    }

    // Enter live mode UI
    enterLiveMode(saveLiveState) {
        this.liveMode = true;

        // Hide the "Talk to a Real Person" link, show live active bar
        const link = document.getElementById('liveSupportLink');
        if (link) link.style.display = 'none';
        const active = document.getElementById('liveSupportActive');
        if (active) {
            active.style.display = 'flex';
            document.getElementById('liveBannerTicket').textContent = this.liveTicketNumber || '#TKT-000';
        }

        // Update header to show live mode
        const statusText = document.getElementById('chatbotStatus');
        if (statusText) statusText.textContent = 'Live Support';

        const statusDot = document.querySelector('.status-dot');
        if (statusDot) statusDot.style.background = '#FF9800';

        const headerTitle = document.querySelector('.chatbot-info h4');
        if (headerTitle) headerTitle.textContent = 'SPIST Live Support';

        // Update textarea placeholder
        const textarea = document.getElementById('chatbotWidgetTextarea');
        if (textarea) textarea.placeholder = 'Type your message to support...';

        // Save live mode state
        if (saveLiveState) {
            localStorage.setItem('spistLiveTicket', JSON.stringify({
                ticketId: this.liveTicketId,
                ticketNumber: this.liveTicketNumber
            }));
        }

        // Start polling for admin replies
        this.startLivePolling();
    }

    // Exit live mode
    exitLiveMode() {
        // Save ticket info before clearing (needed for ended-tickets list)
        const ticketNumber = this.liveTicketNumber;

        this.liveMode = false;
        this.liveTicketId = null;
        this.liveTicketNumber = null;
        this.stopLivePolling();

        // Hide live active bar, show support link
        const active = document.getElementById('liveSupportActive');
        if (active) active.style.display = 'none';
        const link = document.getElementById('liveSupportLink');
        if (link) link.style.display = '';

        // Restore header
        const statusText = document.getElementById('chatbotStatus');
        if (statusText) statusText.textContent = 'Online';

        const statusDot = document.querySelector('.status-dot');
        if (statusDot) statusDot.style.background = '#4caf50';

        const headerTitle = document.querySelector('.chatbot-info h4');
        if (headerTitle) headerTitle.textContent = 'SPIST Assistant';

        const textarea = document.getElementById('chatbotWidgetTextarea');
        if (textarea) textarea.placeholder = 'Type a message...';

        localStorage.removeItem('spistLiveTicket');

        // Mark this ticket as ended locally so checkExistingTicket won't reconnect
        // even if server close failed (belt-and-suspenders approach)
        if (ticketNumber) {
            const endedTickets = JSON.parse(localStorage.getItem('spistEndedTickets') || '[]');
            if (!endedTickets.includes(ticketNumber)) {
                endedTickets.push(ticketNumber);
                while (endedTickets.length > 20) endedTickets.shift();
                localStorage.setItem('spistEndedTickets', JSON.stringify(endedTickets));
            }
        }
    }

    // Send a message in live mode
    async sendLiveMessage(message) {
        try {
            const resp = await fetch(this.ticketApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'message',
                    ticket_id: this.liveTicketId,
                    sender_id: this.sessionId,
                    sender_name: 'Website Visitor',
                    message: message
                })
            });
            if (!resp.ok) {
                const errText = await resp.text();
                console.error('[ChatWidget] sendLiveMessage HTTP', resp.status, errText);
                this.addMessage('Message could not be sent (server error). Please try again.', 'bot');
                return;
            }
            const data = await resp.json();
            if (!data.success) {
                console.warn('[ChatWidget] sendLiveMessage failed:', data);
                this.addMessage('Message could not be sent: ' + (data.message || 'unknown error'), 'bot');
                return;
            }
            this.saveConversation();
        } catch (err) {
            console.error('[ChatWidget] sendLiveMessage error:', err);
            this.addMessage('Message could not be sent. Please check your connection.', 'bot');
        }
    }

    // Poll for new admin messages
    startLivePolling() {
        this.stopLivePolling();
        if (!this.liveTicketId) return;

        console.log('[ChatWidget] startLivePolling for ticket', this.liveTicketId);

        // Set initial timestamp if not set
        if (!this.liveLastTimestamp) {
            this.liveLastTimestamp = new Date(Date.now() - 5000).toISOString().replace('T', ' ').substring(0, 19);
        }

        this.livePollInterval = setInterval(async () => {
            if (!this.liveTicketId) {
                this.stopLivePolling();
                return;
            }
            try {
                const params = new URLSearchParams({
                    action: 'poll',
                    ticket_id: this.liveTicketId,
                    sender_id: this.sessionId,
                    since: this.liveLastTimestamp
                });

                const resp = await fetch(`${this.ticketApiUrl}?${params}`);
                if (!resp.ok) return; // silent retry next interval
                const data = await resp.json();

                if (data.success && data.messages && data.messages.length > 0) {
                    data.messages.forEach(msg => {
                        // Only show admin and system messages (user messages are already shown)
                        if (msg.sender_type === 'admin' || msg.sender_type === 'system') {
                            this.addMessage(msg.message, 'bot', true);
                        }
                    });
                    this.liveLastTimestamp = data.messages[data.messages.length - 1].created_at;
                    this.saveConversation();
                }

                // Check if ticket was resolved/closed by admin
                if (data.ticket_status && ['resolved', 'closed'].includes(data.ticket_status)) {
                    console.log('[ChatWidget] Ticket resolved/closed by admin — exiting live mode');
                    this.addMessage('This support conversation has been closed. Thank you for contacting SPIST!\n\nYou can continue using the chatbot for quick questions.', 'bot');
                    this.exitLiveMode();
                    this.saveConversation();
                }
            } catch (err) {
                // Silent fail — will retry next interval
            }
        }, 3000);
    }

    stopLivePolling() {
        if (this.livePollInterval) {
            clearInterval(this.livePollInterval);
            this.livePollInterval = null;
        }
    }

    // End live chat voluntarily
    async endLiveChat() {
        if (!confirm('End live support chat? You can start a new one anytime.')) return;

        console.log('[ChatWidget] endLiveChat: ticketId=', this.liveTicketId, 'sessionId=', this.sessionId);

        // Close the ticket on the server — try up to 3 times
        let serverClosed = false;
        if (this.liveTicketId) {
            for (let attempt = 1; attempt <= 3; attempt++) {
                try {
                    const resp = await fetch(this.ticketApiUrl, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            action: 'close',
                            ticket_id: this.liveTicketId,
                            sender_id: this.sessionId
                        })
                    });
                    const data = await resp.json();
                    console.log(`[ChatWidget] endLiveChat close attempt ${attempt}:`, data);
                    if (data.success) {
                        serverClosed = true;
                        break;
                    }
                } catch (err) {
                    console.error(`[ChatWidget] endLiveChat attempt ${attempt} error:`, err);
                }
                // Wait before retry
                if (attempt < 3) {
                    await new Promise(r => setTimeout(r, 800));
                }
            }

            if (!serverClosed) {
                console.warn('[ChatWidget] Could not close ticket on server after 3 attempts');
            }
        }

        this.addMessage('You ended the live support session. Thank you!\n\nYou can continue using the chatbot for quick questions, or click "Talk to a Real Person" again anytime.', 'bot');
        this.exitLiveMode();
        this.saveConversation();
    }

    // Fallback knowledge base if API fails
    getFallbackKnowledgeBase() {
        return {
            programs: {
                keywords: ['program', 'course', 'degree', 'offer', 'study', 'major', 'bachelor', 'diploma', 'k-12', 'college', 'senior high', 'elementary'],
                response: `🎓 **SPIST Academic Programs:**

**K-12 Education:**
• Kindergarten
• Elementary (Grades 1-6)
• Junior High School (Grades 7-10)
• Senior High School (Grades 11-12)

**College Programs:**
• BS Information Technology
• BS Business Administration
• BS Hospitality Management
• Bachelor of Education

Need more details about a specific program?`
            },

            admissions: {
                keywords: ['admission', 'enroll', 'apply', 'application', 'requirement', 'entrance', 'how to apply', 'registration', 'sign up'],
                response: `📋 **Admission Process:**

**Requirements:**
• Birth Certificate (PSA)
• Report Card/Form 138
• Good Moral Certificate
• 2x2 ID Photos (4 pcs)
• Medical Certificate

**Application Steps:**
1. Submit requirements to Registrar
2. Take entrance exam
3. Complete interview
4. Pay enrollment fees

📧 registrar@spist.edu.ph
📱 (046) 471-1067`
            },

            campus: {
                keywords: ['campus', 'location', 'address', 'where', 'anabu', 'carsadang bago', 'imus', 'cavite', 'directions'],
                response: `📍 **Campus Locations:**

**Anabu Campus (Main)**
Tia Maria Bldg., E. Aguinaldo Highway
Anabu 2-A, Imus City, Cavite
📞 (046) 471-1067

**Carsadang Bago Campus**
Carsadang Bago, Imus City, Cavite

Both campuses are easily accessible via public transport. Would you like directions?`
            },

            tuition: {
                keywords: ['tuition', 'fee', 'cost', 'price', 'payment', 'how much', 'affordable', 'expensive', 'rates'],
                response: `💰 **Tuition Information:**

SPIST offers competitive rates with flexible payment options:

• **K-12:** Competitive rates with installment plans
• **College:** Affordable tuition with payment terms

**Payment Options:**
✅ Full payment (with discount)
✅ Installment plans available
✅ Scholarship programs

📞 Treasury Office: (046) 471-1067`
            },

            contact: {
                keywords: ['contact', 'phone', 'email', 'call', 'reach', 'office', 'registrar', 'treasury', 'number', 'hotline'],
                response: `📞 **Contact Information:**

**Main Office:** (046) 471-1067
**Email:** inquiry@spist.edu.ph

**Key Departments:**
• Registrar: registrar@spist.edu.ph
• Treasury: treasury@spist.edu.ph
• IT Support: itsupport@spist.edu.ph

**Office Hours:** Mon-Fri, 8:00 AM - 5:00 PM`
            },

            scholarships: {
                keywords: ['scholarship', 'grant', 'financial aid', 'discount', 'assistance', 'free', 'waiver'],
                response: `🎖️ **Scholarship Programs:**

• Academic Excellence Scholarships
• Merit-based Awards
• Financial Assistance Programs
• Sibling Discounts
• Athletic Scholarships
• Honors Student Grants

Submit requirements to the Scholarship Office for evaluation!
📞 (046) 471-1067`
            },

            facilities: {
                keywords: ['facilities', 'library', 'laboratory', 'gym', 'computer', 'cafeteria', 'classroom'],
                response: `🏫 **Campus Facilities:**

• Computer Laboratories
• Science Laboratories
• Library and Resource Center
• Gymnasium & Sports Facilities
• Cafeteria
• Air-conditioned Classrooms
• Wi-Fi Internet Access

Visit us to tour our facilities!`
            },

            events: {
                keywords: ['event', 'activity', 'program', 'schedule', 'calendar', 'happening', 'when'],
                response: `📅 **Events & Activities:**

Check our Events Calendar for:
• Academic activities
• Sports competitions
• Cultural events
• Seminars & workshops
• School celebrations

Visit our website's homepage to view the full calendar!`
            },

            careers: {
                keywords: ['career', 'job', 'work', 'internship', 'ojt', 'training', 'employment'],
                response: `💼 **Career Opportunities:**

**For Students:**
• On-the-Job Training (OJT)
• Internship Programs
• Career Guidance
• Industry Partnerships

**For Applicants:**
• Teaching Positions
• Administrative Roles
• Support Staff

📧 careers@spist.edu.ph`
            },

            about: {
                keywords: ['about', 'history', 'mission', 'vision', 'spist', 'school', 'founded', 'who are'],
                response: `🏛️ **About SPIST:**

**Southern Philippines Institute of Science and Technology**

"Home of the Spistians - Shaping Future Leaders for Over 26 Years"

A leading educational institution committed to providing quality education and developing future professionals.

Want to know more? Visit our About page!`
            }
        };
    }

    formatMessage(text) {
        // Convert **bold** to <strong>
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Convert *italic* to <em>
        text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // Convert line breaks to <br>
        text = text.replace(/\n/g, '<br>');
        
        // Make bullet points stand out
        text = text.replace(/•/g, '<br>•');
        
        return text;
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    scrollToBottom() {
        setTimeout(() => {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }, 100);
    }

    clearChat() {
        this.messagesContainer.innerHTML = '';
        this.conversationHistory = [];
        localStorage.removeItem('spistChatWidgetHistory');
        this.quickQuestions.style.display = 'block';
        this.addWelcomeMessage();
        // Also exit live mode if active
        if (this.liveMode) {
            this.exitLiveMode();
        }
    }

    saveConversation() {
        // Cap history to prevent localStorage overflow
        if (this.conversationHistory.length > 100) {
            this.conversationHistory = this.conversationHistory.slice(-100);
        }
        if (this.conversationHistory.length > 0) {
            localStorage.setItem('spistChatWidgetHistory', JSON.stringify(this.conversationHistory));
        }
    }

    loadConversation() {
        const savedHistory = localStorage.getItem('spistChatWidgetHistory');
        if (savedHistory) {
            try {
                this.conversationHistory = JSON.parse(savedHistory);
                
                // Restore messages
                this.conversationHistory.forEach(msg => {
                    this.addMessage(msg.message, msg.type, false);
                });
                
                // Hide quick questions if there are messages
                if (this.conversationHistory.length > 1) {
                    this.quickQuestions.style.display = 'none';
                }
                
                this.scrollToBottom();
            } catch (e) {
                console.error('Error loading chat history:', e);
                this.conversationHistory = [];
            }
        }

        // Restore live mode state
        const liveState = localStorage.getItem('spistLiveTicket');
        if (liveState) {
            try {
                const state = JSON.parse(liveState);
                if (state.ticketId) {
                    this.liveTicketId = state.ticketId;
                    this.liveTicketNumber = state.ticketNumber;
                    // Will be fully activated by checkExistingTicket()
                }
            } catch (e) {
                localStorage.removeItem('spistLiveTicket');
            }
        }
    }
}

// Initialize widget when DOM is loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new SPISTChatWidget();
    });
} else {
    new SPISTChatWidget();
}
