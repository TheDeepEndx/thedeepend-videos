import timingJson from "../sweden-timing.json";
import { stand } from "../DuelStory";
import type { StoryTiming } from "../DuelStory";
import type { View } from "../Countryball";
import { clamp01, glow, lerp, rnd, smooth } from "./base";
import type { Ctx, Tex } from "./base";
import * as fx from "./fx";
import { HALF, drawGalleon } from "./galleon";
import type { Nation } from "./galleon";
import { miniBall } from "./mini";
import type { Mini } from "./mini";
import { SEAT, blizzard, drawApple, drawField, drawFlag, drawThrone } from "./north";
import { SAIL, lens, way, world } from "./track";
import type { LL, Lens, Mover, WayPoint } from "./track";

/* Everything that moves in the Sweden video besides the talking balls: Sweden's king (a small bored ball with a crown and an apple, who
 * is "still growing"), the ships, the snowstorm of Narva, Poland's throne, Russia's new navy, the burning fields, the soldiers.
 * All times are seconds of the video; all sizes are map pixels at zoom 1. */
const timing = timingJson as StoryTiming;
export const L = (i: number) => timing.lines[i].start;
export const W = (i: number, word: string) => timing.words.find((x) => x.start >= L(i) - 0.2 && x.text.replace(/[^A-Za-z-]/g, "") === word)?.start ?? L(i);
export const TOTAL = timing.lines[timing.lines.length - 1].end;
export const won = (i: number) => timing.duels[i].start + timing.duels[i].clashes[timing.duels[i].clashes.length - 1];
const END = timing.lines.length - 1;
export const EC = timing.endClashes.map((c) => L(END) + c);
const HITS = [...timing.duels.flatMap((d) => d.clashes.map((q) => d.start + q)), ...EC];

/* ---------- the places of the fights ---------- */
export const V_DEN: View = { lon: 11.9, lat: 55.9, zoom: 2.0 };
export const V_NAR: View = { lon: 27.4, lat: 58.2, zoom: 1.25 };
export const V_POL: View = { lon: 20.6, lat: 52.6, zoom: 1.4 };
export const V_RUS: View = { lon: 36.2, lat: 54.2, zoom: 1.2 };
export const V_END: View = { lon: 24, lat: 59.6, zoom: 0.8 };
export const DE = { swe: stand({ view: V_DEN, side: 1 }, "attacker"), den: stand({ view: V_DEN, side: 1 }, "defender") };
export const NA = { swe: stand({ view: V_NAR, side: -1 }, "attacker"), rus: stand({ view: V_NAR, side: -1 }, "defender") };
export const PO = { swe: stand({ view: V_POL, side: 1 }, "attacker"), pol: stand({ view: V_POL, side: 1 }, "defender") };
export const RS = { rus: stand({ view: V_RUS, side: 1 }, "attacker"), swe: stand({ view: V_RUS, side: 1 }, "defender") };
export const EN = { rus: stand({ view: V_END, side: 1 }, "attacker"), swe: stand({ view: V_END, side: 1 }, "defender") };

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
export const stands = (s: { ll: LL; R: number }) => at(s.ll, s.R);

