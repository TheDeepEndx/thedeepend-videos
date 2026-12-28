import * as THREE from "three";
import { rng } from "./avatarPaint";

/**
 * Strand hair in the chunky, layered style of real Roblox hair: every hairstyle is 40-110 tapered locks laid over the
 * can-shaped head (radius 0.6, top at +0.6, front = +z). Own shapes, no copied meshes.
 */
export type HairStyle = "swept" | "messy" | "long" | "bacon" | "spiky" | "fluffy" | "bob" | "bun" | "pony" | "combover" | "buzz" | "curly" | "none";

const R = 0.6, RIM = 0.3, TOP = 0.6;
/** Point on a shell around the head: a = direction (0 front, + to the wearer's left/our right), s = distance walked from the crown, off = height above the skin. */
const onHead = (a: number, s: number, off: number, puff = 0): THREE.Vector3 => {
  const flat = R - RIM, arcR = RIM + off, arc = (Math.PI / 2) * arcR; let rho: number, y: number;
  if (s < flat) { rho = s; y = TOP + off; } else if (s < flat + arc) { const q = (s - flat) / arcR; rho = flat + arcR * Math.sin(q); y = TOP - RIM + arcR * Math.cos(q); } else { rho = R + off; y = TOP - RIM - (s - flat - arc); }
  y += puff * Math.max(0, 1 - (s / 1.15) ** 2); return new THREE.Vector3(Math.sin(a) * rho, y, Math.cos(a) * rho);
};
type Buf = { p: number[]; c: number[] };
const col = new THREE.Color();
/** One lock: a tapered strip with a raised ridge, creased like carved plastic. */
const lock = (b: Buf, pts: THREE.Vector3[], centre: THREE.Vector3, w: number, th: number, color: string, tone: number, blunt = 0, hi?: string) => {
  const curve = new THREE.CatmullRomCurve3(pts), n = 9, rows: THREE.Vector3[][] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPoint(t), T = curve.getTangent(t).normalize(); let N = p.clone().sub(centre); N.addScaledVector(T, -N.dot(T)).normalize(); const B = new THREE.Vector3().crossVectors(T, N).normalize(); N = new THREE.Vector3().crossVectors(B, T).normalize();
    const taper = t < 0.35 ? 0.62 + 0.38 * Math.sin((t / 0.35) * Math.PI / 2) : Math.max(blunt, Math.pow(1 - (t - 0.35) / 0.65, 0.62)); const hw = (w / 2) * taper + 0.002, h = th * (0.45 + 0.55 * taper);
    const at = (x: number, y: number) => p.clone().addScaledVector(B, x).addScaledVector(N, y); rows.push([at(-hw, -h * 0.35), at(-hw * 0.4, h * 0.85), at(hw * 0.28, h), at(hw, -h * 0.35), at(0, -h * 0.7)]);
  }
  const tones = [0.78, 1.12, 0.92, 0.6, 0.6];
  for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) {
    const a = rows[i][k], a2 = rows[i][(k + 1) % 5], d = rows[i + 1][k], d2 = rows[i + 1][(k + 1) % 5]; b.p.push(...a.toArray(), ...a2.toArray(), ...d.toArray(), ...a2.toArray(), ...d2.toArray(), ...d.toArray());
    const f = (t: number) => { col.set(hi && k === 1 ? hi : color); const m = tone * tones[k] * (0.72 + 0.42 * t); return [Math.min(1, col.r * m), Math.min(1, col.g * m), Math.min(1, col.b * m)]; }; const c0 = f(i / n), c1 = f((i + 1) / n); b.c.push(...c0, ...c0, ...c1, ...c0, ...c1, ...c1);
  }
};
/** Smooth scalp shell under the locks so no skin shows between them. len(a) = how far down it reaches. */
const cap = (b: Buf, len: (a: number) => number, off: number, color: string, tone: number, puff = 0) => {
  const A = 40, S = 9; col.set(color); const pt = (i: number, j: number) => { const a = (i / A) * Math.PI * 2 - Math.PI; return onHead(a, (len(a) * j) / S, off, puff); };
  for (let i = 0; i < A; i++) for (let j = 0; j < S; j++) { const p00 = pt(i, j), p10 = pt(i + 1, j), p01 = pt(i, j + 1), p11 = pt(i + 1, j + 1); b.p.push(...p00.toArray(), ...p01.toArray(), ...p10.toArray(), ...p10.toArray(), ...p01.toArray(), ...p11.toArray()); for (let k = 0; k < 6; k++) b.c.push(col.r * tone, col.g * tone, col.b * tone); }
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const C0 = new THREE.Vector3(0, 0.05, 0);
type Radial = { n: number; seed: number; len: (a: number) => number; w: number; th: number; off: number; curl?: number; flare?: number; start?: number; wave?: number; skip?: (a: number) => boolean; puff?: number; hang?: number; blunt?: number; hi?: string };
const radial = (b: Buf, color: string, o: Radial) => {
  const r = rng(o.seed);
  for (let i = 0; i < o.n; i++) {
    const a = wrap(((i + (r() - 0.5) * 0.7) / o.n) * Math.PI * 2); if (o.skip?.(a)) continue; const L = o.len(a) * (0.9 + r() * 0.2), s0 = (o.start ?? 0.04) + r() * 0.1, drift = (o.curl ?? 0) * (0.6 + r() * 0.8), wv = o.wave ?? 0, ph = r() * 6; const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 6; k++) { const t = k / 6, s = s0 + (L - s0) * t; const aa = a + drift * t * t + (wv * Math.sin(t * 9 + ph)) / 6; const e = o.off + (o.flare ?? 0) * Math.max(0, t - 0.55) ** 1.5 * 2.4 + wv * 0.12 * Math.cos(t * 9 + ph); pts.push(onHead(aa, s, e, o.puff ?? 0)); }
    lock(b, pts, C0, o.w * (0.85 + r() * 0.35), o.th, color, 0.9 + r() * 0.22, o.blunt ?? 0, o.hi);
  }
};
const SIDE = (a: number) => Math.abs(wrap(a));
/** Length by direction: front, side, back with smooth blends. */
const len3 = (f: number, s: number, k: number) => (a: number) => { const x = SIDE(a); return x < 1.35 ? f + (s - f) * THREE.MathUtils.smoothstep(x, 0.62, 1.2) : s + (k - s) * THREE.MathUtils.smoothstep(x, 1.5, 2.5); };

