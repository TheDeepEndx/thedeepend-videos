import React, { createContext, useContext, useMemo } from "react";
import * as THREE from "three";
import { getAtlas, getFaceTexture, type Atlas, type Bottom, type FaceKey, type FaceName, type Outfit, type PartKind, type Top } from "./avatarPaint";
import { hairGeometry, type HairStyle } from "./avatarHair";

/**
 * A blocky avatar built to the measured proportions of the real thing (1 unit = 1 stud):
 * torso 2x2x1, arms and legs 1 wide with an elbow and a knee, head = a CAN 1.2 wide and 1.2 tall.
 * Every body edge is ONE hard flat cut of 0.065 and shades flat: never round it.
 */
const CUT = 0.065;
/** FILM STYLE only: soft cloth wrinkles on the clothes. Off for every other video. */
export const Cloth = createContext(false);
let clothTex: THREE.CanvasTexture | null = null;
const clothBump = () => {
  if (clothTex) return clothTex; const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d")!; let q = 7; const r = () => ((q = (q * 16807) % 2147483647) / 2147483647); g.fillStyle = "#808080"; g.fillRect(0, 0, 512, 512);
  g.lineCap = "round"; g.filter = "blur(5px)"; for (let i = 0; i < 150; i++) { const x = r() * 512, y = r() * 512, a = (r() - 0.5) * 1.5 + (r() < 0.3 ? 1.3 : 0.1), L = 24 + r() * 60, l = r() < 0.5; g.strokeStyle = l ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.5)"; g.lineWidth = 4 + r() * 7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.5 + (r() - 0.5) * 20, y + Math.sin(a) * L * 0.5 + (r() - 0.5) * 20, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  g.filter = "none"; for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"; g.fillRect(r() * 512, r() * 512, 2, 2); } clothTex = new THREE.CanvasTexture(c); clothTex.wrapS = clothTex.wrapT = THREE.RepeatWrapping; clothTex.anisotropy = 4; return clothTex; };
