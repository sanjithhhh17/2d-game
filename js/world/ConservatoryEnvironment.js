import { CONFIG } from '../config.js';
import { TAU } from '../utils/math.js';

/**
 * Renders the dark magical botanical glass conservatory:
 * - Twinkling starlit night sky & subtle celestial nebula
 * - Arched brass-and-iron glass dome mullions with moonlight reflections
 * - Swaying bioluminescent vines, ferns, and glowing conservatory blossoms
 * - Stone & brass workbench plinth at the base
 */
export class ConservatoryEnvironment {
  constructor(width = CONFIG.CANVAS.WIDTH, height = CONFIG.CANVAS.HEIGHT) {
    this.width = width;
    this.height = height;
    this.time = 0;
    this.stormIntensity = 0;

    this.stars = this._createStars(95);
    this.motes = this._createMotes(28);
    this.vines = this._createVines();
    this.floraClusters = this._createFloraClusters();
    this._staticCache = null;
  }

  _seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  _createStars(count) {
    const rand = this._seededRandom(1702);
    const colors = ['#dff4ff', '#bce7ff', '#ffe8b8', '#a8f5e0'];
    const stars = [];

    for (let i = 0; i < count; i++) {
      stars.push({
        x: 40 + rand() * (this.width - 80),
        y: 22 + rand() * (this.height * 0.62),
        radius: 0.7 + rand() * 1.8,
        baseAlpha: 0.35 + rand() * 0.55,
        twinkleSpeed: 0.8 + rand() * 2.4,
        phase: rand() * TAU,
        color: colors[i % colors.length],
      });
    }
    return stars;
  }

  _createMotes(count) {
    const rand = this._seededRandom(4209);
    const motes = [];
    for (let i = 0; i < count; i++) {
      motes.push({
        x: rand() * this.width,
        y: 90 + rand() * (this.height - 180),
        radius: 1.0 + rand() * 2.0,
        speedY: 6 + rand() * 12,
        driftAmp: 10 + rand() * 18,
        phase: rand() * TAU,
        tint: i % 3 === 0 ? 'rgba(226, 193, 117, 0.45)' : 'rgba(75, 227, 172, 0.42)',
      });
    }
    return motes;
  }

  _createVines() {
    return [
      { x: 115, length: 245, swayAmp: 5, speed: 0.9, phase: 0.2, leaves: 9 },
      { x: 195, length: 180, swayAmp: 4, speed: 1.1, phase: 1.4, leaves: 7 },
      { x: 285, length: 130, swayAmp: 3.5, speed: 1.25, phase: 2.3, leaves: 5 },
      { x: 995, length: 145, swayAmp: 3.5, speed: 1.15, phase: 0.8, leaves: 6 },
      { x: 1085, length: 195, swayAmp: 4.5, speed: 0.95, phase: 2.0, leaves: 7 },
      { x: 1165, length: 260, swayAmp: 5.5, speed: 0.85, phase: 3.1, leaves: 10 },
    ];
  }

  _createFloraClusters() {
    return [
      { x: 92, y: 635, scale: 1.05, glow: '#4be3ac', accent: '#bce7ff', phase: 0.0 },
      { x: 205, y: 642, scale: 0.82, glow: '#7cf3ff', accent: '#e2c175', phase: 1.3 },
      { x: 1075, y: 642, scale: 0.84, glow: '#e2c175', accent: '#4be3ac', phase: 2.2 },
      { x: 1188, y: 635, scale: 1.08, glow: '#4be3ac', accent: '#7cf3ff', phase: 0.7 },
    ];
  }

  setStormIntensity(intensity) {
    this.stormIntensity = Math.max(0, Math.min(1, intensity));
  }

  update(dt) {
    this.time += dt;
    const speedBoost = 1 + this.stormIntensity * 0.9;
    for (const mote of this.motes) {
      mote.y -= mote.speedY * speedBoost * dt;
      if (mote.y < 60) {
        mote.y = this.height - 90;
      }
    }
  }

  _ensureStaticCache() {
    if (this._staticCache) return this._staticCache;
    if (typeof document === 'undefined' || typeof document.createElement !== 'function') {
      return null;
    }
    const offscreen = document.createElement('canvas');
    offscreen.width = this.width;
    offscreen.height = this.height;
    const octx = offscreen.getContext('2d');
    if (!octx) return null;

    this._renderNightSkyBase(octx);
    this._renderGlassDome(octx);
    this._renderPlinthAndFloor(octx);
    this._staticCache = offscreen;
    return this._staticCache;
  }

