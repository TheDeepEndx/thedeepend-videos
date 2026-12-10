export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const smooth = (t: number) => {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
};
/** Smoother-step: zero velocity and acceleration at both ends. */
export const smoother = (t: number) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
/** 0..1 progress of time between a and b, eased. */
export const between = (time: number, a: number, b: number) => smooth((time - a) / Math.max(0.0001, b - a));

export type Gait = {
  position: V3;
  rotationY: number;
  /** Stride phase in radians, tied to distance so feet don't slide. */
  walk: number;
  /** 0..1 how much the gait is applied (eases in/out with speed). */
  walkAmount: number;
  run: boolean;
};

/**
 * Move a character from A to B between two times with eased speed.
 * The stride phase follows distance travelled, so legs slow down with the body.
 */
export const travel = (
  time: number,
  opts: { from: V3; to: V3; start: number; end: number; run?: boolean; face?: number },
): Gait => {
  const { from, to, start, end, run = false } = opts;
  const dur = Math.max(0.0001, end - start);
  const u = clamp01((time - start) / dur);
  const p = smoother(u);
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const dist = Math.hypot(dx, dz);
  const stride = run ? 3.4 : 2.4;
  const travelled = dist * p;
  // Speed relative to peak speed (smoother-step derivative peaks at 1.875).
  const v = (30 * u * u * (1 - u) * (1 - u)) / 1.875;
  const heading = dist > 0.01 ? Math.atan2(dx, dz) : opts.face ?? 0;
  const moving = u > 0 && u < 1;
  return {
    position: lerp3(from, to, p),
    rotationY: moving || opts.face === undefined ? heading : opts.face,
    walk: (travelled / stride) * Math.PI * 2,
    walkAmount: clamp01(Math.pow(v, 0.6)) * (moving ? 1 : 0),
    run,
  };
};

/** Turn smoothly from one heading to another. */
export const turn = (time: number, a: number, b: number, start: number, dur = 0.4) => lerp(a, b, between(time, start, start + dur));
