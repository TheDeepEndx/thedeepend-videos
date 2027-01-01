import { INK, TAU, blob, capsule, clamp01, glow, lerp, rnd, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import { embers, flames, smoke } from "./fire";
import { puff } from "./fx";

/* Props of the Great Northern War video: a king's throne that can be carried away, wheat fields that burn, a blizzard, a flag on a
 * pole, an apple. Everything is a function of the time. */

/** Gold throne with red velvet. (x, y) = the ground between its feet; one unit = 1 px at scale 1, 290 high; the seat is 96 above the
 *  ground. lift = how far it is off the ground (then its two poles show). */
export const SEAT = 96;
export const drawThrone = (c: Ctx, x: number, y: number, s: number, o: { lean?: number; lift?: number; poles?: number; t: number }) => {
  const { lean = 0, lift = 0, poles = 0, t } = o;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  glow(c, 0, 2, 120, 26, "rgba(4,4,14,1)", 0.62 / (1 + lift / 60));
  c.translate(0, -lift);
  c.rotate(lean);
  const gold = c.createLinearGradient(-90, 0, 90, 0);
  gold.addColorStop(0, "#a86f16");
  gold.addColorStop(0.35, "#ffe794");
  gold.addColorStop(0.6, "#e9b23c");
  gold.addColorStop(1, "#96600f");
  const velvet = c.createLinearGradient(-60, -250, 50, -60);
  velvet.addColorStop(0, "#e23a41");
  velvet.addColorStop(0.5, "#b3161c");
  velvet.addColorStop(1, "#740a10");
  if (poles > 0) {
    const L = 210 * poles;
    solid(c, [capsule([-L, -58], [L, -58], 7, 7)], "#8a5626", 4);
    solid(c, [capsule([-L - 4, -58], [-L + 10, -58], 9, 9), capsule([L - 10, -58], [L + 4, -58], 9, 9)], gold, 3.4);
  }
  // back: a tall arched frame with balls on its corners and a crown on top
  const back = blob([[-78, -70], [-84, -170], [-78, -232], [-40, -250], [0, -272], [40, -250], [78, -232], [84, -170], [78, -70]], 0.7);
  solid(c, [back], gold, 5);
  const pad = blob([[-58, -84], [-63, -170], [-57, -214], [-28, -228], [0, -244], [28, -228], [57, -214], [63, -170], [58, -84]], 0.7);
  solid(c, [pad], velvet, 3.6);
  c.save();
  c.clip(pad);
  c.strokeStyle = "rgba(70,0,6,0.55)";
  c.lineWidth = 3;
  for (let i = -4; i < 6; i++) {
    c.beginPath();
    c.moveTo(-90 + i * 36, -250);
    c.lineTo(90 + i * 36, -70);
    c.moveTo(90 - i * 36, -250);
    c.lineTo(-90 - i * 36, -70);
    c.stroke();
  }
  for (let r = 0; r < 5; r++)
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = "#ffd97a";
      c.beginPath();
      c.arc(i * 36 + (r % 2 ? 18 : 0), -232 + r * 36, 4.4, 0, TAU);
      c.fill();
    }
  glow(c, -24, -200, 50, 60, "rgba(255,190,180,1)", 0.4);
  c.restore();
  solid(c, [blob([[-91, -244], [-77, -258], [-63, -244], [-77, -230]], 1), blob([[63, -244], [77, -258], [91, -244], [77, -230]], 1)], gold, 4);
  {
    const p = new Path2D();
    p.moveTo(-34, -262);
    p.lineTo(-42, -300);
    p.lineTo(-18, -284);
    p.lineTo(0, -312);
    p.lineTo(18, -284);
    p.lineTo(42, -300);
    p.lineTo(34, -262);
    p.quadraticCurveTo(0, -276, -34, -262);
    p.closePath();
    solid(c, [p], gold, 4);
    for (const [px, py] of [[-42, -302], [0, -314], [42, -302]]) solid(c, [capsule([px, py], [px + 0.1, py], 5.4, 5.4)], "#ffffff", 2.4);
  }
  // legs and box
  solid(c, [capsule([-72, -52], [-76, -8], 10, 7), capsule([72, -52], [76, -8], 10, 7)], gold, 4);
  solid(c, [blob([[-86, -78], [86, -78], [86, -46], [-86, -46]], 0.16)], gold, 4.4);
  c.fillStyle = "#b3161c";
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.ellipse(i * 32, -62, 8, 6, 0, 0, TAU);
    c.fill();
  }
  // cushion
  solid(c, [blob([[-74, -100], [0, -108], [74, -100], [80, -86], [70, -74], [0, -70], [-70, -74], [-80, -86]], 0.9)], velvet, 4);
  for (const sd of [-1, 1]) {
    c.strokeStyle = "#ffd97a";
    c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(sd * (76 + i * 3), -82);
      c.lineTo(sd * (80 + i * 4) + Math.sin(t * 9 + i) * 2, -64);
      c.stroke();
    }
  }
  // arms
  for (const sd of [-1, 1]) {
    solid(c, [capsule([sd * 84, -84], [sd * 86, -132], 7, 7)], gold, 4);
    solid(c, [capsule([sd * 78, -146], [sd * 96, -130], 10, 12)], gold, 4);
    c.fillStyle = "#c79025";
    c.beginPath();
    c.arc(sd * 95, -131, 4.6, 0, TAU);
    c.fill();
  }
  c.restore();
};

