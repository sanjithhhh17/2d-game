import { CONFIG } from '../config.js';
import { GAME_STATES } from '../core/StateManager.js';

/**
 * Renders interactive Canvas 2D overlays for Main Menu, How-to-Play,
 * Pause, and placeholder Victory / Game Over states.
 */
export class MenuOverlay {
  constructor() {
    this.buttons = [];
    this.hoveredId = null;
    this.showGuide = false;
  }

  updateHover(vx, vy) {
    let nextHover = null;
    for (const btn of this.buttons) {
      if (
        vx >= btn.x &&
        vx <= btn.x + btn.w &&
        vy >= btn.y &&
        vy <= btn.y + btn.h
      ) {
        nextHover = btn.id;
        break;
      }
    }
    this.hoveredId = nextHover;
    return nextHover;
  }

  handleClick(vx, vy) {
    for (const btn of this.buttons) {
      if (
        vx >= btn.x &&
        vx <= btn.x + btn.w &&
        vy >= btn.y &&
        vy <= btn.y + btn.h
      ) {
        return btn.action;
      }
    }
    return null;
  }

  render(ctx, state, activeLevel, elapsed, outcome) {
    this.buttons = [];

    if (state === GAME_STATES.MENU) {
      this._renderMainMenu(ctx, elapsed);
    } else if (state === GAME_STATES.PAUSED) {
      this._renderPauseOverlay(ctx, activeLevel);
    } else if (state === GAME_STATES.VICTORY || state === GAME_STATES.GAME_OVER) {
      this._renderTerminalOverlay(ctx, state, activeLevel, outcome);
    }
  }