  render(ctx) {
    const cache = this._ensureStaticCache();
    if (cache) {
      ctx.drawImage(cache, 0, 0);
      this._renderNebulaGlow(ctx);
    } else {
      this._renderNightSkyBase(ctx);
      this._renderNebulaGlow(ctx);
      this._renderGlassDome(ctx);
      this._renderPlinthAndFloor(ctx);
    }
    this._renderStars(ctx);
    this._renderHangingVines(ctx);
    this._renderFloraClusters(ctx);
    this._renderAmbientMotes(ctx);
  }

  _renderNightSkyBase(ctx) {
    const w = this.width;
    const h = this.height;

    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#03080c');
    sky.addColorStop(0.45, '#071417');
    sky.addColorStop(0.8, '#0b1e19');
    sky.addColorStop(1, '#060f0c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
  }

  _renderNebulaGlow(ctx) {
    const w = this.width;
    const h = this.height;

    // Soft aurora / celestial conservatory mist
    const nebula = ctx.createRadialGradient(w * 0.5, h * 0.34, 30, w * 0.5, h * 0.34, 520);
    if (this.stormIntensity > 0.1) {
      const flash = Math.max(0, Math.sin(this.time * 4.7) * Math.sin(this.time * 1.9));
      nebula.addColorStop(0, `rgba(229, 107, 224, ${0.10 + 0.08 * flash * this.stormIntensity})`);
      nebula.addColorStop(0.45, 'rgba(92, 168, 214, 0.08)');
    } else {
      nebula.addColorStop(0, 'rgba(61, 214, 163, 0.10)');
      nebula.addColorStop(0.45, 'rgba(92, 168, 214, 0.06)');
    }
    nebula.addColorStop(1, 'rgba(3, 8, 12, 0)');
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, w, h);
  }

