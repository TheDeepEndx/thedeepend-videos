import { INK, TAU, rnd } from "./base";
import type { Ctx } from "./base";

/** Small soldiers (riders, crews, rowers): a ball in its flag with a hat, eyes and a weapon. */
export type Mini = { flag: "mongolia" | "japan" | "rome" | "carthage" | "spain" | "england"; weapon?: "bow" | "lance" | "spear" | "sword" | "none"; look?: number; lean?: number; t?: number; eyes?: "angry" | "shock" };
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
    else {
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
    c.arc(ex + lk * 0.6, 0, r * 0.085, 0, TAU);
    c.fill();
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
  if (m.flag === "mongolia") {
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