type Rect = [number, number, number, number];
const FACES: { k: FaceKey; n: 0 | 1 | 2; s: 1 | -1 }[] = [{ k: "F", n: 2, s: 1 }, { k: "B", n: 2, s: -1 }, { k: "L", n: 0, s: 1 }, { k: "R", n: 0, s: -1 }, { k: "T", n: 1, s: 1 }, { k: "D", n: 1, s: -1 }];
/** Box with one flat cut along every edge. The picture runs over the cut like real block clothing; [y0,y1] = which part of the limb picture this box shows. */
const chamferBox = (w: number, h: number, d: number, atlas: Atlas | null, y0 = 0, y1 = 1, cut = CUT): THREE.BufferGeometry => {
  const H = [w / 2, h / 2, d / 2], pos: number[] = [], uv: number[] = [], nor: number[] = [];
  const uvOf = (f: FaceKey, p: number[]): [number, number] => {
    if (!atlas) return [0, 0]; const [u0, v0, u1, v1] = atlas.rect[f] as Rect; let a = 0, b = 0;
    if (f === "F") { a = p[0] / w + 0.5; b = p[1] / h + 0.5; } else if (f === "B") { a = 0.5 - p[0] / w; b = p[1] / h + 0.5; } else if (f === "L") { a = 0.5 - p[2] / d; b = p[1] / h + 0.5; } else if (f === "R") { a = p[2] / d + 0.5; b = p[1] / h + 0.5; } else { a = p[0] / w + 0.5; b = p[2] / d + 0.5; }
    if (f !== "T" && f !== "D") b = y0 + (y1 - y0) * b; return [u0 + (u1 - u0) * a, v0 + (v1 - v0) * b];
  };
  const v = (s: number[], axis: number) => s.map((q, i) => q * (i === axis ? H[i] : H[i] - cut));
  const poly = (pts: number[][], out: number[], f: FaceKey) => {
    const A = new THREE.Vector3(...(pts[0] as [number, number, number])), B = new THREE.Vector3(...(pts[1] as [number, number, number])), C = new THREE.Vector3(...(pts[2] as [number, number, number])); const n = B.clone().sub(A).cross(C.clone().sub(A)).normalize(); const flip = n.dot(new THREE.Vector3(...(out as [number, number, number]))) < 0; if (flip) n.negate();
    const q = flip ? [...pts].reverse() : pts; for (let i = 1; i < q.length - 1; i++) for (const p of [q[0], q[i], q[i + 1]]) { pos.push(...p); nor.push(n.x, n.y, n.z); uv.push(...uvOf(f, p)); }
  };
  for (const { k, n, s } of FACES) { const o = [0, 1, 2].filter((i) => i !== n); const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const g = [0, 0, 0]; g[n] = s; g[o[0]] = a; g[o[1]] = b; return v(g, n); }); const out = [0, 0, 0]; out[n] = s; poly(c, out, k); }
  const key = (axis: number, s: number): FaceKey => FACES.find((f) => f.n === axis && f.s === s)!.k;
  for (const [a, b, c] of [[2, 0, 1], [2, 1, 0], [0, 1, 2]]) for (const sa of [1, -1]) for (const sb of [1, -1]) { const g = (sc: number) => { const r = [0, 0, 0]; r[a] = sa; r[b] = sb; r[c] = sc; return r; }; const out = [0, 0, 0]; out[a] = sa; out[b] = sb; poly([v(g(-1), a), v(g(1), a), v(g(1), b), v(g(-1), b)], out, key(a, sa)); }
  for (const x of [1, -1]) for (const y of [1, -1]) for (const z of [1, -1]) { const s = [x, y, z]; poly([v(s, 0), v(s, 1), v(s, 2)], s, key(2, z)); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
};
/** The classic can head: straight sides, 0.3 rounding on the top and bottom rim; the face is projected flat onto the front. */
const headGeometry = (() => { let g: THREE.BufferGeometry | null = null; return () => {
  if (g) return g; const pts: THREE.Vector2[] = [new THREE.Vector2(0.0001, -0.6)]; const N = 10; for (let i = 0; i <= N; i++) { const q = (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(0.3 + 0.3 * Math.sin(q), -0.3 - 0.3 * Math.cos(q))); } for (let i = 1; i < 5; i++) pts.push(new THREE.Vector2(0.6, -0.3 + (0.6 * i) / 5)); for (let i = 0; i <= N; i++) { const q = (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(0.3 + 0.3 * Math.cos(q), 0.3 + 0.3 * Math.sin(q))); } pts.push(new THREE.Vector2(0.0001, 0.6));
  g = new THREE.LatheGeometry(pts, 72); const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (z > 0.001) u.setXY(i, Math.min(0.995, Math.max(0.005, p.getX(i) / 1.2 + 0.5)), Math.min(0.995, Math.max(0.005, p.getY(i) / 1.2 + 0.5))); else u.setXY(i, p.getX(i) > 0 ? 0.995 : 0.005, 0.005); } return g; }; })();

const geoCache = new Map<string, THREE.BufferGeometry>();
const partGeo = (kind: PartKind, o: Outfit, id: string, w: number, h: number, d: number, fullH: number, y0: number, y1: number) => { const key = JSON.stringify([kind, o, id]); let g = geoCache.get(key); if (!g) { g = chamferBox(w, h, d, getAtlas(kind, kind === "torso" ? 2 : 1, fullH, 1, o), y0, y1); geoCache.set(key, g); } return g; };
/** A plain hard-cut part for props, same edge as the avatars. */
export const Part: React.FC<{ size: [number, number, number]; position?: [number, number, number]; rotation?: [number, number, number]; color: string; roughness?: number; metalness?: number; emissive?: string; emissiveIntensity?: number; opacity?: number; cut?: number; map?: THREE.Texture }> = ({ size, position, rotation, color, roughness = 0.55, metalness = 0, emissive, emissiveIntensity = 0, opacity, cut, map }) => {
  const g = useMemo(() => chamferBox(size[0], size[1], size[2], null, 0, 1, cut ?? Math.min(0.05, Math.min(...size) * 0.18)), [size[0], size[1], size[2], cut]);
  return <mesh geometry={g} position={position} rotation={rotation}><meshStandardMaterial color={color} roughness={roughness} metalness={metalness} emissive={emissive ?? "#000"} emissiveIntensity={emissiveIntensity} transparent={opacity !== undefined && opacity < 1} opacity={opacity ?? 1} map={map ?? null} /></mesh>;
};

