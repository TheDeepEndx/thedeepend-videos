import { INK, TAU, blob, capsule, glow, ik, lerp, mixHex, ribbon, rnd, rot, smooth, solid } from "./base";
import type { Ctx, P } from "./base";
import { miniBall } from "./mini";
import type { Mini } from "./mini";

/* A war elephant from bones, looking right, feet on y = 0, shoulder at 205. It ambles like a real one: near hind, near fore, far
 * hind, far fore, at least two feet on the ground; shoulders and hips roll, ears flap, the trunk swings, the skin is creased. */
export type ElephantPose = {
  phase: number;
  /** 0 standing .. 1 walking */
  walk: number;
  t: number;
  /** 0..1 trunk up, trumpeting */
  trumpet?: number;
  /** soldiers in the tower */
  crew?: Mini[];
  tower?: boolean;
  seed?: number;
};
export const ELEPHANT_BEATS = [0, 0.25, 0.5, 0.75];
const foot = (ph: number) => {
  const p = ((ph % 1) + 1) % 1;
  const duty = 0.62;
  if (p < duty) return { x: lerp(46, -46, p / duty), y: 0, bend: 0 };
  const u = (p - duty) / (1 - duty);
  const e = u * u * (3 - 2 * u);
  return { x: lerp(-46, 46, e), y: Math.sin(Math.PI * Math.pow(u, 0.8)) * 26, bend: Math.sin(Math.PI * u) };
};