  _renderStars(ctx) {
    ctx.save();
    for (const s of this.stars) {
      const alpha = s.baseAlpha * (0.65 + 0.35 * Math.sin(this.time * s.twinkleSpeed + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  _renderGlassDome(ctx) {
    const w = this.width;
    const h = this.height;
    const cx = w * 0.5;
    const baseLineY = h - 84;

    ctx.save();

    // Subtle moonlight glass pane sheen
    const glassSheen = ctx.createLinearGradient(0, 0, w, h * 0.75);
    glassSheen.addColorStop(0, 'rgba(188, 231, 255, 0.05)');
    glassSheen.addColorStop(0.35, 'rgba(188, 231, 255, 0.01)');
    glassSheen.addColorStop(0.65, 'rgba(75, 227, 172, 0.02)');
    glassSheen.addColorStop(1, 'rgba(188, 231, 255, 0.04)');
    ctx.fillStyle = glassSheen;
    ctx.fillRect(0, 0, w, baseLineY);

    // Outer & inner gothic-botanical iron/brass arches
    const archConfigs = [
      { rx: 590, ry: 540, width: 8, color: '#1b2c26' },
      { rx: 590, ry: 540, width: 2, color: 'rgba(217, 184, 108, 0.42)' },
      { rx: 430, ry: 455, width: 5, color: '#162620' },
      { rx: 430, ry: 455, width: 1.5, color: 'rgba(217, 184, 108, 0.30)' },
      { rx: 255, ry: 340, width: 3, color: 'rgba(26, 44, 38, 0.85)' },
    ];

    for (const arch of archConfigs) {
      ctx.strokeStyle = arch.color;
      ctx.lineWidth = arch.width;
      ctx.beginPath();
      ctx.ellipse(cx, baseLineY, arch.rx, arch.ry, 0, Math.PI, TAU);
      ctx.stroke();
    }

    // Radial conservatory mullions fanning from dome apex
    const apexX = cx;
    const apexY = baseLineY - 540;
    const ribTargets = [80, 220, 380, 900, 1060, 1200];
    ctx.strokeStyle = 'rgba(28, 48, 41, 0.75)';
    ctx.lineWidth = 3;
    for (const tx of ribTargets) {
      ctx.beginPath();
      ctx.moveTo(apexX, apexY);
      ctx.quadraticCurveTo((apexX + tx) * 0.5, 95, tx, baseLineY);
      ctx.stroke();
    }

    // Horizontal transom bars
    ctx.strokeStyle = 'rgba(217, 184, 108, 0.16)';
    ctx.lineWidth = 1.5;
    for (const y of [150, 320, 485]) {
      ctx.beginPath();
      ctx.moveTo(45, y);
      ctx.lineTo(w - 45, y);
      ctx.stroke();
    }

    // Side conservatory columns
    for (const colX of [44, w - 44]) {
      const colGrad = ctx.createLinearGradient(colX - 10, 0, colX + 10, 0);
      colGrad.addColorStop(0, '#101d19');
      colGrad.addColorStop(0.5, '#273c33');
      colGrad.addColorStop(1, '#0d1714');
      ctx.fillStyle = colGrad;
      ctx.fillRect(colX - 8, 90, 16, baseLineY - 90);
    }

    ctx.restore();
  }

  _renderHangingVines(ctx) {
    ctx.save();
    for (const vine of this.vines) {
      const sway = Math.sin(this.time * vine.speed + vine.phase) * vine.swayAmp;
      const startX = vine.x;
      const startY = 30;
      const endX = startX + sway;
      const endY = startY + vine.length;

      ctx.strokeStyle = '#18362a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(startX + sway * 0.45, startY + vine.length * 0.5, endX, endY);
      ctx.stroke();

      for (let i = 1; i <= vine.leaves; i++) {
        const t = i / (vine.leaves + 1);
        const lx = startX + sway * t * t;
        const ly = startY + vine.length * t;
        const side = i % 2 === 0 ? 1 : -1;

        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(side * 0.55 + sway * 0.02);
        ctx.fillStyle = i % 3 === 0 ? '#2b6e55' : '#1e4d3b';
        ctx.beginPath();
        ctx.ellipse(side * 6, 0, 7, 3.2, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _renderPlinthAndFloor(ctx) {
    const w = this.width;
    const h = this.height;
    const sillY = h - 84;

    const stoneGrad = ctx.createLinearGradient(0, sillY, 0, h);
    stoneGrad.addColorStop(0, '#182621');
    stoneGrad.addColorStop(0.25, '#101a16');
    stoneGrad.addColorStop(1, '#070c0a');
    ctx.fillStyle = stoneGrad;
    ctx.fillRect(0, sillY, w, h - sillY);

    // Brass trim along conservatory workbench edge
    const trim = ctx.createLinearGradient(0, sillY, w, sillY);
    trim.addColorStop(0, 'rgba(158, 124, 56, 0.25)');
    trim.addColorStop(0.5, 'rgba(226, 193, 117, 0.72)');
    trim.addColorStop(1, 'rgba(158, 124, 56, 0.25)');
    ctx.strokeStyle = trim;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, sillY);
    ctx.lineTo(w, sillY);
    ctx.stroke();
  }

  _renderFloraClusters(ctx) {
    for (const cluster of this.floraClusters) {
      ctx.save();
      ctx.translate(cluster.x, cluster.y);
      ctx.scale(cluster.scale, cluster.scale);

      const sway = Math.sin(this.time * 1.15 + cluster.phase) * 0.06;

      // Dark terracotta / brass planter base
      ctx.fillStyle = '#1f2b25';
      ctx.strokeStyle = 'rgba(217, 184, 108, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-26, 0);
      ctx.lineTo(26, 0);
      ctx.lineTo(19, 32);
      ctx.lineTo(-19, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Fan of dark botanical fronds
      const frondAngles = [-0.75, -0.38, 0, 0.38, 0.75];
      for (let i = 0; i < frondAngles.length; i++) {
        ctx.save();
        ctx.rotate(frondAngles[i] + sway);
        ctx.fillStyle = i % 2 === 0 ? '#1b4a39' : '#25614a';
        ctx.beginPath();
        ctx.ellipse(0, -34, 9, 34, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }

      // Luminous conservatory blossom
      const pulse = 0.75 + 0.25 * Math.sin(this.time * 2.1 + cluster.phase);
      const glow = ctx.createRadialGradient(0, -56, 2, 0, -56, 36);
      glow.addColorStop(0, cluster.glow);
      glow.addColorStop(0.4, `rgba(75, 227, 172, ${0.28 * pulse})`);
      glow.addColorStop(1, 'rgba(75, 227, 172, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, -56, 36, 0, TAU);
      ctx.fill();

      ctx.fillStyle = cluster.accent;
      ctx.beginPath();
      ctx.arc(0, -56, 5.5, 0, TAU);
      ctx.fill();

      ctx.restore();
    }
  }

  _renderAmbientMotes(ctx) {
    ctx.save();
    for (const mote of this.motes) {
      const mx = mote.x + Math.sin(this.time * 0.9 + mote.phase) * mote.driftAmp;
      ctx.fillStyle = mote.tint;
      ctx.beginPath();
      ctx.arc(mx, mote.y, mote.radius, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
}
