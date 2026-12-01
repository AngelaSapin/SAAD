// ========================================
// SPIST CHATBOT WIDGET - JAVASCRIPT
// Floating widget for all pages
// ========================================

class SPISTChatbotWidget {
    constructor() {
        // Get DOM elements for the dedicated chatbot page
        this.chatMessages = document.getElementById('chatMessages');
        this.chatbotForm = document.getElementById('chatForm');
        this.chatbotInput = document.getElementById('userInput');
        this.clearChatBtn = document.getElementById('clearChat');
        this.sendBtn = document.getElementById('sendBtn');
        this.charCount = document.getElementById('charCount');
        
        this.isTyping = false;
        this.conversationHistory = [];
        this.knowledgeBase = this.initKnowledgeBase();
        
        this.init();
    }

    init() {
        if (!this.chatbotForm || !this.chatbotInput) {
            console.error('Chatbot elements not found!');
            return;
        }

        // Form submission
        this.chatbotForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = this.chatbotInput.value.trim();
            if (message) {
                this.sendMessage(message);
                this.chatbotInput.value = '';
                this.chatbotInput.style.height = 'auto';
                if (this.charCount) {
                    this.charCount.textContent = '0';
                }
            }
        });
        
        // Clear chat
        if (this.clearChatBtn) {
            this.clearChatBtn.addEventListener('click', () => {
                if (confirm('Clear conversation history?')) {
                    this.clearChat();
                }
            });
        }
        
        // Quick question buttons
        document.querySelectorAll('.quick-question-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const question = btn.getAttribute('data-question');
                if (question) {
                    this.sendMessage(question);
                }
            });
        });
        
        // Auto-resize textarea and update character count
        this.chatbotInput.addEventListener('input', (e) => {
            const textarea = e.target;
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
            
            if (this.charCount) {
                this.charCount.textContent = textarea.value.length;
            }
        });
        
        // Load previous conversation from localStorage
        this.loadConversation();
        
        // Focus input on load
        this.chatbotInput.focus();
    }

    initKnowledgeBase() {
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

    sendMessage(message) {
        // Add user message
        this.addMessage(message, 'user');
        
        // Hide quick questions after first user message
        const quickQuestions = document.querySelector('.quick-questions');
        if (quickQuestions) {
            quickQuestions.style.display = 'none';
        }
        
        // Show typing indicator
        this.showTyping();
        
        // Simulate AI response
        setTimeout(() => {
            this.hideTyping();
            const response = this.generateResponse(message);
            this.addMessage(response, 'bot');
            
            // Save conversation
            this.saveConversation();
        }, 1000 + Math.random() * 500);
    }

    generateResponse(userMessage) {
        const messageLower = userMessage.toLowerCase();
        
        // Check each topic in knowledge base
        for (const [topic, data] of Object.entries(this.knowledgeBase)) {
            for (const keyword of data.keywords) {
                if (messageLower.includes(keyword)) {
                    return data.response;
                }
            }
        }
        
        // Greeting responses
        if (messageLower.match(/^(hi|hello|hey|good morning|good afternoon|good evening|hola|hi there)/)) {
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
            return `You're welcome! 😊 Is there anything else you'd like to know about SPIST?`;
        }
        
        // Goodbye responses
        if (messageLower.match(/(bye|goodbye|see you|take care|gotta go)/)) {
            return `Thank you for chatting! If you have more questions, feel free to ask anytime. Have a great day! 👋`;
        }
        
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

    addMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}-message`;
        
        const avatar = document.createElement('div');
        avatar.className = 'message-avatar';
        avatar.innerHTML = type === 'bot' ? '<i class="fas fa-robot"></i>' : '<i class="fas fa-user"></i>';
        
        const content = document.createElement('div');
        content.className = 'message-content';
        
        const bubble = document.createElement('div');
        bubble.className = 'message-bubble';
        
        // Format message with simple markdown
        const formattedText = this.formatMessage(text);
        bubble.innerHTML = formattedText;
        
        const time = document.createElement('span');
        time.className = 'message-time';
        time.textContent = this.getCurrentTime();
        
        content.appendChild(bubble);
        content.appendChild(time);
        messageDiv.appendChild(avatar);
        messageDiv.appendChild(content);
        
        this.chatMessages.appendChild(messageDiv);
        
        // Scroll to bottom
        this.scrollToBottom();
        
        // Store in history
        this.conversationHistory.push({
            type: type,
            message: text,
            timestamp: new Date().toISOString(),
            time: this.getCurrentTime()
        });
    }

    formatMessage(text) {
        // Convert **bold** to <strong>
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Convert *italic* to <em>
        text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        // Convert line breaks to <br>
        text = text.replace(/\n/g, '<br>');
        
        // Convert bullet points
        text = text.replace(/•/g, '<br>•');
        
        return text;
    }

    showTyping() {
        if (this.isTyping) return;
        
        this.isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        
        typingDiv.innerHTML = `
            <div class="message-avatar">
                <i class="fas fa-robot"></i>
            </div>
            <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
            </div>
        `;
        
        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTyping() {
        this.isTyping = false;
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    scrollToBottom() {
        setTimeout(() => {
            this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
        }, 100);
    }

    getCurrentTime() {
        return new Date().toLocaleTimeString([], { 
            hour: '2-digit', 
            minute: '2-digit',
            hour12: true 
        });
    }

    clearChat() {
        // Keep only the welcome message
        const messages = this.chatMessages.querySelectorAll('.message');
        messages.forEach((msg, index) => {
            if (index > 0) { // Skip first message (welcome)
                msg.remove();
            }
        });
        
        // Show quick questions again
        const quickQuestions = document.querySelector('.quick-questions');
        if (quickQuestions) {
            quickQuestions.style.display = 'block';
        }
        
        // Clear history
        this.conversationHistory = [];
        localStorage.removeItem('spistChatHistory');
        
        // Focus input
        if (this.chatbotInput) {
            this.chatbotInput.focus();
        }
    }

    saveConversation() {
        if (this.conversationHistory.length > 0) {
            try {
                localStorage.setItem('spistChatHistory', JSON.stringify(this.conversationHistory));
            } catch (e) {
                console.error('Error saving chat history:', e);
            }
        }
    }

    loadConversation() {
        const savedHistory = localStorage.getItem('spistChatHistory');
        if (savedHistory) {
            try {
                this.conversationHistory = JSON.parse(savedHistory);
                
                // Restore messages (skip welcome message)
                this.conversationHistory.forEach(msg => {
                    this.addMessage(msg.message, msg.type, false);
                });
                
                // If there are previous messages, hide quick questions
                if (this.conversationHistory.length > 1) {
                    const quickQuestions = document.querySelector('.quick-questions');
                    if (quickQuestions) {
                        quickQuestions.style.display = 'none';
                    }
                }
                
                this.scrollToBottom();
            } catch (e) {
                console.error('Error loading chat history:', e);
                this.conversationHistory = [];
            }
        }
    }
}

// Initialize chatbot widget when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Only initialize if we're on the chatbot page
    if (document.getElementById('chatMessages') && document.getElementById('chatForm')) {
        new SPISTChatbotWidget();
    }
});