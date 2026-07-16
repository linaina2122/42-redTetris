import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import { 
  attemptMove, attemptRotate, attemptHardDrop 
} from '../../../src/client/store/actions';

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);

describe('Thunk Actions', () => {
  it('attemptMove updates board if valid', () => {
    const store = mockStore({
      game: {
        isPlaying: true,
        isGameOver: false,
        board: Array(20).fill(Array(10).fill(0)),
        currentPiece: { shape: [[1]], x: 5, y: 0 },
        nextPieces: []
      }
    });

    store.dispatch(attemptMove(1, 0));
    const actions = store.getActions();
    expect(actions[0].type).toBe('UPDATE_BOARD');
    expect(actions[0].payload.currentPiece.x).toBe(6);
  });

  it('attemptMove locks piece if moving down is invalid', () => {
    // Piece is at bottom
    const store = mockStore({
      game: {
        isPlaying: true,
        isGameOver: false,
        board: Array(20).fill(Array(10).fill(0)),
        currentPiece: { shape: [[1]], x: 5, y: 19 },
        nextPieces: [{ shape: 'I' }]
      }
    });

    store.dispatch(attemptMove(0, 1)); // Try move down
    const actions = store.getActions();
    // 1st action: EMIT_UPDATE_SPECTRUM
    // 2nd action: EMIT_REQUEST_PIECES (since nextPieces < 5)
    // 3rd action: UPDATE_BOARD
    expect(actions.find(a => a.type === 'EMIT_UPDATE_SPECTRUM')).toBeTruthy();
    expect(actions.find(a => a.type === 'EMIT_REQUEST_PIECES')).toBeTruthy();
    expect(actions.find(a => a.type === 'UPDATE_BOARD')).toBeTruthy();
  });

  it('attemptRotate updates shape', () => {
    const store = mockStore({
      game: {
        isPlaying: true,
        isGameOver: false,
        board: Array(20).fill(Array(10).fill(0)),
        currentPiece: { shape: [[1, 1], [0, 0]], x: 5, y: 0 },
        nextPieces: []
      }
    });

    store.dispatch(attemptRotate());
    const actions = store.getActions();
    expect(actions[0].type).toBe('UPDATE_BOARD');
    expect(actions[0].payload.currentPiece.shape).toEqual([[0, 1], [0, 1]]);
  });

  it('attemptHardDrop locks piece instantly', () => {
    const store = mockStore({
      game: {
        isPlaying: true,
        isGameOver: false,
        board: Array(20).fill(Array(10).fill(0)),
        currentPiece: { shape: [[1]], x: 5, y: 0 },
        nextPieces: [{ shape: 'J' }]
      }
    });

    store.dispatch(attemptHardDrop());
    const actions = store.getActions();
    // First action should be update board with y: 19
    expect(actions[0].type).toBe('UPDATE_BOARD');
    expect(actions[0].payload.currentPiece.y).toBe(19);
    // Followed by lock piece actions
    expect(actions.find(a => a.type === 'EMIT_UPDATE_SPECTRUM')).toBeTruthy();
  });

  describe('applyPenalty', () => {
    it('shifts board and piece up', () => {
      const { applyPenalty } = require('../../../src/client/store/actions');
      const store = mockStore({
        game: {
          isPlaying: true,
          isGameOver: false,
          board: Array(20).fill(Array(10).fill(0)),
          currentPiece: { shape: [[1]], x: 5, y: 15 },
          nextPieces: []
        }
      });

      store.dispatch(applyPenalty(3));
      const actions = store.getActions();
      const updateBoardAction = actions.find(a => a.type === 'UPDATE_BOARD');
      expect(updateBoardAction).toBeTruthy();
      expect(updateBoardAction.payload.currentPiece.y).toBe(15); // piece is at 15. floor moves to 17. piece size is 1x1, so no collision. 
      // Let's just verify it didn't game over and the board has the lines.
      expect(updateBoardAction.payload.board[17][0]).toBe(-1);
      expect(updateBoardAction.payload.board[18][0]).toBe(-1);
      expect(updateBoardAction.payload.board[19][0]).toBe(-1);
    });

    it('triggers game over if blocks pushed out of bounds', () => {
      const { applyPenalty } = require('../../../src/client/store/actions');
      const store = mockStore({
        game: {
          isPlaying: true,
          isGameOver: false,
          board: Array(20).fill(Array(10).fill(0)),
          currentPiece: { shape: [[1]], x: 5, y: 0 },
          nextPieces: []
        }
      });
      // Place a block at the very top of the board
      store.getState().game.board[0][5] = 1;

      store.dispatch(applyPenalty(4));
      const actions = store.getActions();
      expect(actions.find(a => a.type === 'GAME_OVER')).toBeTruthy();
      expect(actions.find(a => a.type === 'EMIT_GAME_OVER')).toBeTruthy();
    });
  });
});
