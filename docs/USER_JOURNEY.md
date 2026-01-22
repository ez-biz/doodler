# User Journey - Doodler

Detailed user flow documentation for the Doodler multiplayer drawing game.

---

## Overview

```mermaid
graph LR
    A[Landing] --> B{Action}
    B -->|Create| C[Create Room]
    B -->|Join| D[Join Room]
    C --> E[Lobby - Host]
    D --> F[Lobby - Player]
    E --> G[Game]
    F --> G
    G --> H{Game Over}
    H -->|Play Again| E
    H -->|Leave| A
```

---

## 1. Landing Page

### User Actions
- Enter nickname (required, 2-15 characters)
- Select avatar from 20+ options
- Choose: Create Room / Join Room
- Toggle music on/off
- View "How to Play" guide

### UI Elements
| Element | Description |
|---------|-------------|
| Logo | Animated neon "DOODLER" text |
| Nickname Input | Text field with validation |
| Avatar Grid | 20+ clickable avatar options |
| Create Button | Primary action - glowing effect |
| Join Button | Secondary action |
| Music Toggle | Volume icon in corner |

---

## 2. Create Room Flow

### Step 1: Room Created
- Server generates unique 6-character code
- User becomes room host
- Redirect to lobby

### Step 2: Share Code
- Display room code prominently
- Copy to clipboard button
- Share via link option

---

## 3. Join Room Flow

### Step 1: Enter Code
```
┌─────────────────────────────────────┐
│         JOIN A ROOM                 │
│                                     │
│  ┌─────┬─────┬─────┬─────┬─────┬─────┐
│  │  _  │  _  │  _  │  _  │  _  │  _  │
│  └─────┴─────┴─────┴─────┴─────┴─────┘
│                                     │
│  [Join as Player]  [Join as Viewer] │
│                                     │
│  [← Back]                           │
└─────────────────────────────────────┘
```

### Step 2: Join Options
| Option | Description |
|--------|-------------|
| Player | Full participation, can draw and guess |
| Spectator | View-only, can chat but no scoring |

### Error States
- Invalid code → "Room not found"
- Room full → "Room is full (X/12)"
- Game in progress → Option to join as spectator

---

## 4. Lobby

### Host View
```
┌────────────────────────────────────────────────┐
│  Room: ABC123              [Copy] [Share]       │
├────────────────────────────────────────────────┤
│                                                 │
│  PLAYERS (4/8)                                  │
│  ┌──────────────────────────────────────────┐  │
│  │ 👑 HostPlayer (You)                      │  │
│  │ 😀 Player2                               │  │
│  │ 🤖 Player3                               │  │
│  │ 🐱 Player4                               │  │
│  └──────────────────────────────────────────┘  │
│                                                 │
│  ⚙️ GAME SETTINGS                              │
│  ┌──────────────────────────────────────────┐  │
│  │ Rounds:    [2] [3] [4] [5]               │  │
│  │ Draw Time: [30s] [60s] [80s] [120s]      │  │
│  │ Words:     [1] [2] [3]                   │  │
│  │ Hints:     [On] [Off]                    │  │
│  │ Difficulty: [Easy] [Medium] [Hard]       │  │
│  └──────────────────────────────────────────┘  │
│                                                 │
│  📝 Custom Words: [Add words...]               │
│                                                 │
│          [ 🎮 START GAME ]                     │
│                                                 │
└────────────────────────────────────────────────┘
```

### Player View
- Same as host but settings are read-only
- No "Start Game" button
- Shows "Waiting for host..."

---

## 5. Game - Drawing Phase

### Drawer View
```
┌────────────────────────────────────────────────────────────────┐
│  Round 1/3    Word: ELEPHANT     ⏱️ 65s                        │
├──────────────────────────────────────┬─────────────────────────┤
│                                      │  PLAYERS                 │
│                                      │  ┌───────────────────┐  │
│         ┌──────────────────┐         │  │ 👑 You (Drawing)  │  │
│         │                  │         │  │ 😀 Player2    500 │  │
│         │    CANVAS        │         │  │ 🤖 Player3    --- │  │
│         │                  │         │  │ 🐱 Player4    --- │  │
│         │                  │         │  └───────────────────┘  │
│         │                  │         │                         │
│         └──────────────────┘         │  CHAT                   │
│                                      │  ┌───────────────────┐  │
│  TOOLS                               │  │ Player2: is it a  │  │
│  [✏️][🧹][🪣][⬜][⭕][↩️][↪️][🗑️]    │  │ cat?               │  │
│                                      │  │ Player3: dog???   │  │
│  COLORS                              │  │ System: Player3   │  │
│  [🔴][🟠][🟡][🟢][🔵][🟣][⚫][⚪]    │  │ is close!         │  │
│  [+custom]                           │  └───────────────────┘  │
│                                      │  [Type to chat...]      │
│  SIZE: ○ ◯ ⬤ ⬛                     │                         │
└──────────────────────────────────────┴─────────────────────────┘
```

