# Red Tetris

A real-time multiplayer Tetris game built from scratch using a modern Full-Stack Javascript stack.
<img width="942" height="903" alt="Screenshot from 2026-08-25 00-00-26" src="https://github.com/user-attachments/assets/2d7135b2-593f-4b23-b484-2d2951c5cf1d" />

Red Tetris allows players to create rooms, join games, and battle it out in a Tetris deathmatch. When a player clears multiple lines at once, indestructible penalty lines are sent to their opponents' boards!

##  Features

*   **Real-time Multiplayer**: Join rooms via URL (`http://localhost:3004/<room>/<player_name>`) and instantly connect with other players via WebSockets.
*   **Live Spectrums**: Watch miniature 20x10 grids representing your opponents' exact board states update in real-time.
*   **Penalty Mechanics**: Clearing a Double, Triple, or Tetris sends $(n-1)$ indestructible penalty lines (grey blocks) directly to the bottom of all opponents' boards.
*   **Dynamic Gravity**: 
    *   *Normal Mode*: Pieces drop automatically, speeding up gradually as you level up.
    *   *Increased Gravity Mode*: A high-octane mode where pieces drop extremely fast right from the start.
*   **Pure Functional Engine**: Game logic (rotations, piece generation, collision detection, and line clearing) is written as pure functions to ensure predictability and easy testing.
*   **Robust Testing**: Comprehensive test suite achieving >90% coverage across statements, functions, and lines.

## Tech Stack

### Frontend
*   **React (v18)** - Component-based UI rendering
*   **Redux & Redux Thunk** - Predictable state management and async actions
*   **React Router (v6)** - Client-side routing
*   **Socket.IO Client** - Real-time bidirectional communication
*   **Vanilla CSS** - Custom dark mode, glassmorphism UI, and dynamic animations

### Backend
*   **Node.js & Express** - Server runtime and static file serving
*   **Socket.IO** - WebSocket event handling and room state broadcasting
*   **OOP Game Engine** - Stateful models (`Game`, `Player`, `Piece`) for backend room management

##  Installation & Setup

1. **Clone the repository and install dependencies:**
   ```bash
   npm install
   ```

2. **Build the React frontend:**
   ```bash
   npm run build
   ```

3. **Start the Node.js production server:**
   ```bash
   npm start
   ```

4. Open your browser and navigate to `http://localhost:3004/` to join the Lobby.

##  Development

If you'd like to run the project in development mode with Hot Module Replacement (HMR):

1. **Start the backend server (with nodemon):**
   ```bash
   npm run dev:server
   ```

2. **In a new terminal, start the webpack dev server:**
   ```bash
   npm run dev:client
   ```

##  Testing

This project includes a comprehensive Jest test suite that tests both the React frontend (components, reducers, pure game functions) and the Node.js backend (models).

To run the test suite and view the coverage report:
```bash
npm test
```

*Code coverage requirements (Statements, Lines, Functions ≥ 70%, Branches ≥ 50%) are enforced via Jest's global coverage thresholds.*
