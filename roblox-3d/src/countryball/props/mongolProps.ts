import timingJson from "../mongol-timing.json";
import type { StoryTiming } from "../DuelStory";
import { INK, TAU, blob, clamp01, glow, lerp, ribbon, rnd, smooth, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import * as fx from "./fx";
import { drawHorse } from "./horse";
import type { HorsePose } from "./horse";
import type { Mini } from "./mini";
import { drawJunk, wreckage } from "./ships";
import { GALLOP, SAIL, span, way, world } from "./track";
import type { LL, Lens, Mover, WayPoint } from "./track";

/* Everything that moves in Mongols vs Japan besides the balls: his riders, the one horse that is afraid of water, the fleet, the
 * typhoon, the beach. All times are seconds of the video; every mover has one way through all scenes. */
const timing = timingJson as StoryTiming;
const L = (i: number) => timing.lines[i].start;
const W = (i: number, word: string) => timing.words.find((x) => x.start >= L(i) - 0.2 && x.text.replace(/[^A-Za-z]/g, "") === word)?.start ?? L(i);
const TOTAL = timing.lines[timing.lines.length - 1].end;
const LOOK = W(1, "swim") + 0.52;
export const STORM = W(8, "wind") + 0.28;
const KOREA_WON = timing.duels[1].start + timing.duels[1].clashes[timing.duels[1].clashes.length - 1];
const CHINA_WON = timing.duels[0].start + timing.duels[0].clashes[timing.duels[0].clashes.length - 1];

/* ---------- riders ---------- */
type Rider = { mv: Mover; s: number; coat: number; rider?: Mini; from: number; to: number; pose?: (T: number) => Partial<HorsePose>; seed: number };
const p = (t: number, lon: number, lat: number): WayPoint => ({ t, ll: [lon, lat] });
const BOW: Mini = { flag: "mongolia", weapon: "bow" };
const LANCE: Mini = { flag: "mongolia", weapon: "lance" };
const S = 1.06;
/** they win: horses go up on their hind legs, one after the other */
const cheer = (at: number, i: number) => (T: number) => ({ rear: span(T, at + i * 0.13, at + 0.75 + i * 0.13, 0.2, 0.25) });

/** The charge at the end runs straight on into the first second of the video: same places, same speed, same step. */
const LOOP: { hold: LL; go: LL; out: LL; start: LL; via: LL; coat: number; rider: Mini }[] = [
  { start: [101.5, 47.6], via: [115, 46.0], hold: [125.6, 43.9], go: [129.0, 44.9], out: [138.8, 49.4], coat: 1, rider: LANCE },
  { start: [108.0, 49.6], via: [121, 47.6], hold: [129.4, 44.2], go: [132.9, 45.9], out: [142.5, 52.0], coat: 2, rider: BOW },
  { start: [103.0, 51.0], via: [120, 50.0], hold: [132.6, 45.5], go: [136.2, 47.3], out: [143.6, 53.6], coat: 4, rider: LANCE },
  { start: [99.0, 45.4], via: [116, 47.8], hold: [121.9, 45.3], go: [125.4, 46.2], out: [137.4, 50.0], coat: 3, rider: BOW },
  { start: [104.0, 44.2], via: [117, 45.0], hold: [128.0, 46.2], go: [131.2, 47.6], out: [140.5, 53.0], coat: 1, rider: BOW },
];
const RIDERS: Rider[] = [];
LOOP.forEach((q, i) => {
  const t0 = L(13) + 0.45 + i * 0.05;
  const t1 = L(13) + 2.1 + i * 0.11;
  const leave = TOTAL - 1.15 + i * 0.03;
  const charge = way([p(t0, ...q.start), p(t0 + 0.75, ...q.via), p(t1, ...q.hold), p(leave, ...q.hold), p(TOTAL, ...q.go)], GALLOP, S, { flyOut: true });
  const v: LL = [(q.go[0] - q.hold[0]) / (TOTAL - leave), (q.go[1] - q.hold[1]) / (TOTAL - leave)];
  RIDERS.push({ mv: charge, s: S, coat: q.coat, rider: q.rider, from: L(13) - 0.4, to: TOTAL + 1, seed: i, pose: (T) => ({ rear: span(T, L(14) + 0.9 + i * 0.55, L(14) + 1.7 + i * 0.55, 0.22, 0.26), graze: 0 }) });
  const phase0 = charge.at(TOTAL).phase;
  RIDERS.push({ mv: way([p(0, ...q.go), p(0.9, q.go[0] + v[0] * 0.9, q.go[1] + v[1] * 0.9), p(2.3, ...q.out)], GALLOP, S, { flyIn: true, flyOut: true, phase0 }), s: S, coat: q.coat, rider: q.rider, from: 0, to: 2.6, seed: i });
});
/** four more riders: past him to the coast, back to the wall, round the wall, up to Korea */
const N: { pts: WayPoint[]; coat: number; rider: Mini }[] = [
  {
    coat: 3,
    rider: LANCE,
    pts: [p(0.3, 119.5, 43.9), p(1.6, 126.6, 44.9), p(2.7, 131.4, 45.9), p(3.4, 132.6, 46.0), p(4.75, 132.6, 46.0), p(5.6, 122, 43.6), p(6.25, 116.2, 41.9), p(8.0, 116.2, 41.9), p(8.6, 119.9, 41.1), p(8.88, 119.5, 39.3), p(9.25, 118.2, 37.4), p(9.6, 118.8, 36.0), p(12.9, 118.8, 36.0), p(13.25, 118.9, 39.0), p(13.5, 119.8, 41.5), p(13.8, 121.4, 43.6), p(14.15, 122.8, 44.3), p(26, 122.8, 44.3)],
  },
  {
    coat: 1,
    rider: BOW,
    pts: [p(0.6, 118, 45.6), p(2.0, 126.4, 45.9), p(3.1, 134.8, 46.9), p(4.8, 134.8, 46.9), p(5.8, 122, 45.2), p(6.55, 106.2, 41.6), p(7.95, 106.2, 41.6), p(8.7, 118.6, 42.0), p(9.0, 119.9, 40.1), p(9.3, 118.5, 37.4), p(9.7, 118.2, 34.4), p(9.95, 118.7, 33.4), p(12.9, 118.7, 33.4), p(13.5, 118.3, 38.6), p(13.75, 119.7, 41.0), p(14.05, 119.6, 43.6), p(14.45, 118.6, 45.0), p(26, 118.6, 45.0)],
  },
  {
    coat: 4,
    rider: LANCE,
    pts: [p(1.2, 118.5, 43.2), p(2.9, 126.3, 44.4), p(3.55, 128.2, 45.6), p(4.7, 128.2, 45.6), p(5.8, 112, 44.4), p(6.35, 102.8, 42.6), p(7.95, 102.8, 42.6), p(8.75, 116, 42.0), p(9.05, 119.9, 40.7), p(9.25, 119.3, 39.0), p(9.5, 118.4, 37.0), p(10.05, 117.8, 32.2), p(10.3, 116.8, 31.0), p(12.9, 116.8, 31.0), p(13.6, 117.6, 38.3), p(13.9, 119.8, 41.2), p(14.4, 124.0, 45.0), p(14.85, 127.0, 45.0), p(26, 127.0, 45.0)],
  },
  {
    coat: 2,
    rider: BOW,
    pts: [p(4.7, 134, 49.5), p(6.0, 112, 46.0), p(6.55, 109.4, 44.6), p(8.0, 109.4, 44.6), p(8.95, 118.7, 42.2), p(9.2, 120.0, 40.5), p(9.4, 119.0, 38.6), p(9.9, 118.4, 33.8), p(10.3, 114.6, 30.7), p(10.5, 113.6, 30.6), p(12.9, 113.6, 30.6), p(13.7, 117, 38.0), p(14.1, 119.9, 41.4), p(14.6, 122.6, 46.4), p(15.05, 124.8, 46.6), p(26, 124.8, 46.6)],
  },
];
N.forEach((q, i) =>
  RIDERS.push({
    mv: way(q.pts, GALLOP, S),
    s: S,
    coat: q.coat,
    rider: q.rider,
    from: q.pts[0].t,
    to: 25,
    seed: 11 + i,
    pose: (T) => ({ rear: Math.max(cheer(CHINA_WON + 0.1, i)(T).rear, cheer(KOREA_WON + 0.05, i)(T).rear, span(T, 6.7 + i * 0.22, 7.4 + i * 0.22, 0.2, 0.25)), graze: span(T, 17 + i * 0.4, 18.6 + i * 0.3, 0.5) * (i % 2) }),
  }),
);

const shiftPhase = (m: Mover, d: number): Mover => ({ ...m, at: (T) => ({ ...m.at(T), phase: m.at(T).phase + d }) });

/* ---------- the horse that does not like water ---------- */
const HS = 1.1;
const SHORE1: LL = [133.7, 43.9];
const SHORE2: LL = [121.5, 36.0];
const LEAP = 21.62;
const ABOARD = 21.95;
const HERO: { mv: Mover; from: number; to: number }[] = [
  {
    from: 0,
    to: LEAP,
    mv: way(
      [
        p(0, 125.0, 43.3), p(1.2, 128.4, 43.5), p(2.5, 130.6, 43.9), p(LOOK + 0.06, ...SHORE1), p(LOOK + 0.72, ...SHORE1), p(LOOK + 0.98, SHORE1[0] - 0.55, SHORE1[1] + 0.04), p(4.95, SHORE1[0] - 0.55, SHORE1[1] + 0.04), p(5.8, 124, 42.6), p(6.5, 119.6, 41.6), p(8.0, 119.6, 41.6), p(8.5, 120.1, 41.0), p(8.8, 119.5, 39.4),
        p(9.35, 116.9, 38.8), p(12.95, 116.9, 38.8), p(13.3, 118.0, 37.0), p(14.0, 119.7, 35.9), p(W(6, "king"), 119.7, 35.9), p(W(6, "king") + 0.62, ...SHORE2), p(W(6, "island") + 0.26, ...SHORE2), p(W(6, "island") + 0.5, SHORE2[0] - 0.5, SHORE2[1]), p(21.36, SHORE2[0] - 0.5, SHORE2[1]), p(LEAP, 122.3, 35.9),
      ],
      GALLOP,
      HS,
      { flyIn: true, flyOut: true, dir0: 1, phase0: 0 },
    ),
  },
  {
    from: 26.8,
    to: 43.2,
    mv: way(
      [
        p(26.75, 134.3, 38.5), p(29.4, 133.2, 39.4), p(31.5, 133.7, 38.3), p(32.3, 134.4, 36.9), p(33.45, 132.3, 36.4), p(33.95, 129.4, 33.7), p(34.3, 126.2, 33.3), p(34.7, 123.8, 35.5), p(35.15, 122.9, 35.9), p(35.65, 121.6, 36.0), p(36.1, 120.3, 35.9), p(39.15, 120.3, 35.9), p(39.7, 117.4, 38.4),
        p(40.2, 113, 39.0), p(41.0, 104, 38.7), p(41.7, 96, 38.5),
      ],
      GALLOP,
      HS,
      { flyOut: true, dir0: -1 },
    ),
  },
  { from: 43.2, to: TOTAL + 1, mv: way([p(43.9, 103.5, 46.0), p(44.7, 116, 46.2), p(45.4, 121.6, 43.1), p(46, 122.6, 43.1), p(TOTAL - 0.9, 122.6, 43.1), p(TOTAL, 125.0, 43.3)], GALLOP, HS, { flyOut: true }) },
];
HERO[0].mv = shiftPhase(HERO[0].mv, HERO[2].mv.at(TOTAL).phase - HERO[0].mv.at(0).phase);
/** the shore where he comes out of the water */
const depthAt = (T: number) => (T < 26 || T > 36 ? 0 : 112 * (1 - smooth(35.1, 35.75, T)));
const heroPose = (T: number): Partial<HorsePose> => {
  const wet = W(6, "island");
  const back = L(12) - 0.7;
  return {
    brake: Math.max(span(T, LOOK - 0.1, LOOK + 0.24, 0.09, 0.16), span(T, wet - 0.42, wet - 0.18, 0.08, 0.12)),
    dip: Math.max(span(T, LOOK + 0.26, LOOK + 0.62, 0.14, 0.07), span(T, wet - 0.14, wet + 0.22, 0.14, 0.07)),
    graze: 0.55 * Math.max(span(T, LOOK + 0.22, LOOK + 0.6, 0.14, 0.07), span(T, wet - 0.16, wet + 0.2, 0.14, 0.07)),
    rear: Math.max(span(T, LOOK + 0.62, LOOK + 1.32, 0.17, 0.26), span(T, wet + 0.24, wet + 1.0, 0.17, 0.28), span(T, back - 0.55, back - 0.05, 0.16, 0.2), T > 43 ? span(T, L(14) + 2.3, L(14) + 3.0, 0.2, 0.25) : 0),
    fear: Math.max(span(T, LOOK + 0.5, 4.95, 0.1, 0.3), span(T, wet + 0.12, LEAP, 0.1, 0.1), span(T, 26, 35.3, 0.1, 0.3), span(T, back - 0.6, 43, 0.1, 0.1)),
    shake: span(T, 36.25, 37.1, 0.12, 0.2),
  };
};

/* ---------- the fleet ---------- */
/** at anchor in China's harbour; the first one becomes the flagship with the horse on board */
const HARBOUR: { ll: LL; k: number; out: LL }[] = [
  { ll: [124.3, 33.6], k: 0.92, out: [132.7, 37.6] },
  { ll: [122.1, 32.1], k: 0.76, out: [130.9, 36.3] },
  { ll: [126.5, 32.4], k: 0.7, out: [134.0, 39.6] },
  { ll: [124.2, 30.9], k: 0.84, out: [131.0, 38.9] },
];
type Ship = { mv: Mover; k: number; seed: number; from: number; hero?: boolean; harbour?: boolean };
const CREW: Mini[] = [{ flag: "mongolia", weapon: "spear" }, { flag: "mongolia", weapon: "bow" }];
const SHIPS: Ship[] = HARBOUR.map((q, i) => ({
  k: q.k,
  seed: i + 1,
  from: 3,
  hero: i === 0,
  harbour: true,
  mv: way([p(3, ...q.ll), p(ABOARD + 0.02 - (i ? 0.7 : 0), ...q.ll), p(ABOARD + 0.4 - (i ? 0.45 : 0), 126.6 + i * 0.3, 32.6 - 0.3 * i), p(ABOARD + 0.85 - (i ? 0.35 : 0), 129.9, 34.3), p(ABOARD + 1.35 - (i ? 0.2 : 0), ...q.out), p(26.4, q.out[0] + 0.55, q.out[1])], SAIL, q.k, { dir0: 1, steady: true }),
}));
for (let i = 0; i < 27; i++) {
  const row = Math.floor(i / 5);
  const col = i % 5;
  const at: LL = [128.8 + col * 1.75 + (row % 2) * 0.85 + (rnd(i, 5) - 0.5) * 0.5, 41.2 - row * 1.62 + (rnd(i, 6) - 0.5) * 0.4];
  const [lon, lat] = at;
  if ((lon > 134.2 && lat < 37.8) || (lat < 34.6 && lon > 131.4) || lat < 34.0 || (lon < 130.0 && lat > 34.8) || (lon < 131.2 && lat > 39.6) || HARBOUR.some((h) => Math.abs(lon - h.out[0]) < 1.2 && Math.abs(lat - h.out[1]) < 0.8)) continue;
  const d = 0.10 * row + 0.5 * rnd(i, 8);
  SHIPS.push({
    k: 0.66 + row * 0.055,
    seed: 10 + i,
    from: 20.9,
    mv: way([p(20.9, 121.6 + rnd(i, 9) * 6, 22.5 + rnd(i, 10) * 6), p(21.75 + d, 126.4 + rnd(i, 11) * 1.6, 31.2 + rnd(i, 12) * 1.2), p(22.15 + d, 129.7 + rnd(i, 13) * 0.6, 34.0 + rnd(i, 14) * 0.5), p(22.65 + d, ...at), p(26.4, at[0] + 0.5, at[1])], SAIL, 0.7, { dir0: 1, steady: true }),
  });
}
/** centre of the typhoon: up from the south, over the fleet, away to the north-east */
const EYEWAY = way([p(24.0, 135.5, 21.5), p(STORM + 0.15, 131.9, 35.7), p(26.9, 132.2, 36.6), p(28.6, 133.6, 41.2), p(31.0, 137.6, 46.4), p(33.4, 147, 55)], SAIL, 1);
const EYE: LL = [131.9, 35.6];
/** a ship in the storm: dragged round the eye, heeling over, then down */
const inStorm = (sh: Ship, T: number) => {
  const m = sh.mv.at(T);
  const q = Math.max(0, (T - STORM - 0.08) * 1.2 - 0.05 * (sh.seed % 5));
  if (q <= 0) return { ...m, heel: 0, sink: 0, q };
  const e = world(EYE);
  const [dx, dy] = [m.x - e[0], m.y - e[1]];
  const k = smooth(0, 1.5, q);
  const R = Math.hypot(dx, dy) * (1 + 0.02 * k);
  const a = Math.atan2(dy, dx) - 1.9 * Math.min(q, 1.25) ** 2 - 0.5 * Math.min(q, 1.25);
  const late = 0.62 * rnd(sh.seed, 3);
  const heel = (sh.seed % 2 ? 1 : -1) * 1.35 * smooth(0.25 + late * 0.5, 1.1 + late, q) + Math.sin(q * 9 + sh.seed) * 0.2 * k;
  return { ...m, x: e[0] + Math.cos(a) * R, y: e[1] + Math.sin(a) * R * (1 - 0.08 * k), heel, sink: smooth(0.62 + late, 1.55 + late, q), q };
};
/** what comes up again where they sank */
const WRECKS: { ll: LL; kind: number }[] = [
  { ll: [130.3, 38.4], kind: 0 }, { ll: [133.7, 37.7], kind: 1 }, { ll: [131.5, 35.9], kind: 2 }, { ll: [135.7, 39.5], kind: 0 }, { ll: [132.8, 40.5], kind: 1 }, { ll: [129.0, 36.4], kind: 2 }, { ll: [134.5, 35.9], kind: 2 }, { ll: [131.9, 39.4], kind: 0 },
];
const WAVES = Array.from({ length: 22 }, (_, i) => ({ t: STORM - 0.35 + i * 0.105 + rnd(i, 1) * 0.12, a: rnd(i, 2) * TAU, r: 2.0 + 4.4 * rnd(i, 3), k: 0.75 + 0.6 * rnd(i, 4) })).filter((w) => w.t < STORM + 1.3);

/* ---------- the beach ---------- */
const BEACH: LL = [130.23, 34.8];
const beach = (c: Ctx, tex: Tex, ln: Lens, T: number) => {
  const [x, y] = ln.ll(BEACH);
  c.save();
  c.translate(x, y);
  c.scale(ln.z, ln.z);
  const pts: P[] = [[-236, 214], [-206, 176], [-128, 160], [-40, 164], [60, 156], [170, 158], [268, 176], [350, 204], [356, 236], [282, 262], [160, 276], [20, 286], [-90, 284], [-186, 262]];
  const cx = 60;
  const cy = 218;
  const grow = (k: number, seed: number) => blob(pts.map(([a, b], i) => [cx + (a - cx) * (k + 0.018 * Math.sin(T * 2.1 + i * 1.7 + seed)), cy + (b - cy) * (k * 1.0 + 0.05 * Math.sin(T * 2.1 + i * 1.7 + seed))] as P));
  // the sea comes in and runs back; the big wave floods it once
  const tide = 0.5 + 0.5 * Math.sin(T * 1.9);
  const surge = span(T, 26.86, 28.0, 0.08, 0.9);
  const seaSide = new Path2D();
  seaSide.moveTo(-420, 176);
  seaSide.bezierCurveTo(-240, 150, -190, 206, -60, 214);
  seaSide.bezierCurveTo(60, 224, 200, 206, 420, 232);
  seaSide.lineTo(520, 420);
  seaSide.lineTo(-460, 420);
  seaSide.closePath();
  c.save();
  if (surge < 0.02) c.clip(seaSide);
  c.fillStyle = "rgba(120,196,226,0.35)";
  c.fill(grow(1.17, 1));
  c.restore();
  const sand = grow(1.03, 0.4);
  const g = c.createLinearGradient(0, 150, 0, 290);
  g.addColorStop(0, "#f3dfae");
  g.addColorStop(0.6, "#e2c385");
  g.addColorStop(1, "#b98f55");
  c.fillStyle = g;
  c.fill(sand);
  c.save();
  c.clip(sand);
  for (let i = 0; i < 90; i++) {
    c.fillStyle = i % 3 ? "rgba(120,84,40,0.35)" : "rgba(255,250,226,0.6)";
    c.beginPath();
    c.arc(-236 + 590 * rnd(i, 1), 156 + 132 * rnd(i, 2), 1.2 + 2 * rnd(i, 3), 0, TAU);
    c.fill();
  }
  if (surge < 0.02) c.clip(seaSide);
  // wet sand, then the film of water with a lace of foam on its edge
  const hole = (k: number, sd: number) => {
    const q = new Path2D();
    q.rect(-500, 0, 1100, 500);
    q.addPath(grow(Math.max(0.02, k), sd));
    return q;
  };
  c.fillStyle = "rgba(104,72,38,0.45)";
  c.fill(hole(lerp(0.88, 0.05, surge), 2), "evenodd");
  const edge = lerp(lerp(1.0, 0.82, tide), 0.02, surge);
  c.fillStyle = "rgba(96,176,212,0.55)";
  c.fill(hole(edge, 3), "evenodd");
  c.globalAlpha = 0.6;
  c.save();
  c.clip(hole(edge, 3), "evenodd");
  c.drawImage(tex.foam, -260 + 16 * Math.sin(T), 130, 660, 190);
  c.restore();
  c.globalAlpha = 1;
  c.strokeStyle = "rgba(245,252,255,0.92)";
  c.lineWidth = 6;
  c.lineJoin = "round";
  c.stroke(grow(edge, 3));
  c.restore();
  // starfish and shells
  for (const [sx, sy, col] of [[248, 236, "#f0886f"], [-150, 224, "#f7e2d2"], [300, 208, "#f7e2d2"]] as const) {
    const star = blob(Array.from({ length: 10 }, (_, i) => [sx + Math.cos((i / 10) * TAU) * (i % 2 ? 5 : 12), sy + Math.sin((i / 10) * TAU) * (i % 2 ? 4 : 9)] as P), 0.6);
    solid(c, [star], col, 2);
  }
  c.restore();
};

type Job = { y: number; draw: () => void };
const horseAt = (c: Ctx, ln: Lens, r: { mv: Mover; s: number }, T: number) => {
  const m = r.mv.at(T);
  const [x, y] = ln.of([m.x, m.y]);
  return { m, x, y, s: r.s * ln.z };
};
const seen = (x: number, y: number, pad: number) => x > -pad && x < 1080 + pad && y > -pad && y < 1920 + pad;

/** the horse stands nearer to us than the balls at Korea's coast */
const heroInFront = (T: number) => (T > 13.6 && T < LEAP) || (T > 34.2 && T < 39.35);
const hero = (c: Ctx, tex: Tex, T: number, ln: Lens): Job[] => {
  const jobs: Job[] = [];
  const add = (y: number, draw: () => void) => jobs.push({ y, draw });
  for (const h of HERO) {
    if (T < h.from || T >= h.to) continue;
    const r = { mv: h.mv, s: HS };
    const { m, x, y, s } = horseAt(c, ln, r, T);
    if (!seen(x, y, 560 * s)) continue;
    const pose = heroPose(T);
    const d = depthAt(T);
    if (d > 0) {
      const im = tex.tint("puff0", "#eaf7ff");
      add(y, () => {
        // wake, paddling splashes, rings
        for (let i = 0; i < 12; i++) {
          const u = (i + ((T * 3) % 1)) / 12;
          const q = horseAt(c, ln, r, T - u * 0.5);
          fx.puff(c, im, q.x - m.dir * (40 + 70 * u) * s, q.y + 4 * s, (16 + 30 * u) * s, 0.55 * (1 - u), i, 1.9);
        }
        drawHorse(c, x, y + Math.sin(T * 5) * 5 * s, s, m.dir, { phase: T * 1.6, run: 0.12, t: T, coat: 0, depth: d, ...pose });
        c.fillStyle = `rgba(238,249,255,0.9)`;
        c.fill(ribbon(Array.from({ length: 13 }, (_, i) => [x + (-118 + i * 19) * s * (d > 88 ? 1 : 0.8), y + (Math.sin(i * 0.8 + T * 5) * 4 + 3) * s] as P), 5 * s, 8 * s));
        for (let i = 0; i < 8; i++) {
          const v = (T * 2.4 + rnd(i, 3)) % 1;
          const sd = i % 2 ? 78 : -70;
          fx.puff(c, im, x + (sd + (rnd(i, 4) - 0.5) * 50) * s * m.dir, y - Math.sin(v * 3) * 36 * s, (8 + 15 * v) * s, 0.9 * (1 - v), i);
        }
      });
      continue;
    }
    add(y - 1, () =>
      fx.dust(c, tex, T, (e) => {
        const q = horseAt(c, ln, r, Math.max(e, h.from));
        const b = heroPose(e).brake ?? 0;
        return { x: q.x + (b > 0.2 ? 90 : -40) * q.m.dir * q.s, y: q.y, s: q.s * (1 + 0.3 * b), v: Math.max(q.m.run, b), dir: Math.sign(q.m.dir) };
      }, { seed: 77, color: "#dcc7a0" }),
    );
    add(y, () => {
      glowShadow(c, x, y, s, m.dir);
      drawHorse(c, x, y, s, m.dir, { phase: m.phase, run: m.run, t: T, coat: 0, seed: 5, ...pose });
      const sh = pose.shake ?? 0;
      if (sh > 0.05) {
        for (let i = 0; i < 40; i++) {
          const v = (T * 2.7 + rnd(i, 21)) % 1;
          const q = rnd(i, 22) * TAU;
          c.fillStyle = `rgba(214,240,255,${0.9 * (1 - v) * sh})`;
          c.beginPath();
          c.arc(x + Math.cos(q) * (60 + 170 * v) * s, y + (-120 + Math.sin(q) * (30 + 110 * v) + 120 * v * v) * s, (3 + 3 * rnd(i, 23)) * s, 0, TAU);
          c.fill();
        }
      }
    });
  }
  return jobs;
};

/* ---------- under the balls ---------- */
export const mongolUnder = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const z = ln.z;
  const bad = smooth(STORM - 0.5, STORM + 0.35, T) * (1 - 0.7 * smooth(31.4, 32.6, T)) * (1 - smooth(32.5, 33.6, T));
  // the sea is alive where the story looks at it
  const sea = (ll: LL, rx: number, ry: number, n: number, o: { rough?: number; dir?: number; seed?: number } = {}) => {
    const [x, y] = ln.ll(ll);
    if (seen(x, y, 700 * z)) fx.ripples(c, T, { x, y, rx: rx * z, ry: ry * z }, n, 0.9 * z, o);
  };
  if (bad > 0.01) {
    c.fillStyle = `rgba(5,9,28,${0.36 * bad})`;
    c.fillRect(0, 0, 1080, 1920);
  }
  sea([135.4, 40.4], 150, 190, 34, { rough: bad, dir: bad > 0.1 ? -1 : 1 });
  sea([131.6, 37.0], 95, 120, 26, { rough: bad, dir: bad > 0.1 ? -1 : 1, seed: 5 });
  sea([123.6, 34.2], 110, 190, 34, { seed: 9 });
  sea([128.6, 31.6], 150, 70, 14, { seed: 12, rough: bad });
  beach(c, tex, ln, T); // always there: nothing on the map may appear or vanish in view

  // the typhoon lies on the sea, under ships and balls
  if (T > 24.0 && T < 33.4) {
    const e = EYEWAY.at(T);
    const [x, y] = ln.of([e.x, e.y]);
    const R = lerp(400, 600, smooth(24.4, STORM + 0.2, T)) * z;
    if (seen(x, y, R * 1.3)) fx.cyclone(c, tex, x, y, R, T - 24, 0.97);
  }

  const jobs: Job[] = [];
  const add = (y: number, draw: () => void) => jobs.push({ y, draw });

  // ---- ships
  const blue = "#1f63b8";
  if (T > 3.4 && T < 28.6)
    for (const sh of SHIPS) {
      if (T < sh.from) continue;
      const q = inStorm(sh, T);
      if (q.sink >= 0.995) continue;
      const [x, y] = ln.of([q.x, q.y]);
      const s = sh.k * z;
      if (!seen(x, y, 260 * s)) continue;
      const flag = sh.harbour && T < CHINA_WON + 0.2 ? "#d8262c" : blue;
      add(y, () =>
        drawJunk(c, tex, x, y, s, q.q > 0 ? Math.sign(q.dir) : q.dir, {
          t: T,
          speed: Math.max(q.run, 0.25 * clamp01(T - 23)) * (1 - q.sink),
          rough: bad,
          heel: q.heel,
          sink: q.sink,
          seed: sh.seed,
          flag,
          crew: T < CHINA_WON + 0.2 ? undefined : CREW.slice(0, sh.seed % 3 === 0 ? 1 : 2),
          cargo: sh.hero && T >= ABOARD && T < OVERBOARD ? (k) => drawHorse(k, 2, -30, 0.62, 1, { phase: 0, run: 0, t: T, coat: 0, fear: Math.max(span(T, ABOARD, 23.0, 0.1, 0.4), smooth(STORM, STORM + 0.1, T)), rear: smooth(STORM + 0.15, STORM + 0.4, T) * 0.6 }) : undefined,
        }),
      );
    }
  // ---- seas as high as houses, rolling round the eye
  for (let i = 0; i < WAVES.length; i++) {
    const w = WAVES[i];
    const u = (T - w.t) / 0.95;
    if (u <= 0 || u >= 1) continue;
    const a = w.a + u * 0.85;
    const [x, y] = ln.ll([EYE[0] + Math.cos(a) * w.r, EYE[1] + 0.4 + Math.sin(a) * w.r * 0.8]);
    const up = Math.sin(Math.PI * Math.pow(u, 0.8));
    const s = w.k * z;
    add(y + 14 * z, () => fx.bigWave(c, tex, x, y + 14 * z, 150 * s, 150 * s * up, Math.sin(a) > 0 ? -1 : 1, T, i));
  }
  // ---- wreckage
  if (T > 27.0 && T < 40.3)
    WRECKS.forEach((w, i) => {
      const [x, y] = ln.ll(w.ll);
      const up = smooth(27.0 + i * 0.1, 27.7 + i * 0.1, T);
      if (seen(x, y, 150 * z) && up > 0)
        add(y, () => {
          c.save();
          c.beginPath();
          c.rect(x - 200 * z, y - 300 * z, 400 * z, 300 * z + 14 * z);
          c.clip();
          wreckage(c, tex, x, y + (1 - up) * 110 * z, 1.05 * z, T, w.kind, i + 1);
          c.restore();
        });
    });

  // ---- riders
  for (const r of RIDERS) {
    if (T < r.from || T > r.to) continue;
    const { m, x, y, s } = horseAt(c, ln, r, T);
    if (!seen(x, y, 520 * s)) continue;
    add(y - 1, () =>
      fx.dust(c, tex, T, (e) => {
        const q = horseAt(c, ln, r, Math.max(e, r.from));
        return { x: q.x - q.m.dir * 40 * q.s, y: q.y, s: q.s, v: e < r.from - 0.4 ? 0 : q.m.run, dir: Math.sign(q.m.dir) };
      }, { seed: r.seed, color: "#dcc7a0" }),
    );
    glowShadow(c, x, y, s, m.dir);
    add(y, () => {
      glowShadow(c, x, y, s, m.dir);
      drawHorse(c, x, y, s, m.dir, { phase: m.phase + r.seed * 0.23 * (r.from === 0 || r.to > TOTAL ? 0 : 1), run: m.run, t: T, coat: r.coat, rider: r.rider, brake: m.slow * m.run * 0.8, seed: r.seed, ...(r.pose?.(T) ?? {}) });
    });
  }
  if (!heroInFront(T)) hero(c, tex, T, ln).forEach((j) => jobs.push(j));
  // ---- he jumps on board; the storm throws him off again
  const flag = SHIPS[0];
  const deck = (t: number) => {
    const q = inStorm(flag, t);
    const [x, y] = ln.of([q.x, q.y]);
    return { x, y: y - 30 * flag.k * z, s: 0.62 * flag.k * z };
  };
  if (T >= LEAP && T < ABOARD) {
    const u = (T - LEAP) / (ABOARD - LEAP);
    const a = horseAt(c, ln, { mv: HERO[0].mv, s: HS }, LEAP);
    const b = deck(T);
    add(9e3, () => drawHorse(c, lerp(a.x, b.x, u), lerp(a.y, b.y, u) - Math.sin(Math.PI * u) * 150 * z, lerp(a.s, b.s, u), 1, { phase: 0.62 + 0.45 * u, run: 1, t: T, coat: 0, fear: 0.6 }));
  }
  if (T >= OVERBOARD && T < 26.8) {
    const u = (T - OVERBOARD) / (26.8 - OVERBOARD);
    const a = deck(OVERBOARD);
    const [bx, by] = ln.ll([134.3, 38.5]);
    add(9e3, () => {
      c.save();
      const s = lerp(a.s, HS * z, u);
      c.translate(lerp(a.x, bx, u), lerp(a.y, by + 40 * z, u) - Math.sin(Math.PI * u) * 260 * z - 90 * s);
      c.rotate(u * 5.6);
      drawHorse(c, 0, 90 * s, s, 1, { phase: T * 3, run: 1, t: T, coat: 0, fear: 1 });
      c.restore();
    });
  }
  // ---- pines on the shore, bent by the wind
  {
    const wind = -(0.06 + 0.66 * bad * (0.8 + 0.2 * Math.sin(T * 3.3)));
    for (const [lon, lat, k, i] of [[135.3, 32.35, 0.78, 1], [127.2, 32.5, 0.7, 2], [141.0, 38.4, 0.8, 4]] as const) {
      const [x, y] = ln.ll([lon, lat]);
      if (seen(x, y, 260 * z)) add(y, () => fx.pine(c, x, y, k * z, wind, T, i));
    }
  }
  jobs.sort((a, b) => a.y - b.y).forEach((j) => j.draw());

  // splashes where a hoof went in
  const hoof = (ll: LL, t: number, k: number) => {
    const [x, y] = ln.ll(ll);
    if (T > t && T < t + 1.3) fx.splash(c, tex, x + 146 * HS * z, y + 10 * z, k * z, T - t, 3);
  };
  hoof(SHORE1, LOOK + 0.40, 0.62);
  hoof(SHORE2, W(6, "island"), 0.62);
  const [fx0, fy0] = ln.ll([134.3, 38.5]);
  fx.splash(c, tex, fx0, fy0, 1.5 * z, T - 26.78, 5);
};
const OVERBOARD = STORM + 0.62;
const glowShadow = (c: Ctx, x: number, y: number, s: number, dir: number) => glow(c, x + 6 * dir * s, y + 1, 118 * s, 15 * s, "rgba(4,4,14,1)", 0.34);

