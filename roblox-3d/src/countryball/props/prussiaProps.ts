import timingJson from "../prussia-timing.json";
import { stand } from "../DuelStory";
import type { StoryTiming } from "../DuelStory";
import type { Piece, View } from "../Countryball";
import { INK, TAU, clamp01, glow, lerp, rnd, smooth } from "./base";
import type { Ctx, Tex } from "./base";
import * as fx from "./fx";
import { miniBall } from "./mini";
import type { Mini } from "./mini";
import { drawBalloon, drawTrain, sAt, seat, track } from "./railway";
import type { Train } from "./railway";
import { lens, world } from "./track";
import type { LL, Lens } from "./track";

/* Everything that moves in the Prussia video besides the talking balls: Germany's jigsaw pieces with their eyes, the trains, the
 * letter, the soldiers, the emperor and the balloon. All times are seconds of the video; all sizes are map pixels at zoom 1. */
const timing = timingJson as StoryTiming;
export const L = (i: number) => timing.lines[i].start;
export const W = (i: number, word: string) => timing.words.find((x) => x.start >= L(i) - 0.2 && x.text.replace(/[^A-Za-z-]/g, "") === word)?.start ?? L(i);
export const TOTAL = timing.lines[timing.lines.length - 1].end;
export const won = (i: number) => timing.duels[i].start + timing.duels[i].clashes[timing.duels[i].clashes.length - 1];
const END = timing.lines.length - 1;
const EC = timing.endClashes.map((c) => L(END) + c);
const HITS = [...timing.duels.flatMap((d) => d.clashes.map((q) => d.start + q)), ...EC];

/* ---------- the places of the fights ---------- */
export const V_DEN: View = { lon: 11.35, lat: 55.72, zoom: 2.0 };
export const V_AUS: View = { lon: 14.4, lat: 50.3, zoom: 1.9 };
export const V_SED: View = { lon: 4.2, lat: 49.0, zoom: 1.35 };
export const V_BACK: View = { lon: 3.6, lat: 47.4, zoom: 1.25 };
export const V_END: View = { lon: 9.6, lat: 50.6, zoom: 0.8 };
export const DE = { pru: stand({ view: V_DEN, side: 1 }, "attacker"), den: stand({ view: V_DEN, side: 1 }, "defender") };
export const AU = { pru: stand({ view: V_AUS, side: -1 }, "attacker"), aus: stand({ view: V_AUS, side: -1 }, "defender") };
export const SE = { pru: stand({ view: V_SED, side: 1 }, "attacker"), fra: stand({ view: V_SED, side: 1 }, "defender") };
export const BA = { fra: stand({ view: V_BACK, side: -1 }, "attacker"), pru: stand({ view: V_BACK, side: -1 }, "defender") };
export const EN = { fra: stand({ view: V_END, side: -1 }, "attacker"), ger: stand({ view: V_END, side: -1 }, "defender") };
export const F0 = { ll: [3.55, 48.55] as LL, R: 256 };
export const P0 = { ll: [16.8, 52.9] as LL, R: 190 };