/** A field of ripe wheat. fire < 0 = not burning yet, else the seconds since it was set on fire: the flames run over it from the right,
 *  behind them black stubble is left. w = half its width. */
export const drawField = (c: Ctx, tex: Tex, x: number, y: number, w: number, t: number, fire: number, seed: number, part: "ground" | "all" = "all", haze = 1) => {
  const h = w * 0.34;
  const RUN = 0.62;
  const front = fire < 0 ? 1.1 : lerp(1.1, -0.15, clamp01(fire / RUN)); // left of it (in 0..1 from the left) is still wheat
  const edge = blob(Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * TAU;
    const k = 0.94 + 0.12 * rnd(i, seed);
    return [x + Math.cos(a) * w * 1.06 * k * (1 + 0.1 * Math.abs(Math.sin(2 * a))), y + Math.sin(a) * h * 1.2 * k * (1 + 0.16 * Math.abs(Math.sin(2 * a)))] as P;
  }));
  const g = c.createLinearGradient(x - w, 0, x + w, 0);
  const u = clamp01(front);
  const [soil, ash] = ["#a8791f", "#1b1512"];
  g.addColorStop(0, u > 0.01 ? soil : ash);
  g.addColorStop(Math.max(0, u - 0.05), u > 0.01 ? soil : ash);
  g.addColorStop(Math.min(1, u + 0.05), u > 0.99 ? soil : ash);
  g.addColorStop(1, u > 0.99 ? soil : ash);
  solid(c, [edge], g, w * 0.018);
  if (part === "ground") return;
  const s = w / 110;
  for (let j = 0; j < 5; j++) {
    const v = j / 4;
    const ry = y - h * 0.92 + v * h * 1.9;
    const half = w * Math.sqrt(Math.max(0, 1 - Math.pow((v - 0.5) * 1.72, 2)));
    const n = Math.max(3, Math.round((half / w) * 17));
    for (const ink of [true, false]) {
      for (let i = 0; i < n; i++) {
        const q = n > 1 ? i / (n - 1) : 0.5;
        const px = x - half + 2 * half * q + (rnd(i + j * 20, seed + 1) - 0.5) * 8 * s;
        const pos = (px - x + w) / (2 * w);
        const wheat = pos < front;
        const H = s * (wheat ? 44 + 12 * rnd(i + j * 20, seed + 2) : 9 + 7 * rnd(i + j * 20, seed + 2));
        const sway = wheat ? (Math.sin(t * 2.6 + px * 0.02 + j) * 5 + 3 * Math.sin(t * 5.3 + i)) * s : 3 * s * (rnd(i, seed + 5) - 0.5);
        c.lineCap = "round";
        c.strokeStyle = ink ? INK : wheat ? "#e2ad33" : "#3a2c24";
        c.lineWidth = (wheat ? 3 : 4) * s + (ink ? 4 * s : 0);
        c.beginPath();
        c.moveTo(px, ry);
        c.quadraticCurveTo(px + sway * 0.3, ry - H * 0.6, px + sway, ry - H);
        c.stroke();
        if (wheat) {
          c.fillStyle = ink ? INK : i % 3 ? "#ffd25a" : "#f7bf3c";
          c.save();
          c.translate(px + sway * 1.15, ry - H - 6 * s);
          c.rotate(sway * 0.03);
          c.beginPath();
          c.ellipse(0, 0, (ink ? 7 : 4.8) * s, (ink ? 14.6 : 12) * s, 0, 0, TAU);
          c.fill();
          if (!ink) {
            c.strokeStyle = "rgba(150,92,10,0.8)";
            c.lineWidth = 1.5 * s;
            for (const dy of [-6, -1, 4]) {
              c.beginPath();
              c.moveTo(-4 * s, (dy - 2) * s);
              c.lineTo(0, dy * s);
              c.lineTo(4 * s, (dy - 2) * s);
              c.stroke();
            }
          }
          c.restore();
        }
      }
    }
  }
  if (fire >= 0) {
    const x0 = Math.max(x - w, x - w + 2 * w * Math.min(1, front));
    const grown = clamp01(fire / 0.25);
    const late = clamp01((fire - 2.2) / 3.5);
    const k = grown * (1 - 0.5 * late);
    smoke(c, tex, x + w * 0.2, y - 20 * s, s * 1.15, t, k * 0.9 * haze, seed, 0.5);
    if (x + w - x0 > 20 * s) {
      flames(c, x0, x + w, (q) => y - h * 0.5 + 6 * s * Math.sin(q * 9 + seed), 84 * s, t, k * 0.85, { n: 8, seed: seed + 3, wind: 0.5 });
      flames(c, x0, x + w * 0.9, (q) => y + h * 0.55 + 5 * s * Math.sin(q * 7 + seed), 100 * s, t, k, { n: 7, seed: seed + 7, wind: 0.5 });
    }
    embers(c, x, y - 30 * s, w * 1.8, s, t, k, seed, 0.6);
  }
};

