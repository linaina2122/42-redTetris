import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Lobby from '../../../src/client/components/Lobby';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));

describe('Lobby Component', () => {
  it('renders form and handles input', () => {
    render(
      <BrowserRouter>
        <Lobby />
      </BrowserRouter>
    );

    expect(screen.getByText('Red Tetris')).toBeTruthy();
    
    const roomInput = screen.getByLabelText('Room Name');
    const nameInput = screen.getByLabelText('Player Name');
    const submitBtn = screen.getByText('Join Game');

    fireEvent.change(roomInput, { target: { value: 'room42' } });
    fireEvent.change(nameInput, { target: { value: 'matsa' } });
    
    expect(roomInput.value).toBe('room42');
    expect(nameInput.value).toBe('matsa');

    fireEvent.click(submitBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/room42/matsa', { state: { gravityMode: false } });
  });
});
