import React from 'react';
import { useSelector } from 'react-redux';
import { BOARD_HEIGHT, BOARD_WIDTH } from '../game/board';

const Board = () => {
  const board = useSelector((state) => state.game.board);
  const currentPiece = useSelector((state) => state.game.currentPiece);

  // Combine board and current piece for rendering
  const renderBoard = () => {
    // Deep copy board
    const displayBoard = board.map(row => [...row]);

    if (currentPiece) {
      const { shape, x, y } = currentPiece;
      for (let r = 0; r < shape.length; r++) {
        for (let c = 0; c < shape[r].length; c++) {
          if (shape[r][c] !== 0) {
            const displayY = y + r;
            const displayX = x + c;
            if (displayY >= 0 && displayY < BOARD_HEIGHT && displayX >= 0 && displayX < BOARD_WIDTH) {
              displayBoard[displayY][displayX] = shape[r][c];
            }
          }
        }
      }
    }

    return displayBoard;
  };

  const displayBoard = renderBoard();

  return (
    <div className="board-container">
      <div className="tetris-grid">
        {displayBoard.map((row, rowIndex) =>
          row.map((cell, colIndex) => (
            <div
              key={`${rowIndex}-${colIndex}`}
              className={`cell cell-${cell}`}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default Board;
