import React from 'react';
import { useSelector } from 'react-redux';
import { TETROMINOES } from '../game/tetrominoes';

const NextPiece = () => {
  const nextPieces = useSelector((state) => state.game.nextPieces);

  if (!nextPieces || nextPieces.length === 0) {
    return (
      <div className="panel-section glass-panel">
        <h2>Next Piece</h2>
        <div className="next-piece-container" style={{ minHeight: '80px' }}>
        </div>
      </div>
    );
  }

  const nextShapeName = nextPieces[0].shape;
  const nextShapeMatrix = TETROMINOES[nextShapeName].shape;

  return (
    <div className="panel-section glass-panel">
      <h2>Next Piece</h2>
      <div className="next-piece-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80px' }}>
        <div className="next-piece-grid" style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${nextShapeMatrix[0].length}, 25px)`,
          gridTemplateRows: `repeat(${nextShapeMatrix.length}, 25px)`,
        }}>
          {nextShapeMatrix.map((row, rowIndex) =>
            row.map((cell, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className={`cell cell-${cell}`}
                style={{ width: '100%', height: '100%', border: cell === 0 ? 'none' : undefined }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NextPiece;
