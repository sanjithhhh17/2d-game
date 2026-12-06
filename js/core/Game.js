import { CONFIG } from '../config.js';
import { CanvasScaler } from '../engine/CanvasScaler.js';
import { GameLoop } from '../engine/GameLoop.js';
import { InputManager } from '../engine/InputManager.js';
import { StateManager, GAME_STATES } from './StateManager.js';
import { ConservatoryEnvironment } from '../world/ConservatoryEnvironment.js';
import { Astrolabe } from '../entities/Astrolabe.js';
import { CrystalBeam } from '../entities/CrystalBeam.js';
import { TriangulationSystem } from '../systems/TriangulationSystem.js';
import { ResourceManager } from '../systems/ResourceManager.js';
import { SporeSystem } from '../systems/SporeSystem.js';
import { DawnTimer } from '../systems/DawnTimer.js';
import { LEVELS } from '../levels/LevelConfig.js';
import { TutorialGuide } from '../levels/TutorialGuide.js';
import { HudRenderer } from '../ui/HudRenderer.js';
import { MenuOverlay } from '../ui/MenuOverlay.js';
import { SoundEngine } from '../audio/SoundEngine.js';
import { ParticleSystem } from '../effects/ParticleSystem.js';
import { TAU } from '../utils/math.js';

/**
 * Root game coordinator managing the loop, state machine, input,
 * environment, overlays, and gameplay subsystems.
 */
