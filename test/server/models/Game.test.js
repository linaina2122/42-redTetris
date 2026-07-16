const Game = require('../../../src/server/models/Game');
const Player = require('../../../src/server/models/Player');

describe('Game Class', () => {
  let game;
  let player1;
  let player2;

  beforeEach(() => {
    game = new Game('room1');
    player1 = new Player('s1', 'P1', 'room1');
    player2 = new Player('s2', 'P2', 'room1');
  });

  it('should initialize correctly', () => {
    expect(game.name).toBe('room1');
    expect(game.players).toEqual([]);
    expect(game.status).toBe('LOBBY');
  });

  it('addPlayer should add player and set first as host', () => {
    game.addPlayer(player1);
    expect(game.players).toHaveLength(1);
    expect(player1.isHost).toBe(true);

    game.addPlayer(player2);
    expect(game.players).toHaveLength(2);
    expect(player2.isHost).toBe(false);
  });

  it('removePlayer should remove player and reassign host if needed', () => {
    game.addPlayer(player1);
    game.addPlayer(player2);
    
    const removed = game.removePlayer('s1');
    expect(removed).toBe(player1);
    expect(game.players).toHaveLength(1);
    
    expect(player2.isHost).toBe(true);
  });

  it('getPlayer should return the correct player', () => {
    game.addPlayer(player1);
    expect(game.getPlayer('s1')).toBe(player1);
    expect(game.getPlayer('invalid')).toBeUndefined();
  });

  it('startGame should reset state and generate pieces', () => {
    game.addPlayer(player1);
    player1.spectrum = [1, 1, 1];
    
    game.startGame();
    expect(game.status).toBe('PLAYING');
    expect(game.pieceSequence.length).toBe(7); 
    expect(player1.spectrum).toEqual(Array.from(Array(20), () => new Array(10).fill(0)));
    expect(player1.gameOver).toBe(false);
  });

  it('getPieces should return identical pieces for same indices and generate more if needed', () => {
    game.startGame(); 
    const p1Pieces = game.getPieces(0, 5);
    expect(p1Pieces).toHaveLength(5);
    
    const p2Pieces = game.getPieces(0, 5);
    expect(p1Pieces).toEqual(p2Pieces);

    const morePieces = game.getPieces(5, 5); // Needs indices 5-9 (10 total), currently has 7
    expect(morePieces).toHaveLength(5);
    expect(game.pieceSequence.length).toBeGreaterThanOrEqual(10);
  });

  it('checkEndGame should return true for solo player when gameOver is true', () => {
    game.addPlayer(player1);
    game.startGame();
    expect(game.checkEndGame()).toBe(false);

    player1.gameOver = true;
    expect(game.checkEndGame()).toBe(true);
    expect(game.status).toBe('FINISHED');
  });

  it('checkEndGame should return true for multiplayer when <= 1 players alive', () => {
    game.addPlayer(player1);
    game.addPlayer(player2);
    game.startGame();
    
    player1.gameOver = true;
    expect(game.checkEndGame()).toBe(true); // Player 2 is the only one alive
    expect(game.status).toBe('FINISHED');
  });
});
