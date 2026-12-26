import { INK, TAU, blob, clamp, clamp01, glow, ribbon, rnd, smooth, solid } from "./base";
import type { Ctx, P, Tex } from "./base";

/* Dust, water, wind and weather. Everything is a function of the time, so every frame can be drawn on its own. */

export const puff = (c: Ctx, im: CanvasImageSource, x: number, y: number, r: number, a: number, q = 0, sx = 1) => {
  if (a <= 0.005 || r <= 0.5) return;
  c.save();
  c.globalAlpha *= clamp01(a);
  c.translate(x, y);
  c.rotate(q);
  c.scale(sx, 1);
  c.drawImage(im, -r, -r, r * 2, r * 2);
  c.restore();
};

/** Dust kicked up along a way: puffs stay where they were made, grow, rise and thin out; clods fly.
 *  at(e) = place on the screen, size and speed (0..1) at time e */
export const dust = (c: Ctx, tex: Tex, T: number, at: (e: number) => { x: number; y: number; s: number; v: number; dir: number }, o: { color?: string; life?: number; size?: number; clods?: boolean; seed?: number; every?: number } = {}) => {
  const { color = "#d8bf95", life = 0.95, size = 1, clods = true, seed = 0, every = 1 / 16 } = o;
  const n0 = Math.floor(T / every);
  for (let n = n0 - Math.ceil(life / every); n <= n0; n++) {
    const e = n * every;
    const a = T - e;
    if (a < 0 || a > life) continue;
    const p = at(e);
    if (p.v < 0.08) continue;
    const u = a / life;
    const k = rnd(n, 31 + seed);
    const im = tex.tint((`puff${n & 3}`) as "puff0", color);
    const r = p.s * size * (20 + 62 * Math.pow(u, 0.6) + 16 * k);
    puff(c, im, p.x - p.dir * p.s * (40 * k + 26 * u), p.y - p.s * (8 + 44 * u * (0.5 + k)), r, 0.62 * p.v * Math.pow(1 - u, 1.4) * Math.min(1, a / 0.05), k * 6 + u, 1.25);
    if (clods && a < 0.5 && n % 2 === 0) {
      for (let i = 0; i < 2; i++) {
        const vx = -p.dir * (90 + 190 * rnd(n, 40 + i)) * p.s;
        const vy = -(170 + 190 * rnd(n, 50 + i)) * p.s;
        const cx = p.x + vx * a;
        const cy = p.y + vy * a + 640 * p.s * a * a;
        if (cy > p.y + 4) continue;
        c.fillStyle = "#4b3520";
        c.beginPath();
        c.arc(cx, cy, p.s * (2.6 + 2.6 * rnd(n, 60 + i)), 0, TAU);
        c.fill();
      }
    }
  }
};

/** Something heavy hits the water at time 0. */
export const splash = (c: Ctx, tex: Tex, x: number, y: number, s: number, t: number, seed = 0) => {
  if (t < 0 || t > 1.3) return;
  c.save();
  c.lineCap = "round";
  for (const d of [0, 0.14, 0.3]) {
    const u = clamp01((t - d) / 0.95);
    if (u <= 0 || u >= 1) continue;
    c.strokeStyle = `rgba(232,247,255,${0.8 * (1 - u)})`;
    c.lineWidth = s * 7 * (1 - u) + 1;
    c.beginPath();
    c.ellipse(x, y, s * (24 + 150 * u), s * (8 + 44 * u), 0, 0, TAU);
    c.stroke();
  }
  const w = tex.tint("puff1", "#f2fbff");
  for (let i = 0; i < 7; i++) {
    const u = clamp01(t / 0.6);
    const q = -Math.PI / 2 + (i - 3) * 0.24;
    puff(c, w, x + Math.cos(q) * s * 100 * u, y + (Math.sin(q) * s * 150 * u + s * 120 * u * u), s * (20 + 38 * u), 0.85 * (1 - u), i, 0.8);
  }
  for (let i = 0; i < 26; i++) {
    const q = -Math.PI / 2 + (rnd(i, 3 + seed) - 0.5) * 1.9;
    const v = s * (240 + 330 * rnd(i, 4 + seed));
    const px = x + Math.cos(q) * v * t;
    const py = y + Math.sin(q) * v * t + 760 * s * t * t;
    if (py > y + 6 * s) continue;
    c.fillStyle = i % 3 ? "#eaf8ff" : "#a9d9f5";
    c.beginPath();
    c.ellipse(px, py, s * (3 + 5 * rnd(i, 5)), s * (4 + 7 * rnd(i, 6)), q, 0, TAU);
    c.fill();
  }
  c.restore();
};

