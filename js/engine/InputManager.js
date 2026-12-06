/**
 * Unified keyboard and pointer/mouse input manager in virtual canvas coordinates.
 */
export class InputManager {
  constructor(canvas, scaler) {
    this.canvas = canvas;
    this.scaler = scaler;

    this.keysDown = new Set();
    this.keysPressed = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      down: false,
      justPressed: false,
      justReleased: false,
      dragDx: 0,
      dragDy: 0,
      wheelDelta: 0,
      lastX: 0,
      lastY: 0,
    };

    this._onKeyDown = this._onKeyDown.bind(this);
    this._onKeyUp = this._onKeyUp.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
    this._onPointerMove = this._onPointerMove.bind(this);
    this._onPointerUp = this._onPointerUp.bind(this);
    this._onWheel = this._onWheel.bind(this);
    this._onBlur = this._onBlur.bind(this);
  }

  attach() {
    if (typeof this.canvas.addEventListener === 'function') {
      this.canvas.addEventListener('pointerdown', this._onPointerDown);
      this.canvas.addEventListener('pointermove', this._onPointerMove);
      this.canvas.addEventListener('pointerup', this._onPointerUp);
      this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    }
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', this._onKeyDown);
      window.addEventListener('keyup', this._onKeyUp);
      window.addEventListener('pointerup', this._onPointerUp);
      window.addEventListener('blur', this._onBlur);
    }
  }

  detach() {
    if (typeof this.canvas.removeEventListener === 'function') {
      this.canvas.removeEventListener('pointerdown', this._onPointerDown);
      this.canvas.removeEventListener('pointermove', this._onPointerMove);
      this.canvas.removeEventListener('pointerup', this._onPointerUp);
      this.canvas.removeEventListener('wheel', this._onWheel);
    }
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('keydown', this._onKeyDown);
      window.removeEventListener('keyup', this._onKeyUp);
      window.removeEventListener('pointerup', this._onPointerUp);
      window.removeEventListener('blur', this._onBlur);
    }
  }

  /**
   * Clear single-frame edge flags at the end of each update tick.
   */
  endFrame() {
    this.keysPressed.clear();
    this.pointer.justPressed = false;
    this.pointer.justReleased = false;
    this.pointer.dragDx = 0;
    this.pointer.dragDy = 0;
    this.pointer.wheelDelta = 0;
  }

  isDown(key) {
    return this.keysDown.has(key.toLowerCase());
  }

  wasPressed(key) {
    return this.keysPressed.has(key.toLowerCase());
  }

  anyDown(keys) {
    for (const k of keys) {
      if (this.keysDown.has(k.toLowerCase())) return true;
    }
    return false;
  }

  _onKeyDown(e) {
    const key = e.key.toLowerCase();
    if (
      ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key) &&
      typeof e.preventDefault === 'function'
    ) {
      e.preventDefault();
    }
    if (!this.keysDown.has(key)) {
      this.keysPressed.add(key);
    }
    this.keysDown.add(key);
  }

  _onKeyUp(e) {
    this.keysDown.delete(e.key.toLowerCase());
  }

  _onPointerDown(e) {
    const pt = this.scaler.clientToVirtual(e.clientX, e.clientY);
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;
    this.pointer.lastX = pt.x;
    this.pointer.lastY = pt.y;
    this.pointer.down = true;
    this.pointer.justPressed = true;
    if (typeof this.canvas.focus === 'function') {
      this.canvas.focus();
    }
  }

  _onPointerMove(e) {
    const pt = this.scaler.clientToVirtual(e.clientX, e.clientY);
    if (this.pointer.down) {
      this.pointer.dragDx += pt.x - this.pointer.x;
      this.pointer.dragDy += pt.y - this.pointer.y;
    }
    this.pointer.x = pt.x;
    this.pointer.y = pt.y;
  }

  _onPointerUp(e) {
    if (this.pointer.down) {
      const pt = this.scaler.clientToVirtual(e.clientX ?? 0, e.clientY ?? 0);
      if (e.clientX !== undefined) {
        this.pointer.x = pt.x;
        this.pointer.y = pt.y;
      }
      this.pointer.down = false;
      this.pointer.justReleased = true;
    }
  }

  _onWheel(e) {
    if (typeof e.preventDefault === 'function') {
      e.preventDefault();
    }
    this.pointer.wheelDelta += Math.sign(e.deltaY || 0);
  }

  _onBlur() {
    this.keysDown.clear();
    this.keysPressed.clear();
    this.pointer.down = false;
  }
}
