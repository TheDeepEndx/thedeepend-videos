import * as THREE from "three";

/**
 * Everything that is PAINTED on an avatar: clothes (one flat picture per body part, like real Roblox
 * clothing) and faces (smooth drawn lines, no pixels). All drawings are our own.
 */
export const PPU = 200; // pixels per stud

export type Top = "tee" | "jersey" | "hoodie" | "sweater" | "striped" | "suit" | "flannel" | "polo" | "dress" | "apron" | "vest" | "none";
export type Bottom = "jeans" | "track" | "khaki" | "slacks" | "shorts" | "skirt";
export type Outfit = {
  skin: string; top: Top; shirt: string; accent: string; print?: string; printColor: string; backName?: string; backNumber?: string; backColor: string;
  bottom: Bottom; pants: string; pantStripe?: string; shoes: string; tie?: string;
};
export type PartKind = "torso" | "arm" | "leg";
export type FaceKey = "F" | "B" | "R" | "L" | "T" | "D";

const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export const rng = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const shade = (hex: string, k: number) => {
  const c = new THREE.Color(hex); const h = { h: 0, s: 0, l: 0 }; c.getHSL(h, THREE.SRGBColorSpace);
  c.setHSL(h.h, Math.min(1, h.s * (k < 0 ? 1.05 : 0.97)), Math.max(0, Math.min(1, h.l + k)), THREE.SRGBColorSpace); return `#${c.getHexString(THREE.SRGBColorSpace)}`;
};
const lum = (hex: string) => { const h = { h: 0, s: 0, l: 0 }; new THREE.Color(hex).getHSL(h, THREE.SRGBColorSpace); return h.l; };
type G = CanvasRenderingContext2D;

/** Soft painted folds: a dark blurred stroke with a light one beside it. */
const fold = (g: G, pts: [number, number][], w: number, a: number) => {
  const go = (dx: number, dy: number, col: string, lw: number) => {
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round"; g.beginPath(); g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
    if (pts.length === 3) g.quadraticCurveTo(pts[1][0] + dx, pts[1][1] + dy, pts[2][0] + dx, pts[2][1] + dy); else g.lineTo(pts[1][0] + dx, pts[1][1] + dy);
    g.stroke();
  };
  g.save(); g.filter = `blur(${w * 0.45}px)`; go(0, 0, `rgba(0,0,12,${a})`, w); go(w * 0.5, -w * 0.75, `rgba(255,255,255,${a * 0.55})`, w * 0.7); g.restore();
};
const vgrad = (g: G, w: number, h: number, stops: [number, string][]) => { const k = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => k.addColorStop(p, c)); g.fillStyle = k; g.fillRect(0, 0, w, h); };
const hgrad = (g: G, w: number, h: number, stops: [number, string][]) => { const k = g.createLinearGradient(0, 0, w, 0); stops.forEach(([p, c]) => k.addColorStop(p, c)); g.fillStyle = k; g.fillRect(0, 0, w, h); };
/** The darker border every hand-made Roblox shirt has, so the block edges read clearly. */
const edges = (g: G, w: number, h: number, a = 0.2) => {
  hgrad(g, w, h, [[0, `rgba(0,0,14,${a})`], [0.1, "rgba(0,0,14,0)"], [0.9, "rgba(0,0,14,0)"], [1, `rgba(0,0,14,${a})`]]);
};
const line = (g: G, x0: number, y0: number, x1: number, y1: number, c: string, lw: number, dash?: number[]) => { g.save(); g.strokeStyle = c; g.lineWidth = lw; if (dash) g.setLineDash(dash); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.restore(); };
const rib = (g: G, y: number, w: number, h: number, base: string) => {
  g.fillStyle = shade(base, -0.05); g.fillRect(0, y, w, h); for (let x = 3; x < w; x += 9) { g.fillStyle = "rgba(0,0,14,0.2)"; g.fillRect(x, y, 3, h); }
  line(g, 0, y, w, y, "rgba(0,0,14,0.45)", 4); line(g, 0, y + 4, w, y + 4, "rgba(255,255,255,0.1)", 2);
};
const text = (g: G, s: string, x: number, y: number, maxW: number, size: number, c: string, st?: string, font = "900") => {
  let z = size; const set = () => (g.font = `${font} ${z}px Inter, "Arial Black", Arial, sans-serif, "Noto Color Emoji"`); set(); while (g.measureText(s).width > maxW && z > 8) { z -= 2; set(); }
  g.textAlign = "center"; g.textBaseline = "middle"; if (st) { g.lineWidth = z * 0.16; g.strokeStyle = st; g.lineJoin = "round"; g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y);
};

