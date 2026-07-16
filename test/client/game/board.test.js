import {
  createEmptyBoard,
  isValidPosition,
  lockPiece,
  clearLines,
  addPenaltyLines,
  calculateSpectrum,
  BOARD_WIDTH,
  BOARD_HEIGHT
} from '../../../src/client/game/board';
import { TETROMINOES } from '../../../src/client/game/tetrominoes';

describe('Board Game Logic (Pure Functions)', () => {
  let emptyBoard;

  beforeEach(() => {
    emptyBoard = createEmptyBoard();
  });

  it('createEmptyBoard should return 20x10 matrix of 0s', () => {
    expect(emptyBoard).toHaveLength(BOARD_HEIGHT);
    emptyBoard.forEach(row => {
      expect(row).toHaveLength(BOARD_WIDTH);
      row.forEach(cell => expect(cell).toBe(0));
    });
  });

  it('isValidPosition should detect out of bounds', () => {
    const piece = TETROMINOES['T'].shape;
    // T shape is 3x3
    expect(isValidPosition(emptyBoard, piece, -1, 0)).toBe(false); // Left out of bounds
    expect(isValidPosition(emptyBoard, piece, BOARD_WIDTH - 2, 0)).toBe(false); // Right out of bounds
    expect(isValidPosition(emptyBoard, piece, 0, BOARD_HEIGHT - 1)).toBe(false); // Bottom out of bounds
    expect(isValidPosition(emptyBoard, piece, 0, 0)).toBe(true); // Valid
  });

  it('isValidPosition should detect collisions', () => {
    const piece = TETROMINOES['O'].shape; // 2x2
    const board = createEmptyBoard();
    board[5][5] = 1; // Blocked cell
    
    expect(isValidPosition(board, piece, 5, 4)).toBe(false); // Collision at (5,5) when piece is at y=4
    expect(isValidPosition(board, piece, 3, 3)).toBe(true); // No collision
  });

  it('lockPiece should immutably return a new board with piece frozen', () => {
    const piece = TETROMINOES['O'].shape;
    const newBoard = lockPiece(emptyBoard, piece, 0, 18);
    
    expect(newBoard).not.toBe(emptyBoard);
    expect(newBoard[18][0]).toBe(4);
    expect(newBoard[18][1]).toBe(4);
    expect(newBoard[19][0]).toBe(4);
    expect(newBoard[19][1]).toBe(4);
    expect(emptyBoard[18][0]).toBe(0); // Original unmutated
  });

  it('clearLines should clear full lines but ignore indestructible penalty lines', () => {
    const board = createEmptyBoard();
    board[19] = new Array(BOARD_WIDTH).fill(-1); // Indestructible penalty line
    board[18] = new Array(BOARD_WIDTH).fill(1); // Normal full line
    board[17] = [1, 1, 0, ...new Array(7).fill(0)]; // Not full
    
    const { newBoard, linesCleared } = clearLines(board);
    expect(linesCleared).toBe(1); // Only the normal line is cleared
    expect(newBoard[19]).toEqual(new Array(BOARD_WIDTH).fill(-1)); // Penalty line remains
    expect(newBoard[18]).toEqual([1, 1, 0, ...new Array(7).fill(0)]); // Row 17 fell down to 18
    expect(newBoard[0]).toEqual(new Array(BOARD_WIDTH).fill(0)); // New empty line at top
  });

  it('addPenaltyLines should push board up and insert indestructible lines', () => {
    const board = createEmptyBoard();
    board[19][0] = 1; // Some block at bottom
    
    const newBoard = addPenaltyLines(board, 2);
    expect(newBoard).toHaveLength(BOARD_HEIGHT);
    expect(newBoard[19]).toEqual(new Array(BOARD_WIDTH).fill(-1)); // Penalty line
    expect(newBoard[18]).toEqual(new Array(BOARD_WIDTH).fill(-1)); // Penalty line
    expect(newBoard[17][0]).toBe(1); // Original bottom block pushed up by 2
  });

  it('calculateSpectrum should return a copy of the board', () => {
    const board = createEmptyBoard();
    board[19][0] = 1;
    board[15][1] = 1;
    
    const spectrum = calculateSpectrum(board);
    expect(spectrum).toEqual(board);
    expect(spectrum).not.toBe(board); // Should be a copy
  });
});
