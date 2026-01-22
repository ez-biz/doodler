/**
 * UI Manager - Handles all UI updates and interactions
 */
class UIManager {
    constructor() {
        // Pages
        this.landingPage = document.getElementById('landing-page');
        this.lobbyPage = document.getElementById('lobby-page');
        this.gamePage = document.getElementById('game-page');

        // Modals/Overlays
        this.joinModal = document.getElementById('join-modal');
        this.roundEndOverlay = document.getElementById('round-end-overlay');
        this.gameOverOverlay = document.getElementById('game-over-overlay');
        this.wordSelectionOverlay = document.getElementById('word-selection-overlay');

        // Avatar options
        this.avatars = ['😀', '😎', '🤖', '👻', '🐱', '🐶', '🦊', '🐸', '🦁', '🐯', '🐼', '🐨', '🐵', '🦄', '🌟', '⚡'];
        this.selectedAvatar = this.avatars[0];

        // Color palette
        this.colors = [
            '#000000', '#ffffff', '#ff0000', '#ff6b00', '#ffff00', '#00ff00',
            '#00ffff', '#0000ff', '#8b00ff', '#ff00ff', '#964B00', '#808080',
            '#ffc0cb', '#90ee90', '#add8e6', '#dda0dd'
        ];
    }

    /**
     * Initialize UI
     */
    init() {
        this.setupAvatarGrid();
        this.setupColorPalette();
        this.setupEventListeners();
        this.setupCodeInputs();
    }

    /**
     * Setup avatar selection grid
     */
    setupAvatarGrid() {
        const grid = document.getElementById('avatar-grid');
        if (!grid) return;

        grid.innerHTML = this.avatars.map((avatar, i) => `
            <button class="avatar-btn text-2xl p-1 rounded-lg transition-all ${i === 0 ? 'bg-purple-500/30 ring-2 ring-purple-500' : 'hover:bg-white/10'}" 
                    data-avatar="${avatar}">
                ${avatar}
            </button>
        `).join('');

        grid.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-avatar]');
            if (!btn) return;

            grid.querySelectorAll('.avatar-btn').forEach(b => {
                b.classList.remove('bg-purple-500/30', 'ring-2', 'ring-purple-500');
                b.classList.add('hover:bg-white/10');
            });
            btn.classList.add('bg-purple-500/30', 'ring-2', 'ring-purple-500');
            btn.classList.remove('hover:bg-white/10');