### Guesser View
```
┌────────────────────────────────────────────────────────────────┐
│  Round 1/3    _ _ _ _ _ _ _ _ (8 letters)     ⏱️ 65s          │
├──────────────────────────────────────┬─────────────────────────┤
│                                      │  PLAYERS                 │
│                                      │  ┌───────────────────┐  │
│         ┌──────────────────┐         │  │ 👑 HostPlayer ✏️  │  │
│         │                  │         │  │ 😀 You        500 │  │
│         │    CANVAS        │         │  │ 🤖 Player3    --- │  │
│         │  (view only)     │         │  │ 🐱 Player4    --- │  │
│         │                  │         │  └───────────────────┘  │
│         │                  │         │                         │
│         └──────────────────┘         │  CHAT                   │
│                                      │  ┌───────────────────┐  │
│                                      │  │ You: is it a cat? │  │
│  REACT:                              │  │ Player3: dog???   │  │
│  [👏] [😂] [🔥] [❤️] [😮]            │  │ System: Player3   │  │
│                                      │  │ is close!         │  │
│                                      │  └───────────────────┘  │
│                                      │  [Guess the word...]    │
└──────────────────────────────────────┴─────────────────────────┘
```

---

## 6. Word Selection

### Drawer Only Modal
```
┌─────────────────────────────────────┐
│         CHOOSE A WORD               │
│              ⏱️ 10s                 │
│                                     │
│  ┌─────────────────────────────┐   │
│  │        ELEPHANT             │   │
│  │          (Hard)             │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │          HOUSE              │   │
│  │          (Easy)             │   │
│  └─────────────────────────────┘   │
│                                     │
│  ┌─────────────────────────────┐   │
│  │         BICYCLE             │   │
│  │         (Medium)            │   │
│  └─────────────────────────────┘   │
│                                     │
└─────────────────────────────────────┘
```

---

## 7. Round End

```
┌─────────────────────────────────────┐
│         ROUND COMPLETE!             │
│                                     │
│    The word was: ELEPHANT 🐘        │
│                                     │
│  ┌─────────────────────────────┐   │
│  │  🎬 [Drawing Replay]        │   │
│  │  (animated drawing)         │   │
│  └─────────────────────────────┘   │
│                                     │
│  SCORES THIS ROUND                  │
│  ───────────────────────────────   │
│  Player2      +500 (First!)        │
│  Player4      +400                 │
│  Player3      +300                 │
│  HostPlayer   +150 (Drawer)        │
│                                     │
│      Next round in: 5...           │
└─────────────────────────────────────┘
```

---

## 8. Game Over

```
┌─────────────────────────────────────────────────┐
│              🎉 GAME OVER! 🎉                   │
│                                                 │
│                    🏆                           │
│              ┌──────────┐                       │
│              │ Player2  │                       │
│         ┌────┤  2400    ├────┐                  │
│    🥈   │    └──────────┘    │   🥉            │
│    ┌────┴────┐          ┌────┴────┐            │
│    │ Player4 │          │HostPlay│            │
│    │  1800   │          │  1500  │            │
│    └─────────┘          └────────┘            │
│                                                 │
│  FINAL RANKINGS                                │
│  ─────────────────────────────                 │
│  1. 🥇 Player2    2400 pts                     │
│  2. 🥈 Player4    1800 pts                     │
│  3. 🥉 HostPlayer 1500 pts                     │
│  4.    Player3    1200 pts                     │
│                                                 │
│      [🔄 Play Again]    [🚪 Leave]            │
└─────────────────────────────────────────────────┘
```

---

## 9. Spectator Mode

### Entry Points
- Join room as spectator from start
- Join mid-game as spectator

### Limitations
| Feature | Spectator |
|---------|-----------|
| View Canvas | ✅ |
| See Chat | ✅ |
| Send Chat | ✅ |
| Guess Words | ❌ |
| Draw | ❌ |
| Earn Points | ❌ |
| See Word | ❌ |
| Emoji React | ✅ |

---

## Error States

### Connection Issues
```
┌─────────────────────────────────────┐
│     ⚠️ CONNECTION LOST              │
│                                     │
│     Attempting to reconnect...      │
│     [████████░░░░░░] 60%           │
│                                     │
│     [Cancel & Return to Home]       │
└─────────────────────────────────────┘
```

### Room Errors
| Error | Message | Action |
|-------|---------|--------|
| Not Found | "Room doesn't exist" | Return to home |
| Full | "Room is full (12/12)" | Try another room |
| Game Started | "Game in progress" | Join as spectator |
| Kicked | "You were kicked" | Return to home |
