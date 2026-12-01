// ========================================
// SPIST CHATBOT WIDGET - FACEBOOK MESSENGER STYLE
// Inline chat widget that works on all pages
// Version 3.0 - Admin API Integration
// ========================================

class SPISTChatWidget {
    constructor() {
        this.isOpen = false;
        this.isTyping = false;
        this.conversationHistory = [];
        this.knowledgeBase = {};
        this.apiUrl = this.getApiUrl();
        this.sessionId = this.getOrCreateSessionId();
        this.settings = {};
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
    }

    saveConversation() {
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
