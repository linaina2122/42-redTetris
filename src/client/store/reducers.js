import { combineReducers } from 'redux';
import { createEmptyBoard } from '../game/board';
import { TETROMINOES } from '../game/tetrominoes';
import {

  SET_PLAYER_INFO,
  SET_ROOM_STATE,
  UPDATE_BOARD,
  GAME_OVER,
  SET_NEXT_PIECES,
  UPDATE_SPECTRUMS,
  GAME_STARTED,
  GAME_ENDED
} from './actions';

const initialPlayerState = {
  name: '',
  room: '',
  socketId: '',
  isHost: false
};

const playerReducer = (state = initialPlayerState, action) => {
  switch (action.type) {
    case SET_PLAYER_INFO:
      return { ...state, ...action.payload };
    case SET_ROOM_STATE: {
      const me = action.payload.players.find(p => p.id === state.socketId);
      return me ? { ...state, isHost: me.isHost } : state;
    }
    default:
      return state;
  }
};

const initialRoomState = {
  players: [],
  status: 'LOBBY',
  gravityMode: false
};

const roomReducer = (state = initialRoomState, action) => {
  switch (action.type) {
    case SET_ROOM_STATE:
      return {
        ...state,
        players: action.payload.players,
        status: action.payload.status,
        gravityMode: action.payload.gravityMode
      };
    case GAME_STARTED:
      return {
        ...state,
        players: action.payload.players,
        status: action.payload.status
      };
    case UPDATE_SPECTRUMS:
    case GAME_ENDED:
      return {
        ...state,
        players: action.payload,
        status: action.type === GAME_ENDED ? 'LOBBY' : state.status
      };
    default:
      return state;
  }
};

const initialGameState = {
  board: createEmptyBoard(),
  currentPiece: null, // { shape, matrix, x, y }
  nextPieces: [], // array of piece shapes
  piecesDrawn: 0,
  isGameOver: false,
  isPlaying: false,
  score: 0,
  level: 1,
  highScore: parseInt(localStorage.getItem('redTetrisHighScore') || '0', 10)
};

const calculateScore = (lines) => {
  if (lines === 1) return 100;
  if (lines === 2) return 300;
  if (lines === 3) return 500;
  if (lines >= 4) return 800;
  return 0;
};

const gameReducer = (state = initialGameState, action) => {
  switch (action.type) {
    case 'ADD_SCORE': {
      const addedScore = calculateScore(action.payload);
      if (addedScore === 0) return state;
      const newScore = state.score + addedScore;
      const newLevel = Math.floor(newScore / 500) + 1; // Increase level every 500 points
      let newHighScore = state.highScore;
      if (newScore > state.highScore) {
        newHighScore = newScore;
        localStorage.setItem('redTetrisHighScore', newHighScore.toString());
      }
      return {
        ...state,
        score: newScore,
        level: newLevel,
        highScore: newHighScore
      };
    }
    case GAME_STARTED:
      return {
        ...initialGameState,
        isPlaying: true,
        highScore: state.highScore // preserve high score across restarts
      };
    case UPDATE_BOARD:
      return {
        ...state,
        board: action.payload.board,
        currentPiece: action.payload.currentPiece,
        nextPieces: action.payload.nextPieces
      };
    case SET_NEXT_PIECES: {
      let updatedNext = [...state.nextPieces, ...action.payload];
      let newCurrent = state.currentPiece;
      if (!newCurrent && updatedNext.length > 0 && !state.isGameOver) {
        const nextP = updatedNext.shift();
        newCurrent = { shape: TETROMINOES[nextP.shape].shape, x: 3, y: 0 };
      }
      return {
        ...state,
        currentPiece: newCurrent,
        nextPieces: updatedNext,
        piecesDrawn: state.piecesDrawn + action.payload.length
      };
    }
    case GAME_OVER:
      return {
        ...state,
        isGameOver: true,
        isPlaying: false
      };
    case GAME_ENDED:
      return {
        ...state,
        isPlaying: false
      };
    default:
      return state;
  }
};

const rootReducer = combineReducers({
  player: playerReducer,
  room: roomReducer,
  game: gameReducer
});

export default rootReducer;