const NameTag: React.FC<{ text: string; color: string; y: number }> = ({ text, color, y }) => {
  const { tex, r } = useMemo(() => { const c = document.createElement("canvas"), g = c.getContext("2d")!; const f = `700 84px Montserrat, Inter, Arial, sans-serif, "Noto Color Emoji"`; g.font = f; c.width = Math.ceil(g.measureText(text).width) + 40; c.height = 120; g.font = f; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.lineWidth = 12; g.strokeStyle = "rgba(0,0,0,0.78)"; g.strokeText(text, c.width / 2, 62); g.fillStyle = color; g.fillText(text, c.width / 2, 62); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return { tex: t, r: c.width / c.height }; }, [text, color]);
  return <sprite position={[0, y, 0]} scale={[0.52 * r, 0.52, 1]} renderOrder={5}><spriteMaterial map={tex} transparent depthWrite={false} toneMapped={false} fog={false} /></sprite>;
};

export type AvatarLook = {
  skin?: string; shirt?: string; pants?: string; hair?: string; hairColor?: string; cap?: string; print?: string; printColor?: string; hoodie?: boolean; stripes?: string; cuff?: string; backName?: string; backNumber?: string; backColor?: string; pantStripe?: string; shoes?: string; crown?: boolean; shades?: boolean; name?: string; nameColor?: string;
  /** New look: which clothes are painted on, their second colour, and small face extras. */
  top?: Top; accent?: string; bottom?: Bottom; tie?: string; lashes?: boolean; brows?: string; mustache?: string; glasses?: string; blush?: boolean; shine?: boolean; wrinkles?: boolean; headphones?: string;
};
export type AvatarPose = {
  position?: [number, number, number]; rotationY?: number; face?: FaceName; walk?: number; walkAmount?: number; run?: boolean; time?: number; rightArmUp?: number; leftArmUp?: number; armsForward?: number; armsOut?: number; headTilt?: number; headTurn?: number; laugh?: number; glowEyes?: number; scale?: number; lift?: number; phone?: boolean; ghost?: number; frozen?: boolean;
  /** 0..1 mouth opening while speaking. */ talk?: number; /** Elbow bend in radians, right and left. */ elbowR?: number; elbowL?: number; /** 0..1 sitting on a seat 1.6 studs high. */ sit?: number; /** Whole body lean forwards. */ lean?: number; /** Arms pulled in across the body. */ armInR?: number; armInL?: number; headRoll?: number; /** Things held in a hand (origin = palm, pointing down the arm). */ holdR?: React.ReactNode; holdL?: React.ReactNode; noTag?: boolean; /** Hats and similar, in head space (head centre = 0, top = +0.6). */ hat?: React.ReactNode; /** Things pinned to the chest, in torso space (front face z = 0.5, middle y = 0). */ chest?: React.ReactNode; /** Put over a foot (origin = sole, z = forwards): a sneaker, a sock. */ footR?: React.ReactNode; footL?: React.ReactNode; /** 0..1 with sit: knees straight, legs lying out in front. */ legsOut?: number;
};
const HAIR: Record<string, HairStyle> = { slick: "swept", bacon: "bacon", long: "long", spiky: "spiky", none: "none" };
const HAIRC: Record<string, string> = { swept: "#3b2314", bacon: "#7a4522", long: "#4a2a16", spiky: "#2b1a10", messy: "#4a2c1a" };