/** little waves that run over a piece of sea: crests rise, travel and lie down again. area = where (screen), n = how many */
export const ripples = (c: Ctx, t: number, area: { x: number; y: number; rx: number; ry: number }, n: number, s: number, o: { rough?: number; dir?: number; seed?: number } = {}) => {
  const { rough = 0, dir = 1, seed = 0 } = o;
  c.save();
  c.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const life = 1.5 + rnd(i, 2 + seed);
    const cyc = t / life + rnd(i, 1 + seed);
    const k = Math.floor(cyc);
    const u = cyc - k;
    const q = rnd(i + k * 53, 3 + seed) * TAU;
    const d = Math.sqrt(rnd(i + k * 53, 4 + seed));
    const x = area.x + Math.cos(q) * d * area.rx + dir * (u - 0.5) * 80 * s * (1 + rough);
    const y = area.y + Math.sin(q) * d * area.ry;
    const L = s * (22 + 30 * rnd(i, 5)) * (1 + rough * 0.8);
    const a = Math.sin(Math.PI * u) * (0.5 - 0.12 * rough);
    const h = s * (5 + 7 * rough) * Math.sin(Math.PI * u);
    c.strokeStyle = `rgba(214,238,255,${a})`;
    c.lineWidth = s * (3 + 2 * rough);
    c.beginPath();
    c.moveTo(x - L, y + h * 0.5);
    c.quadraticCurveTo(x - L * 0.45, y - h, x, y);
    c.quadraticCurveTo(x + L * 0.45, y - h, x + L, y + h * 0.5);
    c.stroke();
  }
  c.restore();
};

/** One big sea: a dark-blue wall of water with a foaming, curling top. u = its life 0..1, dir = where it rolls */
export const bigWave = (c: Ctx, tex: Tex, x: number, y: number, w: number, h: number, dir: number, t: number, seed: number) => {
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  const k = Math.sin(t * 6 + seed) * 0.04;
  const face = blob([[-w, 6], [-w * 0.62, -h * 0.34], [-w * 0.16, -h * 0.84], [w * (0.24 + k), -h * 1.02], [w * (0.52 + k), -h * 0.80], [w * (0.50 + k), -h * 0.58], [w * 0.36, -h * 0.62], [w * 0.34, -h * 0.30], [w * 0.62, -h * 0.06], [w, 8], [0, 16]], 0.95);
  const g = c.createLinearGradient(0, -h, 0, 12);
  g.addColorStop(0, "#7fc4e4");
  g.addColorStop(0.28, "#2f7fb4");
  g.addColorStop(0.7, "#16406f");
  g.addColorStop(1, "rgba(14,36,72,0)");
  c.fillStyle = g;
  c.fill(face);
  c.save();
  c.clip(face);
  c.globalAlpha *= 0.55;
  c.drawImage(tex.foam, -w + ((t * 90 + seed * 77) % 120) - 120, -h * 1.05, w * 2 + 240, h * 1.5);
  c.globalAlpha /= 0.55;
  c.strokeStyle = "rgba(190,228,248,0.55)";
  c.lineWidth = Math.max(2, h * 0.035);
  for (let i = 1; i < 5; i++) {
    c.beginPath();
    c.moveTo(-w * (0.8 - i * 0.13), 4);
    c.quadraticCurveTo(-w * (0.2 - i * 0.05), -h * (0.75 - i * 0.1), w * (0.32 + i * 0.01), -h * (0.92 - i * 0.12));
    c.stroke();
  }
  c.restore();
  const lip = ribbon([[-w * 0.66, -h * 0.30], [-w * 0.2, -h * 0.80], [w * (0.2 + k), -h * 1.02], [w * (0.5 + k), -h * 0.86], [w * (0.52 + k), -h * 0.60]], h * 0.05, h * 0.18);
  c.fillStyle = "#f3fbff";
  c.fill(lip);
  const im = tex.tint("puff2", "#f3fbff");
  for (let i = 0; i < 7; i++) {
    const v = (t * 1.7 + rnd(i, seed)) % 1;
    puff(c, im, w * (0.16 + 0.42 * rnd(i, seed + 3)) + v * w * 0.35, -h * (1.0 - 0.22 * rnd(i, seed + 4)) - Math.sin(v * 3) * h * 0.22 + v * v * h * 0.4, h * (0.14 + 0.2 * v), 0.8 * (1 - v), i + v * 2);
  }
  c.restore();
};