/* ---------- the trains ---------- */
const men = (flag: "prussia" | "bavaria", n = 4): Mini[] => Array.from({ length: n }, () => ({ flag, weapon: "rifle", look: 0.6 }));
const troop = (n: number): Train["cars"] => [{ kind: "loco" }, { kind: "tender" }, ...Array.from({ length: n }, () => ({ kind: "wagon" as const, crew: men("prussia") }))];
const run = (pts: LL[], keys: [number, number][], o: Omit<Train, "tr" | "keys">): Train => {
  const tr = track(pts);
  return { ...o, tr, keys: keys.map(([t, lon]) => ({ t, s: sAt(tr, lon) })) };
};
/** he rides this one to Denmark */
const T1 = run([[40, 50.9], [22, 50.9], [16.5, 51.0], [13.4, 52.2], [10, 52.75], [4, 52.9], [-8, 53.2]], [[4.1, 25], [5.4, 14.5], [6.6, 11.8], [7.4, 8], [9.4, -5]], { k: 1, from: 4.1, to: 11.8, seed: 1, cars: troop(3) });
/** two trains full of soldiers roar past Austria */
export const T2 = run([[-14, 48.3], [-2, 48.0], [5, 47.62], [12, 47.42], [18, 47.5], [28, 47.9], [44, 48.2]], [[14.5, 6], [15.6, 15.5], [16.8, 26], [18.6, 41]], { k: 1.02, from: 14.5, to: 19.6, seed: 2, cars: troop(5) });
const T3 = run([[44, 53.2], [30, 53.1], [20, 52.75], [12, 52.7], [4, 52.4], [-10, 52.2]], [[14.9, 21.5], [16.0, 13], [17.3, 3.5], [18.9, -8]], { k: 0.95, from: 14.9, to: 19.8, seed: 3, cars: troop(4) });
/** the long way: to Bavaria, to Sedan, and home again with a guest */
export const HOP_ON = 20.32;
const T4 = run([[44, 48.1], [30, 48.05], [20, 48.05], [14, 48.1], [8, 48.12], [2, 48.3]], [[18.9, 23], [19.9, 13.2], [20.8, 8.9], [30.05, 8.9], [31.15, 8.1], [36.95, 8.1], [38.4, 13], [40.6, 26]], { k: 1, from: 18.9, to: 41, seed: 4, cars: [{ kind: "loco" }, { kind: "tender" }, { kind: "flat" }, { kind: "wagon", crew: men("bavaria") }] });
/** more soldiers for France */
const T5 = run([[40, 51.6], [26, 51.5], [16, 51.4], [10, 51.5], [2, 51.9], [-12, 52.6]], [[30.9, 17], [32.2, 8.2], [33.4, 1], [35.2, -11]], { k: 0.9, from: 30.9, to: 37, seed: 5, cars: troop(4) });

/* ---------- Prussia's ball ---------- */
export type Where = { x: number; y: number; R: number; lean?: number; sx?: number; sy?: number; air?: boolean };
const at = (ll: LL, R: number): Where => {
  const [x, y] = world(ll);
  return { x, y, R };
};
const mix = (a: Where, b: Where, u: number, h = 0): Where => ({ x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * h, R: lerp(a.R, b.R, u), lean: lerp(a.lean ?? 0, b.lean ?? 0, u), air: u > 0.02 && u < 0.98 });
const hopRun = (a: Where, b: Where, T: number, t0: number, t1: number): Where => {
  const u = clamp01((T - t0) / (t1 - t0));
  const q = mix(a, b, u * u * (3 - 2 * u));
  const go = u > 0 && u < 1 ? 1 : 0;
  return { ...q, y: q.y - Math.abs(Math.sin(((T - t0) * Math.PI) / 0.2345)) * 0.26 * q.R * go, lean: Math.sign(b.x - a.x) * 8 * go, air: false };
};
const ride = (tn: Train, i: number, x: number, h: number, R: number, T: number): Where => {
  const s = seat(tn, i, x, (h + R) / tn.k, T);
  return { x: s.x, y: s.y, R, lean: (s.q * 110) / Math.PI };
};
const ON1 = 5.42;
const OFF1 = 6.6;
export const LAND = L(13) + 0.4;
export const prussiaAt = (T: number): Where => {
  const home = at(P0.ll, P0.R);
  const r1 = (t: number) => ride(T1, 0, -42, 96, lerp(178, 118, smooth(5.5, 6.8, t)), t);
  if (T < ON1 - 0.3) return home;
  if (T < ON1) return mix(home, r1(T), (T - ON1 + 0.3) / 0.3, 70);
  if (T < OFF1) return r1(T);
  const den = at(DE.pru.ll, DE.pru.R);
  if (T < OFF1 + 0.36) return mix(r1(T), den, (T - OFF1) / 0.36, 70);
  if (T < 12.2) return den;
  const camp = at([13.1, 52.1], 112);
  if (T < 13.9) return hopRun(den, camp, T, 12.2, 13.1);
  const aus = at(AU.pru.ll, AU.pru.R);
  if (T < HOP_ON - 0.32) return hopRun(camp, aus, T, 14.05, 14.9);
  const r4 = (t: number) => ride(T4, 0, -42, 96, lerp(112, 124, smooth(20.3, 21, t)), t);
  if (T < HOP_ON) return mix(aus, r4(T), (T - HOP_ON + 0.32) / 0.32, 60);
  const OFF4 = 31.0;
  if (T < OFF4) return r4(T);
  const sed = at(SE.pru.ll, SE.pru.R);
  if (T < OFF4 + 0.4) return mix(r4(T), sed, (T - OFF4) / 0.4, 90);
  if (T < 38.1) return sed;
  const back = at(BA.pru.ll, BA.pru.R);
  if (T < 41) return hopRun(sed, back, T, 38.1, 38.8);
  // out of the sky, right on top of Germany: everything clicks together
  const end = at(EN.ger.ll, EN.ger.R);
  const u = clamp01((T - LAND + 0.42) / 0.42);
  const e = T - LAND;
  const b = e > 0 ? Math.exp(-e / 0.15) : 0;
  return { ...end, x: end.x + 500 * (1 - u), y: end.y - 2600 * (1 - u * u) - (e > 0 ? Math.abs(Math.sin(e * 13)) * 60 * b : 0), lean: 400 * (1 - u), sx: 1 + 0.22 * b * Math.cos(e * 30), sy: 1 - 0.22 * b * Math.cos(e * 30), air: u < 1 };
};
/** Bavaria waits by the wagon, then jumps up on it */
const BAV: LL = [14.55, 48.55];
export const SEATED = W(10, "seat") + 0.02;
export const bavariaAt = (T: number): Where => {
  const R = 120;
  const deck = (t: number) => ride(T4, 2, 0, 38, R, t);
  const u = clamp01((T - SEATED + 0.42) / 0.42);
  if (u >= 1) return deck(T);
  return mix(at(BAV, R), deck(T), u, 120);
};
/** a place of a ball in the pixels of a view */
export const inView = (q: Where, view: View) => {
  const [x, y] = lens(view).of([q.x, q.y]);
  return { x, y, r: q.R * view.zoom, lean: q.lean ?? 0, sx: q.sx ?? 1, sy: q.sy ?? 1, noShadow: q.air };
};

