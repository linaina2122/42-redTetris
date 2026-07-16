const Player = require('../../../src/server/models/Player');

describe('Player Class', () => {
  it('should initialize with correct default values', () => {
    const player = new Player('socket123', 'John', 'room1');
    expect(player.id).toBe('socket123');
    expect(player.name).toBe('John');
    expect(player.room).toBe('room1');
    expect(player.isHost).toBe(false);
    expect(player.spectrum).toEqual(Array.from(Array(20), () => new Array(10).fill(0)));
    expect(player.isReady).toBe(false);
    expect(player.gameOver).toBe(false);
  });

  it('setHost should change isHost status', () => {
    const player = new Player('s1', 'P1', 'r1');
    player.setHost(true);
    expect(player.isHost).toBe(true);
  });

  it('setReady should change isReady status', () => {
    const player = new Player('s1', 'P1', 'r1');
    player.setReady(true);
    expect(player.isReady).toBe(true);
  });

  it('updateSpectrum should update the spectrum array', () => {
    const player = new Player('s1', 'P1', 'r1');
    const newSpectrum = Array.from(Array(20), () => new Array(10).fill(1));
    player.updateSpectrum(newSpectrum);
    expect(player.spectrum).toEqual(newSpectrum);
  });
});