/* ---------- ships ---------- */
const p = (t: number, lon: number, lat: number): WayPoint => ({ t, ll: [lon, lat] });
const tars = (flag: "sweden" | "russia"): Mini[] => Array.from({ length: 5 }, () => ({ flag, weapon: "none" as const }));
type Ship = { mv: Mover; nation: Nation; k: number | ((T: number) => number); dir: 1 | -1; seed: number; from: number; to: number; dryUntil?: number };
const ship = (pts: WayPoint[], o: Omit<Ship, "mv"> & { flyIn?: boolean }): Ship => ({ ...o, mv: way(pts, SAIL, 1, { steady: true, dir0: 1, flyIn: o.flyIn }) });
const HARBOUR: LL = [15.35, 54.95];
export const ABOARD = 12.02;
export const ASHORE = 13.42;
/** Sweden's own ship: takes him over the Baltic to Estonia */
const OWN = ship([p(0, ...HARBOUR), p(ABOARD + 0.12, ...HARBOUR), p(12.8, 18.9, 56.0), p(ASHORE - 0.05, 22.5, 57.72), p(18.3, 22.5, 57.72), p(19.2, 20.9, 58.5), p(20.3, 19.9, 60.3), p(24, 19.9, 60.3)], { nation: "sweden", k: (T) => lerp(lerp(0.95, 1.38, smooth(12.2, 13.3, T)), 0.5, smooth(18.5, 20.1, T)), dir: 1, seed: 1, from: 0, to: 24 });
const FLEET: Ship[] = [
  ship([p(0, 13.0, 54.6), p(12.1, 13.0, 54.6), p(13.9, 19.2, 55.9), p(17.9, 19.3, 55.9), p(19.2, 20.0, 57.9), p(20.3, 19.6, 60.6)], { nation: "sweden", k: 0.5, dir: 1, seed: 2, from: 0, to: 24 }),
  ship([p(6.2, 12.3, 57.6), p(9.2, 11.55, 56.95), p(13, 11.2, 56.9)], { nation: "sweden", k: 0.46, dir: -1, seed: 3, from: 0, to: 24 }),
  ship([p(0, 20.3, 58.25), p(12.0, 20.3, 58.25), p(13.9, 21.2, 58.75), p(18.2, 21.2, 58.75), p(20.2, 20.6, 60.7)], { nation: "sweden", k: 0.42, dir: 1, seed: 5, from: 0, to: 24 }),
  // back in the harbour (off camera) for the end and the loop
  ship([p(30, ...HARBOUR), p(50, ...HARBOUR)], { nation: "sweden", k: 0.95, dir: 1, seed: 1, from: 30, to: 99 }),
  ship([p(30, 13.0, 54.6), p(50, 13.0, 54.6)], { nation: "sweden", k: 0.5, dir: 1, seed: 2, from: 30, to: 99 }),
  ship([p(30, 20.3, 58.25), p(50, 20.3, 58.25)], { nation: "sweden", k: 0.42, dir: 1, seed: 5, from: 30, to: 99 }),
];
/** Russia's navy: four ships slide into the Gulf of Finland one after the other */
const LAUNCH = [0, 1, 2, 3].map((i) => W(9, "I") - 0.55 + 0.34 * i);
const WET: LL = [29.9, 59.92];
const NAVY: Ship[] = LAUNCH.map((t, i) => ship([p(t, 32.4, 60.05), p(t + 0.3, ...WET), p(t + 1.05, 24.9, 59.66 + 0.24 * (i % 2)), p(t + 2.3, 20.9, 59.0), p(t + 4.4, 18.6, 56.6), p(t + 6.4, 16.0, 55.2)], { nation: "russia", k: 0.44, dir: -1, seed: 10 + i, from: t, to: t + 6.4, dryUntil: t + 0.3, flyIn: true }));
const sail = (c: Ctx, tex: Tex, ln: Lens, T: number, s: Ship, part: "all" | "back" | "front" = "all") => {
  if (T < s.from || T > s.to) return;
  const m = s.mv.at(T);
  const k = typeof s.k === "number" ? s.k : s.k(T);
  const [x, y] = ln.of([m.x, m.y]);
  const z = k * ln.z;
  if (x < -HALF * 2 * z || x > 1080 + HALF * 2 * z || y < -60 || y > 1920 + 420 * z) return;
  const dry = s.dryUntil !== undefined && T < s.dryUntil;
  drawGalleon(c, tex, x, y, z, s.dir, { nation: s.nation, t: T, speed: m.run * 0.9, seed: s.seed, part, dry, crew: tars(s.nation === "russia" ? "russia" : "sweden") });
  if (s.dryUntil !== undefined && T > s.dryUntil && T < s.dryUntil + 1.2) {
    const [wx, wy] = ln.ll(WET);
    fx.splash(c, tex, wx - 60 * z, wy, 1.25 * ln.z, T - s.dryUntil, s.seed);
  }
};
const heave = (T: number, seed: number) => (Math.sin(-T * 3.1 + seed) * 3 + Math.sin(T * 2.3 + seed * 2) * 1.4) * 0.8 + Math.sin(T * 1.9 + seed) * 3;
/** Sweden on his own ship */
const onShip = (T: number): Where => {
  const m = OWN.mv.at(T);
  const k = (OWN.k as (T: number) => number)(T);
  return { x: m.x + 5 * k, y: m.y - (134 - heave(T, OWN.seed)) * k, R: 108 * k, lean: Math.sin(T * 1.7 + 1.7) * 1.6, air: true };
};

