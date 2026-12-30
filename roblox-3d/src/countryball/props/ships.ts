import { INK, TAU, blob, capsule, clamp01, glow, lerp, ribbon, rnd, smooth, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import { miniBall } from "./mini";
import type { Mini } from "./mini";
import { puff } from "./fx";

/* Ships float: y = 0 is the water, the hull goes under it and is cut off by the moving surface; they pitch and heave on the swell,
 * throw a bow wave, drag a wake, and in a storm heel over and really go down. They look right (dir = -1: left). */
export type ShipPose = {
  t: number;
  /** 0..1 way on: bow wave, wake, full sails, oars */
  speed: number;
  /** 0 calm .. 1 storm */
  rough?: number;
  /** extra heel in radians (capsizing) */
  heel?: number;
  /** 0..1 how far it has gone down */
  sink?: number;
  seed?: number;
  flag?: string;
  crew?: Mini[];
  /** draws something standing on the deck (the horse), in ship units */
  cargo?: (c: Ctx) => void;
  /** no wake, foam or shadow (when only the masts of a ship are drawn, behind a ball that stands in it) */
  dry?: boolean;
};
const surface = (t: number, seed: number, rough: number) => (x: number) => Math.sin(x * 0.035 - t * 3.1 + seed) * (3 + 9 * rough) + Math.sin(x * 0.08 + t * 2.3 + seed * 2) * (1.4 + 3 * rough);

export const afloat = (c: Ctx, tex: Tex, x: number, y: number, s: number, dir: number, o: ShipPose, half: number, paint: (c: Ctx) => void) => {
  const { t, speed, rough = 0, heel = 0, sink = 0, seed = 0 } = o;
  const w = surface(t, seed, rough);
  const heave = w(0) * 0.8 + Math.sin(t * 1.9 + seed) * (3 + 14 * rough);
  const q = Math.sin(t * 1.7 + seed * 1.7) * (0.03 + 0.16 * rough) - speed * 0.025 + heel;
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  // wake: foam that stays behind and spreads
  const foam = tex.tint("puff0", "#e6f5ff");
  if (speed > 0.03 && sink < 0.6 && !o.dry)
    for (let i = 0; i < 10; i++) {
      const u = (i + ((t * 3.2 + rnd(i, seed)) % 1)) / 10;
      puff(c, foam, -half * 0.9 - u * 150 * speed, 5 + Math.sin(i * 2.4) * 9 * u, 12 + 24 * u, 0.5 * speed * (1 - u), i, 2.1);
    }
  if (!o.dry) glow(c, 0, 12, half * 1.15, 24, "rgba(4,10,28,1)", 0.42 * (1 - sink));
  c.save();
  // everything below the surface is under water
  const cut = new Path2D();
  cut.moveTo(-half * 2.6, -900);
  for (let i = -26; i <= 26; i++) cut.lineTo((i / 26) * half * 2.6, w((i / 26) * half * 2.6) + 4);
  cut.lineTo(half * 2.6, -900);
  cut.closePath();
  c.clip(cut);
  c.translate(0, heave + sink * 230);
  c.rotate(q);
  paint(c);
  c.restore();
  // foam along the hull
  const wet = clamp01(1 - sink * 1.2);
  if (wet > 0 && !o.dry) {
    const L = half * lerp(1.02, 0.8, clamp01(Math.abs(q)));
    const pts: P[] = Array.from({ length: 15 }, (_, i) => {
      const u = i / 14;
      const px = lerp(-L, L, u);
      return [px, w(px) + 4 + Math.sin(t * 7 + i * 1.7 + seed) * 1.6];
    });
    c.fillStyle = `rgba(236,248,255,${0.88 * wet})`;
    c.fill(ribbon(pts, 5 + 3 * speed + 5 * rough, 8 + 7 * speed + 5 * rough));
    // bow wave
    const b = clamp01(speed + rough * 0.6);
    const im = tex.tint("puff2", "#f3fbff");
    for (let i = 0; i < 6; i++) {
      const v = (t * 2.6 + rnd(i, 7 + seed)) % 1;
      puff(c, im, half * 0.93 + v * 26 - v * v * 40, w(half) + 2 - Math.sin(v * 2.8) * 34 * b, (9 + 17 * v) * (0.5 + b), 0.85 * b * (1 - v), i + v);
    }
  }
  if (sink > 0.05 && sink < 1 && !o.dry) {
    // boiling water where it goes down
    const im = tex.tint("puff1", "#eef9ff");
    for (let i = 0; i < 10; i++) {
      const v = (t * 1.9 + rnd(i, 17 + seed)) % 1;
      puff(c, im, (rnd(i, 18 + seed) - 0.5) * half * 1.7, 6 - v * 40, 16 + 26 * v, 0.75 * Math.sin(Math.PI * Math.min(1, sink * 1.05)) * (1 - v), i);
    }
  }
  c.restore();
};

/** banner in the wind */
export const banner = (c: Ctx, x: number, y: number, L: number, h: number, color: string, t: number, seed: number, wind: number) => {
  const up: P[] = [];
  const dn: P[] = [];
  for (let i = 0; i <= 8; i++) {
    const u = i / 8;
    const wv = Math.sin(t * (9 + 8 * wind) - u * 6 + seed) * 5 * u * (1 + wind);
    up.push([x - u * L, y + wv - h * 0.5 * (1 - u * 0.35)]);
    dn.unshift([x - u * L, y + wv + h * 0.5 * (1 - u * 0.35)]);
  }
  const p = new Path2D();
  [...up, ...dn].forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q)));
  p.closePath();
  solid(c, [p], color, 2.6);
};

