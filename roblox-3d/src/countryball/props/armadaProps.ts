import timingJson from "../armada-timing.json";
import { stand } from "../DuelStory";
import type { StoryTiming } from "../DuelStory";
import type { View } from "../Countryball";
import { TAU, blob, clamp01, glow, lerp, rnd, smooth, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import { fireLight } from "./fire";
import * as fx from "./fx";
import { HALF, drawGalleon } from "./galleon";
import type { Nation } from "./galleon";
import { miniBall } from "./mini";
import type { Mini } from "./mini";
import { BASE, SAIL, lens, span, way, world } from "./track";
import type { LL, Lens, Mover, WayPoint } from "./track";

/* Everything that moves in the Spanish Armada video besides the balls: Spain's flagship and its fleet (one long voyage from the
 * Atlantic through the Channel into the North Sea), England's ship, the eight burning ships, the soldiers, the night. All times are
 * seconds of the video. Ships are placed by their WATERLINE; a ball that stands in one sits 'R + 30 k' world pixels above it. */
const timing = timingJson as StoryTiming;
export const L = (i: number) => timing.lines[i].start;
export const W = (i: number, word: string) => timing.words.find((x) => x.start >= L(i) - 0.2 && x.text.replace(/[^A-Za-z]/g, "") === word)?.start ?? L(i);
export const TOTAL = timing.lines[timing.lines.length - 1].end;
export const won = (i: number) => timing.duels[i].start + timing.duels[i].clashes[timing.duels[i].clashes.length - 1];
const p = (t: number, lon: number, lat: number): WayPoint => ({ t, ll: [lon, lat] });
const seen = (x: number, y: number, pad: number) => x > -pad && x < 1080 + pad && y > -pad && y < 1920 + pad;
const unworld = (x: number, y: number): LL => [((x / BASE) * 180) / Math.PI, (Math.atan(Math.sinh(-y / BASE)) * 180) / Math.PI];

/* ---------- the places of the fights (the talk before each one is staged on the same spots) ---------- */
export const V_POR: View = { lon: -5.4, lat: 40.0, zoom: 1.2 };
export const V_BEL: View = { lon: 3.1, lat: 51.75, zoom: 1.6 };
export const V_NED: View = { lon: 4.6, lat: 53.1, zoom: 1.5 };
export const V_SEA: View = { lon: 2.6, lat: 56.2, zoom: 1.1 };
export const V_DU: View = { lon: 5.0, lat: 53.4, zoom: 1.35 };
export const V_END: View = { lon: -11.2, lat: 49.9, zoom: 1.05 };
export const PO = { spa: stand({ view: V_POR, side: 1 }, "attacker"), por: stand({ view: V_POR, side: 1 }, "defender") };
export const BE = { spa: stand({ view: V_BEL, side: -1 }, "attacker"), bel: stand({ view: V_BEL, side: -1 }, "defender") };
export const NE = { spa: stand({ view: V_NED, side: -1 }, "attacker"), ned: stand({ view: V_NED, side: -1 }, "defender") };
export const SEA = { eng: stand({ view: V_SEA, side: -1 }, "attacker"), spa: stand({ view: V_SEA, side: -1 }, "defender") };
export const DU = { ned: stand({ view: V_DU, side: 1 }, "attacker"), spa: stand({ view: V_DU, side: 1 }, "defender") };
export const EN = { spa: stand({ view: V_END, side: -1 }, "attacker"), eng: stand({ view: V_END, side: -1 }, "defender") };
/** the opening picture */
export const S0 = { ll: [-13.4, 48.2] as LL, R: 205 };
export const E0 = { ll: [-5.7, 50.5] as LL, R: 172 };

/* ---------- the two flagships ---------- */
type Key = { t: number; ll: LL; k: number; R: number };
/** the ship under a ball that stands at this place */
const below = (t: number, b: { ll: LL; R: number }, k: number, dir: 1 | -1): Key => {
  const [x, y] = world(b.ll);
  return { t, ll: unworld(x - 5 * k * dir, y + b.R + 30 * k), k, R: b.R };
};
type Flagship = { mv: Mover; keys: Key[]; from: number; to: number; seed: number; nation: Nation; dir: (T: number) => number; crew: Mini[] };
const flagship = (nation: Nation, keys: Key[], from: number, to: number, seed: number, turns: { t: number; d: 1 | -1 }[], crew: Mini[], o: { flyIn?: boolean; flyOut?: boolean } = {}): Flagship => ({
  nation,
  keys,
  from,
  to,
  seed,
  crew,
  mv: way(keys.map((q) => ({ t: q.t, ll: q.ll })), SAIL, 1, { steady: true, dir0: 1, ...o }),
  dir: (T) => {
    let d = turns[0].d as number;
    for (const q of turns.slice(1)) d = lerp(d, q.d, smooth(q.t - 0.16, q.t + 0.16, T));
    return Math.abs(d) < 0.14 ? 0.14 * (d < 0 ? -1 : 1) : d;
  },
});
const size = (f: Flagship, T: number) => {
  const q = f.keys;
  if (T <= q[0].t) return q[0];
  for (let i = 1; i < q.length; i++) if (T < q[i].t) {
    const u = smooth(q[i - 1].t, q[i].t, T);
    return { k: lerp(q[i - 1].k, q[i].k, u), R: lerp(q[i - 1].R, q[i].R, u) };
  }
  return q[q.length - 1];
};
const MATES: Mini[] = [{ flag: "spain", weapon: "none" }, { flag: "spain", weapon: "none" }, { flag: "spain", weapon: "none" }, { flag: "spain", weapon: "spear" }, { flag: "spain", weapon: "spear" }];
const TARS: Mini[] = [{ flag: "england", weapon: "none" }, { flag: "england", weapon: "none" }, { flag: "england", weapon: "none" }, { flag: "england", weapon: "none" }, { flag: "england", weapon: "none" }];

/** he jumps ashore in Spain, and comes back on board */
export const ASHORE = 6.12;
export const ABOARD = 12.66;
export const STUCK = W(6, "big") + 0.02;
const CAUGHT = L(10);
const S1 = flagship(
  "spain",
  [
    below(0, S0, 1.85, 1), below(4.95, S0, 1.85, 1),
    { t: 6.15, ll: [-10.0, 44.55], k: 1.6, R: 180 }, { t: 6.5, ll: [-10.2, 44.7], k: 1.5, R: 180 }, { t: 8.3, ll: [-14.2, 47.0], k: 1.2, R: 170 }, { t: 10.6, ll: [-9.0, 46.3], k: 1.2, R: 160 },
    { t: ABOARD - 0.1, ll: [-4.6, 44.75], k: 1.25, R: 150 }, { t: ABOARD + 0.06, ll: [-4.6, 44.8], k: 1.25, R: 150 },
    { t: 13.2, ll: [-6.5, 47.4], k: 1.15, R: 145 }, { t: 13.6, ll: [-5.2, 48.95], k: 1.0, R: 138 }, { t: 14.05, ll: [-2.4, 49.8], k: 0.9, R: 132 },
    below(14.75, BE.spa, 0.85, 1), below(19.45, BE.spa, 0.85, 1),
    below(20.2, { ll: [NE.spa.ll[0] - 0.35, NE.spa.ll[1] - 0.12], R: NE.spa.R }, 0.98, 1), below(STUCK, NE.spa, 1.0, 1), below(CAUGHT + 0.62, NE.spa, 1.0, 1),
    { t: CAUGHT + 1.15, ll: [3.6, 53.2], k: 1.1, R: 165 }, below(L(11) + 0.78, SEA.spa, 1.3, 1), below(L(12) + 0.12, SEA.spa, 1.3, 1),
    below(L(12) + 1.5, DU.spa, 1.05, 1), below(43, DU.spa, 1.05, 1),
  ],
  0,
  42.9,
  1,
  [{ t: 0, d: 1 }],
  MATES,
);
/** one of the few that come home, round Scotland and Ireland */
const S2 = flagship(
  "spain",
  [{ t: 41.2, ll: [-9.6, 61.6], k: 1.0, R: 198 }, { t: 41.95, ll: [-14.2, 56.6], k: 1.2, R: 198 }, below(42.95, EN.spa, 1.75, 1), below(TOTAL - 0.5, EN.spa, 1.75, 1), below(TOTAL, S0, 1.85, 1)],
  41.2,
  TOTAL + 1,
  1,
  [{ t: 0, d: 1 }],
  MATES,
);
const E1 = flagship(
  "england",
  [
    below(0, E0, 1.5, -1), below(4.95, E0, 1.5, -1), { t: 7.2, ll: [-8.6, 50.4], k: 0.62, R: 90 }, { t: 21.5, ll: [-8.6, 50.4], k: 0.62, R: 90 }, { t: 24.4, ll: [-9.6, 48.9], k: 0.9, R: 120 }, { t: 26.6, ll: [-6.4, 49.05], k: 1.1, R: 142 },
    { t: L(9), ll: [-5.9, 49.15], k: 1.12, R: 142 }, { t: L(10) - 0.1, ll: [-5.0, 49.3], k: 1.12, R: 142 }, { t: L(10) + 0.6, ll: [-2.2, 49.75], k: 1.0, R: 140 },
    { t: L(11) + 0.1, ll: [1.4, 51.0], k: 0.95, R: 145 }, { t: L(11) + 0.45, ll: [2.0, 52.7], k: 1.05, R: 160 }, below(L(11) + 1.05, SEA.eng, 1.3, 1), below(38.08, SEA.eng, 1.3, 1),
    { t: 38.5, ll: [0.4, 59.8], k: 1.15, R: 175 }, { t: 38.9, ll: [2.2, 64.6], k: 1.1, R: 170 }, { t: 41.2, ll: [-4.0, 64.0], k: 1.0, R: 170 }, { t: 42.1, ll: [-11.4, 57.4], k: 1.1, R: 180 }, { t: 42.75, ll: [-10.4, 51.4], k: 1.4, R: 190 }, below(43.4, EN.eng, 1.75, -1), below(TOTAL - 0.5, EN.eng, 1.75, -1), below(TOTAL, E0, 1.5, -1),
  ],
  0,
  TOTAL + 1,
  4,
  [{ t: 0, d: -1 }, { t: 22, d: 1 }, { t: 40.2, d: -1 }],
  TARS,
);
const spainShip = (T: number) => (T < 42.0 ? S1 : S2);

/** where a flagship is on the screen; and the ball that stands in it (moves with the swell exactly as the ship does) */
const shipAt = (f: Flagship, T: number, ln: Lens) => {
  const m = f.mv.at(T);
  const [x, y] = ln.of([m.x, m.y]);
  const { k, R } = size(f, T);
  return { x, y, s: k * ln.z, k, R, run: m.run };
};
const heave = (T: number, seed: number) => (Math.sin(-T * 3.1 + seed) * 3 + Math.sin(T * 2.3 + seed * 2) * 1.4) * 0.8 + Math.sin(T * 1.9 + seed) * 3;
const riding = (f: Flagship, T: number, view: View) => {
  const ln = lens(view);
  const q = shipAt(f, T, ln);
  return { x: q.x + 5 * q.s * f.dir(T), y: q.y - (q.R + (30 - heave(T, f.seed)) * q.k) * ln.z, r: q.R * ln.z, lean: Math.sin(T * 1.7 + f.seed * 1.7) * 1.6 + tilt(f, T) * 40, noShadow: true as const };
};
export const spainAboard = (T: number, view: View) => riding(spainShip(T), T, view);
export const englandAboard = (T: number, view: View) => riding(E1, T, view);
/** aground on the Dutch sand: one hard jolt, then the ship lies over a little until the night of the fires */
const tilt = (f: Flagship, T: number) => {
  if (f !== S1 || T < STUCK) return 0;
  const e = T - STUCK;
  return 0.055 * smooth(0, 0.12, e) * (1 - smooth(CAUGHT + 0.5, CAUGHT + 0.9, T)) + 0.12 * Math.exp(-e / 0.22) * Math.sin(e * 24);
};
const TIRED = (T: number) => 0.9 * (1 - smooth(TOTAL - 0.45, TOTAL - 0.05, T));
const SUNK = won(4) + 0.12;
const drawFlag = (c: Ctx, tex: Tex, f: Flagship, T: number, ln: Lens, part: "all" | "back" | "front") => {
  if (T < f.from || T > f.to) return;
  const q = shipAt(f, T, ln);
  if (!seen(q.x, q.y, 420 * q.s)) return;
  const sink = f === S1 ? smooth(SUNK, SUNK + 1.35, T) : 0;
  if (sink >= 0.995) return;
  drawGalleon(c, tex, q.x, q.y, q.s, f.dir(T), {
    nation: f.nation,
    t: T,
    speed: q.run,
    seed: f.seed,
    part,
    crew: f.crew,
    lamp: night(T),
    wear: f === S2 ? TIRED(T) : f === S1 ? 0.75 * smooth(won(3), won(3) + 0.05, T) : 0,
    heel: tilt(f, T) + sink * 0.5,
    sink,
  });
};

/* ---------- the great fleet ---------- */
type Ship = { mv: Mover; k: (T: number) => number; dir: (T: number) => number; from: number; to: number; seed: number; nation: Nation; burn?: (T: number) => number; sink?: (T: number) => number; wear?: number; heel?: (T: number) => number };
const FLEET: Ship[] = [];
/** where they lie when the video begins: rows behind and in front of the flagship, all on his side of the sea */
const START: LL[] = [
  [-14.6, 44.5], [-17.4, 44.6], [-20.2, 44.5], [-15.9, 43.2], [-18.7, 43.25], [-14.7, 41.9], [-17.5, 41.95], // these seven go first
  [-22.9, 44.6], [-21.5, 43.2], [-20.3, 41.9], [-16.1, 40.6], [-18.9, 40.65], [-20.6, 47.0], [-22.8, 48.3], [-14.9, 39.3], // and these eight wait in the Channel
  [-23.1, 42.0], [-21.7, 40.6], [-17.7, 39.3], [-20.5, 39.3], [-16.8, 50.7], [-19.6, 50.8], [-22.4, 50.7], [-15.3, 52.0], [-18.1, 52.1], [-20.9, 52.0], [-16.8, 53.3], [-19.6, 53.35], // the rest stay in the ocean
];
/** off Flanders: a few in the north, a few still in the Channel */
const WAIT: LL[] = [[2.9, 53.95], [4.9, 54.05], [6.9, 53.95], [0.4, 57.5], [2.5, 57.4], [4.6, 57.5], [6.7, 57.4], [-2.4, 49.9], [-3.6, 49.35], [-4.6, 49.95], [-5.7, 49.4], [-6.8, 49.95], [-7.9, 49.4], [-9.0, 49.95], [-10.1, 49.4]];
/** off Holland */
const ROADS: LL[] = [[4.3, 55.0], [6.2, 54.95], [7.2, 55.85], [-0.2, 55.95], [3.3, 55.85], [5.2, 55.8], [6.3, 58.75], [-0.7, 54.95], [0.2, 59.35], [2.2, 58.65], [4.3, 59.25], [1.3, 60.5], [3.4, 60.4], [5.4, 60.6], [7.4, 60.4]];
const LIT = [6, 8, 9, 10]; // these catch fire from the eight
const V: LL = [0.62, 0.17]; // degrees a second at the seam of the loop
START.forEach((a, i) => {
  const o = rnd(i, 21) - 0.5;
  const size0 = (a[1] > 49 ? 0.44 : a[1] > 46 ? 0.5 : lerp(0.64, 0.54, (a[1] - 39) / 6)) * (0.94 + 0.12 * rnd(i, 5));
  const goes = i < WAIT.length;
  const at0 = (t: number): LL => [a[0] + V[0] * t, a[1] + V[1] * t];
  const sail: WayPoint[] = [p(0, ...a), p(3.0, ...at0(2.5)), p(8, a[0] + 2.0, a[1] + 0.55)];
  if (!goes) sail.push(p(22, a[0] + 2.6, a[1] + 0.7));
  else {
    const first = i < 7;
    const t0 = first ? 12.15 + 0.09 * i : 12.75 + 0.13 * (i - 7);
    const w = WAIT[i];
    sail.push(p(t0 - 0.45, a[0] + 2.3, a[1] + 0.62), p(t0 - 0.1, a[0] + 2.3, a[1] + 0.62), p(t0 + 0.75, -7.6 + o * 1.6, 47.2 + o * 1.0));
    if (first) sail.push(p(t0 + 1.2, -5.5 + o * 0.6, 48.95 + o * 0.3), p(t0 + 1.62, -2.3 + o * 0.4, 49.8 + o * 0.3), p(t0 + 2.0, 0.6, 50.35 + o * 0.12), p(t0 + 2.28, 1.55, 51.1), p(t0 + 2.95, ...w), p(19.2 + 0.05 * i, ...w));
    else sail.push(p(t0 + 1.5, ...w), p(18.75 + 0.07 * (i - 7), ...w), p(19.55 + 0.1 * (i - 7), 0.7, 50.4), p(19.75 + 0.1 * (i - 7), 1.6, 51.15), p(20.2 + 0.1 * (i - 7), 2.3, 53.6 + o * 0.4));
    const h = ROADS[i];
    sail.push(p(first ? 20.6 + 0.05 * i : 20.95 + 0.1 * (i - 7), ...h));
    const flee = CAUGHT + 0.4 + 0.35 * rnd(i, 31);
    if (LIT.includes(i)) sail.push(p(flee, ...h), p(flee + 3, h[0] + 0.2, h[1] + 0.2), p(40, h[0] + 0.4, h[1] + 0.35));
    else sail.push(p(flee, ...h), p(flee + 1.0, h[0] + (h[0] < 3.5 ? -1.6 : 0.6), h[1] + 3.6), p(flee + 2.4, h[0] < 3.5 ? -4 : 6.4, 67.5));
  }
  const lit = LIT.includes(i);
  FLEET.push({
    mv: way(sail, SAIL, 0.6, { steady: true, dir0: 1, flyIn: true }),
    k: (T) => (goes ? lerp(size0, 0.37, smooth(12.6, 14.4, T)) : size0),
    dir: () => 1,
    from: 0,
    to: goes ? 40.6 : 22,
    seed: 20 + i,
    nation: "spain",
    burn: lit ? (T) => smooth(CAUGHT + 0.5 + 0.3 * rnd(i, 41), CAUGHT + 1.5 + 0.3 * rnd(i, 41), T) : undefined,
    sink: lit ? (T) => smooth(37.6 + 1.0 * rnd(i, 42), 39.2 + 1.0 * rnd(i, 42), T) : undefined,
  });
  // the new fleet that comes over the horizon while they fight: it sails straight into the first second of the video
  FLEET.push({
    mv: way([p(TOTAL - 3.4 + 0.02 * i, a[0] - 16 + 2 * o, a[1] - 4.6), p(TOTAL - 1.35, a[0] - V[0] * 1.3, a[1] - V[1] * 1.3), p(TOTAL - 1.0, a[0] - V[0], a[1] - V[1]), p(TOTAL, ...a)], SAIL, 0.6, { steady: true, dir0: 1, flyOut: true }),
    k: () => size0,
    dir: () => 1,
    from: TOTAL - 3.4,
    to: TOTAL + 1,
    seed: 20 + i,
    nation: "spain",
  });
});
/** Portugal's own ships are already on their way: round Africa, to India */
([[-10.9, 37.3, 0.86], [-9.4, 35.8, 0.72], [-12.4, 38.6, 0.66]] as const).forEach(([lon, lat, k], i) =>
  FLEET.push({ mv: way([p(0, lon, lat), p(7.9 + i * 0.1, lon, lat), p(9.4, lon - 0.9, lat - 1.6), p(11.8, lon - 2.2, lat - 6.6)], SAIL, k, { steady: true, dir0: -1, flyOut: true }), k: () => k, dir: () => -1, from: 0, to: 12.4, seed: 60 + i, nation: "portugal" }),
);
/** two more that got home with him; they go down while he fights */
([[-18.3, 52.1, 0.8, 46.1], [-17.6, 45.6, 0.86, 47.1]] as const).forEach(([lon, lat, k, down], i) =>
  FLEET.push({
    // the second one keeps well out to sea and comes in from the left: it must not cross in front of the flagship
    mv: way(
      i === 0 ? [p(41.4, -10.5, 63), p(42.3, -16.6, 56.4), p(43.6, lon, lat), p(43.8, lon, lat), p(TOTAL, lon + 0.5, lat)] : [p(41.4, -21, 63), p(42.3, -27, 56.4), p(43.0, -28, 46), p(43.5, -27, lat), p(44.9, lon, lat), p(45.1, lon, lat), p(TOTAL, lon + 0.5, lat)],
      SAIL,
      k,
      { steady: true, dir0: 1 },
    ),
    k: () => k,
    dir: () => 1,
    from: 41.4,
    to: down + 1.7,
    seed: 70 + i,
    nation: "spain",
    wear: 1,
    heel: (T) => 0.1 + 0.5 * smooth(down, down + 1.4, T),
    sink: (T) => smooth(down, down + 1.6, T),
  }),
);

/* ---------- the eight ---------- */
const FIRE0: LL[] = [[1.35, 50.95], [-0.05, 50.62], [0.75, 50.12], [-1.5, 50.48], [-0.65, 49.8], [-2.95, 50.36], [-2.1, 49.72], [-3.5, 49.6]];
const FIRE1: LL[] = [[7.2, 54.2], [5.0, 53.75], [4.3, 52.6], [2.9, 53.5], [2.3, 52.4], [0.8, 53.75], [1.7, 51.3], [3.7, 51.55]];
const EIGHT: Ship[] = FIRE0.map((a, i) => {
  const e = FIRE1[i];
  const pass = L(10) - 0.75 + 0.13 * i;
  const way0: WayPoint[] = [p(24.3, a[0] - 10.5, a[1] - 1.2), p(27.5, a[0] - 0.75, a[1] - 0.06), p(L(9) + 1.0, ...a)];
  return {
    mv: way([...way0, p(Math.max(pass, L(9) + 1.25), 1.6, 51.12), p(pass + 0.85, ...e), p(pass + 1.05, ...e), p(38.4, e[0] + 0.35, e[1] + 0.35)], SAIL, 0.5, { steady: true, dir0: 1 }),
    k: (T) => lerp(0.285, 0.34, smooth(L(10), L(10) + 1, T)),
    dir: () => 1,
    from: 24.3,
    to: 39.4,
    seed: 80 + i,
    nation: "england" as const,
    burn: (T: number) => smooth(26.5 + 0.06 * i, 27.2 + 0.06 * i, T),
    sink: (T: number) => smooth(36.6 + 0.9 * rnd(i, 7), 38.0 + 0.9 * rnd(i, 7), T),
  };
});

/* ---------- night ---------- */
/** the sun goes down over the Dutch fight and comes up again after the battle */
export const night = (T: number) => smooth(22.2, 26.3, T) * (1 - smooth(38.1, 40.6, T));
const HITS = [...timing.duels.flatMap((d) => d.clashes.map((q) => d.start + q)), ...timing.endClashes.map((q) => L(14) + q)];
const spark = (T: number) => HITS.reduce((m, h) => (T >= h && T < h + 0.6 ? Math.max(m, Math.exp(-(T - h) / 0.12)) : m), 0);
let shade: HTMLCanvasElement | null = null;
const dark = (c: Ctx, n: number, lights: { x: number; y: number; r: number; a: number }[]) => {
  if (!shade) {
    shade = document.createElement("canvas");
    shade.width = 540;
    shade.height = 960;
  }
  const s = shade.getContext("2d", { willReadFrequently: true }) as Ctx;
  s.setTransform(1, 0, 0, 1, 0, 0);
  s.globalCompositeOperation = "source-over";
  s.clearRect(0, 0, 540, 960);
  s.scale(0.5, 0.5);
  const g = s.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, `rgba(5,7,34,${0.66 * n})`);
  g.addColorStop(1, `rgba(10,14,54,${0.5 * n})`);
  s.fillStyle = g;
  s.fillRect(0, 0, 1080, 1920);
  s.globalCompositeOperation = "destination-out";
  for (const q of lights) glow(s, q.x, q.y, q.r, q.r, "rgba(0,0,0,1)", q.a);
  c.drawImage(shade, 0, 0, 1080, 1920);
};