/** a snowstorm that drives from left to right (k 0..1): fog, streaks and thick flakes */
export const blizzard = (c: Ctx, tex: Tex, t: number, k: number) => {
  if (k <= 0.01) return;
  c.save();
  const fog = tex.tint("puff3", "#f2f8ff");
  for (let i = 0; i < 20; i++) {
    const v = 900 + 900 * rnd(i, 3);
    const W = 2500;
    const run = rnd(i, 1) * W + t * v;
    const x = (run % W) - 700;
    const y = 120 + rnd(i + Math.floor(run / W) * 17, 2) * 1740 + Math.sin(x * 0.005 + i) * 60;
    puff(c, fog, x, y, 90 + 130 * rnd(i, 4), 0.3 * k, 0, 3.4);
  }
  c.lineCap = "round";
  // three depths: far fine flakes, middle ones, big soft ones close to the camera; each one wobbles and drives to the right and down
  for (let i = 0; i < 420; i++) {
    const d = i % 7 === 0 ? 2 : i % 2;
    const v = [820, 1250, 1900][d] * (0.75 + 0.5 * rnd(i, 7));
    const W = 1600;
    const run = rnd(i, 8) * W + t * v;
    const x = (run % W) - 260;
    const lap = Math.floor(run / W);
    const y = rnd(i + lap * 31, 9) * 2200 - 260 + x * (0.2 + 0.16 * rnd(i, 11)) + Math.sin(t * (3 + 3 * rnd(i, 12)) + i) * 26;
    const r = [3.4, 5.6, 11][d] * (0.7 + 0.7 * rnd(i, 13));
    const a = [0.7, 0.9, 0.72][d] * clamp01(k * 1.3 - rnd(i, 5) * 0.3);
    const L = r * (1.2 + 2.2 * rnd(i, 14));
    c.strokeStyle = `rgba(255,255,255,${a})`;
    c.lineWidth = r * 2;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - L, y - L * 0.3);
    c.stroke();
  }
  c.restore();
};