/** The typhoon from above. It comes in over the map, turning against the clock like every storm north of the equator. */
export const cyclone = (c: Ctx, tex: Tex, x: number, y: number, R: number, t: number, a = 1) => {
  if (R < 4 || a <= 0) return;
  c.save();
  c.translate(x, y);
  c.globalAlpha *= a;
  glow(c, 14, 26, R * 1.12, R * 0.98, "rgba(4,10,30,1)", 0.72);
  c.scale(1, 0.88);
  c.save();
  c.rotate(-t * 3.4);
  c.scale(-1, 1);
  c.drawImage(tex.cyclone, -R, -R, R * 2, R * 2);
  c.restore();
  c.save();
  c.rotate(-t * 5.2 + 1);
  c.scale(-1, 1);
  c.globalAlpha *= 0.9;
  c.drawImage(tex.cirrus, -R * 1.16, -R * 1.16, R * 2.32, R * 2.32);
  c.restore();
  // light on one side, shade on the other: a tower of cloud, not a disc
  const g = c.createLinearGradient(-R * 0.7, -R * 0.8, R * 0.7, R * 0.8);
  g.addColorStop(0, "rgba(255,255,255,0.20)");
  g.addColorStop(0.5, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(6,12,36,0.42)");
  c.globalCompositeOperation = "source-atop";
  c.restore();
};

/** slanting rain in three depths, gusts bend it; drops burst on the ground */
export const rain = (c: Ctx, t: number, k: number, wind = 0.55) => {
  if (k <= 0.01) return;
  c.save();
  c.lineCap = "round";
  const gust = wind * (1 + 0.35 * Math.sin(t * 2.3) + 0.2 * Math.sin(t * 5.1 + 1));
  for (let i = 0; i < 230; i++) {
    const d = i % 3;
    const v = [1500, 2100, 2900][d];
    const L = [40, 70, 120][d];
    const Y = ((rnd(i, 1) * 2300 + t * v) % 2300) - 200;
    const X = ((rnd(i, 2) * 1900 + t * v * wind + 9.5e6) % 1900) - 400;
    c.strokeStyle = `rgba(206,226,250,${[0.26, 0.42, 0.5][d] * k})`;
    c.lineWidth = [2, 3, 4.4][d];
    c.beginPath();
    c.moveTo(X, Y);
    c.lineTo(X + L * gust, Y + L);
    c.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const cyc = t * 3.1 + rnd(i, 5);
    const n = Math.floor(cyc);
    const u = cyc - n;
    const x = rnd(i + n * 31, 6) * 1080;
    const y = 500 + rnd(i + n * 31, 7) * 1420;
    c.strokeStyle = `rgba(220,238,255,${0.55 * (1 - u) * k})`;
    c.lineWidth = 2.2;
    c.beginPath();
    c.ellipse(x, y, 5 + 20 * u, 2 + 7 * u, 0, 0, TAU);
    c.stroke();
    if (u < 0.45) {
      c.beginPath();
      c.moveTo(x - 7, y - 14 * u * 2);
      c.lineTo(x - 10, y - 8 - 22 * u);
      c.moveTo(x + 7, y - 14 * u * 2);
      c.lineTo(x + 11, y - 8 - 20 * u);
      c.stroke();
    }
  }
  c.restore();
};

/** the wind itself: torn mist, leaves and spray racing across the picture (dir +1 = to the right) */
export const gusts = (c: Ctx, tex: Tex, t: number, k: number, dir: 1 | -1 = -1) => {
  if (k <= 0.01) return;
  c.save();
  const im = tex.tint("puff3", "#cfe0f2");
  for (let i = 0; i < 16; i++) {
    const v = 1300 + 1200 * rnd(i, 3);
    const W = 2300;
    const p = ((rnd(i, 1) * W + t * v) % W) - 600;
    const x = dir > 0 ? p : 1080 - p;
    const y = 120 + rnd(i + Math.floor((rnd(i, 1) * W + t * v) / W) * 17, 2) * 1700 + Math.sin(p * 0.004 + i) * 50;
    puff(c, im, x, y, 46 + 60 * rnd(i, 4), 0.20 * k, 0, 4.4);
  }
  c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const v = 1700 + 900 * rnd(i, 13);
    const W = 2600;
    const p = ((rnd(i, 11) * W + t * v) % W) - 800;
    const y0 = 160 + rnd(i + Math.floor((rnd(i, 11) * W + t * v) / W) * 19, 12) * 1600;
    const pts: P[] = Array.from({ length: 9 }, (_, n) => {
      const q = p - n * 56;
      return [dir > 0 ? q : 1080 - q, y0 + Math.sin(q * 0.006 + i * 2) * 46];
    });
    c.fillStyle = `rgba(236,246,255,${0.34 * k})`;
    c.fill(ribbon(pts, 5, 0.5));
  }
  for (let i = 0; i < 18; i++) {
    const v = 900 + 900 * rnd(i, 23);
    const W = 1700;
    const p = ((rnd(i, 21) * W + t * v) % W) - 300;
    const x = dir > 0 ? p : 1080 - p;
    const y = 200 + rnd(i, 22) * 1500 + Math.sin(t * 5 + i * 3) * 60;
    c.save();
    c.globalAlpha *= 0.9 * k;
    c.translate(x, y);
    c.rotate(t * (8 + 6 * rnd(i, 24)) + i);
    c.scale(1, 0.3 + 0.7 * Math.abs(Math.sin(t * 9 + i)));
    c.fillStyle = i % 3 ? "#5f8a3c" : "#a9722c";
    c.strokeStyle = INK;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(-9, 0);
    c.quadraticCurveTo(0, -7, 9, 0);
    c.quadraticCurveTo(0, 7, -9, 0);
    c.fill();
    c.stroke();
    c.restore();
  }
  c.restore();
};

