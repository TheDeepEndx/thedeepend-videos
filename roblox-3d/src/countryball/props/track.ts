import { clamp, clamp01, lerp, smooth } from "./base";
import type { View } from "../Countryball";

/* Ways across the map in seconds of the whole video. A mover has ONE way through all scenes, so it never jumps, fades or restarts:
 * its legs (oars, sails, dust) come from the ground it really covers. */
export type LL = [number, number];
export type WayPoint = { t: number; ll: LL };
export const BASE = 4000;
export const world = (ll: LL): [number, number] => [((ll[0] * Math.PI) / 180) * BASE, -Math.asinh(Math.tan((ll[1] * Math.PI) / 180)) * BASE];
/** map place -> screen, for the camera of this frame */
export const lens = (view: View) => {
  const [cx, cy] = world([view.lon, view.lat]);
  const z = view.zoom;
  return { z, view, of: (w: [number, number]): [number, number] => [540 + (w[0] - cx) * z, 1100 + (w[1] - cy) * z], ll: (ll: LL): [number, number] => {
    const w = world(ll);
    return [540 + (w[0] - cx) * z, 1100 + (w[1] - cy) * z];
  } };
};
export type Lens = ReturnType<typeof lens>;
export type Gait = { /** pixels (zoom 1, size 1) per stride */ stride: number; min: number; max: number; lo: number; hi: number };
export const GALLOP: Gait = { stride: 330, min: 1.5, max: 2.7, lo: 14, hi: 170 };
export const AMBLE: Gait = { stride: 190, min: 0.75, max: 1.9, lo: 5, hi: 60 };
export const SAIL: Gait = { stride: 400, min: 0, max: 3, lo: 4, hi: 90 };

const DT = 1 / 120;
export type Mover = { from: number; to: number; at: (T: number) => { x: number; y: number; v: number; run: number; phase: number; dir: number; slow: number } };
/** pts: places with their times (the same place twice = it waits there). size = the size it is drawn at. */
export const way = (pts: WayPoint[], gait: Gait, size: number, o: { phase0?: number; dir0?: 1 | -1; /** start / end at full speed instead of standing */ flyIn?: boolean; flyOut?: boolean; /** always looks the way it started (ships) */ steady?: boolean } = {}): Mover => {
  const n = pts.length;
  const w = pts.map((p) => world(p.ll));
  const same = (i: number) => i >= 0 && i < n - 1 && Math.hypot(w[i + 1][0] - w[i][0], w[i + 1][1] - w[i][1]) < 1;
  // speed at every point: the mean of both sides (by time), 0 where it waits
  const tan = pts.map((_, i): [number, number] => {
    const seg = (j: number): [number, number] => {
      const d = pts[j + 1].t - pts[j].t;
      return [(w[j + 1][0] - w[j][0]) / d, (w[j + 1][1] - w[j][1]) / d];
    };
    if (n < 2 || same(i) || same(i - 1)) return [0, 0];
    if (i === 0) return o.flyIn ? seg(0) : [0, 0];
    if (i === n - 1) return o.flyOut ? seg(n - 2) : [0, 0];
    const [a, b] = [seg(i - 1), seg(i)];
    const [da, db] = [pts[i].t - pts[i - 1].t, pts[i + 1].t - pts[i].t];
    return [(a[0] * db + b[0] * da) / (da + db), (a[1] * db + b[1] * da) / (da + db)];
  });
  const t0 = pts[0].t;
  const t1 = pts[n - 1].t;
  const pos = (t: number): [number, number] => {
    if (t <= t0) return o.flyIn ? [w[0][0] + tan[0][0] * (t - t0), w[0][1] + tan[0][1] * (t - t0)] : w[0];
    if (t >= t1) return o.flyOut ? [w[n - 1][0] + tan[n - 1][0] * (t - t1), w[n - 1][1] + tan[n - 1][1] * (t - t1)] : w[n - 1];
    let i = 0;
    while (i < n - 2 && t > pts[i + 1].t) i++;
    const d = pts[i + 1].t - pts[i].t;
    const u = (t - pts[i].t) / d;
    const [u2, u3] = [u * u, u * u * u];
    const h = [2 * u3 - 3 * u2 + 1, u3 - 2 * u2 + u, -2 * u3 + 3 * u2, u3 - u2];
    return [0, 1].map((c) => h[0] * w[i][c] + h[1] * d * tan[i][c] + h[2] * w[i + 1][c] + h[3] * d * tan[i + 1][c]) as [number, number];
  };
  const pad = 1.5;
  const N = Math.ceil((t1 - t0 + 2 * pad) / DT);
  const X = new Float64Array(N + 1);
  const Y = new Float64Array(N + 1);
  const V = new Float64Array(N + 1);
  const R = new Float64Array(N + 1);
  const F = new Float64Array(N + 1);
  const D = new Float64Array(N + 1);
  const A = new Float64Array(N + 1);
  let dir = o.dir0 ?? 0;
  if (!dir) {
    const k = w.findIndex((q) => Math.abs(q[0] - w[0][0]) > 2);
    dir = (k > 0 ? Math.sign(w[k][0] - w[0][0]) : 1) as 1 | -1;
  }
  let face: number = dir;
  for (let i = 0; i <= N; i++) {
    const t = t0 - pad + i * DT;
    const p = pos(t);
    X[i] = p[0];
    Y[i] = p[1];
    if (i > 0) {
      const vx = (X[i] - X[i - 1]) / DT;
      const vy = (Y[i] - Y[i - 1]) / DT;
      V[i] = Math.hypot(vx, vy);
      if (!o.steady && Math.abs(vx) > 14 && Math.abs(vx) > V[i] * 0.16) dir = Math.sign(vx) as 1 | -1;
      face += clamp(dir - face, -DT / 0.075, DT / 0.075);
    }
    D[i] = face;
  }
  V[0] = V[1];
  let ph = 0;
  for (let i = 0; i <= N; i++) {
    const v = V[i] / size;
    R[i] = smooth(gait.lo, gait.hi, v);
    ph += R[i] > 0.01 ? clamp(v / gait.stride, gait.min, gait.max) * DT * Math.min(1, R[i] * 4) : 0;
    F[i] = ph;
    A[i] = i > 12 ? (V[i - 12] - V[i]) / (12 * DT) / size : 0;
  }
  const f0 = o.phase0 !== undefined ? o.phase0 - F[Math.round(pad / DT)] : 0;
  const read = (a: Float64Array, q: number) => {
    const i = clamp(Math.floor(q), 0, N - 1);
    return lerp(a[i], a[i + 1], clamp01(q - i));
  };
  return {
    from: t0,
    to: t1,
    at: (T) => {
      const q = clamp((T - t0 + pad) / DT, 0, N);
      const d = read(D, q);
      return { x: read(X, q), y: read(Y, q), v: read(V, q) / size, run: read(R, q), phase: read(F, q) + f0, dir: Math.abs(d) < 0.16 ? 0.16 * (d < 0 ? -1 : 1) : d, slow: clamp01(read(A, q) / 1500) };
    },
  };
};
/** 0 -> 1 -> 0 : in from a, out until b (e = how long each takes) */
export const span = (t: number, a: number, b: number, e = 0.16, e2 = e) => smooth(a, a + e, t) * (1 - smooth(b - e2, b, t));
