// ========================================
// FLOATING CHATBOT BUTTON
// Global script for all pages
// ========================================

(function() {
    'use strict';

    // Determine the correct path to chatbot.html based on current page location
    function getChatbotPath() {
        const currentPath = window.location.pathname;
        
        // If we're in /pages/ directory
        if (currentPath.includes('/pages/')) {
            return 'chatbot.html';
        }
        // If we're in /spist/ directory
        else if (currentPath.includes('/spist/')) {
            return '../pages/chatbot.html';
        }
        // If we're in campus directories (/anabu/ or /carsadangbago/)
        else if (currentPath.includes('/anabu/') || currentPath.includes('/carsadangbago/')) {
            return '../pages/chatbot.html';
        }
        // Default fallback
        else {
            return 'pages/chatbot.html';
        }
    }

    // Create and inject the floating chatbot button
    function createChatbotFAB() {
        // Don't show on chatbot page itself
        if (window.location.pathname.includes('chatbot.html')) {
            return;
        }

        const fab = document.createElement('button');
        fab.className = 'chatbot-fab';
        fab.setAttribute('aria-label', 'Open AI Chatbot');
        fab.innerHTML = `
            <i class="fas fa-robot"></i>
            <span class="chatbot-tooltip">Need help? Chat with our AI!</span>
        `;

        // Add click event
        fab.addEventListener('click', () => {
            const chatbotPath = getChatbotPath();
            window.location.href = chatbotPath;
        });

        // Append to body
        document.body.appendChild(fab);
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createChatbotFAB);
    } else {
        createChatbotFAB();
    }

})();
