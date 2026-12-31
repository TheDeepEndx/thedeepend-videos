/* The sword fights (owner, Dec 24 2026: "a lot better, zooming in more to the battles, very good editing,
 * exactly like the video I sent you"). What the reference does, and what this file reproduces:
 *  - on every hit one fighter dives from above while the other swings up from below; they swap every hit;
 *  - both lean into the hit, freeze for a moment, get knocked back, wind up and come again;
 *  - blades leave wide coloured trails (teal = attacker, orange = defender);
 *  - each clash is a big golden flash with long thin light streaks that lights up the land around it;
 *  - the camera sits close, punches in on every hit, goes face-to-face once, and pulls out as the country falls;
 *  - the loser is launched off the map.
 * Everything is a pure function of time, and both blades are solved to cross exactly at the hit point. */
import React from "react";
import type { Eyes, Flag, Hat } from "./Countryball";

export type Blade = { phi: number; hf: number; hy: number; len?: number; ghosts?: number[] };
/** A ball on the stage. x, y, r are pixels of its scene's own view; face = the way it looks (+1 right). */
export type Actor = {
  key: string;
  flag: Flag;
  hat?: Hat;
  hatDrop?: number;
  eyes?: Eyes;
  look?: number;
  speaker?: string;
  x: number;
  y: number;
  r: number;
  face?: 1 | -1;
  lean?: number;
  sx?: number;
  sy?: number;
  blade?: Blade;
  noShadow?: boolean;
  /** comes in from outside the picture by itself: never grows or walks in when the camera flies to its scene */
  solid?: boolean;
};

export const R_FIGHT = 208;
const CX = 540;
const CY = 1080;
const LEN = 1.68;

export type BattleSpec = {
  id: string;
  /** +1: the attacker stands on the right */
  side: 1 | -1;
  attacker: { flag: Flag; hat: Hat };
  defender: { flag: Flag; hat: Hat };
  /** seconds from the start of the fight; each one is on a clang */
  hits: number[];
  dur: number;
  /** false = the closing fight: nobody wins, the blades stay locked */
  win: boolean;
  /** the loser is thrown on its back instead of off the map */
  fall?: "launch" | "down";
  /** who stands on the deck of a ship: that one ducks only a little (else the ball and the blade stick out under the hull) */
  deck?: { attacker?: boolean; defender?: boolean };
};

type Kind = "up" | "down";
type Pose = { gx: number; y: number; lean: number; phi: number; hf: number; hy: number };
type Key = Pose & { t: number; ease: "in" | "out" | "io" | "hold" | "back" };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (u: number) => {
  const k = clamp01(u);
  return k * k * (3 - 2 * k);
};
const EASE: Record<Key["ease"], (u: number) => number> = {
  in: (u) => Math.pow(u, 1.9),
  out: (u) => 1 - Math.pow(1 - u, 3),
  io: (u) => (u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2),
  hold: (u) => u,
  back: (u) => 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2),
};

/** Who swings and how, hit by hit: up, down, then they trade; the attacker always lands the last, biggest one. */
function plan(spec: BattleSpec, n: number): { attackerStrikes: boolean; kind: Kind; big: boolean } {
  const last = n === spec.hits.length - 1;
  if (last && spec.win) return { attackerStrikes: true, kind: "down", big: true };
  const seq: { attackerStrikes: boolean; kind: Kind }[] = [
    { attackerStrikes: true, kind: "up" },
    { attackerStrikes: true, kind: "down" },
    { attackerStrikes: false, kind: "up" },
    { attackerStrikes: false, kind: "down" },
  ];
  // counted back from the end, so the hit before the winning one is always an uppercut
  const m = (((n - spec.hits.length + 2) % 4) + 4) % 4;
  return { ...seq[m], big: last };
}
/** The point where the blades cross on hit n. */
export function hitPoint(spec: BattleSpec, n: number): [number, number] {
  const p = plan(spec, n);
  const striker = (p.attackerStrikes ? spec.side : -spec.side) as 1 | -1;
  return p.kind === "up" ? [CX - striker * 42, CY - 98] : [CX - striker * 6, CY + 150];
}

