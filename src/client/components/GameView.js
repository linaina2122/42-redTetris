import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Board from './Board';
import Spectrum from './Spectrum';
import HostControls from './HostControls';
import NextPiece from './NextPiece';
import { attemptMove, attemptRotate, attemptHardDrop } from '../store/actions';

const useInterval = (callback, delay) => {
  const savedCallback = React.useRef();

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const tick = () => {
      savedCallback.current();
    }
    if (delay !== null) {
      const id = setInterval(tick, delay);
      return () => clearInterval(id);
    }
  }, [delay]);
};

const GameView = () => {
  const { room: urlRoom, name: urlName } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [room, setRoom] = useState('');
  const [name, setName] = useState('');

  const isGameOver = useSelector((state) => state.game.isGameOver);
  const isPlaying = useSelector((state) => state.game.isPlaying);
  const currentPiece = useSelector((state) => state.game.currentPiece);
  const level = useSelector((state) => state.game.level);
  const score = useSelector((state) => state.game.score);
  const highScore = useSelector((state) => state.game.highScore);
  const gravityMode = useSelector((state) => state.room.gravityMode);
  const mySocketId = useSelector((state) => state.player.socketId);
  const players = useSelector((state) => state.room.players);
  const me = players.find(p => p.id === mySocketId);
  const isSpectator = me?.isSpectator;

  // Handle URL parsing and socket init
  useEffect(() => {
    if (!urlRoom || !urlName) {
      navigate('/');
      return;
    }

    setRoom(urlRoom);
    setName(urlName);

    dispatch({
      type: 'SOCKET_INIT',
      payload: { 
        room: urlRoom, 
        name: urlName, 
        gravityMode: location.state?.gravityMode || false 
      }
    });

    return () => {
      // Disconnect socket on unmount
      dispatch({ type: 'SOCKET_DISCONNECT' });
    };
  }, [urlRoom, urlName, dispatch, navigate, location.state]);

  // Request initial pieces when playing starts and no current piece exists
  useEffect(() => {
    if (isPlaying && !currentPiece) {
      dispatch({ type: 'EMIT_REQUEST_PIECES', payload: { startIndex: 0, count: 5 } });
    }
  }, [isPlaying, currentPiece, dispatch]);

  // Dynamic Gravity Loop
  let dropSpeed = null;
  if (isPlaying && !isGameOver) {
    if (gravityMode) {
      dropSpeed = 200;
    } else {
      dropSpeed = 1000;
    }
  }

  useInterval(() => {
    if (isPlaying && !isGameOver && currentPiece) {
      dispatch(attemptMove(0, 1));
    }
  }, dropSpeed);

  // Keybindings
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isPlaying || isGameOver || !currentPiece) return;

      switch (e.key) {
        case 'ArrowLeft':
          dispatch(attemptMove(-1, 0));
          break;
        case 'ArrowRight':
          dispatch(attemptMove(1, 0));
          break;
        case 'ArrowDown':
          dispatch(attemptMove(0, 1));
          break;
        case 'ArrowUp':
          dispatch(attemptRotate());
          break;
        case ' ':
          dispatch(attemptHardDrop());
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isGameOver, currentPiece, dispatch]);

  if (!room || !name) return null;

  return (
    <div className="game-layout">
      {/* Left Panel */}
      <div className="left-panel">
        <HostControls />

        <div className="panel-section glass-panel">
          <h2>Room: {room}</h2>
          <p>Player: {name}</p>
          <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Mode: {gravityMode ? 'Increased Gravity' : 'Normal Gravity'}
          </p>
          {isGameOver && !isSpectator && <h3 style={{ color: 'var(--color-7)', marginTop: '10px' }}>GAME OVER</h3>}
          {isSpectator && <h3 style={{ color: 'var(--accent-color)', marginTop: '10px' }}>SPECTATING</h3>}
        </div>
      </div>

      {/* Center Board */}
      <Board />

      {/* Right Panel */}
      <div className="right-panel">
        <NextPiece />

        <div className="panel-section glass-panel">
          <h2>Level</h2>
          <p style={{ fontSize: '2rem', fontWeight: 800 }}>{level}</p>
          <h2 style={{ marginTop: '20px' }}>Score</h2>
          <p style={{ fontSize: '1.2rem' }}>{score}</p>
          <p style={{ marginTop: '10px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>High: {highScore}</p>
        </div>

        {/* Spectrums */}
        <Spectrum />
      </div>
    </div>
  );
};

export default GameView;
