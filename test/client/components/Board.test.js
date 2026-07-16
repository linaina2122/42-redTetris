import React from 'react';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import Board from '../../../src/client/components/Board';
import { createEmptyBoard } from '../../../src/client/game/board';

const mockStore = configureStore([]);

describe('Board Component', () => {
  it('renders a 20x10 board with a piece', () => {
    const board = createEmptyBoard();
    board[19][0] = 1; // Existing block

    const store = mockStore({
      game: {
        board: board,
        currentPiece: { shape: [[2, 2], [2, 2]], x: 5, y: 0 }
      }
    });

    const { container } = render(
      <Provider store={store}>
        <Board />
      </Provider>
    );

    // Should have 200 cells
    const cells = container.querySelectorAll('.cell');
    expect(cells).toHaveLength(200);

    // Verify existing block rendered correctly
    const color1 = container.querySelectorAll('.cell-1');
    expect(color1).toHaveLength(1);

    // Verify current piece rendered correctly
    const color2 = container.querySelectorAll('.cell-2');
    expect(color2).toHaveLength(4);
  });
});
