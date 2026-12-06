import { TAU, angleDiff, clamp, normalizeAngle } from '../utils/math.js';

/**
 * Manages the 3 celestial star bearings, alignment tolerances, lock-in
 * progression, and constellation triangulation visuals.
 */
export class TriangulationSystem {
  constructor() {
    this.time = 0;
    this.tolerance = 0.14; // ~8 degrees
    this.lockRate = 1.4;   // progress/sec while aligned
    this.decayRate = 0.65; // progress/sec when misaligned
    this.stars = [];
    this.reset();
  }

  reset(options = {}) {
    const angles = options.targetAngles || [5.25, 0.85, 3.65];
    this.tolerance = options.tolerance ?? 0.14;
    this.lockRate = options.lockRate ?? 1.4;
    this.decayRate = options.decayRate ?? 0.65;

    const defs = [
      { name: 'Vega-Flora', color: '#4be3ac', skyRadius: 270 },
      { name: 'Sol-Petalis', color: '#e2c175', skyRadius: 252 },
      { name: 'Cygnus-Dew', color: '#7cf3ff', skyRadius: 235 },
    ];

    this.stars = defs.map((def, i) => ({
      index: i,
      name: def.name,
      color: def.color,
      skyRadius: def.skyRadius,
      targetAngle: normalizeAngle(angles[i] ?? 0),
      aligned: false,
      locked: false,
      lockProgress: 0,
      errorRad: Math.PI,
    }));
  }

  /**
   * Update alignment & lock-in progress against astrolabe rings.
   * @returns {{ lockedCount: number, newlyLocked: number[], allLocked: boolean }}
   */
  update(dt, astrolabe) {
    this.time += dt;
    const newlyLocked = [];

    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      const ring = astrolabe.rings[i];
      const diff = Math.abs(angleDiff(ring.angle, star.targetAngle));
      star.errorRad = diff;

      if (star.locked) {
        ring.locked = true;
        ring.lockProgress = 1;
        continue;
      }

      star.aligned = diff <= this.tolerance;
      if (star.aligned) {
        star.lockProgress = clamp(star.lockProgress + this.lockRate * dt, 0, 1);
        if (star.lockProgress >= 1) {
          star.locked = true;
          ring.locked = true;
          ring.angle = star.targetAngle;
          newlyLocked.push(i);
        }
      } else {
        star.lockProgress = clamp(star.lockProgress - this.decayRate * dt, 0, 1);
      }

      ring.lockProgress = star.lockProgress;
    }

    const lockedCount = this.getLockedCount();
    return {
      lockedCount,
      newlyLocked,
      allLocked: lockedCount === this.stars.length,
    };
  }

  getLockedCount() {
    let count = 0;
    for (const s of this.stars) {
      if (s.locked) count++;
    }
    return count;
  }

  isComplete() {
    return this.getLockedCount() === this.stars.length;
  }

  render(ctx, astrolabe) {
    const cx = astrolabe.cx;
    const cy = astrolabe.cy;

    ctx.save();

    // Draw triangulation constellation lines between locked stars
    const lockedPts = this.stars
      .filter((s) => s.locked)
      .map((s) => ({
        x: cx + Math.cos(s.targetAngle) * s.skyRadius,
        y: cy + Math.sin(s.targetAngle) * s.skyRadius,
      }));

    if (lockedPts.length >= 2) {
      ctx.strokeStyle =
        lockedPts.length === 3 ? 'rgba(124, 243, 255, 0.72)' : 'rgba(75, 227, 172, 0.42)';
      ctx.lineWidth = lockedPts.length === 3 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(lockedPts[0].x, lockedPts[0].y);
      for (let i = 1; i < lockedPts.length; i++) {
        ctx.lineTo(lockedPts[i].x, lockedPts[i].y);
      }
      if (lockedPts.length === 3) {
        ctx.closePath();
      }
      ctx.stroke();
    }

    // Draw each star bearing beacon & sightline
    for (const star of this.stars) {
      const ring = astrolabe.rings[star.index];
      const sx = cx + Math.cos(star.targetAngle) * star.skyRadius;
      const sy = cy + Math.sin(star.targetAngle) * star.skyRadius;

      // Dashed target bearing guide from ring to star
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = star.locked
        ? star.color
        : star.aligned
          ? 'rgba(255, 255, 255, 0.65)'
          : 'rgba(217, 184, 108, 0.24)';
      ctx.lineWidth = star.locked ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(star.targetAngle) * ring.radius,
        cy + Math.sin(star.targetAngle) * ring.radius
      );
      ctx.lineTo(sx, sy);
      ctx.stroke();
      ctx.restore();

      // Current ring pointer beam
      if (!star.locked) {
        const rx = cx + Math.cos(ring.angle) * (ring.radius + 32);
        const ry = cy + Math.sin(ring.angle) * (ring.radius + 32);
        ctx.strokeStyle = star.aligned ? star.color : 'rgba(243, 235, 216, 0.25)';
        ctx.lineWidth = star.aligned ? 2 : 1;
        ctx.beginPath();
        ctx.moveTo(
          cx + Math.cos(ring.angle) * ring.radius,
          cy + Math.sin(ring.angle) * ring.radius
        );
        ctx.lineTo(rx, ry);
        ctx.stroke();
      }

      // Star halo & 4-point celestial flare
      const pulse = 0.85 + 0.15 * Math.sin(this.time * 3.2 + star.index);
      const glowRadius = star.locked ? 34 : star.aligned ? 26 : 18;
      const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, glowRadius);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, star.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, glowRadius * pulse, 0, TAU);
      ctx.fill();

      // Lock-in progress arc around star
      if (star.lockProgress > 0 && !star.locked) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 15, -Math.PI * 0.5, -Math.PI * 0.5 + star.lockProgress * TAU);
        ctx.stroke();
      }

      // 4-point star diamond
      const arm = star.locked ? 11 : 8;
      ctx.fillStyle = star.locked ? '#ffffff' : star.color;
      ctx.beginPath();
      ctx.moveTo(sx, sy - arm);
      ctx.lineTo(sx + 2.5, sy - 2.5);
      ctx.lineTo(sx + arm, sy);
      ctx.lineTo(sx + 2.5, sy + 2.5);
      ctx.lineTo(sx, sy + arm);
      ctx.lineTo(sx - 2.5, sy + 2.5);
      ctx.lineTo(sx - arm, sy);
      ctx.lineTo(sx - 2.5, sy - 2.5);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}
