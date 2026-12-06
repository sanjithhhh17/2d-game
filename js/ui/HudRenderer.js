import { CONFIG } from '../config.js';
import { clamp, TAU } from '../utils/math.js';

/**
 * Polished botanical-brass HUD displaying Energy, Nectar Charges,
 * Dawn Countdown, Star Triangulation sockets, Crystal Stability,
 * Spore Contamination, and active ring controls.
 */
export class HudRenderer {
  render(ctx, game) {
    const w = CONFIG.CANVAS.WIDTH;
    const h = CONFIG.CANVAS.HEIGHT;

    this._renderEnergyPanel(ctx, game.resources, 24, 18);
    this._renderDawnAndStars(ctx, game.dawnTimer, game.triangulation, game.states.activeLevel, w * 0.5, 18);
    this._renderHazardPanel(ctx, game.crystalBeam, game.spores, w - 284, 18);
    this._renderControlStrip(ctx, game.astrolabe, w, h);
  }

  _drawCard(ctx, x, y, w, h, border = 'rgba(217, 184, 108, 0.45)') {
    ctx.save();
    ctx.fillStyle = 'rgba(7, 17, 14, 0.84)';
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawBar(ctx, x, y, w, h, ratio, fillColor) {
    const r = clamp(ratio, 0, 1);
    ctx.save();
    ctx.fillStyle = 'rgba(4, 10, 8, 0.9)';
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();

    if (r > 0) {
      ctx.fillStyle = fillColor;
      ctx.beginPath();
      ctx.roundRect(x, y, Math.max(4, w * r), h, 4);
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(217, 184, 108, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.stroke();
    ctx.restore();
  }

  _renderEnergyPanel(ctx, resources, x, y) {
    const low = resources.isLow();
    const border = low ? 'rgba(255, 112, 150, 0.85)' : 'rgba(75, 227, 172, 0.45)';
    this._drawCard(ctx, x, y, 260, 74, border);

    ctx.save();
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '600 13px "Palatino Linotype", Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Botanical Energy', x + 14, y + 21);

    ctx.textAlign = 'right';
    ctx.fillStyle = low ? '#ff8aa8' : CONFIG.PALETTE.FLORA_GLOW;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${Math.round(resources.energy)} / ${resources.maxEnergy}`, x + 246, y + 21);

    this._drawBar(
      ctx,
      x + 14,
      y + 28,
      232,
      11,
      resources.getEnergyRatio(),
      low ? '#ff7096' : '#4be3ac'
    );

    // Nectar charges
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('Nectar [Space]:', x + 14, y + 60);

    for (let i = 0; i < resources.maxCharges; i++) {
      const cx = x + 132 + i * 24;
      const cy = y + 56;
      const active = i < resources.charges;
      ctx.fillStyle = active ? '#e2c175' : 'rgba(226, 193, 117, 0.18)';
      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, TAU);
      ctx.fill();
      if (active) {
        ctx.strokeStyle = '#fff3cf';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _renderDawnAndStars(ctx, dawnTimer, triangulation, level, cx, y) {
    const urgent = dawnTimer.isUrgent();
    this._drawCard(
      ctx,
      cx - 170,
      y,
      340,
      74,
      urgent ? 'rgba(255, 140, 92, 0.85)' : 'rgba(217, 184, 108, 0.5)'
    );

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '11px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`LEVEL ${level}  •  DAWN COUNTDOWN`, cx, y + 18);

    ctx.fillStyle = urgent ? '#ff9d76' : CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '700 24px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(dawnTimer.getFormattedTime(), cx - 64, y + 52);

    // 3 Star Triangulation Sockets
    triangulation.stars.forEach((star, idx) => {
      const sx = cx + 26 + idx * 46;
      const sy = y + 44;

      ctx.strokeStyle = star.locked ? star.color : 'rgba(217, 184, 108, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(sx, sy, 13, 0, TAU);
      ctx.stroke();

      if (star.locked) {
        ctx.fillStyle = star.color;
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, TAU);
        ctx.fill();
      } else if (star.lockProgress > 0) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 10, -Math.PI * 0.5, -Math.PI * 0.5 + star.lockProgress * TAU);
        ctx.stroke();
      }
    });
    ctx.restore();
  }

  _renderHazardPanel(ctx, crystalBeam, spores, x, y) {
    const stability = crystalBeam.getStability();
    const contamRatio = spores.getContaminationRatio();
    const danger = stability < 0.3 || contamRatio > 0.7;

    this._drawCard(
      ctx,
      x,
      y,
      260,
      74,
      danger ? 'rgba(255, 112, 150, 0.85)' : 'rgba(124, 243, 255, 0.42)'
    );

    ctx.save();
    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '600 12px "Palatino Linotype", Georgia, serif';
    ctx.fillText('Crystal Stability', x + 14, y + 20);

    ctx.textAlign = 'right';
    ctx.fillStyle = stability < 0.3 ? '#ff8aa8' : CONFIG.PALETTE.CRYSTAL_CYAN;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${Math.round(stability * 100)}%`, x + 246, y + 20);

    this._drawBar(
      ctx,
      x + 14,
      y + 25,
      232,
      8,
      stability,
      stability < 0.3 ? '#ff7096' : '#7cf3ff'
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '600 12px "Palatino Linotype", Georgia, serif';
    ctx.fillText('Spore Contamination', x + 14, y + 51);

    ctx.textAlign = 'right';
    ctx.fillStyle = contamRatio > 0.65 ? '#ff7096' : CONFIG.PALETTE.SPORE_MAGENTA;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`${Math.round(spores.contamination)}%`, x + 246, y + 51);

    this._drawBar(
      ctx,
      x + 14,
      y + 56,
      232,
      8,
      contamRatio,
      contamRatio > 0.65 ? '#ff5277' : '#e56be0'
    );
    ctx.restore();
  }

  _renderControlStrip(ctx, astrolabe, w, h) {
    const active = astrolabe.rings[astrolabe.activeRingIndex];
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(
      `Active: ${active.name}   |   [1-3] Select  •  [A/D] Rotate  •  [Q/E] Balance  •  [Click/F] Purge  •  [Space] Nectar  •  [P] Pause  •  [R] Restart`,
      w * 0.5,
      h - 46
    );
    ctx.restore();
  }
}
