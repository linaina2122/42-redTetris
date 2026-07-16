const Piece = require('./Piece');

class Game {
  constructor(name, gravityMode = false) {
    this.name = name;
    this.players = [];
    this.status = 'LOBBY'; // LOBBY, PLAYING, FINISHED
    this.pieceSequence = [];
    this.gravityMode = gravityMode;
  }

  addPlayer(player) {
    if (this.players.length === 0) {
      player.setHost(true);
    }
    // If joining mid-game, mark as spectator/dead so they don't hold up checkEndGame
    if (this.status === 'PLAYING') {
      player.gameOver = true;
      player.isSpectator = true;
    }
    this.players.push(player);
  }

  removePlayer(playerId) {
    const index = this.players.findIndex(p => p.id === playerId);
    if (index !== -1) {
      const removedPlayer = this.players.splice(index, 1)[0];
      // If host leaves and game has players, reassign host
      if (removedPlayer.isHost && this.players.length > 0) {
        this.players[0].setHost(true);
      }
      return removedPlayer;
    }
    return null;
  }

  getPlayer(playerId) {
    return this.players.find(p => p.id === playerId);
  }

  startGame() {
    this.status = 'PLAYING';
    this.pieceSequence = Piece.generateBag();
    this.players.forEach(p => {
      p.spectrum = Array.from(Array(20), () => new Array(10).fill(0));
      p.gameOver = false;
      p.isSpectator = false;
    });
  }

  getPieces(startIndex, count) {
    // If not enough pieces generated, generate more
    while (this.pieceSequence.length < startIndex + count) {
      this.pieceSequence = this.pieceSequence.concat(Piece.generateBag());
    }
    return this.pieceSequence.slice(startIndex, startIndex + count);
  }

  checkEndGame() {
    if (this.status !== 'PLAYING') return false;
    
    // In solo, game over if the player is game over
    if (this.players.length === 1) {
      if (this.players[0].gameOver) {
        this.status = 'FINISHED';
        return true;
      }
      return false;
    }

    // In multiplayer, game over if 1 or 0 players are still alive
    const alivePlayers = this.players.filter(p => !p.gameOver);
    if (alivePlayers.length <= 1) {
      this.status = 'FINISHED';
      return true;
    }
    return false;
  }
}

module.exports = Game;