export const drawElephant = (c: Ctx, x: number, y: number, s: number, dir: number, o: ElephantPose) => {
  const { phase, walk, t, trumpet = 0, seed = 0 } = o;
  const f = phase * TAU;
  const W = 4.8;
  const skin = { hi: "#b9b5b2", mid: "#8d8a8b", lo: "#5a585e", far: "#4a484f" };
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  const bob = -Math.abs(Math.sin(f)) * 6 * walk - Math.sin(t * 1.7 + seed) * 1.2 * (1 - walk);
  const pitch = Math.sin(f * 2 + 0.6) * 0.018 * walk - trumpet * 0.05;
  const B = (p: P): P => {
    const q = rot(p, pitch, [-20, -120]);
    return [q[0] + Math.sin(f) * 3 * walk, q[1] + bob];
  };
  const leg = (i: number, hx: number, hy: number, front: boolean, far: boolean) => {
    const g = foot(phase - ELEPHANT_BEATS[i]);
    const w = Math.sin(t * 0.8 + i * 2 + seed) * 2 * (1 - walk);
    const ft: P = [hx + lerp(front ? 2 : -4, g.x, walk) + w, -g.y * walk];
    const top = B([hx, hy]);
    const L = 0 - hy;
    const { j, e } = ik(top, [ft[0], ft[1] - 14], L * 0.50, L * 0.44, front ? -1 : 1);
    const lift = g.bend * walk;
    const sole: P = [e[0] - lift * 5, e[1] + 14];
    const parts = [capsule(top, j, front ? 33 : 38, 23), capsule(j, e, 22.5, 20)];
    const pad = blob([[sole[0] - 24, sole[1] - 16], [sole[0] - 23, sole[1] - 3], [sole[0] - 14, sole[1] + 1], [sole[0] + 16, sole[1] + 1], [sole[0] + 26, sole[1] - 3], [sole[0] + 22, sole[1] - 18]], 0.7);
    return { parts: [...parts, pad], sole, j, e, far };
  };
  const LH = leg(0, -78, -118, false, false);
  const LF = leg(1, 66, -122, true, false);
  const RH = leg(2, -58, -118, false, true);
  const RF = leg(3, 86, -122, true, true);
  const nails = (l: typeof LH, col: string) => {
    for (const k of [2, 12, 21]) {
      c.fillStyle = col;
      c.strokeStyle = INK;
      c.lineWidth = 1.6;
      c.beginPath();
      c.ellipse(l.sole[0] + k, l.sole[1] - 4, 4.6, 5.4, 0, Math.PI, TAU);
      c.closePath();
      c.fill();
      c.stroke();
    }
  };
  // far legs and tail
  solid(c, [...RH.parts, ...RF.parts], skin.far, W);
  nails(RH, "#8f8a80");
  nails(RF, "#8f8a80");
  const tq = Math.sin(f * 0.5 + seed) * 0.18 * walk + Math.sin(t * 1.6 + seed) * 0.14;
  const td = B([-122, -150]);
  const tl: P[] = Array.from({ length: 6 }, (_, k) => {
    const u = k / 5;
    return [td[0] - 10 * u - Math.sin(tq * (1 + u)) * 78 * u, td[1] + 78 * u];
  });
  solid(c, [ribbon(tl, 11, 6)], skin.lo, W * 0.8);
  const te = tl[5];
  solid(c, [blob([[te[0] - 6, te[1] - 4], [te[0] - 10, te[1] + 14], [te[0] - 2, te[1] + 26], [te[0] + 7, te[1] + 12], [te[0] + 5, te[1] - 4]])], "#2a282c", W * 0.6);

  // body and near legs, one silhouette
  const body = blob([B([-122, -150]), B([-112, -186]), B([-78, -208]), B([-24, -218]), B([32, -214]), B([72, -204]), B([104, -180]), B([112, -140]), B([98, -104]), B([54, -84]), B([-8, -78]), B([-62, -88]), B([-104, -104]), B([-122, -126])], 1);
  const g = c.createLinearGradient(0, -240, 0, 0);
  g.addColorStop(0, skin.hi);
  g.addColorStop(0.45, skin.mid);
  g.addColorStop(0.8, skin.lo);
  g.addColorStop(1, "#4b4950");
  const near = [...LH.parts, ...LF.parts];
  solid(c, [...near, body], g, W);
  const all = new Path2D();
  [body, ...near].forEach((p) => all.addPath(p));
  c.save();
  c.clip(all);
  const a1 = B([-74, -168]);
  const a2 = B([58, -170]);
  const a3 = B([-10, -84]);
  const a4 = B([-10, -200]);
  glow(c, a1[0], a1[1], 46, 40, "rgba(255,250,240,1)", 0.30);
  glow(c, a2[0], a2[1], 38, 46, "rgba(255,250,240,1)", 0.24);
  glow(c, a4[0], a4[1], 90, 20, "rgba(255,250,240,1)", 0.3);
  glow(c, a3[0], a3[1], 96, 26, "rgba(14,10,20,1)", 0.48);
  // creases in the hide
  c.strokeStyle = "rgba(40,36,46,0.45)";
  c.lineWidth = 1.8;
  c.lineCap = "round";
  for (const l of [LH, LF]) {
    for (let i = 0; i < 7; i++) {
      const u = 0.12 + i * 0.13;
      const p: P = u < 0.5 ? [lerp(l.parts ? B([l === LH ? -78 : 66, -118])[0] : 0, l.j[0], u * 2), lerp(B([0, -118])[1], l.j[1], u * 2)] : [lerp(l.j[0], l.e[0], u * 2 - 1), lerp(l.j[1], l.e[1], u * 2 - 1)];
      const w = 15 - Math.abs(u - 0.5) * 10;
      c.beginPath();
      c.moveTo(p[0] - w, p[1] + rnd(i, 3) * 4);
      c.quadraticCurveTo(p[0], p[1] + 6, p[0] + w * 0.8, p[1] - rnd(i, 4) * 3);
      c.stroke();
    }
  }
  for (let i = 0; i < 6; i++) {
    const p = B([-106 + i * 8 + rnd(i, 5) * 6, -176 + i * 12]);
    c.beginPath();
    c.moveTo(p[0], p[1]);
    c.quadraticCurveTo(p[0] + 6, p[1] + 14, p[0] + 1, p[1] + 26);
    c.stroke();
  }
  c.restore();
  nails(LH, "#d8d0c0");
  nails(LF, "#d8d0c0");

  // cloth: hangs and swings with the walk
  const sw = Math.sin(f + 0.8) * 7 * walk;
  const hem = (u: number): P => {
    const q = B([lerp(-66, 74, u), -104 + 8 * Math.sin(Math.PI * u) + Math.sin(u * 9 + f) * 3 * walk]);
    return [q[0] + sw, q[1]];
  };
  const cloth = new Path2D();
  cloth.moveTo(...B([-58, -211]));
  cloth.quadraticCurveTo(...B([6, -224]), ...B([66, -207]));
  cloth.quadraticCurveTo(...B([76, -160]), ...hem(1));
  for (let i = 9; i >= 0; i--) cloth.lineTo(...hem(i / 10));
  cloth.quadraticCurveTo(...B([-74, -160]), ...B([-58, -211]));
  cloth.closePath();
  const cg = c.createLinearGradient(-60, 0, 76, 0);
  cg.addColorStop(0, "#4b1d7e");
  cg.addColorStop(0.45, "#7e3cc2");
  cg.addColorStop(1, "#54228c");
  solid(c, [cloth], cg, 3.8);
  c.save();
  c.clip(cloth);
  c.strokeStyle = "#f0c04a";
  c.lineWidth = 15;
  c.stroke(cloth);
  c.strokeStyle = "#a8761f";
  c.lineWidth = 3;
  c.stroke(cloth);
  const em = B([6 + sw * 0.5, -154]);
  c.fillStyle = "#f0c04a";
  c.beginPath();
  c.arc(em[0], em[1], 17, 0, TAU);
  c.fill();
  c.fillStyle = "#6a2fa8";
  c.beginPath();
  c.arc(em[0] + 7, em[1] - 3, 13, 0, TAU);
  c.fill();
  c.strokeStyle = "rgba(20,4,40,0.35)";
  c.lineWidth = 3;
  for (const u of [0.2, 0.42, 0.66, 0.86]) {
    c.beginPath();
    c.moveTo(...B([lerp(-50, 60, u), -200]));
    c.quadraticCurveTo(...B([lerp(-60, 68, u), -160]), ...hem(u));
    c.stroke();
  }
  c.restore();
  for (let i = 0; i <= 10; i++) {
    const h = hem(i / 10);
    const h2: P = [h[0] + sw * 0.5, h[1] + 13];
    solid(c, [capsule(h, h2, 2.2, 3.6)], "#f0c04a", 1.8);
  }

  // tower with its crew
  if (o.tower !== false) {
    const lean = pitch + Math.sin(f + 0.4) * 0.03 * walk;
    const T0 = B([4, -212]);
    const T = (p: P): P => {
      const q = rot(p, lean);
      return [T0[0] + q[0], T0[1] + q[1]];
    };
    (o.crew ?? []).forEach((m, i) => {
      const p = T([-17 + i * 34, -84 + Math.sin(f * 2 + i) * 2 * walk]);
      miniBall(c, p[0], p[1], 27, { ...m, t });
    });
    const tw = new Path2D();
    const pts: P[] = [T([-46, 4]), T([-50, -58])];
    for (let i = 0; i < 4; i++) {
      const a = -50 + i * 28;
      pts.push(T([a, -72]), T([a + 14, -72]), T([a + 14, -60]), T([Math.min(50, a + 28), -60]));
    }
    pts.push(T([50, -58]), T([46, 4]));
    pts.forEach((q, i) => (i ? tw.lineTo(...q) : tw.moveTo(...q)));
    tw.closePath();
    const wg = c.createLinearGradient(-46, 0, 54, 0);
    wg.addColorStop(0, "#b07a3e");
    wg.addColorStop(0.35, "#94602c");
    wg.addColorStop(1, "#5f3a18");
    solid(c, [tw], wg, 3.8);
    c.save();
    c.clip(tw);
    c.strokeStyle = "rgba(48,24,8,0.6)";
    c.lineWidth = 2.4;
    for (const yy of [-44, -29, -14]) {
      c.beginPath();
      c.moveTo(...T([-54, yy]));
      c.lineTo(...T([54, yy]));
      c.stroke();
    }
    c.restore();
    for (const xx of [-27, 27]) {
      const p = T([xx, -26]);
      solid(c, [blob([[p[0] - 15, p[1]], [p[0], p[1] - 16], [p[0] + 15, p[1]], [p[0], p[1] + 16]], 1)], "#f0c04a", 3);
      solid(c, [blob([[p[0] - 8, p[1]], [p[0], p[1] - 9], [p[0] + 8, p[1]], [p[0], p[1] + 9]], 1)], "#7e3cc2", 1.5);
    }
    c.strokeStyle = INK;
    c.lineWidth = 8;
    c.beginPath();
    c.moveTo(...T([-34, 0]));
    c.lineTo(...B([-46, -96]));
    c.moveTo(...T([36, 0]));
    c.lineTo(...B([50, -96]));
    c.stroke();
    c.strokeStyle = "#a9763a";
    c.lineWidth = 4;
    c.stroke();
  }

  // ---- head
  const nod = Math.sin(f * 2 - 0.5) * 0.045 * walk + Math.sin(t * 1.1 + seed) * 0.02 - trumpet * 0.28;
  const hb = B([104, -172]);
  const hd = (p: P): P => {
    const q = rot(p, nod);
    return [hb[0] + q[0], hb[1] + q[1]];
  };
  // trunk: a chain that swings, or curls up to trumpet
  const N = 13;
  const seg = 12.6;
  const tk: P[] = [hd([62, 16])];
  let q = nod + 1.28;
  for (let i = 1; i <= N; i++) {
    const u = i / N;
    const swing = Math.sin(f - u * 2.6 + 0.6) * 0.075 * walk + Math.sin(t * 1.5 - u * 2.4 + seed) * 0.05;
    const hang = u < 0.55 ? 0.045 : -0.20 * smooth(0.5, 1, u);
    const raise = u < 0.35 ? -0.42 : -0.17;
    q += lerp(hang + swing, raise + Math.sin(t * 14 - i) * 0.02, trumpet);
    tk.push([tk[i - 1][0] + Math.cos(q) * seg, tk[i - 1][1] + Math.sin(q) * seg]);
  }
  const trunk = ribbon(tk, 47, 15, 0.8);
  const skull = blob([hd([-26, -30]), hd([-4, -58]), hd([26, -62]), hd([54, -44]), hd([72, -12]), hd([82, 14]), hd([72, 34]), hd([46, 40]), hd([28, 52]), hd([4, 50]), hd([-18, 30])], 1);
  // far tusk
  const tusk = (k: number, len: number) => ribbon([hd([54, 34 + k]), hd([78, 52 + k]), hd([106, 54 + k]), hd([106 + len, 34 + k])], 17, 3);
  solid(c, [tusk(-6, 18)], "#d8ccae", W * 0.8);
  const hg = c.createLinearGradient(0, hb[1] - 66, 0, hb[1] + 150);
  hg.addColorStop(0, "#c2beba");
  hg.addColorStop(0.35, "#918d8e");
  hg.addColorStop(1, "#626068");
  solid(c, [trunk, skull], hg, W);
  const hAll = new Path2D();
  hAll.addPath(trunk);
  hAll.addPath(skull);
  c.save();
  c.clip(hAll);
  const fo = hd([34, -34]);
  glow(c, fo[0], fo[1], 38, 28, "rgba(255,250,240,1)", 0.34);
  const jw = hd([14, 46]);
  glow(c, jw[0], jw[1], 44, 18, "rgba(14,10,20,1)", 0.42);
  c.strokeStyle = "rgba(40,36,46,0.55)";
  c.lineWidth = 2;
  for (let i = 1; i < N; i++) {
    for (const h of [0, 0.5]) {
      const a = tk[i];
      const b = tk[Math.min(N, i + 1)];
      const p: P = [lerp(a[0], b[0], h), lerp(a[1], b[1], h)];
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const w = lerp(23, 7, Math.pow(i / N, 0.8));
      c.beginPath();
      c.moveTo(p[0] - Math.sin(d) * w, p[1] + Math.cos(d) * w);
      c.quadraticCurveTo(p[0] + Math.cos(d) * 5, p[1] + Math.sin(d) * 5, p[0] + Math.sin(d) * w * 0.3, p[1] - Math.cos(d) * w * 0.3);
      c.stroke();
    }
    // lit side
  }
  c.restore();
  // mouth, near tusk with gold rings
  solid(c, [tusk(4, 26)], "#f6ecd2", W * 0.85);
  const tg = [hd([72, 52]), hd([90, 58])];
  tg.forEach((p) => solid(c, [capsule([p[0] - 1.5, p[1] - 6], [p[0] + 1.5, p[1] + 7], 2.6, 2.6)], "#f0c04a", 1.4));
  // gold headpiece
  const plate = blob([hd([4, -57]), hd([26, -62]), hd([52, -45]), hd([68, -16]), hd([72, 6]), hd([60, 2]), hd([50, -20]), hd([30, -38]), hd([8, -44])], 0.8);
  const pg = c.createLinearGradient(hd([10, -60])[0], 0, hd([72, 0])[0], 0);
  pg.addColorStop(0, "#ffe39a");
  pg.addColorStop(1, "#b97f1c");
  solid(c, [plate], pg, 3.4);
  const gem = hd([48, -36]);
  solid(c, [blob([[gem[0] - 6, gem[1]], [gem[0], gem[1] - 7], [gem[0] + 6, gem[1]], [gem[0], gem[1] + 7]])], "#8a2be2", 2);
  // eye with lids and lashes
  const ey = hd([42, -4]);
  c.save();
  c.translate(...ey);
  c.rotate(nod);
  c.fillStyle = "rgba(50,44,52,0.6)";
  c.beginPath();
  c.ellipse(0, 1, 13, 11, 0, 0, TAU);
  c.fill();
  c.fillStyle = "#f7f0e2";
  c.strokeStyle = INK;
  c.lineWidth = 2.4;
  c.beginPath();
  c.ellipse(0, 0, 8.4, 6.4, 0.12, 0, TAU);
  c.fill();
  c.stroke();
  c.fillStyle = "#3a1d0c";
  c.beginPath();
  c.arc(2, 0.4, 4.4, 0, TAU);
  c.fill();
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(3.4, -1.2, 1.4, 0, TAU);
  c.fill();
  c.lineWidth = 4;
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(-10, -5);
  c.quadraticCurveTo(0, -12, 11, -3);
  c.stroke();
  c.restore();
  // near ear: a big sheet hinged at the front edge that flaps and ripples
  const flap = 0.5 + 0.5 * Math.sin(t * lerp(2.1, 4.2, walk) + seed * 2 + Math.sin(t * 0.9) * 0.8);
  const open = lerp(0.72 + 0.28 * flap, 1.16, trumpet);
  const E = (px: number, py: number): P => {
    const u = -px / 86;
    const rip = Math.sin(t * 4.2 - u * 2.6 + py * 0.02 + seed) * 6 * u;
    return hd([14 + px * open, py + rip - trumpet * 14 * u]);
  };
  const ear = blob([E(0, -42), E(-26, -62), E(-62, -58), E(-86, -30), E(-84, 8), E(-66, 44), E(-44, 68), E(-26, 52), E(-14, 24), E(-2, 6)], 1);
  const eg = c.createLinearGradient(hd([14, 0])[0], 0, hd([-76, 0])[0], 0);
  eg.addColorStop(0, "#7a767a");
  eg.addColorStop(0.5, "#9d999a");
  eg.addColorStop(1, mixHex("#74707a", "#c9b0ae", 0.35 + 0.3 * flap));
  solid(c, [ear], eg, W);
  c.save();
  c.clip(ear);
  c.strokeStyle = "rgba(46,40,52,0.5)";
  c.lineWidth = 2.4;
  for (const [yy, b] of [[-40, -8], [-16, 0], [8, 10], [34, 18]] as const) {
    c.beginPath();
    c.moveTo(...E(-8, yy * 0.5));
    c.quadraticCurveTo(...E(-40, yy + b), ...E(-78, yy * 1.2));
    c.stroke();
  }
  const ei = E(-34, -8);
  glow(c, ei[0], ei[1], 30, 44, "rgba(255,226,220,1)", 0.16);
  c.restore();
  c.restore();
  return { back: [x + (4 + Math.sin(f) * 3 * walk) * s * dir, y + (-212 + bob) * s] as P };
};
