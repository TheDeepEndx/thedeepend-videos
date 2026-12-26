import timingJson from "../carthage-timing.json";
import type { StoryTiming } from "../DuelStory";
import { clamp01, glow, lerp, rnd, smooth } from "./base";
import type { Ctx, P, Tex } from "./base";
import { drawElephant } from "./elephant";
import type { ElephantPose } from "./elephant";
import * as fx from "./fx";
import type { Mini } from "./mini";
import { drawGalley } from "./ships";
import { SAIL, lens, span, way } from "./track";
import type { Gait, LL, Lens, Mover, WayPoint } from "./track";

/* Everything that moves in Carthage vs Rome besides the balls: his war elephants (one long walk from Tunis over Gibraltar and the
 * Pyrenees into the snow of the Alps), Rome's galleys, the snow. All times are seconds of the video; every mover has one way
 * through all scenes and is changed for another one only where the camera cannot see it. */
const timing = timingJson as StoryTiming;
const L = (i: number) => timing.lines[i].start;
const W = (i: number, word: string) => timing.words.find((x) => x.start >= L(i) - 0.2 && x.text.replace(/[^A-Za-z]/g, "") === word)?.start ?? L(i);
const TOTAL = timing.lines[timing.lines.length - 1].end;
const won = (i: number) => timing.duels[i].start + timing.duels[i].clashes[timing.duels[i].clashes.length - 1];
const p = (t: number, lon: number, lat: number): WayPoint => ({ t, ll: [lon, lat] });
const seen = (x: number, y: number, pad: number) => x > -pad && x < 1080 + pad && y > -pad && y < 1920 + pad;

