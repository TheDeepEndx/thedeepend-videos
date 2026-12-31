import { INK, TAU, blob, capsule, clamp, clamp01, glow, lerp, rnd, smooth, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import { puff } from "./fx";
import { miniBall } from "./mini";
import type { Mini } from "./mini";
import { world } from "./track";
import type { LL, Lens } from "./track";

/* Steam trains of 1870 on their own track across the map, and a gas balloon. A train is a chain of cars on ONE curve: every car sits
 * on its own part of the track with its own slope, the wheels and rods turn with the ground that is covered, the steam stays where it
 * was let out. One unit = 1 map pixel at zoom 1 times the train's size k. y = 0 is the top of the rails. */

/* ---------- the track ---------- */
export type Track = { len: number; at: (s: number) => { x: number; y: number; q: number } };
/** smooth curve through map places; s = map pixels from its start */
export const track = (pts: LL[]): Track => {
  const w = pts.map(world);
  const X: number[] = [];
  const Y: number[] = [];
  const S: number[] = [];
  const n = w.length;
  let s = 0;
  for (let i = 0; i < n - 1; i++) {
    const [a, b, c, d] = [w[Math.max(0, i - 1)], w[i], w[i + 1], w[Math.min(n - 1, i + 2)]];
    for (let j = i ? 1 : 0; j <= 40; j++) {
      const u = j / 40;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u);
      const [x, y] = [f(0), f(1)];
      if (X.length) s += Math.hypot(x - X[X.length - 1], y - Y[Y.length - 1]);
      X.push(x);
      Y.push(y);
      S.push(s);
    }
  }
  return {
    len: s,
    at: (v) => {
      let lo = 0;
      let hi = S.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (S[m] <= v) lo = m;
        else hi = m;
      }
      const u = (v - S[lo]) / (S[hi] - S[lo] || 1); // beyond the ends: straight on
      return { x: lerp(X[lo], X[hi], u), y: lerp(Y[lo], Y[hi], u), q: Math.atan2(Y[hi] - Y[lo], X[hi] - X[lo]) };
    },
  };
};
/** the place on the track closest to this map x */
export const sAt = (tr: Track, lon: number) => {
  const x = world([lon, 0])[0];
  let best = 0;
  let d = 1e9;
  for (let s = 0; s <= tr.len; s += 4) {
    const e = Math.abs(tr.at(s).x - x);
    if (e < d) [best, d] = [s, e];
  }
  return best;
};

export type Car = { kind: "loco" | "tender" | "flat" | "wagon"; crew?: Mini[]; color?: string };
const LEN: Record<Car["kind"], number> = { loco: 214, tender: 78, flat: 206, wagon: 190 };
const GAP = 12;
export type Train = {
  tr: Track;
  /** where the front buffer is (map pixels along the track) at these times; smooth in between, straight speed at the ends */
  keys: { t: number; s: number }[];
  k: number;
  cars: Car[];
  from: number;
  to: number;
  seed: number;
};
export const front = (tn: Train, T: number) => {
  const q = tn.keys;
  const v = (i: number) => (q[i + 1].s - q[i].s) / (q[i + 1].t - q[i].t);
  const m = (i: number) => (i === 0 ? v(0) : i === q.length - 1 ? v(q.length - 2) : v(i - 1) * v(i) <= 0 ? 0 : (2 * v(i - 1) * v(i)) / (v(i - 1) + v(i)));
  if (T <= q[0].t) return q[0].s + m(0) * (T - q[0].t);
  const l = q.length - 1;
  if (T >= q[l].t) return q[l].s + m(l) * (T - q[l].t);
  let i = 0;
  while (T > q[i + 1].t) i++;
  const d = q[i + 1].t - q[i].t;
  const u = (T - q[i].t) / d;
  const [u2, u3] = [u * u, u * u * u];
  return (2 * u3 - 3 * u2 + 1) * q[i].s + (u3 - 2 * u2 + u) * d * m(i) + (-2 * u3 + 3 * u2) * q[i + 1].s + (u3 - u2) * d * m(i + 1);
};
export const speed = (tn: Train, T: number) => (front(tn, T + 0.02) - front(tn, T - 0.02)) / 0.04;
/** middle of car i, in units from the front buffer */
const mid = (cars: Car[], i: number) => cars.slice(0, i).reduce((m, c) => m + LEN[c.kind] + GAP, 0) + LEN[cars[i].kind] / 2;
/** a seat on car i: map place of a point (x along the car towards the front, h over the rails) */
export const seat = (tn: Train, i: number, x: number, h: number, T: number) => {
  const p = tn.tr.at(front(tn, T) - (mid(tn.cars, i) - x) * tn.k);
  const up = Math.cos(p.q) < 0 ? 1 : -1; // over the car, also when it runs to the left
  const jog = Math.sin(T * 23 + tn.seed) * 1.6 * clamp01(Math.abs(speed(tn, T)) / 200);
  return { x: p.x - Math.sin(p.q) * up * (h + jog) * tn.k, y: p.y + Math.cos(p.q) * up * (h + jog) * tn.k, q: Math.cos(p.q) < 0 ? p.q - Math.PI * Math.sign(p.q || 1) : p.q };
};