const clothFolds = (g: G, w: number, h: number, r: () => number, n: number, a: number) => {
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, y = h * (0.1 + (0.8 * (i + r() * 0.8)) / n), len = w * (0.22 + r() * 0.26), dy = h * (0.04 + r() * 0.09) * (y > h * 0.55 ? -1 : 1);
    const x0 = left ? 0 : w, x1 = left ? len : w - len; fold(g, [[x0, y], [(x0 + x1) / 2, y + dy * 0.25], [x1, y + dy]], 9 + r() * 12, a * (0.6 + r() * 0.5));
  }
};

const drawTop = (g: G, o: Outfit, part: PartKind, f: FaceKey, w: number, h: number) => {
  const r = rng(hash(o.top + o.shirt + part + f)), base = o.shirt, dark = lum(base) < 0.18, a = dark ? 0.3 : lum(base) > 0.7 ? 0.1 : 0.16;
  const u = PPU, arm = part === "arm";
  const short = o.top === "tee" || o.top === "jersey" || o.top === "polo" || o.top === "dress" || o.top === "apron" || o.top === "vest";
  if (f === "D" && arm) { g.fillStyle = o.skin; g.fillRect(0, 0, w, h); return; }
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (f === "T" || f === "D") {
    if (o.top === "jersey" && !arm) for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? base : o.accent; g.fillRect((i * w) / 5, 0, w / 5 + 1, h); }
    if (f === "T" && !arm) { g.fillStyle = o.skin; g.beginPath(); g.ellipse(w / 2, h / 2, u * 0.5, u * 0.42, 0, 0, 7); g.fill(); g.strokeStyle = shade(base, -0.1); g.lineWidth = 12; g.stroke(); }
    if (f === "T") { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, 0, w, h); } return;
  }
  const FB = f === "F" || f === "B";
  // pattern
  if (o.top === "jersey") {
    if (!arm) { const n = FB ? 5 : 2; for (let i = 0; i < n; i++) { g.fillStyle = (FB ? i % 2 === 0 : i === (f === "R" ? 1 : 0)) ? o.accent : base; if (!FB) g.fillStyle = base; g.fillRect((i * w) / n, 0, w / n + 1, h); } }
    else { g.fillStyle = o.accent; g.beginPath(); g.moveTo(0, u * 0.72); g.lineTo(w, u * 0.58); g.lineTo(w, u * 0.86); g.lineTo(0, u * 0.86); g.fill(); }
  }
  if (o.top === "striped" || o.top === "sweater") { const s = u * 0.3; if (o.top === "striped") for (let y = u * 0.12; y < h; y += s) { g.fillStyle = o.accent; g.fillRect(0, y, w, s * 0.5); } else { g.fillStyle = o.accent; g.fillRect(0, u * 0.62, w, u * 0.34); g.fillStyle = shade(o.accent, 0.12); g.fillRect(0, u * 0.74, w, u * 0.08); } }
  if (o.top === "flannel") { for (let y = 0; y < h; y += u * 0.36) { g.fillStyle = "rgba(0,0,10,0.34)"; g.fillRect(0, y, w, u * 0.16); g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(0, y + u * 0.24, w, 5); } for (let x = u * 0.04; x < w; x += u * 0.36) { g.fillStyle = "rgba(0,0,10,0.34)"; g.fillRect(x, 0, u * 0.16, h); g.fillStyle = "rgba(255,255,255,0.16)"; g.fillRect(x + u * 0.24, 0, 5, h); } }
  vgrad(g, w, h, [[0, "rgba(255,255,255,0.09)"], [0.3, "rgba(255,255,255,0.0)"], [0.75, "rgba(0,0,14,0.05)"], [1, "rgba(0,0,14,0.2)"]]);
  if (o.top !== "suit" || arm) clothFolds(g, w, h, r, arm ? 5 : 7, a);
  if (!arm && FB) { fold(g, [[0, u * 0.42], [w * 0.16, u * 0.62], [w * 0.3, u * 0.66]], 18, a * 1.1); fold(g, [[w, u * 0.42], [w * 0.84, u * 0.62], [w * 0.7, u * 0.66]], 18, a * 1.1); }
  edges(g, w, h, dark ? 0.3 : 0.17);
  const ln = dark ? "rgba(255,255,255,0.13)" : "rgba(0,0,14,0.42)";
  if (arm) {
    const cut = short ? u * 1.0 : h - u * 0.3;
    if (o.top === "hoodie" || o.top === "sweater" || o.top === "striped") rib(g, cut - u * 0.18, w, u * 0.18, o.top === "hoodie" ? base : shade(o.accent, -0.05));
    if (o.top === "suit") { g.fillStyle = "#f4f4f4"; g.fillRect(0, cut - u * 0.07, w, u * 0.07); line(g, 0, cut - u * 0.07, w, cut - u * 0.07, "rgba(0,0,0,0.5)", 3); if (f === "B") for (let i = 0; i < 3; i++) { g.fillStyle = "#111"; g.beginPath(); g.arc(w * 0.75, cut - u * (0.16 + i * 0.1), 6, 0, 7); g.fill(); } }
    if (o.top === "jersey") { g.fillStyle = shade(base, -0.13); g.fillRect(0, cut - u * 0.13, w, u * 0.13); }
    if (o.top === "tee" || o.top === "polo" || o.top === "dress") line(g, 0, cut - 14, w, cut - 14, ln, 4);
    if (o.top === "flannel") line(g, 0, cut - u * 0.16, w, cut - u * 0.16, "rgba(0,0,0,0.5)", 5);
    // skin below the sleeve
    g.fillStyle = o.skin; g.fillRect(0, cut, w, h - cut); g.save(); g.beginPath(); g.rect(0, cut, w, h - cut); g.clip();
    const k = g.createLinearGradient(0, cut, 0, cut + u * 0.22); k.addColorStop(0, "rgba(60,20,0,0.42)"); k.addColorStop(1, "rgba(60,20,0,0)"); g.fillStyle = k; g.fillRect(0, cut, w, u * 0.22); edges(g, w, h, 0.09); g.restore();
    return;
  }
  // torso details
  const neck = (rx: number, ry: number, band: string, skinIn = true) => { if (f === "B") { g.fillStyle = band; g.beginPath(); g.ellipse(w / 2, 0, rx * 0.98, ry * 0.42, 0, 0, 7); g.fill(); return; } g.fillStyle = band; g.beginPath(); g.ellipse(w / 2, 0, rx + 15, ry + 15, 0, 0, 7); g.fill(); if (skinIn) { g.fillStyle = o.skin; g.beginPath(); g.ellipse(w / 2, 0, rx, ry, 0, 0, 7); g.fill(); g.fillStyle = "rgba(60,20,0,0.25)"; g.fill(); } };
  if (FB) {
    if (o.top === "tee" || o.top === "jersey" || o.top === "striped" || o.top === "sweater") neck(u * 0.46, u * 0.2, o.top === "jersey" ? shade(base, -0.12) : shade(base, -0.07));
    if (o.top === "tee") line(g, 0, h - 18, w, h - 18, ln, 4, [12, 7]);
    if (o.top === "sweater" || o.top === "striped") rib(g, h - u * 0.2, w, u * 0.2, shade(o.accent, -0.05));
    if (o.top === "hoodie") {
      rib(g, h - u * 0.2, w, u * 0.2, base);
      if (f === "F") {
        neck(u * 0.42, u * 0.2, shade(base, -0.07)); g.strokeStyle = "rgba(0,0,14,0.4)"; g.lineWidth = 6;
        g.beginPath(); g.moveTo(w / 2 - u * 0.62, 0); g.quadraticCurveTo(w / 2 - u * 0.34, u * 0.46, w / 2, u * 0.4); g.quadraticCurveTo(w / 2 + u * 0.34, u * 0.46, w / 2 + u * 0.62, 0); g.stroke();
        for (const s of [-1, 1]) { line(g, w / 2 + s * u * 0.2, u * 0.34, w / 2 + s * u * 0.23, u * 0.95, "rgba(0,0,14,0.5)", 15); line(g, w / 2 + s * u * 0.2, u * 0.34, w / 2 + s * u * 0.23, u * 0.94, o.accent, 9); g.fillStyle = "#d9d9d9"; g.fillRect(w / 2 + s * u * 0.23 - 6, u * 0.93, 12, 16); }
        g.fillStyle = "rgba(0,0,14,0.1)"; g.strokeStyle = "rgba(0,0,14,0.5)"; g.lineWidth = 5; g.beginPath(); g.moveTo(w * 0.24, h - u * 0.22); g.lineTo(w * 0.24, h - u * 0.42); g.lineTo(w * 0.34, h - u * 0.72); g.lineTo(w * 0.66, h - u * 0.72); g.lineTo(w * 0.76, h - u * 0.42); g.lineTo(w * 0.76, h - u * 0.22); g.closePath(); g.fill(); g.stroke();
      } else { g.fillStyle = shade(base, -0.05); g.strokeStyle = "rgba(0,0,14,0.4)"; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.12, 0); g.quadraticCurveTo(w * 0.16, u * 0.8, w / 2, u * 0.86); g.quadraticCurveTo(w * 0.84, u * 0.8, w * 0.88, 0); g.fill(); g.stroke(); fold(g, [[w * 0.3, u * 0.2], [w / 2, u * 0.5], [w * 0.7, u * 0.2]], 20, 0.24); }
    }
    if (o.top === "polo" && f === "F") { neck(u * 0.3, u * 0.3, shade(base, -0.05)); for (const s of [-1, 1]) { g.fillStyle = o.accent; g.beginPath(); g.moveTo(w / 2 + s * u * 0.5, 0); g.lineTo(w / 2 + s * u * 0.4, u * 0.3); g.lineTo(w / 2 + s * u * 0.02, u * 0.24); g.lineTo(w / 2 + s * u * 0.26, 0); g.fill(); g.strokeStyle = "rgba(0,0,14,0.4)"; g.lineWidth = 4; g.stroke(); } line(g, w / 2, u * 0.24, w / 2, u * 0.7, "rgba(0,0,14,0.4)", 4); for (const y of [0.38, 0.56]) { g.fillStyle = "#f4f4f4"; g.beginPath(); g.arc(w / 2, u * y, 7, 0, 7); g.fill(); } }
    if (o.top === "flannel" && f === "F") { neck(u * 0.28, u * 0.34, shade(base, -0.05)); line(g, w / 2, u * 0.3, w / 2, h, "rgba(0,0,14,0.55)", 6); for (let y = 0.5; y < 2; y += 0.34) { g.fillStyle = "#efe9dc"; g.beginPath(); g.arc(w / 2 + 16, u * y, 8, 0, 7); g.fill(); } for (const s of [-1, 1]) { g.fillStyle = shade(base, 0.04); g.strokeStyle = "rgba(0,0,14,0.45)"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 + s * u * 0.5, 0); g.lineTo(w / 2 + s * u * 0.42, u * 0.34); g.lineTo(w / 2 + s * 8, u * 0.32); g.lineTo(w / 2 + s * u * 0.24, 0); g.fill(); g.stroke(); g.strokeRect(w / 2 + s * u * 0.55 - u * 0.2, u * 0.66, u * 0.4, u * 0.42); } }
    if (o.top === "suit" && f === "F") {
      g.fillStyle = "#f6f6f6"; g.beginPath(); g.moveTo(w / 2 - u * 0.42, 0); g.lineTo(w / 2, u * 1.18); g.lineTo(w / 2 + u * 0.42, 0); g.fill(); g.fillStyle = o.skin; g.beginPath(); g.moveTo(w / 2 - u * 0.2, 0); g.lineTo(w / 2, u * 0.16); g.lineTo(w / 2 + u * 0.2, 0); g.fill();
      g.fillStyle = o.tie ?? "#a3182a"; g.beginPath(); g.moveTo(w / 2 - 16, u * 0.14); g.lineTo(w / 2 + 16, u * 0.14); g.lineTo(w / 2 + 11, u * 0.26); g.lineTo(w / 2 + 24, u * 0.95); g.lineTo(w / 2, u * 1.1); g.lineTo(w / 2 - 24, u * 0.95); g.lineTo(w / 2 - 11, u * 0.26); g.fill();
      for (const s of [-1, 1]) { g.fillStyle = shade(base, 0.05); g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 4; g.beginPath(); g.moveTo(w / 2 + s * u * 0.42, 0); g.lineTo(w / 2 + s * u * 0.66, 0); g.lineTo(w / 2 + s * u * 0.6, u * 0.5); g.lineTo(w / 2 + s * u * 0.48, u * 0.55); g.lineTo(w / 2 + s * u * 0.56, u * 0.64); g.lineTo(w / 2, u * 1.22); g.fill(); g.stroke(); }
      line(g, w / 2, u * 1.2, w / 2, h, "rgba(0,0,0,0.6)", 5); for (const y of [1.32, 1.6]) { g.fillStyle = "#0c0c0c"; g.beginPath(); g.arc(w / 2 + 14, u * y, 9, 0, 7); g.fill(); } g.fillStyle = "#f1f1f1"; g.fillRect(w * 0.72, u * 0.72, u * 0.26, u * 0.07);
    }
    if (o.top === "apron" && f === "F") { neck(u * 0.4, u * 0.18, shade(base, -0.06)); g.fillStyle = o.accent; g.beginPath(); g.moveTo(w * 0.3, u * 0.5); g.lineTo(w * 0.7, u * 0.5); g.lineTo(w * 0.78, u * 1.0); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.lineTo(w * 0.22, u * 1.0); g.fill(); line(g, w * 0.3, u * 0.5, w * 0.24, 0, o.accent, 18); line(g, w * 0.7, u * 0.5, w * 0.76, 0, o.accent, 18); g.strokeStyle = "rgba(0,0,14,0.35)"; g.lineWidth = 4; g.strokeRect(w * 0.34, u * 1.25, w * 0.32, u * 0.4); }
    if (o.top === "vest") { neck(u * 0.4, u * 0.2, shade(base, -0.06)); for (const y of [0.95, 1.4]) { g.fillStyle = "#e9e9e9"; g.fillRect(0, u * y, w, u * 0.14); g.fillStyle = "rgba(255,255,255,0.6)"; g.fillRect(0, u * (y + 0.05), w, u * 0.03); } if (f === "F") line(g, w / 2, u * 0.2, w / 2, h, "rgba(0,0,0,0.5)", 6); }
    if (o.top === "dress") { neck(u * 0.42, u * 0.24, shade(base, 0.1)); g.fillStyle = o.accent; g.fillRect(0, u * 1.35, w, u * 0.16); }
    if (f === "F" && o.print) text(g, o.print, w / 2, u * (o.top === "hoodie" ? 1.13 : 0.98), w * 0.8, u * 0.32, o.printColor, undefined, "italic 900");
    if (f === "B" && o.backName) text(g, o.backName, w / 2, u * 0.42, w * 0.74, u * 0.34, o.backColor, shade(o.shirt, -0.13));
    if (f === "B" && o.backNumber) text(g, o.backNumber, w / 2, u * 1.14, w * 0.7, u * 1.08, o.backColor, shade(o.shirt, -0.13));
  } else { if (o.top === "hoodie" || o.top === "sweater" || o.top === "striped") rib(g, h - u * 0.2, w, u * 0.2, o.top === "hoodie" ? base : shade(o.accent, -0.05)); line(g, w / 2, 0, w / 2, h, "rgba(0,0,14,0.12)", 3); }
};

