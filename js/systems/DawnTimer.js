import { CONFIG } from '../config.js';
import { clamp } from '../utils/math.js';

/**
 * Dawn countdown clock and progressive sunrise horizon lighting.
 */
export class DawnTimer {
  constructor() {
    this.duration = 120;
    this.remaining = 120;
  }

  reset(durationSeconds = 120) {
    this.duration = Math.max(10, durationSeconds);
    this.remaining = this.duration;
  }

  update(dt) {
    this.remaining = Math.max(0, this.remaining - dt);
    return {
      expired: this.remaining <= 0,
      remaining: this.remaining,
      progress: this.getProgress(),
      urgent: this.isUrgent(),
    };
  }

  getProgress() {
    return clamp(1 - this.remaining / this.duration, 0, 1);
  }

  isUrgent() {
    return this.remaining <= 20;
  }

  getFormattedTime() {
    const total = Math.ceil(this.remaining);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  /**
   * Renders a subtle rising amber/rose dawn glow behind the conservatory dome.
   */
  renderHorizonGlow(ctx) {
    const p = this.getProgress();
    if (p <= 0.15) return;

    const w = CONFIG.CANVAS.WIDTH;
    const h = CONFIG.CANVAS.HEIGHT;
    const intensity = clamp((p - 0.15) / 0.85, 0, 1);

    ctx.save();
    const grad = ctx.createLinearGradient(0, h * 0.35, 0, h - 84);
    grad.addColorStop(0, 'rgba(255, 168, 92, 0)');
    grad.addColorStop(0.65, `rgba(255, 154, 82, ${0.08 * intensity})`);
    grad.addColorStop(1, `rgba(255, 198, 118, ${0.22 * intensity})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, h * 0.35, w, h - 84 - h * 0.35);
    ctx.restore();
  }
}