const contactPose = (kind: Kind, striker: boolean, big: boolean): Omit<Pose, "phi"> =>
  kind === "up"
    ? striker
      ? { gx: 222, y: 82, lean: 14, hf: 0.72, hy: 0.42 }
      : { gx: 228, y: -86, lean: 10, hf: 0.7, hy: -0.36 }
    : striker
      ? { gx: 222, y: big ? -122 : -94, lean: big ? 19 : 13, hf: 0.82, hy: -0.3 }
      : { gx: 232, y: big ? 118 : 96, lean: 16, hf: 0.8, hy: -0.12 };
const windPose = (kind: Kind, striker: boolean, big: boolean): Pose =>
  kind === "up"
    ? striker
      ? { gx: 256, y: 138, lean: -8, phi: 158, hf: 0.6, hy: 0.62 }
      : { gx: 258, y: -58, lean: -7, phi: 66, hf: 0.8, hy: -0.2 }
    : striker
      ? { gx: big ? 278 : 256, y: big ? -205 : -160, lean: big ? -22 : -14, phi: big ? -48 : -20, hf: 0.55, hy: -0.66 }
      : { gx: 258, y: 52, lean: -7, phi: 68, hf: 0.8, hy: 0 };
const recoilPose = (kind: Kind, striker: boolean, phi: number): Pose =>
  kind === "up"
    ? striker
      ? { gx: 268, y: 66, lean: -7, phi: phi + 46, hf: 0.78, hy: 0.4 }
      : { gx: 280, y: -70, lean: -15, phi: phi - 52, hf: 0.78, hy: -0.28 }
    : striker
      ? { gx: 268, y: -74, lean: -7, phi: phi - 50, hf: 0.8, hy: -0.26 }
      : { gx: 282, y: 84, lean: -16, phi: phi - 48, hf: 0.8, hy: -0.05 };
const READY: Pose = { gx: 252, y: 0, lean: 2, phi: 40, hf: 0.84, hy: 0.16 };

const DUCK = 0.3;
const onDeck = <T extends Omit<Pose, "phi">>(p: T): T => (p.y > 0 ? { ...p, y: p.y * DUCK } : p);

/** The blade angle (0 = up, 90 = towards the enemy, 180 = down) that takes the hand through the hit point. */
function solvePhi(sd: 1 | -1, pose: Omit<Pose, "phi">, P: [number, number]) {
  const hx = CX + sd * pose.gx - sd * pose.hf * R_FIGHT;
  const hy = CY + pose.y + pose.hy * R_FIGHT;
  let phi = (Math.atan2(-sd * (P[0] - hx), -(P[1] - hy)) * 180) / Math.PI;
  if (phi < -60) phi += 360;
  return phi;
}

const cache = new WeakMap<BattleSpec, { a: Key[]; d: Key[] }>();
function tracks(spec: BattleSpec) {
  const hit = cache.get(spec);
  if (hit) return hit;
  const build = (isA: boolean): Key[] => {
    const sd = (isA ? spec.side : -spec.side) as 1 | -1;
    const deck = isA ? spec.deck?.attacker : spec.deck?.defender;
    const sit = <T extends Omit<Pose, "phi">>(p: T): T => (deck ? onDeck(p) : p);
    const wind = (kind: Kind, striker: boolean, big: boolean): Pose => {
      const p = sit(windPose(kind, striker, big));
      return deck && striker && kind === "up" ? { ...p, phi: 122, hf: 0.78, hy: 0.24 } : p;
    };
    const keys: Key[] = [{ ...READY, gx: 300, t: -1, ease: "io" }];
    spec.hits.forEach((c, n) => {
      const p = plan(spec, n);
      const striker = p.attackerStrikes === isA;
      const P = hitPoint(spec, n);
      const prev = n ? spec.hits[n - 1] : c - 0.6;
      const next = n < spec.hits.length - 1 ? spec.hits[n + 1] : c + 0.6;
      const gapB = c - prev;
      const gapA = next - c;
      const w = Math.min(0.15, 0.5 * gapB);
      const cp = sit(contactPose(p.kind, striker, p.big && spec.win));
      const phi = solvePhi(sd, cp, P);
      // hits that come quickly after each other flow straight into one another: no time to wind up
      if (gapB > 0.34) keys.push({ ...wind(p.kind, striker, p.big && spec.win), t: c - w, ease: "io" });
      keys.push({ ...cp, phi, t: c, ease: gapB > 0.34 ? "in" : "io" });
      const last = n === spec.hits.length - 1;
      const hold = Math.min(0.055, 0.14 * gapA);
      if (!last) {
        keys.push({ ...cp, phi: phi + (striker ? 2 : -2), t: c + hold, ease: "hold" });
        const rp = sit(recoilPose(p.kind, striker, phi));
        if (gapA > 0.34) keys.push({ ...rp, t: c + Math.min(0.17, 0.36 * gapA), ease: "out" });
        if (gapA > 0.6) keys.push({ ...READY, y: rp.y * 0.35, lean: 0, phi: lerp(rp.phi, READY.phi, 0.6), t: c + gapA * 0.58, ease: "io" });
      } else if (!spec.win) {
        keys.push({ ...cp, gx: cp.gx - 6, lean: cp.lean + 4, phi, t: c + 0.6, ease: "out" });
      } else if (isA) {
        keys.push({ ...cp, phi: phi + 6, t: c + 0.07, ease: "hold" });
        keys.push({ gx: 120, y: -30, lean: 24, phi: 232, hf: 0.7, hy: 0.3, t: c + 0.2, ease: "out" });
        keys.push({ gx: 175, y: -40, lean: -5, phi: 14, hf: 0.86, hy: -0.2, t: c + 0.52, ease: "back" });
      }
    });
    return keys;
  };
  const v = { a: build(true), d: build(false) };
  cache.set(spec, v);
  return v;
}