/* ---------- Sweden ---------- */
const FLY0 = won(3) + 0.6;
export const FLY_IN = FLY0;
export const HOME = won(3) + 1.32;
export const swedenAt = (T: number): Where => {
  const home = stands(EN.swe);
  const den = stands(DE.swe);
  const nar = stands(NA.swe);
  const pol = stands(PO.swe);
  const rus = stands(RS.swe);
  if (T < 8.3) return hopRun(home, den, T, W(2, "I") - 0.05, 8.0);
  if (T < ABOARD) return den;
  if (T < ABOARD + 0.3) return mix(den, onShip(T), (T - ABOARD) / 0.3, 70);
  if (T < ASHORE) return onShip(T);
  if (T < ASHORE + 0.34) return mix(onShip(T), nar, (T - ASHORE) / 0.34, 90);
  if (T < 22) return hopRun(nar, pol, T, 18.6, 20.5);
  if (T < FLY0) return hopRun(pol, rus, T, W(10, "coming") - 0.12, 32.4);
  // knocked all the way home: goes on where the fight threw him out of the picture
  const [cx, cy] = world([V_RUS.lon, V_RUS.lat]);
  const out: Where = { x: cx - 992 / V_RUS.zoom, y: cy - 242 / V_RUS.zoom, R: 66.6 / V_RUS.zoom, lean: 20 };
  const u = clamp01((T - FLY0) / (HOME - FLY0));
  const e = T - HOME;
  const b = e > 0 ? Math.exp(-e / 0.15) : 0;
  const q = mix(out, home, u, 330);
  return { ...q, y: q.y - (e > 0 ? Math.abs(Math.sin(e * 13)) * 60 * b : 0), lean: lerp(20, -360, u) + (u >= 1 ? 360 : 0), sx: 1 + 0.2 * b * Math.cos(e * 30), sy: 1 - 0.2 * b * Math.cos(e * 30), air: u < 1 };
};

/* ---------- Russia ---------- */
const GULF = { ll: [33.3, 59.35] as LL, R: 168 };
const fallen = (s: { ll: LL; R: number }, sd: 1 | -1, zoom: number): Where => {
  const q = stands(s);
  return { ...q, x: q.x + (sd * 150) / zoom, y: q.y + 60 / zoom, lean: sd * 78 };
};
export const russiaAt = (T: number): Where => {
  const far = at([38.2, 57.9], 166);
  const nar = stands(NA.rus);
  const moscow = at([36.2, 56.9], 184);
  const gulf = at(GULF.ll, GULF.R);
  if (T < 11) return hopRun(stands(EN.rus), far, T, 8.4, 9.9);
  if (T < 18.3) return hopRun(far, nar, T, 11.95, 12.75);
  if (T < 20.4) {
    const d = fallen(NA.rus, 1, V_NAR.zoom);
    const up = clamp01((T - 18.45) / 0.22);
    if (up < 1) return { ...d, lean: lerp(78, 0, up) };
    return hopRun({ ...d, lean: 0 }, moscow, T, 18.67, 19.6);
  }
  if (T < 26) return hopRun(moscow, gulf, T, 20.6, 22.5);
  if (T < won(3) + 0.3) return hopRun(gulf, stands(RS.rus), T, 29.7, 31.2);
  return hopRun(stands(RS.rus), stands(EN.rus), T, L(13) + 0.02, L(13) + 1.0);
};

/* ---------- Poland ---------- */
export const P0 = { ll: [18.9, 52.15] as LL, R: 84 };
export const polandAt = (T: number): Where => {
  if (T < 12) return at([19.4, 52.3], 176);
  if (T < 26) return stands(PO.pol);
  const d = fallen(PO.pol, -1, V_POL.zoom);
  const up = smooth(27.35, 27.6, T);
  return { ...d, lean: lerp(-78, 0, up), y: d.y - Math.sin(Math.PI * up) * 30 };
};

/** a place of a ball in the pixels of a view */
export const inView = (q: Where, view: View) => {
  const [x, y] = lens(view).of([q.x, q.y]);
  return { x, y, r: q.R * view.zoom, lean: q.lean ?? 0, sx: q.sx ?? 1, sy: q.sy ?? 1, noShadow: q.air };
};