/* ---------- the balloon ---------- */
const BR = 118;
export const JUMP = L(13) - (timing.duels[3].end - timing.duels[3].start) - 0.62;
const skyWay: [number, LL][] = [[36.6, [-14, 55.5]], [37.5, [-4.6, 52.3]], [38.2, [-1.0, 51.0]], [JUMP, [0.4, 50.55]], [40.2, [0.9, 58.5]], [41.4, [2.2, 74]]];
const balloonAt = (T: number): Where => {
  const q = skyWay;
  let i = 0;
  while (i < q.length - 2 && T > q[i + 1][0]) i++;
  const u = clamp01((T - q[i][0]) / (q[i + 1][0] - q[i][0]));
  // smooth joins: Catmull-Rom over the places
  const w = q.map((k) => world(k[1]));
  const [a, b, c, d] = [w[Math.max(0, i - 1)], w[i], w[i + 1], w[Math.min(q.length - 1, i + 2)]];
  const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
  return { x: f(0), y: f(1) + Math.sin(T * 2.2) * 5, R: BR, lean: Math.sin(T * 1.6) * 2 };
};
/** France: in the basket, then a leap down to the place of the fight */
export const franceUp = (T: number): Where => {
  if (T < JUMP) return balloonAt(T);
  return mix(balloonAt(JUMP), at(BA.fra.ll, BA.fra.R), Math.pow(clamp01((T - JUMP) / 0.42), 1.5), 60);
};

