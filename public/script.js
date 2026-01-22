/**
 * Main Application Entry Point
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize all managers
    window.audioManager.init();
    window.uiManager.init();
    window.chatHandler.init();
    window.animationManager.initLandingAnimations();

    // Connect to server
    window.socketHandler.connect();

    // Initialize canvas when game page is shown
    let canvasInitialized = false;

    // Start ambient music on first user interaction
    let musicStarted = false;
    const startMusicOnInteraction = () => {
        if (!musicStarted) {
            musicStarted = true;
            window.audioManager.startAmbientMusic();
        }
    };
    document.addEventListener('click', startMusicOnInteraction, { once: true });
    document.addEventListener('keydown', startMusicOnInteraction, { once: true });

    // ==================== SOCKET EVENT HANDLERS ====================

    window.socketHandler.on('connected', () => {
        console.log('Connected to game server');
    });

    window.socketHandler.on('error', (data) => {
        alert(data.message);
        if (data.canSpectate) {
            // Could offer spectator option here
        }
    });

    // Room created
    window.socketHandler.on('room-created', (data) => {
        window.gameState.updateFromRoomState(data);
        window.uiManager.setRoomCode(data.code);
        window.uiManager.updateLobbyPlayers(data.players, data.hostId);
        window.uiManager.setHostControls(true);
        window.uiManager.showPage('lobby');
        window.audioManager.playSFX('join');
        window.chatHandler.clear();
    });

    // Room joined
    window.socketHandler.on('room-joined', (data) => {
        window.gameState.updateFromRoomState(data);
        window.uiManager.setRoomCode(data.code);
        window.uiManager.updateLobbyPlayers(data.players, data.hostId);
        window.uiManager.setHostControls(data.hostId === window.socketHandler.playerId);
        window.uiManager.showPage('lobby');
        window.audioManager.playSFX('join');
        window.chatHandler.clear();
    });

    // Spectator joined
    window.socketHandler.on('spectator-joined', (data) => {
        window.gameState.updateFromRoomState(data);
        window.gameState.isSpectator = true;
        window.uiManager.setRoomCode(data.code);
        window.uiManager.showPage('game');

        // Replay current drawing if any
        if (data.currentDrawing && data.currentDrawing.length > 0) {
            initCanvas();
            window.drawingCanvas.replayDrawing(data.currentDrawing, 10);
        }
    });

    // Player joined
    window.socketHandler.on('player-joined', (data) => {
        window.gameState.addPlayer(data.player);
        window.uiManager.updateLobbyPlayers(window.gameState.players, window.socketHandler.isHost ? window.socketHandler.playerId : null);
        window.chatHandler.addSystemMessage(`${data.player.name} joined the game`);
        window.audioManager.playSFX('join');
    });

    // Player left
    window.socketHandler.on('player-left', (data) => {
        const player = window.gameState.getPlayer(data.playerId);
        window.gameState.removePlayer(data.playerId);

        if (data.newHostId === window.socketHandler.playerId) {
            window.gameState.isHost = true;
            window.uiManager.setHostControls(true);
        }

        if (player) {
            window.chatHandler.addSystemMessage(`${player.name} left the game`);
        }

        window.uiManager.updateLobbyPlayers(window.gameState.players, data.newHostId);
        window.uiManager.updateGamePlayers(window.gameState.players, window.gameState.currentDrawerId);
    });

    // Settings updated
    window.socketHandler.on('settings-updated', (data) => {
        window.gameState.settings = { ...window.gameState.settings, ...data.settings };
    });

    // Kicked from room
    window.socketHandler.on('kicked', () => {
        alert('You were kicked from the room');
        window.gameState.reset();
        window.uiManager.showPage('landing');
    });

    // Game starting
    window.socketHandler.on('game-starting', (data) => {
        window.chatHandler.addSystemMessage(`Game starting in ${data.countdown}...`);
        window.uiManager.showPage('game');
        initCanvas();
        // Clear canvas for fresh start
        setTimeout(() => {
            if (window.drawingCanvas) {
                window.drawingCanvas.clear(false);
            }
        }, 100);
    });

    // Your turn to draw
    window.socketHandler.on('your-turn', (data) => {
        window.uiManager.showWordSelection(data.words);
        window.audioManager.playSFX('yourTurn');
    });

    // Waiting for drawer to pick word
    window.socketHandler.on('waiting-for-word', (data) => {
        window.gameState.currentDrawerId = data.drawerId;
        window.gameState.resetRound();
        window.uiManager.updateRound(data.round, data.totalRounds);
        window.uiManager.updateWordHint('Waiting for drawer...');
        window.uiManager.setDrawerMode(false);
        window.uiManager.updateGamePlayers(window.gameState.players, data.drawerId);
        window.chatHandler.addSystemMessage(`${data.drawerName} is choosing a word...`);
    });

    // Word selected, round starting
    window.socketHandler.on('word-selected', (data) => {
        window.gameState.currentWord = data.word;
        window.uiManager.updateWordHint(data.word);
        window.uiManager.setDrawerMode(true);
        window.uiManager.hideOverlay('wordSelect');
        window.drawingCanvas?.clear(false);

        if (data.autoSelected) {
            window.chatHandler.addSystemMessage('Word auto-selected!');
        }
    });

    // New round (for guessers)
    window.socketHandler.on('new-round', (data) => {
        window.gameState.currentDrawerId = data.drawerId;
        window.gameState.wordHint = data.hint;
        window.uiManager.updateWordHint(data.hint);
        window.uiManager.setDrawerMode(data.drawerId === window.socketHandler.playerId);
        window.uiManager.updateGamePlayers(window.gameState.players, data.drawerId);
        window.drawingCanvas?.clear(false);
        window.chatHandler.addSystemMessage(`${data.drawerName} is drawing!`);
    });

    // Drawing data received
    window.socketHandler.on('draw-data', (data) => {
        window.drawingCanvas?.drawFromData(data);
    });

    // Canvas cleared
    window.socketHandler.on('canvas-cleared', () => {
        window.drawingCanvas?.clear(false);
    });

    // Stroke undone
    window.socketHandler.on('stroke-undone', (data) => {
        // Replay the drawing from scratch with the updated data
        if (window.drawingCanvas && data.drawing) {
            window.drawingCanvas.clear(false);
            data.drawing.forEach(d => window.drawingCanvas.drawFromData(d));
        }
    });

    // Timer update
    window.socketHandler.on('timer-update', (data) => {
        window.gameState.timeLeft = data.timeLeft;
        window.uiManager.updateTimer(data.timeLeft, window.gameState.settings.drawTime);
    });

    // Hint update
    window.socketHandler.on('hint-update', (data) => {
        if (!window.gameState.isLocalDrawer()) {
            window.gameState.wordHint = data.hint;
            window.uiManager.updateWordHint(data.hint);
        }
    });

    // Chat message
    window.socketHandler.on('chat-message', (data) => {
        window.chatHandler.addMessage(data);
    });

    // Correct guess
    window.socketHandler.on('correct-guess', (data) => {
        window.gameState.markPlayerGuessed(data.playerId);
        window.gameState.updatePlayerScore(data.playerId, data.points);
        window.uiManager.updateGamePlayers(window.gameState.players, window.gameState.currentDrawerId);
        window.chatHandler.addCorrectGuess(data.playerName, data.points);

        // Confetti for the guesser
        if (data.playerId === window.socketHandler.playerId) {
            window.animationManager.confetti(window.innerWidth / 2, window.innerHeight / 2, 30);
        }
    });

    // Close guess
    window.socketHandler.on('close-guess', (data) => {
        window.chatHandler.addSystemMessage(data.message);
    });

    // Emoji reaction
    window.socketHandler.on('emoji-received', (data) => {
        // Show floating emoji
        const x = Math.random() * window.innerWidth * 0.8 + window.innerWidth * 0.1;
        const y = window.innerHeight * 0.5;
        window.animationManager.floatingEmoji(data.emoji, x, y);
        window.audioManager.playSFX('pop');
    });

    // Round end
    window.socketHandler.on('round-end', (data) => {
        window.uiManager.showRoundEnd(data);

        // Update scores
        Object.entries(data.totalScores).forEach(([id, score]) => {
            const player = window.gameState.getPlayer(id);
            if (player) player.score = score;
        });
    });

    // Game over
    window.socketHandler.on('game-over', (data) => {
        window.uiManager.hideOverlay('roundEnd');
        window.uiManager.showGameOver(data.rankings);
        window.audioManager.stopAmbientMusic();
    });

    // Returned to lobby
    window.socketHandler.on('returned-to-lobby', (data) => {
        window.gameState.updateFromRoomState(data);
        window.uiManager.hideOverlay('gameOver');
        window.uiManager.showPage('lobby');
        window.uiManager.updateLobbyPlayers(data.players, data.hostId);
        window.uiManager.setHostControls(data.hostId === window.socketHandler.playerId);

        // Restart ambient music when back to lobby
        window.audioManager.startAmbientMusic();

        if (data.reason) {
            window.chatHandler.addSystemMessage(data.reason);
        }
    });

    // ==================== HELPER FUNCTIONS ====================

    function initCanvas() {
        if (canvasInitialized) {
            // Always clear existing canvas on reinit
            if (window.drawingCanvas) {
                window.drawingCanvas.clear(false);
            }
            return;
        }

        window.drawingCanvas = new DrawingCanvas('drawing-canvas');

        // Clear canvas immediately after creation
        window.drawingCanvas.clear(false);

        // Set up drawing callbacks
        window.drawingCanvas.onDraw = (data) => {
            window.socketHandler.sendDraw(data);
        };

        window.drawingCanvas.onClear = () => {
            window.socketHandler.clearCanvas();
        };

        window.drawingCanvas.onUndo = () => {
            window.socketHandler.undo();
        };

        canvasInitialized = true;
    }
});
