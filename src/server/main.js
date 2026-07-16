const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const Game = require('./models/Game');
const Player = require('./models/Player');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
  }
});

const PORT = process.env.PORT || 3004;

app.use(express.static('build'));

const games = new Map(); // RoomName -> Game instance

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('join_room', ({ room, name, gravityMode }) => {
    socket.join(room);
    
    let game = games.get(room);
    if (!game) {
      game = new Game(room, gravityMode);
      games.set(room, game);
    }

    const player = new Player(socket.id, name, room);
    game.addPlayer(player);

    io.to(room).emit('room_state', {
      players: game.players,
      status: game.status,
      gravityMode: game.gravityMode
    });
  });

  socket.on('start_game', () => {
    // Find player's room
    let room = Array.from(socket.rooms).find(r => r !== socket.id);
    if (room && games.has(room)) {
      const game = games.get(room);
      const player = game.getPlayer(socket.id);
      
      if (player && player.isHost && game.status === 'LOBBY') {
        game.startGame();
        io.to(room).emit('game_started', {
          players: game.players,
          status: game.status
        });
      }
    }
  });

  socket.on('request_pieces', ({ startIndex, count }) => {
    let room = Array.from(socket.rooms).find(r => r !== socket.id);
    if (room && games.has(room)) {
      const game = games.get(room);
      if (game.status === 'PLAYING') {
        const pieces = game.getPieces(startIndex, count);
        socket.emit('pieces_update', pieces);
      }
    }
  });

  socket.on('update_spectrum', ({ spectrum }) => {
    let room = Array.from(socket.rooms).find(r => r !== socket.id);
    if (room && games.has(room)) {
      const game = games.get(room);
      const player = game.getPlayer(socket.id);
      if (player) {
        player.updateSpectrum(spectrum);
        io.to(room).emit('spectrums_updated', game.players);
      }
    }
  });

  socket.on('send_penalty', (lines) => {
    let room = Array.from(socket.rooms).find(r => r !== socket.id);
    if (room && games.has(room)) {
      // Broadcast to everyone else in the room
      socket.to(room).emit('receive_penalty', lines);
    }
  });

  socket.on('game_over', () => {
    let room = Array.from(socket.rooms).find(r => r !== socket.id);
    if (room && games.has(room)) {
      const game = games.get(room);
      const player = game.getPlayer(socket.id);
      if (player) {
        player.gameOver = true;
        const isEnd = game.checkEndGame();
        io.to(room).emit('room_state', {
          players: game.players,
          status: game.status,
          gravityMode: game.gravityMode
        });
        
        if (isEnd) {
          // Game has ended, broadcast the winner or end state
          io.to(room).emit('game_ended', {
            players: game.players
          });
          game.status = 'LOBBY'; // Reset to lobby for next game
        }
      }
    }
  });

  socket.on('disconnecting', () => {
    for (const room of socket.rooms) {
      if (room !== socket.id && games.has(room)) {
        const game = games.get(room);
        game.removePlayer(socket.id);
        
        if (game.players.length === 0) {
          games.delete(room);
        } else {
          // Handle endgame if a player disconnects during PLAYING
          if (game.status === 'PLAYING') {
            const isEnd = game.checkEndGame();
            if (isEnd) {
              io.to(room).emit('game_ended', { players: game.players });
              game.status = 'LOBBY';
            }
          }
          io.to(room).emit('room_state', {
            players: game.players,
            status: game.status,
            gravityMode: game.gravityMode
          });
        }
      }
    }
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, '../../build', 'index.html'));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on port ${PORT}`);
});