/** How bright the lightning is now, 0..1: two quick flickers per strike. */
export const flash = (t: number, strikes: number[]) =>
  strikes.reduce((m, s) => {
    const a = t - s;
    if (a < 0 || a > 0.42) return m;
    return Math.max(m, a < 0.07 ? 1 : a < 0.12 ? 0.25 : a < 0.17 ? 0.8 : 0.6 * (1 - (a - 0.17) / 0.25));
  }, 0);
/** a bolt from the cloud down to x1, y1: broken again and again at the middle, with side branches */
export const bolt = (c: Ctx, x0: number, y0: number, x1: number, y1: number, a: number, seed: number) => {
  if (a <= 0.02) return;
  const go = (A: P, B: P, w: number, sd: number, deep: number) => {
    let pts: P[] = [A, B];
    let amp = Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.17;
    for (let r = 0; r < 5; r++) {
      const next: P[] = [pts[0]];
      for (let i = 1; i < pts.length; i++) {
        const [p, q] = [pts[i - 1], pts[i]];
        const o = (rnd(i + r * 41, sd) - 0.5) * 2 * amp;
        const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
        next.push([(p[0] + q[0]) / 2 - ((q[1] - p[1]) / d) * o, (p[1] + q[1]) / 2 + ((q[0] - p[0]) / d) * o], q);
      }
      pts = next;
      amp *= 0.54;
    }
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    for (const [col, lw] of [[`rgba(120,170,255,${0.22 * a})`, w * 8], [`rgba(170,205,255,${0.55 * a})`, w * 3], [`rgba(255,255,255,${a})`, w]] as const) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.stroke();
    }
    if (deep > 0)
      for (const i of [7, 12, 18, 24]) {
        const s = rnd(i, sd + 5) < 0.5 ? -1 : 1;
        go(pts[i], [pts[i][0] + s * (90 + 190 * rnd(i, sd + 7)), pts[i][1] + 110 + 170 * rnd(i, sd + 6)], w * 0.42, sd + i * 7, deep - 1);
      }
  };
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  go([x0, y0], [x1, y1], 5, seed, 1);
  c.restore();
};

