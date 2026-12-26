import { INK, TAU, blob, capsule, clamp01, glow, ik, lerp, mixHex, ribbon, rnd, rot, smooth, solid } from "./base";
import type { Ctx, P } from "./base";
import { miniBall } from "./mini";
import type { Mini } from "./mini";

/* A steppe horse, drawn from bones: the feet follow a gallop (left hind, right hind, left fore, right fore, then all four in the air),
 * the joints follow the feet, the back rocks, the neck answers it, mane and tail trail behind.
 * Its own units: feet on y = 0, withers at 160, looking right. */
export type HorsePose = {
  /** strides done so far (1 = one full gallop stride) */
  phase: number;
  /** 0 = standing, 1 = full gallop */
  run: number;
  /** seconds, for breathing, tail and ears */
  t: number;
  /** 0..1 up on the hind legs */
  rear?: number;
  /** 0..1 front feet braced, sliding to a stop */
  brake?: number;
  /** 0..1 reaches one front foot forward and down */
  dip?: number;
  /** 0..1 ears back, eye wide */
  fear?: number;
  /** 0..1 head down to the ground / the water */
  graze?: number;
  /** how deep it stands in the water (units; 112 = swimming, only back, neck and head show). y is then the surface. */
  depth?: number;
  /** shaking off water */
  shake?: number;
  coat?: number;
  rider?: Mini;
  saddle?: boolean;
  seed?: number;
};
type Coat = { hi: string; mid: string; lo: string; leg: string; mane: string; maneHi: string; blaze?: boolean; sock?: string };
const COATS: Coat[] = [
  { hi: "#d08a4e", mid: "#9c5729", lo: "#532a12", leg: "#2c1a12", mane: "#1b120e", maneHi: "#4b3324", blaze: true },
  { hi: "#efd9a8", mid: "#caa062", lo: "#84602f", leg: "#4a3420", mane: "#2e2016", maneHi: "#6b5136" },
  { hi: "#8a6455", mid: "#553526", lo: "#2b1812", leg: "#1a100c", mane: "#100b09", maneHi: "#3a2a24", sock: "#e8ddd0" },
  { hi: "#f1f0ec", mid: "#bcbab8", lo: "#77777d", leg: "#4c4b52", mane: "#d9d7d2", maneHi: "#ffffff" },
  { hi: "#b56a3a", mid: "#83401d", lo: "#451d0c", leg: "#5d2c14", mane: "#7a3b1a", maneHi: "#b56a3a", sock: "#eadfce", blaze: true },
];

/** where a hoof is, in the stride: x along the ground, y above it (0 = on it), fold = how far the foot is tucked back */
const step = (ph: number, duty: number, front: number, back: number, lift: number, early: number) => {
  const p = ((ph % 1) + 1) % 1;
  if (p < duty) {
    const u = p / duty;
    return { x: lerp(front, -back, u), y: 0, fold: smooth(0.75, 1, u) * 0.35, down: true, u };
  }
  const u = (p - duty) / (1 - duty);
  const e = u * u * (3 - 2 * u);
  return { x: lerp(-back, front, e) - Math.sin(Math.PI * u) * 6, y: Math.pow(Math.sin(Math.PI * Math.pow(u, early)), 1.15) * lift, fold: Math.sin(Math.PI * Math.pow(u, early)) * (1 - 0.4 * u), down: false, u };
};
/** beats of the feet in a gallop stride: near hind, far hind, near fore, far fore */
const BEATS = [0.0, 0.13, 0.42, 0.55];

