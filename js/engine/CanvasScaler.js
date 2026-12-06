import { CONFIG } from '../config.js';

/**
 * Manages high-DPI Canvas 2D scaling while maintaining a fixed virtual
 * coordinate system (1280 x 720) for consistent gameplay math.
 */
export class CanvasScaler {
  constructor(canvas, virtualWidth = CONFIG.CANVAS.WIDTH, virtualHeight = CONFIG.CANVAS.HEIGHT) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.virtualWidth = virtualWidth;
    this.virtualHeight = virtualHeight;
    this.dpr = 1;
  }

  /**
   * Synchronize backing store resolution with devicePixelRatio and reset transform.
   */
  resize() {
    const rawDpr = window.devicePixelRatio || 1;
    this.dpr = Math.min(rawDpr, CONFIG.CANVAS.MAX_DPR);

    this.canvas.width = Math.round(this.virtualWidth * this.dpr);
    this.canvas.height = Math.round(this.virtualHeight * this.dpr);

    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
  }

  /**
   * Convert client/pointer coordinates into virtual canvas coordinates (0..1280, 0..720).
   */
  clientToVirtual(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return { x: 0, y: 0 };
    }
    return {
      x: ((clientX - rect.left) / rect.width) * this.virtualWidth,
      y: ((clientY - rect.top) / rect.height) * this.virtualHeight,
    };
  }
}
