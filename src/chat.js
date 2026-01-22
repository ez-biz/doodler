/**
 * Chat Handler - Manages chat messages and guessing
 */
class ChatHandler {
    constructor() {
        this.messagesContainer = null;
        this.chatInput = null;
        this.maxMessages = 100;
    }

    /**
     * Initialize chat
     */
    init() {
        this.messagesContainer = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');

        if (this.chatInput) {
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    this.sendMessage();
                }
            });
        }
    }

    /**
     * Send chat message / guess
     */
    sendMessage() {
        const message = this.chatInput?.value.trim();
        if (!message) return;

        window.socketHandler.sendGuess(message);
        this.chatInput.value = '';
    }

    /**
     * Add a chat message
     */
    addMessage(data) {
        if (!this.messagesContainer) return;

        const messageEl = document.createElement('div');
        messageEl.className = 'chat-message';

        if (data.system) {
            messageEl.classList.add('system');
            messageEl.textContent = data.message;
        } else if (data.correct) {
            messageEl.classList.add('correct');
            messageEl.innerHTML = `<span class="sender">${data.playerName}</span> guessed the word!`;
        } else if (data.isClose) {
            messageEl.classList.add('close');
            messageEl.innerHTML = `<span class="sender">${data.playerName}</span> ${data.message} (close!)`;
        } else {
            messageEl.innerHTML = `<span class="sender">${data.playerName}:</span> ${this.escapeHtml(data.message)}`;
        }

        this.messagesContainer.appendChild(messageEl);
        this.scrollToBottom();
        this.trimMessages();

        // Animation
        anime({
            targets: messageEl,
            opacity: [0, 1],
            translateX: [-10, 0],
            duration: 200,
            easing: 'easeOutExpo'
        });
    }

    /**
     * Add system message
     */
    addSystemMessage(message) {
        this.addMessage({ system: true, message });
    }

    /**
     * Add correct guess message
     */
    addCorrectGuess(playerName, points) {
        this.addMessage({ correct: true, playerName, points });
        window.audioManager.playSFX('correct');
    }

    /**
     * Scroll to bottom of chat
     */
    scrollToBottom() {
        if (this.messagesContainer) {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    /**
     * Trim old messages
     */
    trimMessages() {
        while (this.messagesContainer && this.messagesContainer.children.length > this.maxMessages) {
            this.messagesContainer.removeChild(this.messagesContainer.firstChild);
        }
    }

    /**
     * Clear all messages
     */
    clear() {
        if (this.messagesContainer) {
            this.messagesContainer.innerHTML = '';
        }
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Disable input (for drawer)
     */
    setDisabled(disabled) {
        if (this.chatInput) {
            this.chatInput.disabled = disabled;
            this.chatInput.placeholder = disabled ? 'You are drawing...' : 'Type your guess...';
        }
    }
}

// Global chat handler instance
window.chatHandler = new ChatHandler();
