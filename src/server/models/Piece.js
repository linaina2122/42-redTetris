const SHAPES = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

class Piece {
  constructor(shape) {
    this.shape = shape;
  }

  static generateBag() {
    const bag = [...SHAPES];
    // Fisher-Yates shuffle
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    return bag.map(shape => new Piece(shape));
  }
}

module.exports = Piece;
