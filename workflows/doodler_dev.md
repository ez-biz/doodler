---
description: Workflow for developing and testing the Doodler multiplayer drawing game.
---

# Doodler Development Workflow

Follow this process when developing features for the **Doodler** project.

## 1. Prerequisites

Before starting development, ensure you have:
- Node.js v18+ installed
- npm or yarn package manager
- A modern browser for testing

## 2. Project Setup (First Time Only)

```bash
# Navigate to the game directory
cd games/doodle/server

# Install server dependencies
npm install

# Start the development server
npm run dev
```

The server will start on `http://localhost:3000`

## 3. Development Structure

### Frontend Files
- `games/doodle/index.html` - Main game UI
- `games/doodle/style.css` - Neon theme styling  
- `games/doodle/js/*.js` - Client-side modules

### Backend Files
- `games/doodle/server/server.js` - Express + Socket.io setup
- `games/doodle/server/rooms.js` - Room management logic
- `games/doodle/server/game.js` - Game state machine
- `games/doodle/server/words.js` - Word lists by difficulty

## 4. Adding New Features

### For UI Changes
1. Modify `style.css` for visual changes
2. Update corresponding JS file in `js/` folder
3. Add animations using Anime.js in `js/animations.js`

### For Game Logic
1. Update `server/game.js` for game rules
2. Add new Socket events in `server/server.js`
3. Handle events client-side in `js/socket-handler.js`

### For Audio
1. Add sound files to `assets/sounds/`
2. Register in `js/audio.js` using Howler.js

## 5. Testing

### Start Development Server
// turbo
```bash
cd games/doodle/server && npm run dev
```

### Multi-Player Testing
1. Open `http://localhost:3000` in multiple browser tabs/windows
2. Create a room in one tab
3. Join with the room code in other tabs
4. Test the full game flow

### Mobile Testing
1. Find your local IP: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)
2. Access `http://<your-ip>:3000` from mobile device
3. Test touch drawing and responsive layout

## 6. Common Tasks

### Add a New Word Category
1. Open `server/words.js`
2. Add category to the appropriate difficulty level
3. Server restart required

### Add New Avatar
1. Add image to `assets/images/avatars/`
2. Update avatar selection in `js/ui.js`

### Add New Sound Effect
1. Add MP3 file to `assets/sounds/`
2. Register in `js/audio.js`:
```javascript
this.sounds.newSound = new Howl({ src: ['assets/sounds/new.mp3'] });
```

## 7. Documentation

Always update relevant docs when making significant changes:
- `docs/TECHNICAL.md` - API changes, new events
- `docs/USER_JOURNEY.md` - UI/UX flow changes

## 8. Pre-Commit Checklist

- [ ] No console errors in browser
- [ ] Drawing syncs between multiple clients
- [ ] Game flow completes without issues
- [ ] Mobile responsive layout works
- [ ] Audio plays correctly (if applicable)
