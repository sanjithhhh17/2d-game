import { Game } from './core/Game.js';

/**
 * Application entry point.
 */
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  if (!canvas) {
    throw new Error('Could not find #gameCanvas element.');
  }

  const game = new Game(canvas);
  game.init();

  window.addEventListener('resize', () => game.handleResize());
  document.addEventListener('visibilitychange', () => {
    game.handleVisibilityChange(document.hidden);
  });

  // Expose instance for inspection during development & testing
  window.__PFA_GAME__ = game;
});
