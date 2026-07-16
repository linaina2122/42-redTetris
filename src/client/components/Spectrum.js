import React from 'react';
import { useSelector } from 'react-redux';

const Spectrum = () => {
  const players = useSelector((state) => state.room.players);
  const myId = useSelector((state) => state.player.socketId);

  // Filter out self, only show opponents
  const opponents = players.filter((p) => p.id !== myId);

  return (
    <div className="right-panel">
      {opponents.length === 0 && (
        <div className="panel-section glass-panel">
          <h2>Opponents</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Waiting for players...</p>
        </div>
      )}
      {opponents.map((opponent) => (
        <div key={opponent.id} className="spectrum-container glass-panel">
          <div className="spectrum-name">
            {opponent.name} {opponent.isSpectator ? ' (SPECTATING)' : (opponent.gameOver && ' (GAME OVER)')}
          </div>
          <div className="spectrum-grid">
            {opponent.spectrum.map((row, rIdx) => (
              row.map((cell, cIdx) => (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className={`spectrum-cell cell-${cell}`}
                />
              ))
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Spectrum;
