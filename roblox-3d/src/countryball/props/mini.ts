import { INK, TAU, rnd } from "./base";
import type { Ctx } from "./base";

/** Small soldiers (riders, crews, rowers): a ball in its flag with a hat, eyes and a weapon. */
export type Mini = { flag: "mongolia" | "japan" | "rome" | "carthage" | "spain" | "england" | "prussia" | "france" | "bavaria" | "sweden" | "russia" | "poland" | "denmark"; /** a crown instead of the soldier's hat */ crown?: boolean; weapon?: "bow" | "lance" | "spear" | "sword" | "rifle" | "none"; look?: number; lean?: number; t?: number; eyes?: "angry" | "shock" | "bored" | "happy"; /** 0..1 snow on its head */ snow?: number };
export const miniBall = (c: Ctx, x: number, y: number, r: number, m: Mini) => {
  c.save();
  c.translate(x, y);
  c.rotate(m.lean ?? 0);
  const w = Math.max(2.2, r * 0.085);
  if (m.weapon === "lance" || m.weapon === "spear") {
    c.save();
    c.rotate(m.weapon === "lance" ? 1.12 : 0.12);
    c.strokeStyle = INK;
    c.lineWidth = w * 2.6;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(r * 0.8, r * 1.2);
    c.lineTo(r * 0.8, -r * 2.5);
    c.stroke();
    c.strokeStyle = "#8a5a2c";
    c.lineWidth = w * 1.3;
    c.stroke();
    c.fillStyle = "#dfe6ee";
    c.strokeStyle = INK;
    c.lineWidth = w * 0.8;
    c.beginPath();
    c.moveTo(r * 0.8, -r * 3.0);
    c.lineTo(r * 0.98, -r * 2.45);
    c.lineTo(r * 0.62, -r * 2.45);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  if (m.weapon === "rifle") {
    // on the shoulder: brown stock, steel barrel, bayonet
    c.save();
    c.rotate(0.34);
    c.lineCap = "round";
    for (const [col, k] of [[INK, 1], ["", 0]] as const) {
      const line = (x0: number, y0: number, x1: number, y1: number, lw: number, fill: string) => {
        c.strokeStyle = k ? col : fill;
        c.lineWidth = lw + (k ? w * 1.4 : 0);
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x1, y1);
        c.stroke();
      };
      line(r * 0.86, r * 1.0, r * 0.82, -r * 0.7, w * 2.8, "#8a4f22");
      line(r * 0.82, -r * 0.7, r * 0.8, -r * 1.9, w * 1.5, "#aab4c2");
      line(r * 0.8, -r * 1.9, r * 0.78, -r * 2.6, w * 0.9, "#eef3f9");
    }
    c.restore();
  }
  c.save();
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.fillStyle = "#fff";
  c.fill();
  c.clip();
  if (m.flag === "mongolia") {
    c.fillStyle = "#c4272f";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#015197";
    c.fillRect(-r / 3, -r, (r * 2) / 3, r * 2);
    c.fillStyle = "#f9cf02";
    c.fillRect(-r * 0.86, 0, r * 0.1, r * 0.6);
    c.fillRect(-r * 0.5, 0, r * 0.1, r * 0.6);
    c.beginPath();
    c.arc(-r * 0.63, r * 0.28, r * 0.13, 0, TAU);
    c.fill();
  } else if (m.flag === "japan") {
    c.fillStyle = "#f7f4ee";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#bc002d";
    c.beginPath();
    c.arc(0, r * 0.12, r * 0.55, 0, TAU);
    c.fill();
  } else if (m.flag === "spain") {
    c.fillStyle = "#c60b1e";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#ffc400";
    c.fillRect(-r, -r * 0.45, r * 2, r * 0.95);
  } else if (m.flag === "england") {
    c.fillStyle = "#fbfbfb";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#ce1124";
    c.fillRect(-r * 0.2, -r, r * 0.4, r * 2);
    c.fillRect(-r, r * 0.1, r * 2, r * 0.4);
  } else if (m.flag === "prussia") {
    c.fillStyle = "#15151a";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#fff";
    c.fillRect(-r, -r * 0.34, r * 2, r * 0.68);
  } else if (m.flag === "france") {
    c.fillStyle = "#0055a4";
    c.fillRect(-r, -r, r * 0.67, r * 2);
    c.fillStyle = "#ef4135";
    c.fillRect(r * 0.34, -r, r * 0.67, r * 2);
  } else if (m.flag === "bavaria") {
    c.fillStyle = "#1f7fc8";
    for (let i = -3; i <= 3; i++)
      for (let j = -3; j <= 3; j++) {
        if ((i + j + 8) % 2) continue;
        const cx = (i + j) * r * 0.22;
        const cy = (i - j) * r * 0.32;
        c.beginPath();
        c.moveTo(cx, cy - r * 0.32);
        c.lineTo(cx + r * 0.22, cy);
        c.lineTo(cx, cy + r * 0.32);
        c.lineTo(cx - r * 0.22, cy);
        c.fill();
      }
  } else if (m.flag === "sweden" || m.flag === "denmark") {
    c.fillStyle = m.flag === "sweden" ? "#006aa7" : "#c8102e";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = m.flag === "sweden" ? "#fecc00" : "#ffffff";
    c.fillRect(-r * 0.46, -r, r * 0.4, r * 2);
    c.fillRect(-r, -r * 0.02, r * 2, r * 0.4);
  } else if (m.flag === "russia") {
    c.fillStyle = "#ffffff";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#1f4fae";
    c.fillRect(-r, -r * 0.3, r * 2, r * 0.66);
    c.fillStyle = "#d52b1e";
    c.fillRect(-r, r * 0.36, r * 2, r);
  } else if (m.flag === "poland") {
    c.fillStyle = "#ffffff";
    c.fillRect(-r, -r, r * 2, r);
    c.fillStyle = "#dc143c";
    c.fillRect(-r, 0, r * 2, r);
  } else if (m.flag === "rome") {
    c.fillStyle = "#b3161c";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#f2c24a";
    c.fillRect(-r, r * 0.46, r * 2, r * 0.16);
  } else {
    c.fillStyle = "#6a2fa8";
    c.fillRect(-r, -r, r * 2, r * 2);
    c.fillStyle = "#f2c24a";
    c.beginPath();
    c.arc(0, r * 0.5, r * 0.26, 0, TAU);
    c.fill();
  }
  const g = c.createRadialGradient(-r * 0.35, -r * 0.45, r * 0.1, 0, 0, r * 1.15);
  g.addColorStop(0, "rgba(255,255,255,0.42)");
  g.addColorStop(0.45, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(6,4,16,0.55)");
  c.fillStyle = g;
  c.fillRect(-r, -r, r * 2, r * 2);
  c.restore();
  c.strokeStyle = INK;
  c.lineWidth = w;
  c.beginPath();
  c.arc(0, 0, r, 0, TAU);
  c.stroke();
  // eyes
  const lk = (m.look ?? 0.5) * r * 0.12;
  for (const sd of [-1, 1]) {
    const ex = sd * r * 0.32 + lk;
    c.fillStyle = "#fff";
    c.lineWidth = w * 0.8;
    c.beginPath();
    if (m.eyes === "shock") c.arc(ex, -r * 0.1, r * 0.25, 0, TAU);
    else if (m.eyes === "happy") {
      c.moveTo(ex - r * 0.24, r * 0.06);
      c.quadraticCurveTo(ex - r * 0.22, -r * 0.34, ex, -r * 0.34);
      c.quadraticCurveTo(ex + r * 0.22, -r * 0.34, ex + r * 0.24, r * 0.06);
    } else if (m.eyes === "bored") {
      c.moveTo(ex - r * 0.27, -r * 0.04);
      c.lineTo(ex + r * 0.27, -r * 0.04);
      c.quadraticCurveTo(ex + r * 0.24, r * 0.2, ex, r * 0.2);
      c.quadraticCurveTo(ex - r * 0.24, r * 0.2, ex - r * 0.27, -r * 0.04);
    } else {
      c.moveTo(ex - r * 0.24, -r * 0.1 + (sd < 0 ? -r * 0.12 : r * 0.1));
      c.lineTo(ex + r * 0.24, -r * 0.1 + (sd < 0 ? r * 0.1 : -r * 0.12));
      c.quadraticCurveTo(ex + r * 0.2, r * 0.18, ex, r * 0.18);
      c.quadraticCurveTo(ex - r * 0.2, r * 0.18, ex - r * 0.24, -r * 0.1 + (sd < 0 ? -r * 0.12 : r * 0.1));
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = INK;
    c.beginPath();
    c.arc(ex + lk * 0.6, m.eyes === "bored" ? r * 0.06 : m.eyes === "shock" || m.eyes === "happy" ? -r * 0.08 : 0, r * 0.085, 0, TAU);
    c.fill();
    if (m.eyes === "bored") {
      // heavy eyelids
      c.lineCap = "round";
      c.lineWidth = w * 1.5;
      c.beginPath();
      c.moveTo(ex - r * 0.3, -r * 0.06);
      c.lineTo(ex + r * 0.3, -r * 0.06);
      c.stroke();
    }
  }
  // hats
  const path = (f: (p: Path2D) => void, fill: string) => {
    const p = new Path2D();
    f(p);
    c.fillStyle = fill;
    c.strokeStyle = INK;
    c.lineWidth = w;
    c.lineJoin = "round";
    c.fill(p);
    c.stroke(p);
  };
  if (m.crown) {
    path((p) => {
      p.moveTo(-r * 0.66, -r * 0.62);
      p.lineTo(-r * 0.8, -r * 1.36);
      p.lineTo(-r * 0.36, -r * 1.04);
      p.lineTo(0, -r * 1.5);
      p.lineTo(r * 0.36, -r * 1.04);
      p.lineTo(r * 0.8, -r * 1.36);
      p.lineTo(r * 0.66, -r * 0.62);
      p.quadraticCurveTo(0, -r * 0.92, -r * 0.66, -r * 0.62);
      p.closePath();
    }, "#ffd23f");
  } else if (m.flag === "prussia" || m.flag === "bavaria") {
    path((p) => {
      p.moveTo(-r * 0.1, -r * 1.15);
      p.lineTo(0, -r * 1.85);
      p.lineTo(r * 0.1, -r * 1.15);
      p.closePath();
    }, m.flag === "prussia" ? "#f0c04a" : "#1a1c24");
    if (m.flag === "bavaria") path((p) => p.ellipse(0, -r * 1.3, r * 0.3, r * 0.42, 0, 0, TAU), "#262a36");
    path((p) => {
      p.moveTo(-r * 1.02, -r * 0.3);
      p.quadraticCurveTo(-r * 0.98, -r * 1.24, 0, -r * 1.24);
      p.quadraticCurveTo(r * 0.98, -r * 1.24, r * 1.02, -r * 0.3);
      p.quadraticCurveTo(0, -r * 0.72, -r * 1.02, -r * 0.3);
      p.closePath();
    }, "#2b2e3a");
    path((p) => p.arc(0, -r * 0.88, r * 0.17, 0, TAU), "#f0c04a");
  } else if (m.flag === "sweden" || m.flag === "denmark") {
    // three-cornered hat with lace
    path((p) => {
      p.moveTo(-r * 0.62, -r * 0.66);
      p.bezierCurveTo(-r * 0.62, -r * 1.46, r * 0.62, -r * 1.46, r * 0.62, -r * 0.66);
      p.closePath();
    }, m.flag === "sweden" ? "#2a3c70" : "#2b2b33");
    path((p) => {
      p.moveTo(-r * 1.36, -r * 0.98);
      p.bezierCurveTo(-r * 0.9, -r * 1.04, -r * 0.5, -r * 1.22, 0, -r * 0.92);
      p.bezierCurveTo(r * 0.5, -r * 1.22, r * 0.9, -r * 1.04, r * 1.36, -r * 0.98);
      p.quadraticCurveTo(r * 1.16, -r * 0.5, r * 0.86, -r * 0.32);
      p.quadraticCurveTo(0, -r * 0.66, -r * 0.86, -r * 0.32);
      p.quadraticCurveTo(-r * 1.16, -r * 0.5, -r * 1.36, -r * 0.98);
      p.closePath();
    }, m.flag === "sweden" ? "#1d2a52" : "#1b1b22");
    c.strokeStyle = m.flag === "sweden" ? "#ffd23f" : "#ffffff";
    c.lineWidth = w * 1.1;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-r * 1.28, -r * 0.94);
    c.bezierCurveTo(-r * 0.9, -r * 0.98, -r * 0.5, -r * 1.14, 0, -r * 0.84);
    c.bezierCurveTo(r * 0.5, -r * 1.14, r * 0.9, -r * 0.98, r * 1.28, -r * 0.94);
    c.stroke();
  } else if (m.flag === "poland") {
    // four-cornered red cap with a fur band
    path((p) => {
      p.moveTo(-r * 0.78, -r * 0.6);
      p.lineTo(-r * 0.92, -r * 1.46);
      p.lineTo(0, -r * 1.24);
      p.lineTo(r * 0.92, -r * 1.46);
      p.lineTo(r * 0.78, -r * 0.6);
      p.closePath();
    }, "#d3242d");
    path((p) => {
      p.moveTo(-r * 1.0, -r * 0.2);
      p.quadraticCurveTo(-r * 0.98, -r * 0.86, -r * 0.74, -r * 0.86);
      p.quadraticCurveTo(0, -r * 1.1, r * 0.74, -r * 0.86);
      p.quadraticCurveTo(r * 0.98, -r * 0.86, r * 1.0, -r * 0.2);
      p.quadraticCurveTo(0, -r * 0.66, -r * 1.0, -r * 0.2);
      p.closePath();
    }, "#3a2a22");
  } else if (m.flag === "russia") {
    // fur cap with a red top
    path((p) => {
      p.moveTo(-r * 0.66, -r * 0.7);
      p.quadraticCurveTo(-r * 0.5, -r * 1.56, r * 0.1, -r * 1.56);
      p.quadraticCurveTo(r * 0.62, -r * 1.4, r * 0.66, -r * 0.7);
      p.closePath();
    }, "#c4262b");
    path((p) => {
      for (let i = 0; i <= 10; i++) {
        const q = Math.PI * (1.1 + (0.8 * i) / 10);
        const rr = r * (1.06 + (i % 2) * 0.09);
        if (i === 0) p.moveTo(Math.cos(q) * rr, Math.sin(q) * rr);
        else p.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
      }
      p.lineTo(r * 0.92, -r * 0.16);
      p.quadraticCurveTo(0, -r * 0.66, -r * 0.92, -r * 0.16);
      p.closePath();
    }, "#6b4326");
  } else if (m.flag === "france") {
    path((p) => {
      p.moveTo(-r * 0.8, -r * 0.62);
      p.lineTo(-r * 0.6, -r * 1.4);
      p.quadraticCurveTo(0, -r * 1.56, r * 0.6, -r * 1.34);
      p.lineTo(r * 0.8, -r * 0.62);
      p.quadraticCurveTo(0, -r * 0.92, -r * 0.8, -r * 0.62);
      p.closePath();
    }, "#d3242d");
    path((p) => {
      p.moveTo(-r * 1.04, -r * 0.22);
      p.quadraticCurveTo(0, -r * 0.56, r * 1.04, -r * 0.22);
      p.lineTo(r * 0.82, -r * 0.7);
      p.quadraticCurveTo(0, -r * 0.98, -r * 0.82, -r * 0.7);
      p.closePath();
    }, "#1c2a63");
  } else if (m.flag === "mongolia") {
    path((p) => {
      p.moveTo(-r * 0.62, -r * 0.72);
      p.quadraticCurveTo(-r * 0.4, -r * 1.35, 0, -r * 1.62);
      p.quadraticCurveTo(r * 0.4, -r * 1.35, r * 0.62, -r * 0.72);
      p.closePath();
    }, "#1f5fae");
    path((p) => {
      for (let i = 0; i <= 8; i++) {
        const q = Math.PI * (1.12 + (0.76 * i) / 8);
        const rr = r * (0.98 + (i % 2) * 0.1);
        if (i === 0) p.moveTo(Math.cos(q) * rr, Math.sin(q) * rr);
        else p.lineTo(Math.cos(q) * rr, Math.sin(q) * rr);
      }
      p.lineTo(r * 0.78, -r * 0.42);
      p.quadraticCurveTo(0, -r * 0.8, -r * 0.78, -r * 0.42);
      p.closePath();
    }, "#7a4d28");
    path((p) => p.arc(0, -r * 1.64, r * 0.13, 0, TAU), "#c4272f");
  } else if (m.flag === "japan") {
    path((p) => {
      p.moveTo(-r * 1.08, -r * 0.2);
      p.quadraticCurveTo(-r * 1.0, -r * 1.25, 0, -r * 1.28);
      p.quadraticCurveTo(r * 1.0, -r * 1.25, r * 1.08, -r * 0.2);
      p.lineTo(r * 0.8, -r * 0.4);
      p.quadraticCurveTo(0, -r * 0.72, -r * 0.8, -r * 0.4);
      p.closePath();
    }, "#23262f");
    path((p) => {
      p.moveTo(-r * 0.12, -r * 0.8);
      p.quadraticCurveTo(-r * 0.7, -r * 1.1, -r * 0.72, -r * 1.75);
      p.quadraticCurveTo(-r * 0.3, -r * 1.2, 0, -r * 1.12);
      p.quadraticCurveTo(r * 0.3, -r * 1.2, r * 0.72, -r * 1.75);
      p.quadraticCurveTo(r * 0.7, -r * 1.1, r * 0.12, -r * 0.8);
      p.closePath();
    }, "#f0c04a");
  } else if (m.flag === "spain") {
    // morion
    path((p) => {
      p.moveTo(-r * 0.55, -r * 0.9);
      p.quadraticCurveTo(0, -r * 2.1, r * 0.55, -r * 0.9);
      p.closePath();
    }, "#9aa5b5");
    path((p) => {
      p.moveTo(-r * 0.86, -r * 0.44);
      p.quadraticCurveTo(-r * 0.8, -r * 1.2, 0, -r * 1.22);
      p.quadraticCurveTo(r * 0.8, -r * 1.2, r * 0.86, -r * 0.44);
      p.closePath();
    }, "#c3ccd8");
    path((p) => {
      p.moveTo(-r * 1.3, -r * 0.84);
      p.quadraticCurveTo(0, -r * 0.14, r * 1.3, -r * 0.84);
      p.quadraticCurveTo(r * 0.8, -r * 0.2, 0, -r * 0.16);
      p.quadraticCurveTo(-r * 0.8, -r * 0.2, -r * 1.3, -r * 0.84);
      p.closePath();
    }, "#e4e9f0");
  } else if (m.flag === "england") {
    // sailor's red cap
    path((p) => {
      p.moveTo(-r * 0.85, -r * 0.5);
      p.quadraticCurveTo(-r * 0.9, -r * 1.3, 0, -r * 1.35);
      p.quadraticCurveTo(r * 0.95, -r * 1.3, r * 0.85, -r * 0.5);
      p.quadraticCurveTo(0, -r * 0.82, -r * 0.85, -r * 0.5);
      p.closePath();
    }, "#31507e");
  } else {
    const gold = m.flag === "rome";
    path((p) => {
      p.moveTo(-r * 1.02, -r * 0.24);
      p.quadraticCurveTo(-r * 0.98, -r * 1.2, 0, -r * 1.2);
      p.quadraticCurveTo(r * 0.98, -r * 1.2, r * 1.02, -r * 0.24);
      p.quadraticCurveTo(0, -r * 0.72, -r * 1.02, -r * 0.24);
      p.closePath();
    }, gold ? "#d9a53a" : "#b9c2cf");
    path((p) => {
      p.moveTo(-r * 0.85, -r * 1.02);
      for (let i = 0; i <= 6; i++) {
        const q = Math.PI * (1.18 + (0.66 * i) / 6);
        p.lineTo(Math.cos(q) * r * 1.22, Math.sin(q) * r * 1.2);
        p.lineTo(Math.cos(q + 0.13) * r * (1.62 + 0.06 * rnd(i, 3)), Math.sin(q + 0.13) * r * 1.62);
      }
      p.closePath();
    }, gold ? "#c4262b" : "#6a2fa8");
  }
  if (m.snow && m.snow > 0.03) {
    const s = m.snow;
    path((p) => {
      p.moveTo(-r * 1.02, -r * 0.82);
      p.quadraticCurveTo(-r * 0.9, -r * (1.1 + 0.5 * s), -r * 0.3, -r * (1.2 + 0.55 * s));
      p.quadraticCurveTo(r * 0.3, -r * (1.3 + 0.65 * s), r * 0.8, -r * (1.1 + 0.4 * s));
      p.quadraticCurveTo(r * 1.1, -r * 1.0, r * 1.0, -r * 0.82);
      p.quadraticCurveTo(r * 0.7, -r * 1.06, r * 0.36, -r * 0.96);
      p.quadraticCurveTo(0, -r * 1.16, -r * 0.4, -r * 0.94);
      p.quadraticCurveTo(-r * 0.7, -r * 1.08, -r * 1.02, -r * 0.82);
      p.closePath();
    }, "#f6fbff");
  }
  if (m.weapon === "bow") {
    const k = r * 0.95;
    c.lineCap = "round";
    for (const [col, lw] of [[INK, w * 2.6], ["#8a4a1e", w * 1.3]] as const) {
      c.strokeStyle = col;
      c.lineWidth = lw;
      c.beginPath();
      c.moveTo(k, -r * 0.75);
      c.quadraticCurveTo(k + r * 0.25, -r * 0.5, k + r * 0.42, r * 0.1);
      c.quadraticCurveTo(k + r * 0.25, r * 0.7, k, r * 0.95);
      c.stroke();
    }
    c.strokeStyle = "#efe6d2";
    c.lineWidth = w * 0.6;
    c.beginPath();
    c.moveTo(k, -r * 0.75);
    c.lineTo(k - r * 0.3, r * 0.1);
    c.lineTo(k, r * 0.95);
    c.stroke();
  }
  c.restore();
};
