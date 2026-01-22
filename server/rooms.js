const { v4: uuidv4 } = require('uuid');

// Store all active rooms
const rooms = new Map();

/**
 * Generate a unique 6-character room code
 */
function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Removed confusing chars (I, O, 0, 1)
    let code = '';
    for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    // Ensure unique
    if (rooms.has(code)) {
        return generateRoomCode();
    }
    return code;
}

/**
 * Default room settings
 */
const defaultSettings = {
    maxPlayers: 8,
    rounds: 3,
    drawTime: 80,
    wordChoices: 3,
    hints: true,
    customWords: [],
    wordMode: 'mixed' // 'easy', 'medium', 'hard', 'mixed'
};

/**
 * Create a new room
 */
function createRoom(hostPlayer, settings = {}) {
    const roomCode = generateRoomCode();
    const room = {
        code: roomCode,
        hostId: hostPlayer.id,
        players: [hostPlayer],
        spectators: [],
        settings: { ...defaultSettings, ...settings },
        state: 'lobby', // 'lobby', 'wordSelect', 'drawing', 'roundEnd', 'gameOver'
        currentRound: 0,
        currentDrawerIndex: 0,
        currentWord: null,
        currentDrawing: [], // Store drawing data for replay
        guessedPlayers: new Set(),
        scores: {},
        roundScores: {},
        hintLevel: 0,
        roundStartTime: null,
        createdAt: Date.now()
    };

    rooms.set(roomCode, room);
    return room;
}

/**
 * Get a room by code
 */
function getRoom(code) {
    return rooms.get(code?.toUpperCase());
}

/**
 * Join a room as player
 */
function joinRoom(code, player) {
    const room = getRoom(code);
    if (!room) {
        return { success: false, error: 'Room not found' };
    }

    if (room.state !== 'lobby') {
        return { success: false, error: 'Game already in progress', canSpectate: true };
    }

    if (room.players.length >= room.settings.maxPlayers) {
        return { success: false, error: 'Room is full' };
    }

    // Check if player already in room
    if (room.players.find(p => p.id === player.id)) {
        return { success: true, room, alreadyJoined: true };
    }

    room.players.push(player);
    room.scores[player.id] = 0;

    return { success: true, room };
}

/**
 * Join a room as spectator
 */
function joinAsSpectator(code, spectator) {
    const room = getRoom(code);
    if (!room) {
        return { success: false, error: 'Room not found' };
    }

    room.spectators.push(spectator);
    return { success: true, room };
}

/**
 * Leave a room
 */
function leaveRoom(code, playerId) {
    const room = getRoom(code);
    if (!room) return null;

    // Remove from players
    const playerIndex = room.players.findIndex(p => p.id === playerId);
    if (playerIndex !== -1) {
        room.players.splice(playerIndex, 1);
        delete room.scores[playerId];

        // If host left, assign new host
        if (room.hostId === playerId && room.players.length > 0) {
            room.hostId = room.players[0].id;
        }

        // If current drawer left during game
        if (room.state === 'drawing' && room.currentDrawerIndex >= room.players.length) {
            room.currentDrawerIndex = 0;
        }
    }

    // Remove from spectators
    const spectatorIndex = room.spectators.findIndex(s => s.id === playerId);
    if (spectatorIndex !== -1) {
        room.spectators.splice(spectatorIndex, 1);
    }

    // Delete room if empty
    if (room.players.length === 0) {
        rooms.delete(code);
        return null;
    }

    return room;
}

/**
 * Update room settings (host only)
 */
function updateSettings(code, hostId, newSettings) {
    const room = getRoom(code);
    if (!room) return { success: false, error: 'Room not found' };
    if (room.hostId !== hostId) return { success: false, error: 'Only host can update settings' };
    if (room.state !== 'lobby') return { success: false, error: 'Cannot change settings during game' };

    room.settings = { ...room.settings, ...newSettings };
    return { success: true, room };
}

/**
 * Kick a player (host only)
 */
function kickPlayer(code, hostId, playerId) {
    const room = getRoom(code);
    if (!room) return { success: false, error: 'Room not found' };
    if (room.hostId !== hostId) return { success: false, error: 'Only host can kick players' };
    if (hostId === playerId) return { success: false, error: 'Cannot kick yourself' };

    const result = leaveRoom(code, playerId);
    return { success: true, room: result };
}

/**
 * Get current drawer
 */
function getCurrentDrawer(room) {
    if (!room || room.players.length === 0) return null;
    return room.players[room.currentDrawerIndex];
}

/**
 * Get room state for client
 */
function getRoomState(room) {
    if (!room) return null;

    return {
        code: room.code,
        hostId: room.hostId,
        players: room.players.map(p => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            score: room.scores[p.id] || 0,
            isDrawing: room.players[room.currentDrawerIndex]?.id === p.id,
            hasGuessed: room.guessedPlayers.has(p.id)
        })),
        spectators: room.spectators.map(s => ({ id: s.id, name: s.name })),
        settings: room.settings,
        state: room.state,
        currentRound: room.currentRound,
        totalRounds: room.settings.rounds * room.players.length
    };
}

/**
 * Clean up old rooms (run periodically)
 */
function cleanupOldRooms(maxAgeMs = 3600000) { // 1 hour default
    const now = Date.now();
    for (const [code, room] of rooms) {
        if (now - room.createdAt > maxAgeMs && room.state === 'lobby') {
            rooms.delete(code);
        }
    }
}

module.exports = {
    createRoom,
    getRoom,
    joinRoom,
    joinAsSpectator,
    leaveRoom,
    updateSettings,
    kickPlayer,
    getCurrentDrawer,
    getRoomState,
    cleanupOldRooms,
    defaultSettings
};
