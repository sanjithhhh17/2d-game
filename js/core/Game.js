import { CONFIG } from '../config.js';
import { CanvasScaler } from '../engine/CanvasScaler.js';
import { GameLoop } from '../engine/GameLoop.js';
import { StateManager, GAME_STATES } from './StateManager.js';
import { ConservatoryEnvironment } from '../world/ConservatoryEnvironment.js';
import { MenuOverlay } from '../ui/MenuOverlay.js';
import { TAU } from '../utils/math.js';

/**
 * Root game coordinator managing the loop, state machine, environment,
 * overlays, and subsystem lifecycle.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.scaler = new CanvasScaler(canvas);
    this.ctx = this.scaler.ctx;

    this.width = CONFIG.CANVAS.WIDTH;
    this.height = CONFIG.CANVAS.HEIGHT;
    this.elapsed = 0;

    this.states = new StateManager(GAME_STATES.MENU);
    this.environment = new ConservatoryEnvironment(this.width, this.height);
    this.menuOverlay = new MenuOverlay();

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );

    this._onMouseMove = this._onMouseMove.bind(this);
    this._onClick = this._onClick.bind(this);
    this._onKeyDown = this._onKeyDown.bind(this);
  }

  init() {
    this.scaler.resize();
    this._bindEvents();
    this.loop.start();
  }

  _bindEvents() {
    if (typeof this.canvas.addEventListener === 'function') {
      this.canvas.addEventListener('mousemove', this._onMouseMove);
      this.canvas.addEventListener('click', this._onClick);
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', this._onKeyDown);
    }
  }

  _onMouseMove(e) {
    const pt = this.scaler.clientToVirtual(e.clientX, e.clientY);
    const hovered = this.menuOverlay.updateHover(pt.x, pt.y);
    if (this.canvas.style) {
      this.canvas.style.cursor = hovered ? 'pointer' : 'default';
    }
  }

  _onClick(e) {
    const pt = this.scaler.clientToVirtual(e.clientX, e.clientY);
    const action = this.menuOverlay.handleClick(pt.x, pt.y);
    if (action) {
      this.dispatchAction(action);
    }
  }

  _onKeyDown(e) {
    const key = e.key.toLowerCase();

    if (this.states.isMenu()) {
      if (key === '1') this.startLevel(1);
      else if (key === '2') this.startLevel(2);
      else if (key === 'g') this.menuOverlay.showGuide = !this.menuOverlay.showGuide;
      return;
    }

    if (this.states.isPlaying()) {
      if (key === 'p' || key === 'escape') {
        this.states.transitionTo(GAME_STATES.PAUSED);
      } else if (key === 'r') {
        this.restartLevel();
      }
      return;
    }

    if (this.states.isPaused()) {
      if (key === 'p' || key === 'escape') {
        this.states.transitionTo(GAME_STATES.PLAYING);
      } else if (key === 'r') {
        this.restartLevel();
      }
      return;
    }

    if (this.states.isTerminal() && key === 'r') {
      this.restartLevel();
    }
  }

  dispatchAction(action) {
    switch (action.type) {
      case 'START_LEVEL':
        this.startLevel(action.level);
        break;
      case 'TOGGLE_GUIDE':
        this.menuOverlay.showGuide = !this.menuOverlay.showGuide;
        break;
      case 'RESUME':
        this.states.transitionTo(GAME_STATES.PLAYING);
        break;
      case 'RESTART':
        this.restartLevel();
        break;
      case 'RETURN_MENU':
        this.menuOverlay.showGuide = false;
        this.states.transitionTo(GAME_STATES.MENU);
        break;
      default:
        break;
    }
  }

  startLevel(levelNumber) {
    this.menuOverlay.showGuide = false;
    this.states.transitionTo(GAME_STATES.PLAYING, { level: levelNumber });
  }

  restartLevel() {
    this.startLevel(this.states.activeLevel);
  }

  handleResize() {
    this.scaler.resize();
  }

  handleVisibilityChange(hidden) {
    if (!hidden) {
      this.loop.resetClock();
    } else if (this.states.isPlaying()) {
      this.states.transitionTo(GAME_STATES.PAUSED);
    }
  }

  update(dt) {
    this.states.update(dt);

    if (!this.states.isPaused()) {
      this.elapsed += dt;
      this.environment.update(dt);
    }
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    this.environment.render(ctx);

    if (this.states.isMenu()) {
      this._renderFoundationEmblem(ctx, w / 2, h / 2 - 45, 0.42);
    } else {
      this._renderFoundationEmblem(ctx, w / 2, h / 2 - 45, 0.9);
      this._renderActiveStageBanner(ctx, w, h);
    }

    if (!this.states.isPlaying()) {
      this.menuOverlay.render(
        ctx,
        this.states.currentState,
        this.states.activeLevel,
        this.elapsed,
        this.states.outcome
      );
    }

    this._renderFooterTelemetry(ctx, w, h);
    ctx.restore();
  }

  _renderFoundationEmblem(ctx, cx, cy, opacityScale = 1) {
    const radii = [185, 138, 92];
    const speeds = [0.14, -0.22, 0.34];

    ctx.save();
    ctx.translate(cx, cy);

    radii.forEach((radius, idx) => {
      ctx.save();
      ctx.rotate(this.elapsed * speeds[idx]);

      ctx.strokeStyle = idx === 1 ? CONFIG.PALETTE.BRASS_LIGHT : CONFIG.PALETTE.BRASS_MID;
      ctx.lineWidth = idx === 0 ? 3 : 2;
      ctx.globalAlpha = (0.72 - idx * 0.1) * opacityScale;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const angle = (i * TAU) / 4;
        const nx = Math.cos(angle) * radius;
        const ny = Math.sin(angle) * radius;
        ctx.fillStyle = i === 0 ? CONFIG.PALETTE.FLORA_GLOW : CONFIG.PALETTE.BRASS_LIGHT;
        ctx.beginPath();
        ctx.arc(nx, ny, i === 0 ? 4.5 : 2.5, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    });

    ctx.globalAlpha = opacityScale;
    const coreGlow = ctx.createRadialGradient(0, 0, 2, 0, 0, 32);
    coreGlow.addColorStop(0, CONFIG.PALETTE.STARLIGHT);
    coreGlow.addColorStop(0.45, 'rgba(124, 243, 255, 0.35)');
    coreGlow.addColorStop(1, 'rgba(124, 243, 255, 0)');
    ctx.fillStyle = coreGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  _renderActiveStageBanner(ctx, w, h) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '600 18px "Palatino Linotype", Georgia, serif';
    const label =
      this.states.activeLevel === 1
        ? 'Level 1 — Tutorial Conservatory'
        : 'Level 2 — High-Pressure Finale';
    ctx.fillText(label, w / 2, 46);

    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('[P / Esc] Pause   •   [R] Instant Restart', w / 2, h - 48);
    ctx.restore();
  }

  _renderFooterTelemetry(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `v${CONFIG.VERSION}  |  ${this.states.currentState}  |  ${this.loop.fps} FPS`,
      24,
      h - 22
    );
    ctx.restore();
  }
}
