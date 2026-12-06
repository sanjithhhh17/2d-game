import { CONFIG } from '../config.js';
import { TAU, normalizeAngle, angleDiff, dist } from '../utils/math.js';

/**
 * Three independently rotating antique brass astrolabe rings adorned with
 * pressed-flora alignment petals.
 */
export class Astrolabe {
  constructor(cx = CONFIG.CANVAS.WIDTH * 0.5, cy = 315) {
    this.cx = cx;
    this.cy = cy;
    this.activeRingIndex = 0;
    this.draggingRingIndex = -1;
    this.time = 0;

    this.rings = this._createDefaultRings();
  }

  _createDefaultRings() {
    return [
      {
        index: 0,
        name: 'Outer Ring (Moonfern)',
        radius: 186,
        bandHalfWidth: 22,
        angle: 0.4,
        angularVelocity: 0,
        baseSpeed: 1.65,
        floraColor: '#4be3ac',
        petalCount: 6,
        locked: false,
        lockProgress: 0,
      },
      {
        index: 1,
        name: 'Middle Ring (Sunpetal)',
        radius: 138,
        bandHalfWidth: 21,
        angle: 2.3,
        angularVelocity: 0,
        baseSpeed: 1.95,
        floraColor: '#e2c175',
        petalCount: 5,
        locked: false,
        lockProgress: 0,
      },
      {
        index: 2,
        name: 'Inner Ring (Starorchid)',
        radius: 90,
        bandHalfWidth: 20,
        angle: 4.5,
        angularVelocity: 0,
        baseSpeed: 2.25,
        floraColor: '#7cf3ff',
        petalCount: 4,
        locked: false,
        lockProgress: 0,
      },
    ];
  }

  reset(initialAngles = [0.4, 2.3, 4.5]) {
    this.activeRingIndex = 0;
    this.draggingRingIndex = -1;
    this.rings.forEach((ring, i) => {
      ring.angle = normalizeAngle(initialAngles[i] ?? 0);
      ring.angularVelocity = 0;
      ring.locked = false;
      ring.lockProgress = 0;
    });
  }

  selectRing(index) {
    if (index >= 0 && index < this.rings.length) {
      this.activeRingIndex = index;
    }
  }

  cycleRing() {
    this.activeRingIndex = (this.activeRingIndex + 1) % this.rings.length;
  }

  /**
   * Hit-test virtual pointer coordinates against the 3 ring bands.
   * Returns ring index (0..2) or -1.
   */
  hitTestRing(vx, vy) {
    const d = dist(vx, vy, this.cx, this.cy);
    for (const ring of this.rings) {
      if (Math.abs(d - ring.radius) <= ring.bandHalfWidth) {
        return ring.index;
      }
    }
    return -1;
  }

  /**
   * Process ring selection & rotation.
   * @param {number} dt
   * @param {import('../engine/InputManager.js').InputManager} input
   * @param {boolean} canRotate - False if botanical energy is depleted.
   * @returns {{ rotatedRadians: number, activeRingIndex: number }}
   */
  update(dt, input, canRotate = true) {
    this.time += dt;
    let rotatedRadians = 0;

    if (input) {
      if (input.wasPressed('1')) this.selectRing(0);
      else if (input.wasPressed('2')) this.selectRing(1);
      else if (input.wasPressed('3')) this.selectRing(2);
      else if (input.wasPressed('tab')) this.cycleRing();

      const ptr = input.pointer;
      if (ptr.justPressed) {
        const hit = this.hitTestRing(ptr.x, ptr.y);
        if (hit !== -1) {
          this.selectRing(hit);
          this.draggingRingIndex = hit;
        }
      }
      if (!ptr.down) {
        this.draggingRingIndex = -1;
      }

      const activeRing = this.rings[this.activeRingIndex];
      let dir = 0;
      if (input.anyDown(['a', 'arrowleft'])) dir -= 1;
      if (input.anyDown(['d', 'arrowright'])) dir += 1;

      if (canRotate) {
        // Keyboard rotation
        if (dir !== 0) {
          const delta = dir * activeRing.baseSpeed * dt;
          activeRing.angle = normalizeAngle(activeRing.angle + delta);
          activeRing.angularVelocity = dir * activeRing.baseSpeed;
          rotatedRadians += Math.abs(delta);
        } else {
          activeRing.angularVelocity *= Math.max(0, 1 - 10 * dt);
        }

        // Scroll wheel rotation
        if (ptr.wheelDelta !== 0) {
          const wheelStep = ptr.wheelDelta * 0.14;
          activeRing.angle = normalizeAngle(activeRing.angle + wheelStep);
          rotatedRadians += Math.abs(wheelStep);
        }

        // Pointer circular drag on selected ring
        if (this.draggingRingIndex !== -1 && (ptr.dragDx !== 0 || ptr.dragDy !== 0)) {
          const prevX = ptr.x - ptr.dragDx - this.cx;
          const prevY = ptr.y - ptr.dragDy - this.cy;
          const currX = ptr.x - this.cx;
          const currY = ptr.y - this.cy;
          const prevA = Math.atan2(prevY, prevX);
          const currA = Math.atan2(currY, currX);
          const deltaA = angleDiff(prevA, currA);
          const dragRing = this.rings[this.draggingRingIndex];
          dragRing.angle = normalizeAngle(dragRing.angle + deltaA);
          rotatedRadians += Math.abs(deltaA);
        }
      } else {
        activeRing.angularVelocity = 0;
      }
    }

    return {
      rotatedRadians,
      activeRingIndex: this.activeRingIndex,
    };
  }