/** Dark cloud that rolls in over the top of the picture. k = 0 outside .. 1 fully in */
export const stormSky = (c: Ctx, tex: Tex, t: number, k: number, lightning = 0, from: 1 | -1 = 1) => {
  if (k <= 0.005) return;
  const im = tex.stormbank;
  const W = 2500;
  const H = (W * im.height) / im.width;
  c.save();
  for (const [v, y, s, a] of [[70, -300, 1.0, 1], [150, -470, 1.15, 1]] as const) {
    const off = (((t * v) % W) + W) % W;
    // it slides in from the side it comes from, and down
    const x0 = from * (1 - k) * 1700 - off;
    c.globalAlpha = a;
    for (let i = -1; i < 3; i++) c.drawImage(im, x0 + i * W * s, y - (1 - k) * 260, W * s + 1, H * s);
  }
  if (lightning > 0) glow(c, 640, 140, 760, 420, "rgba(190,214,255,1)", 0.75 * lightning);
  c.restore();
};

/** Snow blown off the peaks and falling flakes */
export const snow = (c: Ctx, t: number, k: number, wind = 0.5) => {
  if (k <= 0.01) return;
  c.save();
  for (let i = 0; i < 130; i++) {
    const d = i % 3;
    const v = [130, 210, 330][d];
    const Y = ((rnd(i, 1) * 2100 + t * v) % 2100) - 90;
    const X = ((rnd(i, 2) * 1400 + t * v * wind * 1.4 + Math.sin(t * 1.7 + i) * 26 + 1e5) % 1400) - 160;
    c.fillStyle = `rgba(255,255,255,${[0.5, 0.75, 0.92][d] * k})`;
    c.beginPath();
    c.arc(X, Y, [2.6, 4.2, 6.4][d], 0, TAU);
    c.fill();
  }
  c.restore();
};

/** A pine on the shore that the wind bends (bend: + = to the right) */
export const pine = (c: Ctx, x: number, y: number, s: number, bend: number, t: number, seed = 0) => {
  const shake = Math.abs(bend) * Math.sin(t * 13 + seed) * 0.05;
  const q = (u: number) => (bend + shake) * Math.pow(u, 1.5);
  const H = 210;
  const at = (u: number): P => [x + Math.sin(q(u)) * H * u * s, y - Math.cos(q(u)) * H * u * s];
  const trunk = Array.from({ length: 7 }, (_, i) => at(i / 6));
  glow(c, x, y + 2, 60 * s, 14 * s, "rgba(4,4,14,1)", 0.5);
  solid(c, [ribbon(trunk, 20 * s, 6 * s)], "#6b4526", 4 * s);
  for (const [u, w, col] of [[0.46, 78, "#1f5a37"], [0.66, 64, "#28704a"], [0.84, 48, "#34875a"], [1.0, 32, "#419c69"]] as const) {
    const p = at(u);
    const a = q(u);
    const sw = Math.sin(t * 15 + u * 5 + seed) * 5 * Math.abs(bend);
    const pts: P[] = [];
    for (let i = 0; i < 12; i++) {
      const g = (i / 12) * TAU;
      const rr = 1 + (i % 2 ? 0.16 : -0.06);
      const ex = Math.cos(g) * w * rr + bend * 36 * (Math.cos(g) * Math.sign(bend) > 0 ? 1 : 0.2) + sw;
      const ey = Math.sin(g) * w * 0.40 * rr;
      pts.push([p[0] + (ex * Math.cos(a) - ey * Math.sin(a)) * s, p[1] + (ex * Math.sin(a) + ey * Math.cos(a)) * s]);
    }
    solid(c, [blob(pts)], col, 4 * s);
    glow(c, p[0] - 12 * s, p[1] - 10 * s, w * 0.7 * s, w * 0.24 * s, "rgba(190,240,170,1)", 0.32);
  }
};
export { clamp, smooth };