export const drawHorse = (c: Ctx, x: number, y: number, s: number, dir: number, o: HorsePose) => {
  const { phase, run, t, rear = 0, brake = 0, dip = 0, fear = 0, graze = 0, depth = 0, shake = 0, seed = 0 } = o;
  const K = COATS[(o.coat ?? 0) % COATS.length];
  const W = 4.2; // ink
  const f = phase * TAU;
  const swim = depth > 88;
  c.save();
  c.translate(x, y + depth * s);
  c.scale(s * dir, s);

  // ---- body: up and down, rocking, then rearing or braking about the hind feet
  const hop = swim ? 0 : -run * (9 + 9 * Math.sin(f - 0.9 * TAU));
  const breathe = Math.sin(t * 2.2 + seed) * 0.8 * (1 - run);
  const rock = run * 0.085 * Math.sin(f - 0.30 * TAU) + (swim ? Math.sin(t * 5 + seed) * 0.03 - 0.10 : 0);
  const pitch = rock - rear * 0.72 + brake * -0.16 + Math.sin(t * 38) * 0.03 * shake;
  const pivot: P = [-62, lerp(-52, -112, rear)];
  const sit = brake * 22 + rear * 6;
  const B = (p: P): P => {
    const q = rot(p, pitch, rear > 0.02 || brake > 0.02 ? pivot : [0, -118]);
    return [q[0] - brake * 8, q[1] + hop + sit * (p[0] < 0 ? 1 : 0.7)];
  };

  // ---- legs
  const hind = (k: 0 | 1) => {
    const g = step(phase - BEATS[k], 0.27, 66, 78, 34, 0.8);
    const stand: P = [k ? -56 : -82, 0];
    let foot: P = [lerp(stand[0], -66 + g.x, run), lerp(0, -g.y, run)];
    foot = [lerp(foot[0], -30 + (k ? 16 : 0), brake), lerp(foot[1], 0, brake)];
    foot = [lerp(foot[0], -58 + (k ? 26 : 0), rear), lerp(foot[1], 0, rear)];
    const hip = B([k ? -58 : -68, -116]);
    const fold = g.fold * run * (1 - brake) * (1 - rear);
    // pastern: hoof up to the fetlock
    const fet: P = [foot[0] - 5 - fold * 13, foot[1] - 19 + fold * 4];
    const { j, e } = ik(hip, fet, 60, 47, 1);
    return { hip, hock: j, fet: e, foot: [e[0] + 5 + fold * 13, e[1] + 19 - fold * 4] as P, fold };
  };
  const fore = (k: 0 | 1) => {
    const g = step(phase - BEATS[2 + k], 0.25, 74, 62, 46, 0.72);
    const stand: P = [k ? 74 : 56, 0];
    let foot: P = [lerp(stand[0], 62 + g.x, run), lerp(0, -g.y, run)];
    foot = [lerp(foot[0], 104 + (k ? 14 : 0), brake), lerp(foot[1], 0, brake)];
    if (k === 0) foot = [lerp(foot[0], 118, dip), lerp(foot[1], 10, dip)];
    const paw = Math.sin(t * 11 + k * 2.4);
    if (rear > 0.01) {
      const q = B([84 + (k ? 34 : 14) + paw * 14, -72 - (k ? 24 : 4) + paw * 16]);
      foot = [lerp(foot[0], q[0], rear), lerp(foot[1], q[1], rear)];
    }
    const el = B([k ? 66 : 56, -92]);
    const fold = Math.max(g.fold * run * (1 - brake) * (1 - rear), rear * (0.75 + 0.2 * paw));
    const fet: P = [foot[0] - 5 - fold * 15, foot[1] - 18 + fold * 3];
    const { j, e } = ik(el, fet, 45, 34, -1);
    return { el, knee: j, fet: e, foot: [e[0] + 5 + fold * 15 * -0.4, e[1] + 18 - fold * 4] as P, fold };
  };
  const hoof = (fet: P, foot: P, fold: number): Path2D => {
    const q = Math.atan2(foot[1] - fet[1], foot[0] - fet[0]) - Math.PI / 2 + 0.28 + fold * 0.55;
    const at = (p: P) => {
      const r = rot(p, q);
      return [foot[0] + r[0], foot[1] + r[1]] as P;
    };
    const pts = [at([-6.5, -9]), at([5.5, -10]), at([11, 1]), at([-9, 1])];
    const p = new Path2D();
    p.moveTo(...pts[0]);
    pts.slice(1).forEach((q2) => p.lineTo(...q2));
    p.closePath();
    return p;
  };
  const H = [hind(0), hind(1)];
  const F = [fore(0), fore(1)];
  const hindParts = (l: (typeof H)[0]) => [capsule(l.hip, l.hock, 21, 9), capsule(l.hock, l.fet, 8, 6), capsule(l.fet, [l.foot[0] - 1, l.foot[1] - 7], 6.4, 6)];
  const foreParts = (l: (typeof F)[0]) => [capsule(l.el, l.knee, 14, 8), capsule(l.knee, l.fet, 7.4, 5.4), capsule(l.fet, [l.foot[0] - 1, l.foot[1] - 7], 6, 5.6)];

  // ---- neck and head
  const lag = Math.sin(f - 0.42 * TAU) * run;
  const up = lerp(lerp(0.86, 0.50, run) + lag * 0.07 + Math.sin(t * 1.3 + seed) * 0.03, -0.42, graze) + rear * 0.30 + fear * 0.2 + brake * 0.3 + dip * -0.25 + (swim ? 0.10 : 0);
  const NB = B([60, -138]);
  const NL = 92;
  const poll: P = [NB[0] + Math.cos(up - pitch) * NL, NB[1] - Math.sin(up - pitch) * NL];
  const down = lerp(lerp(0.88, 0.50, run), 1.15, graze) + lag * 0.05 - fear * 0.28 - (swim ? 0.5 : 0) + brake * 0.35 + Math.sin(t * 30) * 0.12 * shake - rear * 0.15;
  const hd = (p: P): P => {
    const q = rot(p, down);
    return [poll[0] + q[0], poll[1] + q[1]];
  };
  const wither = B([42, -160]);
  const chest = B([90, -112]);
  const crest: P = [lerp(wither[0], poll[0], 0.55) - Math.sin(up) * 9, lerp(wither[1], poll[1], 0.55) - 11];
  const throat = hd([14, 27]);
  const neck = blob([B([20, -152]), wither, crest, hd([-6, -9]), hd([10, 4]), throat, [lerp(throat[0], chest[0], 0.5) - 5, lerp(throat[1], chest[1], 0.5) - 3], chest, B([66, -92])], 1);
  const head = blob([hd([-7, -8]), hd([12, -13]), hd([36, -9]), hd([62, -6]), hd([73, 2]), hd([72, 14]), hd([60, 17]), hd([42, 15]), hd([26, 26]), hd([10, 25]), hd([-4, 14])], 0.95);
  const ears = (b: number): Path2D => {
    const p = new Path2D();
    const q = -fear * 0.95 - run * 0.4 + Math.sin(t * 2.7 + b * 2 + seed) * 0.10;
    const a: P[] = ([[-5, -8], [-3 + b, -31], [7, -12]] as P[]).map((v) => hd(rot(v, q, [0, -10])));
    p.moveTo(...a[0]);
    p.quadraticCurveTo(...hd(rot([-9 + b, -22], q, [0, -10])), ...a[1]);
    p.quadraticCurveTo(...hd(rot([7 + b, -22], q, [0, -10])), ...a[2]);
    p.closePath();
    return p;
  };
  const belly = run * 3 + breathe;
  const trunk = blob([B([-104, -132]), B([-92, -156]), B([-62, -166]), B([-22, -158]), B([14, -157]), B([44, -163]), B([72, -150]), B([92, -126]), B([88, -100]), B([62, -82 + breathe]), B([20, -76 + breathe]), B([-22, -82 + belly]), B([-52, -92]), B([-86, -98]), B([-103, -114])], 1);

  // ---- colors: light on the back, dark belly and legs
  const g = c.createLinearGradient(0, -190, 0, 0);
  g.addColorStop(0, K.hi);
  g.addColorStop(0.36, K.mid);
  g.addColorStop(0.60, K.lo);
  g.addColorStop(0.74, K.leg);
  g.addColorStop(1, K.leg);

  if (depth > 0) {
    const top = new Path2D();
    top.moveTo(-420, -700);
    for (let i = -20; i <= 20; i++) top.lineTo(i * 21, -depth + Math.sin(i * 0.8 + t * 5) * 3);
    top.lineTo(420, -700);
    top.closePath();
    c.clip(top);
  }
  // ---- far legs
  if (!swim) {
    const far = [...hindParts(H[1]), ...foreParts(F[1])];
    solid(c, far, mixHex(K.lo, "#120a08", 0.45), W);
    solid(c, [hoof(H[1].fet, H[1].foot, H[1].fold), hoof(F[1].fet, F[1].foot, F[1].fold)], "#1a1412", W * 0.8);
  }
  // ---- tail: long locks that trail behind and wave
  const dock = B([-101, -146]);
  const locks: Path2D[] = [];
  for (let i = 0; i < 6; i++) {
    const L = 74 + 22 * rnd(i, 4 + seed);
    const q0 = lerp(1.38 + Math.sin(t * 1.9 + seed) * 0.16, 0.22 - 0.1 * i * 0.6, Math.max(run, brake * 0.4)) + (i - 2.5) * 0.07 - rear * 0.4;
    const pts: P[] = Array.from({ length: 7 }, (_, k) => {
      const u = k / 6;
      const w = Math.sin(f * 1 - u * 4.2 + i * 0.5) * 13 * u * run + Math.sin(t * 2.4 - u * 2.5 + i + seed) * 7 * u * (1 - run);
      const q = q0 + u * lerp(0.15, 0.35, run) - (1 - u) * 0.5 * (1 - run * 0.5);
      return [dock[0] - Math.cos(q) * L * u + Math.sin(q) * w, dock[1] + Math.sin(q) * L * u + Math.cos(q) * w - Math.sin(u * 2.4) * 7];
    });
    locks.push(ribbon(pts, 15, 2.5, 1.2));
  }
  solid(c, locks, K.mane, W * 0.9);
  c.save();
  c.globalAlpha = 0.6;
  c.strokeStyle = K.maneHi;
  c.lineWidth = 1.6;
  locks.forEach((l, i) => (i % 2 ? c.stroke(l) : null));
  c.restore();

  // ---- the horse itself, one silhouette
  solid(c, [ears(6)], K.lo, W);
  const near = swim ? [] : [...hindParts(H[0]), ...foreParts(F[0])];
  solid(c, [...near, trunk, neck, head], g, W);
  if (!swim) {
    solid(c, [hoof(H[0].fet, H[0].foot, H[0].fold), hoof(F[0].fet, F[0].foot, F[0].fold)], "#2b2220", W * 0.8);
    c.fillStyle = "rgba(255,255,255,0.14)";
    if (K.sock) solid(c, [capsule([lerp(H[0].hock[0], H[0].fet[0], 0.6), lerp(H[0].hock[1], H[0].fet[1], 0.6)], [H[0].foot[0] - 1, H[0].foot[1] - 8], 6.6, 6), capsule([lerp(F[0].knee[0], F[0].fet[0], 0.7), lerp(F[0].knee[1], F[0].fet[1], 0.7)], [F[0].foot[0] - 1, F[0].foot[1] - 8], 6, 5.6)], K.sock, 0);
  }
  // muscles: soft light and shadow inside the silhouette
  const all = new Path2D();
  [trunk, neck, head, ...near].forEach((p) => all.addPath(p));
  c.save();
  c.clip(all);
  const [sh, ha, rb] = [B([58, -128]), B([-72, -134]), B([-6, -146])];
  glow(c, ha[0], ha[1], 36, 30, "rgba(255,236,205,1)", 0.34);
  glow(c, sh[0] + 4, sh[1], 27, 32, "rgba(255,236,205,1)", 0.28);
  glow(c, rb[0], rb[1], 58, 13, "rgba(255,240,215,1)", 0.34);
  const nk: P = [lerp(wither[0], poll[0], 0.6) + 8, lerp(wither[1], poll[1], 0.6) + 12];
  glow(c, nk[0], nk[1], 30, 20, "rgba(255,236,205,1)", 0.26);
  const fl = B([-40, -108]);
  glow(c, fl[0], fl[1], 24, 30, "rgba(20,8,4,1)", 0.34);
  const eb = B([36, -108]);
  glow(c, eb[0], eb[1], 15, 32, "rgba(20,8,4,1)", 0.30);
  const be = B([-4, -80]);
  glow(c, be[0], be[1], 74, 15, "rgba(16,6,4,1)", 0.42);
  c.strokeStyle = "rgba(24,10,6,0.42)";
  c.lineWidth = 2.6;
  c.lineCap = "round";
  const line = (a: P, b: P, d: P) => {
    c.beginPath();
    c.moveTo(...a);
    c.quadraticCurveTo(...b, ...d);
    c.stroke();
  };
  line(B([44, -146]), B([30, -118]), B([46, -90]));
  line(B([-44, -146]), B([-34, -120]), B([-50, -96]));
  line(hd([22, 20]), hd([30, 8]), hd([22, -4]));
  line([throat[0] - 8, throat[1] + 6], [lerp(throat[0], chest[0], 0.5) - 16, lerp(throat[1], chest[1], 0.5)], [chest[0] - 14, chest[1] - 2]);
  if (K.blaze) {
    c.fillStyle = "#f4ece0";
    c.fill(blob([hd([16, -14]), hd([40, -12]), hd([66, -8]), hd([64, -2]), hd([40, -5]), hd([20, -7])], 0.9));
  }
  // dark, soft muzzle
  const mz = hd([68, 8]);
  glow(c, mz[0], mz[1], 22, 22, "rgba(24,14,12,1)", 0.62);
  c.restore();
  // face
  solid(c, [ears(0)], K.mid, W * 0.9);
  const eye = hd([24, -1]);
  const big = 1 + fear * 0.45;
  c.save();
  c.translate(...eye);
  c.rotate(down);
  if (fear > 0.05) {
    c.fillStyle = "#fbf6ee";
    c.strokeStyle = INK;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(0, 0, 7.6 * big, 6.4 * big, 0, 0, TAU);
    c.fill();
    c.stroke();
  }
  c.fillStyle = "#140b08";
  c.beginPath();
  c.ellipse(fear * 1.5, 0, lerp(6, 4.6, fear), lerp(4.8, 4.8, fear), 0, 0, TAU);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(1.6 + fear, -1.6, 1.5, 0, TAU);
  c.fill();
  c.strokeStyle = "rgba(16,8,6,0.8)";
  c.lineWidth = 2;
  c.beginPath();
  c.arc(0, 1, 8 * big, Math.PI * 1.15, Math.PI * 1.85);
  c.stroke();
  c.restore();
  const no = hd([66, 4]);
  c.fillStyle = "#0b0605";
  c.beginPath();
  c.ellipse(no[0], no[1], 3 + 1.6 * Math.max(run, fear), 2.6 + 1.4 * Math.max(run, fear), down + 0.6, 0, TAU);
  c.fill();
  c.strokeStyle = "#120807";
  c.lineWidth = 2.2;
  c.beginPath();
  c.moveTo(...hd([71, 11]));
  c.quadraticCurveTo(...hd([62, 13]), ...hd([53, 11 + fear * 4 * Math.abs(Math.sin(t * 9))]));
  c.stroke();
  // bridle
  c.strokeStyle = "#6a1c14";
  c.lineWidth = 3.2;
  c.beginPath();
  c.moveTo(...hd([48, -9]));
  c.quadraticCurveTo(...hd([51, 3]), ...hd([47, 15]));
  c.moveTo(...hd([2, -11]));
  c.quadraticCurveTo(...hd([12, 6]), ...hd([8, 23]));
  c.moveTo(...hd([8, 4]));
  c.lineTo(...hd([49, 4]));
  c.stroke();

  // ---- mane: locks from the crest, blown back
  const mane: Path2D[] = [];
  const wind = clamp01(run + rear * 0.4 + shake);
  for (let i = 0; i < 11; i++) {
    const u = i / 10;
    const a: P = u < 0.5 ? [lerp(wither[0] - 4, crest[0], u * 2), lerp(wither[1] + 2, crest[1] + 3, u * 2)] : [lerp(crest[0], hd([-4, -8])[0], u * 2 - 1), lerp(crest[1] + 3, hd([-4, -8])[1], u * 2 - 1)];
    const L = 34 + 16 * rnd(i, 7 + seed);
    const q0 = lerp(1.45, 0.10 + 0.2 * rnd(i, 8), wind);
    const pts: P[] = Array.from({ length: 6 }, (_, k) => {
      const v = k / 5;
      const w = (Math.sin(f - v * 3.4 + u * 2.6) * 7 * run + Math.sin(t * 2.1 + u * 3 - v * 2) * 2.5 * (1 - run) + Math.sin(t * 40 + i) * 8 * shake) * v;
      const q = q0 + (1 - wind) * v * 0.2;
      return [a[0] - Math.cos(q) * L * v, a[1] + Math.sin(q) * L * v + w - Math.sin(v * 2.6) * 6 * wind];
    });
    mane.push(ribbon(pts, 13, 2, 1.1));
  }
  // forelock
  const fl0 = hd([4, -13]);
  mane.push(ribbon([fl0, [fl0[0] + lerp(8, -10, wind), fl0[1] - 5], [fl0[0] + lerp(14, -26, wind), fl0[1] + lerp(6, -4, wind) + Math.sin(f) * 4 * run]], 9, 2));
  solid(c, mane, K.mane, W * 0.75);
  c.save();
  c.globalAlpha = 0.7;
  c.strokeStyle = K.maneHi;
  c.lineWidth = 1.5;
  mane.forEach((m, i) => (i % 3 === 1 ? c.stroke(m) : null));
  c.restore();

  // ---- saddle and rider
  if (o.saddle !== false) {
    const flap = Math.sin(f - 1) * 3 * run;
    const cloth = blob([B([-34, -161]), B([-4, -160]), B([28, -160]), B([33, -128]), B([30 - flap, -100]), B([0 - flap, -95]), B([-34 - flap * 2, -101]), B([-38, -130])], 0.8);
    solid(c, [cloth], "#1f5fae", 3.4);
    c.save();
    c.clip(cloth);
    c.strokeStyle = "#f0c04a";
    c.lineWidth = 7;
    c.stroke(cloth);
    c.strokeStyle = "rgba(255,255,255,0.28)";
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(...B([-30 + i * 17, -150]));
      c.lineTo(...B([-22 + i * 17, -134]));
      c.lineTo(...B([-30 + i * 17, -118]));
      c.stroke();
    }
    c.restore();
    solid(c, [blob([B([-28, -160]), B([-30, -176]), B([-18, -171]), B([2, -166]), B([18, -173]), B([24, -182]), B([26, -163]), B([0, -156])], 0.9)], "#7a3418", 3.2);
    c.strokeStyle = INK;
    c.lineWidth = 5.5;
    c.beginPath();
    c.moveTo(...B([2, -158]));
    c.lineTo(...B([4 - flap, -112]));
    c.stroke();
    c.strokeStyle = "#a9763a";
    c.lineWidth = 3;
    c.stroke();
  }
  if (o.rider && !swim) {
    const sway = Math.sin(f - 0.5) * run;
    const [rx, ry] = B([-2, -205 - run * (4 + 7 * Math.sin(f - 0.55 * TAU))]);
    miniBall(c, rx, ry, 38, { ...o.rider, lean: (o.rider.lean ?? 0) + run * 0.16 + sway * 0.07 - rear * 0.2 + pitch * 0.5, t });
    // reins
    c.strokeStyle = "#5a1a12";
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(rx + 32, ry + 14);
    const bit = hd([50, 10]);
    c.quadraticCurveTo((rx + bit[0]) / 2 + 10, Math.max(ry + 30, bit[1]) + 6, bit[0], bit[1]);
    c.stroke();
  }
  c.restore();
  return { hop };
};
/** phases at which a hoof lands, for dust */
export const HORSE_BEATS = BEATS;
