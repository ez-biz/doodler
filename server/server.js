const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const rooms = require('./rooms');
const game = require('./game');
const { getRandomWords } = require('./words');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '..', 'public')));

// Serve src files
app.use('/js', express.static(path.join(__dirname, '..', 'src')));

// Store timers for each room
const roomTimers = new Map();

// Clean up old rooms periodically
setInterval(() => rooms.cleanupOldRooms(), 300000); // Every 5 minutes

/**
 * Socket.io connection handler
 */
io.on('connection', (socket) => {
    console.log(`Player connected: ${socket.id}`);

    let currentRoom = null;
    let playerInfo = null;

    // ==================== ROOM EVENTS ====================

    /**
     * Create a new room
     */
    socket.on('create-room', ({ name, avatar, settings }) => {
        playerInfo = {
            id: socket.id,
            name: name || 'Player',
            avatar: avatar || '😀'
        };

        const room = rooms.createRoom(playerInfo, settings);
        currentRoom = room.code;

        socket.join(room.code);
        socket.emit('room-created', rooms.getRoomState(room));

        console.log(`Room created: ${room.code} by ${name}`);
    });

    /**
     * Join an existing room
     */
    socket.on('join-room', ({ code, name, avatar }) => {
        playerInfo = {
            id: socket.id,
            name: name || 'Player',
            avatar: avatar || '😀'
        };

        const result = rooms.joinRoom(code, playerInfo);

        if (!result.success) {
            socket.emit('error', { message: result.error, canSpectate: result.canSpectate });
            return;
        }

        currentRoom = code;
        socket.join(code);

        socket.emit('room-joined', rooms.getRoomState(result.room));
        socket.to(code).emit('player-joined', {
            player: { id: socket.id, name: playerInfo.name, avatar: playerInfo.avatar }
        });

        console.log(`${name} joined room ${code}`);
    });

    /**
     * Join as spectator
     */
    socket.on('join-spectator', ({ code, name }) => {
        const spectator = {
            id: socket.id,
            name: name || 'Spectator'
        };

        const result = rooms.joinAsSpectator(code, spectator);

        if (!result.success) {
            socket.emit('error', { message: result.error });
            return;
        }

        currentRoom = code;
        socket.join(code);

        const room = rooms.getRoom(code);
        socket.emit('spectator-joined', {
            ...rooms.getRoomState(room),
            isSpectator: true,
            currentDrawing: room.currentDrawing
        });

        socket.to(code).emit('spectator-joined-notification', { name });
    });

    /**
     * Leave room
     */
    socket.on('leave-room', () => {
        if (currentRoom) {
            handleLeave();
        }
    });

    /**
     * Update room settings (host only)
     */
    socket.on('update-settings', ({ settings }) => {
        if (!currentRoom) return;

        const result = rooms.updateSettings(currentRoom, socket.id, settings);

        if (result.success) {
            io.to(currentRoom).emit('settings-updated', { settings: result.room.settings });
        } else {
            socket.emit('error', { message: result.error });
        }
    });

    /**
     * Kick player (host only)
     */
    socket.on('kick-player', ({ playerId }) => {
        if (!currentRoom) return;

        const result = rooms.kickPlayer(currentRoom, socket.id, playerId);

        if (result.success) {
            io.to(playerId).emit('kicked');
            io.sockets.sockets.get(playerId)?.leave(currentRoom);
            io.to(currentRoom).emit('player-left', { playerId });
        }
    });

    // ==================== GAME EVENTS ====================

    /**
     * Start the game (host only)
     */
    socket.on('start-game', () => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        if (!room || room.hostId !== socket.id) {
            socket.emit('error', { message: 'Only host can start game' });
            return;
        }

        const result = game.startGame(room);
        if (!result.success) {
            socket.emit('error', { message: result.error });
            return;
        }

        io.to(currentRoom).emit('game-starting', { countdown: 3 });

        setTimeout(() => {
            startNewTurn(room);
        }, 3000);
    });

    /**
     * Drawer picks a word
     */
    socket.on('pick-word', ({ word }) => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        const drawer = rooms.getCurrentDrawer(room);

        if (!drawer || drawer.id !== socket.id) {
            socket.emit('error', { message: 'Not your turn to pick' });
            return;
        }

        const result = game.selectWord(room, word);

        // Tell drawer the word
        socket.emit('word-selected', { word });

        // Tell others the hint
        socket.to(currentRoom).emit('new-round', {
            drawerId: drawer.id,
            drawerName: drawer.name,
            wordLength: result.wordLength,
            hint: result.hint
        });

        // Start round timer
        startRoundTimer(room);
    });

    /**
     * Drawing data
     */
    socket.on('draw', (data) => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        const drawer = rooms.getCurrentDrawer(room);

        if (!drawer || drawer.id !== socket.id || room.state !== game.GameState.DRAWING) {
            return;
        }

        game.addDrawingData(room, data);
        socket.to(currentRoom).emit('draw-data', data);
    });

    /**
     * Clear canvas
     */
    socket.on('clear-canvas', () => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        const drawer = rooms.getCurrentDrawer(room);

        if (!drawer || drawer.id !== socket.id) return;

        game.clearDrawing(room);
        io.to(currentRoom).emit('canvas-cleared');
    });

    /**
     * Undo stroke
     */
    socket.on('undo', () => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        const drawer = rooms.getCurrentDrawer(room);

        if (!drawer || drawer.id !== socket.id) return;

        game.undoStroke(room);
        io.to(currentRoom).emit('stroke-undone', { drawing: room.currentDrawing });
    });

    /**
     * Guess/Chat message
     */
    socket.on('guess', ({ message }) => {
        if (!currentRoom || !message?.trim()) return;

        const room = rooms.getRoom(currentRoom);
        if (!room || room.state !== game.GameState.DRAWING) {
            // Just chat in lobby/other states
            socket.to(currentRoom).emit('chat-message', {
                playerId: socket.id,
                playerName: playerInfo?.name,
                message
            });
            return;
        }

        const result = game.processGuess(room, socket.id, message);

        if (result.correct) {
            io.to(currentRoom).emit('correct-guess', {
                playerId: result.playerId,
                playerName: playerInfo?.name,
                points: result.points,
                guessOrder: result.guessOrder
            });

            if (result.allGuessed) {
                endCurrentRound(room);
            }
        } else if (result.close) {
            socket.emit('close-guess', { message: 'So close!' });
            socket.to(currentRoom).emit('chat-message', {
                playerId: socket.id,
                playerName: playerInfo?.name,
                message,
                isClose: true
            });
        } else {
            socket.to(currentRoom).emit('chat-message', {
                playerId: socket.id,
                playerName: playerInfo?.name,
                message
            });
        }
    });

    /**
     * Emoji reaction
     */
    socket.on('emoji-react', ({ emoji }) => {
        if (!currentRoom) return;

        socket.to(currentRoom).emit('emoji-received', {
            playerId: socket.id,
            playerName: playerInfo?.name,
            emoji
        });
    });

    /**
     * Play again (after game over)
     */
    socket.on('play-again', () => {
        if (!currentRoom) return;

        const room = rooms.getRoom(currentRoom);
        if (!room || room.hostId !== socket.id) return;

        game.resetToLobby(room);
        io.to(currentRoom).emit('returned-to-lobby', rooms.getRoomState(room));
    });

    // ==================== DISCONNECT ====================

    socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`);
        handleLeave();
    });

    // ==================== HELPER FUNCTIONS ====================

    function handleLeave() {
        if (!currentRoom) return;

        const room = rooms.leaveRoom(currentRoom, socket.id);

        if (room) {
            socket.to(currentRoom).emit('player-left', {
                playerId: socket.id,
                newHostId: room.hostId
            });

            // If drawer left, end round
            const drawer = rooms.getCurrentDrawer(room);
            if (room.state === game.GameState.DRAWING && (!drawer || drawer.id !== socket.id)) {
                // Check if current drawer is gone
                if (!room.players.find(p => p.id === socket.id) && room.players.length > 1) {
                    endCurrentRound(room);
                }
            }

            // If not enough players, end game
            if (room.players.length < 2 && room.state !== game.GameState.LOBBY) {
                game.resetToLobby(room);
                io.to(currentRoom).emit('returned-to-lobby', {
                    ...rooms.getRoomState(room),
                    reason: 'Not enough players'
                });
            }
        }

        socket.leave(currentRoom);
        currentRoom = null;
    }

    function startNewTurn(room) {
        const drawer = rooms.getCurrentDrawer(room);
        if (!drawer) return;

        const words = game.getWordChoices(room);

        // Tell drawer to pick
        io.to(drawer.id).emit('your-turn', { words });

        // Tell others who is drawing
        io.to(room.code).emit('waiting-for-word', {
            drawerId: drawer.id,
            drawerName: drawer.name,
            round: room.currentRound,
            totalRounds: room.settings.rounds
        });

        // Word selection timeout
        const timer = setTimeout(() => {
            if (room.state === game.GameState.WORD_SELECT) {
                const randomWord = words[Math.floor(Math.random() * words.length)];
                game.selectWord(room, randomWord);

                io.to(drawer.id).emit('word-selected', { word: randomWord, autoSelected: true });
                io.to(room.code).emit('new-round', {
                    drawerId: drawer.id,
                    drawerName: drawer.name,
                    wordLength: randomWord.length,
                    hint: game.updateHint(room) || '_'.repeat(randomWord.length).split('').join(' ')
                });

                startRoundTimer(room);
            }
        }, 15000); // 15 seconds to pick

        roomTimers.set(room.code + '-wordSelect', timer);
    }

    function startRoundTimer(room) {
        // Clear any existing timer
        clearRoomTimer(room.code);

        const drawTime = room.settings.drawTime * 1000;
        const hintInterval = drawTime / 4; // Reveal hints every 25%

        // Hint timers
        let hintCount = 0;
        const hintTimer = setInterval(() => {
            if (room.state !== game.GameState.DRAWING) {
                clearInterval(hintTimer);
                return;
            }

            hintCount++;
            if (hintCount <= 3 && room.settings.hints) {
                const hint = game.updateHint(room);
                if (hint) {
                    io.to(room.code).emit('hint-update', { hint });
                }
            }
        }, hintInterval);

        // Time updates every second
        let timeLeft = room.settings.drawTime;
        const tickTimer = setInterval(() => {
            if (room.state !== game.GameState.DRAWING) {
                clearInterval(tickTimer);
                return;
            }

            timeLeft--;
            io.to(room.code).emit('timer-update', { timeLeft });

            if (timeLeft <= 0) {
                clearInterval(tickTimer);
            }
        }, 1000);

        // Round end timer
        const endTimer = setTimeout(() => {
            if (room.state === game.GameState.DRAWING) {
                endCurrentRound(room);
            }
        }, drawTime);

        roomTimers.set(room.code, { hintTimer, tickTimer, endTimer });
    }

    function clearRoomTimer(roomCode) {
        const timers = roomTimers.get(roomCode);
        if (timers) {
            clearInterval(timers.hintTimer);
            clearInterval(timers.tickTimer);
            clearTimeout(timers.endTimer);
            roomTimers.delete(roomCode);
        }

        const wordSelectTimer = roomTimers.get(roomCode + '-wordSelect');
        if (wordSelectTimer) {
            clearTimeout(wordSelectTimer);
            roomTimers.delete(roomCode + '-wordSelect');
        }
    }

    function endCurrentRound(room) {
        clearRoomTimer(room.code);

        const result = game.endRound(room);

        io.to(room.code).emit('round-end', {
            word: result.word,
            scores: result.scores,
            totalScores: result.totalScores,
            drawing: result.drawing,
            drawerPoints: result.drawerPoints
        });

        // Wait 5 seconds then next turn
        setTimeout(() => {
            const nextResult = game.nextTurn(room);

            if (nextResult.gameOver) {
                io.to(room.code).emit('game-over', {
                    rankings: nextResult.rankings
                });
            } else {
                startNewTurn(room);
            }
        }, 5000);
    }
});

// Get local network IP
const os = require('os');
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// Start server
server.listen(PORT, '0.0.0.0', () => {
    const localIP = getLocalIP();
    console.log(`🎨 Doodler server running on:`);
    console.log(`   Local:   http://localhost:${PORT}`);
    console.log(`   Network: http://${localIP}:${PORT}`);
});