/* ---------- elephants ---------- */
const MARCH: Gait = { stride: 205, min: 0.7, max: 2.35, lo: 5, hi: 70 };
const SPEAR: Mini = { flag: "carthage", weapon: "spear" };
const ARCHER: Mini = { flag: "carthage", weapon: "bow" };
type Beast = { mv: Mover; s: number; from: number; to: number; seed: number; tower: boolean; crew?: Mini[]; pose?: (T: number) => Partial<ElephantPose> };
/** where the three stand when the video begins, and where the last charge ends: the loop closes on them */
const HOME: LL[] = [[10.9, 34.1], [16.4, 32.0], [20.2, 31.3]];
const SZ = [1.12, 1.3, 1.18];
const call = (at: number, d = 0.95) => (T: number) => span(T, at, at + d, 0.2, 0.3);
const walkOn = W(3, "walk");
const PYR = W(6, "Are");
const HERD: { pts: WayPoint[]; to: number; tower: boolean; crew?: Mini[]; pose: (T: number) => Partial<ElephantPose> }[] = [
  {
    // the first one: right behind him all the way, over the Pyrenees, up into the Alps
    tower: true,
    crew: [SPEAR, ARCHER],
    to: 37.6,
    pts: [
      p(0, ...HOME[0]), p(walkOn + 0.05, ...HOME[0]), p(9.4, 4.4, 34.8), p(10.9, -3.6, 34.7), p(11.35, -5.5, 35.9), p(11.8, -5.2, 37.2), p(12.7, -3.6, 41.0), p(13.35, -3.4, 43.0), p(16.7, -3.4, 43.0), p(17.5, -1.7, 42.6), p(18.9, 2.3, 42.3), p(22.75, 2.3, 42.3),
      p(24.2, 4.4, 45.4), p(25.3, 5.0, 46.3), p(28.2, 6.5, 46.9), p(38, 6.5, 46.9),
    ],
    pose: (T) => ({ trumpet: Math.max(call(won(0) + 0.06)(T), call(PYR + 0.1, 1.1)(T), call(won(1) + 0.1, 0.8)(T), call(won(2) + 0.2, 1.1)(T)) }),
  },
  {
    // the one he rides over the peaks: no tower, only the saddle
    tower: false,
    to: 37.6,
    pts: [
      p(0, ...HOME[1]), p(3.5, ...HOME[1]), p(5.3, 14.6, 32.5), p(walkOn + 0.2, 14.6, 32.5), p(9.6, 8.2, 33.6), p(11.5, 0.2, 34.6), p(12.9, -4.9, 34.3), p(16.35, -4.9, 34.3), p(16.8, -5.5, 36.0), p(17.5, -5.0, 39.2), p(18.6, -3.9, 41.2), p(19.2, -3.6, 41.5), p(22.72, -3.6, 41.5),
      p(23.5, 0.0, 44.0), p(24.5, 4.4, 45.9), p(L(9), 6.7, 46.2), p(26.5, 8.5, 46.3), p(27.4, 10.2, 46.6), p(28.6, 11.9, 46.7), p(38, 11.9, 46.7),
    ],
    pose: (T) => ({ trumpet: Math.max(call(won(0) + 0.2)(T), call(W(9, "just") + 0.02, 0.9)(T), call(won(2) + 0.02, 1.1)(T)) }),
  },
  {
    // the last one goes no further than Spain and guards it
    tower: true,
    crew: [ARCHER, SPEAR],
    to: 41.0,
    pts: [
      p(0, ...HOME[2]), p(3.6, ...HOME[2]), p(5.6, 18.1, 31.4), p(walkOn + 0.3, 18.1, 31.4), p(9.9, 12.4, 32.8), p(12.0, 5.2, 34.4), p(13.4, 2.4, 35.3), p(16.4, 2.4, 35.3), p(17.4, -3.2, 34.9), p(17.8, -5.5, 35.9), p(18.3, -5.2, 37.4), p(19.6, -1.1, 39.2), p(20.0, -0.8, 39.4), p(L(11) + 0.1, -0.8, 39.4),
      p(35.6, -3.4, 43.2), p(won(3) + 0.05, -3.4, 43.2), p(41.0, -13.5, 43.0),
    ],
    pose: (T) => ({ trumpet: Math.max(call(won(0) + 0.33)(T), call(won(1) + 0.25, 0.9)(T), call(36.0, 0.8)(T)) }),
  },
];
const BEASTS: Beast[] = HERD.map((h, i) => ({ mv: way(h.pts, MARCH, SZ[i], { dir0: -1 }), s: SZ[i], from: 0, to: h.to, seed: i * 3 + 1, tower: h.tower, crew: h.crew, pose: h.pose }));
/** three more come up from the desert for the last battle and stop where the first three stand at the start */
const LAST: WayPoint[][] = [
  [p(39.5, 24.4, 31.0), p(42.0, 12.4, 33.6), p(42.5, ...HOME[0]), p(TOTAL + 1, ...HOME[0])],
  [p(39.7, 28.0, 31.2), p(42.3, 17.6, 31.9), p(42.8, ...HOME[1]), p(TOTAL + 1, ...HOME[1])],
  [p(40.0, 31.0, 30.6), p(42.7, 21.4, 31.2), p(43.2, ...HOME[2]), p(TOTAL + 1, ...HOME[2])],
];
LAST.forEach((pts, i) => BEASTS.push({ mv: way(pts, MARCH, SZ[i], { dir0: -1 }), s: SZ[i], from: 39.5, to: TOTAL + 1, seed: i * 3 + 1, tower: HERD[i].tower, crew: HERD[i].crew, pose: (T) => ({ trumpet: call(L(13) + 0.3 + i * 0.9, 1.0)(T) }) }));
const RIDE = BEASTS[1];