const Cap: React.FC<{ color: string }> = ({ color }) => (
  <group position={[0, 0.3, 0]}>
    <mesh scale={[1, 0.86, 1]}><sphereGeometry args={[0.655, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.02, 0.5]} rotation={[0.12, 0, 0]} scale={[1, 0.09, 0.95]}><cylinderGeometry args={[0.56, 0.56, 1, 32, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color={color} roughness={0.7} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.57, 0]}><sphereGeometry args={[0.06, 12, 8]} /><meshStandardMaterial color={color} /></mesh>
  </group>
);
const Crown: React.FC = () => { const m = <meshStandardMaterial color="#f7c51e" metalness={0.55} roughness={0.25} emissive="#7a4d00" emissiveIntensity={0.25} side={THREE.DoubleSide} />; return (
  <group position={[0, 0.72, 0]}><mesh><cylinderGeometry args={[0.52, 0.47, 0.26, 32, 1, true]} />{m}</mesh>{Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <group key={i} position={[Math.sin(a) * 0.52, 0.25, Math.cos(a) * 0.52]} rotation={[0, a, 0]}><mesh scale={[1, 1, 0.35]}><coneGeometry args={[0.16, 0.3, 4]} />{m}</mesh><mesh position={[0, 0.17, 0]}><sphereGeometry args={[0.045, 10, 8]} /><meshStandardMaterial color={i % 2 ? "#e0245e" : "#2f7bff"} roughness={0.2} /></mesh></group>; })}</group>); };
const Shades: React.FC = () => <group position={[0, 0.12, 0]}>{[-1, 1].map((s) => <group key={s}><Part size={[0.38, 0.24, 0.05]} position={[s * 0.215, 0, 0.585]} rotation={[0, s * 0.3, 0]} color="#0a0a0c" roughness={0.12} metalness={0.3} cut={0.02} /><Part size={[0.05, 0.05, 0.62]} position={[s * 0.6, 0.06, 0.24]} color="#0a0a0c" cut={0.01} /></group>)}<Part size={[0.16, 0.06, 0.05]} position={[0, 0.05, 0.62]} color="#0a0a0c" cut={0.01} /></group>;
const Glasses: React.FC<{ color: string }> = ({ color }) => <group position={[0, 0.12, 0]}>{[-1, 1].map((s) => <group key={s}><mesh position={[s * 0.15, 0, 0.612]} rotation={[0, s * 0.2, 0]}><torusGeometry args={[0.125, 0.018, 10, 32]} /><meshStandardMaterial color={color} roughness={0.35} /></mesh><Part size={[0.03, 0.03, 0.62]} position={[s * 0.595, 0.02, 0.24]} color={color} cut={0.005} /></group>)}</group>;
const Headphones: React.FC<{ color: string }> = ({ color }) => <group><mesh position={[0, 0.06, 0]}><torusGeometry args={[0.72, 0.05, 10, 32, Math.PI]} /><meshStandardMaterial color="#17171b" roughness={0.5} /></mesh>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.69, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.2, 0.2, 0.18, 24]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>)}</group>;