export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.scaler = new CanvasScaler(canvas);
    this.ctx = this.scaler.ctx;

    this.width = CONFIG.CANVAS.WIDTH;
    this.height = CONFIG.CANVAS.HEIGHT;
    this.elapsed = 0;

    this.input = new InputManager(canvas, this.scaler);
    this.states = new StateManager(GAME_STATES.MENU);
    this.environment = new ConservatoryEnvironment(this.width, this.height);
    this.astrolabe = new Astrolabe(this.width * 0.5, 315);
    this.crystalBeam = new CrystalBeam(this.width * 0.5, 580);
    this.triangulation = new TriangulationSystem();
    this.resources = new ResourceManager();
    this.spores = new SporeSystem();
    this.dawnTimer = new DawnTimer();
    this.tutorial = new TutorialGuide();
    this.hud = new HudRenderer();
    this.menuOverlay = new MenuOverlay();
    this.sound = new SoundEngine();
    this.particles = new ParticleSystem(180);
    this.statusToast = { text: '', timer: 0, color: CONFIG.PALETTE.FLORA_GLOW };

    this.loop = new GameLoop(
      (dt) => this.update(dt),
      () => this.render()
    );
  }

  init() {
    this.scaler.resize();
    this.input.attach();
    this.loop.start();
  }

  _processGlobalInput() {
    const ptr = this.input.pointer;

    if (!this.states.isPlaying()) {
      const hovered = this.menuOverlay.updateHover(ptr.x, ptr.y);
      if (this.canvas.style) {
        this.canvas.style.cursor = hovered ? 'pointer' : 'default';
      }
      if (ptr.justPressed) {
        const action = this.menuOverlay.handleClick(ptr.x, ptr.y);
        if (action) {
          this.dispatchAction(action);
        }
      }
    } else if (this.canvas.style) {
      this.canvas.style.cursor = 'crosshair';
    }

    if (this.input.wasPressed('m')) {
      const muted = this.sound.toggleMute();
      this.showToast(muted ? 'Audio Muted' : 'Audio Enabled', CONFIG.PALETTE.BRASS_LIGHT, 1.4);
    }

    if (this.states.isMenu()) {
      if (this.input.wasPressed('1')) this.startLevel(1);
      else if (this.input.wasPressed('2')) this.startLevel(2);
      else if (this.input.wasPressed('g')) {
        this.menuOverlay.showGuide = !this.menuOverlay.showGuide;
      }
      return;
    }

    if (this.states.isPlaying()) {
      if (this.input.wasPressed('p') || this.input.wasPressed('escape')) {
        this.states.transitionTo(GAME_STATES.PAUSED);
      } else if (this.input.wasPressed('r')) {
        this.restartLevel();
      }
      return;
    }

    if (this.states.isPaused()) {
      if (this.input.wasPressed('p') || this.input.wasPressed('escape')) {
        this.states.transitionTo(GAME_STATES.PLAYING);
      } else if (this.input.wasPressed('r')) {
        this.restartLevel();
      }
      return;
    }

    if (this.states.isTerminal()) {
      if (this.input.wasPressed('r')) {
        this.restartLevel();
      } else if (this.input.wasPressed('enter') && this.states.is(GAME_STATES.VICTORY) && this.states.activeLevel === 1) {
        this.startLevel(2);
      } else if (this.input.wasPressed('escape')) {
        this.dispatchAction({ type: 'RETURN_MENU' });
      }
    }
  }

  dispatchAction(action) {
    switch (action.type) {
      case 'START_LEVEL':
        this.startLevel(action.level);
        break;
      case 'NEXT_LEVEL':
        this.startLevel(2);
        break;
      case 'TOGGLE_GUIDE':
        this.menuOverlay.showGuide = !this.menuOverlay.showGuide;
        break;
      case 'RESUME':
        this.states.transitionTo(GAME_STATES.PLAYING);
        break;
      case 'RESTART':
        this.restartLevel();
        break;
      case 'RETURN_MENU':
        this.menuOverlay.showGuide = false;
        this.environment.setStormIntensity(0);
        this.states.transitionTo(GAME_STATES.MENU);
        break;
      default:
        break;
    }
  }

  showToast(text, color = CONFIG.PALETTE.FLORA_GLOW, duration = 2.0) {
    this.statusToast.text = text;
    this.statusToast.color = color;
    this.statusToast.timer = duration;
  }

  startLevel(levelNumber) {
    const cfg = LEVELS[levelNumber] || LEVELS[1];
    this.activeConfig = cfg;
    this.menuOverlay.showGuide = false;
    this.statusToast.timer = 0;
    this.environment.setStormIntensity(cfg.id === 2 ? 0.85 : 0);
    this.astrolabe.reset(cfg.initialRingAngles);
    this.triangulation.reset(cfg.triangulation);
    this.resources.reset(cfg.resources);
    this.crystalBeam.reset(cfg.beam);
    this.spores.reset(cfg.spores);
    this.dawnTimer.reset(cfg.dawnSeconds);
    this.tutorial.reset(cfg.id === 1);
    this.particles.clear();
    this.states.transitionTo(GAME_STATES.PLAYING, { level: cfg.id });
    if (cfg.id === 2) {
      this.showToast('Storm Surge: Tight bearings, moving spores & unstable beam!', '#e56be0', 3.4);
    }
  }

  restartLevel() {
    this.startLevel(this.states.activeLevel);
  }

  _buildOutcome(reason) {
    return {
      reason,
      level: this.states.activeLevel,
      timeRemaining: this.dawnTimer.getFormattedTime(),
      starsLocked: this.triangulation.getLockedCount(),
      sporesPurged: this.spores.sporesPurged,
      peakContamination: Math.round(this.spores.peakContamination),
      crystalStability: Math.round(this.crystalBeam.getStability() * 100),
    };
  }

  handleResize() {
    this.scaler.resize();
  }

  handleVisibilityChange(hidden) {
    if (!hidden) {
      this.loop.resetClock();
    } else if (this.states.isPlaying()) {
      this.states.transitionTo(GAME_STATES.PAUSED);
    }
  }

  update(dt) {
    this.states.update(dt);
    this._processGlobalInput();

    if (!this.states.isPaused()) {
      this.elapsed += dt;
      this.environment.update(dt);
      if (this.states.isPlaying()) {
        if (this.statusToast.timer > 0) {
          this.statusToast.timer = Math.max(0, this.statusToast.timer - dt);
        }

        const contamRatio = this.spores.getContaminationRatio();
        this.resources.update(dt, contamRatio);

        if (this.input.wasPressed(' ')) {
          if (this.resources.useCharge()) {
            this.sound.playCharge();
            this.particles.emitBurst(this.astrolabe.cx, this.astrolabe.cy, '#e2c175', 18);
            this.showToast('Nectar Charge Restored Energy!', CONFIG.PALETTE.FLORA_GLOW, 1.8);
          }
        }
        const canRotate = this.resources.energy > 0.5;
        const astroResult = this.astrolabe.update(dt, this.input, canRotate);
        if (astroResult.rotatedRadians > 0) {
          this.sound.playRingTick();
          this.resources.consumeRotation(astroResult.rotatedRadians);
          const activeVel = this.astrolabe.rings[astroResult.activeRingIndex].angularVelocity;
          const torqueFactor = this.activeConfig?.ringTorqueFactor ?? 0.12;
          this.crystalBeam.applyTorque(Math.sign(activeVel) * torqueFactor);
        }
        const triState = this.triangulation.update(dt, this.astrolabe);
        if (triState.newlyLocked.length > 0) {
          for (const idx of triState.newlyLocked) {
            const star = this.triangulation.stars[idx];
            const sx = this.astrolabe.cx + Math.cos(star.targetAngle) * star.skyRadius;
            const sy = this.astrolabe.cy + Math.sin(star.targetAngle) * star.skyRadius;
            this.particles.emitBurst(sx, sy, star.color, 22, [50, 150], 0.8);
            this.sound.playStarLock(idx);
          }
          if (!triState.allLocked) {
            this.spores.calmNear(this.astrolabe.cx, this.astrolabe.cy, 250);
            this.resources.energy = Math.min(this.resources.maxEnergy, this.resources.energy + 12);
            this.particles.triggerFlash('#7cf3ff', 0.16);
            this.showToast('Star Bearing Locked — Harmonic Pulse!', CONFIG.PALETTE.CRYSTAL_CYAN, 2.0);
          }
        }

        const crystalPos = this.crystalBeam.getCrystalWorldPosition();
        const sporeState = this.spores.update(
          dt,
          crystalPos,
          { x: this.astrolabe.cx, y: this.astrolabe.cy },
          this.input,
          this.resources
        );
        if (sporeState.purgedCount > 0) {
          this.sound.playPurge();
        }
        if (sporeState.beamImpactTorque !== 0) {
          this.crystalBeam.applyTorque(sporeState.beamImpactTorque);
          this.particles.triggerFlash('#ff5277', 0.14);
        }
        // High contamination adds subtle beam wobble
        if (contamRatio > 0.45) {
          this.crystalBeam.applyTorque(Math.sin(this.elapsed * 5.2) * (contamRatio - 0.45) * 0.8);
        }
        const beamState = this.crystalBeam.update(dt, this.input);
        const dawnState = this.dawnTimer.update(dt);
        this.particles.update(dt);

        this.tutorial.update(dt, {
          rotatedRadians: astroResult.rotatedRadians,
          lockedCount: triState.lockedCount,
          beamControlled: this.input.anyDown(['q', 'e', 'z', 'c']),
          sporesPurged: this.spores.sporesPurged,
          chargesUsed: this.resources.chargesUsed,
        });

        if (sporeState.overwhelmed) {
          this.sound.playGameOver();
          this.states.transitionTo(GAME_STATES.GAME_OVER, {
            outcome: this._buildOutcome('Spore contamination overwhelmed the conservatory.'),
          });
        } else if (beamState.shattered) {
          this.sound.playGameOver();
          this.states.transitionTo(GAME_STATES.GAME_OVER, {
            outcome: this._buildOutcome('The astral crystal slid from the beam and shattered.'),
          });
        } else if (dawnState.expired) {
          this.sound.playGameOver();
          this.states.transitionTo(GAME_STATES.GAME_OVER, {
            outcome: this._buildOutcome('Dawn broke before the star triangulation was complete.'),
          });
        } else if (triState.allLocked) {
          this.sound.playVictory();
          this.particles.triggerFlash('#4be3ac', 0.25);
          this.states.transitionTo(GAME_STATES.VICTORY, {
            outcome: this._buildOutcome(
              this.states.activeLevel === 1
                ? 'Tutorial Conservatory triangulated before dawn!'
                : 'Master Conservatory triangulated under storm pressure!'
            ),
          });
        }
      }
    }

    this.input.endFrame();
  }

  render() {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;

    ctx.save();
    this.environment.render(ctx);
    if (!this.states.isMenu()) {
      this.dawnTimer.renderHorizonGlow(ctx);
    }

    if (this.input.wasPressed('m')) {
      const muted = this.sound.toggleMute();
      this.showToast(muted ? 'Audio Muted' : 'Audio Enabled', CONFIG.PALETTE.BRASS_LIGHT, 1.4);
    }

    if (this.states.isMenu()) {
      this._renderFoundationEmblem(ctx, w / 2, h / 2 - 45, 0.42);
    } else {
      this.triangulation.render(ctx, this.astrolabe);
      this.astrolabe.render(ctx);
      this.crystalBeam.render(ctx);
      this.spores.render(ctx);
      this.particles.render(ctx, w, h);
      this.hud.render(ctx, this);
      this.tutorial.render(ctx);
      this._renderStatusToast(ctx, w);
    }

    if (!this.states.isPlaying()) {
      this.menuOverlay.render(
        ctx,
        this.states.currentState,
        this.states.activeLevel,
        this.elapsed,
        this.states.outcome
      );
    }

    this._renderFooterTelemetry(ctx, w, h);
    ctx.restore();
  }

  _renderFoundationEmblem(ctx, cx, cy, opacityScale = 1) {
    const radii = [185, 138, 92];
    const speeds = [0.14, -0.22, 0.34];

    ctx.save();
    ctx.translate(cx, cy);

    radii.forEach((radius, idx) => {
      ctx.save();
      ctx.rotate(this.elapsed * speeds[idx]);

      ctx.strokeStyle = idx === 1 ? CONFIG.PALETTE.BRASS_LIGHT : CONFIG.PALETTE.BRASS_MID;
      ctx.lineWidth = idx === 0 ? 3 : 2;
      ctx.globalAlpha = (0.72 - idx * 0.1) * opacityScale;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, TAU);
      ctx.stroke();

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

    ctx.globalAlpha = opacityScale;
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

  _renderStatusToast(ctx, w) {
    if (this.statusToast.timer <= 0 || !this.statusToast.text) return;
    ctx.save();
    ctx.globalAlpha = Math.min(1, this.statusToast.timer * 1.5);
    ctx.textAlign = 'center';
    ctx.fillStyle = this.statusToast.color;
    ctx.font = '600 15px "Palatino Linotype", Georgia, serif';
    ctx.fillText(this.statusToast.text, w * 0.5, 114);
    ctx.restore();
  }

  _renderActiveStageBanner(ctx, w, h) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '600 18px "Palatino Linotype", Georgia, serif';
    const label =
      this.states.activeLevel === 1
        ? 'Level 1 — Tutorial Conservatory'
        : 'Level 2 — High-Pressure Finale';
    ctx.fillText(label, w / 2, 46);

    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('[P / Esc] Pause   •   [R] Instant Restart', w / 2, h - 48);
    ctx.restore();
  }

  _renderFooterTelemetry(ctx, w, h) {
    ctx.save();
    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(
      `v${CONFIG.VERSION}  |  ${this.states.currentState}  |  ${this.loop.fps} FPS`,
      24,
      h - 22
    );
    ctx.restore();
  }
}