const place = (b: Beast, T: number, ln: Lens) => {
  const m = b.mv.at(T);
  const [x, y] = ln.of([m.x, m.y]);
  return { m, x, y, s: b.s * ln.z };
};
/** the saddle of the elephant he rides (screen), with its sway: the same sums as in drawElephant */
export const saddle = (T: number, view: { lon: number; lat: number; zoom: number }) => {
  const { m, x, y, s } = place(RIDE, T, lens(view));
  const f = m.phase * Math.PI * 2;
  const bob = -Math.abs(Math.sin(f)) * 6 * m.run - Math.sin(T * 1.7 + RIDE.seed) * 1.2 * (1 - m.run);
  return { x: x + (4 + Math.sin(f) * 3 * m.run) * s * m.dir, y: y + (-212 + bob) * s, sway: Math.sin(f) * 3.2 * m.run };
};
/** in France they stand nearer to us than the balls */
const inFront = (T: number) => T > 17.62 && T < 22.72;
const beasts = (c: Ctx, tex: Tex, T: number, ln: Lens, jobs: Job[]) => {
  for (const b of BEASTS) {
    if (T < b.from || T > b.to) continue;
    const { m, x, y, s } = place(b, T, ln);
    if (!seen(x, y, 460 * s)) continue;
    const cold = T > 23.4 && T < 38 ? smooth(3545, 3625, -b.mv.at(T).y) : 0; // the snow gets deeper up to 46 degrees north
    jobs.push({
      y: y - 1,
      draw: () =>
        fx.dust(c, tex, T, (e) => {
          const q = place(b, Math.max(e, b.from), ln);
          return { x: q.x - q.m.dir * 60 * q.s, y: q.y, s: q.s * 1.15, v: e < b.from - 0.3 ? 0 : q.m.run * (0.55 + 0.45 * clamp01(q.m.v / 300)), dir: Math.sign(q.m.dir) };
        }, { seed: b.seed + 40, color: cold > 0.5 ? "#f2f8ff" : "#d9bf94", size: cold > 0.5 ? 1.25 : 1.1, clods: cold < 0.5 }),
    });
    jobs.push({
      y,
      draw: () => {
        glow(c, x, y + 3 * s, 190 * s, 26 * s, "rgba(4,4,14,1)", 0.5);
        drawElephant(c, x, y, s, m.dir, { phase: m.phase, walk: m.run, t: T, tower: b.tower, crew: b.crew, seed: b.seed, ...(b.pose?.(T) ?? {}) });
        // knee-deep in snow
        if (cold > 0.01) {
          const im = tex.tint("puff1", "#f4f9ff");
          for (let i = 0; i < 9; i++) fx.puff(c, im, x + (-150 + i * 37) * s, y + (4 + 5 * Math.sin(i * 2.1)) * s, (30 + 9 * rnd(i, b.seed)) * s * (0.5 + 0.5 * cold), 0.9 * cold, i, 1.7);
        }
      },
    });
  }
};

