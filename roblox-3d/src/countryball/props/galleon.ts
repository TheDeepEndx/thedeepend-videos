import { INK, TAU, blob, capsule, clamp01, glow, lerp, rnd, solid } from "./base";
import type { Ctx, P, Tex } from "./base";
import { embers, flames, smoke } from "./fire";
import { miniBall } from "./mini";
import { afloat, banner } from "./ships";
import type { ShipPose } from "./ships";

/* A galleon of 1588: high painted stern with a gallery of windows and a lantern, low waist, forecastle, beak and bowsprit, three
 * masts whose sails fill and strain. Looks right (dir = -1: left); y = 0 is the water, one unit = 1 px at scale 1, about 350 wide.
 * A big ball of radius 100 units stands in the waist with its middle at (5, -130). */
export type Nation = "spain" | "england" | "portugal" | "sweden" | "russia";
export type Galleon = ShipPose & {
  nation: Nation;
  /** back = masts and sails (behind the ball that stands in it), front = the hull (in front of it) */
  part?: "all" | "back" | "front";
  /** 0..1 on fire */
  burn?: number;
  /** 0..1 torn sails, a broken mast */
  wear?: number;
  /** 0..1 lantern and windows lit (night) */
  lamp?: number;
};
const LOOK: Record<Nation, { hull: [string, string, string]; band: string; trim: string; sail: [string, string, string]; flag: string; /** the cross on the sails; x = a saltire */ mark?: { c: string; x?: boolean } }> = {
  spain: { hull: ["#b8763a", "#7d431c", "#371a0b"], band: "#b3161c", trim: "#f2c24a", sail: ["#cbb48a", "#fbf3dc", "#b79b6a"], flag: "#e8b01e" },
  england: { hull: ["#9a6a3a", "#5f3b1d", "#2a170b"], band: "#1f6b43", trim: "#f4efe0", sail: ["#c5c7c9", "#ffffff", "#a9adb4"], flag: "#ce1124" },
  portugal: { hull: ["#a96b36", "#74401d", "#33190b"], band: "#0f6a3a", trim: "#f2c24a", sail: ["#cbb48a", "#fbf3dc", "#b79b6a"], flag: "#0f7a40" },
  sweden: { hull: ["#9c6a3a", "#63401f", "#2b180b"], band: "#1660b8", trim: "#ffd23f", sail: ["#bcc4cf", "#ffffff", "#a3adbd"], flag: "#1f78d8", mark: { c: "#1660b8" } },
  russia: { hull: ["#a86d3a", "#6f421f", "#30190b"], band: "#1f6b43", trim: "#f4efe0", sail: ["#c8c6bf", "#ffffff", "#aeb0b6"], flag: "#d52b1e", mark: { c: "#1f4fae", x: true } },
};
export const HALF = 172;

