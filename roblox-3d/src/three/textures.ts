import * as THREE from "three";

/**
 * Procedural, deterministic canvas textures. All are light greyscale so they
 * multiply with a material's colour: existing colour choices keep working.
 */

const seeded = (seed: number) => {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
};

type Painter = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;

const grey = (v: number, a = 1) => {
  const c = Math.max(0, Math.min(255, Math.round(v * 255)));
  return `rgba(${c},${c},${c},${a})`;
};

const speckle = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, lo: number, hi: number, size = 2, alpha = 0.35) => {
  for (let i = 0; i < n; i++) {
    g.fillStyle = grey(lo + r() * (hi - lo), alpha);
    const s = size * (0.5 + r());
    g.fillRect(r() * w, r() * h, s, s);
  }
};

/** Soft darkening toward the edges of a face, like Roblox's baked part shading. */
const edgeShade = (g: CanvasRenderingContext2D, w: number, h: number, strength = 0.22, width = 0.12) => {
  const ew = w * width;
  const eh = h * width;
  const sides: [number, number, number, number, number, number, number, number][] = [
    [0, 0, ew, 0, 0, 0, ew, h],
    [w, 0, w - ew, 0, w - ew, 0, ew, h],
    [0, 0, 0, eh, 0, 0, w, eh],
    [0, h, 0, h - eh, 0, h - eh, w, eh],
  ];
  for (const [x0, y0, x1, y1, rx, ry, rw, rh] of sides) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, `rgba(0,0,0,${strength})`);
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(rx, ry, rw, rh);
  }
};