/* ---------- galleys ---------- */
type Ship = { mv: Mover; k: number; dir: 1 | -1; from: number; to: number; seed: number; crew: Mini[] };
const ROW: Mini[] = [{ flag: "rome", weapon: "spear" }, { flag: "rome", weapon: "spear" }];
const sail = (k: number, dir: 1 | -1, from: number, to: number, seed: number, pts: WayPoint[], o: { flyIn?: boolean; flyOut?: boolean } = {}): Ship => ({ mv: way(pts, SAIL, k, { dir0: dir, steady: true, ...o }), k, dir, from, to, seed, crew: ROW });
/** each patrol leaves the last second at the place and speed at which it enters the first one */
const SWAP = 37.5; // Spain fills the picture: nobody sees them change
const SHIPS: Ship[] = [
  sail(0.95, 1, 0, TOTAL + 1, 1, [p(0, 2.1, 38.0), p(4.6, 4.6, 38.7), p(9.3, 6.5, 39.6), p(26, 6.5, 39.6), p(31, 6.7, 38.9), p(TOTAL, 6.7, 38.9)].slice(0, 4), { flyIn: true }),
  sail(0.8, 1, 0, SWAP, 2, [p(0, 4.4, 41.2), p(5, 6.0, 41.5), p(9.3, 7.2, 41.9), p(38, 7.2, 41.9)], { flyIn: true }),
  sail(0.8, 1, SWAP, TOTAL + 1, 2, [p(SWAP, 2.6, 40.8), p(TOTAL - 5.4, 2.6, 40.8), p(TOTAL, 4.4, 41.2)], { flyOut: true }),
  sail(0.92, -1, 0, SWAP, 3, [p(0, 20.2, 36.4), p(5.2, 18.6, 37.3), p(8.2, 17.8, 37.7), p(38, 17.8, 37.7)], { flyIn: true }),
  sail(0.92, -1, SWAP, TOTAL + 1, 3, [p(SWAP, 23.0, 35.0), p(39.2, 23.0, 35.0), p(TOTAL, 20.2, 36.4)], { flyOut: true }),
  sail(0.74, -1, 0, SWAP, 4, [p(0, 14.4, 40.0), p(5.2, 12.5, 39.6), p(8.9, 11.0, 39.4), p(31.6, 11.0, 39.4), p(33.0, 7.6, 40.9), p(34.2, 4.6, 41.2), p(35.3, 2.4, 41.1), p(38, 2.4, 41.1)], { flyIn: true }),
  sail(0.74, -1, SWAP, TOTAL + 1, 4, [p(SWAP, 15.3, 40.1), p(43.4, 15.3, 40.1), p(TOTAL, 14.4, 40.0)], { flyOut: true }),
];
SHIPS[0].to = SWAP;
SHIPS.push(sail(0.95, 1, SWAP, TOTAL + 1, 1, [p(SWAP, 0.2, 37.2), p(TOTAL - 4, 0.2, 37.2), p(TOTAL, 2.1, 38.0)], { flyOut: true }));

/** The big galley that comes for Rome during the fight, waits, and carries it to Spain. */
export const BOARD = W(10, "So") + 0.06; // he jumps
export const ABOARD = BOARD + 0.42;
export const LANDS = L(11) + 0.72; // he jumps off
export const ASHORE = LANDS + 0.4;
const BIG = 1.75;
const FLAG: Ship = sail(BIG, -1, 27.8, 43, 6, [p(27.9, 23.0, 34.6), p(29.3, 16.2, 35.6), p(30.3, 12.3, 37.0), p(31.4, 11.5, 39.6), p(ABOARD, 11.5, 39.6), p(ABOARD + 0.75, 8.0, 38.4), p(34.2, 4.6, 37.6), p(LANDS + 0.15, 2.0, 36.75), p(43, 2.0, 36.75)]);
/** where a ball of radius r (world px) stands on its deck: near the stern, so that the sail still draws */
export const deck = (T: number, view: { lon: number; lat: number; zoom: number }, r: number) => {
  const ln = lens(view);
  const m = FLAG.mv.at(T);
  const [x, y] = ln.of([m.x, m.y]);
  const s = BIG * ln.z;
  const w0 = Math.sin(-T * 3.1 + FLAG.seed) * 3 + Math.sin(T * 2.3 + FLAG.seed * 2) * 1.4;
  return { x: x + 62 * s, y: y + (w0 * 0.8 + Math.sin(T * 1.9 + FLAG.seed) * 3 + 2) * s - r * 0.93 * ln.z };
};
const flagship = (c: Ctx, tex: Tex, T: number, ln: Lens, part: "back" | "front") => {
  if (T < FLAG.from || T > FLAG.to) return;
  const m = FLAG.mv.at(T);
  const [x, y] = ln.of([m.x, m.y]);
  const s = BIG * ln.z;
  if (!seen(x, y, 380 * s)) return;
  drawGalley(c, tex, x, y, s, -1, { t: T, speed: m.run, seed: FLAG.seed, flag: "#d0302c", part });
};