/* ---------- the jigsaw ---------- */
const PC: Record<string, { c: string; o: [number, number, number] }> = {
  "G-SL": { c: "#d8455a", o: [-2, -22, -4] },
  "G-HO": { c: "#d8455a", o: [6, -8, 4] },
  "G-OL": { c: "#7a5cc4", o: [-24, -12, -6] },
  "G-HA": { c: "#2f9f7c", o: [-8, -12, 4] },
  "G-BS": { c: "#d9693a", o: [10, -6, -5] },
  "G-HK": { c: "#c2527e", o: [-4, 0, 5] },
  "G-NA": { c: "#3f8fb8", o: [-14, 6, -6] },
  "G-HD": { c: "#8fae3f", o: [-6, 14, 6] },
  "G-T1": { c: "#8a5fd0", o: [2, 6, -4] },
  "G-T2": { c: "#38a86a", o: [10, 2, 5] },
  "G-T3": { c: "#d4584a", o: [14, 10, -7] },
  "G-S1": { c: "#2c9fb8", o: [20, 6, 5] },
  "G-S2": { c: "#b9609c", o: [26, 6, -4] },
  "G-MS": { c: "#5f9fd8", o: [4, -18, 4] },
  "G-MZ": { c: "#9ab83c", o: [16, -22, -5] },
  "G-BA": { c: "#c9704a", o: [-22, 24, 4] },
  "G-WU": { c: "#7d66c0", o: [-4, 30, -4] },
  "G-BY": { c: "#4fb0e2", o: [18, 26, 2] },
};
export const GOLD = "#efa52c";
export const NORTH = ["G-OL", "G-HA", "G-BS", "G-HK", "G-NA", "G-HD", "G-T1", "G-T2", "G-T3", "G-S1", "G-S2", "G-MS", "G-MZ"];
export const DUCHIES = ["G-SL", "G-HO"];
export const SOUTH = ["G-BA", "G-WU", "G-BY"];
const ALL = Object.keys(PC);
/** when each piece clicks into its place, and when France knocks it out again in the last fight */
const SNAP = (id: string) => (DUCHIES.includes(id) ? won(0) : NORTH.includes(id) ? won(1) : SEATED + 0.12);
const OUT = [["G-BA", "G-WU"], ["G-S1", "G-S2"], ["G-T1", "G-T2", "G-T3"], ["G-HK", "G-NA", "G-HD"], ["G-OL", "G-HA", "G-BS", "G-MS", "G-MZ"], ["G-SL", "G-HO", "G-BY"]];
const POP = (id: string) => EC[OUT.findIndex((q) => q.includes(id))];
const EYE = (id: string) => EYES[id] ?? [10, 51];
const EYES: Record<string, LL> = { "G-SL": [9.27, 54.62], "G-HO": [10.09, 53.92], "G-OL": [7.7, 53.05], "G-HA": [9.34, 52.93], "G-BS": [10.46, 52.72], "G-HK": [9.63, 51.05], "G-NA": [8.55, 50.54], "G-HD": [8.72, 49.89], "G-T1": [10.44, 50.71], "G-T2": [11.24, 50.8], "G-T3": [12.09, 50.83], "G-MS": [11.84, 53.79], "G-MZ": [13.31, 53.72], "G-BA": [8.19, 48.09], "G-WU": [9.43, 48.1], "G-S1": [12.91, 50.72], "G-S2": [13.86, 51.09], "G-BY": [11.81, 48.74] };
/** what they look at */
const LOOKS: [number, (T: number) => LL | Where][] = [
  [0, () => F0.ll],
  [L(1) + 0.1, prussiaAt],
  [L(3), () => DE.den.ll],
  [L(4) + 0.5, () => [16.5, 50.6]],
  [L(5) + 0.35, prussiaAt],
  [L(7) + 0.1, bavariaAt],
  [L(8), prussiaAt],
  [L(9), () => [2.6, 48.8]],
  [L(10), prussiaAt],
  [L(END), () => EN.fra.ll],
  [TOTAL - 0.4, () => F0.ll],
];
const gaze = (id: string, T: number): [number, number] => {
  const [ex, ey] = world(EYE(id));
  const dir = (i: number): [number, number] => {
    const q = LOOKS[i][1](T);
    const [x, y] = Array.isArray(q) ? world(q) : [q.x, q.y];
    const d = Math.hypot(x - ex, y - ey) || 1;
    return [(x - ex) / d, (y - ey) / d];
  };
  let i = 0;
  while (i < LOOKS.length - 1 && T >= LOOKS[i + 1][0]) i++;
  const b = dir(i);
  if (!i) return b;
  const u = smooth(LOOKS[i][0], LOOKS[i][0] + 0.18, T);
  const a = dir(i - 1);
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
};
const STOP = W(4, "Stop");
/** a shiver that dies away */
const shake = (T: number, t0: number, k: number, d = 0.25) => (T >= t0 && T < t0 + d * 5 ? k * Math.exp(-(T - t0) / d) * Math.sin((T - t0) * 46) : 0);
const wob = (T: number, n: number, q: number) => Math.sin((TAU * n * T) / TOTAL + q);
export const pieces = (T: number): { list: Piece[]; whole: number } => {
  const whole = smooth(LAND, LAND + 0.32, T) * (1 - smooth(EC[0] - 0.06, EC[0] + 0.02, T));
  const list: Piece[] = [
    { id: "G-PLR", color: "#5f8f6b" },
    { id: "G-PR", color: GOLD },
    { id: "G-RH", color: GOLD },
  ];
  const loose: Piece[] = [];
  ALL.forEach((id, i) => {
    const { c, o } = PC[id];
    const snap = SNAP(id);
    const pop = POP(id);
    const e = T - pop;
    let k = 1 - smooth(snap - 0.1, snap + 0.05, T);
    let hop = 0;
    let bump = 0;
    let open = 1 - smooth(snap - 0.05, snap + 0.12, T);
    if (e >= 0) {
      const u = clamp01(e / 0.3);
      k = 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2);
      hop = 46 * Math.sin(Math.PI * clamp01(e / 0.34));
      bump = 0.1 * Math.sin(Math.PI * clamp01(e / 0.34));
      open = smooth(0, 0.1, e);
    }
    const early = T < snap;
    // told to listen, they all jump up at once
    if (early && NORTH.concat(SOUTH).includes(id)) {
      const s = T - STOP - 0.03 * rnd(i, 4);
      if (s > 0 && s < 0.9) hop += 40 * Math.abs(Math.sin((s * Math.PI) / 0.34)) * Math.exp(-s / 0.42);
    }
    let rot = o[2] * k + 1.6 * wob(T, 15 + (i % 4), i * 1.7) * k;
    let dx = o[0] * k;
    let dy = o[1] * k + 3 * wob(T, 17 + (i % 3), i * 2.3) * k - hop;
    let wide = 0;
    if (early) {
      const jolt = shake(T, W(0, "pieces") + 0.03 * rnd(i, 1), 7) + shake(T, W(0, "country") + 0.03 * rnd(i, 2), 5) + HITS.reduce((m, h) => m + (h < L(5) + 8 ? shake(T, h, 4, 0.14) : 0), 0);
      const rumble = 1.5 * Math.sin(T * 60 + i * 2) * smooth(14.8, 15.3, T) * (1 - smooth(18.4, 18.9, T)); // the ground shakes under the trains
      rot += jolt * 0.8;
      dx += jolt;
      dy += rumble;
      wide = Math.max(smooth(W(0, "pieces") - 0.05, W(0, "pieces") + 0.05, T) * (1 - smooth(L(1) + 0.3, L(1) + 0.6, T)), smooth(STOP, STOP + 0.08, T) * (1 - smooth(L(5) + 0.4, L(5) + 0.7, T)), smooth(14.9, 15.1, T) * (1 - smooth(18.8, 19.0, T)));
      if (DUCHIES.includes(id) && T > 5.9) {
        // squashed under Denmark; he bounces on them
        const b = Math.abs(Math.sin((T - L(3)) * 9.4)) * smooth(L(3) + 0.1, L(3) + 0.3, T);
        open = 0.4 + 0.3 * b;
        wide = 0;
        dy += 5 * (1 - b);
      }
      // they blink
      const bl = (T * 0.31 + rnd(i, 9)) % 1;
      if (bl < 0.035) open *= 0.12;
    } else if (e >= 0) wide = 1 - smooth(TOTAL - 0.4, TOTAL - 0.05, T);
    if (e >= 0) wide = Math.min(wide, 1);
    const flash = Math.max(0, 1 - Math.abs(T - (snap + 0.03)) / 0.13) * 0.8 + (e >= 0 ? 0.9 * Math.exp(-e / 0.09) : 0);
    const p: Piece = { id, color: c, own: early || e >= 0, dx, dy, rot, scale: 1 + bump, lift: Math.min(1.4, k + hop / 40), flash, seam: 1, eyes: id === "G-BY" ? undefined : { open, wide, look: gaze(id, T) } };
    (k > 0.02 ? loose : list).push(p);
  });
  return { list: [...list, ...loose], whole };
};

