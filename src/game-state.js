/**
 * Game State Manager
 */
class GameState {
    constructor() {
        this.reset();
    }

    reset() {
        this.roomCode = null;
        this.players = [];
        this.spectators = [];
        this.settings = {
            maxPlayers: 8,
            rounds: 3,
            drawTime: 80,
            wordChoices: 3,
            hints: true,
            wordMode: 'mixed'
        };
        this.state = 'landing'; // landing, lobby, game
        this.gameState = 'waiting'; // waiting, wordSelect, drawing, roundEnd, gameOver
        this.currentRound = 0;
        this.totalRounds = 0;
        this.currentDrawerId = null;
        this.currentWord = null;
        this.wordHint = '';
        this.timeLeft = 0;
        this.isDrawing = false;
        this.hasGuessed = false;
        this.isHost = false;
        this.isSpectator = false;
    }

    /**
     * Get player by ID
     */
    getPlayer(id) {
        return this.players.find(p => p.id === id);
    }

    /**
     * Get current drawer
     */
    getCurrentDrawer() {
        return this.players.find(p => p.id === this.currentDrawerId);
    }

    /**
     * Check if local player is drawer
     */
    isLocalDrawer() {
        return window.socketHandler.playerId === this.currentDrawerId;
    }

    /**
     * Update from room state
     */
    updateFromRoomState(data) {
        this.roomCode = data.code;
        this.players = data.players || [];
        this.spectators = data.spectators || [];
        this.settings = { ...this.settings, ...data.settings };
        this.currentRound = data.currentRound || 0;
        this.totalRounds = data.totalRounds || 0;
        this.isHost = data.hostId === window.socketHandler.playerId;
    }

    /**
     * Add player
     */
    addPlayer(player) {
        if (!this.players.find(p => p.id === player.id)) {
            this.players.push({
                ...player,
                score: 0,
                hasGuessed: false
            });
        }
    }

    /**
     * Remove player
     */
    removePlayer(playerId) {
        this.players = this.players.filter(p => p.id !== playerId);
    }

    /**
     * Update player score
     */
    updatePlayerScore(playerId, points) {
        const player = this.getPlayer(playerId);
        if (player) {
            player.score = (player.score || 0) + points;
        }
    }

    /**
     * Mark player as guessed
     */
    markPlayerGuessed(playerId) {
        const player = this.getPlayer(playerId);
        if (player) {
            player.hasGuessed = true;
        }
        if (playerId === window.socketHandler.playerId) {
            this.hasGuessed = true;
        }
    }

    /**
     * Reset round state
     */
    resetRound() {
        this.players.forEach(p => p.hasGuessed = false);
        this.hasGuessed = false;
        this.currentWord = null;
        this.wordHint = '';
    }

    /**
     * Get sorted players by score
     */
    getSortedPlayers() {
        return [...this.players].sort((a, b) => (b.score || 0) - (a.score || 0));
    }
}

// Global game state instance
window.gameState = new GameState();
