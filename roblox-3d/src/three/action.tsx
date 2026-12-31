import React, { useMemo } from "react";
import * as THREE from "three";
import { Part } from "./Avatar";
import { rng } from "./avatarPaint";
import { S01, type V3 } from "./kit";

/** ACTION TOOLKIT (Dec 30 2026: "I want exciting action videos"). Everything is a pure function of time, so every frame can be drawn alone. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const mix3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export const add3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const eo = (x: number) => 1 - Math.pow(1 - S01(x), 3);
export const ei = (x: number) => Math.pow(S01(x), 3);
/** Close-ups (camera within about 15 studs): slow hand-held sway. `rumble` this close looks like a glitch. */
export const sway = (t: number, a: number): V3 => [Math.sin(t * 7) * a * 0.6, Math.sin(t * 9 + 1) * a, Math.cos(t * 6 + 2) * a * 0.6];
/** Hand-held rumble: small, fast, never a jump. */
export const rumble = (t: number, a: number): V3 => [Math.sin(t * 23) * a * 0.5, Math.sin(t * 31 + 1) * a, Math.cos(t * 19 + 2) * a * 0.6];
/** A hit: strong shake that dies out. */
export const jolt = (age: number, a: number): V3 => (age < 0 ? [0, 0, 0] : [Math.sin(age * 40) * a * 0.4 * Math.exp(-age * 6), -Math.cos(age * 44) * a * Math.exp(-age * 6), 0]);
/** Camera for ONE frame (the engine's own move is switched off by from = to). */
export const shotCam = (p: V3, l: V3, fov = 55, shake: V3 = [0, 0, 0]) => { const a = add3(p, shake), b = add3(l, [shake[0] * 0.6, shake[1] * 0.6, shake[2] * 0.6]); return { from: a, to: a, lookFrom: b, lookTo: b, fov }; };

export type Bit = { p: V3; s: number | V3; r?: V3; c?: string };
const starGeo = () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 0.16 : 0.62; if (i) s.lineTo(Math.sin(a) * r, Math.cos(a) * r); else s.moveTo(Math.sin(a) * r, Math.cos(a) * r); } return new THREE.ShapeGeometry(s); };
/** Many small pieces in one draw: dust, debris, foam, sparkles. `max` must stay the same for the whole shot. */
export const Bits: React.FC<{ items: Bit[]; max: number; shape?: "box" | "ball" | "star"; color?: string; glow?: boolean; opacity?: number; rough?: number }> = ({ items, max, shape = "box", color = "#ffffff", glow, opacity, rough = 0.9 }) => {
  const mesh = useMemo(() => {
    const g = shape === "box" ? new THREE.BoxGeometry(1, 1, 1) : shape === "ball" ? new THREE.IcosahedronGeometry(0.5, 2) : starGeo();
    const o = opacity !== undefined ? { transparent: true, opacity } : {};
    const m = glow ? new THREE.MeshBasicMaterial({ color, toneMapped: false, side: THREE.DoubleSide, ...o }) : new THREE.MeshStandardMaterial({ color, roughness: rough, ...o });
    const im = new THREE.InstancedMesh(g, m, max); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(max * 3).fill(1), 3); im.frustumCulled = false; return im;
  }, [max, shape, color, glow, opacity, rough]);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  for (let i = 0; i < max; i++) { const b = items[i]; if (!b) { M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); continue; } E.set(...(b.r ?? [0, 0, 0])); Q.setFromEuler(E); P.set(...b.p); if (typeof b.s === "number") S.setScalar(Math.max(0, b.s)); else S.set(...b.s); M.compose(P, Q, S); mesh.setMatrixAt(i, M); mesh.setColorAt(i, C.set(b.c ?? "#ffffff")); }
  mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor!.needsUpdate = true;
  return <primitive object={mesh} />;
};
/** Stream of puffs left behind by something moving: at(birth) = where it was. Also right for frame 0, because it looks back in time. */
export const trail = (time: number, o: { rate: number; life: number; at: (t: number) => V3; vel?: V3; spread?: number; size?: number; seed?: number; colors?: string[]; since?: number }): Bit[] => {
  const out: Bit[] = []; const { rate, life, at, vel = [0, 3, 0], spread = 4, size = 1.4, seed = 1, colors = ["#d9c39a", "#e8d6b2", "#cbb186"], since = -99 } = o;
  for (let k = Math.ceil((time - life) * rate); k <= Math.floor(time * rate); k++) { const b = k / rate, a = time - b; if (b < since || a < 0 || a >= life) continue; const u = a / life, h = (j: number) => hash(k * 7.3 + j * 13.7 + seed * 91.7); const p = at(b);
    out.push({ p: [p[0] + vel[0] * a + (h(1) - 0.5) * spread * a * 2, Math.max(0.2, p[1] + vel[1] * a * (0.5 + h(2))), p[2] + vel[2] * a + (h(3) - 0.5) * spread * a * 2], s: size * (0.45 + h(4) * 0.6) * (0.5 + 1.1 * Math.sqrt(u)) * (1 - Math.pow(u, 3)), r: [h(5) * 6 + a * 2, h(6) * 6, a * 3 * (h(7) - 0.5)], c: colors[Math.floor(h(8) * colors.length)] }); }
  return out;
};
/** Something breaks: n pieces fly out, fall and stay on the floor. */
export const burst = (age: number, o: { n: number; at: V3; seed?: number; speed?: number; up?: number; push?: V3; size?: number; flat?: boolean; g?: number; floor?: number; life?: number; box?: V3; colors?: string[] }): Bit[] => {
  if (age < 0) return []; const { n, at, seed = 1, speed = 14, up = 16, push = [0, 0, 0], size = 1, flat, g = 46, floor = 0, life = 9, box = [2, 2, 2], colors = ["#ffffff"] } = o;
  return Array.from({ length: n }, (_, i) => { const h = (j: number) => hash(i * 5.17 + j * 17.3 + seed * 57.1); const vy = up * (0.35 + h(1)), y0 = at[1] + (h(4) - 0.5) * box[1]; const s = size * (0.45 + h(6) * 0.9); const lim = floor + s * 0.4; const tf = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, y0 - lim))) / g, a = Math.min(age, tf);
    return { p: [at[0] + (h(3) - 0.5) * box[0] + (push[0] + (h(2) - 0.5) * 2 * speed) * a, Math.max(lim, y0 + vy * a - 0.5 * g * a * a), at[2] + (h(5) - 0.5) * box[2] + (push[2] + (h(7) - 0.5) * 2 * speed) * a] as V3, s: (flat ? [s * 0.3, s * 1.9, s * 0.8] : s) as number | V3, r: [h(8) * 6 + a * 9 * (h(9) - 0.5), h(10) * 6 + a * 7 * (h(11) - 0.5), a * 9 * (h(12) - 0.5)] as V3, c: colors[Math.floor(h(13) * colors.length)] }; }).map((b) => (age > life ? { ...b, s: 0 } : b));
};
/** Soft floating bits fixed in the world, so a moving camera feels fast. */
export const airBits = (x: number, seed = 1, colors = ["#ffffff", "#d9f0b0", "#ffe7a3"]): Bit[] => { const o: Bit[] = []; for (let i = Math.floor((x - 60) / 4); i < (x + 60) / 4; i++) { const h = (j: number) => hash(i * 3.7 + j * 11.9 + seed); o.push({ p: [i * 4 + h(1) * 4, 2 + h(2) * 22, (h(3) - 0.5) * 44], s: [0.34, 0.05, 0.24], r: [h(4) * 6, h(5) * 6, h(6) * 6], c: colors[Math.floor(h(7) * colors.length)] }); } return o; };
export const sparkles = (time: number, n: number, box: V3, at: V3, face: number, size = 1.6): Bit[] => Array.from({ length: n }, (_, i) => { const per = 0.7, k = Math.floor(time / per + i / n), u = (time / per + i / n) % 1, h = (j: number) => hash(i * 9.1 + k * 23.3 + j * 7.7); return { p: [at[0] + (h(1) - 0.5) * box[0], at[1] + (h(2) - 0.5) * box[1], at[2] + (h(3) - 0.5) * box[2]] as V3, s: size * (0.6 + h(4) * 0.8) * Math.sin(u * Math.PI), r: [0, face, u * 0.8] as V3 }; });

