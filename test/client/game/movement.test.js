import { movePiece, rotateMatrix, rotatePiece, hardDrop } from '../../../src/client/game/movement';
import { createEmptyBoard } from '../../../src/client/game/board';
import { TETROMINOES } from '../../../src/client/game/tetrominoes';

describe('Movement Game Logic (Pure Functions)', () => {
  let emptyBoard;

  beforeEach(() => {
    emptyBoard = createEmptyBoard();
  });

  it('movePiece should return new coords and valid=true if valid', () => {
    const piece = TETROMINOES['O'].shape;
    const result = movePiece(emptyBoard, piece, 0, 0, 1, 0); // Move right
    expect(result).toEqual({ x: 1, y: 0, valid: true });
  });

  it('movePiece should return old coords and valid=false if invalid', () => {
    const piece = TETROMINOES['O'].shape;
    const result = movePiece(emptyBoard, piece, 0, 0, -1, 0); // Move left (out of bounds)
    expect(result).toEqual({ x: 0, y: 0, valid: false });
  });

  it('rotateMatrix should rotate 90 degrees clockwise', () => {
    const matrix = [
      [1, 2],
      [3, 4]
    ];
    const rotated = rotateMatrix(matrix);
    expect(rotated).toEqual([
      [3, 1],
      [4, 2]
    ]);
  });

  it('rotatePiece should return rotated matrix if valid', () => {
    const piece = TETROMINOES['T'].shape;
    /*
      [0, 0, 0]
      [6, 6, 6]
      [0, 6, 0]
    */
    const rotated = rotatePiece(emptyBoard, piece, 0, 0);
    expect(rotated).toEqual([
      [0, 6, 0],
      [6, 6, 0],
      [0, 6, 0]
    ]);
  });

  it('rotatePiece should return original matrix if collision', () => {
    const piece = TETROMINOES['T'].shape;
    // At x=-1, rotating would push it out of bounds on the left
    const rotated = rotatePiece(emptyBoard, piece, -1, 0);
    expect(rotated).toBe(piece); // Returns original reference
  });

  it('hardDrop should calculate the lowest valid Y', () => {
    const piece = TETROMINOES['O'].shape;
    // O piece is 2x2. Board height 20. Bottom out of bounds is at y=19
    const dropY = hardDrop(emptyBoard, piece, 5, 0);
    expect(dropY).toBe(18); // Since piece is 2 tall, 18+2=20 (valid), 19+2=21 (invalid)
  });
});
