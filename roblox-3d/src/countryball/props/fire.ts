import { TAU, clamp01, glow, lerp, rnd } from "./base";
import type { Ctx, P, Tex } from "./base";
import { puff } from "./fx";

/* Fire (first used for England's eight fire ships, 1588): tongues that lick, lean with the wind and break off, embers that fly
 * away, thick smoke that is lit from below. Everything is a function of the time. */

/** one tongue of flame: base at x, y; b = half width, H = height, wind leans the tip (+ = right) */
const tongue = (x: number, y: number, b: number, H: number, t: number, seed: number, wind: number) => {
  const p = new Path2D();
  const n = 9;
  const L: P[] = [];
  const R: P[] = [];
  const v = 5.6 + 2.2 * rnd(seed, 1);
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const sway = Math.sin(t * v * 1.7 - u * 5.2 + seed * 2.3) * b * 0.55 * u + Math.sin(t * v * 2.9 - u * 9 + seed) * b * 0.2 * u;
    const cx = x + sway + wind * H * 0.42 * u * u;
    const w = b * Math.pow(1 - u, 0.85) * (0.74 + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25 + 0.22))) + (i === n ? 0 : b * 0.05);
    L.push([cx - w, y - H * u]);
    R.unshift([cx + w, y - H * u]);
  }
  const all = [...L, ...R];
  p.moveTo(...all[0]);
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1];
    const q = all[i];
    p.quadraticCurveTo(a[0], a[1], (a[0] + q[0]) / 2, (a[1] + q[1]) / 2);
  }
  p.quadraticCurveTo(x + b * 0.2, y + b * 0.75, ...L[0]);
  p.closePath();
  return p;
};
const flick = (t: number, s: number) => 0.8 + 0.16 * Math.sin(t * 11.3 + s * 4.1) + 0.12 * Math.sin(t * 17.9 + s * 2.7) + 0.08 * Math.sin(t * 7.1 + s);

/** A row of flames from x0 to x1 (at y(u)), up to H high. k = 0 none .. 1 full. */
export const flames = (c: Ctx, x0: number, x1: number, y: (u: number) => number, H: number, t: number, k: number, o: { n?: number; seed?: number; wind?: number } = {}) => {
  if (k <= 0.02) return;
  const { n = 9, seed = 0, wind = 0.4 } = o;
  const b = ((x1 - x0) / n) * 0.95;
  const at = Array.from({ length: n }, (_, i) => {
    const u = (i + 0.5) / n;
    const mid = 0.62 + 0.5 * Math.sin(Math.PI * u) * (0.7 + 0.6 * rnd(i, seed + 2));
    return { u, x: lerp(x0, x1, u) + (rnd(i, seed + 3) - 0.5) * b, y: y(u), h: H * k * mid * flick(t, i + seed), s: seed * 7 + i };
  });
  for (const [hw, hh, dy, col] of [[1.12, 1, 0, "#d9300a"], [0.92, 0.86, 1, "#ff6a10"], [0.64, 0.62, 2, "#ffb31f"], [0.36, 0.38, 3, "#fff3a6"]] as const) {
    c.fillStyle = col;
    for (const a of at) c.fill(tongue(a.x, a.y + dy, b * hw * Math.sqrt(k), a.h * hh, t, a.s, wind));
  }
  // tips that break off and fly on
  for (let i = 0; i < n; i++) {
    const cyc = t * (1.5 + rnd(i, seed + 8)) + rnd(i, seed + 9);
    const v = cyc - Math.floor(cyc);
    const a = at[(i * 3 + Math.floor(cyc)) % n];
    const s = (1 - v) * b * 0.5 * k;
    if (s < 0.6) continue;
    c.fillStyle = v < 0.4 ? "#ffb31f" : "#ff6a10";
    const px = a.x + wind * H * (0.3 + 0.75 * v) + Math.sin(v * 9 + i) * b * 0.4;
    const py = a.y - a.h * (0.86 + 0.6 * v);
    c.beginPath();
    c.ellipse(px, py, s * 0.62, s * 1.25, wind * 0.6, 0, TAU);
    c.fill();
  }
};

/** sparks that are carried away from a fire at x, y (w = its width) */
export const embers = (c: Ctx, x: number, y: number, w: number, s: number, t: number, k: number, seed = 0, wind = 0.5) => {
  if (k <= 0.02) return;
  for (let i = 0; i < 26; i++) {
    const life = 0.9 + 0.8 * rnd(i, seed + 1);
    const cyc = t / life + rnd(i, seed + 2);
    const v = cyc - Math.floor(cyc);
    const n = i + Math.floor(cyc) * 31;
    const px = x + (rnd(n, seed + 3) - 0.5) * w + wind * s * 190 * v + Math.sin(v * 8 + i) * 12 * s;
    const py = y - s * (30 + (170 + 150 * rnd(n, seed + 4)) * v);
    const r = s * (1.6 + 2.4 * rnd(i, seed + 5)) * (1 - v * 0.7);
    c.fillStyle = `rgba(255,${Math.round(lerp(240, 120, v))},${Math.round(lerp(150, 20, v))},${k * (1 - v * v)})`;
    c.beginPath();
    c.arc(px, py, r, 0, TAU);
    c.fill();
  }
};

/** smoke from a fire: rolls up, leans with the wind, orange where the fire lights it */
export const smoke = (c: Ctx, tex: Tex, x: number, y: number, s: number, t: number, k: number, seed = 0, wind = 0.5) => {
  if (k <= 0.02) return;
  const lit = tex.tint("puff2", "#b8521c");
  const dark = tex.tint("puff1", "#3a3340");
  const n = 13;
  for (let i = n - 1; i >= 0; i--) {
    const v = (i + ((t * 1.5 + seed * 0.37) % 1)) / n;
    const id = Math.floor(t * 1.5 + seed * 0.37) - i;
    const px = x + wind * s * 330 * v * v + wind * s * 60 * v + (rnd(id, seed) - 0.5) * 46 * s;
    const py = y - s * 330 * v;
    const r = s * (24 + 86 * v);
    const a = k * 0.78 * Math.min(1, v * 6) * Math.pow(1 - v, 0.9);
    puff(c, v < 0.24 ? lit : dark, px, py, r, a, id + v * 0.8, 1.15);
  }
};

/** the light a fire throws on everything around it (painted over all, in the dark) */
export const fireLight = (c: Ctx, x: number, y: number, r: number, t: number, k: number, seed = 0) => {
  const f = 0.9 + 0.07 * Math.sin(t * 13 + seed * 3) + 0.05 * Math.sin(t * 21 + seed);
  glow(c, x, y, r * f, r * f, "rgba(255,138,30,1)", 0.42 * k);
  glow(c, x, y, r * 0.42 * f, r * 0.42 * f, "rgba(255,214,110,1)", 0.4 * k);
};
export { clamp01 };
