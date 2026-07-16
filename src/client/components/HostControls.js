import React from 'react';
import { useSelector, useDispatch } from 'react-redux';

const HostControls = () => {
  const isHost = useSelector((state) => state.player.isHost);
  const status = useSelector((state) => state.room.status);
  const isPlaying = useSelector((state) => state.game.isPlaying);
  const mySocketId = useSelector((state) => state.player.socketId);
  const players = useSelector((state) => state.room.players);
  const me = players.find(p => p.id === mySocketId);
  const isSpectator = me?.isSpectator;
  const dispatch = useDispatch();

  const handleStart = () => {
    dispatch({ type: 'EMIT_START_GAME' });
  };

  if (!isHost) {
    return (
      <div className="panel-section glass-panel">
        <h2>Status</h2>
        <p>
          {status === 'LOBBY' 
            ? 'Waiting for host to start...' 
            : (isSpectator ? 'Spectating... Waiting for next game' : 'Game in progress')}
        </p>
      </div>
    );
  }

  return (
    <div className="panel-section glass-panel">
      <h2>Host Controls</h2>
      {!isPlaying && (
        <button className="btn-primary" onClick={handleStart} style={{ width: '100%' }}>
          {status === 'FINISHED' ? 'Restart Game' : 'Start Game'}
        </button>
      )}
      {isPlaying && (
        <p style={{ color: 'var(--accent-color)' }}>Game is running...</p>
      )}
    </div>
  );
};

export default HostControls;
