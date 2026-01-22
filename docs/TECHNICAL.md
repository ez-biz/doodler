# Doodler - Technical Documentation

A real-time multiplayer drawing and guessing game with a stunning neon aesthetic.

## Table of Contents
- [Tech Stack](#tech-stack)
- [Dependencies](#dependencies)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [User Journey](#user-journey)
- [Game Flow](#game-flow)
- [Socket Events API](#socket-events-api)
- [Audio System](#audio-system)

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Frontend** | Vanilla JavaScript | Core game logic |
| **Canvas** | HTML5 Canvas API | Drawing functionality |
| **Animations** | Anime.js 4.0 | Smooth UI transitions |
| **Audio** | Howler.js 2.2.3 | Music & sound effects |
| **Real-time** | Socket.io Client | WebSocket communication |
| **Styling** | CSS3 | Neon dark theme |
| **Backend** | Node.js + Express | HTTP server |
| **WebSocket** | Socket.io | Real-time game events |

---

## Feature Comparison (vs Competitors)

| Feature | Skribbl | Gartic | Drawaria | **Doodler** |
|---------|---------|--------|----------|------------|
| Max Players | 20 | 50 | ∞ | 12 (50 future) |
| Drawing Replay | ❌ | ❌ | ❌ | ✅ |
| Emoji Reactions | ❌ | ❌ | ❌ | ✅ |
| Gallery/Save Art | ❌ | ❌ | ✅ | ✅ (future) |
| Scoreboards | ❌ | ❌ | ✅ | ✅ (future) |
| Custom Palettes | ❌ | ❌ | ✅ | ✅ |
| Tablet Pressure | ✅ | ❌ | ✅ | ✅ |
| Music/SFX | ❌ | ❌ | ✅ | ✅ |
| Spectator Mode | ❌ | ❌ | ❌ | ✅ |
| Close Guess Hint | ❌ | ✅ | ❌ | ✅ |
| Themes/Categories | ❌ | ✅ | ❌ | ✅ |

## Dependencies

### Frontend (CDN)
```html
<!-- Anime.js - Animations -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js"></script>

<!-- Howler.js - Audio -->
<script src="https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.3/howler.min.js"></script>

<!-- Socket.io Client -->
<script src="/socket.io/socket.io.js"></script>
```

### Backend (npm)
```json
{
  "dependencies": {
    "express": "^4.18.2",
    "socket.io": "^4.7.2",
    "uuid": "^9.0.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENTS                               │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐    │
│  │ Player 1 │  │ Player 2 │  │ Player N │  │ Spectator│    │
│  │ Browser  │  │ Browser  │  │ Browser  │  │ Browser  │    │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘    │
│       │             │             │             │           │
│       └─────────────┴──────┬──────┴─────────────┘           │
│                            │ WebSocket                       │
└────────────────────────────┼────────────────────────────────┘
                             │
┌────────────────────────────┼────────────────────────────────┐
│                     NODE.JS SERVER                           │
│                            │                                 │
│  ┌─────────────────────────┴─────────────────────────────┐  │
│  │                    Socket.io                           │  │
│  └─────────────────────────┬─────────────────────────────┘  │
│                            │                                 │
│  ┌──────────────┬──────────┴──────────┬───────────────┐     │
│  │ Room Manager │    Game Logic       │  Word Lists   │     │
│  │  rooms.js    │     game.js         │   words.js    │     │
│  └──────────────┴─────────────────────┴───────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
doodler/
├── docs/
│   ├── TECHNICAL.md          # This file
│   └── USER_JOURNEY.md       # User flow diagrams
├── workflows/
│   └── doodler_dev.md        # Development workflow
├── games/doodle/
│   ├── index.html            # Main game UI
│   ├── style.css             # Neon theme styling
│   ├── script.js             # Client entry point
│   ├── js/
│   │   ├── canvas.js         # Drawing canvas logic
│   │   ├── socket-handler.js # Socket.io events
│   │   ├── game-state.js     # State management
│   │   ├── ui.js             # UI updates & modals
│   │   ├── chat.js           # Chat system
│   │   ├── audio.js          # Howler.js audio
│   │   └── animations.js     # Anime.js animations
│   ├── assets/
│   │   ├── sounds/           # Audio files
│   │   └── images/           # Avatars, icons
│   └── server/
│       ├── package.json      # Server dependencies
│       ├── server.js         # Express + Socket.io
│       ├── rooms.js          # Room management
│       ├── game.js           # Game state logic
│       └── words.js          # Word lists
└── README.md
```

---

## User Journey

### 1. Landing Page
```
┌────────────────────────────────────┐
│           🎨 DOODLER               │
│      Draw. Guess. Win!             │
│                                    │
│  ┌─────────────────────────────┐   │
│  │  Enter your nickname...     │   │
│  └─────────────────────────────┘   │
│                                    │
│  [Select Avatar] 😀 🤖 🐱 👻 🌟    │
│                                    │
│  ┌──────────┐  ┌──────────────┐   │
│  │ CREATE   │  │ JOIN ROOM    │   │
│  │ ROOM     │  │              │   │
│  └──────────┘  └──────────────┘   │
│                                    │
│  🔊 Music Controls                 │
└────────────────────────────────────┘
```

### 2. Create Room Flow
1. User clicks "Create Room"
2. Server generates unique 6-char code
3. User enters lobby as host
4. Share room code with friends
5. Configure game settings
6. Start game when ready

### 3. Join Room Flow
1. User clicks "Join Room"
2. Enter 6-character room code
3. Choose to join as player or spectator
4. Enter lobby and wait for game

### 4. Game Loop
```
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│   DRAWER    │───►│  PICK WORD   │───►│   DRAWING   │
│ SELECTED    │    │  (3 options) │    │   PHASE     │
└─────────────┘    └──────────────┘    └──────┬──────┘
                                              │
                                              ▼
┌─────────────┐    ┌──────────────┐    ┌─────────────┐
│  REPLAY     │◄───│  ROUND END   │◄───│  GUESSING   │
│  ANIMATION  │    │  (scores)    │    │   PHASE     │
└──────┬──────┘    └──────────────┘    └─────────────┘
       │
       ▼
  Next Round or Game Over
```

---

## Game Flow

### States
| State | Description |
|-------|-------------|
| `LOBBY` | Waiting for players, host can configure |
| `WORD_SELECT` | Drawer choosing from 3 words |
| `DRAWING` | Active drawing/guessing round |
| `ROUND_END` | Showing scores, replay |
| `GAME_OVER` | Final leaderboard |

### Turn Order
1. Players rotate as drawer
2. Each player draws once per round
3. Configurable number of rounds (2-10)

---

## Socket Events API

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `create-room` | `{name, avatar, settings}` | Create new game room |
| `join-room` | `{code, name, avatar}` | Join room as player |
| `join-spectator` | `{code, name}` | Join as spectator |
| `leave-room` | `{}` | Leave current room |
| `update-settings` | `{settings}` | Host updates settings |
| `start-game` | `{}` | Host starts game |
| `pick-word` | `{word}` | Drawer picks word |
| `draw` | `{type, data}` | Drawing stroke data |
| `undo` | `{}` | Undo last stroke |
| `clear-canvas` | `{}` | Clear entire canvas |
| `guess` | `{message}` | Submit chat/guess |
| `emoji-react` | `{emoji}` | Send emoji reaction |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `room-created` | `{code, players, settings}` | Room created |
| `room-joined` | `{code, players, settings}` | Joined successfully |
| `player-joined` | `{player}` | New player joined |
| `player-left` | `{playerId}` | Player left |
| `settings-updated` | `{settings}` | Settings changed |
| `game-starting` | `{countdown}` | Game about to start |
| `your-turn` | `{words}` | You are drawer |
| `new-round` | `{drawer, wordLength, hint}` | Round started |
| `draw-data` | `{type, data}` | Drawing update |
| `stroke-undone` | `{}` | Undo happened |
| `canvas-cleared` | `{}` | Canvas cleared |
| `chat-message` | `{player, message}` | Chat message |
| `correct-guess` | `{player, points}` | Correct guess |
| `close-guess` | `{player}` | Close but wrong |
| `hint-update` | `{hint}` | New hint revealed |
| `emoji-received` | `{player, emoji}` | Emoji reaction |
| `round-end` | `{word, scores, replay}` | Round ended |
| `game-over` | `{rankings}` | Game finished |

---

## Audio System

### Howler.js Implementation

```javascript
// audio.js - Sound management using Howler.js
class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.sfxVolume = 0.7;
        this.musicVolume = 0.5;
        this.muted = false;
    }

    init() {
        // Background Music
        this.music = new Howl({
            src: ['assets/sounds/bgm-game.mp3'],
            loop: true,
            volume: this.musicVolume
        });

        // Sound Effects
        this.sounds = {
            correctGuess: new Howl({ src: ['assets/sounds/correct.mp3'] }),
            wrongGuess: new Howl({ src: ['assets/sounds/wrong.mp3'] }),
            yourTurn: new Howl({ src: ['assets/sounds/your-turn.mp3'] }),
            timerTick: new Howl({ src: ['assets/sounds/tick.mp3'] }),
            roundEnd: new Howl({ src: ['assets/sounds/round-end.mp3'] }),
            victory: new Howl({ src: ['assets/sounds/victory.mp3'] }),
            playerJoin: new Howl({ src: ['assets/sounds/join.mp3'] }),
            reaction: new Howl({ src: ['assets/sounds/pop.mp3'] })
        };
    }

    playSFX(name) {
        if (!this.muted && this.sounds[name]) {
            this.sounds[name].volume(this.sfxVolume);
            this.sounds[name].play();
        }
    }

    playMusic() {
        if (!this.muted) this.music.play();
    }

    stopMusic() {
        this.music.stop();
    }

    toggleMute() {
        this.muted = !this.muted;
        Howler.mute(this.muted);
    }
}
```

### Audio Files Required

| File | Format | Purpose |
|------|--------|---------|
| `bgm-lobby.mp3` | MP3 | Ambient lobby music |
| `bgm-game.mp3` | MP3 | Game background music |
| `correct.mp3` | MP3 | Correct guess chime |
| `wrong.mp3` | MP3 | Wrong guess buzz |
| `your-turn.mp3` | MP3 | Drawer notification |
| `tick.mp3` | MP3 | Timer tick (last 10s) |
| `round-end.mp3` | MP3 | Round complete fanfare |
| `victory.mp3` | MP3 | Winner celebration |
| `join.mp3` | MP3 | Player join sound |
| `pop.mp3` | MP3 | Emoji reaction pop |

---

## Scoring Formula

```javascript
function calculatePoints(guessOrder, timeRemaining, totalTime) {
    const basePoints = [500, 400, 300, 200, 200, 200];
    const base = basePoints[Math.min(guessOrder, 5)];
    const timeBonus = Math.floor((timeRemaining / totalTime) * 100);
    return base + timeBonus;
}

function calculateDrawerPoints(correctGuesses) {
    return correctGuesses * 50;
}
```

---

## Room Settings Schema

```javascript
const defaultSettings = {
    maxPlayers: 8,          // 2-12
    rounds: 3,              // 2-10
    drawTime: 80,           // 30-180 seconds
    wordChoices: 3,         // 1-5 words to choose from
    hints: true,            // Enable/disable hints
    customWords: [],        // Additional word list
    wordMode: 'mixed'       // 'easy', 'medium', 'hard', 'mixed'
};
```
