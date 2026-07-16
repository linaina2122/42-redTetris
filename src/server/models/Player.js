class Player {
  constructor(socketId, name, room) {
    this.id = socketId;
    this.name = name;
    this.room = room;
    this.isHost = false;
    this.spectrum = Array.from(Array(20), () => new Array(10).fill(0)); // 20x10 empty board
    this.isReady = false;
    this.gameOver = false;
    this.isSpectator = false;
  }

  setHost(isHost) {
    this.isHost = isHost;
  }

  setReady(isReady) {
    this.isReady = isReady;
  }

  updateSpectrum(spectrum) {
    this.spectrum = spectrum;
  }
}

module.exports = Player;