  _renderMainMenu(ctx, elapsed) {
    const w = CONFIG.CANVAS.WIDTH;
    const h = CONFIG.CANVAS.HEIGHT;
    const cx = w * 0.5;

    // Subtle darkened glass vignette behind menu
    const vignette = ctx.createRadialGradient(cx, h * 0.45, 90, cx, h * 0.5, 680);
    vignette.addColorStop(0, 'rgba(6, 14, 12, 0.52)');
    vignette.addColorStop(1, 'rgba(3, 8, 10, 0.84)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);

    // Ornate header plaque
    ctx.save();
    ctx.textAlign = 'center';

    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('BOTANICAL CELESTIAL OBSERVATORY', cx, 118);

    ctx.shadowColor = 'rgba(75, 227, 172, 0.25)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '700 50px "Palatino Linotype", "Book Antiqua", Georgia, serif';
    ctx.fillText('Pressed-Flora Astrolabe', cx, 174);
    ctx.shadowBlur = 0;

    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = 'italic 18px "Palatino Linotype", Georgia, serif';
    ctx.fillText(
      'Align the pressed-flora rings, triangulate three stars, and guard the crystal until dawn.',
      cx,
      212
    );

    // Divider line
    const pulse = 0.65 + 0.35 * Math.sin(elapsed * 2);
    ctx.strokeStyle = `rgba(226, 193, 117, ${0.45 * pulse})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - 210, 236);
    ctx.lineTo(cx + 210, 236);
    ctx.stroke();
    ctx.restore();

    if (this.showGuide) {
      this._renderGuideCard(ctx, cx, 265);
      return;
    }

    const btnW = 360;
    const btnH = 58;
    const btnX = cx - btnW * 0.5;

    this._drawButton(ctx, {
      id: 'start_lvl1',
      x: btnX,
      y: 282,
      w: btnW,
      h: btnH,
      label: 'Level 1 — Tutorial Conservatory',
      sublabel: 'Calm greenhouse • Learn rings, stars & beam balance',
      accent: CONFIG.PALETTE.FLORA_GLOW,
      action: { type: 'START_LEVEL', level: 1 },
    });

    this._drawButton(ctx, {
      id: 'start_lvl2',
      x: btnX,
      y: 356,
      w: btnW,
      h: btnH,
      label: 'Level 2 — High-Pressure Finale',
      sublabel: 'Limited energy • Moving spores & unstable beam',
      accent: CONFIG.PALETTE.SPORE_MAGENTA,
      action: { type: 'START_LEVEL', level: 2 },
    });

    this._drawButton(ctx, {
      id: 'toggle_guide',
      x: btnX + 40,
      y: 438,
      w: btnW - 80,
      h: 44,
      label: 'Field Guide & Controls',
      sublabel: null,
      accent: CONFIG.PALETTE.BRASS_LIGHT,
      action: { type: 'TOGGLE_GUIDE' },
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('Press [1] Level 1   •   [2] Level 2   •   [G] Field Guide', cx, 526);
    ctx.restore();
  }

  _renderGuideCard(ctx, cx, topY) {
    const cardW = 660;
    const cardH = 260;
    const x = cx - cardW * 0.5;

    this._drawPanel(ctx, x, topY, cardW, cardH, CONFIG.PALETTE.BRASS_LIGHT);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.BRASS_LIGHT;
    ctx.font = '600 20px "Palatino Linotype", Georgia, serif';
    ctx.fillText('Conservatory Field Guide', cx, topY + 38);

    ctx.textAlign = 'left';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '15px "Palatino Linotype", Georgia, serif';
    const lines = [
      '• Astrolabe Rings: Rotate all 3 pressed-flora rings to match the target star bearings.',
      '• Triangulation: Lock 3 star bearings to complete the celestial triangulation.',
      '• Botanical Energy: Rotating rings and purging spores consumes limited energy.',
      '• Crystal Balance: Keep the fragile crystal centered on the tilting beam.',
      '• Spore Drift: Clear drifting spores before they contaminate the crystal or rings.',
      '• Controls: Mouse / Q-W-E / Arrow Keys / A-D • [P] or [Esc] Pause • [R] Restart',
    ];
    lines.forEach((line, idx) => {
      ctx.fillText(line, x + 32, topY + 78 + idx * 27);
    });
    ctx.restore();

    this._drawButton(ctx, {
      id: 'close_guide',
      x: cx - 120,
      y: topY + cardH + 18,
      w: 240,
      h: 44,
      label: 'Back to Menu',
      sublabel: null,
      accent: CONFIG.PALETTE.BRASS_LIGHT,
      action: { type: 'TOGGLE_GUIDE' },
    });
  }

  _renderPauseOverlay(ctx, activeLevel) {
    const w = CONFIG.CANVAS.WIDTH;
    const h = CONFIG.CANVAS.HEIGHT;
    const cx = w * 0.5;

    ctx.fillStyle = 'rgba(4, 9, 10, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = 400;
    const cardH = 290;
    const x = cx - cardW * 0.5;
    const y = h * 0.5 - cardH * 0.5;

    this._drawPanel(ctx, x, y, cardW, cardH, CONFIG.PALETTE.BRASS_LIGHT);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '700 30px "Palatino Linotype", Georgia, serif';
    ctx.fillText('Conservatory Paused', cx, y + 52);

    ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
    ctx.font = '14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`Active: Level ${activeLevel}`, cx, y + 80);
    ctx.restore();

    const btnW = 280;
    const btnX = cx - btnW * 0.5;

    this._drawButton(ctx, {
      id: 'resume',
      x: btnX,
      y: y + 104,
      w: btnW,
      h: 46,
      label: 'Resume [P / Esc]',
      sublabel: null,
      accent: CONFIG.PALETTE.FLORA_GLOW,
      action: { type: 'RESUME' },
    });

    this._drawButton(ctx, {
      id: 'restart',
      x: btnX,
      y: y + 162,
      w: btnW,
      h: 46,
      label: 'Instant Restart [R]',
      sublabel: null,
      accent: CONFIG.PALETTE.CRYSTAL_CYAN,
      action: { type: 'RESTART' },
    });

    this._drawButton(ctx, {
      id: 'to_menu',
      x: btnX,
      y: y + 220,
      w: btnW,
      h: 46,
      label: 'Return to Main Menu',
      sublabel: null,
      accent: CONFIG.PALETTE.BRASS_LIGHT,
      action: { type: 'RETURN_MENU' },
    });
  }

  _renderTerminalOverlay(ctx, state, activeLevel, outcome) {
    const w = CONFIG.CANVAS.WIDTH;
    const h = CONFIG.CANVAS.HEIGHT;
    const cx = w * 0.5;
    const isWin = state === GAME_STATES.VICTORY;

    ctx.fillStyle = 'rgba(4, 9, 10, 0.80)';
    ctx.fillRect(0, 0, w, h);

    const cardW = 500;
    const cardH = isWin && activeLevel === 1 ? 390 : 340;
    const x = cx - cardW * 0.5;
    const y = h * 0.5 - cardH * 0.5;
    const accent = isWin ? CONFIG.PALETTE.FLORA_GLOW : CONFIG.PALETTE.SPORE_MAGENTA;

    this._drawPanel(ctx, x, y, cardW, cardH, accent);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = accent;
    ctx.font = '700 32px "Palatino Linotype", Georgia, serif';
    ctx.fillText(isWin ? 'Dawn Triangulated!' : 'Conservatory Lost', cx, y + 50);

    ctx.fillStyle = CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '15px "Palatino Linotype", Georgia, serif';
    const message =
      outcome?.reason ||
      (isWin
        ? `Level ${activeLevel} celestial bearings locked before dawn.`
        : `Level ${activeLevel} failed before dawn.`);
    ctx.fillText(message, cx, y + 82);

    // Run statistics box
    if (outcome) {
      ctx.fillStyle = 'rgba(5, 13, 11, 0.72)';
      ctx.strokeStyle = 'rgba(217, 184, 108, 0.28)';
      ctx.lineWidth = 1;
      this._roundRect(ctx, x + 36, y + 102, cardW - 72, 68, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
      ctx.textAlign = 'left';
      ctx.fillText(`Time Left: ${outcome.timeRemaining ?? '--'}`, x + 56, y + 128);
      ctx.fillText(`Stars Locked: ${outcome.starsLocked ?? 0} / 3`, x + 56, y + 152);
      ctx.fillText(`Spores Purged: ${outcome.sporesPurged ?? 0}`, x + 270, y + 128);
      ctx.fillText(
        `Crystal: ${outcome.crystalStability ?? 0}%  |  Contam: ${outcome.peakContamination ?? 0}%`,
        x + 270,
        y + 152
      );
    }
    ctx.restore();

    const btnW = 290;
    const btnX = cx - btnW * 0.5;
    let nextBtnY = y + 190;

    if (isWin && activeLevel === 1) {
      this._drawButton(ctx, {
        id: 'terminal_next_level',
        x: btnX,
        y: nextBtnY,
        w: btnW,
        h: 44,
        label: 'Proceed to Level 2 [Enter]',
        sublabel: null,
        accent: CONFIG.PALETTE.FLORA_GLOW,
        action: { type: 'NEXT_LEVEL' },
      });
      nextBtnY += 54;
    }

    this._drawButton(ctx, {
      id: 'terminal_restart',
      x: btnX,
      y: nextBtnY,
      w: btnW,
      h: 44,
      label: 'Instant Restart [R]',
      sublabel: null,
      accent: CONFIG.PALETTE.CRYSTAL_CYAN,
      action: { type: 'RESTART' },
    });

    this._drawButton(ctx, {
      id: 'terminal_menu',
      x: btnX,
      y: nextBtnY + 54,
      w: btnW,
      h: 44,
      label: 'Main Menu [Esc]',
      sublabel: null,
      accent: CONFIG.PALETTE.BRASS_LIGHT,
      action: { type: 'RETURN_MENU' },
    });
  }

  _drawPanel(ctx, x, y, w, h, borderColor) {
    ctx.save();
    ctx.fillStyle = 'rgba(9, 20, 17, 0.94)';
    this._roundRect(ctx, x, y, w, h, 10);
    ctx.fill();

    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 2;
    this._roundRect(ctx, x, y, w, h, 10);
    ctx.stroke();
    ctx.restore();
  }

  _drawButton(ctx, btn) {
    const hovered = this.hoveredId === btn.id;
    this.buttons.push(btn);

    ctx.save();
    ctx.fillStyle = hovered ? 'rgba(26, 52, 43, 0.96)' : 'rgba(13, 28, 23, 0.90)';
    this._roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.fill();

    ctx.strokeStyle = hovered ? btn.accent : 'rgba(217, 184, 108, 0.45)';
    ctx.lineWidth = hovered ? 2.2 : 1.4;
    this._roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 8);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = hovered ? '#ffffff' : CONFIG.PALETTE.TEXT_PRIMARY;
    ctx.font = '600 18px "Palatino Linotype", Georgia, serif';
    ctx.fillText(btn.label, btn.x + btn.w * 0.5, btn.y + (btn.sublabel ? 26 : 29));

    if (btn.sublabel) {
      ctx.fillStyle = CONFIG.PALETTE.TEXT_MUTED;
      ctx.font = '12px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(btn.sublabel, btn.x + btn.w * 0.5, btn.y + 45);
    }
    ctx.restore();
  }

  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
