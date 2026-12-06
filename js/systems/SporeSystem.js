import { CONFIG } from '../config.js';
import { clamp, dist, TAU } from '../utils/math.js';

/**
 * Spore-drift contamination and purge particle system.
 * Supports basic drifting spores (Phase 09) and advanced AI behaviors (Phase 14).
 */
export class SporeSystem {
  constructor() {
    this.time = 0;
    this.spores = [];
    this.bursts = [];
    this.reset();
  }

  reset(options = {}) {
    this.spores = [];
    this.bursts = [];
    this.contamination = 0;
    this.maxContamination = 100;
    this.peakContamination = 0;
    this.sporesPurged = 0;

    this.spawnTimer = 1.5;
    this.spawnInterval = options.spawnInterval ?? 3.4;
    this.maxSpores = options.maxSpores ?? 7;
    this.baseSpeed = options.baseSpeed ?? 42;
    this.contaminationPerHit = options.contaminationPerHit ?? 14;
    this.passiveDecay = options.passiveDecay ?? 1.4;
    this.advancedAI = options.advancedAI ?? false;

    this.windForceX = 0;
    this.windTimer = 0;
    this.pulseWave = null;
  }

  /**
   * Spawn a spore from the conservatory perimeter.
   */
  spawnSpore(targetX, targetY, kind = 'drift') {
    if (this.spores.length >= this.maxSpores) return;

    const side = Math.random();
    let x;
    let y;
    if (side < 0.42) {
      x = 40;
      y = 110 + Math.random() * 440;
    } else if (side < 0.84) {
      x = CONFIG.CANVAS.WIDTH - 40;
      y = 110 + Math.random() * 440;
    } else {
      x = 220 + Math.random() * (CONFIG.CANVAS.WIDTH - 440);
      y = 55;
    }

    const angle = Math.atan2(targetY - y, targetX - x);
    const speed = this.baseSpeed * (kind === 'seeker' ? 1.25 : 0.85 + Math.random() * 0.35);

    this.spores.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      speed,
      radius: kind === 'cluster' ? 13 : 9,
      kind,
      phase: Math.random() * TAU,
      wobbleAmp: kind === 'seeker' ? 22 : 14,
      hp: kind === 'cluster' ? 2 : 1,
    });
  }

  purgeAt(vx, vy, resources) {
    for (let i = this.spores.length - 1; i >= 0; i--) {
      const s = this.spores[i];
      if (dist(vx, vy, s.x, s.y) <= s.radius + 22) {
        if (resources && !resources.consume(4)) {
          return false;
        }
        s.hp -= 1;
        this._spawnBurst(s.x, s.y, s.kind === 'seeker' ? '#ff7096' : '#e56be0', 8);
        if (s.hp <= 0) {
          if (this.advancedAI && s.kind === 'cluster' && this.spores.length < this.maxSpores) {
            this._splitCluster(s);
          }
          this.spores.splice(i, 1);
          this.sporesPurged += 1;
        }
        return true;
      }
    }
    return false;
  }

  triggerPulsePurge(cx, cy, radius, resources) {
    if (resources && !resources.consume(12)) {
      return 0;
    }
    this.pulseWave = { x: cx, y: cy, radius: 12, maxRadius: radius, alpha: 0.9 };
    let cleared = 0;
    for (let i = this.spores.length - 1; i >= 0; i--) {
      const s = this.spores[i];
      if (dist(cx, cy, s.x, s.y) <= radius) {
        this._spawnBurst(s.x, s.y, '#7cf3ff', 10);
        this.spores.splice(i, 1);
        this.sporesPurged += 1;
        cleared++;
      }
    }
    return cleared;
  }

  _splitCluster(parent) {
    for (const dir of [-1, 1]) {
      this.spores.push({
        x: parent.x + dir * 12,
        y: parent.y - 6,
        vx: parent.vx * 0.8 + dir * 28,
        vy: parent.vy * 1.15,
        speed: parent.speed * 1.25,
        radius: 7,
        kind: 'drift',
        phase: Math.random() * TAU,
        wobbleAmp: 18,
        hp: 1,
      });
    }
  }

  calmNear(cx, cy, radius = 260) {
    for (let i = this.spores.length - 1; i >= 0; i--) {
      const s = this.spores[i];
      if (dist(cx, cy, s.x, s.y) <= radius) {
        this._spawnBurst(s.x, s.y, '#4be3ac', 7);
        this.spores.splice(i, 1);
      }
    }
  }

  _spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = (i * TAU) / count + Math.random() * 0.4;
      const spd = 35 + Math.random() * 65;
      this.bursts.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.45,
        maxLife: 0.45,
        color,
        size: 2.2 + Math.random() * 2.2,
      });
    }
  }

  /**
   * Update spores, contamination, and player purge interactions.
   * @returns {{ overwhelmed: boolean, beamImpactTorque: number, purgedCount: number }}
   */
  update(dt, crystalPos, astrolabeCenter, input, resources) {
    this.time += dt;
    let beamImpactTorque = 0;
    let purgedCount = 0;

    // Handle pointer click & [F] pulse purge
    if (input) {
      if (input.pointer.justPressed) {
        if (this.purgeAt(input.pointer.x, input.pointer.y, resources)) {
          purgedCount++;
        }
      }
      if (input.wasPressed('f')) {
        purgedCount += this.triggerPulsePurge(
          crystalPos.x,
          crystalPos.y - 40,
          230,
          resources
        );
      }
    }

    // Shifting conservatory wind gusts in advanced AI mode
    if (this.advancedAI) {
      this.windTimer += dt;
      this.windForceX = Math.sin(this.windTimer * 0.65) * 18;
    } else {
      this.windForceX = 0;
    }

    // Spawn timer
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = this.spawnInterval * (0.8 + Math.random() * 0.4);
      const aimAtCrystal = Math.random() < 0.65;
      const tx = aimAtCrystal ? crystalPos.x : astrolabeCenter.x;
      const ty = aimAtCrystal ? crystalPos.y : astrolabeCenter.y;
      let kind = 'drift';
      if (this.advancedAI) {
        const roll = Math.random();
        if (roll < 0.36) kind = 'seeker';
        else if (roll < 0.56) kind = 'cluster';
      }
      this.spawnSpore(tx, ty, kind);
    }

    // Update spores
    for (let i = this.spores.length - 1; i >= 0; i--) {
      const s = this.spores[i];

      if (this.advancedAI && s.kind === 'seeker') {
        const angle = Math.atan2(crystalPos.y - s.y, crystalPos.x - s.x);
        s.vx += (Math.cos(angle) * s.speed - s.vx) * 2.2 * dt;
        s.vy += (Math.sin(angle) * s.speed - s.vy) * 2.2 * dt;
      }

      const wobble = Math.sin(this.time * 2.6 + s.phase) * s.wobbleAmp;
      s.x += (s.vx + this.windForceX) * dt;
      s.y += (s.vy + wobble * 0.35) * dt;

      const hitCrystal = dist(s.x, s.y, crystalPos.x, crystalPos.y) < s.radius + 18;
      const hitHub = dist(s.x, s.y, astrolabeCenter.x, astrolabeCenter.y) < s.radius + 22;

      if (hitCrystal || hitHub) {
        this.contamination = clamp(
          this.contamination + this.contaminationPerHit,
          0,
          this.maxContamination
        );
        this.peakContamination = Math.max(this.peakContamination, this.contamination);
        if (hitCrystal) {
          beamImpactTorque += (s.x >= crystalPos.x ? 0.55 : -0.55);
        }
        this._spawnBurst(s.x, s.y, '#ff5277', 10);
        this.spores.splice(i, 1);
      } else if (s.x < -40 || s.x > CONFIG.CANVAS.WIDTH + 40 || s.y > CONFIG.CANVAS.HEIGHT + 40) {
        this.spores.splice(i, 1);
      }
    }

    // Passive decay when few spores are present (unless already overwhelmed)
    if (
      this.spores.length <= 1 &&
      this.contamination > 0 &&
      this.contamination < this.maxContamination
    ) {
      this.contamination = Math.max(0, this.contamination - this.passiveDecay * dt);
    }

    // Update burst particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        this.bursts.splice(i, 1);
      }
    }

    // Update pulse wave
    if (this.pulseWave) {
      this.pulseWave.radius += 520 * dt;
      this.pulseWave.alpha = Math.max(0, 1 - this.pulseWave.radius / this.pulseWave.maxRadius);
      if (this.pulseWave.radius >= this.pulseWave.maxRadius) {
        this.pulseWave = null;
      }
    }

    return {
      overwhelmed: this.contamination >= this.maxContamination,
      beamImpactTorque,
      purgedCount,
    };
  }

  getContaminationRatio() {
    return this.contamination / this.maxContamination;
  }

  render(ctx) {
    ctx.save();

    if (this.pulseWave) {
      ctx.strokeStyle = `rgba(124, 243, 255, ${this.pulseWave.alpha * 0.7})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.pulseWave.x, this.pulseWave.y, this.pulseWave.radius, 0, TAU);
      ctx.stroke();
    }

    for (const s of this.spores) {
      const pulse = 0.85 + 0.15 * Math.sin(this.time * 4 + s.phase);
      const mainColor =
        s.kind === 'seeker' ? '#ff6b9d' : s.kind === 'cluster' ? '#c97bff' : '#e56be0';

      const glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.radius * 2.4);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, mainColor);
      glow.addColorStop(1, 'rgba(229, 107, 224, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 2.4 * pulse, 0, TAU);
      ctx.fill();

      ctx.fillStyle = mainColor;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 0.65, 0, TAU);
      ctx.fill();
    }

    for (const b of this.bursts) {
      ctx.globalAlpha = clamp(b.life / b.maxLife, 0, 1);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.size, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }
}