/* ---------- the beach and the sand under water ---------- */
const CASTLE: LL = [3.0, 51.12];
const beach = (c: Ctx, ln: Lens, T: number) => {
  const z = ln.z;
  // shoals off Flanders and Holland, always there
  for (const [lon, lat, a, b, q] of [[2.75, 51.72, 46, 8, -0.12], [2.2, 52.2, 38, 7, -0.08], [3.5, 52.3, 34, 7, -0.16], [3.2, 52.95, 36, 7, -0.1]] as const) {
    const [x, y] = ln.ll([lon, lat]);
    if (!seen(x, y, 90 * z)) continue;
    c.save();
    c.translate(x, y);
    c.rotate(q);
    c.scale(z, z);
    // only to be seen from close by: from far away they would look like stray streaks
    c.globalAlpha = 0.75 * smooth(0.75, 1.25, z);
    const wob = 1 + 0.05 * Math.sin(T * 1.8 + lon * 5);
    for (const [m, col] of [[1.35 * wob, "rgba(120,190,205,0.30)"], [1, "rgba(214,190,130,0.55)"], [0.6, "rgba(238,218,166,0.6)"]] as const) {
      c.fillStyle = col;
      c.beginPath();
      c.ellipse(0, 0, a * m, b * m, 0, 0, TAU);
      c.fill();
    }
    c.restore();
  }
  const [x, y] = ln.ll(CASTLE);
  if (!seen(x, y, 220 * z)) return;
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  c.fillStyle = "#e9cf94";
  c.strokeStyle = "rgba(255,250,230,0.35)";
  c.lineWidth = 3;
  const sand = blob([[-58, 14], [-44, -2], [-10, -12], [26, -24], [58, -36], [64, -26], [44, -4], [10, 12], [-30, 22]], 0.9);
  c.stroke(sand);
  c.fill(sand);
  for (let i = 0; i < 22; i++) {
    c.fillStyle = i % 3 ? "rgba(140,100,50,0.4)" : "rgba(255,250,226,0.7)";
    c.beginPath();
    c.arc(-40 + 80 * rnd(i, 1), 8 - 26 * rnd(i, 1) + 12 * (rnd(i, 2) - 0.5), 0.9 + rnd(i, 3), 0, TAU);
    c.fill();
  }
  // the sandcastle; the winning blow flattens it
  const e = T - won(1);
  const u = e < 0 ? 1 : lerp(0.2, 1, Math.exp(-e / 0.05));
  c.save();
  c.translate(2, 2);
  c.scale(0.78, 0.78);
  const flag = (y: number, q: number) => {
    c.save();
    c.translate(0, y);
    c.rotate(q);
    c.strokeStyle = "#3a2110";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(0, -28);
    c.stroke();
    const f = Math.sin(T * 7) * 2;
    ["#111111", "#fdda24", "#ef3340"].forEach((col, i) => {
      c.fillStyle = col;
      c.fillRect(1 + i * 7, -28 + f * i * 0.3, 7.2, 14);
    });
    c.restore();
  };
  if (e > 0.07) {
    // only a heap of sand is left, with the little flag leaning in it
    const heap = new Path2D("M -34 3 Q -25 -13 -12 -7 Q -3 -20 8 -8 Q 16 -14 22 -6 Q 32 -8 36 3 Z");
    solid(c, [heap], "#efd28a", 3);
    flag(-8, 0.9 + 0.5 * Math.exp(-(e - 0.07) / 0.12) * Math.cos(e * 22));
  } else {
    c.scale(1 + (1 - u) * 0.55, u);
    const block = (bx: number, w: number, h: number) => {
      const q = new Path2D();
      q.moveTo(bx - w * 0.56, 0);
      q.lineTo(bx - w / 2, -h);
      for (let i = 0; i < 5; i++) {
        const l = bx - w / 2 + (w * i) / 5;
        const up = i % 2 === 0 ? -h - 6 : -h;
        q.lineTo(l, up);
        q.lineTo(l + w / 5, up);
      }
      q.lineTo(bx + w * 0.56, 0);
      q.closePath();
      solid(c, [q], "#efd28a", 3);
      c.fillStyle = "rgba(150,100,40,0.28)";
      c.fillRect(bx + w * 0.12, -h, w * 0.36, h - 1);
    };
    block(0, 34, 44);
    block(-26, 24, 30);
    block(26, 24, 30);
    c.fillStyle = "#6b4520";
    c.beginPath();
    c.arc(0, -8, 7, Math.PI, TAU);
    c.lineTo(7, 0);
    c.lineTo(-7, 0);
    c.fill();
    flag(-48, 0);
  }
  c.restore();
  c.restore();
};
/** his soldiers run over the beach and jump on board */
const MEN = Array.from({ length: 9 }, (_, i) => ({ go: won(1) + 0.1 + i * 0.075, y: 50.55 + 0.5 * rnd(i, 1), r: 25 + 4 * rnd(i, 2) }));
const soldiers = (c: Ctx, ln: Lens, T: number) => {
  for (const [i, m] of MEN.entries()) {
    const run = T - m.go;
    const jump = m.go + 0.62;
    if (run < 0 || T > jump + 0.34) continue;
    const edge: LL = [3.2 + 0.3 * rnd(i, 4), 51.25];
    const u = clamp01(run / 0.62);
    const [ax, ay] = ln.ll([lerp(10.8, edge[0], u), lerp(m.y, edge[1], u)]);
    const s = shipAt(S1, T, ln);
    const v = clamp01((T - jump) / 0.34);
    const x = lerp(ax, s.x + 60 * s.s, v);
    const y = lerp(ay, s.y - 90 * s.s, v) - Math.sin(Math.PI * v) * 70 * ln.z - (v > 0 ? 0 : Math.abs(Math.sin(run * 17 + i)) * 16 * ln.z);
    glow(c, ax, ay + m.r * ln.z, m.r * ln.z, 6 * ln.z, "rgba(4,4,14,1)", 0.4 * (1 - v));
    miniBall(c, x, y, m.r * ln.z * lerp(1, 0.75, v), { flag: "spain", weapon: "spear", look: -0.8, lean: -0.18, t: T });
  }
};