/* ---------- the throne ---------- */
const TS = 0.9;
const WARSAW: LL = [20.6, 53.72];
const LIFTED = won(2) + 0.55;
const SET = 33.05;
const thronePath: [number, LL][] = [[LIFTED + 0.1, WARSAW], [29.25, [21.7, 54.3]], [W(10, "coming") - 0.05, [21.7, 54.3]], [SET, [31.35, 55.75]]];
type Chair = { x: number; y: number; lift: number; lean: number; moving: boolean; carried: number };
export const throneAt = (T: number): Chair => {
  const along = (path: [number, LL][]) => {
    let i = 0;
    while (i < path.length - 2 && T > path[i + 1][0]) i++;
    const u = clamp01((T - path[i][0]) / (path[i + 1][0] - path[i][0]));
    const [a, b] = [world(path[i][1]), world(path[i + 1][1])];
    const k = u * u * (3 - 2 * u);
    return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), moving: u > 0 && u < 1 && Math.hypot(b[0] - a[0], b[1] - a[1]) > 2 };
  };
  if (T < 38.9) {
    const q = along(thronePath);
    const carried = smooth(LIFTED - 0.12, LIFTED + 0.12, T) * (1 - smooth(SET, SET + 0.2, T));
    const bump = q.moving ? Math.abs(Math.sin(T * 13.4)) * 12 : 0;
    const e = T - won(3);
    const tip = e > 0 ? -1.35 * (1 - Math.exp(-e / 0.12) * Math.cos(e * 9)) : 0;
    return { ...q, lift: carried * 48 + bump, lean: q.moving ? Math.sin(T * 6.7) * 0.05 : tip, carried };
  }
  // two Poles run home with it
  const back: [number, LL][] = [[38.9, [28.6, 54.6]], [40.7, WARSAW]];
  const q = along(back);
  const carried = 1 - smooth(40.6, 40.85, T);
  return { ...q, lift: carried * 48 + (q.moving ? Math.abs(Math.sin(T * 13.4)) * 12 : 0), lean: q.moving ? Math.sin(T * 6.7) * 0.06 : 0, carried };
};