const drawBottom = (g: G, o: Outfit, f: FaceKey, w: number, h: number) => {
  // leg face runs from the hip (top) to the sole (bottom); the last 0.3 stud is the shoe
  const u = PPU, r = rng(hash(o.bottom + o.pants + f)), base = o.pants, dk = lum(base) < 0.18, shoeY = h - u * 0.3;
  if (f === "T") { g.fillStyle = base; g.fillRect(0, 0, w, h); return; }
  if (f === "D") { g.fillStyle = "#2b2b2b"; g.fillRect(0, 0, w, h); return; }
  const cut = o.bottom === "shorts" ? u * 1.02 : o.bottom === "skirt" ? u * 0.7 : shoeY;
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  if (o.bottom === "jeans") { const k = g.createRadialGradient(w / 2, h * 0.42, 5, w / 2, h * 0.42, w * 0.6); k.addColorStop(0, "rgba(255,255,255,0.2)"); k.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = k; g.fillRect(0, 0, w, h); }
  vgrad(g, w, h, [[0, "rgba(0,0,14,0.16)"], [0.2, "rgba(0,0,14,0)"], [0.8, "rgba(0,0,14,0.05)"], [1, "rgba(0,0,14,0.2)"]]);
  clothFolds(g, w, shoeY, r, 5, dk ? 0.28 : lum(base) > 0.7 ? 0.085 : 0.15);
  if (o.bottom !== "skirt") for (const [y, d] of [[0.8, 0.12], [0.95, -0.1], [1.52, 0.1], [1.62, -0.06]]) fold(g, [[w * 0.08, u * y], [w * 0.5, u * (y + d)], [w * 0.92, u * y]], 13, dk ? 0.28 : lum(base) > 0.7 ? 0.1 : 0.15);
  edges(g, w, h, dk ? 0.3 : 0.16);
  const ln = dk ? "rgba(255,255,255,0.16)" : "rgba(0,0,14,0.34)";
  if (o.bottom === "jeans" || o.bottom === "khaki") {
    if (f === "F") { g.strokeStyle = ln; g.lineWidth = 4; g.beginPath(); g.moveTo(0, u * 0.3); g.quadraticCurveTo(w * 0.3, u * 0.34, w * 0.42, 0); g.stroke(); line(g, w / 2 + 40, u * 0.4, w / 2 + 40, shoeY, ln, 3, [10, 6]); }
    if (f === "B") { g.strokeStyle = ln; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.22, u * 0.14); g.lineTo(w * 0.78, u * 0.14); g.lineTo(w * 0.76, u * 0.52); g.lineTo(w / 2, u * 0.62); g.lineTo(w * 0.24, u * 0.52); g.closePath(); g.stroke(); }
    if (f === "R" || f === "L") { line(g, w / 2, 0, w / 2, shoeY, ln, 4); line(g, w / 2 + 9, 0, w / 2 + 9, shoeY, ln, 2, [10, 6]); }
    line(g, 0, shoeY - 20, w, shoeY - 20, ln, 3);
  }
  if (o.bottom === "track" && o.pantStripe && (f === "R" || f === "L")) for (const x of [-0.12, 0, 0.12]) line(g, w / 2 + u * x, 0, w / 2 + u * x, shoeY, o.pantStripe, u * 0.055);
  if (o.bottom === "slacks" && (f === "F" || f === "B")) { line(g, w / 2, 0, w / 2, shoeY, dk ? "rgba(255,255,255,0.1)" : "rgba(0,0,14,0.2)", 4); }
  if (cut < shoeY) { line(g, 0, cut - 12, w, cut - 12, ln, 4); g.fillStyle = o.skin; g.fillRect(0, cut, w, shoeY - cut); const k = g.createLinearGradient(0, cut, 0, cut + u * 0.2); k.addColorStop(0, "rgba(60,20,0,0.42)"); k.addColorStop(1, "rgba(60,20,0,0)"); g.fillStyle = k; g.fillRect(0, cut, w, u * 0.2); g.fillStyle = "#f3f3f3"; g.fillRect(0, shoeY - u * 0.16, w, u * 0.16); g.fillStyle = "rgba(0,0,14,0.12)"; g.fillRect(0, shoeY - u * 0.16, w, 5); }
  // shoe
  g.fillStyle = o.shoes; g.fillRect(0, shoeY, w, h - shoeY); const sd = lum(o.shoes) < 0.3; g.fillStyle = "rgba(0,0,14,0.35)"; g.fillRect(0, shoeY, w, 8); g.fillStyle = sd ? "#e8e8e8" : shade(o.shoes, -0.12); g.fillRect(0, h - u * 0.085, w, u * 0.085); line(g, 0, h - u * 0.085, w, h - u * 0.085, "rgba(0,0,14,0.4)", 3);
  if (f === "F") { for (let i = 0; i < 3; i++) line(g, w * 0.34, shoeY + 14 + i * 10, w * 0.66, shoeY + 14 + i * 10, sd ? "#dddddd" : "rgba(0,0,14,0.4)", 4); }
};

