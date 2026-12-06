/**
 * Procedural Web Audio API sound synthesizer for brass clicks, star chimes,
 * spore purges, nectar charges, and victory/loss cues.
 * Gracefully no-ops in environments without AudioContext.
 */
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this._lastTickTime = 0;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (this.ctx) {
      if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }
    const AudioCtx =
      typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, duration, type = 'sine', gainVal = 0.08, endFreq = null, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playRingTick() {
    const nowMs = performance.now();
    if (nowMs - this._lastTickTime < 85) return;
    this._lastTickTime = nowMs;
    this._tone(420, 0.04, 'triangle', 0.035, 310);
  }

  playStarLock(starIndex = 0) {
    const notes = [523.25, 659.25, 783.99];
    const base = notes[starIndex % notes.length];
    this._tone(base, 0.32, 'sine', 0.09);
    this._tone(base * 1.5, 0.42, 'triangle', 0.05, null, 0.06);
  }

  playPurge() {
    this._tone(680, 0.11, 'sine', 0.06, 260);
  }

  playCharge() {
    this._tone(440, 0.18, 'sine', 0.07, 660);
    this._tone(660, 0.24, 'triangle', 0.05, 880, 0.07);
  }

  playVictory() {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      this._tone(freq, 0.45, 'sine', 0.08, null, idx * 0.09);
    });
  }

  playGameOver() {
    this._tone(240, 0.35, 'sawtooth', 0.06, 130);
    this._tone(180, 0.55, 'triangle', 0.07, 90, 0.12);
  }
}