/** A war junk: high stern, planked hull, two or three battened sails that fill and strain. */
export const drawJunk = (c: Ctx, tex: Tex, x: number, y: number, s: number, dir: number, o: ShipPose) => {
  const { t, speed, rough = 0, seed = 0, flag = "#1f63b8" } = o;
  const half = 112;
  afloat(c, tex, x, y, s, dir, o, half, (k) => {
    const W = 4.6;
    const sail = (mx: number, base: number, w: number, h: number, sd: number) => {
      const fill = lerp(0.35, 1, clamp01(speed + rough * 0.6)) * (1 + 0.12 * Math.sin(t * 2.2 + sd + seed)) + rough * 0.22 * Math.sin(t * 15 + sd);
      const lean = 0.03 * Math.sin(t * 1.8 + sd);
      solid(k, [capsule([mx, base + 16], [mx + lean * h, base - h - 20], 4.6, 3)], "#5a3616", 2.6);
      const edge = (u: number, v: number): P => {
        // u: 0 back edge .. 1 front edge, v: 0 foot .. 1 head
        const belly = Math.sin(Math.PI * clamp01(u * 0.9 + 0.05)) * 17 * fill * Math.sin(Math.PI * (0.16 + 0.72 * v));
        const fl = rough * Math.sin(t * 21 + v * 7 + sd) * 5 * (1 - u);
        return [mx - w * 0.44 + u * w * lerp(1.0, 0.86, v) + belly + fl * 0.6, base - 6 - v * h - (u - 0.5) * lerp(6, 30, v) * -1 + (1 - u) * v * -16];
      };
      const p = new Path2D();
      p.moveTo(...edge(0, 0));
      for (let i = 1; i <= 8; i++) p.lineTo(...edge(0, i / 8));
      for (let i = 1; i <= 6; i++) p.lineTo(...edge(i / 6, 1));
      for (let i = 7; i >= 0; i--) p.lineTo(...edge(1, i / 8));
      for (let i = 5; i >= 1; i--) p.lineTo(...edge(i / 6, 0));
      p.closePath();
      const g = k.createLinearGradient(mx - w * 0.5, 0, mx + w * 0.7, 0);
      g.addColorStop(0, "#d9bf8a");
      g.addColorStop(0.55, "#f7ebc8");
      g.addColorStop(1, "#b9965c");
      solid(k, [p], g, W * 0.85);
      k.save();
      k.clip(p);
      k.lineCap = "round";
      for (let b = 1; b < 6; b++) {
        k.strokeStyle = "rgba(110,66,24,0.9)";
        k.lineWidth = 3;
        k.beginPath();
        k.moveTo(...edge(0, b / 6));
        for (let i = 1; i <= 6; i++) k.lineTo(...edge(i / 6, b / 6));
        k.stroke();
        k.strokeStyle = "rgba(120,84,40,0.25)";
        k.lineWidth = 7;
        k.stroke();
      }
      k.restore();
    };
    sail(-44, -40, 70, 92, 1);
    sail(26, -34, 92, 134, 2);
    banner(k, 30, -196, 54, 20, flag, t, seed, rough + speed * 0.4);
    // crew behind the rail
    (o.crew ?? []).forEach((m, i) => miniBall(k, [-84, 66, 6][i] ?? 0, [-66, -44, -40][i] ?? -40, 13.5, { ...m, t }));
    o.cargo?.(k);
    // hull
    const hull = blob([[-116, -62], [-106, -20], [-86, 18], [-40, 34], [30, 34], [78, 18], [104, -14], [122, -46], [92, -34], [40, -26], [-30, -26], [-70, -34], [-86, -56]], 0.72);
    const g = k.createLinearGradient(0, -60, 0, 30);
    g.addColorStop(0, "#b26c31");
    g.addColorStop(0.5, "#7f4319");
    g.addColorStop(1, "#3c1d0a");
    solid(k, [hull], g, W);
    k.save();
    k.clip(hull);
    k.strokeStyle = "rgba(38,16,4,0.62)";
    k.lineWidth = 2.2;
    for (let i = 0; i < 5; i++) {
      k.beginPath();
      k.moveTo(-120, -44 + i * 13);
      k.quadraticCurveTo(0, -14 + i * 12, 124, -36 + i * 13);
      k.stroke();
    }
    k.strokeStyle = "#e0b050";
    k.lineWidth = 5;
    k.beginPath();
    k.moveTo(-114, -46);
    k.quadraticCurveTo(-4, -8, 122, -38);
    k.stroke();
    glow(k, 0, -20, 110, 12, "rgba(255,220,160,1)", 0.35);
    k.restore();
    // stern house and shields
    solid(k, [blob([[-112, -62], [-110, -84], [-78, -80], [-74, -40], [-96, -44]], 0.5)], "#8d2f22", 3.4);
    for (let i = 0; i < 4; i++) {
      const sx = -30 + i * 27;
      solid(k, [capsule([sx, -20], [sx, -20], 8.4, 8.4)], i % 2 ? flag : "#c4272f", 2.6);
      k.fillStyle = "#f0c04a";
      k.beginPath();
      k.arc(sx, -20, 2.8, 0, TAU);
      k.fill();
    }
  });
};