/* ---------- over the balls ---------- */
const STRIKES = [STORM + 0.02, STORM + 0.78, 28.72, 30.72, 32.0];
export const mongolOver = (c: Ctx, tex: Tex, T: number, ln: Lens) => {
  const z = ln.z;
  if (heroInFront(T)) hero(c, tex, T, ln).sort((a, b) => a.y - b.y).forEach((j) => j.draw());
  if (T < 24.6 || T > 34.2) return;
  // the wave that throws him onto the beach
  const u = (T - 26.38) / 0.66;
  if (u > 0 && u < 1) {
    const [x, y] = ln.ll([lerp(124.6, 129.6, u), 32.25]);
    fx.bigWave(c, tex, x, y, 330 * z, 430 * z * Math.sin(Math.PI * Math.pow(u, 0.7)) , 1, T, 40);
  }
  const [bx, by] = ln.ll([130.4, 32.2]);
  fx.splash(c, tex, bx, by, 2.6 * z, T - 26.92, 9);
  const k = smooth(STORM - 0.35, STORM + 0.25, T) * (1 - 0.55 * smooth(31.3, 32.4, T)) * (1 - smooth(32.6, 34.0, T));
  const on = STRIKES.map((s) => s);
  const li = fx.flash(T, on);
  fx.stormSky(c, tex, T, smooth(24.7, STORM + 0.1, T) * (1 - smooth(32.2, 33.6, T)), li, 1);
  on.forEach((s, i) => {
    const a = fx.flash(T, [s]);
    if (a > 0) fx.bolt(c, 250 + 640 * rnd(i, 61), 90, 160 + 820 * rnd(i, 62), 620 + 260 * rnd(i, 63), a, i * 3 + 2);
  });
  fx.rain(c, T, k, -0.62);
  fx.gusts(c, tex, T, k * (0.75 + 0.25 * Math.sin(T * 2.1)), -1);
  if (li > 0) {
    c.fillStyle = `rgba(214,228,255,${0.26 * li})`;
    c.fillRect(0, 0, 1080, 1920);
  }
};
export { INK };
