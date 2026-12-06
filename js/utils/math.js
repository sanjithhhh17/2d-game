/**
 * Shared math and angle helper utilities.
 */

export const TAU = Math.PI * 2;

/**
 * Clamp a numeric value between min and max.
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Linear interpolation between a and b by factor t in [0, 1].
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Normalize an angle in radians to [0, 2π).
 */
export function normalizeAngle(angle) {
  const wrapped = angle % TAU;
  return wrapped < 0 ? wrapped + TAU : wrapped;
}

/**
 * Shortest signed angular difference from `fromAngle` to `toAngle` in [-π, π].
 */
export function angleDiff(fromAngle, toAngle) {
  let diff = normalizeAngle(toAngle - fromAngle);
  if (diff > Math.PI) {
    diff -= TAU;
  }
  return diff;
}

export function degToRad(degrees) {
  return (degrees * Math.PI) / 180;
}

export function radToDeg(radians) {
  return (radians * 180) / Math.PI;
}

export function dist(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}