/* ---------- the king: small, crowned, bored, still growing ---------- */
const key = (T: number, k: [number, number][]) => {
  if (T <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (T < k[i][0]) return lerp(k[i - 1][1], k[i][1], smooth(k[i - 1][0], k[i][0], T));
  return k[k.length - 1][1];
};
export const GROW = W(12, "growing");
const spring = (t: number, d = 0.2) => {
  const u = clamp01(t / d);
  return u <= 0 ? 0 : 1 + 3.4 * Math.pow(u - 1, 3) + 2.4 * Math.pow(u - 1, 2);
};
const SIT = W(7, "He") - 0.1;
const OFF = won(3) + 0.05;
const kingR = (T: number) => {
  const big = [0, 0.2, 0.4].reduce((m, d) => m + 0.2 * spring(T - GROW - d + 0.02), 0);
  const base = key(T, [[0, 78], [W(2, "I"), 78], [7.9, 34], [12.2, 34], [13.6, 50], [20.6, 48], [22, 46], [33.2, 46], [OFF, 46], [HOME + 0.1, 92], [TOTAL - 0.45, 92], [TOTAL, 78]]);
  return base * (1 + big * (1 - smooth(OFF + 0.2, HOME, T)));
};
const side = (T: number) => key(T, [[W(2, "I"), 0.84], [7.6, 1.0], [13.5, 1.0], [14.0, -0.86], [18.7, -0.86], [20.2, 1.0], [39, 1.0], [39.5, 0.84], [L(END) - 0.2, 0.84], [L(END) + 0.3, -0.66], [TOTAL - 0.45, -0.66], [TOTAL, 0.84]]);
export const kingAt = (T: number): Where => {
  const r = kingR(T);
  const S = swedenAt(T - 0.07);
  const beside: Where = { x: S.x + side(T) * S.R, y: S.y + S.R * 0.98 - r * 0.62 - Math.abs(Math.sin(T * 3.3)) * r * 0.05, R: r, lean: (S.lean ?? 0) * 0.5 };
  // out at sea he stands on Sweden's hat
  const head: Where = { x: S.x, y: S.y - 1.44 * S.R - r * 0.92, R: r };
  if (T < ABOARD) return beside;
  if (T < ABOARD + 0.32) return mix(beside, head, (T - ABOARD) / 0.32, 90);
  if (T < ASHORE + 0.05) return head;
  if (T < ASHORE + 0.42) return mix(head, beside, (T - ASHORE - 0.05) / 0.37, 40);
  const c = throneAt(Math.min(T, won(3)));
  const jolt = T > GROW - 0.05 && T < GROW + 0.8 ? [0, 0.2, 0.4].reduce((m, d) => m + (T > GROW + d ? Math.exp(-(T - GROW - d) / 0.07) : 0), 0) : 0;
  const seat: Where = { x: c.x + Math.sin(c.lean) * 130, y: c.y - c.lift - SEAT * TS - r * 0.9 - jolt * 8 - (T > W(8, "Nice") && T < W(8, "I") ? Math.abs(Math.sin((T - W(8, "Nice")) * 11)) * 24 : 0), R: r, lean: (c.lean * 180) / Math.PI };
  if (T < SIT) return beside;
  if (T < SIT + 0.4) return mix(beside, seat, (T - SIT) / 0.4, 190);
  if (T < OFF) return seat;
  if (T < HOME + 0.1) {
    const u = clamp01((T - OFF) / (HOME + 0.1 - OFF));
    const h = stands(EN.swe);
    const q = mix(seat, { x: h.x + 0.84 * h.R, y: h.y + h.R * 0.98 - r * 0.62, R: r }, u, 520);
    return { ...q, lean: -720 * u, air: u < 1 };
  }
  return beside;
};
const FED = W(11, "food");
export const kingFace = (T: number): { eyes: NonNullable<Mini["eyes"]>; look: number } => {
  if (T > TOTAL - 0.5) return { eyes: "bored", look: 0.6 };
  if (T >= OFF) return { eyes: T > W(14, "age") - 0.1 ? "angry" : "shock", look: T > W(14, "No") - 0.1 && T < W(14, "Say") ? Math.sin((T - L(14)) * 20) : 0.6 };
  if (T > W(11, "burned") + 0.05) return { eyes: T > GROW - 0.1 ? "happy" : "shock", look: T > GROW ? 0 : 0.5 };
  if (T > SIT && T < W(8, "I")) return { eyes: "happy", look: -0.3 };
  return { eyes: "bored", look: T > 7 && T < 13 ? -0.6 : 0.6 };
};
const king = (c: Ctx, ln: Lens, T: number) => {
  const q = kingAt(T);
  const [x, y] = ln.of([q.x, q.y]);
  const r = q.R * ln.z;
  if (x < -r * 4 || x > 1080 + r * 4 || y < -r * 4 || y > 1920 + r * 4) return;
  const seated = T > SIT && T < OFF;
  const f = kingFace(T);
  if (!q.air && !seated && !(T > ABOARD && T < ASHORE + 0.4)) glow(c, x, y + r, r * 1.05, r * 0.28, "rgba(4,4,14,1)", 0.6);
  const shiver = T > OFF && T < TOTAL - 0.5 && f.eyes === "shock" ? Math.sin(T * 44) * 0.03 * r : 0;
  miniBall(c, x + shiver, y, r, { flag: "sweden", crown: true, eyes: f.eyes, look: f.look, lean: ((q.lean ?? 0) * Math.PI) / 180 });
  // the apple he throws up and down all day; later only the core is left
  const jump = (T > ABOARD && T < ABOARD + 0.32) || (T > ASHORE && T < ASHORE + 0.45) || (T > SIT - 0.1 && T < SIT + 0.5) || T > OFF;
  const hand = seated ? 1.02 : 1.12;
  if (T < FED - 0.1 || T > TOTAL - 0.46) {
    const u = ((T + (T > TOTAL - 1 ? -TOTAL : 0)) / 0.82 + 10) % 1;
    const h = jump && T < TOTAL - 0.5 ? 0 : Math.sin(Math.PI * u) * 2.1;
    drawApple(c, x + hand * r, y - (0.1 + h) * r, r * 0.3, jump ? 0 : u * 6.28);
  } else if (T < GROW) drawApple(c, x + hand * r, y + r * 0.1 + Math.max(0, T - W(12, "He")) ** 2 * 900 * ln.z, r * 0.3, 0.2 + Math.max(0, T - W(12, "He")) * 5, true);
};

/* ---------- soldiers ---------- */
type Man = { m: Mini; R: number; steps: [number, LL][]; seed: number; back?: boolean; kind: "narva" | "swede" | "pole" | "dane" | "guard" };
const manAt = (g: Man, T: number) => {
  const q = g.steps;
  let i = 0;
  while (i < q.length - 2 && T > q[i + 1][0]) i++;
  const u = clamp01((T - q[i][0]) / (q[i + 1][0] - q[i][0]));
  const [a, b] = [world(q[i][1]), world(q[i + 1][1])];
  const moves = Math.hypot(b[0] - a[0], b[1] - a[1]) > 4 && u > 0 && u < 1;
  const near = HITS.reduce((m, h) => (T >= h && T < h + 0.4 ? Math.max(m, Math.sin((Math.PI * (T - h)) / 0.4)) : m), 0);
  const h = moves ? Math.abs(Math.sin(T * 16 + g.seed)) * 0.55 : Math.abs(Math.sin(T * 5.2 + g.seed * 2)) * 0.1 + near * 0.4;
  return { x: lerp(a[0], b[0], u), y: lerp(a[1], b[1], u), h: h * g.R, dir: moves ? Math.sign(b[0] - a[0]) : 0, on: T >= q[0][0] && T <= q[q.length - 1][0] };
};
const SNOW = W(5, "snow");
const ARMY: Man[] = [];
// four Russians for every Swede
for (let i = 0; i < 16; i++) {
  const back = i >= 12;
  const x = back ? 29.2 + 1.35 * (i - 12) : 28.5 + 1.38 * (i % 4) + 0.42 * (Math.floor(i / 4) % 2);
  const y = back ? 59.42 + 0.08 * (i % 2) : 56.92 - 0.34 * Math.floor(i / 4);
  const t = 12.1 + 0.05 * i;
  ARMY.push({ kind: "narva", back, m: { flag: "russia", weapon: "rifle", look: -0.8 }, R: 35, seed: i, steps: [[t, [39 + 0.4 * (i % 4), y + 0.3]], [t + 0.85, [x, y]], [won(1) + 0.04 + 0.02 * i, [x, y]], [won(1) + 1.5 + 0.02 * i, [44 + 0.6 * (i % 5), y - 0.6]]] });
}
// Sweden's four: off the ship, on to Poland
const FOUR: LL[] = [[21.9, 56.86], [23.1, 56.62], [24.3, 56.9], [25.4, 56.6]];
const LINED: LL[] = [[22.3, 51.5], [23.4, 51.24], [24.5, 51.5], [25.6, 51.24]];
const SH: LL = [22.8, 57.9];
const poleAt = (i: number, T: number): { x: number; y: number } => {
  const q = throneAt(T);
  const sd = i < 2 ? -1 : 1;
  const px = (sd * (i % 2 ? 196 : 150)) * TS;
  // they stand on the ground, the poles lie on their hats
  return { x: q.x + px, y: q.y - 30 + px * q.lean };
};
for (let i = 0; i < 4; i++) ARMY.push({ kind: "swede", m: { flag: "sweden", weapon: "rifle", look: 0.8 }, R: 35, seed: 30 + i, steps: [[ASHORE + 0.1 + 0.07 * i, SH], [14.1 + 0.06 * i, FOUR[i]], [18.62 + 0.05 * i, FOUR[i]], [20.55 + 0.05 * i, LINED[i]], [won(2) + 0.04 * i, LINED[i]], [won(2) + 0.5, LINED[i]]] });
// Danes who watch their king go, Poland's guard, Russia's guard
for (let i = 0; i < 4; i++) {
  const d: LL = [8.95 + 0.42 * i, 54.92 - 0.12 * (i % 2)];
  ARMY.push({ kind: "dane", m: { flag: "denmark", weapon: "rifle", look: 0.8 }, R: 20, seed: 40 + i, steps: [[0, d], [won(0) + 0.04 * i, d], [won(0) + 0.9, [5.6 + 0.3 * i, 53.4]]] });
  const q: LL = [15.2 + 1.0 * i, 51.42 - 0.28 * (i % 2)];
  ARMY.push({ kind: "pole", m: { flag: "poland", weapon: "spear", look: 0.8 }, R: 33, seed: 50 + i, steps: [[13, q], [won(2) + 0.04 * i, q], [won(2) + 1.3, [7 + 0.7 * i, 50.6]]] });
}
for (let i = 0; i < 6; i++) {
  const q: LL = [38.2 + 1.15 * (i % 3) + 0.5 * Math.floor(i / 3), 53.05 - 0.36 * Math.floor(i / 3)];
  ARMY.push({ kind: "guard", m: { flag: "russia", weapon: "rifle", look: -0.8 }, R: 35, seed: 60 + i, steps: [[30.2 + 0.06 * i, [47 + 0.3 * i, 53.4]], [31.5 + 0.05 * i, q], [won(3) + 0.1 + 0.04 * i, q], [won(3) + 1.5, [30.0 + 0.9 * i, 55.6 - 0.3 * (i % 2)]], [41.2, [29.4 + 0.9 * i, 55.8 - 0.3 * (i % 2)]], [TOTAL - 1.2, [29.4 + 0.9 * i, 55.8 - 0.3 * (i % 2)]], [TOTAL + 1, [40 + 0.9 * i, 54]]] });
}
const drawMan = (c: Ctx, ln: Lens, T: number, wx: number, wy: number, h: number, R: number, m: Mini) => {
  const [x, y] = ln.of([wx, wy]);
  const r = R * ln.z;
  if (x < -r * 3 || x > 1080 + r * 3 || y < -r * 3 || y > 1920 + r * 4) return;
  glow(c, x, y + r, r * 1.05, r * 0.28, "rgba(4,4,14,1)", 0.55);
  miniBall(c, x, y - h * ln.z, r, m);
};
const soldiers = (c: Ctx, ln: Lens, T: number, back: boolean) => {
  for (const g of ARMY.filter((q) => !!q.back === back).sort((a, b) => b.steps[1][1][1] - a.steps[1][1][1])) {
    const q = manAt(g, T);
    if (!q.on) continue;
    const cold = g.kind === "narva" ? smooth(SNOW + 0.2, SNOW + 1.1, T) : 0;
    const scared = (g.kind === "narva" && T > SNOW + 0.35) || (g.kind === "pole" && T > won(2)) || (g.kind === "dane" && T > won(0));
    // blind in the snow they stumble into each other
    const grope = g.kind === "narva" && T > SNOW + 0.4 && T < won(1) ? Math.sin(T * 7 + g.seed * 2.1) * 20 : 0;
    drawMan(c, ln, T, q.x + grope + (cold > 0 ? Math.sin(T * 50 + g.seed) * 1.6 * cold : 0), q.y, q.h, g.R, { ...g.m, t: T, snow: cold, look: q.dir ? q.dir * 0.8 : grope ? Math.sin(T * 7 + g.seed * 2.1) : g.m.look, lean: q.dir * 0.16 + grope * 0.006, eyes: scared ? "shock" : "angry" });
  }
};
/** the men at the poles of the throne */
const carriers = (c: Ctx, ln: Lens, T: number) => {
  const t0 = won(2) + 0.18;
  for (let i = 0; i < 4; i++) {
    if (T >= t0 + 0.32 && T < 38.9) {
      const e = T - won(3) - 0.04 * i;
      const q = poleAt(i, Math.min(T, won(3)));
      if (e > 0) {
        // the battle is lost: they run
        const u = e / 1.3;
        drawMan(c, ln, T, q.x - 900 * u * u - 60 * u, q.y - 90 * u, Math.abs(Math.sin(T * 16 + i)) * 20, 35, { flag: "sweden", weapon: "none", look: -0.8, lean: -0.16, eyes: "shock" });
      } else {
        const go = throneAt(T).moving;
        drawMan(c, ln, T, q.x, q.y, go ? Math.abs(Math.sin(T * 16 + i * 1.3)) * 12 : 0, 35, { flag: "sweden", weapon: "none", look: go ? 0.8 : i < 2 ? 0.5 : -0.5, lean: go ? 0.1 : 0, eyes: T > W(11, "burned") ? "shock" : "angry" });
      }
    } else if (T >= t0 && T < t0 + 0.34) {
      const u = (T - t0) / 0.34;
      const a = world(LINED[i]);
      const b = poleAt(i, T);
      drawMan(c, ln, T, lerp(a[0], b.x, u), lerp(a[1], b.y, u), Math.sin(Math.PI * u) * 90, 35, { flag: "sweden", weapon: "none", look: -0.5, eyes: "angry" });
    }
  }
  if (T >= 38.9) for (const i of [0, 3]) {
    const q = poleAt(i, T);
    const go = throneAt(T).moving;
    const u = smooth(41.2, 42.4, T);
    drawMan(c, ln, T, q.x - (i ? 340 : 40) * u, q.y + 130 * u, (go || (u > 0 && u < 1) ? Math.abs(Math.sin(T * 16 + i)) : 0) * 14, 33, { flag: "poland", weapon: "none", look: go ? -0.8 : 0.5, lean: go ? -0.12 : 0, eyes: "happy" });
  }
};

/* ---------- the burned fields ---------- */
const BURN = W(11, "burned");
const FIELDS: [number, number, number][] = [[36.3, 52.2, 128], [39.9, 51.95, 130], [43.3, 52.5, 120], [35.5, 50.75, 130], [38.9, 50.6, 140], [42.6, 50.8, 130], [36.35, 56.2, 100], [40.9, 56.7, 112], [44.0, 55.5, 112]];
const fields = (c: Ctx, tex: Tex, ln: Lens, T: number, back: boolean) => {
  if (T > TOTAL - 0.47) return;
  FIELDS.forEach(([lon, lat, w], i) => {
    if (lat > 54 !== back) return;
    const [x, y] = ln.ll([lon, lat]);
    const r = w * ln.z;
    if (x < -r * 1.6 || x > 1080 + r * 1.6 || y < -r || y > 1920 + r * 1.4) return;
    const t0 = BURN - 0.3 + 0.035 * (44 - lon);
    drawField(c, tex, x, y, r, T, T >= t0 ? T - t0 : -1, i + 1, "all", back ? 1 : 0.3);
  });
};

/* ---------- weather ---------- */
const storm = (T: number) => smooth(SNOW - 0.12, SNOW + 0.5, T) * (1 - smooth(18.75, 19.45, T));

/* ---------- landing ---------- */
const landing = (c: Ctx, tex: Tex, ln: Lens, T: number) => {
  const e = T - HOME;
  if (e < 0 || e > 1.1) return;
  const q = stands(EN.swe);
  const [x, y] = ln.of([q.x, q.y + q.R]);
  const z = ln.z;
  const u = clamp01(e / 0.6);
  c.strokeStyle = `rgba(230,242,255,${0.8 * (1 - u)})`;
  c.lineWidth = 22 * z * (1 - u) + 2;
  c.beginPath();
  c.ellipse(x, y, 820 * z * Math.pow(u, 0.6), 260 * z * Math.pow(u, 0.6), 0, 0, Math.PI * 2);
  c.stroke();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + rnd(i, 1) * 0.3;
    const d = (130 + 330 * rnd(i, 2)) * Math.pow(clamp01(e / 0.8), 0.5) * z;
    fx.puff(c, tex.tint(`puff${i % 4}` as "puff0", "#e8e2d2"), x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d * 0.4 - 60 * z * e, z * (46 + 100 * e + 36 * rnd(i, 3)), 0.72 * Math.pow(1 - clamp01(e / 1.05), 1.3), i, 1.2);
  }
};

