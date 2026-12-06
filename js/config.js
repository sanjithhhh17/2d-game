/**
 * Central configuration and visual/gameplay constants for Pressed-Flora Astrolabe.
 */
export const CONFIG = {
  GAME_TITLE: 'Pressed-Flora Astrolabe',
  VERSION: '0.19.0',
  PHASE: 'Phase 19 — Testing & Optimization',

  // Virtual 16:9 coordinate space rendered by Canvas 2D
  CANVAS: {
    WIDTH: 1280,
    HEIGHT: 720,
    MAX_DPR: 2,
  },

  LOOP: {
    MAX_DT: 0.05, // Cap delta time at 50ms to prevent simulation spikes
  },

  PALETTE: {
    BG_TOP: '#050b0e',
    BG_MID: '#091614',
    BG_BOTTOM: '#0c1f18',
    BRASS_DARK: '#4c3a1a',
    BRASS_MID: '#9e7c38',
    BRASS_LIGHT: '#e2c175',
    TEXT_PRIMARY: '#f3ebd8',
    TEXT_MUTED: '#9eb3a8',
    STARLIGHT: '#bce7ff',
    FLORA_GLOW: '#4be3ac',
    CRYSTAL_CYAN: '#7cf3ff',
    SPORE_MAGENTA: '#e56be0',
  },
};
