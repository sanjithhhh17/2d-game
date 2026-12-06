import { CONFIG } from '../config.js';

/**
 * RequestAnimationFrame loop with delta-time clamping and FPS telemetry.
 */
export class GameLoop {
  constructor(onUpdate, onRender) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;

    this.running = false;
    this.rafId = null;
    this.lastTime = 0;

    this.fps = 60;
    this._frameCounter = 0;
    this._fpsTimer = 0;

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  /**
   * Reset timestamp after tab visibility changes or pauses to avoid dt spikes.
   */
  resetClock() {
    this.lastTime = performance.now();
  }

  _tick(now) {
    if (!this.running) return;

    const rawDt = Math.max(0, (now - this.lastTime) / 1000);
    this.lastTime = now;

    const dt = Math.min(rawDt, CONFIG.LOOP.MAX_DT);

    this._frameCounter += 1;
    this._fpsTimer += rawDt;
    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._frameCounter / this._fpsTimer);
      this._frameCounter = 0;
      this._fpsTimer = 0;
    }

    this.onUpdate(dt);
    this.onRender();

    this.rafId = requestAnimationFrame(this._tick);
  }
}