/* ---------- painting ---------- */
type Job = { y: number; draw: () => void };
const SEAS: { ll: LL; rx: number; ry: number; n: number }[] = [
  { ll: [-13.5, 47.6], rx: 520, ry: 560, n: 90 }, { ll: [-16.5, 42.0], rx: 300, ry: 260, n: 34 }, { ll: [-5.4, 46.2], rx: 150, ry: 160, n: 22 }, { ll: [-2.4, 49.8], rx: 210, ry: 34, n: 18 }, { ll: [2.7, 53.4], rx: 70, ry: 190, n: 24 }, { ll: [2.6, 56.6], rx: 200, ry: 190, n: 40 }, { ll: [6.4, 55.6], rx: 80, ry: 120, n: 14 }, { ll: [-10.6, 57.6], rx: 220, ry: 200, n: 24 },
];
const fleetJobs = (c: Ctx, tex: Tex, T: number, ln: Lens, list: Ship[], jobs: Job[]) => {
  for (const sh of list) {
    if (T < sh.from || T >= sh.to) continue;
    const sink = sh.sink?.(T) ?? 0;
    if (sink >= 0.99) continue;
    const m = sh.mv.at(T);
    const [x, y] = ln.of([m.x, m.y]);
    const s = sh.k(T) * ln.z;
    if (!seen(x, y, 360 * s)) continue;
    const burn = (sh.burn?.(T) ?? 0) * (1 - smooth(0.4, 0.9, sink));
    // Portugal's ships lie BEHIND Portugal: they must never cover its face
    jobs.push({ y: sh.nation === "portugal" ? -1e6 : y, draw: () => drawGalleon(c, tex, x, y, s, sh.dir(T), { nation: sh.nation, t: T, speed: Math.max(0.12, m.run), seed: sh.seed, burn, lamp: night(T) * (1 - burn), wear: sh.wear ?? 0, heel: (sh.heel?.(T) ?? 0) + sink * 0.55 * (sh.seed % 2 ? 1 : -1), sink }) });
  }
};
/** which flagships have their ball on board now: their side is in front of it */
const manned = (T: number) => {
  const out: Flagship[] = [];
  if ((T < ASHORE + 0.1 || T > ABOARD - 0.08) && T < won(4) + 0.02) out.push(S1);
  if (T > LANDS - 0.02) out.push(S2);
  if (T < L(3) + 0.1 || T > 25.6) out.push(E1);
  return out;
};
/** he falls out of the sky and lands on the ship */
export const LANDS = 43.4;
const split = (T: number, ln: Lens) => {
  const m = manned(T);
  return { m, y: m.length ? Math.max(...m.map((f) => shipAt(f, T, ln).y)) : 1e9 };
};
export const armadaUnder = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const z = ln.z;
  SEAS.forEach((q, i) => {
    const [x, y] = ln.ll(q.ll);
    if (seen(x, y, 640 * z)) fx.ripples(c, T, { x, y, rx: q.rx * z, ry: q.ry * z }, q.n, 0.95 * z, { seed: i * 7 + 3 });
  });
  beach(c, ln, T);
  const jobs: Job[] = [];
  fleetJobs(c, tex, T, ln, FLEET, jobs);
  fleetJobs(c, tex, T, ln, EIGHT, jobs);
  const { m, y } = split(T, ln);
  // an empty flagship always belongs in this layer: nobody stands in it, and it must never be left out
  for (const f of [S1, S2, E1]) jobs.push({ y: Math.min(y, shipAt(f, T, ln).y), draw: () => drawFlag(c, tex, f, T, ln, m.includes(f) ? "back" : "all") });
  jobs.filter((j) => j.y <= y + 0.01).sort((a, b) => a.y - b.y).forEach((j) => j.draw());
};
export const armadaOver = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const z = ln.z;
  const { m, y } = split(T, ln);
  const jobs: Job[] = m.map((f) => ({ y: shipAt(f, T, ln).y, draw: () => drawFlag(c, tex, f, T, ln, "front") }));
  const rest: Job[] = [];
  fleetJobs(c, tex, T, ln, FLEET, rest);
  fleetJobs(c, tex, T, ln, EIGHT, rest);
  rest.filter((j) => j.y > y + 0.01).forEach((j) => jobs.push(j));
  jobs.sort((a, b) => a.y - b.y).forEach((j) => j.draw());
  soldiers(c, ln, T);
  // he runs aground; he falls on his ship
  const spl = (at: number, ll: LL, k: number) => {
    if (T > at && T < at + 1.3) {
      const [x, y2] = ln.ll(ll);
      fx.splash(c, tex, x, y2, k * z, T - at, 5);
    }
  };
  const q = S1.mv.at(STUCK);
  spl(STUCK, unworld(q.x + HALF * 0.8, q.y), 0.75);
  const h = S2.mv.at(LANDS);
  spl(LANDS, unworld(h.x + HALF * 1.6, h.y), 1.2);
  spl(LANDS + 0.03, unworld(h.x - HALF * 1.6, h.y), 1.2);
  // ---- night, with a hole of light round every fire
  const n = night(T) * (1 - 0.7 * spark(T));
  if (n > 0.01) {
    const lights: { x: number; y: number; r: number; a: number; k: number; s: number }[] = [];
    for (const sh of [...FLEET, ...EIGHT]) {
      if (!sh.burn || T < sh.from || T >= sh.to) continue;
      const k = sh.burn(T) * (1 - smooth(0.4, 0.9, sh.sink?.(T) ?? 0));
      if (k < 0.02) continue;
      const w = sh.mv.at(T);
      const [x, y2] = ln.of([w.x, w.y]);
      const s = sh.k(T) * z;
      if (seen(x, y2, 500 * s)) lights.push({ x: x + 6 * s, y: y2 - 110 * s, r: 360 * s, a: 0.92 * k, k, s: sh.seed });
    }
    // lanterns: whoever stands on a flagship can still be read
    for (const f of m) {
      const b = riding(f, T, ln.view);
      lights.push({ x: b.x, y: b.y, r: b.r * 2.1, a: 0.6, k: 0, s: 1 });
    }
    dark(c, n, lights);
    for (const l of lights) if (l.k > 0) fireLight(c, l.x, l.y, l.r * 1.15, T, l.k * night(T) * 0.62, l.s);
  }
};
export { rnd, span };
export type { P };
