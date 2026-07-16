export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

// Returns a 20x10 array filled with 0
export const createEmptyBoard = () =>
  Array.from(Array(BOARD_HEIGHT), () => new Array(BOARD_WIDTH).fill(0));

// Checks if a piece is valid at given coordinates
export const isValidPosition = (board, pieceMatrix, x, y) => {
  for (let r = 0; r < pieceMatrix.length; r++) {
    for (let c = 0; c < pieceMatrix[r].length; c++) {
      if (pieceMatrix[r][c] !== 0) {
        const boardY = y + r;
        const boardX = x + c;

        // Check bounds
        if (boardY < 0 || boardY >= BOARD_HEIGHT || boardX < 0 || boardX >= BOARD_WIDTH) {
          return false;
        }

        // Check collision (any non-zero is a block, but here let's assume > 0 is blocked, and -1 is penalty)
        if (board[boardY][boardX] !== 0) {
          return false;
        }
      }
    }
  }
  return true;
};

// Returns a new board with the piece frozen in place
export const lockPiece = (board, pieceMatrix, x, y) => {
  const newBoard = board.map(row => [...row]);
  for (let r = 0; r < pieceMatrix.length; r++) {
    for (let c = 0; c < pieceMatrix[r].length; c++) {
      if (pieceMatrix[r][c] !== 0) {
        newBoard[y + r][x + c] = pieceMatrix[r][c];
      }
    }
  }
  return newBoard;
};

// Clears full lines and returns { newBoard, linesCleared }
export const clearLines = (board) => {
  let linesCleared = 0;
  const newBoard = board.reduce((acc, row) => {
    // It's a full line if every cell is non-zero, but penalty lines (-1) are indestructible!
    // So we only clear the line if it doesn't contain any -1 cells.
    if (row.every(cell => cell !== 0) && !row.includes(-1)) {
      linesCleared += 1;
      // Push an empty line at the top
      acc.unshift(new Array(BOARD_WIDTH).fill(0));
    } else {
      acc.push([...row]);
    }
    return acc;
  }, []);

  return { newBoard, linesCleared };
};

// Adds n indestructible lines at the bottom and returns new board
export const addPenaltyLines = (board, linesCount) => {
  if (linesCount <= 0) return board;
  
  const newBoard = board.slice(linesCount); // Remove top rows
  for (let i = 0; i < linesCount; i++) {
    newBoard.push(new Array(BOARD_WIDTH).fill(-1)); // -1 represents indestructible penalty
  }
  return newBoard;
};

// Returns a deep copy of the 20x10 board for the spectrum
export const calculateSpectrum = (board) => {
  return board.map(row => [...row]);
};
