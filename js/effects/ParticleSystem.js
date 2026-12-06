import { clamp, TAU } from '../utils/math.js';

/**
 * Capped visual particle system for star locks, nectar surges,
 * and crystal danger sparks.
 */
export class ParticleSystem {
  constructor(maxParticles = 180) {
    this.maxParticles = maxParticles;
    this.particles = [];
    this.flashAlpha = 0;
    this.flashColor = '#ffffff';
  }

  clear() {
    this.particles.length = 0;
    this.flashAlpha = 0;
  }

  emitBurst(x, y, color, count = 14, speedRange = [40, 130], life = 0.65) {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      const a = Math.random() * TAU;
      const spd = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life,
        maxLife: life,
        size: 1.8 + Math.random() * 2.4,
        color,
      });
    }
  }

  triggerFlash(color = '#7cf3ff', alpha = 0.22) {
    this.flashColor = color;
    this.flashAlpha = alpha;
  }

  update(dt) {
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 0.75);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.max(0, 1 - 2.2 * dt);
      p.vy *= Math.max(0, 1 - 2.2 * dt);
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  render(ctx, width, height) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, TAU);
      ctx.fill();
    }

    if (this.flashAlpha > 0.005) {
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}
