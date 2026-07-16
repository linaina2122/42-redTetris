export const BOARD_WIDTH = 10;
export const BOARD_HEIGHT = 20;

export const createEmptyBoard = () =>
  Array.from(Array(BOARD_HEIGHT), () => new Array(BOARD_WIDTH).fill(0));

export const isValidPosition = (board, pieceMatrix, x, y) => {
  for (let r = 0; r < pieceMatrix.length; r++) {
    for (let c = 0; c < pieceMatrix[r].length; c++) {
      if (pieceMatrix[r][c] !== 0) {
        const boardY = y + r;
        const boardX = x + c;

        if (boardY < 0 || boardY >= BOARD_HEIGHT || boardX < 0 || boardX >= BOARD_WIDTH) {
          return false;
        }

        if (board[boardY][boardX] !== 0) {
          return false;
        }
      }
    }
  }
  return true;
};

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

export const clearLines = (board) => {
  let linesCleared = 0;
  const newBoard = board.reduce((acc, row) => {
    if (row.every(cell => cell !== 0) && !row.includes(-1)) {
      linesCleared += 1;
      acc.unshift(new Array(BOARD_WIDTH).fill(0));
    } else {
      acc.push([...row]);
    }
    return acc;
  }, []);

  return { newBoard, linesCleared };
};


export const addPenaltyLines = (board, linesCount) => {
  if (linesCount <= 0) return board;
  
  const newBoard = board.slice(linesCount); 
  for (let i = 0; i < linesCount; i++) {
    newBoard.push(new Array(BOARD_WIDTH).fill(-1)); 
  }
  return newBoard;
};

export const calculateSpectrum = (board) => {
  return board.map(row => [...row]);
};
