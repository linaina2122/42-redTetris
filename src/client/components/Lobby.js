import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Lobby = () => {
  const [room, setRoom] = useState('');
  const [name, setName] = useState('');
  const [gravityMode, setGravityMode] = useState(false);
  const navigate = useNavigate();

  const handleJoin = (e) => {
    e.preventDefault();
    if (room.trim() && name.trim()) {
      navigate(`/${encodeURIComponent(room.trim())}/${encodeURIComponent(name.trim())}`, {
        state: { gravityMode }
      });
    }
  };

  return (
    <div className="lobby-container">
      <form className="lobby-form glass-panel" onSubmit={handleJoin}>
        <h1>Red Tetris</h1>
        <div className="input-group">
          <label htmlFor="room">Room Name</label>
          <input
            id="room"
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="e.g. 1337"
            autoComplete="off"
            required
          />
        </div>
        <div className="input-group">
          <label htmlFor="name">Player Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. hcharef"
            autoComplete="off"
            required
          />
        </div>
        <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '10px' }}>
          <input
            id="gravity"
            type="checkbox"
            checked={gravityMode}
            onChange={(e) => setGravityMode(e.target.checked)}
            style={{ width: '18px', height: '18px' }}
          />
          <label htmlFor="gravity" style={{ fontSize: '1rem' }}>Increased Gravity Mode</label>
        </div>
        <button type="submit" className="btn-primary">
          Join Game
        </button>
      </form>
    </div>
  );
};

export default Lobby;
