import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import Spectrum from '../../../src/client/components/Spectrum';

const mockStore = configureStore([]);

describe('Spectrum Component', () => {
  it('renders opponents and their spectrums', () => {
    const store = mockStore({
      player: { socketId: 's1' },
      room: {
        players: [
          { id: 's1', name: 'Me', spectrum: Array(20).fill(Array(10).fill(0)), gameOver: false },
          { id: 's2', name: 'Opponent1', spectrum: Array(20).fill(Array(10).fill(1)), gameOver: true }
        ]
      }
    });

    const { container } = render(
      <Provider store={store}>
        <Spectrum />
      </Provider>
    );

    expect(screen.queryByText('Waiting for players...')).toBeNull();
    expect(screen.getByText('Opponent1 (GAME OVER)')).toBeTruthy();
    expect(screen.queryByText('Me')).toBeNull(); // Should not render self

    const cells = container.querySelectorAll('.spectrum-cell');
    expect(cells).toHaveLength(200);
    expect(cells[0].className).toContain('cell-1');
  });

  it('renders waiting message when no opponents', () => {
    const store = mockStore({
      player: { socketId: 's1' },
      room: {
        players: [
          { id: 's1', name: 'Me', spectrum: Array(20).fill(Array(10).fill(0)), gameOver: false }
        ]
      }
    });

    render(
      <Provider store={store}>
        <Spectrum />
      </Provider>
    );

    expect(screen.getByText('Waiting for players...')).toBeTruthy();
  });
});
