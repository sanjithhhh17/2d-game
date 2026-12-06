import { CONFIG } from '../config.js';
import { CanvasScaler } from '../engine/CanvasScaler.js';
import { GameLoop } from '../engine/GameLoop.js';
import { ConservatoryEnvironment } from '../world/ConservatoryEnvironment.js';
import { TAU } from '../utils/math.js';

/**
 * Root game coordinator. Subsequent phases register states, input,
 * astrolabe, physics, spore, audio, and HUD modules onto this instance.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.scaler = new CanvasScaler(canvas);
    this.ctx = this.scaler.ctx;

    this.width = CONFIG.CANVAS.WIDTH;
    this.height = CONFIG.CANVAS.HEIGHT;
    this.elapsed = 0;

    this.environment = new ConservatoryEnvironment(this.width, this.height);

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );
  }

  init() {
    this.scaler.resize();
    this.loop.start();
  }

  handleResize() {
    this.scaler.resize();
  }

  handleVisibilityChange(hidden) {
    if (!hidden) {
      this.loop.resetClock();
    }
  }

  update(dt) {
    this.elapsed += dt;
    this.environment.update(dt);
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    this.environment.render(ctx);
    this._renderFoundationEmblem(ctx, w / 2, h / 2 - 45);
    this._renderHeaderOverlay(ctx, w, h);
    ctx.restore();
  }

  _renderFoundationEmblem(ctx, cx, cy) {
    const radii = [185, 138, 92];
    const speeds = [0.14, -0.22, 0.34];

    ctx.save();
    ctx.translate(cx, cy);

    radii.forEach((radius, idx) => {
      ctx.save();
      ctx.rotate(this.elapsed * speeds[idx]);

      ctx.strokeStyle = idx === 1 ? CONFIG.PALETTE.BRASS_LIGHT : CONFIG.PALETTE.BRASS_MID;
      ctx.lineWidth = idx === 0 ? 3 : 2;
      ctx.globalAlpha = 0.72 - idx * 0.1;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.stroke();

      // Delicate cardinal botanical nodes on each guide ring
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

    // Central starlight seed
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

  _renderHeaderOverlay(ctx, w, h) {
    ctx.textAlign = 'center';

    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '600 34px "Palatino Linotype", "Book Antiqua", Georgia, serif';
    ctx.fillText(CONFIG.GAME_TITLE, w / 2, h - 118);

    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '15px "Palatino Linotype", Georgia, serif';
    ctx.fillText(CONFIG.PHASE, w / 2, h - 84);

    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `v${CONFIG.VERSION}  |  ${this.width}x${this.height} @ ${this.scaler.dpr.toFixed(1)}x DPR  |  ${this.loop.fps} FPS`,
      24,
      h - 22
    );
  }
}