export type Atlas = { tex: THREE.Texture; rect: Record<FaceKey, [number, number, number, number]> };
const atlasCache = new Map<string, Atlas>();
/** One picture per body part with six fields, exactly the size of the part: front, back, right, left, top, bottom. */
export const getAtlas = (part: PartKind, w: number, h: number, d: number, o: Outfit): Atlas => {
  const key = JSON.stringify([part, w, h, d, o]); const hit = atlasCache.get(key); if (hit) return hit;
  const u = PPU, W = Math.round((2 * w + 2 * d) * u), H = Math.round((h + d) * u), c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d")!;
  const cells: Record<FaceKey, [number, number, number, number]> = { F: [0, 0, w, h], B: [w, 0, w, h], R: [2 * w, 0, d, h], L: [2 * w + d, 0, d, h], T: [0, h, w, d], D: [w, h, w, d] };
  const rect = {} as Atlas["rect"];
  (Object.keys(cells) as FaceKey[]).forEach((f) => {
    const [x, y, cw, ch] = cells[f].map((v) => Math.round(v * u)); g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip(); g.translate(x, y);
    if (part === "leg") drawBottom(g, o, f, cw, ch); else drawTop(g, o, part, f, cw, ch); g.restore();
    rect[f] = [(x + 1) / W, 1 - (y + ch - 1) / H, (x + cw - 1) / W, 1 - (y + 1) / H];
  });
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const a = { tex, rect }; atlasCache.set(key, a); return a;
};