/** A Roman war galley: ram, eye, curved stern, a full bank of oars that pull together, a square sail with the eagle. */
export const drawGalley = (c: Ctx, tex: Tex, x: number, y: number, s: number, dir: number, o: ShipPose & { part?: "all" | "back" | "front"; bare?: boolean }) => {
  const { t, speed, seed = 0, part = "all" } = o;
  const half = 158;
  const stroke = t * 4.6 + seed; // one pull = 2 pi
  afloat(c, tex, x, y, s, dir, part === "front" ? { ...o, speed: o.speed } : o, half, (k) => {
    const W = 5;
    if (part !== "front") {
      if (!o.bare) {
        const b = 12 + 9 * speed + 4 * Math.sin(t * 2.1 + seed);
        solid(k, [capsule([0, -10], [2, -196], 6, 4)], "#5a3616", 3);
        const sail = new Path2D();
        sail.moveTo(-68, -182);
        sail.quadraticCurveTo(0, -190, 68, -182);
        sail.quadraticCurveTo(72 + b * 1.6, -128, 58 + b * 0.8, -70);
        sail.quadraticCurveTo(b * 0.8, -56 + 3 * Math.sin(t * 4), -58 + b * 0.8, -70);
        sail.quadraticCurveTo(-58 + b * 1.6, -128, -68, -182);
        sail.closePath();
        const g = k.createLinearGradient(-70, 0, 88, 0);
        g.addColorStop(0, "#8e1218");
        g.addColorStop(0.5, "#d8343a");
        g.addColorStop(1, "#86131a");
        solid(k, [sail], g, W);
        k.save();
        k.clip(sail);
        k.strokeStyle = "rgba(60,4,8,0.4)";
        k.lineWidth = 3;
        for (let i = -2; i <= 2; i++) {
          k.beginPath();
          k.moveTo(i * 28, -188);
          k.quadraticCurveTo(i * 28 + b * 1.4, -128, i * 25 + b * 0.8, -64);
          k.stroke();
        }
        k.restore();
        const ex = b * 1.1;
        const eagle = new Path2D();
        const pts: P[] = [[0, -160], [8, -148], [22, -158], [44, -164], [38, -142], [22, -128], [12, -122], [16, -100], [0, -108], [-16, -100], [-12, -122], [-22, -128], [-38, -142], [-44, -164], [-22, -158], [-8, -148]];
        pts.forEach((q, i) => (i ? eagle.lineTo(q[0] + ex, q[1]) : eagle.moveTo(q[0] + ex, q[1])));
        eagle.closePath();
        solid(k, [eagle], "#f2c24a", 2.4);
        solid(k, [capsule([-76, -184], [76, -184], 5, 5)], "#7a4a20", 3);
        banner(k, 2, -206, 46, 16, "#f2c24a", t, seed, speed * 0.5);
      }
      (o.crew ?? []).forEach((m, i) => miniBall(k, [-92, 86, -58, 54][i] ?? 0, -40, 17, { ...m, t }));
      o.cargo?.(k);
    }
    // stern ornament and hull
    if (part !== "front") solid(k, [ribbon([[-128, -10], [-156, -40], [-160, -78], [-138, -104], [-118, -98]], 18, 5)], "#d9a53a", 3.6);
    const hull = blob([[-150, -34], [-140, 4], [-104, 30], [60, 32], [120, 22], [176, 12], [148, -2], [138, -30], [120, -24], [40, -18], [-60, -18], [-120, -24]], 0.7);
    const g = k.createLinearGradient(0, -34, 0, 30);
    g.addColorStop(0, "#b9682f");
    g.addColorStop(0.45, "#84421a");
    g.addColorStop(1, "#3c1a0a");
    solid(k, [hull], g, W);
    k.save();
    k.clip(hull);
    k.fillStyle = "#b3161c";
    k.fillRect(-170, -12, 360, 9);
    k.fillStyle = "#f2c24a";
    k.fillRect(-170, -16, 360, 4);
    k.strokeStyle = "rgba(38,16,4,0.6)";
    k.lineWidth = 2.2;
    for (const yy of [6, 16]) {
      k.beginPath();
      k.moveTo(-150, yy);
      k.quadraticCurveTo(0, yy + 8, 160, yy - 2);
      k.stroke();
    }
    k.restore();
    // shields on the rail
    for (let i = 0; i < 9; i++) solid(k, [capsule([-104 + i * 25, -27], [-104 + i * 25, -19], 8, 8)], i % 2 ? "#b3161c" : "#d9a53a", 2.4);
    // painted eye, bronze ram
    solid(k, [blob([[140, 4], [186, 8], [188, 14], [140, 20]], 0.5)], "#c98f2c", 3);
    k.fillStyle = "#fff";
    k.strokeStyle = INK;
    k.lineWidth = 3;
    k.beginPath();
    k.ellipse(118, -2, 12, 8, 0, 0, TAU);
    k.fill();
    k.stroke();
    k.fillStyle = INK;
    k.beginPath();
    k.arc(121, -2, 4.4, 0, TAU);
    k.fill();
  });
  // oars: in, pull, out, swing back; every blade that goes in throws water
  if (part === "back" || (o.sink ?? 0) > 0.2) return;
  c.save();
  c.translate(x, y + Math.sin(t * 1.9 + seed) * 2.4 * s);
  c.scale(s * dir, s);
  const im = tex.tint("puff3", "#f3fbff");
  for (let i = 0; i < 11; i++) {
    const a = stroke - i * 0.10;
    const sweep = Math.cos(a); // +1 forward .. -1 back
    const inWater = Math.sin(a) > 0;
    const px = -96 + i * 20;
    const go = speed > 0.03 ? 1 : 0.15;
    const bx = px + 14 + sweep * 24 * go;
    const by = (inWater ? 20 : 20 - 17 * Math.sin(-a)) * 1;
    c.lineCap = "round";
    c.strokeStyle = INK;
    c.lineWidth = 7.4;
    c.beginPath();
    c.moveTo(px, -4);
    c.lineTo(bx, by);
    c.stroke();
    c.strokeStyle = "#d9b070";
    c.lineWidth = 3.8;
    c.stroke();
    solid(c, [capsule([lerp(px, bx, 0.86), lerp(-4, by, 0.86)], [bx, by], 3.6, 4.6)], "#caa062", 1.8);
    if (inWater) {
      const u = (a % Math.PI) / Math.PI;
      puff(c, im, bx + 4, by + 4, 8 + 9 * Math.abs(u), 0.7 * go * Math.sin(a), i, 1.5);
    }
  }
  c.restore();
};

