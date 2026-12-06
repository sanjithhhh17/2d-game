import { CONFIG } from '../config.js';

/**
 * Progressive, non-intrusive tutorial prompts for Level 1.
 */
export class TutorialGuide {
  constructor() {
    this.reset();
  }

  reset(enabled = true) {
    this.enabled = enabled;
    this.step = 0;
    this.stepTimer = 0;
    this.hasRotated = false;
    this.hasBalanced = false;
    this.hasPurgedOrCharged = false;
  }

  update(dt, { rotatedRadians, lockedCount, beamControlled, sporesPurged, chargesUsed }) {
    if (!this.enabled) return;
    this.stepTimer += dt;

    if (rotatedRadians > 0.15) this.hasRotated = true;
    if (beamControlled) this.hasBalanced = true;
    if (sporesPurged > 0 || chargesUsed > 0) this.hasPurgedOrCharged = true;

    if (this.step === 0 && (this.hasRotated && (this.stepTimer > 4 || lockedCount >= 1))) {
      this.step = 1;
      this.stepTimer = 0;
    } else if (this.step === 1 && (this.hasBalanced || this.stepTimer > 7 || lockedCount >= 2)) {
      this.step = 2;
      this.stepTimer = 0;
    } else if (this.step === 2 && (this.hasPurgedOrCharged || this.stepTimer > 8)) {
      this.step = 3;
      this.stepTimer = 0;
    }
  }

  getCurrentPrompt() {
    if (!this.enabled) return null;
    switch (this.step) {
      case 0:
        return 'Step 1/4: Select a ring ([1][2][3] or click) and rotate ([A]/[D] or drag) to align its flower with a star.';
      case 1:
        return 'Step 2/4: Keep the crystal centered on the balance beam using [Q]/[E] or clicking the beam arms.';
      case 2:
        return 'Step 3/4: Click spores (or [F] Pulse) to purge contamination. Press [Space] to restore energy with a Nectar Charge.';
      default:
        return 'Step 4/4: Lock all 3 star bearings before dawn while keeping the crystal balanced!';
    }
  }

  render(ctx) {
    const prompt = this.getCurrentPrompt();
    if (!prompt) return;

    const w = CONFIG.CANVAS.WIDTH;
    const boxW = 790;
    const boxH = 34;
    const x = (w - boxW) * 0.5;
    const y = 62;

    ctx.save();
    ctx.fillStyle = 'rgba(9, 24, 19, 0.84)';
    ctx.strokeStyle = 'rgba(75, 227, 172, 0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(x, y, boxW, boxH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#dff9ef';
    ctx.font = '13px "Palatino Linotype", Georgia, serif';
    ctx.fillText(prompt, w * 0.5, y + 21);
    ctx.restore();
  }
}
