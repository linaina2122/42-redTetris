import { socketMiddleware } from '../../../src/client/store/socketMiddleware';

// Mock socket.io-client
jest.mock('socket.io-client', () => {
  return jest.fn(() => ({
    on: jest.fn(),
    emit: jest.fn(),
    id: 'test_socket_id'
  }));
});

import io from 'socket.io-client';

describe('socketMiddleware', () => {
  let store;
  let next;
  let middleware;
  let socketInstance;

  beforeEach(() => {
    store = {
      dispatch: jest.fn(),
      getState: jest.fn(() => ({}))
    };
    next = jest.fn();
    middleware = socketMiddleware(store);
    
    // Call SOCKET_INIT to initialize the socket
    middleware(next)({
      type: 'SOCKET_INIT',
      payload: { room: 'r1', name: 'p1' }
    });
    
    const results = io.mock.results;
    socketInstance = results[results.length - 1].value;
  });

  it('initializes socket on SOCKET_INIT', () => {
    expect(io).toHaveBeenCalled();
    // Simulate connect event
    const connectCb = socketInstance.on.mock.calls.find(call => call[0] === 'connect')[1];
    connectCb();
    expect(socketInstance.emit).toHaveBeenCalledWith('join_room', { room: 'r1', name: 'p1' });
  });

  it('handles EMIT_START_GAME', () => {
    middleware(next)({ type: 'EMIT_START_GAME' });
    expect(socketInstance.emit).toHaveBeenCalledWith('start_game');
  });

  it('handles EMIT_REQUEST_PIECES', () => {
    middleware(next)({ type: 'EMIT_REQUEST_PIECES', payload: { count: 5 } });
    expect(socketInstance.emit).toHaveBeenCalledWith('request_pieces', { count: 5 });
  });

  it('handles EMIT_UPDATE_SPECTRUM', () => {
    middleware(next)({ type: 'EMIT_UPDATE_SPECTRUM', payload: [1,2,3] });
    expect(socketInstance.emit).toHaveBeenCalledWith('update_spectrum', { spectrum: [1,2,3] });
  });

  it('handles EMIT_GAME_OVER', () => {
    middleware(next)({ type: 'EMIT_GAME_OVER' });
    expect(socketInstance.emit).toHaveBeenCalledWith('game_over');
  });

  it('passes non-socket actions to next', () => {
    const action = { type: 'NORMAL_ACTION' };
    middleware(next)(action);
    expect(next).toHaveBeenCalledWith(action);
  });
});