/** Straight stick between two points (ropes, poles). */
export const Rope: React.FC<{ a: V3; b: V3; r?: number; color?: string }> = ({ a, b, r = 0.08, color = "#f3efe4" }) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length(); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return <mesh position={A.add(B).multiplyScalar(0.5)} quaternion={q} scale={[r, L, r]}><cylinderGeometry args={[1, 1, 1, 8]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>; };
export const Cyl: React.FC<{ r: number; h: number; position?: V3; rotation?: V3; color: string; r2?: number; seg?: number; rough?: number; metal?: number; flat?: boolean; open?: boolean }> = ({ r, h, position, rotation, color, r2, seg = 24, rough = 0.6, metal = 0, flat, open }) => <mesh position={position} rotation={rotation}><cylinderGeometry args={[r2 ?? r, r, h, seg, 1, !!open]} /><meshStandardMaterial color={color} roughness={rough} metalness={metal} flatShading={flat} side={open ? THREE.DoubleSide : THREE.FrontSide} /></mesh>;
/** Wheel with its axle along x. Six spokes; big = monster-truck tyre with tread. */
export const Wheel: React.FC<{ r: number; w: number; roll: number; rim?: string; tread?: boolean }> = ({ r, w, roll, rim = "#e23b2e", tread }) => <group rotation={[roll, 0, 0]}><Cyl r={r} h={w} rotation={[0, 0, Math.PI / 2]} color="#1b1c20" seg={28} rough={0.95} />{[-1, 1].map((s) => <group key={s} position={[(s * w) / 2, 0, 0]}><Cyl r={r * 0.6} h={0.14} rotation={[0, 0, Math.PI / 2]} color={rim} rough={0.4} />{[0, 1, 2].map((i) => <Part key={i} size={[0.2, r * 1.1, r * 0.18]} position={[s * 0.06, 0, 0]} rotation={[(i * Math.PI) / 3, 0, 0]} color="#fff" />)}<Cyl r={r * 0.17} h={0.34} rotation={[0, 0, Math.PI / 2]} color="#ffd23f" /></group>)}{tread ? Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return <Part key={i} size={[w * 1.02, r * 0.17, r * 0.22]} position={[0, Math.cos(a) * r, Math.sin(a) * r]} rotation={[a, 0, 0]} color="#101114" roughness={1} />; }) : null}</group>;
export const seeded = rng;
