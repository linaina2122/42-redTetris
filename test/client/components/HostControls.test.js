import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import HostControls from '../../../src/client/components/HostControls';

const mockStore = configureStore([]);

describe('HostControls Component', () => {
  it('shows waiting message for non-host', () => {
    const store = mockStore({
      player: { isHost: false },
      room: { status: 'LOBBY', players: [] },
      game: { isPlaying: false }
    });

    render(
      <Provider store={store}>
        <HostControls />
      </Provider>
    );
    expect(screen.getByText('Waiting for host to start...')).toBeTruthy();
  });

  it('shows start button for host', () => {
    const store = mockStore({
      player: { isHost: true },
      room: { status: 'LOBBY', players: [] },
      game: { isPlaying: false }
    });

    render(
      <Provider store={store}>
        <HostControls />
      </Provider>
    );
    
    const startBtn = screen.getByText('Start Game');
    expect(startBtn).toBeTruthy();
    
    fireEvent.click(startBtn);
    const actions = store.getActions();
    expect(actions[0].type).toBe('EMIT_START_GAME');
  });

  it('shows running message when playing', () => {
    const store = mockStore({
      player: { isHost: true },
      room: { status: 'PLAYING', players: [] },
      game: { isPlaying: true }
    });

    render(
      <Provider store={store}>
        <HostControls />
      </Provider>
    );
    
    expect(screen.getByText('Game is running...')).toBeTruthy();
  });
});