/* ---------- soldiers ---------- */
type Man = { m: Mini; R: number; steps: [number, LL][]; /** dies away hopping between his steps */ seed: number };
const manAt = (g: Man, T: number) => {
  const q = g.steps;
  let i = 0;
  while (i < q.length - 2 && T > q[i + 1][0]) i++;
  const u = clamp01((T - q[i][0]) / (q[i + 1][0] - q[i][0]));
  const [a, b] = [world(q[i][1]), world(q[i + 1][1])];
  const moves = Math.hypot(b[0] - a[0], b[1] - a[1]) > 4 && u > 0 && u < 1;
  const h = moves ? Math.abs(Math.sin(T * 16 + g.seed)) * 0.55 : Math.abs(Math.sin(T * 5.2 + g.seed * 2)) * 0.1;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), h: h * g.R, dir: moves ? Math.sign(b[0] - a[0]) : 0, on: T >= q[0][0] && T <= q[q.length - 1][0] };
};
const ARMY: Man[] = [];
// France's men: they storm in, wave towards Berlin, stand behind him at Sedan, and run
for (let i = 0; i < 7; i++) {
  const y = 46.55 + 0.32 * (i % 3) + 0.1 * rnd(i, 2);
  const x = -1.9 + 1.05 * i;
  const t = 26.2 + 0.1 * i + 0.1 * rnd(i, 3);
  ARMY.push({ m: { flag: "france", weapon: "rifle", look: 0.8 }, R: 32, seed: i, steps: [[t, [-13 + 0.6 * i, y - 0.4]], [t + 0.95, [x, y]], [28.4 + 0.04 * i, [x, y]], [29.3 + 0.05 * i, [x + 3.2, y + 0.2]], [30.4, [x + 3.2, y + 0.2]], [31.3, [-3.6 + 0.75 * i, 46.5 + 0.35 * (i % 3)]], [won(2) + 0.05 + 0.04 * i, [-3.6 + 0.75 * i, 46.5 + 0.35 * (i % 3)]], [won(2) + 1.5, [-15 + i, 45.6]]] });
}
// Prussia's men come from the second train
for (let i = 0; i < 7; i++) {
  const y = 46.5 + 0.35 * (i % 3) + 0.1 * rnd(i, 5);
  const x = 6.2 + 0.85 * i;
  const t = 31.3 + 0.09 * i;
  ARMY.push({ m: { flag: i % 3 === 2 ? "bavaria" : "prussia", weapon: "rifle", look: -0.8 }, R: 32, seed: 20 + i, steps: [[t, [16 + 0.7 * i, y + 0.3]], [t + 0.95, [x, y]], [38.0 + 0.04 * i, [x, y]], [38.75 + 0.04 * i, [x + 4.6, y]], [won(3) + 0.02 + 0.05 * i, [x + 4.6, y]], [won(3) + 1.2, [22 + i, y + 0.6]]] });
}
const EMP0: LL = [3.5, 46.65];
const GRAB = won(2) + 0.34;
const soldiers = (c: Ctx, ln: Lens, T: number) => {
  for (const g of [...ARMY].sort((a, b) => b.steps[1][1][1] - a.steps[1][1][1])) {
    const q = manAt(g, T);
    if (!q.on) continue;
    const [x, y] = ln.of([q.x, q.y]);
    const r = g.R * ln.z;
    if (x < -r * 3 || x > 1080 + r * 3) continue;
    glow(c, x, y + r, r * 1.05, r * 0.28, "rgba(4,4,14,1)", 0.55);
    miniBall(c, x, y - q.h * ln.z, r, { ...g.m, look: q.dir ? q.dir * 0.8 : g.m.look, lean: q.dir * 0.16, t: T, eyes: g.m.flag === "france" && T > won(2) && T < 38 ? "shock" : g.m.flag !== "france" && T > won(3) ? "shock" : "angry" });
  }
};
/** the emperor: comes when he is called, shakes all through the fight, and goes home on Prussia's train */
const emperor = (c: Ctx, ln: Lens, T: number, part: "ground" | "train") => {
  const R = 44;
  if (T < 30.7 || T > 41) return;
  const onTrain = T >= GRAB + 0.5;
  if ((part === "train") !== onTrain) return;
  let q: Where;
  const [ex, ey] = world(EMP0);
  if (T < GRAB) {
    const u = clamp01((T - 30.75) / 0.95);
    const [x0, y0] = world([-6, 46.9]);
    const h = u < 1 ? Math.abs(Math.sin(T * 15)) * 26 : Math.abs(Math.sin(T * 13)) * (T > L(11) + 1 ? 8 : 3);
    q = { x: lerp(x0, ex, u), y: lerp(y0, ey, u) - h, R, lean: T > won(2) - 2.6 ? Math.sin(T * 40) * 2 : 0 };
  } else {
    const s = seat(T4, 1, 0, 92 + R, T);
    const u = clamp01((T - GRAB) / 0.5);
    q = mix({ x: ex, y: ey, R }, { x: s.x, y: s.y, R }, u, 210);
    q.lean = 360 * u;
  }
  const [x, y] = ln.of([q.x, q.y]);
  if (!onTrain) glow(c, x, ln.of([ex, ey])[1] + R * ln.z, R * ln.z, R * 0.26 * ln.z, "rgba(4,4,14,1)", T < GRAB ? 0.55 : 0);
  miniBall(c, x, y, R * ln.z, { flag: "france", crown: true, eyes: "shock", look: T > GRAB ? 0.8 : 0.6, lean: ((q.lean ?? 0) * Math.PI) / 180 });
};