const RAISE = W(9, "I") - 0.05;
export const swedenUnder = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const cold = smooth(SNOW, SNOW + 1.2, T) * (1 - smooth(19.2, 20.4, T));
  if (cold > 0) {
    const [x, y] = ln.ll([27.6, 58.0]);
    glow(c, x, y, 1150 * ln.z, 800 * ln.z, "rgba(240,247,255,1)", 0.8 * cold);
  }
  fields(c, tex, ln, T, true);
  {
    const [x, y] = ln.ll([30.35, 60.2]);
    const down = smooth(RAISE - 0.32, RAISE, T);
    drawFlag(c, x, y, ln.z, T, T < RAISE ? "sweden" : "russia", T < RAISE ? 1 - down : smooth(RAISE, RAISE + 0.34, T));
  }
  for (const s of [...FLEET, ...NAVY].filter((q) => T >= q.from && T <= q.to).sort((a, b) => a.mv.at(T).y - b.mv.at(T).y)) sail(c, tex, ln, T, s);
  if (T < 24) sail(c, tex, ln, T, OWN, T > ABOARD + 0.15 && T < ASHORE + 0.2 ? "back" : "all");
  soldiers(c, ln, T, true);
  {
    const q = throneAt(T);
    const [x, y] = ln.of([q.x, q.y]);
    drawThrone(c, x, y, TS * ln.z, { t: T, lift: q.lift, lean: q.lean, poles: q.carried });
  }
  if (T > SIT + 0.2 && T < OFF) king(c, ln, T);
  if (T > won(2) && (T < 39 || T >= 38.9)) carriers(c, ln, T);
  landing(c, tex, ln, T);
};
export const swedenOver = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  if (T > ABOARD + 0.15 && T < ASHORE + 0.2) sail(c, tex, ln, T, OWN, "front");
  soldiers(c, ln, T, false);
  if (T <= SIT + 0.2 || T >= OFF) king(c, ln, T);
  fields(c, tex, ln, T, false);
  const k = storm(T);
  if (k > 0) {
    c.save();
    c.translate(1080, 0);
    c.scale(-1, 1);
    fx.stormSky(c, tex, T, k, 0, 1);
    c.restore();
    blizzard(c, tex, T, k);
  }
};
