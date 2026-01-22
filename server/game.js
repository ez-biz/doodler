const { getRandomWords, getWordsFromCategory, isCloseGuess, generateHint } = require('./words');
const rooms = require('./rooms');

/**
 * Game state constants
 */
const GameState = {
    LOBBY: 'lobby',
    WORD_SELECT: 'wordSelect',
    DRAWING: 'drawing',
    ROUND_END: 'roundEnd',
    GAME_OVER: 'gameOver'
};

/**
 * Calculate points for a correct guess
 */
function calculatePoints(guessOrder, timeRemaining, totalTime) {
    const basePoints = [500, 400, 300, 200, 200, 200, 200, 200, 200, 200, 200, 200];
    const base = basePoints[Math.min(guessOrder, basePoints.length - 1)];
    const timeBonus = Math.floor((timeRemaining / totalTime) * 100);
    return base + timeBonus;
}

/**
 * Calculate drawer points
 */
function calculateDrawerPoints(correctGuesses) {
    return correctGuesses * 50;
}

/**
 * Start a new game
 */
function startGame(room) {
    if (!room || room.players.length < 2) {
        return { success: false, error: 'Need at least 2 players' };
    }

    // Initialize game state
    room.state = GameState.WORD_SELECT;
    room.currentRound = 1;
    room.currentDrawerIndex = 0;
    room.scores = {};
    room.players.forEach(p => room.scores[p.id] = 0);

    return { success: true, room };
}

/**
 * Get word choices for the current drawer
 */
function getWordChoices(room) {
    const { wordChoices, wordMode, customWords } = room.settings;
    return getRandomWords(wordChoices, wordMode, customWords);
}

/**
 * Drawer selects a word
 */
function selectWord(room, word) {
    room.currentWord = word;
    room.state = GameState.DRAWING;
    room.currentDrawing = [];
    room.guessedPlayers = new Set();
    room.roundScores = {};
    room.hintLevel = 0;
    room.roundStartTime = Date.now();

    return {
        success: true,
        wordLength: word.length,
        hint: generateHint(word, 0)
    };
}

/**
 * Process a guess
 */
function processGuess(room, playerId, guess) {
    const drawer = rooms.getCurrentDrawer(room);

    // Drawer can't guess
    if (drawer && drawer.id === playerId) {
        return { isChat: true };
    }

    // Already guessed
    if (room.guessedPlayers.has(playerId)) {
        return { isChat: true };
    }

    const normalizedGuess = guess.toLowerCase().trim();
    const normalizedWord = room.currentWord.toLowerCase().trim();

    // Correct guess!
    if (normalizedGuess === normalizedWord) {
        room.guessedPlayers.add(playerId);

        const guessOrder = room.guessedPlayers.size - 1;
        const timeElapsed = (Date.now() - room.roundStartTime) / 1000;
        const timeRemaining = room.settings.drawTime - timeElapsed;

        const points = calculatePoints(guessOrder, timeRemaining, room.settings.drawTime);
        room.scores[playerId] = (room.scores[playerId] || 0) + points;
        room.roundScores[playerId] = points;

        return {
            correct: true,
            playerId,
            points,
            guessOrder: room.guessedPlayers.size,
            allGuessed: room.guessedPlayers.size >= room.players.length - 1
        };
    }

    // Close guess?
    if (isCloseGuess(guess, room.currentWord)) {
        return { close: true, playerId };
    }

    // Regular chat message
    return { isChat: true, message: guess };
}

/**
 * Update hint level (called by timer)
 */
function updateHint(room) {
    if (!room.settings.hints || !room.currentWord) return null;

    room.hintLevel++;
    const revealPercent = Math.min(room.hintLevel * 0.2, 0.6); // Max 60% revealed
    const hint = generateHint(room.currentWord, revealPercent);

    return hint;
}

/**
 * End the current round
 */
function endRound(room) {
    const drawer = rooms.getCurrentDrawer(room);
    const drawerPoints = calculateDrawerPoints(room.guessedPlayers.size);

    if (drawer) {
        room.scores[drawer.id] = (room.scores[drawer.id] || 0) + drawerPoints;
        room.roundScores[drawer.id] = drawerPoints;
    }

    room.state = GameState.ROUND_END;

    const result = {
        word: room.currentWord,
        scores: { ...room.roundScores },
        totalScores: { ...room.scores },
        drawing: room.currentDrawing,
        drawerPoints
    };

    return result;
}

/**
 * Move to next turn/round
 */
function nextTurn(room) {
    room.currentDrawerIndex++;

    // All players have drawn this round
    if (room.currentDrawerIndex >= room.players.length) {
        room.currentRound++;
        room.currentDrawerIndex = 0;

        // Game over?
        if (room.currentRound > room.settings.rounds) {
            room.state = GameState.GAME_OVER;
            return { gameOver: true, rankings: getRankings(room) };
        }
    }

    room.state = GameState.WORD_SELECT;
    room.currentWord = null;
    room.guessedPlayers = new Set();
    room.currentDrawing = [];
    room.hintLevel = 0;

    return { newDrawer: rooms.getCurrentDrawer(room) };
}

/**
 * Get final rankings
 */
function getRankings(room) {
    const rankings = room.players
        .map(p => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            score: room.scores[p.id] || 0
        }))
        .sort((a, b) => b.score - a.score)
        .map((player, index) => ({
            ...player,
            rank: index + 1
        }));

    return rankings;
}

/**
 * Add drawing data
 */
function addDrawingData(room, data) {
    if (room.currentDrawing) {
        room.currentDrawing.push({
            ...data,
            timestamp: Date.now() - room.roundStartTime
        });
    }
}

/**
 * Clear drawing
 */
function clearDrawing(room) {
    room.currentDrawing = [{
        type: 'clear',
        timestamp: Date.now() - room.roundStartTime
    }];
}

/**
 * Undo last stroke
 */
function undoStroke(room) {
    if (room.currentDrawing && room.currentDrawing.length > 0) {
        // Find last complete stroke and remove it
        for (let i = room.currentDrawing.length - 1; i >= 0; i--) {
            if (room.currentDrawing[i].type === 'stroke-end' || room.currentDrawing[i].type === 'fill') {
                // Remove this stroke and all preceding stroke-move events until stroke-start
                const startIndex = room.currentDrawing.findLastIndex((d, idx) =>
                    idx < i && (d.type === 'stroke-start' || d.type === 'stroke-end' || d.type === 'fill')
                );
                room.currentDrawing.splice(startIndex + 1, i - startIndex);
                break;
            }
        }
    }
}

/**
 * Reset game to lobby
 */
function resetToLobby(room) {
    room.state = GameState.LOBBY;
    room.currentRound = 0;
    room.currentDrawerIndex = 0;
    room.currentWord = null;
    room.currentDrawing = [];
    room.guessedPlayers = new Set();
    room.roundScores = {};
    room.hintLevel = 0;
    room.roundStartTime = null;

    // Reset scores
    room.players.forEach(p => room.scores[p.id] = 0);
}

module.exports = {
    GameState,
    startGame,
    getWordChoices,
    selectWord,
    processGuess,
    updateHint,
    endRound,
    nextTurn,
    getRankings,
    addDrawingData,
    clearDrawing,
    undoStroke,
    resetToLobby
};