const build = (style: HairStyle, color: string): THREE.BufferGeometry => {
  const b: Buf = { p: [], c: [] };
  if (style === "swept" || style === "combover") {
    // combed from the forehead up and over to the nape
    cap(b, len3(0.62, 0.98, 1.36), 0.05, color, 0.6, 0.12); const r = rng(11), flat = style === "combover";
    // rows of strands: they rise from the hairline, roll over a rounded top and fall to the nape
    for (let layer = 0; layer < 3; layer++) { const m = [15, 13, 9][layer]; for (let i = 0; i < m; i++) {
      const q = -1 + (2 * i) / (m - 1), x0 = q * [0.6, 0.55, 0.44][layer], zf = Math.sqrt(Math.max(0.03, (R + 0.07) ** 2 - x0 * x0)), dome = Math.sqrt(Math.max(0, 1 - (q * 0.95) ** 2)), h = (flat ? 0.1 : 0.27) * dome + [0.04, 0.08, 0.1][layer], pts: THREE.Vector3[] = []; const j = r() * 0.035, ax = Math.max(0, Math.abs(x0) - 0.3), headTop = 0.3 + Math.sqrt(Math.max(0, 0.09 - ax * ax));
      const t0 = [0.42 + 0.16 * Math.abs(q), 0.72, 1.05][layer], t1 = Math.PI * [0.97, 1.0, 1.035][layer];
      for (let k = 0; k <= 8; k++) { const t = k / 8, th = THREE.MathUtils.lerp(t0, t1, t), sy = Math.sin(th), cz = Math.cos(th); const z = Math.sign(cz) * Math.pow(Math.abs(cz), 0.72) * (zf + 0.02 + (cz < 0 ? 0.05 : 0)), y = Math.sign(sy) * Math.pow(Math.abs(sy), 0.62) * (headTop + h * (0.86 + 0.14 * Math.sin(th)) + j); const fan = 1 + 0.05 * Math.sin(Math.min(Math.PI, th)); pts.push(new THREE.Vector3(x0 * fan + (flat ? 0.2 * Math.sin(t * 3) : 0), y, z)); }
      lock(b, pts, C0, [0.15, 0.17, 0.2][layer], 0.05, color, 0.9 + r() * 0.24, 0.3); } }
    radial(b, color, { n: 34, seed: 5, len: (a) => (SIDE(a) > 2.1 ? 1.28 : SIDE(a) > 1.5 ? 1.2 : 1.14), w: 0.17, th: 0.045, off: 0.055, curl: 0, start: 0.55, puff: 0.02, skip: (a) => SIDE(a) < 1.08 });
  } else if (style === "messy") {
    cap(b, len3(0.62, 0.98, 1.3), 0.04, color, 0.6, 0.06);
    radial(b, color, { n: 26, seed: 3, len: len3(0.95, 1.16, 1.42), w: 0.25, th: 0.06, off: 0.06, curl: 0.34, flare: 0.12, puff: 0.08 }); radial(b, color, { n: 20, seed: 8, len: len3(0.78, 0.92, 1.05), w: 0.25, th: 0.07, off: 0.11, curl: 0.5, flare: 0.2, puff: 0.12 }); radial(b, color, { n: 9, seed: 21, len: () => 0.5, w: 0.24, th: 0.07, off: 0.16, curl: 0.7, flare: 0.3, puff: 0.12 });
  } else if (style === "bacon") {
    const hi = "#d29a5e"; cap(b, len3(0.6, 0.95, 1.3), 0.04, color, 0.62, 0.05);
    radial(b, color, { n: 17, seed: 9, len: len3(1.0, 1.2, 1.32), w: 0.34, th: 0.075, off: 0.06, curl: 0.42, wave: 0.55, flare: 0.1, puff: 0.09, blunt: 0.3, hi }); radial(b, color, { n: 10, seed: 14, len: len3(0.8, 0.85, 0.95), w: 0.34, th: 0.085, off: 0.13, curl: 0.5, wave: 0.6, puff: 0.11, blunt: 0.3, hi });
  } else if (style === "long" || style === "pony" || style === "bun") {
    const tail = style !== "long"; cap(b, len3(0.62, 1.1, tail ? 1.38 : 1.5), 0.045, color, 0.62, 0.05);
    if (!tail) { radial(b, color, { n: 30, seed: 4, len: (a) => (SIDE(a) < 0.5 ? 1.0 : SIDE(a) < 1.0 ? 1.95 : 2.15), w: 0.24, th: 0.06, off: 0.07, curl: 0.05, wave: 0.12, puff: 0.07, skip: (a) => SIDE(a) < 1.02, blunt: 0.18 }); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const pts: THREE.Vector3[] = []; for (let k = 0; k <= 7; k++) { const t = k / 7; pts.push(onHead(s * (0.1 + (0.66 + i * 0.13) * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2)), 0.06 + t * (1.0 + i * 0.27), 0.08 + i * 0.01 + 0.03 * Math.sin(t * 3), 0.08)); } lock(b, pts, C0, 0.25, 0.06, color, 0.92 + i * 0.05, 0.15); } }
    else { const r = rng(6); for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 - Math.PI; const pts: THREE.Vector3[] = []; const s0 = len3(0.62, 1.12, 1.38)(a); const end = style === "bun" ? new THREE.Vector3(0, 0.82, -0.12) : new THREE.Vector3(0, 0.42, -0.7); for (let k = 0; k <= 5; k++) { const t = k / 5; const p = onHead(a, s0 * (1 - t), 0.06, 0.05); pts.push(p.lerp(end, t * t * 0.95)); } lock(b, pts, C0, 0.17, 0.045, color, 0.9 + r() * 0.2, 0.5); }
      if (style === "bun") for (let i = 0; i < 12; i++) { const q = (i / 12) * Math.PI * 2; const pts = [0, 1, 2, 3].map((k) => new THREE.Vector3(Math.cos(q + k * 0.55) * 0.24 * Math.sin(0.5 + k * 0.75), 0.84 + 0.17 * k * 0.8 - (k === 3 ? 0.05 : 0), -0.12 + Math.sin(q + k * 0.55) * 0.24 * Math.sin(0.5 + k * 0.75))); lock(b, pts, new THREE.Vector3(0, 1.0, -0.12), 0.16, 0.06, color, 0.9 + (i % 3) * 0.08, 0.4); }
      else for (let i = 0; i < 9; i++) { const q = (i / 9) * Math.PI * 2; const pts = [0, 1, 2, 3, 4].map((k) => new THREE.Vector3(Math.cos(q) * (0.06 + 0.1 * Math.sin(k * 0.8)), 0.44 + 0.06 * Math.sin(k) - k * 0.24, -0.72 - 0.2 * Math.sin(k * 0.85) + Math.sin(q) * (0.05 + 0.09 * Math.sin(k * 0.8)))); lock(b, pts, new THREE.Vector3(0, 0.1, -0.85), 0.16, 0.06, color, 0.9 + (i % 3) * 0.09); } }
  } else if (style === "bob") {
    cap(b, len3(0.7, 1.2, 1.45), 0.05, color, 0.62, 0.06); radial(b, color, { n: 30, seed: 7, len: len3(0.92, 1.5, 1.56), w: 0.21, th: 0.055, off: 0.075, curl: 0, puff: 0.07, blunt: 0.62 });
  } else if (style === "spiky") {
    cap(b, len3(0.6, 0.95, 1.25), 0.04, color, 0.62, 0.05); const r = rng(31);
    radial(b, color, { n: 20, seed: 12, len: len3(0.86, 1.02, 1.3), w: 0.26, th: 0.07, off: 0.05, flare: 0.5, curl: 0.12, start: 0.25 }); for (let i = 0; i < 22; i++) { const a = i * 2.4, s = 0.1 + 0.5 * Math.sqrt(i / 22), p0 = onHead(a, s, 0.0), dir = new THREE.Vector3(p0.x * 0.9, 0.75, p0.z * 0.7 + 0.16).normalize(); const L = 0.34 + r() * 0.16; const pts = [0, 0.33, 0.66, 1].map((t) => p0.clone().addScaledVector(dir, L * t).add(new THREE.Vector3(0, 0, 0.12 * t * t))); lock(b, pts, new THREE.Vector3(p0.x, p0.y - 0.2, p0.z - 0.8), 0.24, 0.1, color, 0.9 + r() * 0.25); }
  } else if (style === "fluffy") {
    cap(b, len3(0.72, 1.1, 1.4), 0.06, color, 0.62, 0.1);
    radial(b, color, { n: 24, seed: 2, len: len3(1.08, 1.42, 1.66), w: 0.27, th: 0.07, off: 0.1, curl: 0.24, flare: 0.34, puff: 0.14 }); radial(b, color, { n: 20, seed: 19, len: len3(0.92, 1.12, 1.25), w: 0.27, th: 0.08, off: 0.17, curl: -0.3, flare: 0.4, puff: 0.16 }); radial(b, color, { n: 9, seed: 23, len: () => 0.6, w: 0.26, th: 0.08, off: 0.22, curl: 0.5, flare: 0.4, puff: 0.16 });
  } else if (style === "curly") {
    cap(b, len3(0.66, 1.05, 1.35), 0.08, color, 0.62, 0.1); const r = rng(44); for (let i = 0; i < 62; i++) { const a = i * 2.4, k = i / 62, s = 0.05 + 1.25 * Math.pow(k, 0.7); if (s > len3(0.72, 1.1, 1.4)(a)) continue; const p = onHead(a, s, 0.1, 0.1), n = p.clone().sub(C0).normalize(), t1 = new THREE.Vector3(0, 1, 0).cross(n).normalize(), t2 = n.clone().cross(t1); const ph = r() * 6; const pts = [0, 1, 2, 3, 4].map((q) => p.clone().addScaledVector(t1, Math.cos(ph + q * 1.2) * 0.1).addScaledVector(t2, Math.sin(ph + q * 1.2) * 0.1).addScaledVector(n, 0.03 * q)); lock(b, pts, p.clone().addScaledVector(n, -0.3), 0.15, 0.08, color, 0.86 + r() * 0.28, 0.4); }
  } else if (style === "buzz") cap(b, len3(0.6, 0.96, 1.26), 0.02, color, 1, 0);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(b.p, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(b.c, 3)); g.computeVertexNormals(); return g;
};
const cache = new Map<string, THREE.BufferGeometry>();
export const hairGeometry = (style: HairStyle, color: string) => { const k = style + color; let g = cache.get(k); if (!g) { g = build(style, color); cache.set(k, g); } return g; };