  getMarkerWorldPosition(ringIndex) {
    const ring = this.rings[ringIndex];
    return {
      x: this.cx + Math.cos(ring.angle) * ring.radius,
      y: this.cy + Math.sin(ring.angle) * ring.radius,
    };
  }

  render(ctx) {
    ctx.save();
    ctx.translate(this.cx, this.cy);

    // Subtle brass backplate aura
    const aura = ctx.createRadialGradient(0, 0, 28, 0, 0, 215);
    aura.addColorStop(0, 'rgba(188, 231, 255, 0.09)');
    aura.addColorStop(0.55, 'rgba(217, 184, 108, 0.06)');
    aura.addColorStop(1, 'rgba(6, 14, 12, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 215, 0, TAU);
    ctx.fill();

    // Brass cardinal crosshairs
    ctx.strokeStyle = 'rgba(217, 184, 108, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const a = (i * TAU) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 34, Math.sin(a) * 34);
      ctx.lineTo(Math.cos(a) * 204, Math.sin(a) * 204);
      ctx.stroke();
    }

    // Draw each concentric brass ring
    for (const ring of this.rings) {
      const isSelected = ring.index === this.activeRingIndex;
      this._renderRing(ctx, ring, isSelected);
    }

    // Central brass pivot hub
    const hub = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    hub.addColorStop(0, '#f3ebd8');
    hub.addColorStop(0.4, '#d9b86c');
    hub.addColorStop(1, '#4c3a1a');
    ctx.fillStyle = hub;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, TAU);
    ctx.fill();

    ctx.strokeStyle = 'rgba(243, 235, 216, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, TAU);
    ctx.stroke();

    ctx.restore();
  }

  _renderRing(ctx, ring, isSelected) {
    ctx.save();
    ctx.rotate(ring.angle);

    // Selection glow
    if (isSelected) {
      ctx.strokeStyle = 'rgba(226, 193, 117, 0.28)';
      ctx.lineWidth = 18;
      ctx.beginPath();
      ctx.arc(0, 0, ring.radius, 0, TAU);
      ctx.stroke();
    }

    // Main antique brass ring body
    ctx.strokeStyle = ring.locked
      ? '#4be3ac'
      : isSelected
        ? CONFIG.PALETTE.BRASS_LIGHT
        : CONFIG.PALETTE.BRASS_MID;
    ctx.lineWidth = isSelected ? 7.5 : 5.5;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius, 0, TAU);
    ctx.stroke();

    // Inner engraved groove
    ctx.strokeStyle = 'rgba(28, 22, 12, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, ring.radius - 2, 0, TAU);
    ctx.stroke();

    // Degree tick engravings
    const ticks = 24;
    ctx.strokeStyle = 'rgba(226, 193, 117, 0.45)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < ticks; i++) {
      const a = (i * TAU) / ticks;
      const inner = ring.radius - (i % 6 === 0 ? 9 : 5);
      const outer = ring.radius + (i % 6 === 0 ? 9 : 5);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
      ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
      ctx.stroke();
    }

    // Pressed-flora alignment blossom at angle 0 (local +X axis)
    this._renderPressedFloraMarker(ctx, ring.radius, 0, ring);

    ctx.restore();
  }

  _renderPressedFloraMarker(ctx, x, y, ring) {
    ctx.save();
    ctx.translate(x, y);

    const pulse = ring.locked ? 1.15 : 0.85 + 0.15 * Math.sin(this.time * 3 + ring.index);

    // Glow halo around pressed flower
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, ring.floraColor);
    glow.addColorStop(1, 'rgba(75, 227, 172, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22 * pulse, 0, TAU);
    ctx.fill();

    // Pressed petals radiating around mount
    for (let i = 0; i < ring.petalCount; i++) {
      const a = (i * TAU) / ring.petalCount;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = ring.floraColor;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(7, 0, 6.5, 3.2, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    // Outward pointer needle
    ctx.fillStyle = '#f3ebd8';
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(6, -3.5);
    ctx.lineTo(6, 3.5);
    ctx.closePath();
    ctx.fill();

    // Stamen jewel
    ctx.fillStyle = ring.locked ? '#ffffff' : '#10221c';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, TAU);
    ctx.fill();

    ctx.restore();
  }
}
