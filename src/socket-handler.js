/**
 * Socket Handler - Manages WebSocket communication
 */
class SocketHandler {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.roomCode = null;
        this.playerId = null;
        this.isHost = false;
        this.isSpectator = false;

        // Event callbacks
        this.callbacks = {};
    }

    /**
     * Connect to server
     */
    connect() {
        this.socket = io();

        this.socket.on('connect', () => {
            this.isConnected = true;
            this.playerId = this.socket.id;
            console.log('Connected to server:', this.playerId);
            this.emit('connected');
        });

        this.socket.on('disconnect', () => {
            this.isConnected = false;
            console.log('Disconnected from server');
            this.emit('disconnected');
        });

        this.socket.on('error', (data) => {
            console.error('Server error:', data.message);
            this.emit('error', data);
        });

        // Room events
        this.socket.on('room-created', (data) => {
            this.roomCode = data.code;
            this.isHost = true;
            this.emit('room-created', data);
        });

        this.socket.on('room-joined', (data) => {
            this.roomCode = data.code;
            this.isHost = data.hostId === this.playerId;
            this.emit('room-joined', data);
        });

        this.socket.on('spectator-joined', (data) => {
            this.roomCode = data.code;
            this.isSpectator = true;
            this.emit('spectator-joined', data);
        });

        this.socket.on('player-joined', (data) => {
            this.emit('player-joined', data);
        });

        this.socket.on('player-left', (data) => {
            if (data.newHostId === this.playerId) {
                this.isHost = true;
            }
            this.emit('player-left', data);
        });

        this.socket.on('settings-updated', (data) => {
            this.emit('settings-updated', data);
        });

        this.socket.on('kicked', () => {
            this.roomCode = null;
            this.emit('kicked');
        });

        // Game events
        this.socket.on('game-starting', (data) => {
            this.emit('game-starting', data);
        });

        this.socket.on('your-turn', (data) => {
            this.emit('your-turn', data);
        });

        this.socket.on('waiting-for-word', (data) => {
            this.emit('waiting-for-word', data);
        });

        this.socket.on('word-selected', (data) => {
            this.emit('word-selected', data);
        });

        this.socket.on('new-round', (data) => {
            this.emit('new-round', data);
        });

        this.socket.on('draw-data', (data) => {
            this.emit('draw-data', data);
        });

        this.socket.on('canvas-cleared', () => {
            this.emit('canvas-cleared');
        });

        this.socket.on('stroke-undone', (data) => {
            this.emit('stroke-undone', data);
        });

        this.socket.on('timer-update', (data) => {
            this.emit('timer-update', data);
        });

        this.socket.on('hint-update', (data) => {
            this.emit('hint-update', data);
        });

        this.socket.on('chat-message', (data) => {
            this.emit('chat-message', data);
        });

        this.socket.on('correct-guess', (data) => {
            this.emit('correct-guess', data);
        });

        this.socket.on('close-guess', (data) => {
            this.emit('close-guess', data);
        });

        this.socket.on('emoji-received', (data) => {
            this.emit('emoji-received', data);
        });

        this.socket.on('round-end', (data) => {
            this.emit('round-end', data);
        });

        this.socket.on('game-over', (data) => {
            this.emit('game-over', data);
        });

        this.socket.on('returned-to-lobby', (data) => {
            this.emit('returned-to-lobby', data);
        });
    }

    /**
     * Register event callback
     */
    on(event, callback) {
        if (!this.callbacks[event]) {
            this.callbacks[event] = [];
        }
        this.callbacks[event].push(callback);
    }

    /**
     * Emit event to callbacks
     */
    emit(event, data) {
        if (this.callbacks[event]) {
            this.callbacks[event].forEach(cb => cb(data));
        }
    }

    /**
     * Create a room
     */
    createRoom(name, avatar, settings = {}) {
        this.socket.emit('create-room', { name, avatar, settings });
    }

    /**
     * Join a room
     */
    joinRoom(code, name, avatar) {
        this.socket.emit('join-room', { code, name, avatar });
    }

    /**
     * Join as spectator
     */
    joinAsSpectator(code, name) {
        this.socket.emit('join-spectator', { code, name });
    }

    /**
     * Leave current room
     */
    leaveRoom() {
        this.socket.emit('leave-room');
        this.roomCode = null;
        this.isHost = false;
        this.isSpectator = false;
    }

    /**
     * Update room settings
     */
    updateSettings(settings) {
        this.socket.emit('update-settings', { settings });
    }

    /**
     * Kick a player
     */
    kickPlayer(playerId) {
        this.socket.emit('kick-player', { playerId });
    }

    /**
     * Start the game
     */
    startGame() {
        this.socket.emit('start-game');
    }

    /**
     * Pick a word
     */
    pickWord(word) {
        this.socket.emit('pick-word', { word });
    }

    /**
     * Send drawing data
     */
    sendDraw(data) {
        this.socket.emit('draw', data);
    }

    /**
     * Clear canvas
     */
    clearCanvas() {
        this.socket.emit('clear-canvas');
    }

    /**
     * Undo stroke
     */
    undo() {
        this.socket.emit('undo');
    }

    /**
     * Send guess/chat
     */
    sendGuess(message) {
        this.socket.emit('guess', { message });
    }

    /**
     * Send emoji reaction
     */
    sendEmoji(emoji) {
        this.socket.emit('emoji-react', { emoji });
    }

    /**
     * Play again
     */
    playAgain() {
        this.socket.emit('play-again');
    }
}

// Global socket handler instance
window.socketHandler = new SocketHandler();