const wheel = (c: Ctx, x: number, r: number, a: number, spokes: number, rim = "#c8362c") => {
  c.save();
  c.translate(x, -r);
  c.fillStyle = INK;
  c.beginPath();
  c.arc(0, 0, r + 2.6, 0, TAU);
  c.fill();
  c.strokeStyle = "#8e99a8";
  c.lineWidth = r * 0.13;
  c.beginPath();
  c.arc(0, 0, r * 0.95, 0, TAU);
  c.stroke();
  c.strokeStyle = rim;
  c.lineWidth = r * 0.2;
  c.beginPath();
  c.arc(0, 0, r * 0.78, 0, TAU);
  c.stroke();
  c.rotate(a);
  c.lineWidth = r * 0.13;
  c.beginPath();
  for (let i = 0; i < spokes; i++) {
    c.moveTo(0, 0);
    c.lineTo(Math.cos((i / spokes) * TAU) * r * 0.74, Math.sin((i / spokes) * TAU) * r * 0.74);
  }
  c.stroke();
  c.fillStyle = "#e9c04a";
  c.beginPath();
  c.arc(0, 0, r * 0.2, 0, TAU);
  c.fill();
  c.restore();
};
const box = (x0: number, y0: number, x1: number, y1: number, r = 4) => {
  const p = new Path2D();
  p.roundRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0), Math.abs(y1 - y0), r);
  return p;
};
const metal = (c: Ctx, y0: number, y1: number, a: string, b: string, d: string) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, a);
  g.addColorStop(0.28, b);
  g.addColorStop(1, d);
  return g;
};
const BRASS = ["#ffe9a0", "#e9b93c", "#8a5a12"] as const;