function poseAt(keys: Key[], t: number): Pose {
  if (t <= keys[0].t) return keys[0];
  for (let i = 1; i < keys.length; i++)
    if (t < keys[i].t) {
      const a = keys[i - 1];
      const b = keys[i];
      const u = EASE[b.ease](clamp01((t - a.t) / Math.max(1e-4, b.t - a.t)));
      return { gx: lerp(a.gx, b.gx, u), y: lerp(a.y, b.y, u), lean: lerp(a.lean, b.lean, u), phi: lerp(a.phi, b.phi, u), hf: lerp(a.hf, b.hf, u), hy: lerp(a.hy, b.hy, u) };
    }
  return keys[keys.length - 1];
}

/** Squash and stretch: flat on the hit, springing back. */
const squash = (spec: BattleSpec, t: number) => {
  let k = 0;
  for (const c of spec.hits) if (t >= c && t < c + 0.4) k += Math.exp(-(t - c) / 0.075) * Math.cos((t - c) * 34);
  return { sx: 1 + 0.1 * k, sy: 1 - 0.1 * k };
};

export function battleActors(spec: BattleSpec, t: number): Actor[] {
  const { a, d } = tracks(spec);
  const final = spec.hits[spec.hits.length - 1];
  const sq = squash(spec, t);
  const breathe = Math.sin(t * 9) * 5;
  const fighter = (isA: boolean): Actor => {
    const keys = isA ? a : d;
    const sd = (isA ? spec.side : -spec.side) as 1 | -1;
    const p = poseAt(keys, t);
    const who = isA ? spec.attacker : spec.defender;
    const last2 = spec.hits.length > 1 ? spec.hits[spec.hits.length - 2] : final;
    const scared = !isA && spec.win && t > last2 + 0.08;
    const strain = !spec.win && t > final ? Math.sin(t * 52 + (isA ? 0 : 1.7)) * 2.2 : 0;
    // a fast blade leaves ghosts of itself
    const dt = 1 / 90;
    const speed = Math.abs(poseAt(keys, t).phi - poseAt(keys, t - dt).phi) / dt;
    const ghosts = speed > 500 ? [1, 2, 3].map((k) => poseAt(keys, t - k * dt).phi) : undefined;
    return {
      key: who.flag,
      flag: who.flag,
      hat: who.hat,
      eyes: isA && spec.win && t > final + 0.12 ? "smug" : scared ? "shock" : "angry",
      look: -sd * 0.75,
      x: CX + sd * p.gx + strain,
      y: CY + p.y + (t > final && !spec.win ? 0 : breathe * 0.6),
      r: R_FIGHT,
      face: -sd as 1 | -1,
      lean: -sd * p.lean,
      sx: sq.sx,
      sy: sq.sy,
      blade: { phi: p.phi, hf: p.hf, hy: p.hy, len: LEN, ghosts },
    };
  };
  const A = fighter(true);
  const D = fighter(false);
  if (!spec.win || t < final + 0.05) return [D, A];
  // ---- the loser is thrown
  const e = t - final - 0.05;
  const sd = -spec.side as 1 | -1;
  if (spec.fall === "down") {
    const u = clamp01(e / 0.42);
    const o = 1 - Math.pow(1 - u, 2.4);
    const hop = Math.sin(Math.PI * Math.min(1, u * 1.05)) * 170;
    const bounce = u >= 1 ? Math.abs(Math.sin((e - 0.42) * 14)) * 26 * Math.exp(-(e - 0.42) * 7) : 0;
    return [{ ...D, x: D.x + sd * 150 * o, y: D.y + (spec.deck?.defender ? 10 : 60) * o - hop - bounce, lean: sd * 78 * o, sx: 1, sy: 1, eyes: "shock", blade: undefined }, A];
  }
  const u = e / 0.55;
  if (u >= 1) return [A];
  return [{ ...D, x: D.x + sd * 760 * u, y: D.y - 760 * u + 420 * u * u, r: R_FIGHT * (1 - 0.68 * u), lean: sd * 700 * u, sx: 1, sy: 1, eyes: "shock", blade: undefined, noShadow: true }, A];
}