const sat = (x: number) => Math.max(0, Math.min(1, x));
export const Avatar: React.FC<AvatarLook & AvatarPose> = (p) => {
  const { position = [0, 0, 0], rotationY = 0, face = "smile", walk = 0, walkAmount = 0, run = false, time = 0, rightArmUp = 0, leftArmUp = 0, armsForward = 0, armsOut = 0, headTilt = 0, headTurn = 0, headRoll = 0, laugh = 0, glowEyes = 0, scale = 1, lift = 0, phone, ghost = 0, frozen, talk = 0, elbowR = 0, elbowL = 0, sit = 0, lean = 0, armInR = 0, armInL = 0 } = p;
  const skin = p.skin ?? "#eac39b", style: HairStyle = (HAIR[p.hair ?? "none"] ?? p.hair) as HairStyle, hairColor = p.hairColor ?? HAIRC[style] ?? "#3b2314";
  const outfit: Outfit = useMemo(() => ({
    skin, top: p.top ?? (p.backName ? "jersey" : p.hoodie ? "hoodie" : p.stripes ? "striped" : "tee"), shirt: p.shirt ?? "#2f6fd6", accent: p.accent ?? p.stripes ?? p.printColor ?? "#f2f2f2", print: p.print, printColor: p.printColor ?? "#f5d33a", backName: p.backName, backNumber: p.backNumber, backColor: p.backColor ?? "#e8c25a",
    bottom: p.bottom ?? (p.pantStripe ? "track" : "jeans"), pants: p.pants ?? "#2c3e66", pantStripe: p.pantStripe, shoes: p.shoes ?? "#1f1f25", tie: p.tie,
  }), [skin, p.top, p.backName, p.hoodie, p.stripes, p.shirt, p.accent, p.print, p.printColor, p.backNumber, p.backColor, p.bottom, p.pants, p.pantStripe, p.shoes, p.tie]);
  const G = useMemo(() => ({
    torso: partGeo("torso", outfit, "t", 2, 2, 1, 2, 0, 1),
    // arm picture runs from the shoulder (3.95) to the fingertips (2.0)
    armU: partGeo("arm", outfit, "u", 1, 1.17, 1, 1.95, 1 - 1.17 / 1.95, 1), armL: partGeo("arm", outfit, "l", 0.985, 1.3, 0.985, 1.95, 0, 1.3 / 1.95),
    legU: partGeo("leg", outfit, "u", 1, 1.217, 1, 2.0, 1 - 1.217 / 2, 1), legL: partGeo("leg", outfit, "l", 0.985, 1.4, 0.985, 2.0, 0, 1.4 / 2), at: getAtlas("torso", 2, 2, 1, outfit).tex, aa: getAtlas("arm", 1, 1.95, 1, outfit).tex, al: getAtlas("leg", 1, 2.0, 1, outfit).tex,
  }), [outfit]);
  const t = frozen ? 0 : time, wa = frozen ? 0 : walkAmount, idle = (1 - wa) * (1 - sit), S = Math.sin(walk), C = Math.cos(walk);
  // legs: thigh swing plus a knee that folds while the leg travels forwards
  const A = (run ? 0.98 : 0.62) * wa, K = (run ? 1.35 : 0.8) * wa; const thR = A * S + (run ? 0.12 * wa : 0), thL = -A * S + (run ? 0.12 * wa : 0); const knR = K * Math.pow(sat(C), 1.3) + (run ? 0.22 : 0.06) * wa, knL = K * Math.pow(sat(-C), 1.3) + (run ? 0.22 : 0.06) * wa;
  const hipR = thR * (1 - sit) + sit * 1.52, hipL = thL * (1 - sit) + sit * 1.52, kR = knR * (1 - sit) + sit * 1.5 * (1 - (p.legsOut ?? 0)), kL = knL * (1 - sit) + sit * 1.5 * (1 - (p.legsOut ?? 0));
  const reach = (f: number, k: number) => 0.822 * Math.cos(f) + 1.178 * Math.cos(f - k) + 0.32 * Math.abs(Math.sin(f - k)); const ground = Math.max(reach(hipR, kR), reach(hipL, kL)) - 2; const air = run ? 0.16 * wa * Math.pow(Math.abs(Math.sin(walk * 1 + 0.6)), 2) : 0;
  const bodyY = (sit > 0 ? -0.4 * sit : ground) + air; const breathe = Math.sin(t * 2.1) * 0.012 * idle; const twist = S * (run ? 0.16 : 0.09) * wa, roll = S * 0.03 * wa; const bodyLean = lean + (run ? 0.26 : 0.05) * wa + laugh * (-0.14 + Math.sin(t * 14) * 0.05); const shake = laugh * Math.sin(t * 28) * 0.04;
  const armA = (run ? 0.95 : 0.55) * wa; const aR = armA * S - armsForward * 1.35 - rightArmUp * 2.8 - Math.sin(t * 1.6) * 0.03 * idle - (phone ? 0.75 : 0), aL = -armA * S - armsForward * 1.35 - leftArmUp * 2.8 + Math.sin(t * 1.6) * 0.03 * idle;
  const eR = elbowR + (run ? 1.35 : 0.22) * wa + 0.07 * idle + (phone ? 1.05 : 0), eL = elbowL + (run ? 1.35 : 0.22) * wa + 0.07 * idle; const op = ghost > 0 ? 1 - ghost * 0.6 : 1, blink = !frozen && Math.floor(t * 9 + 5) % 31 === 0;
  const cloth = useContext(Cloth); const mat = (map: THREE.Texture) => <meshStandardMaterial map={map} bumpMap={cloth ? clothBump() : null} bumpScale={cloth ? 2.2 : 1} roughness={cloth ? 0.88 : 0.72} metalness={0} transparent={op < 1} opacity={op} />;
  const faceTex = getFaceTexture({ face, skin, blink, talk, glow: glowEyes, lashes: !!p.lashes, brows: p.brows ?? null, mustache: p.mustache ?? null, glasses: null, blush: !!p.blush, shine: !!p.shine, wrinkles: !!p.wrinkles });
  const arm = (s: 1 | -1, a: number, e: number, inn: number, hold: React.ReactNode, up: number) => (
    <group position={[s * 1.0, 1.763, 0]} rotation={[a, -s * inn, 0, "YXZ"]}><group rotation={[0, 0, s * (0.03 + armsOut * 1.25 + up * 0.12)]}>
      <mesh geometry={G.armU} position={[s * 0.5, -0.394, 0]}>{mat(G.aa)}</mesh>
      <group position={[s * 0.5, -0.728, 0]} rotation={[-e, 0, 0]}><mesh geometry={G.armL} position={[0, -0.385, 0]}>{mat(G.aa)}</mesh><group position={[0, -1.035, 0]}>{hold}</group></group>
    </group></group>);
  const leg = (s: 1 | -1, f: number, k: number, foot: React.ReactNode) => (
    <group position={[s * 0.5, 2, 0]} rotation={[-f, 0, 0]}><mesh geometry={G.legU} position={[0, -0.6085, 0]}>{mat(G.al)}</mesh><group position={[0, -0.822, 0]} rotation={[k, 0, 0]}><mesh geometry={G.legL} position={[0, -0.478, 0]}>{mat(G.al)}</mesh>{foot ? <group position={[0, -1.178, 0]}>{foot}</group> : null}</group></group>);
  return (
    <group position={[position[0], position[1] + (bodyY + lift) * scale, position[2]]} rotation={[0, rotationY, 0]} scale={scale}>
      {leg(-1, hipR, kR, p.footR)}{leg(1, hipL, kL, p.footL)}
      <group position={[0, 2, 0]} rotation={[bodyLean, twist, roll + shake]}>
        <group scale={[1, 1 + breathe, 1]}><mesh geometry={G.torso} position={[0, 1, 0]}>{mat(G.at)}</mesh><group position={[0, 1, 0]}>{p.chest}</group></group>
        {arm(-1, aR, eR, armInR, <>{phone ? <group position={[0, -0.12, 0.34]} rotation={[-0.5, 0, 0]}><Part size={[0.56, 0.95, 0.1]} color="#111114" /><mesh position={[0, 0, 0.056]}><planeGeometry args={[0.48, 0.84]} /><meshBasicMaterial color="#9fdcff" /></mesh></group> : null}{p.holdR}</>, rightArmUp)}
        {arm(1, aL, eL, armInL, p.holdL, leftArmUp)}
        <group position={[0, 2.0, 0]} rotation={[headTilt - bodyLean * 0.6, headTurn - twist * 0.6, headRoll]}><group position={[0, 0.5, 0]}>
          <mesh geometry={headGeometry()}><meshStandardMaterial map={faceTex} roughness={0.66} transparent={op < 1} opacity={op} emissive={glowEyes > 0 ? "#ff1d1d" : "#000"} emissiveIntensity={0} /></mesh>
          {style !== "none" ? <mesh geometry={hairGeometry(p.cap ? "buzz" : style, hairColor)}><meshStandardMaterial vertexColors roughness={0.5} side={THREE.DoubleSide} transparent={op < 1} opacity={op} /></mesh> : null}
          {p.cap ? <Cap color={p.cap} /> : null}{p.crown ? <Crown /> : null}{p.shades ? <Shades /> : null}{p.glasses ? <Glasses color={p.glasses} /> : null}{p.headphones ? <Headphones color={p.headphones} /> : null}{p.hat}
        </group></group>
      </group>
      {p.name && !p.noTag ? <NameTag text={p.name} color={p.nameColor ?? "#ffffff"} y={5.95} /> : null}
      {frozen ? <mesh position={[0, 2.7, 0]}><boxGeometry args={[4.4, 5.8, 1.8]} /><meshStandardMaterial color="#bfe8ff" transparent opacity={0.3} roughness={0.1} metalness={0.2} emissive="#5fb6ff" emissiveIntensity={0.35} depthWrite={false} /></mesh> : null}
    </group>
  );
};