/** one car, middle at x = 0, looks right */
const drawCar = (c: Ctx, car: Car, roll: number, T: number, seed: number) => {
  const W = 4;
  const L = LEN[car.kind];
  const h = L / 2;
  if (car.kind === "loco") {
    const crank = roll / 33;
    // frame, buffer beam, cow catcher
    solid(c, [box(-h + 2, -46, h - 10, -30)], "#7e1f1a", W);
    solid(c, [box(h - 16, -56, h - 6, -26, 2)], "#c8362c", W);
    solid(c, [box(h - 8, -48, h + 4, -40, 4)], "#b9c2cf", W * 0.8);
    solid(c, [new Path2D(`M ${h - 14} -26 L ${h + 14} -4 L ${h - 22} -4 Z`)], "#c8362c", W);
    c.strokeStyle = "rgba(0,0,0,0.5)";
    c.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(h - 12 + i * 2, -22);
      c.lineTo(h - 12 + i * 9, -5);
      c.stroke();
    }
    // open footplate with a roof
    solid(c, [box(-h, -98, -h + 44, -44, 3)], metal(c, -98, -44, "#2f7d50", "#246843", "#123a24"), W);
    solid(c, [box(-h + 4, -92, -h + 38, -52, 3)], "#184a2f", 1.4, "#e9b93c");
    // the boiler
    solid(c, [box(-h + 36, -98, h - 26, -42, 12)], metal(c, -98, -42, "#5a9f78", "#2f7d50", "#0f3320"), W);
    for (const x of [-40, 0, 40]) {
      c.fillStyle = metal(c, -98, -42, ...BRASS);
      c.fillRect(x - 3, -97, 6, 54);
    }
    c.fillStyle = "rgba(255,255,255,0.28)";
    c.fillRect(-h + 48, -91, L - 92, 6);
    // the smokebox and its lamp
    solid(c, [box(h - 44, -100, h - 16, -40, 7)], metal(c, -100, -40, "#5b6070", "#2a2d38", "#0c0d13"), W);
    solid(c, [capsule([h - 13, -72], [h - 8, -72], 12, 11)], "#3a3e4a", W * 0.8);
    glow(c, h + 12, -72, 44, 34, "rgba(255,226,130,0.9)", 0.6);
    solid(c, [capsule([h - 4, -72], [h + 2, -72], 8, 9)], "#fff1b0", W * 0.7);
    // the chimney
    solid(c, [new Path2D(`M ${h - 38} -98 L ${h - 40} -152 L ${h - 20} -152 L ${h - 22} -98 Z`)], metal(c, -152, -98, "#5b6070", "#2a2d38", "#15161d"), W);
    solid(c, [new Path2D(`M ${h - 42} -150 Q ${h - 50} -168 ${h - 54} -176 L ${h - 6} -176 Q ${h - 10} -168 ${h - 18} -150 Z`)], metal(c, -176, -150, ...BRASS), W);
    // steam dome (behind the passenger) and whistle
    solid(c, [new Path2D("M 26 -97 L 26 -112 Q 26 -130 40 -130 Q 54 -130 54 -112 L 54 -97 Z")], metal(c, -130, -97, ...BRASS), W);
    // cylinder and rods
    wheel(c, h - 34, 17, roll / 17, 6);
    wheel(c, 34, 33, crank, 9);
    wheel(c, -42, 33, crank, 9);
    wheel(c, -h + 14, 17, roll / 17, 6);
    const pin = (x: number): P => [x + Math.cos(crank) * 18, -33 + Math.sin(crank) * 18];
    const [a, b] = [pin(34), pin(-42)];
    solid(c, [capsule(b, a, 4.6, 4.6)], "#d5dce6", 2.8);
    const cross: P = [h - 42 + Math.cos(crank) * 14 - 8, -38];
    solid(c, [capsule(a, cross, 4.2, 4.2)], "#aeb8c6", 2.6);
    solid(c, [capsule(cross, [h - 24, -38], 3, 3)], "#eef3f9", 2);
    solid(c, [box(h - 44, -52, h - 14, -26, 5)], metal(c, -52, -26, "#5a9f78", "#2f7d50", "#123a24"), W * 0.8);
    for (const p of [a, b]) solid(c, [capsule(p, [p[0] + 0.01, p[1]], 5, 5)], "#e9b93c", 1.8);
    return;
  }
  if (car.kind === "tender") {
    const heap = blob([[-h + 6, -70], [-h + 18, -92], [-4, -99], [16, -93], [h - 8, -84], [h - 5, -68]], 0.8);
    solid(c, [heap], "#1b1c24", W);
    c.fillStyle = "rgba(170,180,210,0.45)";
    for (let i = 0; i < 9; i++) c.fillRect(-h + 14 + 48 * rnd(i, 3), -92 + 20 * rnd(i, 4), 6, 4);
    solid(c, [box(-h + 2, -74, h - 2, -30, 4)], metal(c, -74, -30, "#3f8f61", "#246843", "#123a24"), W);
    solid(c, [box(-h + 9, -67, h - 9, -38, 3)], "#184a2f", 1.4, "#e9b93c");
    for (const x of [-22, 22]) wheel(c, x, 16, roll / 16, 6);
    return;
  }
  const deck = car.kind === "flat" ? -36 : -38;
  // soldiers stand on the deck behind the side boards
  (car.crew ?? []).forEach((m, i, all) => {
    const x = lerp(-h + 34, h - 34, all.length > 1 ? i / (all.length - 1) : 0.5);
    miniBall(c, x, deck - 34 - Math.abs(Math.sin(T * 6.3 + i * 1.9 + seed)) * 7, 25, { ...m, t: T });
  });
  if (car.kind === "wagon") {
    solid(c, [box(-h, -62, h, deck + 6, 3)], metal(c, -62, -32, "#b0713a", "#8a5226", "#4d2a11"), W);
    c.strokeStyle = "rgba(30,14,4,0.6)";
    c.lineWidth = 2.4;
    for (let i = 1; i < 8; i++) {
      c.beginPath();
      c.moveTo(-h + (i * L) / 8, -60);
      c.lineTo(-h + (i * L) / 8, -34);
      c.stroke();
    }
  }
  solid(c, [box(-h - 2, deck, h + 2, deck + 10, 3)], car.kind === "flat" ? metal(c, deck, deck + 10, "#d29a58", "#a4662f", "#5d3315") : "#4a4e5c", W);
  solid(c, [box(-h + 8, deck + 8, h - 8, deck + 14, 2)], "#2a2d38", W * 0.6);
  for (const x of [-h + 26, -h + 62, h - 62, h - 26]) wheel(c, x, 14, roll / 14, 5, "#6b7182");
  solid(c, [box(h, -32, h + 12, -26, 2)], "#2a2d38", 2);
};