export type FaceName = "smile" | "grin" | "wink" | "neutral" | "frown" | "shock" | "evil" | "sad" | "blank" | "angry" | "smug" | "worried" | "cry" | "happy" | "tired" | "asleep";
export type FaceOpts = { face: FaceName; skin: string; blink: boolean; talk: number; glow: number; lashes: boolean; brows: string | null; mustache: string | null; glasses: string | null; blush: boolean; shine: boolean; wrinkles: boolean };
const faceCache = new Map<string, THREE.Texture>();
/** Flat drawn face, projected onto the front of the head. Units: head = 1.2 studs wide and tall; x right, y up. */
export const getFaceTexture = (o: FaceOpts): THREE.Texture => {
  const talk = Math.round(o.talk * 4) / 4; const key = JSON.stringify({ ...o, talk }); const hit = faceCache.get(key); if (hit) return hit;
  const S = 768, c = document.createElement("canvas"); c.width = c.height = S; const g = c.getContext("2d")!; const p = S / 1.2;
  const X = (x: number) => S / 2 + x * p, Y = (y: number) => S / 2 - y * p; const INK = "#0b0b0d";
  g.fillStyle = o.skin; g.fillRect(0, 0, S, S); g.lineCap = "round"; g.lineJoin = "round";
  const stroke = (pts: [number, number][], w: number, col = INK) => { g.strokeStyle = col; g.lineWidth = w * p; g.beginPath(); g.moveTo(X(pts[0][0]), Y(pts[0][1])); if (pts.length === 3) g.quadraticCurveTo(X(pts[1][0]), Y(pts[1][1]), X(pts[2][0]), Y(pts[2][1])); else pts.slice(1).forEach((q) => g.lineTo(X(q[0]), Y(q[1]))); g.stroke(); };
  const oval = (x: number, y: number, rx: number, ry: number, col: string) => { g.fillStyle = col; g.beginPath(); g.ellipse(X(x), Y(y), rx * p, ry * p, 0, 0, 7); g.fill(); };
  if (o.face !== "blank") {
    const f = o.face, ex = 0.125, ey = 0.12, big = f === "shock" ? 1.28 : f === "worried" ? 1.1 : 1, ec = o.glow > 0 ? "#ff1d1d" : INK;
    if (o.blush || f === "happy") for (const s of [-1, 1]) oval(s * 0.27, -0.02, 0.07, 0.038, "rgba(255,90,90,0.28)");
    for (const s of [-1, 1]) {
      const x = s * ex; const shut = o.blink || (f === "wink" && s === 1);
      if (f === "asleep") stroke([[x - 0.066, ey + 0.02], [x, ey - 0.075], [x + 0.066, ey + 0.02]], 0.034);
      else if (f === "happy" && !o.blink) stroke([[x - 0.065, ey - 0.03], [x, ey + 0.09], [x + 0.065, ey - 0.03]], 0.034);
      else if (f === "wink" && s === 1) { stroke([[x + 0.07, ey + 0.055], [x - 0.05, ey], [x + 0.07, ey - 0.055]].map((q) => q as [number, number]).slice(0, 2) as [number, number][], 0.034); stroke([[x - 0.05, ey], [x + 0.07, ey - 0.055]], 0.034); }
      else if (shut) stroke([[x - 0.06, ey], [x + 0.06, ey]], 0.03);
      else {
        if (f === "shock") { oval(x, ey + 0.01, 0.085, 0.125, INK); oval(x, ey + 0.01, 0.066, 0.106, "#ffffff"); oval(x, ey, 0.032, 0.05, ec); }
        else { oval(x, ey, 0.037 * big, 0.083 * big, ec); if (o.shine && o.glow <= 0) { oval(x + 0.012, ey + 0.036, 0.012, 0.018, "#ffffff"); } }
        if (f === "tired" || f === "smug" || f === "evil") { g.fillStyle = o.skin; g.fillRect(X(x - 0.08), Y(ey + 0.12), 0.16 * p, 0.075 * p); stroke([[x - 0.062, ey + 0.043], [x + 0.062, ey + 0.043]], 0.026); }
        if (f === "tired") stroke([[x - 0.05, ey - 0.12], [x, ey - 0.145], [x + 0.05, ey - 0.12]], 0.014, "rgba(80,40,60,0.55)");
        if (o.lashes) { stroke([[x + s * 0.03, ey + 0.07], [x + s * 0.085, ey + 0.115]], 0.022); stroke([[x + s * 0.035, ey + 0.035], [x + s * 0.098, ey + 0.06]], 0.02); }
      }
      const by = ey + 0.17, bc = o.brows ?? INK;
      const bw = (a: number, b: number, w = 0.036) => stroke([[x - s * 0.075, by + a], [x + s * 0.085, by + b]], w, bc);
      if (f === "angry" || f === "evil" || f === "frown") bw(-0.045, 0.035, 0.042); else if (f === "sad" || f === "worried" || f === "cry") bw(0.05, -0.02, 0.036); else if (f === "shock") bw(0.055, 0.05); else if (f === "smug") bw(s > 0 ? 0.05 : -0.01, s > 0 ? 0.06 : 0.0); else if (o.brows) bw(0.012, 0.0);
      if (f === "sad" && s === 1) { oval(x + 0.04, ey - 0.15, 0.026, 0.036, "#56b4ff"); oval(x + 0.047, ey - 0.137, 0.008, 0.012, "#e8f7ff"); }
      if (f === "cry") { g.fillStyle = "rgba(86,180,255,0.85)"; g.beginPath(); g.moveTo(X(x - 0.03), Y(ey - 0.08)); g.lineTo(X(x + 0.03), Y(ey - 0.08)); g.lineTo(X(x + 0.045), Y(-0.6)); g.lineTo(X(x - 0.045), Y(-0.6)); g.fill(); }
      if (o.wrinkles) { stroke([[x + s * 0.09, ey - 0.03], [x + s * 0.15, ey - 0.01]], 0.012, "rgba(90,50,30,0.6)"); stroke([[x + s * 0.09, ey - 0.055], [x + s * 0.145, ey - 0.065]], 0.012, "rgba(90,50,30,0.6)"); }
    }
    const open = (w: number, top: number, dep: number, teeth: boolean, tongue: boolean, flat = false) => {
      const shape = () => { g.beginPath(); g.moveTo(X(-w), Y(top)); if (flat) { g.quadraticCurveTo(X(0), Y(top - 0.02), X(w), Y(top)); } else g.lineTo(X(w), Y(top)); g.bezierCurveTo(X(w * 0.92), Y(top - dep * 1.32), X(-w * 0.92), Y(top - dep * 1.32), X(-w), Y(top)); g.closePath(); }; g.save(); shape(); g.fillStyle = "#4a0d14"; g.fill(); g.clip();
      if (tongue) oval(0, top - dep * 1.0, w * 0.62, dep * 0.42, "#e8586b"); if (teeth) { g.fillStyle = "#ffffff"; g.fillRect(X(-w), Y(top), 2 * w * p, dep * 0.3 * p); } g.restore(); shape(); g.strokeStyle = INK; g.lineWidth = 0.026 * p; g.stroke(); // draw the outline again: the tongue replaced the path
    };
    const my = -0.13;
    if (talk > 0 && f !== "shock" && f !== "grin" && f !== "cry") { const w = f === "neutral" || f === "tired" ? 0.1 : 0.13; if (f === "sad" || f === "frown" || f === "worried" || f === "angry") { g.fillStyle = "#4a0d14"; g.beginPath(); g.ellipse(X(0), Y(my - 0.06), w * p, (0.03 + talk * 0.075) * p, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.026 * p; g.stroke(); if (talk > 0.4) { g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(X(-w), Y(my + 0.05), 2 * w * p, 0.045 * p); g.restore(); } } else open(w, my, 0.05 + talk * 0.13, talk > 0.3, talk > 0.6); }
    else switch (f) {
      case "smile": stroke([[-0.185, my + 0.01], [0, my - 0.21], [0.185, my + 0.01]], 0.046); break;
      case "happy": case "grin": case "wink": open(0.2, my + 0.02, 0.2, true, true); break;
      case "asleep": oval(0.02, my - 0.07, 0.05, 0.06, "#4a0d14"); break;
      case "neutral": case "tired": stroke([[-0.12, my - 0.05], [0.12, my - 0.05]], 0.042); break;
      case "sad": case "frown": case "angry": stroke([[-0.14, my - 0.12], [0, my + 0.045], [0.14, my - 0.12]], 0.044); break;
      case "worried": stroke([[-0.13, my - 0.07], [-0.065, my - 0.02], [0, my - 0.07]], 0.036); stroke([[0, my - 0.07], [0.065, my - 0.12], [0.13, my - 0.07]], 0.036); break;
      case "cry": open(0.15, my - 0.17, -0.13, false, false); break;
      case "shock": oval(0, my - 0.09, 0.075, 0.105, INK); oval(0, my - 0.09, 0.052, 0.082, "#4a0d14"); break;
      case "smug": stroke([[-0.12, my - 0.055], [0.06, my - 0.1], [0.16, my + 0.03]], 0.042); break;
      case "evil": open(0.19, my + 0.01, 0.13, true, false); break;
    }
    if (o.mustache) { g.fillStyle = o.mustache; g.beginPath(); g.moveTo(X(0), Y(-0.045)); g.bezierCurveTo(X(0.1), Y(-0.02), X(0.2), Y(-0.05), X(0.235), Y(-0.135)); g.bezierCurveTo(X(0.13), Y(-0.12), X(0.06), Y(-0.13), X(0), Y(-0.105)); g.bezierCurveTo(X(-0.06), Y(-0.13), X(-0.13), Y(-0.12), X(-0.235), Y(-0.135)); g.bezierCurveTo(X(-0.2), Y(-0.05), X(-0.1), Y(-0.02), X(0), Y(-0.045)); g.fill(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; faceCache.set(key, t); return t;
};