/* ---------- the letter ---------- */
const POST = L(8) + 0.25;
const SPIKED = W(8, "not") + 0.08;
const letter = (c: Ctx, tex: Tex, ln: Lens, T: number) => {
  if (T < POST || T > 30.0) return;
  const p = prussiaAt(T);
  const tip = { x: p.x + 0.01 * p.R, y: p.y - 1.66 * p.R };
  const u = clamp01((T - POST) / (SPIKED - POST));
  const [sx, sy] = world([-7.5, 50.2]);
  const e = T - SPIKED;
  // it flutters in from Paris; skewered, it swings; when the war begins the wind takes it away
  const off = clamp01((T - 29.0) / 1.0);
  const x = lerp(sx, tip.x, u) + off * off * 900;
  const y = lerp(sy, tip.y, u) - Math.sin(Math.PI * u) * 130 + Math.sin(T * 13) * 16 * (1 - u) - off * 500 * (1 + 0.2 * Math.sin(T * 9));
  const q = u < 1 ? Math.sin(T * 9) * 0.4 : -0.14 + 0.5 * Math.exp(-e / 0.16) * Math.cos(e * 26) + off * 7;
  const [px, py] = ln.of([x, y]);
  const s = ln.z * 1.0;
  if (u < 1)
    for (let i = 1; i < 5; i++) {
      const [ax, ay] = ln.of([x - 34 * i, y + 8 * i]);
      fx.puff(c, tex.tint("puff1", "#ffffff"), ax, ay, (26 - 4 * i) * s, 0.26, i);
    }
  c.save();
  c.translate(px, py);
  c.rotate(q);
  c.scale(s * (u < 1 ? 0.8 + 0.2 * Math.abs(Math.cos(T * 7)) : 1), s);
  c.lineJoin = "round";
  c.strokeStyle = INK;
  c.lineWidth = 8;
  c.beginPath();
  c.roundRect(-62, -42, 124, 84, 5);
  c.stroke();
  c.fillStyle = "#fdf6e2";
  c.fill();
  c.strokeStyle = "#9b8760";
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(-60, -39);
  c.lineTo(0, 10);
  c.lineTo(60, -39);
  c.moveTo(-60, 39);
  c.lineTo(-16, -3);
  c.moveTo(60, 39);
  c.lineTo(16, -3);
  c.stroke();
  // seal in France's colors
  ["#0055a4", "#ffffff", "#ef4135"].forEach((col, i) => {
    c.save();
    c.beginPath();
    c.arc(0, 8, 17, 0, TAU);
    c.clip();
    c.fillStyle = col;
    c.fillRect(-17 + i * 11.4, -10, 12, 36);
    c.restore();
  });
  c.lineWidth = 3.4;
  c.strokeStyle = INK;
  c.beginPath();
  c.arc(0, 8, 17, 0, TAU);
  c.stroke();
  c.restore();
  if (e >= 0 && off <= 0) {
    // the point of the helmet sticks out through the paper
    const [tx, ty] = ln.of([tip.x, tip.y]);
    c.fillStyle = "#ffe08a";
    c.strokeStyle = INK;
    c.lineWidth = 4 * s;
    c.beginPath();
    c.moveTo(tx - 6 * s, ty - 20 * s);
    c.lineTo(tx, ty - 74 * s);
    c.lineTo(tx + 6 * s, ty - 20 * s);
    c.closePath();
    c.stroke();
    c.fill();
  }
};

