import io from 'socket.io-client';
import {
  setRoomState,
  setNextPieces,
  updateSpectrums,
  gameStarted,
  gameEnded,
  applyPenalty
} from './actions';

// Socket connection
let socket = null;

export const socketMiddleware = (store) => {
  return (next) => (action) => {
    // Initialization or handling socket setup
    if (action.type === 'SOCKET_INIT') {
      const { name, room, gravityMode } = action.payload;
      // Connect to same origin or specific port (for dev)
      socket = io(`http://${window.location.hostname}:3004`);

      store.dispatch({
        type: 'SET_PLAYER_INFO',
        payload: { name, room, socketId: socket.id }
      });

      socket.on('connect', () => {
        store.dispatch({
          type: 'SET_PLAYER_INFO',
          payload: { name, room, socketId: socket.id }
        });
        socket.emit('join_room', { room, name, gravityMode });
      });

      socket.on('room_state', (state) => {
        store.dispatch(setRoomState(state.players, state.status, state.gravityMode));
      });

      socket.on('game_started', (state) => {
        store.dispatch(gameStarted(state.players, state.status));
      });

      socket.on('pieces_update', (pieces) => {
        store.dispatch(setNextPieces(pieces));
      });

      socket.on('spectrums_updated', (players) => {
        store.dispatch(updateSpectrums(players));
      });

      socket.on('game_ended', (data) => {
        store.dispatch(gameEnded(data.players));
      });

      socket.on('receive_penalty', (lines) => {
        store.dispatch(applyPenalty(lines));
      });
    }

    // Outgoing actions
    if (socket) {
      if (action.type === 'EMIT_START_GAME') {
        socket.emit('start_game');
      }
      if (action.type === 'EMIT_REQUEST_PIECES') {
        socket.emit('request_pieces', action.payload); // { startIndex, count }
      }
      if (action.type === 'EMIT_UPDATE_SPECTRUM') {
        socket.emit('update_spectrum', { spectrum: action.payload });
      }
      if (action.type === 'EMIT_GAME_OVER') {
        socket.emit('game_over');
      }
      if (action.type === 'EMIT_SEND_PENALTY') {
        socket.emit('send_penalty', action.payload);
      }
    }

    return next(action);
  };
};