const PAINTERS: Record<string, { size: [number, number]; paint: Painter }> = {
  // Generic part: fine grain + soft edge shading.
  part: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.97);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 900, 0.82, 1, 2, 0.25);
      edgeShade(g, w, h, 0.16, 0.1);
    },
  },
  // Clothing: soft vertical light falloff, fabric grain, a few wrinkles.
  shirt: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, grey(1));
      gr.addColorStop(1, grey(0.84));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 2500, 0.75, 1, 1.5, 0.18);
      g.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const x = r() * w;
        const y = h * (0.25 + r() * 0.7);
        g.strokeStyle = grey(0.55, 0.28);
        g.lineWidth = 2 + r() * 3;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x + (r() - 0.5) * 60, y + 20 + r() * 25, x + (r() - 0.5) * 90, y + 40 + r() * 30);
        g.stroke();
      }
      // Hem / ribbing at the bottom.
      g.fillStyle = grey(0.72, 0.9);
      g.fillRect(0, h - 22, w, 22);
      for (let x = 0; x < w; x += 6) {
        g.fillStyle = grey(0.6, 0.5);
        g.fillRect(x, h - 22, 2, 22);
      }
      edgeShade(g, w, h, 0.2, 0.09);
    },
  },
  jeans: {
    size: [256, 512],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.95);
      g.fillRect(0, 0, w, h);
      // Diagonal twill.
      g.strokeStyle = grey(0.7, 0.18);
      g.lineWidth = 1.5;
      for (let i = -h; i < w; i += 5) {
        g.beginPath();
        g.moveTo(i, h);
        g.lineTo(i + h, 0);
        g.stroke();
      }
      speckle(g, w, h, r, 1800, 0.7, 1, 1.5, 0.2);
      // Seams.
      g.strokeStyle = grey(0.45, 0.55);
      g.lineWidth = 3;
      g.setLineDash([7, 5]);
      g.beginPath();
      g.moveTo(w * 0.18, 0);
      g.lineTo(w * 0.18, h);
      g.stroke();
      g.beginPath();
      g.moveTo(w * 0.5, h * 0.05);
      g.quadraticCurveTo(w * 0.62, h * 0.18, w * 0.5, h * 0.24);
      g.stroke();
      g.setLineDash([]);
      // Knee creases.
      for (let i = 0; i < 5; i++) {
        const y = h * (0.45 + r() * 0.15);
        g.strokeStyle = grey(0.5, 0.3);
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(w * (0.2 + r() * 0.2), y);
        g.lineTo(w * (0.55 + r() * 0.3), y + (r() - 0.5) * 20);
        g.stroke();
      }
      // Worn hem.
      g.fillStyle = grey(0.62, 0.6);
      g.fillRect(0, h * 0.9, w, h * 0.1);
      edgeShade(g, w, h, 0.22, 0.1);
    },
  },
  skin: {
    size: [128, 128],
    paint: (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, grey(1));
      gr.addColorStop(1, grey(0.9));
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      edgeShade(g, w, h, 0.12, 0.12);
    },
  },
  shoe: {
    size: [128, 128],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.95);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 300, 0.6, 1, 2, 0.3);
      g.fillStyle = grey(1.0);
      g.fillRect(0, h * 0.72, w, h * 0.28);
      edgeShade(g, w, h, 0.25, 0.1);
    },
  },
  grass: {
    size: [512, 512],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.9);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 60; i++) {
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        void gr;
        g.fillStyle = grey(0.75 + r() * 0.3, 0.25);
        g.beginPath();
        g.arc(r() * w, r() * h, 20 + r() * 60, 0, Math.PI * 2);
        g.fill();
      }
      for (let i = 0; i < 9000; i++) {
        g.strokeStyle = grey(0.6 + r() * 0.45, 0.5);
        g.lineWidth = 1;
        const x = r() * w;
        const y = r() * h;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 5);
        g.stroke();
      }
    },
  },
  asphalt: {
    size: [512, 512],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.92);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 14000, 0.55, 1.1, 2, 0.35);
      for (let i = 0; i < 6; i++) {
        g.strokeStyle = grey(0.45, 0.35);
        g.lineWidth = 1.5;
        let x = r() * w;
        let y = r() * h;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 8; k++) {
          x += (r() - 0.5) * 40;
          y += (r() - 0.5) * 40;
          g.lineTo(x, y);
        }
        g.stroke();
      }
    },
  },
  concrete: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.96);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 4000, 0.7, 1, 2, 0.22);
      g.fillStyle = grey(0.55, 0.6);
      g.fillRect(0, 0, w, 3);
      g.fillRect(0, 0, 3, h);
    },
  },
  brick: {
    size: [512, 512],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.82);
      g.fillRect(0, 0, w, h);
      const bh = h / 16;
      const bw = w / 4;
      for (let row = 0; row < 16; row++) {
        const off = row % 2 ? bw / 2 : 0;
        for (let col = -1; col < 5; col++) {
          g.fillStyle = grey(0.78 + r() * 0.24);
          g.fillRect(col * bw + off + 2, row * bh + 2, bw - 4, bh - 4);
          speckle(g, 0, 0, r, 0, 0, 0);
        }
      }
      speckle(g, w, h, r, 3000, 0.6, 1, 2, 0.2);
    },
  },
  siding: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      const rows = 12;
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const gr = g.createLinearGradient(0, i * rh, 0, (i + 1) * rh);
        gr.addColorStop(0, grey(0.82));
        gr.addColorStop(0.85, grey(1));
        gr.addColorStop(1, grey(0.7));
        g.fillStyle = gr;
        g.fillRect(0, i * rh, w, rh);
      }
      speckle(g, w, h, r, 800, 0.8, 1, 1.5, 0.15);
    },
  },
  shingle: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.85);
      g.fillRect(0, 0, w, h);
      const rows = 10;
      const rh = h / rows;
      for (let i = 0; i < rows; i++) {
        const off = (i % 2) * 16;
        for (let x = -off; x < w; x += 32) {
          g.fillStyle = grey(0.7 + r() * 0.3);
          g.fillRect(x + 1, i * rh + 1, 30, rh - 2);
        }
        g.fillStyle = grey(0.45, 0.6);
        g.fillRect(0, (i + 1) * rh - 3, w, 3);
      }
      speckle(g, w, h, r, 2500, 0.5, 1, 1.5, 0.3);
    },
  },
  wood: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.9);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        g.strokeStyle = grey(0.6 + r() * 0.4, 0.35);
        g.lineWidth = 1 + r() * 2;
        const x = r() * w;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + (r() - 0.5) * 20, h * 0.3, x + (r() - 0.5) * 20, h * 0.7, x + (r() - 0.5) * 10, h);
        g.stroke();
      }
      edgeShade(g, w, h, 0.18, 0.08);
    },
  },
  carpet: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.9);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 12000, 0.6, 1.1, 1.5, 0.35);
    },
  },
  marble: {
    size: [512, 512],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.95);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 18; i++) {
        g.strokeStyle = grey(0.5 + r() * 0.3, 0.25);
        g.lineWidth = 1 + r() * 3;
        let x = r() * w;
        let y = r() * h;
        g.beginPath();
        g.moveTo(x, y);
        for (let k = 0; k < 10; k++) {
          x += (r() - 0.3) * 60;
          y += (r() - 0.5) * 60;
          g.lineTo(x, y);
        }
        g.stroke();
      }
      speckle(g, w, h, r, 3000, 0.7, 1, 2, 0.2);
    },
  },
  plaster: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.97);
      g.fillRect(0, 0, w, h);
      speckle(g, w, h, r, 5000, 0.82, 1, 2, 0.18);
    },
  },
  leaves: {
    size: [256, 256],
    paint: (g, w, h, r) => {
      g.fillStyle = grey(0.85);
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 700; i++) {
        g.fillStyle = grey(0.55 + r() * 0.5, 0.6);
        g.beginPath();
        g.ellipse(r() * w, r() * h, 4 + r() * 6, 2 + r() * 4, r() * Math.PI, 0, Math.PI * 2);
        g.fill();
      }
    },
  },
};

export type TexKind = keyof typeof PAINTERS;

const baseCache = new Map<string, HTMLCanvasElement>();
const texCache = new Map<string, THREE.Texture>();

const baseCanvas = (kind: string) => {
  let c = baseCache.get(kind);
  if (!c) {
    const p = PAINTERS[kind] ?? PAINTERS.part;
    c = document.createElement("canvas");
    [c.width, c.height] = p.size;
    const g = c.getContext("2d")!;
    let seed = 0;
    for (const ch of kind) seed = seed * 31 + ch.charCodeAt(0);
    p.paint(g, c.width, c.height, seeded(seed));
    baseCache.set(kind, c);
  }
  return c;
};

/** Texture of a kind, repeated rep times; shared across meshes with the same key. */
export const getTex = (kind: string, rep: [number, number] = [1, 1]) => {
  const rx = Math.max(0.25, Math.round(rep[0] * 4) / 4);
  const ry = Math.max(0.25, Math.round(rep[1] * 4) / 4);
  const key = `${kind}:${rx}:${ry}`;
  let t = texCache.get(key);
  if (!t) {
    t = new THREE.CanvasTexture(baseCanvas(kind));
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
    t.anisotropy = 8;
    texCache.set(key, t);
  }
  return t;
};
