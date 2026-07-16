import rootReducer from '../../../src/client/store/reducers';
import {
  setPlayerInfo,
  setRoomState,
  updateBoard,
  gameOver,
  setNextPieces,
  updateSpectrums,
  gameStarted,
  gameEnded,
  addScore
} from '../../../src/client/store/actions';

describe('Redux Reducers', () => {
  it('should initialize state', () => {
    const state = rootReducer(undefined, {});
    expect(state.player.name).toBe('');
    expect(state.room.status).toBe('LOBBY');
    expect(state.game.score).toBe(0);
    expect(state.game.level).toBe(1);
    expect(state.game.isPlaying).toBe(false);
  });

  it('should handle SET_PLAYER_INFO', () => {
    const action = setPlayerInfo('Player1', 'Room1', 's123');
    const state = rootReducer(undefined, action);
    expect(state.player.name).toBe('Player1');
    expect(state.player.socketId).toBe('s123');
  });

  it('should handle SET_ROOM_STATE and update isHost', () => {
    let state = rootReducer(undefined, setPlayerInfo('P1', 'R1', 's1'));
    const action = setRoomState([{ id: 's1', isHost: true }], 'LOBBY');
    state = rootReducer(state, action);
    expect(state.room.players).toHaveLength(1);
    expect(state.player.isHost).toBe(true);
  });

  it('should handle GAME_STARTED', () => {
    const action = gameStarted([], 'PLAYING');
    const state = rootReducer(undefined, action);
    expect(state.room.status).toBe('PLAYING');
    expect(state.game.isPlaying).toBe(true);
  });

  it('should handle UPDATE_BOARD', () => {
    const action = updateBoard([[]], { shape: [[1]] }, [{ shape: 'I' }]);
    const state = rootReducer(undefined, action);
    expect(state.game.board).toEqual([[]]);
    expect(state.game.currentPiece.shape).toEqual([[1]]);
  });

  it('should handle SET_NEXT_PIECES', () => {
    // Should pop first piece to currentPiece if current is null
    const action = setNextPieces([{ shape: 'I' }, { shape: 'J' }]);
    const state = rootReducer(undefined, action);
    expect(state.game.currentPiece.shape).toEqual(
      [[0, 1, 0, 0],
       [0, 1, 0, 0],
       [0, 1, 0, 0],
       [0, 1, 0, 0]]
    );
    expect(state.game.nextPieces).toHaveLength(1);
  });

  it('should handle GAME_OVER', () => {
    const action = gameOver();
    const state = rootReducer(undefined, action);
    expect(state.game.isGameOver).toBe(true);
    expect(state.game.isPlaying).toBe(false);
  });

  it('should handle ADD_SCORE', () => {
    // 1 line = 100 points
    let state = rootReducer(undefined, addScore(1));
    expect(state.game.score).toBe(100);
    // 4 lines = 800 points
    state = rootReducer(state, addScore(4));
    expect(state.game.score).toBe(900);
    expect(state.game.level).toBe(2); // 900 / 500 = 1 + 1 = 2
  });

  it('should handle UPDATE_SPECTRUMS', () => {
    const action = updateSpectrums([{ id: 's1', spectrum: [1,2] }]);
    const state = rootReducer(undefined, action);
    expect(state.room.players[0].spectrum).toEqual([1,2]);
  });

  it('should handle GAME_ENDED', () => {
    const action = gameEnded([]);
    const state = rootReducer(undefined, action);
    expect(state.room.status).toBe('LOBBY');
    expect(state.game.isPlaying).toBe(false);
  });
});