type Job = { y: number; draw: () => void };
/** the water where he is: living, with crests */
const SEAS: { ll: LL; rx: number; ry: number; n: number }[] = [
  { ll: [5.2, 39.6], rx: 190, ry: 220, n: 40 }, { ll: [12.2, 39.6], rx: 130, ry: 100, n: 26 }, { ll: [18.4, 36.6], rx: 200, ry: 200, n: 40 }, { ll: [12.6, 35.4], rx: 100, ry: 70, n: 14 }, { ll: [-10.6, 40.4], rx: 70, ry: 260, n: 18 }, { ll: [15.4, 43.2], rx: 90, ry: 60, n: 10 },
];
/** wind off the summits: a plume of snow behind each high peak */
const PLUMES: LL[] = [[7.1, 48.6], [7.8, 48.2], [9.9, 48.9], [10.6, 48.3], [12.1, 48.0], [12.8, 48.7], [6.5, 47.4]];
const cold = (T: number) => smooth(23.0, 24.0, T) * (1 - smooth(31.2, 32.4, T));

export const carthageUnder = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const z = ln.z;
  SEAS.forEach((q, i) => {
    const [x, y] = ln.ll(q.ll);
    if (seen(x, y, 380 * z)) fx.ripples(c, T, { x, y, rx: q.rx * z, ry: q.ry * z }, q.n, 0.9 * z, { seed: i * 7 + 2 });
  });
  const plume = tex.tint("puff2", "#f3f8ff");
  PLUMES.forEach((ll, i) => {
    const [x, y] = ln.ll(ll);
    if (!seen(x, y, 300 * z)) return;
    for (let k = 0; k < 9; k++) {
      const u = (T * 0.75 + rnd(k, i + 3) + k / 9) % 1;
      fx.puff(c, plume, x + (6 + 150 * u) * z, y + (-20 * u + 8 * Math.sin(u * 7 + i)) * z, (12 + 40 * u) * z, 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.08)) * (1 - u * 0.5), k + u, 1.9);
    }
  });
  const jobs: Job[] = [];
  for (const sh of SHIPS) {
    if (T < sh.from || T >= sh.to) continue;
    const m = sh.mv.at(T);
    const [x, y] = ln.of([m.x, m.y]);
    const s = sh.k * z;
    if (!seen(x, y, 380 * s)) continue;
    jobs.push({ y, draw: () => drawGalley(c, tex, x, y, s, sh.dir, { t: T, speed: m.run, seed: sh.seed, flag: "#d0302c", crew: sh.crew }) });
  }
  const f = FLAG.mv.at(T);
  jobs.push({ y: ln.of([f.x, f.y])[1], draw: () => flagship(c, tex, T, ln, "back") });
  if (T <= BOARD || T >= LANDS) jobs.push({ y: ln.of([f.x, f.y])[1] + 0.5, draw: () => flagship(c, tex, T, ln, "front") });
  if (!inFront(T)) beasts(c, tex, T, ln, jobs);
  jobs.sort((a, b) => a.y - b.y).forEach((j) => j.draw());
};

export const carthageOver = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  // he stands IN the ship: its side is in front of him
  if (T > BOARD && T < LANDS) flagship(c, tex, T, ln, "front");
  if (inFront(T)) {
    const jobs: Job[] = [];
    beasts(c, tex, T, ln, jobs);
    jobs.sort((a, b) => a.y - b.y).forEach((j) => j.draw());
  }
  const k = cold(T);
  if (k > 0.01) fx.snow(c, T, k * lerp(1, 0.45, smooth(26.8, 27.8, T)), 0.75);
  const spl = (at: number, ll: LL, size: number) => {
    if (T > at && T < at + 1.3) {
      const [x, y] = ln.ll(ll);
      fx.splash(c, tex, x, y, size * ln.z, T - at, 5);
    }
  };
  spl(ABOARD, [11.9, 39.5], 0.9);
  spl(LANDS + 0.12, [1.0, 36.8], 0.9);
};
export type { P };
