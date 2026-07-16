export const SET_PLAYER_INFO = 'SET_PLAYER_INFO';
export const SET_ROOM_STATE = 'SET_ROOM_STATE';
export const UPDATE_BOARD = 'UPDATE_BOARD';
export const GAME_OVER = 'GAME_OVER';
export const SET_NEXT_PIECES = 'SET_NEXT_PIECES';
export const UPDATE_SPECTRUMS = 'UPDATE_SPECTRUMS';
export const GAME_STARTED = 'GAME_STARTED';
export const GAME_ENDED = 'GAME_ENDED';
export const ADD_SCORE = 'ADD_SCORE';

import { movePiece, rotatePiece, hardDrop } from '../game/movement';
import { lockPiece, clearLines, calculateSpectrum, addPenaltyLines } from '../game/board';
import { TETROMINOES } from '../game/tetrominoes';


export const addScore = (linesCleared) => ({
  type: ADD_SCORE,
  payload: linesCleared
});

export const setPlayerInfo = (name, room, socketId) => ({
  type: SET_PLAYER_INFO,
  payload: { name, room, socketId }
});

export const setRoomState = (players, status, gravityMode) => ({
  type: SET_ROOM_STATE,
  payload: { players, status, gravityMode }
});

export const updateBoard = (board, currentPiece, nextPieces) => ({
  type: UPDATE_BOARD,
  payload: { board, currentPiece, nextPieces }
});

export const gameOver = () => ({
  type: GAME_OVER
});

export const setNextPieces = (pieces) => ({
  type: SET_NEXT_PIECES,
  payload: pieces
});

export const updateSpectrums = (players) => ({
  type: UPDATE_SPECTRUMS,
  payload: players
});

export const gameStarted = (players, status) => ({
  type: GAME_STARTED,
  payload: { players, status }
});

export const gameEnded = (players) => ({
  type: GAME_ENDED,
  payload: players
});

export const attemptMove = (dx, dy) => (dispatch, getState) => {
  const state = getState().game;
  if (!state.isPlaying || state.isGameOver || !state.currentPiece) return;

  const { x, y, valid } = movePiece(state.board, state.currentPiece.shape, state.currentPiece.x, state.currentPiece.y, dx, dy);
  
  if (valid) {
    dispatch(updateBoard(state.board, { ...state.currentPiece, x, y }, state.nextPieces));
  } else if (dy > 0) {
    dispatch(lockCurrentPiece());
  }
};

export const attemptRotate = () => (dispatch, getState) => {
  const state = getState().game;
  if (!state.isPlaying || state.isGameOver || !state.currentPiece) return;

  const newShape = rotatePiece(state.board, state.currentPiece.shape, state.currentPiece.x, state.currentPiece.y);
  if (newShape !== state.currentPiece.shape) {
    dispatch(updateBoard(state.board, { ...state.currentPiece, shape: newShape }, state.nextPieces));
  }
};

export const attemptHardDrop = () => (dispatch, getState) => {
  const state = getState().game;
  if (!state.isPlaying || state.isGameOver || !state.currentPiece) return;

  const dropY = hardDrop(state.board, state.currentPiece.shape, state.currentPiece.x, state.currentPiece.y);
  dispatch(updateBoard(state.board, { ...state.currentPiece, y: dropY }, state.nextPieces));
  dispatch(lockCurrentPiece());
};

const lockCurrentPiece = () => (dispatch, getState) => {
  const state = getState().game;
  const newBoardWithPiece = lockPiece(state.board, state.currentPiece.shape, state.currentPiece.x, state.currentPiece.y);
  const { newBoard, linesCleared } = clearLines(newBoardWithPiece);
  
  if (linesCleared > 0) {
    dispatch(addScore(linesCleared));
    if (linesCleared > 1) {
      dispatch({ type: 'EMIT_SEND_PENALTY', payload: linesCleared - 1 });
    }
  }

  const newSpectrum = calculateSpectrum(newBoard);
  dispatch({ type: 'EMIT_UPDATE_SPECTRUM', payload: newSpectrum });

  const nextPieces = [...state.nextPieces];
  const nextP = nextPieces.shift(); // Next piece shape

  if (nextPieces.length < 5) {
    dispatch({ type: 'EMIT_REQUEST_PIECES', payload: { startIndex: state.piecesDrawn, count: 5 } });
  }

  const newCurrentPiece = { shape: TETROMINOES[nextP.shape].shape, x: 3, y: 0 };
  
  const { isValidPosition } = require('../game/board');
  if (!isValidPosition(newBoard, newCurrentPiece.shape, newCurrentPiece.x, newCurrentPiece.y)) {
    dispatch(updateBoard(newBoard, null, nextPieces));
    dispatch(gameOver());
    dispatch({ type: 'EMIT_GAME_OVER' });
  } else {
    dispatch(updateBoard(newBoard, newCurrentPiece, nextPieces));
  }
};

export const applyPenalty = (linesCount) => (dispatch, getState) => {
  const state = getState().game;
  if (!state.isPlaying || state.isGameOver) return;

  let blocksPushedOut = false;
  for (let i = 0; i < linesCount; i++) {
    if (state.board[i] && state.board[i].some(cell => cell !== 0)) {
      blocksPushedOut = true;
      break;
    }
  }

  const newBoard = addPenaltyLines(state.board, linesCount);
  
  let newCurrentPiece = state.currentPiece;
  const { isValidPosition } = require('../game/board');
  if (newCurrentPiece) {
    let tempPiece = { ...newCurrentPiece };
    while (tempPiece.y >= 0 && !isValidPosition(newBoard, tempPiece.shape, tempPiece.x, tempPiece.y)) {
      tempPiece.y -= 1;
    }
    newCurrentPiece = tempPiece;
  }

  const newSpectrum = calculateSpectrum(newBoard);
  dispatch({ type: 'EMIT_UPDATE_SPECTRUM', payload: newSpectrum });

  const isGameOverNow = blocksPushedOut || (newCurrentPiece && !isValidPosition(newBoard, newCurrentPiece.shape, newCurrentPiece.x, newCurrentPiece.y));

  if (isGameOverNow) {
    dispatch(updateBoard(newBoard, null, state.nextPieces));
    dispatch(gameOver());
    dispatch({ type: 'EMIT_GAME_OVER' });
  } else {
    dispatch(updateBoard(newBoard, newCurrentPiece, state.nextPieces));
  }
};