/** Zoom and focus (pixels of the fight's own view). */
export function battleCam(spec: BattleSpec, t: number): { z: number; fx: number; fy: number } {
  const final = spec.hits[spec.hits.length - 1];
  const H = spec.hits;
  let z = 1.04 + 0.14 * smooth(t / Math.max(0.6, final));
  let fx = CX;
  let fy = CY + 34;
  // one hit in the middle is shot face to face
  const m = H.length >= 6 ? 3 : H.length >= 5 ? 2 : H.length >= 4 ? 1 : -1;
  if (m > 0) {
    const c = H[m];
    const up = smooth((t - (H[m - 1] + 0.05)) / Math.max(0.12, c - H[m - 1] - 0.07));
    const back = smooth((t - (c + 0.14)) / 0.26);
    const k = up * (1 - back);
    const P = hitPoint(spec, m);
    z += 0.24 * k;
    fx = lerp(fx, lerp(CX, P[0], 0.6), k);
    fy = lerp(fy, lerp(CY + 34, P[1], 0.45), k);
  }
  for (let n = 0; n < H.length; n++) {
    const e = t - H[n];
    const big = n === H.length - 1 && spec.win;
    if (e >= 0 && e < 0.7) z *= 1 + (big ? 0.17 : 0.075) * Math.exp(-e / (big ? 0.13 : 0.085));
    if (e < 0 && e > -0.14) z *= 1 - 0.03 * smooth((e + 0.14) / 0.12);
  }
  if (spec.win && t > final) {
    const e = smooth((t - final - 0.07) / 0.5);
    z = lerp(z, 0.8, e);
    fx = lerp(fx, CX, e);
    fy = lerp(fy, 1100, e);
  } else if (!spec.win && t > final) z += 0.1 * smooth((t - final) / 1.6);
  return { z, fx, fy };
}

/* ---------- light ---------- */