/** the rails lie a little way ahead of the train; the gravel follows the slope of the land */
const rails = (c: Ctx, tn: Train, T: number, ln: Lens, all: boolean) => {
  const z = ln.z * tn.k;
  const s1 = front(tn, T) + 90;
  const last = tn.cars.length - 1;
  // a train that only passes takes its track along with it, so no empty rails are left behind to vanish later
  const s0 = all ? s1 - 4200 : s1 - 90 - (mid(tn.cars, last) + LEN[tn.cars[last].kind] / 2 + 230) * tn.k;
  const step = 24;
  const n0 = Math.floor(s0 / step);
  const n1 = Math.ceil(s1 / step);
  const pts: { x: number; y: number; q: number }[] = [];
  for (let i = n0; i <= n1; i++) {
    const p = tn.tr.at(clamp(i * step, s0, s1));
    const [x, y] = ln.of([p.x, p.y]);
    if (x > -120 && x < 1200 && y > -120 && y < 2040) pts.push({ x, y, q: p.q });
  }
  if (pts.length < 2) return;
  const line = (dy: number) => {
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p.x, p.y + dy) : c.moveTo(p.x, p.y + dy)));
  };
  c.lineJoin = "round";
  c.lineCap = "butt";
  line(6 * z);
  c.strokeStyle = "rgba(14,10,14,0.55)";
  c.lineWidth = 26 * z;
  c.stroke();
  line(5 * z);
  c.strokeStyle = "#7d6a55";
  c.lineWidth = 17 * z;
  c.stroke();
  c.strokeStyle = "#3f2410";
  c.lineWidth = 7 * z;
  c.beginPath();
  for (const p of pts) {
    c.moveTo(p.x - 1.5 * z, p.y - 1 * z);
    c.lineTo(p.x + 1.5 * z, p.y + 14 * z);
  }
  c.stroke();
  for (const [dy, w] of [[1, 5.5], [10, 6]] as const) {
    line(dy * z);
    c.strokeStyle = INK;
    c.lineWidth = w * z;
    c.stroke();
    c.strokeStyle = "#c6d0dd";
    c.lineWidth = w * 0.5 * z;
    c.stroke();
  }
};
/** puffs of the chimney: made one after the other, they stay behind, rise and grow */
const steam = (c: Ctx, tex: Tex, tn: Train, T: number, ln: Lens) => {
  const every = 1 / 15;
  const life = 1.5;
  const n1 = Math.floor(T / every);
  for (let n = n1 - Math.ceil(life / every); n <= n1; n++) {
    const e = n * every;
    const a = T - e;
    if (a < 0 || a > life || e < tn.from) continue;
    const v = Math.abs(speed(tn, e));
    const on = clamp01(v / 260);
    if (on < 0.12 && n % 5) continue; // standing still it only breathes
    const p = seat(tn, 0, 77, 178, e);
    const back = Math.cos(tn.tr.at(front(tn, e)).q) < 0 ? 1 : -1;
    const u = a / life;
    const k = rnd(n, 71 + tn.seed);
    const s = ln.z * tn.k;
    const [x, y] = ln.of([p.x + back * tn.k * (30 * u + 50 * u * k), p.y - tn.k * (24 * a + 130 * Math.pow(u, 0.8) * (0.7 + 0.6 * k))]);
    const r = s * (16 + (70 + 34 * k) * Math.pow(u, 0.62));
    const im = tex.tint(`puff${n & 3}` as "puff0", n % 3 === 0 ? "#c9ced8" : "#f4f6fa");
    puff(c, im, x, y, r, 0.86 * Math.min(1, a / 0.05) * Math.pow(1 - u, 1.15), k * 6 + u * 0.8, 1.08);
  }
};
export const drawTrain = (c: Ctx, tex: Tex, tn: Train, T: number, ln: Lens, o: { /** the rails behind it reach back to where it came from */ all?: boolean; after?: (i: number, k: Ctx) => void } = {}) => {
  if (T < tn.from || T > tn.to) return;
  rails(c, tn, T, ln, o.all ?? false);
  const s = front(tn, T);
  const z = ln.z * tn.k;
  const v = Math.abs(speed(tn, T));
  for (let i = tn.cars.length - 1; i >= 0; i--) {
    const p = tn.tr.at(s - mid(tn.cars, i) * tn.k);
    const [x, y] = ln.of([p.x, p.y]);
    if (x < -260 * z || x > 1080 + 260 * z || y < -60 || y > 1920 + 300 * z) continue;
    const left = Math.cos(p.q) < 0;
    glow(c, x, y + 8 * z, 120 * z, 13 * z, "rgba(4,4,14,1)", 0.5);
    c.save();
    c.translate(x, y - Math.abs(Math.sin(T * 23 + tn.seed + i * 1.3)) * 1.6 * z * clamp01(v / 200));
    c.rotate(left ? p.q - Math.PI : p.q);
    c.scale(left ? -z : z, z);
    drawCar(c, tn.cars[i], s / tn.k, T, tn.seed + i);
    o.after?.(i, c);
    c.restore();
  }
  // white jets at the cylinders when it starts or brakes
  const p = seat(tn, 0, 80, 10, T);
  const jet = clamp01(v / 60) * (1 - smooth(300, 700, v));
  for (let i = 0; i < 5; i++) {
    const u = (T * 2.4 + i / 5) % 1;
    const [x, y] = ln.of([p.x, p.y]);
    puff(c, tex.tint(`puff${i % 4}` as "puff0", "#ffffff"), x + (i % 2 ? 1 : -1) * 70 * u * z, y - 6 * z, z * (10 + 40 * u), 0.7 * jet * (1 - u), u * 3 + i, 1.3);
  }
  steam(c, tex, tn, T, ln);
};

