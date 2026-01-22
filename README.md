# 🎨 Doodler

A real-time multiplayer drawing and guessing game - an enhanced skribbl.io clone.

![Status](https://img.shields.io/badge/Status-Working-green)
![Tech](https://img.shields.io/badge/Tech-Vanilla%20JS%20%2B%20Socket.io-blue)

## ✨ Features

- 🎮 **Multiplayer** - 2-12 players per room
- 🎨 **Drawing Canvas** - Brush, eraser, fill bucket, undo/redo
- 💬 **Real-time Chat** - Guess words, see close guess hints
- 🎬 **Drawing Replay** - Watch drawings animate after each round
- 😀 **Emoji Reactions** - React to drawings with 👏 😂 🔥 ❤️ 😮
- 👀 **Spectator Mode** - Join mid-game as viewer
- 🎵 **Sound Effects** - Audio feedback with Howler.js
- ✨ **Smooth Animations** - Anime.js powered transitions
- 📱 **Mobile Friendly** - Touch-optimized UI

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Vanilla JS + Canvas API + Tailwind CSS |
| Animations | Anime.js |
| Audio | Howler.js |
| Backend | Node.js + Express |
| Real-time | Socket.io |

## 🚀 Quick Start

```bash
# Install dependencies
cd server && npm install

# Start the server
npm run dev
```

Open `http://localhost:3000` in your browser.

## � Project Structure

```
doodler/
├── public/           # Frontend files
│   ├── index.html    # Main game UI
│   ├── style.css     # Styling
│   └── script.js     # Main entry point
├── src/              # JavaScript modules
│   ├── audio.js      # Sound manager
│   ├── animations.js # Anime.js effects
│   ├── canvas.js     # Drawing canvas
│   ├── chat.js       # Chat system
│   ├── game-state.js # State management
│   ├── socket-handler.js # Socket.io client
│   └── ui.js         # UI manager
├── server/           # Backend
│   ├── server.js     # Express + Socket.io
│   ├── rooms.js      # Room management
│   ├── game.js       # Game logic
│   └── words.js      # Word lists
└── docs/             # Documentation
```

## 🎮 How to Play

1. **Create or Join** - Enter nickname, choose avatar, create or join a room
2. **Share Code** - Give the 6-character room code to friends
3. **Draw** - When it's your turn, pick a word and draw it
4. **Guess** - Type guesses in chat to earn points
5. **Win** - Player with most points at the end wins!

## 🗺️ Roadmap

- [x] Core multiplayer game
- [x] Drawing canvas with tools
- [x] Ambient background music
- [x] 🌙 Light/Dark theme toggle
- [ ] Public matchmaking
- [ ] Player profiles & stats
- [ ] Drawing gallery
- [ ] Mobile PWA app

## 📖 Documentation

- [Technical Documentation](docs/TECHNICAL.md)
- [User Journey](docs/USER_JOURNEY.md)

## 📄 License

MIT