            this.selectedAvatar = btn.dataset.avatar;
            window.audioManager.playSFX('click');
        });
    }

    /**
     * Setup color palette
     */
    setupColorPalette() {
        const palette = document.getElementById('color-palette');
        if (!palette) return;

        palette.innerHTML = this.colors.map((color, i) => `
            <button class="color-btn ${i === 0 ? 'active' : ''}" 
                    style="background-color: ${color}"
                    data-color="${color}">
            </button>
        `).join('');

        palette.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-color]');
            if (!btn) return;

            palette.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            if (window.drawingCanvas) {
                window.drawingCanvas.setColor(btn.dataset.color);
            }
        });
    }

    /**
     * Setup code input auto-focus
     */
    setupCodeInputs() {
        const inputs = document.querySelectorAll('.code-input');

        inputs.forEach((input, index) => {
            input.addEventListener('input', (e) => {
                const value = e.target.value.toUpperCase();
                e.target.value = value;

                if (value && index < inputs.length - 1) {
                    inputs[index + 1].focus();
                }
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Backspace' && !e.target.value && index > 0) {
                    inputs[index - 1].focus();
                }
            });

            input.addEventListener('paste', (e) => {
                e.preventDefault();
                const paste = (e.clipboardData || window.clipboardData).getData('text').toUpperCase();
                const chars = paste.split('').slice(0, 6);
                chars.forEach((char, i) => {
                    if (inputs[i]) inputs[i].value = char;
                });
                if (chars.length === 6) {
                    inputs[5].focus();
                }
            });
        });
    }

    /**
     * Get room code from inputs
     */
    getRoomCode() {
        const inputs = document.querySelectorAll('.code-input');
        return Array.from(inputs).map(i => i.value).join('').toUpperCase();
    }

    /**
     * Clear room code inputs
     */
    clearRoomCode() {
        document.querySelectorAll('.code-input').forEach(i => i.value = '');
    }

    /**
     * Get nickname
     */
    getNickname() {
        const input = document.getElementById('nickname-input');
        return input ? input.value.trim() || 'Player' : 'Player';
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Create room button
        document.getElementById('create-room-btn')?.addEventListener('click', () => {
            window.audioManager.playSFX('click');
            window.animationManager.buttonPulse(document.getElementById('create-room-btn'));
            window.socketHandler.createRoom(this.getNickname(), this.selectedAvatar, window.gameState.settings);
        });

        // Join room button (show modal)
        document.getElementById('join-room-btn')?.addEventListener('click', () => {
            window.audioManager.playSFX('click');
            this.showJoinModal();
        });

        // Join confirm button
        document.getElementById('join-confirm-btn')?.addEventListener('click', () => {
            const code = this.getRoomCode();
            if (code.length === 6) {
                window.socketHandler.joinRoom(code, this.getNickname(), this.selectedAvatar);
                this.hideJoinModal();
            } else {
                window.animationManager.shake(document.getElementById('code-inputs'));
            }
        });

        // Join cancel button
        document.getElementById('join-cancel-btn')?.addEventListener('click', () => {
            this.hideJoinModal();
        });

        // Join as spectator
        document.getElementById('join-spectator-btn')?.addEventListener('click', () => {
            const code = this.getRoomCode();
            if (code.length === 6) {
                window.socketHandler.joinAsSpectator(code, this.getNickname());
                this.hideJoinModal();
            }
        });

        // Copy room code
        document.getElementById('copy-code-btn')?.addEventListener('click', () => {
            navigator.clipboard.writeText(window.gameState.roomCode);
            window.audioManager.playSFX('pop');
        });

        // Leave lobby
        document.getElementById('leave-lobby-btn')?.addEventListener('click', () => {
            window.socketHandler.leaveRoom();
            this.showPage('landing');
        });

        // Start game
        document.getElementById('start-game-btn')?.addEventListener('click', () => {
            window.audioManager.playSFX('click');
            window.socketHandler.startGame();
        });

        // Settings buttons
        this.setupSettingsButtons();

        // Toolbar buttons
        this.setupToolbarButtons();

        // Audio toggle
        document.getElementById('audio-toggle')?.addEventListener('click', () => {
            const muted = window.audioManager.toggleMute();
            document.getElementById('audio-icon').textContent = muted ? '🔇' : '🔊';
        });

        // Theme toggle
        document.getElementById('theme-toggle')?.addEventListener('click', () => {
            this.toggleTheme();
        });

        // Load saved theme on init
        this.loadSavedTheme();

        // Leave game
        document.getElementById('leave-game-btn')?.addEventListener('click', () => {
            window.socketHandler.leaveRoom();
            window.gameState.reset();
            this.showPage('landing');
            this.hideOverlay('gameOver');
        });

        // Play again
        document.getElementById('play-again-btn')?.addEventListener('click', () => {
            window.socketHandler.playAgain();
            this.hideOverlay('gameOver');
        });

        // Reactions
        document.querySelectorAll('.reaction-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const emoji = btn.dataset.emoji;
                window.socketHandler.sendEmoji(emoji);
                window.audioManager.playSFX('pop');

                // Show locally too
                const rect = btn.getBoundingClientRect();
                window.animationManager.floatingEmoji(emoji, rect.left + rect.width / 2, rect.top);
            });
        });
    }

    /**
     * Setup settings buttons
     */
    setupSettingsButtons() {
        const settingGroups = ['rounds', 'drawtime', 'hints', 'difficulty'];

        settingGroups.forEach(group => {
            const container = document.getElementById(`${group}-options`);
            if (!container) return;

            container.addEventListener('click', (e) => {
                const btn = e.target.closest('.setting-btn');
                if (!btn || btn.disabled) return;

                container.querySelectorAll('.setting-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // Map setting group to setting key
                const keyMap = {
                    'rounds': 'rounds',
                    'drawtime': 'drawTime',
                    'hints': 'hints',
                    'difficulty': 'wordMode'
                };

                let value = btn.dataset.value;
                if (group === 'hints') value = value === 'true';
                if (group === 'rounds' || group === 'drawtime') value = parseInt(value);

                window.gameState.settings[keyMap[group]] = value;

                if (window.gameState.isHost) {
                    window.socketHandler.updateSettings(window.gameState.settings);
                }

                window.audioManager.playSFX('click');
            });
        });
    }

    /**
     * Setup toolbar buttons
     */
    setupToolbarButtons() {
        // Tool selection
        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tool-btn[data-tool]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                if (window.drawingCanvas) {
                    window.drawingCanvas.setTool(btn.dataset.tool);
                }
            });
        });

        // Brush size
        const brushSize = document.getElementById('brush-size');
        const brushPreview = document.getElementById('brush-size-preview');
        if (brushSize && brushPreview) {
            brushSize.addEventListener('input', () => {
                const size = parseInt(brushSize.value);
                brushPreview.style.width = `${Math.min(size, 24)}px`;
                brushPreview.style.height = `${Math.min(size, 24)}px`;
                if (window.drawingCanvas) {
                    window.drawingCanvas.setBrushSize(size);
                }
            });
        }

        // Undo
        document.getElementById('undo-btn')?.addEventListener('click', () => {
            if (window.drawingCanvas) {
                window.drawingCanvas.undo();
                window.socketHandler.undo();
            }
        });

        // Clear
        document.getElementById('clear-btn')?.addEventListener('click', () => {
            if (window.drawingCanvas) {
                window.drawingCanvas.clear();
                window.socketHandler.clearCanvas();
            }
        });
    }

    /**
     * Show a page
     */
    showPage(page) {
        const pages = {
            landing: this.landingPage,
            lobby: this.lobbyPage,
            game: this.gamePage
        };

        Object.values(pages).forEach(p => p?.classList.add('hidden'));
        pages[page]?.classList.remove('hidden');

        window.gameState.state = page;
    }

    /**
     * Show join modal
     */
    showJoinModal() {
        this.joinModal?.classList.remove('hidden');
        this.clearRoomCode();
        document.querySelector('.code-input')?.focus();
    }

    /**
     * Hide join modal
     */
    hideJoinModal() {
        this.joinModal?.classList.add('hidden');
        this.clearRoomCode();
    }

    /**
     * Show overlay
     */
    showOverlay(type) {
        const overlays = {
            roundEnd: this.roundEndOverlay,
            gameOver: this.gameOverOverlay,
            wordSelect: this.wordSelectionOverlay
        };
        overlays[type]?.classList.remove('hidden');
    }

    /**
     * Hide overlay
     */
    hideOverlay(type) {
        const overlays = {
            roundEnd: this.roundEndOverlay,
            gameOver: this.gameOverOverlay,
            wordSelect: this.wordSelectionOverlay
        };
        overlays[type]?.classList.add('hidden');
    }

    /**
     * Update lobby players list
     */
    updateLobbyPlayers(players, hostId) {
        const container = document.getElementById('lobby-players');
        const countEl = document.getElementById('player-count');
        if (!container) return;

        countEl.textContent = `(${players.length}/${window.gameState.settings.maxPlayers})`;

        container.innerHTML = players.map(p => `
            <div class="player-card">
                <span class="avatar">${p.avatar}</span>
                <span class="name">${p.name}</span>
                ${p.id === hostId ? '<span class="crown">👑</span>' : ''}
            </div>
        `).join('');

        window.animationManager.staggerList('#lobby-players .player-card');
    }

    /**
     * Update game players list
     */
    updateGamePlayers(players, drawerId) {
        const container = document.getElementById('game-players');
        if (!container) return;

        const sorted = [...players].sort((a, b) => (b.score || 0) - (a.score || 0));

        container.innerHTML = sorted.map((p, i) => `
            <div class="player-card ${p.id === drawerId ? 'is-drawing' : ''} ${p.hasGuessed ? 'has-guessed' : ''}">
                <span class="text-sm text-gray-500">${i + 1}</span>
                <span class="avatar">${p.avatar}</span>
                <span class="name">${p.name}</span>
                <span class="score">${p.score || 0}</span>
                ${p.id === drawerId ? '<span class="text-xs">✏️</span>' : ''}
                ${p.hasGuessed ? '<span class="text-xs text-green-400">✓</span>' : ''}
            </div>
        `).join('');
    }

    /**
     * Update room code display
     */
    setRoomCode(code) {
        const el = document.getElementById('room-code-display');
        if (el) el.textContent = code;
    }

    /**
     * Show/hide host controls
     */
    setHostControls(isHost) {
        const startBtn = document.getElementById('start-game-btn');
        const waitingText = document.getElementById('waiting-host-text');
        const settingsPanel = document.getElementById('settings-panel');
        const playAgainBtn = document.getElementById('play-again-btn');

        if (startBtn) startBtn.classList.toggle('hidden', !isHost);
        if (waitingText) waitingText.classList.toggle('hidden', isHost);
        if (playAgainBtn) playAgainBtn.classList.toggle('hidden', !isHost);

        // Disable settings for non-host
        settingsPanel?.querySelectorAll('.setting-btn').forEach(btn => {
            btn.disabled = !isHost;
            btn.classList.toggle('opacity-50', !isHost);
            btn.classList.toggle('cursor-not-allowed', !isHost);
        });
    }

    /**
     * Show word selection for drawer
     */
    showWordSelection(words) {
        const container = document.getElementById('word-choices');
        if (!container) return;

        container.innerHTML = words.map(word => `
            <button class="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-semibold text-lg hover:shadow-lg transition-all transform hover:scale-105" 
                    data-word="${word}">
                ${word}
            </button>
        `).join('');

        container.addEventListener('click', (e) => {
            const btn = e.target.closest('[data-word]');
            if (btn) {
                window.socketHandler.pickWord(btn.dataset.word);
                this.hideOverlay('wordSelect');
            }
        }, { once: true });

        this.showOverlay('wordSelect');
    }

    /**
     * Update timer display
     */
    updateTimer(timeLeft, totalTime) {
        const textEl = document.getElementById('timer-text');
        const circleEl = document.getElementById('timer-circle');
        const container = document.getElementById('timer-container');

        if (textEl) textEl.textContent = timeLeft;

        if (circleEl) {
            const circumference = 2 * Math.PI * 20;
            const offset = circumference * (1 - timeLeft / totalTime);
            circleEl.style.strokeDashoffset = offset;
        }

        // Warning state for last 10 seconds
        if (container) {
            container.classList.toggle('timer-warning', timeLeft <= 10);
        }

        // Tick sound for last 10 seconds
        if (timeLeft <= 10 && timeLeft > 0) {
            window.audioManager.playSFX('tick');
        }
    }

    /**
     * Update word hint display
     */
    updateWordHint(hint) {
        const el = document.getElementById('word-display');
        if (el) el.textContent = hint;
    }

    /**
     * Show round end
     */
    showRoundEnd(data) {
        const wordEl = document.getElementById('reveal-word');
        const scoresEl = document.getElementById('round-scores');

        if (wordEl) wordEl.textContent = data.word;

        if (scoresEl) {
            const entries = Object.entries(data.scores);
            scoresEl.innerHTML = entries.map(([id, points]) => {
                const player = window.gameState.getPlayer(id);
                return `
                    <div class="flex justify-between items-center py-2 border-b border-gray-700 last:border-0">
                        <span>${player?.avatar || ''} ${player?.name || 'Player'}</span>
                        <span class="text-green-400 font-bold">+${points}</span>
                    </div>
                `;
            }).join('');
        }

        this.showOverlay('roundEnd');
        window.audioManager.playSFX('roundEnd');

        // Countdown
        let countdown = 5;
        const timerEl = document.getElementById('next-round-timer');
        const interval = setInterval(() => {
            countdown--;
            if (timerEl) timerEl.textContent = countdown;
            if (countdown <= 0) clearInterval(interval);
        }, 1000);
    }

    /**
     * Show game over
     */
    showGameOver(rankings) {
        this.hideOverlay('roundEnd');

        const podium = document.getElementById('podium');
        const rankingsEl = document.getElementById('final-rankings');

        // Podium (top 3)
        if (podium && rankings.length >= 1) {
            const medals = ['🥇', '🥈', '🥉'];
            const heights = ['h-32', 'h-24', 'h-20'];
            const order = [1, 0, 2]; // 2nd, 1st, 3rd for visual layout

            podium.innerHTML = order.map(idx => {
                const player = rankings[idx];
                if (!player) return '<div class="flex-1"></div>';
                return `
                    <div class="podium-item flex-1">
                        <div class="text-3xl mb-2">${player.avatar}</div>
                        <div class="text-sm font-semibold mb-1">${player.name}</div>
                        <div class="text-xs text-gray-400 mb-2">${player.score} pts</div>
                        <div class="podium-block ${idx === 0 ? 'first' : idx === 1 ? 'second' : 'third'} ${heights[idx]} w-20">
                            <span class="text-2xl">${medals[idx]}</span>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // Full rankings
        if (rankingsEl) {
            rankingsEl.innerHTML = rankings.map((p, i) => `
                <div class="flex justify-between items-center py-2 border-b border-gray-700 last:border-0">
                    <div class="flex items-center gap-2">
                        <span class="text-gray-500 w-6">${i + 1}.</span>
                        <span>${p.avatar}</span>
                        <span>${p.name}</span>
                    </div>
                    <span class="font-bold text-yellow-400">${p.score}</span>
                </div>
            `).join('');
        }

        this.showOverlay('gameOver');
        window.audioManager.playSFX('victory');
        window.animationManager.confetti(window.innerWidth / 2, 100);
        window.animationManager.animatePodium();
    }

    /**
     * Show/hide toolbar based on drawer status
     */
    setDrawerMode(isDrawer) {
        const toolbar = document.getElementById('toolbar');
        const reactions = document.getElementById('reactions-bar');
        const chatInput = document.getElementById('chat-input');

        if (toolbar) toolbar.classList.toggle('hidden', !isDrawer);
        if (reactions) reactions.classList.toggle('hidden', isDrawer);
        if (chatInput) {
            chatInput.placeholder = isDrawer ? 'You are drawing...' : 'Type your guess...';
            chatInput.disabled = isDrawer;
        }

        if (window.drawingCanvas) {
            window.drawingCanvas.setEnabled(isDrawer);
        }
    }

    /**
     * Update round display
     */
    updateRound(current, total) {
        const currentEl = document.getElementById('current-round');
        const totalEl = document.getElementById('total-rounds');
        if (currentEl) currentEl.textContent = current;
        if (totalEl) totalEl.textContent = total;
    }

    /**
     * Toggle between light and dark theme
     */
    toggleTheme() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';

        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('doodler-theme', newTheme);

        // Update icon
        const icon = document.getElementById('theme-icon');
        if (icon) {
            icon.textContent = newTheme === 'light' ? '☀️' : '🌙';
        }

        // Update body classes for Tailwind
        document.body.classList.toggle('bg-dark-900', newTheme === 'dark');
        document.body.classList.toggle('text-white', newTheme === 'dark');

        window.audioManager.playSFX('click');
    }

    /**
     * Load saved theme from localStorage
     */
    loadSavedTheme() {
        const savedTheme = localStorage.getItem('doodler-theme') || 'dark';

        if (savedTheme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            const icon = document.getElementById('theme-icon');
            if (icon) icon.textContent = '☀️';
            document.body.classList.remove('bg-dark-900', 'text-white');
        }
    }
}

// Global UI manager instance
window.uiManager = new UIManager();
