import { CONFIG } from '../config.js';
import { clamp, TAU } from '../utils/math.js';

/**
 * Tilting brass balance beam and fragile astral crystal payload physics.
 * The player counterbalances the beam with [Q]/[E] (or [Z]/[C]) or by
 * clicking the left/right arms of the beam.
 */
export class CrystalBeam {
  constructor(cx = CONFIG.CANVAS.WIDTH * 0.5, pivotY = 580) {
    this.cx = cx;
    this.pivotY = pivotY;
    this.halfLength = 178;
    this.maxAngle = 0.40;
    this.time = 0;

    this.reset();
  }

  reset(options = {}) {
    this.beamAngle = options.initialAngle ?? 0.03;
    this.beamVel = 0;
    this.crystalOffset = options.initialOffset ?? 0.04; // -1..1
    this.crystalVel = 0;

    this.gravitySlide = options.gravitySlide ?? 1.85;
    this.weightTorque = options.weightTorque ?? 1.45;
    this.playerTorque = options.playerTorque ?? 2.35;
    this.instability = options.instability ?? 0.25;
    this.damping = options.damping ?? 3.1;
    this.crystalDamping = options.crystalDamping ?? 1.6;

    this.shattered = false;
    this.externalTorque = 0;
  }

  applyTorque(torque) {
    this.externalTorque += torque;
  }

  /**
   * Update beam tilt & crystal sliding physics.
   * @returns {{ shattered: boolean, stability: number, danger: boolean }}
   */
  update(dt, input) {
    this.time += dt;
    if (this.shattered) {
      return { shattered: true, stability: 0, danger: true };
    }

    let control = 0;
    if (input) {
      if (input.anyDown(['q', 'z'])) control -= 1;
      if (input.anyDown(['e', 'c'])) control += 1;

      // Pointer click/hold on left or right arm of the beam
      const ptr = input.pointer;
      if (ptr.down && Math.abs(ptr.y - this.pivotY) < 48 && Math.abs(ptr.x - this.cx) <= this.halfLength + 30) {
        if (ptr.x < this.cx - 18) control -= 1;
        else if (ptr.x > this.cx + 18) control += 1;
      }
    }

    // Subtle organic conservatory draft / instability
    const draft =
      this.instability *
      (Math.sin(this.time * 1.35) * 0.65 + Math.cos(this.time * 2.4) * 0.35);

    const netTorque =
      control * this.playerTorque +
      this.crystalOffset * this.weightTorque +
      draft +
      this.externalTorque -
      this.beamAngle * 1.15 -
      this.beamVel * this.damping;

    this.externalTorque = 0;
    this.beamVel += netTorque * dt;
    this.beamAngle = clamp(this.beamAngle + this.beamVel * dt, -this.maxAngle, this.maxAngle);

    // Crystal slides downhill due to beam tilt
    const slideAccel = Math.sin(this.beamAngle) * this.gravitySlide - this.crystalVel * this.crystalDamping;
    this.crystalVel += slideAccel * dt;
    this.crystalOffset += this.crystalVel * dt;

    if (Math.abs(this.crystalOffset) >= 1.0) {
      this.crystalOffset = clamp(this.crystalOffset, -1.0, 1.0);
      this.shattered = true;
    }

    const stability = this.getStability();
    return {
      shattered: this.shattered,
      stability,
      danger: Math.abs(this.crystalOffset) > 0.72,
    };
  }

  getStability() {
    if (this.shattered) return 0;
    return clamp(1 - Math.abs(this.crystalOffset), 0, 1);
  }

  getCrystalWorldPosition() {
    const distAlong = this.crystalOffset * (this.halfLength - 18);
    return {
      x: this.cx + Math.cos(this.beamAngle) * distAlong,
      y: this.pivotY + Math.sin(this.beamAngle) * distAlong - 16,
    };
  }

  render(ctx) {
    ctx.save();

    // Pedestal fulcrum rooted on conservatory plinth
    ctx.fillStyle = '#25312a';
    ctx.strokeStyle = 'rgba(217, 184, 108, 0.55)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(this.cx - 28, this.pivotY + 56);
    ctx.lineTo(this.cx + 28, this.pivotY + 56);
    ctx.lineTo(this.cx + 10, this.pivotY + 4);
    ctx.lineTo(this.cx - 10, this.pivotY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tilting beam
    ctx.save();
    ctx.translate(this.cx, this.pivotY);
    ctx.rotate(this.beamAngle);

    // Safe/warning/danger track inlay
    const safeHalf = (this.halfLength - 18) * 0.45;
    const warnHalf = (this.halfLength - 18) * 0.72;

    ctx.fillStyle = '#332815';
    ctx.strokeStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-this.halfLength, -6, this.halfLength * 2, 12, 5);
    ctx.fill();
    ctx.stroke();

    // Safe center band
    ctx.fillStyle = 'rgba(75, 227, 172, 0.35)';
    ctx.fillRect(-safeHalf, -3, safeHalf * 2, 6);

    // Danger endcaps
    ctx.fillStyle = 'rgba(229, 107, 224, 0.5)';
    ctx.fillRect(-this.halfLength + 6, -3, this.halfLength - 6 - warnHalf, 6);
    ctx.fillRect(warnHalf, -3, this.halfLength - 6 - warnHalf, 6);

    // Crystal payload
    if (!this.shattered) {
      const crystalX = this.crystalOffset * (this.halfLength - 18);
      const danger = Math.abs(this.crystalOffset) > 0.72;
      const glowColor = danger ? '#ff7096' : CONFIG.PALETTE.CRYSTAL_CYAN;

      const aura = ctx.createRadialGradient(crystalX, -18, 3, crystalX, -18, 34);
      aura.addColorStop(0, glowColor);
      aura.addColorStop(0.45, danger ? 'rgba(255, 112, 150, 0.35)' : 'rgba(124, 243, 255, 0.32)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(crystalX, -18, 34, 0, TAU);
      ctx.fill();

      // Faceted hexagonal crystal
      ctx.fillStyle = danger ? '#ffd1df' : '#d8fbff';
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(crystalX, -36);
      ctx.lineTo(crystalX + 12, -22);
      ctx.lineTo(crystalX + 8, -6);
      ctx.lineTo(crystalX - 8, -6);
      ctx.lineTo(crystalX - 12, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Central brass pivot cap
    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.beginPath();
    ctx.arc(this.cx, this.pivotY, 8, 0, TAU);
    ctx.fill();

    ctx.restore();
  }
}