/* ---------- landing ---------- */
const landing = (c: Ctx, tex: Tex, ln: Lens, T: number) => {
  const e = T - LAND;
  if (e < 0 || e > 1.1) return;
  const [x, y] = ln.of([world(EN.ger.ll)[0], world(EN.ger.ll)[1] + EN.ger.R]);
  const z = ln.z;
  const u = clamp01(e / 0.6);
  c.strokeStyle = `rgba(255,236,170,${0.85 * (1 - u)})`;
  c.lineWidth = 26 * z * (1 - u) + 2;
  c.beginPath();
  c.ellipse(x, y, 1100 * z * Math.pow(u, 0.6), 420 * z * Math.pow(u, 0.6), 0, 0, TAU);
  c.stroke();
  for (let i = 0; i < 26; i++) {
    const q = (i / 26) * TAU + rnd(i, 1) * 0.3;
    const d = (150 + 420 * rnd(i, 2)) * Math.pow(clamp01(e / 0.8), 0.5) * z;
    fx.puff(c, tex.tint(`puff${i % 4}` as "puff0", "#e6cf9c"), x + Math.cos(q) * d * 1.2, y + Math.sin(q) * d * 0.4 - 60 * z * e, z * (50 + 110 * e + 40 * rnd(i, 3)), 0.75 * Math.pow(1 - clamp01(e / 1.05), 1.3), i, 1.2);
  }
};

export const prussiaUnder = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  drawTrain(c, tex, T3, T, ln);
  drawTrain(c, tex, T5, T, ln);
  drawTrain(c, tex, T1, T, ln);
  emperor(c, ln, T, "train");
  drawTrain(c, tex, T4, T, ln, { all: true });
  landing(c, tex, ln, T);
};
/** the bag of the balloon hangs in front of the countries that watch */
export const prussiaMid = {
  from: 36.7,
  to: 41.4,
  draw: (c: Ctx, _: Tex, T: number, ln: Lens) => {
    const q = balloonAt(T);
    const [x, y] = ln.of([q.x, q.y]);
    drawBalloon(c, x, y, (BR / 100) * ln.z, T, "back");
  },
};
export const prussiaOver = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  if (T > 36.7 && T < 41.4) {
    const q = balloonAt(T);
    const [x, y] = ln.of([q.x, q.y]);
    drawBalloon(c, x, y, (BR / 100) * ln.z, T, "front");
  }
  soldiers(c, ln, T);
  emperor(c, ln, T, "ground");
  drawTrain(c, tex, T2, T, ln);
  letter(c, tex, ln, T);
};