/** A flag on a pole that flies in the wind. (x, y) = foot of the pole; fall 0..1 = it is knocked over (to the left) */
export const drawFlag = (c: Ctx, x: number, y: number, s: number, t: number, nation: "sweden" | "russia", up = 1, fall = 0) => {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.rotate(-1.5 * fall);
  solid(c, [capsule([0, 0], [0, -150], 4.4, 3.4)], "#8a5626", 3.4);
  solid(c, [capsule([0, -155], [0.1, -155], 6.5, 6.5)], "#ffd23f", 3);
  const [w, h] = [104, 64];
  const top = lerp(-70, -148, up);
  const pt = (u: number, v: number): P => [4 + u * w * (1 - 0.04 * Math.sin(t * 8 - u * 5)), top + v * h + Math.sin(t * 8 - u * 5.6) * 11 * u + 6 * u];
  const cell = (u0: number, u1: number, v0: number, v1: number) => {
    const p = new Path2D();
    const n = 9;
    for (let i = 0; i <= n; i++) p.lineTo(...pt(lerp(u0, u1, i / n), v0));
    for (let i = n; i >= 0; i--) p.lineTo(...pt(lerp(u0, u1, i / n), v1));
    p.closePath();
    return p;
  };
  solid(c, [cell(0, 1, 0, 1)], nation === "sweden" ? "#1169ad" : "#ffffff", 3.6);
  if (nation === "sweden") {
    c.fillStyle = "#fecc00";
    c.fill(cell(0.3, 0.47, 0, 1));
    c.fill(cell(0, 1, 0.38, 0.62));
  } else {
    c.fillStyle = "#1f4fae";
    c.fill(cell(0, 1, 0.34, 0.67));
    c.fillStyle = "#d52b1e";
    c.fill(cell(0, 1, 0.67, 1));
  }
  for (let i = 1; i < 6; i++) {
    c.fillStyle = Math.cos(t * 8 - (i / 6) * 5.6) > 0 ? "rgba(255,255,255,0.13)" : "rgba(6,8,30,0.16)";
    c.fill(cell(i / 6 - 0.08, i / 6 + 0.08, 0, 1));
  }
  c.restore();
};

/** an apple; eaten = only the core is left */
export const drawApple = (c: Ctx, x: number, y: number, r: number, q: number, eaten = false) => {
  c.save();
  c.translate(x, y);
  c.rotate(q);
  const w = r * 0.13;
  solid(c, [capsule([0, -r * 0.8], [r * 0.16, -r * 1.36], r * 0.09, r * 0.07)], "#6b4324", w);
  if (!eaten) {
    solid(c, [blob([[0, -r * 0.72], [r * 0.62, -r * 0.92], [r * 1.02, -r * 0.3], [r * 0.8, r * 0.62], [r * 0.28, r * 0.96], [0, r * 0.84], [-r * 0.28, r * 0.96], [-r * 0.8, r * 0.62], [-r * 1.02, -r * 0.3], [-r * 0.62, -r * 0.92]], 0.95)], "#e02a2f", w);
    glow(c, -r * 0.4, -r * 0.34, r * 0.4, r * 0.34, "rgba(255,220,210,1)", 0.85);
  } else {
    solid(c, [blob([[-r * 0.66, -r * 0.84], [0, -r * 0.7], [r * 0.66, -r * 0.84], [r * 0.34, -r * 0.3], [r * 0.2, 0], [r * 0.34, r * 0.34], [r * 0.6, r * 0.86], [0, r * 0.78], [-r * 0.6, r * 0.86], [-r * 0.34, r * 0.34], [-r * 0.2, 0], [-r * 0.34, -r * 0.3]], 0.9)], "#fff0c8", w);
    c.fillStyle = "#4b2a14";
    for (const sd of [-1, 1]) {
      c.beginPath();
      c.ellipse(sd * r * 0.08, sd * r * 0.06, r * 0.07, r * 0.14, 0, 0, TAU);
      c.fill();
    }
  }
  solid(c, [blob([[r * 0.14, -r * 1.14], [r * 0.5, -r * 1.42], [r * 0.86, -r * 1.3], [r * 0.5, -r * 1.06]], 1)], "#57a63a", w * 0.8);
  c.restore();
};
