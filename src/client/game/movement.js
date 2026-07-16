import { isValidPosition } from './board';

export const movePiece = (board, pieceMatrix, x, y, dx, dy) => {
  const nextX = x + dx;
  const nextY = y + dy;
  if (isValidPosition(board, pieceMatrix, nextX, nextY)) {
    return { x: nextX, y: nextY, valid: true };
  }
  return { x, y, valid: false };
};

// Rotates a square matrix 90 degrees clockwise
export const rotateMatrix = (matrix) => {
  const N = matrix.length;
  const newMatrix = Array.from({ length: N }, () => new Array(N).fill(0));
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      newMatrix[c][N - 1 - r] = matrix[r][c];
    }
  }
  return newMatrix;
};

// Rotates the piece. Standard simple rotation (no wall kicks for simplicity in this MVP).
export const rotatePiece = (board, pieceMatrix, x, y) => {
  const rotated = rotateMatrix(pieceMatrix);
  if (isValidPosition(board, rotated, x, y)) {
    return rotated;
  }
  return pieceMatrix;
};

export const hardDrop = (board, pieceMatrix, x, y) => {
  let dropY = y;
  while (isValidPosition(board, pieceMatrix, x, dropY + 1)) {
    dropY += 1;
  }
  return dropY;
};