/** What is left of a ship: planks, a barrel, a torn sail, floating and turning. */
export const wreckage = (c: Ctx, tex: Tex, x: number, y: number, s: number, t: number, kind: number, seed: number) => {
  const w = surface(t, seed, 0.3);
  c.save();
  c.translate(x + Math.sin(t * 0.7 + seed) * 8 * s, y + w(0) * s);
  c.scale(s, s);
  glow(c, 0, 8, 78, 16, "rgba(4,10,28,1)", 0.4);
  c.save();
  const cut = new Path2D();
  cut.moveTo(-160, -300);
  for (let i = -10; i <= 10; i++) cut.lineTo(i * 16, w(i * 16) + 7);
  cut.lineTo(160, -300);
  cut.closePath();
  c.clip(cut);
  c.rotate(Math.sin(t * 1.6 + seed) * 0.12 + (rnd(seed, 2) - 0.5) * 0.5);
  if (kind === 0) {
    solid(c, [capsule([-66, 2], [54, -10], 8, 6)], "#9a5a28", 4);
    solid(c, [capsule([-40, 12], [70, 8], 7, 7)], "#74401a", 4);
  } else if (kind === 1) {
    solid(c, [capsule([-10, 10], [34, -92], 5, 3.4)], "#5a3616", 3.4);
    const f = Math.sin(t * 6 + seed) * 5;
    solid(c, [blob([[-4, -12], [22, -84], [66 + f, -62], [58 + f, -38], [74 + f * 1.6, -20], [40 + f, -6]], 0.6)], "#e8d6a8", 4);
    solid(c, [capsule([-60, 8], [48, 4], 9, 7)], "#8a4c20", 4);
  } else {
    solid(c, [blob([[-24, -16], [24, -16], [30, 2], [24, 20], [-24, 20], [-30, 2]], 0.6)], "#8f5524", 4);
    c.strokeStyle = "#3a2110";
    c.lineWidth = 4;
    for (const k of [-14, 14]) {
      c.beginPath();
      c.moveTo(k, -18);
      c.lineTo(k * 1.15, 20);
      c.stroke();
    }
  }
  c.restore();
  c.fillStyle = "rgba(236,248,255,0.8)";
  c.fill(ribbon(Array.from({ length: 11 }, (_, i) => [-74 + i * 14.8, w(-74 + i * 14.8) + 7] as P), 3, 5));
  c.restore();
};
export { smooth };
