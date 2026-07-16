const Piece = require('../../../src/server/models/Piece');

describe('Piece Class', () => {
  it('should create a Piece with the given shape', () => {
    const piece = new Piece('T');
    expect(piece.shape).toBe('T');
  });

  it('generateBag should return an array of 7 pieces, one of each type', () => {
    const bag = Piece.generateBag();
    expect(bag).toHaveLength(7);
    
    const shapes = bag.map(p => p.shape);
    ['I', 'J', 'L', 'O', 'S', 'T', 'Z'].forEach(shape => {
      expect(shapes).toContain(shape);
    });
  });
});
