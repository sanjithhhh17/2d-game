import { CONFIG } from '../js/config.js';
import { clamp, lerp, normalizeAngle, angleDiff, degToRad, radToDeg, dist, TAU } from '../js/utils/math.js';
import { StateManager, GAME_STATES } from '../js/core/StateManager.js';
import { Game } from '../js/core/Game.js';
import { LEVELS } from '../js/levels/LevelConfig.js';

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Test failed: ${msg}`);
  }
}

// 1. Math utilities
assert(clamp(15, 0, 10) === 10 && clamp(-3, 0, 10) === 0, 'clamp bounds');
assert(lerp(10, 20, 0.5) === 15, 'lerp midpoint');
assert(Math.abs(normalizeAngle(-Math.PI) - Math.PI) < 1e-9, 'normalizeAngle negative');
assert(Math.abs(angleDiff(0.1, TAU - 0.1) + 0.2) < 1e-9, 'angleDiff shortest arc');
assert(Math.abs(degToRad(90) - Math.PI / 2) < 1e-9, 'degToRad');
assert(Math.abs(radToDeg(Math.PI) - 180) < 1e-9, 'radToDeg');
assert(dist(0, 0, 6, 8) === 10, 'dist 3-4-5');

// 2. Mock DOM / Canvas environment
const listeners = {};
globalThis.window = {
  devicePixelRatio: 2,
  addEventListener(type, fn) { listeners['win:' + type] = fn; },
  removeEventListener() {},
};
globalThis.performance = { now: () => 0 };
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};

const gradientMock = { addColorStop() {} };
const ctxMock = {
  setTransform() {}, save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, quadraticCurveTo() {},
  arc() {}, ellipse() {}, roundRect() {}, stroke() {}, fill() {}, fillRect() {}, fillText() {},
  drawImage() {}, setLineDash() {},
  createLinearGradient: () => gradientMock,
  createRadialGradient: () => gradientMock,
};
const canvasMock = {
  width: 0,
  height: 0,
  style: { cursor: 'default' },
  addEventListener(type, fn) { listeners['canvas:' + type] = fn; },
  removeEventListener() {},
  focus() {},
  getContext: () => ctxMock,
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 1280, height: 720 }),
};

// 3. StateManager tests
const sm = new StateManager();
assert(sm.isMenu(), 'starts in MENU');
sm.transitionTo(GAME_STATES.PLAYING, { level: 1 });
assert(sm.isPlaying() && sm.activeLevel === 1, 'enters PLAYING L1');
sm.transitionTo(GAME_STATES.PAUSED);
assert(sm.isPaused(), 'enters PAUSED');

// 4. Full Game end-to-end tests (Level 1 Victory, Level 2 Hazards & Restart)
const game = new Game(canvasMock);
game.init();
assert(canvasMock.width === 2560 && canvasMock.height === 1440, 'HiDPI 2x backing canvas');

// Start Level 1
game.startLevel(1);
assert(game.states.isPlaying() && game.tutorial.enabled, 'Level 1 enables tutorial');
assert(game.dawnTimer.duration === LEVELS[1].dawnSeconds, 'Level 1 dawn duration matches config');

// Rotate ring & balance beam
listeners['win:keydown']({ key: 'd' });
listeners['win:keydown']({ key: 'q' });
game.update(0.2);
listeners['win:keyup']({ key: 'd' });
listeners['win:keyup']({ key: 'q' });
assert(game.resources.energy < 100, 'ring rotation consumes energy');

// Complete Level 1 triangulation
game.triangulation.stars.forEach((s, i) => {
  game.astrolabe.rings[i].angle = s.targetAngle;
});
for (let i = 0; i < 25; i++) {
  if (game.states.is(GAME_STATES.VICTORY)) break;
  game.update(0.05);
}
assert(game.states.is(GAME_STATES.VICTORY), 'Level 1 reaches VICTORY');
game.render();

// Proceed to Level 2
game.dispatchAction({ type: 'NEXT_LEVEL' });
assert(game.states.isPlaying() && game.states.activeLevel === 2, 'Level 2 starts cleanly');
assert(game.spores.advancedAI === true && game.environment.stormIntensity > 0, 'Level 2 storm & AI active');

// Test spore purge & energy charge
game.resources.energy = 25;
assert(game.resources.useCharge() === true, 'Nectar charge restores energy');
assert(game.resources.energy > 50, 'Energy increased after nectar charge');

// Test instant restart
listeners['win:keydown']({ key: 'r' });
game.update(0.016);
listeners['win:keyup']({ key: 'r' });
assert(
  game.states.isPlaying() && game.dawnTimer.remaining > LEVELS[2].dawnSeconds - 0.05,
  'Instant restart resets Level 2'
);

game.render();
game.loop.stop();
print(`ALL_SUITE_TESTS_PASSED (${CONFIG.GAME_TITLE} v${CONFIG.VERSION})`);