export const drawGalleon = (c: Ctx, tex: Tex, x: number, y: number, s: number, dir: number, o: Galleon) => {
  const { t, speed, seed = 0, part = "all", nation, burn = 0, wear = 0, lamp = 0, rough = 0 } = o;
  const L = LOOK[nation];
  const wind = clamp01(speed + rough * 0.6);
  const windK = 0.45 * (dir < 0 ? -1 : 1); // flames and smoke always blow to the right of the picture
  if (burn > 0.05 && part !== "back") smoke(c, tex, x, y - 150 * s, s * 1.15, t, burn, seed, 0.55);
  afloat(c, tex, x, y, s, dir, { ...o, dry: part === "back" }, HALF, (k) => {
    const W = 5;
    /** a square sail between two yards; b = how much wind is in it */
    const sail = (mx: number, y0: number, w0: number, y1: number, w1: number, sd: number, mark = false) => {
      const b = (7 + 15 * wind + 3 * Math.sin(t * 2.2 + sd + seed)) * (1 - 0.5 * wear) + rough * 5 * Math.sin(t * 16 + sd);
      const m = (y0 + y1) / 2;
      const p = new Path2D();
      p.moveTo(mx - w0 / 2, y0);
      p.quadraticCurveTo(mx, y0 - 5, mx + w0 / 2, y0);
      p.quadraticCurveTo(mx + (w0 + w1) / 4 + b * 1.7, m, mx + w1 / 2 + b * 0.8, y1);
      p.quadraticCurveTo(mx + b * 1.15, y1 + 11 + 2 * Math.sin(t * 4 + sd), mx - w1 / 2 + b * 0.8, y1);
      p.quadraticCurveTo(mx - (w0 + w1) / 4 + b * 1.7, m, mx - w0 / 2, y0);
      p.closePath();
      const holes = new Path2D();
      if (wear > 0.02)
        for (let i = 0; i < 3; i++) {
          const hx = mx + b + (rnd(i, sd + seed) - 0.5) * w1 * 0.66;
          const hy = lerp(y0, y1, 0.24 + 0.27 * i);
          const r = wear * (5 + 9 * rnd(i, sd + 3));
          holes.addPath(blob(Array.from({ length: 7 }, (_, j) => [hx + Math.cos((j / 7) * TAU) * r * (0.6 + 0.8 * rnd(j, i + sd)), hy + Math.sin((j / 7) * TAU) * r * (0.6 + 0.9 * rnd(j, i + sd + 4))] as P), 0.6));
        }
      const all = new Path2D(p);
      all.addPath(holes);
      const g = k.createLinearGradient(mx - w1 / 2, 0, mx + w1 / 2 + b * 1.6, 0);
      g.addColorStop(0, L.sail[0]);
      g.addColorStop(0.55, L.sail[1]);
      g.addColorStop(1, L.sail[2]);
      k.lineJoin = "round";
      k.strokeStyle = INK;
      k.lineWidth = W * 1.8;
      k.stroke(p);
      if (wear > 0.02) {
        k.lineWidth = 3;
        k.stroke(holes);
      }
      k.fillStyle = g;
      k.fill(all, "evenodd");
      k.save();
      k.clip(all, "evenodd");
      if (mark) {
        k.save();
        k.translate(mx + b * 1.25, m);
        const [mw, mh] = [w1 * 0.36, (y1 - y0) * 0.38];
        k.strokeStyle = L.mark ? L.mark.c : nation === "portugal" ? "#0f7a40" : L.flag === "#ce1124" ? "#ce1124" : "#b3161c";
        k.lineCap = "butt";
        k.lineWidth = Math.min(mw, mh) * 0.36;
        k.beginPath();
        if (nation === "spain") {
          // the ragged red saltire of the Spanish fleet
          k.moveTo(-mw, -mh);
          k.lineTo(mw, mh);
          k.moveTo(mw, -mh);
          k.lineTo(-mw, mh);
          k.stroke();
          k.lineWidth = Math.min(mw, mh) * 0.16;
          k.beginPath();
          for (const q of [-0.66, -0.34, 0.34, 0.66])
            for (const e of [-1, 1]) {
              k.moveTo(q * mw - 0.2 * mw, q * e * mh + 0.2 * e * mh);
              k.lineTo(q * mw + 0.2 * mw, q * e * mh - 0.2 * e * mh);
            }
          k.stroke();
        } else if (L.mark?.x) {
          k.lineWidth = Math.min(mw, mh) * 0.3;
          k.moveTo(-mw * 1.25, -mh * 1.25);
          k.lineTo(mw * 1.25, mh * 1.25);
          k.moveTo(mw * 1.25, -mh * 1.25);
          k.lineTo(-mw * 1.25, mh * 1.25);
          k.stroke();
        } else {
          k.moveTo(0, -mh * 1.5);
          k.lineTo(0, mh * 1.6);
          k.moveTo(-mw * 1.6, -mh * 0.1);
          k.lineTo(mw * 1.6, -mh * 0.1);
          k.stroke();
        }
        k.restore();
      }
      // seams and shade
      k.strokeStyle = "rgba(90,64,28,0.24)";
      k.lineWidth = 2.4;
      for (let i = -2; i <= 2; i++) {
        k.beginPath();
        k.moveTo(mx + (i * w0) / 5.4, y0 - 4);
        k.quadraticCurveTo(mx + (i * (w0 + w1)) / 10.4 + b * 1.7, m, mx + (i * w1) / 5.4 + b * 0.9, y1 + 8);
        k.stroke();
      }
      if (burn > 0.02) {
        const q = k.createLinearGradient(0, y1 + 10, 0, y0);
        q.addColorStop(0, `rgba(26,8,4,${0.95 * burn})`);
        q.addColorStop(0.35, `rgba(120,34,6,${0.8 * burn})`);
        q.addColorStop(0.7, `rgba(255,140,30,${0.35 * burn})`);
        q.addColorStop(1, `rgba(255,170,60,${0.2 * burn})`);
        k.fillStyle = q;
        k.fillRect(mx - 200, y0 - 10, 400, y1 - y0 + 40);
      }
      k.restore();
      // the yard
      solid(k, [capsule([mx - w0 / 2 - 7, y0 + 1], [mx + w0 / 2 + 7, y0 + 1], 3.8, 3.8)], "#7a4a20", 2.6);
    };
    const mast = (mx: number, top: number) => solid(k, [capsule([mx, -30], [mx + 2, top], 5.6, 3)], "#5a3616", 2.8);
    if (part !== "front") {
      const broke = wear > 0.5;
      // shrouds
      k.strokeStyle = "rgba(20,12,8,0.75)";
      k.lineWidth = 2.2;
      for (const [mx, top, a, b2] of [[-104, -190, -140, -66], [4, broke ? -206 : -262, -50, 58], [104, -214, 66, 142]] as const) {
        k.beginPath();
        k.moveTo(a, -48);
        k.lineTo(mx, top);
        k.lineTo(b2, -48);
        k.stroke();
      }
      // mizzen with its slanting sail
      mast(-104, -214);
      {
        const b = 6 + 9 * wind + 2 * Math.sin(t * 2.4 + seed);
        const p = new Path2D();
        p.moveTo(-150, -84);
        p.lineTo(-74, -206);
        p.quadraticCurveTo(-60 + b, -150, -68 + b, -92);
        p.quadraticCurveTo(-106 + b, -80, -150, -84);
        p.closePath();
        const g = k.createLinearGradient(-150, 0, -60, 0);
        g.addColorStop(0, L.sail[0]);
        g.addColorStop(1, L.sail[1]);
        solid(k, [p], g, W * 0.9);
        if (burn > 0.02) {
          k.fillStyle = `rgba(110,30,6,${0.6 * burn})`;
          k.fill(p);
        }
        solid(k, [capsule([-158, -72], [-68, -216], 3.6, 2.8)], "#7a4a20", 2.4);
      }
      mast(4, broke ? -214 : -286);
      if (!broke) sail(4, -272, 60, -206, 78, 2);
      sail(4, -198, 96, -98, 112, 3, true);
      // bowsprit and its small sail
      solid(k, [capsule([128, -52], [214, -104], 5, 3)], "#5a3616", 2.8);
      mast(104, -236);
      sail(104, -226, 48, -172, 62, 5);
      sail(104, -164, 74, -92, 86, 6, nation !== "spain");
      const wv = 0.35 + 0.5 * wind;
      banner(k, 4, broke ? -220 : -292, 70, 17, L.flag, t, seed, wv);
      banner(k, 104, -242, 48, 14, L.band, t, seed + 2, wv);
      banner(k, -104, -220, 44, 14, L.flag, t, seed + 4, wv);
      (o.crew ?? []).forEach((m, i) => miniBall(k, [-52, 58, 8, -112, 112][i] ?? 0, [-60, -58, -58, -118, -92][i] ?? -60, 17, { ...m, t }));
      o.cargo?.(k);
    }
    if (part !== "back") {
      const pts: P[] = [[-162, -128], [-158, -70], [-150, -20], [-130, 24], [-84, 36], [66, 36], [118, 24], [146, -14], [198, -46], [194, -56], [146, -46], [142, -86], [86, -82], [82, -52], [-64, -48], [-70, -86], [-108, -92], [-114, -118]];
      const hull = blob(pts, 0.34);
      const g = k.createLinearGradient(0, -120, 0, 34);
      g.addColorStop(0, L.hull[0]);
      g.addColorStop(0.5, L.hull[1]);
      g.addColorStop(1, L.hull[2]);
      solid(k, [hull], g, W);
      k.save();
      k.clip(hull);
      // planks
      k.strokeStyle = "rgba(30,14,4,0.5)";
      k.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        k.beginPath();
        k.moveTo(-170, -112 + i * 16);
        k.quadraticCurveTo(0, -76 + i * 14, 190, -84 + i * 15);
        k.stroke();
      }
      // painted bands
      k.lineWidth = 11;
      k.strokeStyle = L.band;
      k.beginPath();
      k.moveTo(-168, -62);
      k.quadraticCurveTo(-20, -28, 190, -46);
      k.stroke();
      k.lineWidth = 3.4;
      k.strokeStyle = L.trim;
      for (const d of [-7, 7]) {
        k.beginPath();
        k.moveTo(-168, -62 + d);
        k.quadraticCurveTo(-20, -28 + d, 190, -46 + d);
        k.stroke();
      }
      if (nation === "england") {
        // white and green lozenges along the band
        k.fillStyle = L.trim;
        for (let i = 0; i < 15; i++) {
          const u = i / 14;
          const px = lerp(-150, 140, u);
          const py = (1 - u) ** 2 * -62 + 2 * u * (1 - u) * -28 + u * u * -46;
          k.beginPath();
          k.moveTo(px - 6, py);
          k.lineTo(px, py - 5);
          k.lineTo(px + 6, py);
          k.lineTo(px, py + 5);
          k.fill();
        }
      }
      glow(k, -20, -78, 150, 26, "rgba(255,226,170,1)", 0.26);
      k.restore();
      // rails
      solid(k, [capsule([-164, -128], [-112, -118], 4, 4), capsule([-112, -92], [-70, -87], 3.6, 3.6), capsule([84, -84], [144, -88], 3.6, 3.6)], L.trim, 2.4);
      // the gallery in the stern: windows
      for (let r = 0; r < 2; r++)
        for (let i = 0; i < (r ? 3 : 2); i++) {
          const wx = -148 + i * 17;
          const wy = -104 + r * 22;
          solid(k, [blob([[wx - 5.5, wy - 7], [wx + 5.5, wy - 7], [wx + 5.5, wy + 7], [wx - 5.5, wy + 7]], 0.3)], lamp > 0.02 ? `rgb(${Math.round(lerp(60, 255, lamp))},${Math.round(lerp(84, 206, lamp))},${Math.round(lerp(120, 96, lamp))})` : "#3c5478", 2.4);
          k.strokeStyle = L.trim;
          k.lineWidth = 1.6;
          k.beginPath();
          k.moveTo(wx, wy - 7);
          k.lineTo(wx, wy + 7);
          k.stroke();
        }
      // guns
      for (let i = 0; i < 7; i++) {
        const gx = -92 + i * 32;
        const gy = -12 + 5 * Math.sin((i / 6) * Math.PI);
        solid(k, [blob([[gx - 8, gy - 8], [gx + 8, gy - 8], [gx + 8, gy + 8], [gx - 8, gy + 8]], 0.25)], "#1b0f0a", 2.2, L.trim);
        solid(k, [capsule([gx - 2, gy], [gx + 9, gy + 1], 4.4, 3.8)], "#8d8f96", 2);
      }
      // stern lantern
      solid(k, [capsule([-158, -130], [-160, -146], 2.4, 2.4)], "#7a4a20", 2);
      solid(k, [blob([[-167, -164], [-153, -164], [-154, -146], [-166, -146]], 0.6)], lamp > 0.02 ? "#ffd977" : "#e8c668", 2.8);
      if (lamp > 0.02) glow(k, -160, -155, 46, 46, "rgba(255,206,96,1)", 0.75 * lamp);
    }
    if (burn > 0.02 && part !== "back") {
      // the whole deck burns, and the rigging with it
      flames(k, -160, 150, (u) => lerp(-100, -66, Math.min(1, u * 1.4)) + 22, 118, t, burn, { n: 11, seed: seed + 1, wind: windK });
      flames(k, -26, 40, () => -150, 96, t, burn * 0.9, { n: 4, seed: seed + 5, wind: windK });
      flames(k, 78, 132, () => -140, 78, t, burn * 0.85, { n: 3, seed: seed + 9, wind: windK });
      flames(k, -128, -84, () => -138, 70, t, burn * 0.8, { n: 3, seed: seed + 13, wind: windK });
      flames(k, -120, 120, () => -2, 40, t, burn * 0.8, { n: 9, seed: seed + 17, wind: windK });
    }
  });
  if (burn > 0.05 && part !== "back") embers(c, x, y - 90 * s, 260 * s, s, t, burn, seed, 0.6);
};