const rnd = (i: number, seed: number) => {
  const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** The clash: a golden flash that lights the land, long thin light streaks, a white-hot core, flying sparks. */
export const Impact: React.FC<{ x: number; y: number; t: number; big?: boolean; seed: number }> = ({ x, y, t, big = false, seed }) => {
  const D = big ? 0.52 : 0.34;
  if (t < 0 || t > 0.6) return null;
  const k = clamp01(t / D);
  const glow = Math.pow(1 - k, 1.7);
  const line = Math.pow(1 - k, 1.1);
  const S = big ? 1.55 : 1;
  const id = `im${seed}${big ? "b" : ""}`;
  const a0 = -24 + rnd(3, seed) * 38;
  const streak = (a: number, L: number, w: number, o = 1) => <path key={`${a}`} transform={`rotate(${a})`} d={`M ${-L} 0 Q 0 ${-w * 0.35} 0 ${-w} Q 0 ${-w * 0.35} ${L} 0 Q 0 ${w * 0.35} 0 ${w} Q 0 ${w * 0.35} ${-L} 0 Z`} fill="#fffbe2" opacity={o * line} />;
  const grow = 0.72 + 0.5 * (1 - Math.pow(1 - k, 2));
  return (
    <g>
      <defs>
        <radialGradient id={`${id}a`}>
          <stop offset="0" stopColor="#fff6c4" stopOpacity={1} />
          <stop offset="0.22" stopColor="#ffe45c" stopOpacity={0.86} />
          <stop offset="0.55" stopColor="#ffbe1a" stopOpacity={0.34} />
          <stop offset="1" stopColor="#ff9a00" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}c`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity={0.95} />
          <stop offset="1" stopColor="#fff3a8" stopOpacity={0} />
        </radialGradient>
      </defs>
      {t < D ? (
        <g transform={`translate(${x} ${y})`} style={{ mixBlendMode: "screen" }}>
          <circle r={400 * S * grow} fill={`url(#${id}a)`} opacity={glow} />
          <circle r={118 * S * (1.15 - 0.6 * k)} fill={`url(#${id}c)`} opacity={line} />
          <g transform={`scale(${grow * S})`}>
            {streak(a0, 430, 15)}
            {streak(a0 + 58 + rnd(5, seed) * 20, 235, 11, 0.9)}
            {streak(a0 + 118 + rnd(6, seed) * 16, 270, 10, 0.85)}
            {Array.from({ length: 9 }, (_, i) => streak(rnd(i + 10, seed) * 180 + i * 0.01, 90 + 120 * rnd(i + 30, seed), 6, 0.75))}
          </g>
        </g>
      ) : null}
      {Array.from({ length: big ? 26 : 15 }, (_, i) => {
        const life = 0.26 + rnd(i + 60, seed) * 0.32;
        if (t > life) return null;
        const a = rnd(i + 120, seed) * Math.PI * 2;
        const sp = (big ? 1500 : 1050) * (0.35 + rnd(i + 160, seed) * 0.65);
        const pos = (q: number) => {
          const s = (sp * (1 - Math.exp(-q * 5))) / 5;
          return [x + Math.cos(a) * s, y + Math.sin(a) * s + 640 * q * q];
        };
        const [x1, y1] = pos(Math.max(0, t - 0.035));
        const [x2, y2] = pos(t);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 3 ? "#fff0a0" : "#ffffff"} strokeWidth={(big ? 8 : 6) * (1 - (t / life) * 0.75)} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** A wide crescent of light behind a swinging blade, brightest at the blade, with thin white rings inside it. */
const Trail: React.FC<{ hx: number; hy: number; L: number; from: number; to: number; face: 1 | -1; color: string; o: number }> = ({ hx, hy, L, from, to, face, color, o }) => {
  if (Math.abs(to - from) < 4 || o <= 0.01) return null;
  const N = 16;
  const pt = (phi: number, r: number) => {
    const a = (phi * Math.PI) / 180;
    return [hx + face * Math.sin(a) * r, hy - Math.cos(a) * r];
  };
  const arc = (r: number, k0: number) => {
    const p: string[] = [];
    for (let i = 0; i <= N; i++) p.push(pt(lerp(from, to, lerp(k0, 1, i / N)), r).join(","));
    return p.join(" ");
  };
  return (
    <g opacity={o}>
      {Array.from({ length: N }, (_, i) => {
        const u0 = i / N;
        const u1 = (i + 1.06) / N;
        const inner = (u: number) => L * (0.97 - 0.42 * Math.pow(u, 0.8));
        const a = pt(lerp(from, to, u0), L);
        const b = pt(lerp(from, to, Math.min(1, u1)), L);
        const c = pt(lerp(from, to, Math.min(1, u1)), inner(u1));
        const d = pt(lerp(from, to, u0), inner(u0));
        return <polygon key={i} points={`${a.join(",")} ${b.join(",")} ${c.join(",")} ${d.join(",")}`} fill={color} opacity={0.12 + 0.75 * Math.pow(u1, 1.2)} />;
      })}
      <polyline points={arc(L, 0)} fill="none" stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.95} />
      <polyline points={arc(L * 0.86, 0.25)} fill="none" stroke="#ffffff" strokeWidth={3.5} strokeLinecap="round" opacity={0.7} />
      <polyline points={arc(L * 0.72, 0.45)} fill="none" stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" opacity={0.5} />
    </g>
  );
};

/** Trails (drawn under the blades). */
export const BattleTrails: React.FC<{ spec: BattleSpec; t: number }> = ({ spec, t }) => {
  const { a, d } = tracks(spec);
  const out: React.ReactNode[] = [];
  spec.hits.forEach((c, n) => {
    if (t < c - 0.14 || t > c + 0.2) return;
    const p = plan(spec, n);
    ([true, false] as const).forEach((isA) => {
      const keys = isA ? a : d;
      const sd = (isA ? spec.side : -spec.side) as 1 | -1;
      const striker = p.attackerStrikes === isA;
      const wind = keys.filter((k) => k.t < c - 1e-6).pop() as Key;
      const con = keys.find((k) => Math.abs(k.t - c) < 1e-6) as Key;
      const pose = t < c ? poseAt(keys, t) : con;
      const reach = striker ? 1 : 0.55;
      const start = lerp(con.phi, wind.phi, reach);
      const passed = striker ? pose.phi : t < c ? lerp(start, pose.phi, 1) : con.phi;
      const eat = t < c ? 0 : clamp01((t - c) / 0.19);
      const from = lerp(start, con.phi, eat);
      if ((passed - start) * (con.phi - start) < 0) return;
      const hx = CX + sd * pose.gx - sd * pose.hf * R_FIGHT;
      const hy = CY + pose.y + pose.hy * R_FIGHT;
      out.push(<Trail key={`${n}${isA}`} hx={hx} hy={hy} L={R_FIGHT * LEN * 0.98} from={from} to={passed} face={-sd as 1 | -1} color={isA ? "#5fe6ff" : "#ff8a3c"} o={(1 - eat) * (striker ? 0.95 : 0.6)} />);
    });
  });
  return <g>{out}</g>;
};

/** Locked blades grinding on each other: a small hot point and a few sparks that keep coming. */
const Grind: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const EVERY = 0.055;
  const LIFE = 0.42;
  const last = Math.floor(t / EVERY);
  const out: React.ReactNode[] = [];
  for (let i = Math.max(0, last - Math.ceil(LIFE / EVERY)); i <= last; i++) {
    const q = t - i * EVERY;
    if (q > LIFE) continue;
    const a = -Math.PI / 2 + (rnd(i, 3) - 0.5) * 2.6;
    const v = 260 + rnd(i, 4) * 420;
    const pos = (u: number) => [x + Math.cos(a) * v * u, y + Math.sin(a) * v * u + 900 * u * u];
    const [x1, y1] = pos(Math.max(0, q - 0.03));
    const [x2, y2] = pos(q);
    out.push(<line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={i % 2 ? "#ffe27a" : "#ffffff"} strokeWidth={6 * (1 - q / LIFE) + 1} strokeLinecap="round" />);
  }
  return (
    <g>
      <defs>
        <radialGradient id="grind">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.3" stopColor="#ffe77a" stopOpacity={0.8} />
          <stop offset="1" stopColor="#ffb21a" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={x} cy={y} r={62 + 7 * Math.sin(t * 23)} fill="url(#grind)" style={{ mixBlendMode: "screen" }} opacity={Math.min(1, t * 5) * 0.85} />
      {out}
    </g>
  );
};

/** The flashes (drawn over everything). No light where the loser flies off: the camera pulls back and leaves it hanging in the sky. */
export const BattleLight: React.FC<{ spec: BattleSpec; t: number }> = ({ spec, t }) => {
  const final = spec.hits[spec.hits.length - 1];
  return (
    <g>
      {spec.hits.map((c, n) => {
        const [x, y] = hitPoint(spec, n);
        return <Impact key={n} x={x} y={y} t={t - c} big={spec.win && n === spec.hits.length - 1} seed={n * 7 + spec.id.length + spec.id.charCodeAt(0)} />;
      })}
      {!spec.win && t > final + 0.25 ? <Grind x={hitPoint(spec, spec.hits.length - 1)[0]} y={hitPoint(spec, spec.hits.length - 1)[1]} t={t - final - 0.25} /> : null}
    </g>
  );
};
