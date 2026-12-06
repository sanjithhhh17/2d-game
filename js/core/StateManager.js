/**
 * Game state identifiers and transition manager.
 */
export const GAME_STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  VICTORY: 'VICTORY',
  GAME_OVER: 'GAME_OVER',
};

export class StateManager {
  constructor(initialState = GAME_STATES.MENU) {
    this.currentState = initialState;
    this.previousState = null;
    this.activeLevel = 1;
    this.stateElapsed = 0;
    this.outcome = null;
    this.listeners = new Set();
  }

  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  transitionTo(nextState, payload = {}) {
    if (!Object.values(GAME_STATES).includes(nextState)) {
      throw new Error(`Invalid game state: ${nextState}`);
    }

    const prev = this.currentState;
    this.previousState = prev;
    this.currentState = nextState;
    this.stateElapsed = 0;

    if (typeof payload.level === 'number') {
      this.activeLevel = payload.level;
    }
    if (payload.outcome !== undefined) {
      this.outcome = payload.outcome;
    } else if (nextState === GAME_STATES.PLAYING && prev !== GAME_STATES.PAUSED) {
      this.outcome = null;
    }

    for (const listener of this.listeners) {
      listener(nextState, prev, payload);
    }
  }

  update(dt) {
    this.stateElapsed += dt;
  }

  is(state) {
    return this.currentState === state;
  }

  isMenu() {
    return this.currentState === GAME_STATES.MENU;
  }

  isPlaying() {
    return this.currentState === GAME_STATES.PLAYING;
  }

  isPaused() {
    return this.currentState === GAME_STATES.PAUSED;
  }

  isTerminal() {
    return (
      this.currentState === GAME_STATES.VICTORY ||
      this.currentState === GAME_STATES.GAME_OVER
    );
  }
}