/* ---------- the balloon ---------- */
/** a gas balloon; x, y = where the middle of a ball of radius 100 units stands in the basket. part: back = bag, net and ropes; front = the basket */
export const drawBalloon = (c: Ctx, x: number, y: number, s: number, t: number, part: "back" | "front", o: { empty?: number } = {}) => {
  const sway = Math.sin(t * 1.6) * 0.035;
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  if (part === "back") {
    c.rotate(sway);
    const top = -520;
    const [cy, R] = [top + 40, 215];
    // ropes from the ring to the basket and from the net to the ring
    c.strokeStyle = INK;
    c.lineWidth = 7;
    c.lineCap = "round";
    const ropes = (col: string, w: number) => {
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      for (const [a, b] of [[-104, -34], [-52, -14], [52, 14], [104, 34]]) {
        c.moveTo(a, 64);
        c.lineTo(b * 2.4, -196);
      }
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
        c.moveTo(a * 80, -196);
        c.lineTo(Math.sin(a) * R * 0.93, cy + Math.cos(a) * R * 0.86);
      }
      c.stroke();
    };
    ropes(INK, 8);
    ropes("#d9b27a", 3.6);
    const bag = new Path2D();
    bag.moveTo(-26, -222);
    bag.bezierCurveTo(-150, -300, -R, cy + 90, -R, cy);
    bag.bezierCurveTo(-R, cy - 130, -120, cy - R, 0, cy - R);
    bag.bezierCurveTo(120, cy - R, R, cy - 130, R, cy);
    bag.bezierCurveTo(R, cy + 90, 150, -300, 26, -222);
    bag.closePath();
    c.strokeStyle = INK;
    c.lineWidth = 15;
    c.lineJoin = "round";
    c.stroke(bag);
    c.save();
    c.clip(bag);
    // gores in turn: cream and blue
    const N = 9;
    for (let i = 0; i < N; i++) {
      const f = (u: number) => Math.sin(((u / N) * 2 - 1) * (Math.PI / 2)) * R * 1.02;
      const [a, b] = [f(i), f(i + 1)];
      c.fillStyle = i % 2 ? "#2f5fc4" : "#fbf1d8";
      c.beginPath();
      c.moveTo(0, cy - R - 4);
      c.bezierCurveTo(a * 0.9, cy - R * 0.9, a, cy - 80, a, cy);
      c.bezierCurveTo(a, cy + 110, a * 0.55, -290, a * 0.1, -215);
      c.lineTo(b * 0.1, -215);
      c.bezierCurveTo(b * 0.55, -290, b, cy + 110, b, cy);
      c.bezierCurveTo(b, cy - 80, b * 0.9, cy - R * 0.9, 0, cy - R - 4);
      c.fill();
    }
    // red belt
    c.fillStyle = "#d3242d";
    c.beginPath();
    c.ellipse(0, cy + 14, R * 1.05, 46, 0, 0, Math.PI);
    c.ellipse(0, cy - 26, R * 1.05, 46, 0, Math.PI, 0, true);
    c.fill();
    c.strokeStyle = "#f2c24a";
    c.lineWidth = 6;
    for (const q of [14, -26]) {
      c.beginPath();
      c.ellipse(0, cy + q, R * 1.03, 46, 0, 0, Math.PI);
      c.stroke();
    }
    // the net
    c.strokeStyle = "rgba(60,36,14,0.35)";
    c.lineWidth = 2.4;
    for (let i = -7; i <= 7; i++) {
      c.beginPath();
      c.moveTo(i * 42 - 210, cy - R);
      c.quadraticCurveTo(i * 42, cy, i * 42 + 150, -215);
      c.moveTo(i * 42 + 210, cy - R);
      c.quadraticCurveTo(i * 42, cy, i * 42 - 150, -215);
      c.stroke();
    }
    const g = c.createRadialGradient(-80, cy - 90, 20, 0, cy, R * 1.35);
    g.addColorStop(0, "rgba(255,255,255,0.55)");
    g.addColorStop(0.4, "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(8,4,30,0.62)");
    c.fillStyle = g;
    c.fillRect(-R * 1.2, cy - R * 1.1, R * 2.4, R * 2.6);
    c.restore();
    solid(c, [capsule([-84, -196], [84, -196], 7, 7)], "#a4662f", 4);
  } else {
    c.rotate(sway);
    const b = new Path2D("M -118 44 L 118 44 Q 112 118 96 138 L -96 138 Q -112 118 -118 44 Z");
    const g = c.createLinearGradient(-118, 0, 118, 0);
    g.addColorStop(0, "#9a6430");
    g.addColorStop(0.35, "#e0a963");
    g.addColorStop(1, "#7a4a20");
    solid(c, [b], g, 7);
    c.save();
    c.clip(b);
    for (let j = 0; j < 8; j++)
      for (let i = -9; i < 10; i++) {
        c.strokeStyle = (i + j) % 2 ? "rgba(70,36,10,0.5)" : "rgba(255,226,170,0.35)";
        c.lineWidth = 3.4;
        c.beginPath();
        c.moveTo(i * 14 - 5, 52 + j * 12);
        c.lineTo(i * 14 + 6, 52 + j * 12);
        c.stroke();
      }
    c.restore();
    solid(c, [capsule([-122, 46], [122, 46], 10, 10)], "#c98a48", 5);
    for (const [i, x] of [-88, -30, 30, 88].entries()) {
      const q = Math.sin(t * 3 + i) * 0.08;
      c.save();
      c.translate(x, 52);
      c.rotate(q);
      c.strokeStyle = INK;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, 26);
      c.stroke();
      if (!(o.empty && i < o.empty)) solid(c, [blob([[-13, 34], [-8, 24], [8, 24], [13, 34], [16, 58], [0, 66], [-16, 58]], 0.9)], "#cdb48a", 4);
      c.restore();
    }
  }
  c.restore();
};
