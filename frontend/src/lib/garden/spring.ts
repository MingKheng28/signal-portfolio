/** A damped spring on two axes: what a stem does after you brush past it. */
export interface Spring {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

/** About 1.3 swings a second, settling in roughly two seconds. */
const STIFFNESS = 68;
const DAMPING = 3.4;
const STEP = 1 / 120;

export const spring = (): Spring => ({ x: 0, y: 0, vx: 0, vy: 0 });

/** Advances the spring under a push (world units per second squared) and caps how far it bends. */
export function advance(s: Spring, pushX: number, pushY: number, dt: number, limit: number): void {
  // Fixed substeps keep it stable when a frame is slow.
  let left = Math.min(dt, 0.1);
  while (left > 0) {
    const h = Math.min(left, STEP);
    left -= h;
    s.vx += (pushX - STIFFNESS * s.x - DAMPING * s.vx) * h;
    s.vy += (pushY - STIFFNESS * s.y - DAMPING * s.vy) * h;
    s.x += s.vx * h;
    s.y += s.vy * h;
  }
  const length = Math.hypot(s.x, s.y);
  if (length > limit) {
    const k = limit / length;
    s.x *= k;
    s.y *= k;
    s.vx *= 0.6;
    s.vy *= 0.6;
  }
}
