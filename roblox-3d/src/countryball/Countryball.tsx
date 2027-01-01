import React, { useId, useMemo } from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { geoArea, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import germanPieces from "./german-pieces.json";
import world from "world-atlas/countries-50m.json";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBarlow } from "@remotion/google-fonts/BarlowCondensed";
import reliefEurope from "./relief-europe.json";
import reliefAsia from "./relief-asia.json";
import reliefWorld from "./relief-world.json";
import reliefNorth from "./relief-north.json";

const { fontFamily: MONT } = loadFont("normal", { weights: ["900"], subsets: ["latin"] });
const { fontFamily: ANTON } = loadAnton("normal", { weights: ["400"], subsets: ["latin"] });
const { fontFamily: BARLOW } = loadBarlow("normal", { weights: ["700"], subsets: ["latin"] });
export const FONTS = { MONT, ANTON, BARLOW };

/* ---------- map ---------- */

type Feat = { id: string; properties: { name: string }; geometry: unknown };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COUNTRIES: Feat[] = (feature(world as any, (world as any).objects.countries) as any).features.filter((f: Feat) => {
  return !["010", "304"].includes(String(f.id)); // drop Antarctica and Greenland's huge outline
});

/** Germany before 1871 as jigsaw pieces (scripts/make_german_pieces.py). Not on the map unless a video passes `pieces`. */
type PieceFeat = Feat & { properties: { name: string; eye?: [number, number]; r?: number } };
const PIECES: Record<string, PieceFeat> = Object.fromEntries((germanPieces as unknown as { features: PieceFeat[] }).features.map((f) => [f.id, f]));
const landOf = (id: string): Feat | undefined => PIECES[id] ?? COUNTRIES.find((c) => String(c.id) === id);
/** One piece on the table: dx/dy = how far it lies from its place (pixels at zoom 1), rot in degrees, lift 0..1 = its shadow. */
export type Piece = { id: string; color: string; own?: boolean; dx?: number; dy?: number; rot?: number; scale?: number; lift?: number; /** outline 0..1 */ seam?: number; flash?: number; eyes?: { open: number; wide: number; look: [number, number] } };

export const SEA = "#5b6276";
export const COLORS: Record<string, string> = {
  "208": "#df4a52", // Denmark red
  "752": "#f0c040", // Sweden yellow
  "578": "#8d5fd3", // Norway purple
  "826": "#3d5fc4", // UK blue
  "372": "#53b06a", // Ireland green
  "246": "#e9eaf2", // Finland
  "276": "#f0a23c", // Germany orange
  "250": "#5a86e0", // France
  "528": "#f28a52", // Netherlands
  "056": "#f2d653", // Belgium
  "616": "#ec8fa6", // Poland
  "352": "#7fb3e6", // Iceland
  "643": "#5fa77a", // Russia
  "233": "#6fa0e0",
  "428": "#b55a6a",
  "440": "#d9c35a",
  "724": "#e8b64e",
  "380": "#45a85f",
  "756": "#e05a5a",
  "040": "#ee8e8e",
  "203": "#7a90dc",
  "620": "#5aa65a",
  "112": "#d06a6a",
  "804": "#6aa6e6",
  "442": "#8cc6ea",
  "234": "#a07ad6",
};
const LAND = "#8a8f7a";

export type View = { lon: number; lat: number; zoom: number };
const BASE_SCALE = 4000;

export const makeProjection = (v: View) => geoMercator().scale(BASE_SCALE * v.zoom).center([v.lon, v.lat]).translate([540, 1100]);

/** Deep, saturated land colors as in the reference (flat pastel in, rich out). */
export const rich = (hex: string): string => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  let h = 0;
  const l = (mx + mn) / 2;
  const d = mx - mn;
  const s0 = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  if (d) h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const sat = Math.min(0.8, s0 * 1.1 + (d ? 0.03 : 0));
  const li = Math.min(0.56, l * 0.86);
  return `hsl(${(h * 60).toFixed(1)} ${(sat * 100).toFixed(1)}% ${(li * 100).toFixed(1)}%)`;
};
/** Countries without a color of their own get one of these, so the whole map is colorful. */
const EXTRA = ["#2f8f86", "#b8863a", "#4a78b8", "#7d9140", "#b0623c", "#5f7590", "#a8803e", "#3f8a5e"];
const landColor = (id: string) => COLORS[id] ?? EXTRA[(Number(id) * 7) % EXTRA.length] ?? LAND;

type Relief = { region: string; z: number; x0: number; y0: number; tile: number; cols: number; rows: number; lon: number[]; lat: number[] };
const pickRelief = (v: View): Relief => {
  const inside = (r: Relief, m: number) => v.lon - m > r.lon[0] && v.lon + m < r.lon[1] && v.lat - m > r.lat[0] && v.lat + m * 0.6 < r.lat[1];
  if (inside(reliefEurope, 6)) return reliefEurope;
  if (inside(reliefAsia, 6)) return reliefAsia;
  return reliefWorld;
};
const ReliefTiles: React.FC<{ view: View; kind: "sea" | "shade"; region?: "north"; style?: React.CSSProperties }> = ({ view, kind, region, style }) => {
  const R: Relief = region === "north" ? reliefNorth : pickRelief(view);
  const proj = makeProjection(view);
  const f = (2 * Math.PI * BASE_SCALE * view.zoom) / (256 * 2 ** R.z);
  const [gx] = proj([(R.x0 / 2 ** R.z) * 360 - 180, 0]) as [number, number];
  const latTop = (Math.atan(Math.sinh(Math.PI * (1 - (2 * R.y0) / 2 ** R.z))) * 180) / Math.PI;
  const [, gy] = proj([0, latTop]) as [number, number];
  const T = R.tile * f;
  const out: React.ReactNode[] = [];
  for (let c = 0; c < R.cols; c++)
    for (let r = 0; r < R.rows; r++) {
      const x = gx + c * T;
      const y = gy + r * T;
      if (x > 1090 || y > 1930 || x + T < -10 || y + T < -10) continue;
      out.push(<Img key={`${c}_${r}`} src={staticFile(`relief/${R.region}/${kind}_${c}_${r}.webp`)} style={{ position: "absolute", left: x, top: y, width: T + 1, height: T + 1, maxWidth: "none" }} />);
    }
  return <div style={{ position: "absolute", inset: 0, overflow: "hidden", ...style }}>{out}</div>;
};

/** A country being conquered: the winner's color sweeps over the WHOLE country behind a jagged, glowing front. */
export type Flood = { ids: string[]; color: string; /** seconds since the winning hit */ t: number; /** +1 = sweeps from right to left */ dir: 1 | -1 };
const MAIN: Record<string, unknown> = {};
/** The biggest piece of a country (France without French Guiana), used to time the sweep. */
const mainPiece = (id: string) => {
  if (!(id in MAIN)) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const f = landOf(id) as any;
    if (!f) MAIN[id] = null;
    else if (f.geometry.type !== "MultiPolygon") MAIN[id] = f;
    else {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const polys = f.geometry.coordinates.map((c: any) => ({ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: c } }));
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      MAIN[id] = polys.reduce((m: any, q: any) => (geoArea(q) > geoArea(m) ? q : m));
    }
  }
  return MAIN[id];
};
export const FLOOD_SECONDS = 0.5;
const FloodLayer: React.FC<{ flood: Flood; proj: ReturnType<typeof makeProjection>; n: number }> = ({ flood, proj, n }) => {
  const { t, dir, ids, color } = flood;
  if (t <= 0) return null;
  const path = geoPath(proj);
  const d = ids.map((id) => path(landOf(id) as never) ?? "").join(" ");
  const b = ids.map((id) => path.bounds(mainPiece(id) as never));
  const x0 = Math.min(...b.map((q) => q[0][0])) - 60;
  const x1 = Math.max(...b.map((q) => q[1][0])) + 60;
  const y0 = Math.min(...b.map((q) => q[0][1])) - 80;
  const y1 = Math.max(...b.map((q) => q[1][1])) + 80;
  const u = Math.min(1, t / FLOOD_SECONDS);
  const e = 1 - Math.pow(1 - u, 1.8);
  const front = dir > 0 ? x1 + (x0 - x1) * e : x0 + (x1 - x0) * e;
  const step = 34;
  const pts: string[] = [];
  let i = 0;
  for (let y = y0; y <= y1 + step; y += step, i++) {
    const wave = Math.sin(y * 0.011 + 1.3) * 60 + Math.sin(y * 0.031) * 26;
    pts.push(`${front + wave * dir * 0.8 + (i % 2 ? 22 : -22)},${y}`);
  }
  const far = dir > 0 ? x1 + 3000 : x0 - 3000;
  const flash = Math.max(0, 1 - t / 0.55);
  const rim = t < 1 ? Math.max(0, 1 - Math.max(0, t - 0.2) / 0.8) : 0;
  return (
    <g>
      <defs>
        <clipPath id={`fl${n}`}>
          <polygon points={`${far},${y0 - 3000} ${front},${y0 - 3000} ${pts.join(" ")} ${front},${y1 + 3000} ${far},${y1 + 3000}`} />
        </clipPath>
        <clipPath id={`fc${n}`}>
          <path d={d} />
        </clipPath>
      </defs>
      <path d={d} fill={rich(color)} clipPath={u < 1 ? `url(#fl${n})` : undefined} />
      <path d={d} fill="#fff2b0" opacity={0.6 * flash * flash} clipPath={u < 1 ? `url(#fl${n})` : undefined} />
      {u < 1 ? (
        <g clipPath={`url(#fc${n})`}>
          <polyline points={pts.join(" ")} fill="none" stroke="#ffd84d" strokeWidth={46} strokeLinejoin="round" opacity={0.45} />
          <polyline points={pts.join(" ")} fill="none" stroke="#fffbe0" strokeWidth={14} strokeLinejoin="miter" />
        </g>
      ) : null}
      {rim > 0 ? <path d={d} fill="none" stroke="#ffe27a" strokeWidth={4 + 12 * rim} strokeLinejoin="round" opacity={rim} /> : null}
    </g>
  );
};

const HIDDEN_BY_PIECES = ["276", "616"];
/** the pieces' shapes, moved off their places: fill (with shadow), or outline, or eyes */
const PuzzleLayer: React.FC<{ part: "fill" | "line" | "eyes"; view: View; pieces: Piece[]; whole: number; colors: Record<string, string> }> = ({ part, view, pieces, whole, colors }) => {
  const z = view.zoom;
  const proj = makeProjection(view);
  const path = geoPath(geoMercator().scale(BASE_SCALE * z).center([view.lon, view.lat]).translate([540, 1100]).clipExtent([[-260, -260], [1340, 2180]]));
  const at = (p: Piece) => {
    const [x, y] = proj(PIECES[p.id].properties.eye as [number, number]) as [number, number];
    return `translate(${x + (p.dx ?? 0) * z} ${y + (p.dy ?? 0) * z}) rotate(${p.rot ?? 0}) scale(${p.scale ?? 1}) translate(${-x} ${-y})`;
  };
  const all = part === "eyes" ? null : path(PIECES["G-ALL"] as never);
  if (part === "fill")
    return (
      <g>
        {all ? <path d={all} fill="#1b2036" /> : null}
        {pieces.map((p) => {
          const d = path(PIECES[p.id] as never);
          if (!d) return null;
          const fill = rich(p.own ? p.color : (colors[p.id] ?? p.color));
          return (
            <g key={p.id}>
              {(p.lift ?? 0) > 0.02 ? <path d={d} transform={`translate(${7 * z * (p.lift ?? 0)} ${13 * z * (p.lift ?? 0)}) ${at(p)}`} fill="rgba(4,5,16,0.5)" /> : null}
              <path d={d} transform={at(p)} fill={fill} stroke={fill} strokeWidth={1.2} />
              {(p.flash ?? 0) > 0.01 ? <path d={d} transform={at(p)} fill="#fff6d0" opacity={p.flash} /> : null}
            </g>
          );
        })}
      </g>
    );
  if (part === "line")
    return (
      <g fill="none" strokeLinejoin="round">
        {pieces.map((p) => {
          const o = (p.seam ?? 1) * (1 - whole);
          const d = o > 0.01 ? path(PIECES[p.id] as never) : null;
          if (!d) return null;
          return (
            <g key={p.id} transform={at(p)} opacity={o}>
              {(p.lift ?? 0) > 0.3 ? <path d={d} stroke="rgba(255,255,255,0.4)" strokeWidth={8} /> : null}
              <path d={d} stroke="#0b0d18" strokeWidth={3.6} />
            </g>
          );
        })}
        {all && whole > 0.01 ? <path d={all} stroke="#0b0d18" strokeWidth={3.6} opacity={whole} /> : null}
        {all && whole > 0.01 && whole < 0.99 ? <path d={all} stroke="#ffe27a" strokeWidth={16 * (1 - whole)} opacity={0.9} /> : null}
      </g>
    );
  return (
    <g>
      {pieces.map((p) => {
        const f = PIECES[p.id].properties;
        if (!p.eyes || p.eyes.open < 0.03) return null;
        const [x, y] = proj(f.eye as [number, number]) as [number, number];
        const cx = x + (p.dx ?? 0) * z;
        const cy = y + (p.dy ?? 0) * z;
        if (cx < -80 || cx > 1160 || cy < -80 || cy > 2000) return null;
        const q = Math.min(17, Math.max(9.5, (f.r ?? 0.4) * 69.8 * 0.42)) * z;
        const { open, wide, look } = p.eyes;
        const h = q * (1 + 0.22 * wide) * open;
        return (
          <g key={p.id} transform={`translate(${cx} ${cy}) rotate(${p.rot ?? 0}) scale(${p.scale ?? 1})`}>
            {[-1, 1].map((sd) => (
              <g key={sd} transform={`translate(${sd * q * 1.02} 0)`}>
                <ellipse rx={q * (1 + 0.1 * wide)} ry={h} fill="#fff" stroke="#0a0a0d" strokeWidth={q * 0.24} />
                <ellipse cx={look[0] * q * 0.42} cy={look[1] * q * 0.42 * open} rx={q * (0.44 - 0.12 * wide)} ry={q * (0.44 - 0.12 * wide) * open} fill="#0a0a0d" />
              </g>
            ))}
          </g>
        );
      })}
    </g>
  );
};

export const MapLayer: React.FC<{ view: View; overrides?: Record<string, string>; floods?: Flood[]; /** Germany as a jigsaw puzzle; whole 0..1 = the seams are gone */ pieces?: { list: Piece[]; whole: number }; /** one terrain picture for the whole video instead of the best one per view: "north" = lon -2..50, lat 43..72 */ region?: "north"; /** CSS filter for the map only (motion blur while the camera flies) */ mapFilter?: string; children?: (proj: ReturnType<typeof makeProjection>) => React.ReactNode }> = ({
  view,
  overrides = {},
  floods = [],
  pieces,
  region,
  mapFilter,
  children,
}) => {
  const proj = makeProjection(view);
  // only what is near the frame is drawn
  const path = geoPath(geoMercator().scale(BASE_SCALE * view.zoom).center([view.lon, view.lat]).translate([540, 1100]).clipExtent([[-60, -60], [1140, 1980]]));
  const shapes = COUNTRIES.map((f) => ({ id: String(f.id), d: path(f as never) })).filter((x) => x.d);
  const puzzle = (part: "fill" | "line" | "eyes") => (pieces ? <PuzzleLayer part={part} view={view} pieces={pieces.list} whole={pieces.whole} colors={overrides} /> : null);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", isolation: "isolate", background: "#0c1630" }}>
      <div style={{ position: "absolute", inset: 0, isolation: "isolate", filter: mapFilter }}>
      <ReliefTiles view={view} kind="sea" region={region} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {shapes.map(({ id, d }) => (
          <path key={id} d={d as string} fill={rich(overrides[id] ?? landColor(id))} />
        ))}
        {puzzle("fill")}
        {floods.map((fl, i) => (
          <FloodLayer key={i} flood={fl} proj={proj} n={i} />
        ))}
      </svg>
      <ReliefTiles view={view} kind="shade" region={region} style={{ mixBlendMode: "hard-light", opacity: 0.8 }} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {shapes.map(({ id, d }) => (pieces && HIDDEN_BY_PIECES.includes(id) ? null : <path key={id} d={d as string} fill="none" stroke="#0b0d18" strokeWidth={3.5} strokeLinejoin="round" />))}
        {puzzle("line")}
      </svg>
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {puzzle("eyes")}
        {children ? children(proj) : null}
      </svg>
    </div>
  );
};

/* ---------- balls ---------- */

export type Flag = "denmark" | "sweden" | "norway" | "uk" | "germany" | "finland" | "germanEmpire" | "austriaHungary" | "serbia" | "russia" | "france" | "belgium" | "poland" | "usa" | "soviet" | "naziGermany" | "netherlands" | "luxembourg" | "ottoman" | "greece" | "bulgaria" | "hungary" | "austria" | "spain" | "italy" | "prussia" | "mongolia" | "china" | "persia" | "japan" | "rome" | "carthage" | "korea" | "vietnam" | "india" | "thailand" | "philippines" | "england" | "portugal" | "ireland" | "bavaria";
export type Eyes = "happy" | "flat" | "angry" | "shock" | "smug";
export type Hat = "none" | "viking" | "crown" | "pickelhaube" | "brodie" | "adrian" | "ushanka" | "stahlhelm" | "m1" | "janissary" | "hussar" | "bicorne" | "mongol" | "galea" | "punic" | "kabuto" | "morion" | "tudor" | "kepi" | "raupenhelm" | "spike" | "kaiserkrone" | "tricorne" | "tsar" | "kingcrown";

const starPath = (cx: number, cy: number, R: number) => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rr = i % 2 ? R * 0.42 : R;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${cx + rr * Math.cos(a)},${cy + rr * Math.sin(a)}`);
  }
  return `M ${pts.join(" L ")} Z`;
};

const FlagFill: React.FC<{ flag: Flag; r: number }> = ({ flag, r }) => {
  const s = r * 2;
  const x0 = -r;
  const y0 = -r;
  const crossX = x0 + s * 0.36;
  const bar = s * 0.16;
  const hstripes = (cols: string[]) => (
    <>
      {cols.map((c, i) => (
        <rect key={i} x={x0} y={y0 + (i * s) / cols.length} width={s} height={s / cols.length + 1} fill={c} />
      ))}
    </>
  );
  const vstripes = (cols: string[]) => (
    <>
      {cols.map((c, i) => (
        <rect key={i} x={x0 + (i * s) / cols.length} y={y0} width={s / cols.length + 1} height={s} fill={c} />
      ))}
    </>
  );
  if (flag === "bavaria") {
    // white and blue lozenges
    const w = s * 0.2;
    const h = s * 0.3;
    const cells: React.ReactNode[] = [];
    for (let i = -8; i <= 8; i++)
      for (let j = -8; j <= 8; j++) {
        const cx = (i * w) / 2 + (j * w) / 2;
        const cy = (i * h) / 2 - (j * h) / 2;
        if ((i + j + 16) % 2 === 0) cells.push(<path key={`${i}_${j}`} d={`M ${cx} ${cy - h / 2} L ${cx + w / 2} ${cy} L ${cx} ${cy + h / 2} L ${cx - w / 2} ${cy} Z`} fill="#1f7fc8" />);
      }
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#fff" />
        <g transform="rotate(12)">{cells}</g>
      </>
    );
  }
  if (flag === "ireland") return vstripes(["#169b62", "#fff", "#ff883e"]);
  if (flag === "england")
    // the red cross of Saint George, the flag of England's ships in 1588
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#fbfbfb" />
        <rect x={-s * 0.105} y={y0} width={s * 0.21} height={s} fill="#ce1124" />
        <rect x={x0} y={-s * 0.02} width={s} height={s * 0.21} fill="#ce1124" />
      </>
    );
  if (flag === "portugal") {
    // the arms sit low on the ball so the eyes do not cover them
    const cx = x0 + s * 0.4;
    const cy = s * 0.2;
    const R = s * 0.17;
    return (
      <>
        <rect x={x0} y={y0} width={s * 0.4} height={s} fill="#046a38" />
        <rect x={cx} y={y0} width={s * 0.6 + 1} height={s} fill="#da291c" />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#ffe900" strokeWidth={s * 0.032} />
        <path d={`M ${cx - R} ${cy} H ${cx + R} M ${cx - R * 0.7} ${cy - R * 0.7} Q ${cx} ${cy} ${cx + R * 0.7} ${cy + R * 0.7}`} stroke="#ffe900" strokeWidth={s * 0.02} fill="none" />
        <path d={`M ${cx - R * 0.55} ${cy - R * 0.62} H ${cx + R * 0.55} V ${cy + R * 0.12} Q ${cx + R * 0.55} ${cy + R * 0.7} ${cx} ${cy + R * 0.78} Q ${cx - R * 0.55} ${cy + R * 0.7} ${cx - R * 0.55} ${cy + R * 0.12} Z`} fill="#da291c" stroke="#fff" strokeWidth={s * 0.01} />
        <path d={`M ${cx - R * 0.33} ${cy - R * 0.4} H ${cx + R * 0.33} V ${cy + R * 0.1} Q ${cx + R * 0.33} ${cy + R * 0.44} ${cx} ${cy + R * 0.5} Q ${cx - R * 0.33} ${cy + R * 0.44} ${cx - R * 0.33} ${cy + R * 0.1} Z`} fill="#fff" />
        {[[0, 0], [0, -0.24], [0, 0.24], [-0.18, 0], [0.18, 0]].map(([a, b], i) => (
          <circle key={i} cx={cx + a * R} cy={cy + b * R} r={R * 0.075} fill="#002d72" />
        ))}
      </>
    );
  }
  if (flag === "germanEmpire") return hstripes(["#111", "#fff", "#dd0000"]);
  if (flag === "naziGermany") {
    // Historical flag of Germany 1935-45 (owner's request for the WW2 video): red field, white disc, black
    // hooked cross turned 45 degrees.
    const cx = x0 + s / 2;
    const cy = y0 + s / 2;
    const L = s * 0.13;
    const w = s * 0.055;
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#dd0000" />
        <circle cx={cx} cy={cy} r={s * 0.3} fill="#fff" />
        <g transform={`translate(${cx} ${cy}) rotate(45)`} stroke="#111" strokeWidth={w} strokeLinecap="square" strokeLinejoin="miter" fill="none">
          <path d={`M 0 ${-L} L 0 ${L} M ${-L} 0 L ${L} 0 M 0 ${-L} L ${L} ${-L} M ${L} 0 L ${L} ${L} M 0 ${L} L ${-L} ${L} M ${-L} 0 L ${-L} ${-L}`} />
        </g>
      </>
    );
  }
  if (flag === "austriaHungary") return hstripes(["#111", "#ffd200"]);
  if (flag === "serbia") return hstripes(["#c6363c", "#0c4076", "#fff"]);
  if (flag === "russia") return hstripes(["#fff", "#0039a6", "#d52b1e"]);
  if (flag === "france") return vstripes(["#0055a4", "#fff", "#ef4135"]);
  if (flag === "belgium") return vstripes(["#111", "#fdda24", "#ef3340"]);
  if (flag === "poland") return hstripes(["#fff", "#dc143c"]);
  if (flag === "netherlands") return hstripes(["#ae1c28", "#fff", "#21468b"]);
  if (flag === "luxembourg") return hstripes(["#ed2939", "#ffffff", "#00a1de"]);
  if (flag === "hungary") return hstripes(["#ce2939", "#fff", "#477050"]);
  if (flag === "bulgaria") return hstripes(["#fff", "#00966e", "#d62612"]);
  if (flag === "austria") return hstripes(["#ed2939", "#fff", "#ed2939"]);
  if (flag === "italy") return vstripes(["#009246", "#fff", "#ce2b37"]);
  if (flag === "persia") return hstripes(["#239f40", "#fff", "#da0000"]);
  if (flag === "rome")
    // Rome: deep red field, a gold wreath around "SPQR", low on the ball so the eyes do not cover it
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#b3161c" />
        <rect x={x0} y={y0 + s * 0.9} width={s} height={s * 0.1} fill="#7d0e13" />
        <text x={x0 + s * 0.5} y={y0 + s * 0.85} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={900} fontSize={s * 0.165} fill="#f2c24a">SPQR</text>
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <path d={`M ${x0 + s * (0.5 + sd * 0.12)} ${y0 + s * 0.94} Q ${x0 + s * (0.5 + sd * 0.36)} ${y0 + s * 0.9} ${x0 + s * (0.5 + sd * 0.4)} ${y0 + s * 0.62}`} fill="none" stroke="#f2c24a" strokeWidth={s * 0.018} strokeLinecap="round" />
            {[0.1, 0.35, 0.6, 0.85].map((k) => {
              const lx = x0 + s * (0.5 + sd * (0.17 + 0.23 * Math.sin((k * Math.PI) / 2)));
              const ly = y0 + s * (0.93 - 0.28 * k * k - 0.04 * k);
              return <ellipse key={k} cx={lx} cy={ly} rx={s * 0.038} ry={s * 0.016} fill="#f2c24a" transform={`rotate(${sd * (-20 - 60 * k)} ${lx} ${ly})`} />;
            })}
          </g>
        ))}
      </>
    );
  if (flag === "carthage")
    // Carthage: Tyrian purple with a gold sign of Tanit, low on the ball so the eyes do not cover it
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#6a2fa8" />
        <rect x={x0} y={y0 + s * 0.62} width={s} height={s * 0.38} fill="#4a1c7c" />
        <rect x={x0} y={y0 + s * 0.605} width={s} height={s * 0.022} fill="#f2c24a" />
        <path d={`M ${x0 + s * 0.5} ${y0 + s * 0.76} L ${x0 + s * 0.4} ${y0 + s * 0.94} L ${x0 + s * 0.6} ${y0 + s * 0.94} Z`} fill="#f2c24a" />
        <rect x={x0 + s * 0.38} y={y0 + s * 0.735} width={s * 0.24} height={s * 0.032} rx={s * 0.014} fill="#f2c24a" />
        <circle cx={x0 + s * 0.5} cy={y0 + s * 0.69} r={s * 0.043} fill="#f2c24a" />
      </>
    );
  if (flag === "japan")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#fff" />
        <circle cx={x0 + s * 0.5} cy={y0 + s * 0.5} r={s * 0.27} fill="#bc002d" />
      </>
    );
  if (flag === "korea") {
    // the taegeuk and four trigrams sit low, so the eyes and a helmet do not cover them
    const cx = x0 + s * 0.5;
    const cy = y0 + s * 0.735;
    const R = s * 0.13;
    const tri = (fx: number, fy: number, rot: number, broken: number[]) => (
      <g key={`${fx}`} transform={`translate(${x0 + s * fx} ${y0 + s * fy}) rotate(${rot})`}>
        {[-1, 0, 1].map((k) => (broken.includes(k) ? [-1, 1].map((q) => <rect key={`${k}${q}`} x={q < 0 ? -s * 0.062 : s * 0.008} y={k * s * 0.03 - s * 0.01} width={s * 0.054} height={s * 0.02} fill="#111" />) : <rect key={k} x={-s * 0.062} y={k * s * 0.03 - s * 0.01} width={s * 0.124} height={s * 0.02} fill="#111" />))}
      </g>
    );
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#fff" />
        <g transform={`rotate(33 ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="#0047a0" />
          <path d={`M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy} A ${R / 2} ${R / 2} 0 0 1 ${cx} ${cy} A ${R / 2} ${R / 2} 0 0 0 ${cx - R} ${cy} Z`} fill="#cd2e3a" />
        </g>
        {tri(0.17, 0.62, -56, [])}
        {tri(0.83, 0.62, 56, [0])}
        {tri(0.27, 0.83, 56, [-1, 1])}
        {tri(0.73, 0.83, -56, [-1, 0, 1])}
      </>
    );
  }
  if (flag === "vietnam")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#da251d" />
        <path d={starPath(x0 + s * 0.5, y0 + s * 0.53, s * 0.3)} fill="#ffdd00" />
      </>
    );
  if (flag === "india")
    return (
      <>
        {hstripes(["#ff9933", "#ffffff", "#138808"])}
        <circle cx={x0 + s * 0.5} cy={y0 + s * 0.5} r={s * 0.11} fill="none" stroke="#000080" strokeWidth={s * 0.018} />
      </>
    );
  if (flag === "thailand") return hstripes(["#a51931", "#f4f5f8", "#2d2a4a", "#2d2a4a", "#f4f5f8", "#a51931"]);
  if (flag === "philippines")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s * 0.5} fill="#0038a8" />
        <rect x={x0} y={y0 + s * 0.5} width={s} height={s * 0.5} fill="#ce1126" />
        <path d={`M ${x0} ${y0} L ${x0 + s * 0.5} ${y0 + s * 0.5} L ${x0} ${y0 + s} Z`} fill="#fff" />
        <circle cx={x0 + s * 0.2} cy={y0 + s * 0.5} r={s * 0.07} fill="#fcd116" />
      </>
    );
  if (flag === "china")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#de2910" />
        <path d={starPath(x0 + s * 0.3, y0 + s * 0.33, s * 0.13)} fill="#ffde00" />
        {[[0.5, 0.18], [0.57, 0.28], [0.57, 0.41], [0.5, 0.5]].map(([fx, fy], i) => (
          <path key={i} d={starPath(x0 + s * fx, y0 + s * fy, s * 0.045)} fill="#ffde00" />
        ))}
      </>
    );
  if (flag === "mongolia") {
    const cx = x0 + s * 0.24;
    const cy = y0 + s * 0.5;
    const u = s * 0.035;
    return (
      <>
        {vstripes(["#c4272f", "#015197", "#c4272f"])}
        <g fill="#f9cf02">
          <path d={`M ${cx} ${cy - u * 7.2} l ${u * 0.9} ${u * 1.4} l ${-u * 0.9} ${u * 1.1} l ${-u * 0.9} ${-u * 1.1} Z`} />
          <circle cx={cx} cy={cy - u * 3.6} r={u * 1.1} />
          <path d={`M ${cx - u * 1.7} ${cy - u * 2.2} a ${u * 1.7} ${u * 1.1} 0 0 0 ${u * 3.4} 0 Z`} />
          <rect x={cx - u * 1.7} y={cy - u * 1.6} width={u * 3.4} height={u * 0.7} />
          <rect x={cx - u * 1.7} y={cy + u * 4.4} width={u * 3.4} height={u * 0.7} />
          <circle cx={cx} cy={cy + u * 1.4} r={u * 1.7} />
          <rect x={cx - u * 3.0} y={cy - u * 1.6} width={u * 0.8} height={u * 6.7} />
          <rect x={cx + u * 2.2} y={cy - u * 1.6} width={u * 0.8} height={u * 6.7} />
        </g>
      </>
    );
  }
  if (flag === "prussia") return hstripes(["#111", "#fff", "#111"]);
  if (flag === "spain")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#c60b1e" />
        <rect x={x0} y={y0 + s * 0.25} width={s} height={s * 0.5} fill="#ffc400" />
      </>
    );
  if (flag === "ottoman") {
    // red field, white crescent and star (Ottoman / Turkish flag), placed left of centre like the real flag
    const cx = x0 + s * 0.44;
    const cy = y0 + s * 0.5;
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#e30a17" />
        <circle cx={cx} cy={cy} r={s * 0.25} fill="#fff" />
        <circle cx={cx + s * 0.065} cy={cy} r={s * 0.2} fill="#e30a17" />
        <path d={starPath(cx + s * 0.25, cy, s * 0.085)} fill="#fff" transform={`rotate(-18 ${cx + s * 0.25} ${cy})`} />
      </>
    );
  }
  if (flag === "greece") {
    const st = s / 9;
    return (
      <>
        {Array.from({ length: 9 }, (_, i) => (
          <rect key={i} x={x0} y={y0 + i * st} width={s} height={st + 1} fill={i % 2 ? "#fff" : "#0d5eaf"} />
        ))}
        <rect x={x0} y={y0} width={st * 5} height={st * 5} fill="#0d5eaf" />
        <rect x={x0 + st * 2} y={y0} width={st} height={st * 5} fill="#fff" />
        <rect x={x0} y={y0 + st * 2} width={st * 5} height={st} fill="#fff" />
      </>
    );
  }
  if (flag === "soviet")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#cc0000" />
        <path d={starPath(x0 + s * 0.3, y0 + s * 0.3, s * 0.11)} fill="#ffd700" />
      </>
    );
  if (flag === "usa")
    return (
      <>
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={i} x={x0} y={y0 + (i * s) / 13} width={s} height={s / 13 + 1} fill={i % 2 ? "#fff" : "#b22234"} />
        ))}
        <rect x={x0} y={y0} width={s * 0.5} height={(s * 7) / 13} fill="#3c3b6e" />
        {Array.from({ length: 12 }, (_, i) => (
          <path key={i} d={starPath(x0 + s * (0.07 + (i % 4) * 0.12), y0 + s * (0.08 + Math.floor(i / 4) * 0.16) + (i % 2 ? s * 0.04 : 0), s * 0.03)} fill="#fff" />
        ))}
      </>
    );
  if (flag === "denmark")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#c8102e" />
        <rect x={crossX - bar / 2} y={y0} width={bar} height={s} fill="#fff" />
        <rect x={x0} y={-bar / 2} width={s} height={bar} fill="#fff" />
      </>
    );
  if (flag === "sweden")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#006aa7" />
        <rect x={crossX - bar / 2} y={y0} width={bar} height={s} fill="#fecc00" />
        <rect x={x0} y={-bar / 2} width={s} height={bar} fill="#fecc00" />
      </>
    );
  if (flag === "norway")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#ba0c2f" />
        <rect x={crossX - bar * 0.8} y={y0} width={bar * 1.6} height={s} fill="#fff" />
        <rect x={x0} y={-bar * 0.8} width={s} height={bar * 1.6} fill="#fff" />
        <rect x={crossX - bar / 2} y={y0} width={bar} height={s} fill="#00205b" />
        <rect x={x0} y={-bar / 2} width={s} height={bar} fill="#00205b" />
      </>
    );
  if (flag === "germany")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s / 3} fill="#111" />
        <rect x={x0} y={y0 + s / 3} width={s} height={s / 3} fill="#dd0000" />
        <rect x={x0} y={y0 + (2 * s) / 3} width={s} height={s / 3} fill="#ffce00" />
      </>
    );
  if (flag === "finland")
    return (
      <>
        <rect x={x0} y={y0} width={s} height={s} fill="#fff" />
        <rect x={crossX - bar * 0.6} y={y0} width={bar * 1.2} height={s} fill="#002f6c" />
        <rect x={x0} y={-bar * 0.6} width={s} height={bar * 1.2} fill="#002f6c" />
      </>
    );
  // uk
  return (
    <>
      <rect x={x0} y={y0} width={s} height={s} fill="#012169" />
      <line x1={x0} y1={y0} x2={r} y2={r} stroke="#fff" strokeWidth={s * 0.2} />
      <line x1={r} y1={y0} x2={x0} y2={r} stroke="#fff" strokeWidth={s * 0.2} />
      <line x1={x0} y1={y0} x2={r} y2={r} stroke="#c8102e" strokeWidth={s * 0.07} />
      <line x1={r} y1={y0} x2={x0} y2={r} stroke="#c8102e" strokeWidth={s * 0.07} />
      <rect x={-s * 0.1} y={y0} width={s * 0.2} height={s} fill="#fff" />
      <rect x={x0} y={-s * 0.1} width={s} height={s * 0.2} fill="#fff" />
      <rect x={-s * 0.06} y={y0} width={s * 0.12} height={s} fill="#c8102e" />
      <rect x={x0} y={-s * 0.06} width={s} height={s * 0.12} fill="#c8102e" />
    </>
  );
};

const EyeShapes: React.FC<{ eyes: Eyes; r: number; look: number; low?: boolean }> = ({ eyes, r, look, low }) => {
  const ex = r * 0.31;
  const ey = low ? r * 0.06 : -r * 0.03;
  const w = r * 0.235;
  const h = r * 0.3;
  const dx = look * r * 0.17;
  const one = (side: number) => {
    const cx = side * ex + dx;
    const stroke = { stroke: "#0a0a0d", strokeWidth: r * 0.055, strokeLinejoin: "round" as const };
    const outer = cx + side * w;
    const inner = cx - side * w;
    if (eyes === "happy") return <path key={side} d={`M ${cx - w} ${ey + h * 0.2} A ${w} ${h} 0 0 1 ${cx + w} ${ey + h * 0.2} Z`} fill="#fff" {...stroke} />;
    if (eyes === "flat") return <path key={side} d={`M ${cx - w} ${ey - h * 0.2} L ${cx + w} ${ey - h * 0.2} L ${cx + w * 0.92} ${ey + h * 0.2} Q ${cx} ${ey + h * 0.5} ${cx - w * 0.92} ${ey + h * 0.2} Z`} fill="#fff" {...stroke} />;
    if (eyes === "angry")
      return (
        <path
          key={side}
          d={`M ${outer} ${ey - h * 0.82} L ${inner} ${ey - h * 0.02} Q ${inner - side * w * 0.02} ${ey + h * 0.62} ${cx} ${ey + h * 0.72} Q ${outer + side * w * 0.12} ${ey + h * 0.62} ${outer} ${ey - h * 0.82} Z`}
          fill="#fff"
          {...stroke}
        />
      );
    if (eyes === "smug") return <path key={side} d={`M ${outer} ${ey - h * 0.28} L ${inner} ${ey + h * 0.02} Q ${cx} ${ey + h * 0.85} ${outer} ${ey - h * 0.28} Z`} fill="#fff" {...stroke} />;
    return <ellipse key={side} cx={cx} cy={ey} rx={w * 1.08} ry={h * 1.12} fill="#fff" {...stroke} />;
  };
  return (
    <>
      {one(-1)}
      {one(1)}
    </>
  );
};

const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;
const HatShape: React.FC<{ hat: Hat; r: number }> = ({ hat, r }) => {
  if (hat === "pickelhaube")
    return (
      <g>
        <path d={`M ${-r * 0.88} ${-r * 0.4} A ${r * 0.9} ${r * 0.78} 0 0 1 ${r * 0.88} ${-r * 0.4} Z`} fill="#1b1b1f" stroke="#000" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.95} ${-r * 0.38} L ${r * 0.95} ${-r * 0.38} L ${r * 0.8} ${-r * 0.3} L ${-r * 0.8} ${-r * 0.3} Z`} fill="#111" />
        <path d={`M ${-r * 0.2} ${-r * 0.45} Q 0 ${-r * 0.85} ${r * 0.2} ${-r * 0.45} L 0 ${-r * 0.4} Z`} fill="#e3b341" stroke="#7a5a00" strokeWidth={r * 0.025} />
        <rect x={-r * 0.1} y={-r * 1.22} width={r * 0.2} height={r * 0.12} fill="#e3b341" stroke="#7a5a00" strokeWidth={r * 0.02} />
        <path d={`M ${-r * 0.06} ${-r * 1.22} L 0 ${-r * 1.62} L ${r * 0.06} ${-r * 1.22} Z`} fill="#e3b341" stroke="#7a5a00" strokeWidth={r * 0.02} />
      </g>
    );
  if (hat === "mongol") {
    // Mongol rider's helmet: pointed steel bowl with gold ribs, leather ear flaps, thick fur brim, a red horsehair plume
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="hm-steel" x1="0" x2="1" y1="0" y2="0.35">
            <stop offset="0" stopColor="#7f8a99" />
            <stop offset="0.35" stopColor="#eef3f9" />
            <stop offset="0.64" stopColor="#a3aebd" />
            <stop offset="1" stopColor="#525c6b" />
          </linearGradient>
          <linearGradient id="hm-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
          <linearGradient id="hm-fur" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#a8723f" />
            <stop offset="1" stopColor="#5d3719" />
          </linearGradient>
          <linearGradient id="hm-plume" x1="1" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff5a48" />
            <stop offset="1" stopColor="#8f1218" />
          </linearGradient>
        </defs>
        <path d={`M ${r * 0.05} ${-r * 1.6} Q ${-r * 0.2} ${-r * 1.98} ${-r * 0.62} ${-r * 1.86} Q ${-r * 1.02} ${-r * 1.72} ${-r * 1.14} ${-r * 1.14} L ${-r * 0.99} ${-r * 1.28} L ${-r * 0.95} ${-r * 1.06} L ${-r * 0.82} ${-r * 1.28} Q ${-r * 0.6} ${-r * 1.6} ${-r * 0.36} ${-r * 1.56} Q ${-r * 0.16} ${-r * 1.52} ${-r * 0.07} ${-r * 1.46} Z`} fill="url(#hm-plume)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 0.16} ${-r * 1.68} Q ${-r * 0.4} ${-r * 1.82} ${-r * 0.66} ${-r * 1.7} Q ${-r * 0.88} ${-r * 1.56} ${-r * 0.98} ${-r * 1.36}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={r * 0.04} strokeLinecap="round" />
        <path d={`M ${-r * 0.93} ${-r * 0.42} C ${-r * 0.92} ${-r * 0.92} ${-r * 0.42} ${-r * 1.12} 0 ${-r * 1.56} C ${r * 0.42} ${-r * 1.12} ${r * 0.92} ${-r * 0.92} ${r * 0.93} ${-r * 0.42} Z`} fill="url(#hm-steel)" stroke={O} strokeWidth={r * 0.055} />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * r * 0.05} ${-r * 1.42} Q ${sd * r * 0.46} ${-r * 1.02} ${sd * r * 0.55} ${-r * 0.55}`} fill="none" stroke={O} strokeWidth={r * 0.08} />
        ))}
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * r * 0.05} ${-r * 1.42} Q ${sd * r * 0.46} ${-r * 1.02} ${sd * r * 0.55} ${-r * 0.55}`} fill="none" stroke="url(#hm-gold)" strokeWidth={r * 0.045} />
        ))}
        <path d={`M ${-r * 0.13} ${-r * 0.6} L ${-r * 0.09} ${-r * 1.36} L ${r * 0.09} ${-r * 1.36} L ${r * 0.13} ${-r * 0.6} Z`} fill="url(#hm-gold)" stroke={O} strokeWidth={r * 0.035} />
        <path d={`M ${-r * 0.62} ${-r * 0.86} Q ${-r * 0.44} ${-r * 1.04} ${-r * 0.24} ${-r * 1.18}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={r * 0.055} strokeLinecap="round" />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * r * 1.0} ${-r * 0.36} Q ${sd * r * 1.14} ${r * 0.02} ${sd * r * 0.98} ${r * 0.32} Q ${sd * r * 0.84} ${r * 0.36} ${sd * r * 0.79} ${r * 0.14} Q ${sd * r * 0.87} ${-r * 0.1} ${sd * r * 0.8} ${-r * 0.36} Z`} fill="#8a4b22" stroke={O} strokeWidth={r * 0.05} />
        ))}
        <path
          d={`M ${-r * 1.06} ${-r * 0.24} ${Array.from({ length: 13 }, (_, i) => {
            const x = -1 + (2 * (i + 0.5)) / 13;
            const e = -1 + (2 * (i + 1)) / 13;
            const y = (k: number) => -0.5 + 0.24 * k * k;
            return `Q ${r * x * 1.05} ${r * (y(x) + 0.13)} ${r * e * 1.05} ${r * y(e)}`;
          }).join(" ")} Q ${r * 1.16} ${-r * 0.5} ${r * 0.98} ${-r * 0.6} Q 0 ${-r * 0.98} ${-r * 0.98} ${-r * 0.6} Q ${-r * 1.16} ${-r * 0.5} ${-r * 1.06} ${-r * 0.24} Z`}
          fill="url(#hm-fur)"
          stroke={O}
          strokeWidth={r * 0.05}
        />
        {Array.from({ length: 11 }, (_, i) => {
          const k = -0.86 + (1.72 * i) / 10;
          return <path key={i} d={`M ${r * k} ${-r * (0.74 - 0.2 * k * k)} l ${r * 0.035} ${r * 0.13}`} stroke="rgba(48,24,8,0.6)" strokeWidth={r * 0.03} strokeLinecap="round" />;
        })}
        <circle cx={0} cy={-r * 1.52} r={r * 0.085} fill="url(#hm-gold)" stroke={O} strokeWidth={r * 0.035} />
      </g>
    );
  }
  if (hat === "morion") {
    // Spanish morion: steel dome with a tall crescent comb, a brim that sweeps up to two points, gold etching, a red plume
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="hm-steel" x1="0" x2="1" y1="0" y2="0.35">
            <stop offset="0" stopColor="#7d8796" />
            <stop offset="0.36" stopColor="#f3f7fb" />
            <stop offset="0.64" stopColor="#a7b1c0" />
            <stop offset="1" stopColor="#566070" />
          </linearGradient>
          <linearGradient id="hm-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
          <linearGradient id="hm-plume" x1="0" x2="0.6" y1="0" y2="1">
            <stop offset="0" stopColor="#ff5a45" />
            <stop offset="1" stopColor="#a5121a" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.62} ${-r * 0.72} Q ${-r * 0.98} ${-r * 1.02} ${-r * 0.96} ${-r * 1.4} Q ${-r * 0.92} ${-r * 1.78} ${-r * 1.3} ${-r * 1.82} L ${-r * 1.22} ${-r * 1.66} L ${-r * 1.42} ${-r * 1.58} L ${-r * 1.28} ${-r * 1.42} L ${-r * 1.44} ${-r * 1.28} L ${-r * 1.27} ${-r * 1.16} L ${-r * 1.36} ${-r * 0.98} L ${-r * 1.12} ${-r * 0.92} Q ${-r * 0.9} ${-r * 0.72} ${-r * 0.62} ${-r * 0.62} Z`} fill="url(#hm-plume)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 1.2} ${-r * 1.6} Q ${-r * 1.02} ${-r * 1.2} ${-r * 0.74} ${-r * 0.78}`} fill="none" stroke="rgba(90,0,10,0.6)" strokeWidth={r * 0.03} strokeLinecap="round" />
        <path d={`M ${-r * 0.66} ${-r * 0.92} Q ${-r * 0.42} ${-r * 1.62} ${r * 0.06} ${-r * 1.64} Q ${r * 0.5} ${-r * 1.6} ${r * 0.7} ${-r * 0.92} Q ${r * 0.06} ${-r * 1.3} ${-r * 0.66} ${-r * 0.92} Z`} fill="url(#hm-steel)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 0.42} ${-r * 1.16} Q ${-r * 0.24} ${-r * 1.48} ${r * 0.06} ${-r * 1.5} Q ${r * 0.34} ${-r * 1.48} ${r * 0.48} ${-r * 1.18}`} fill="none" stroke="url(#hm-gold)" strokeWidth={r * 0.045} strokeLinecap="round" />
        <path d={`M ${-r * 0.92} ${-r * 0.42} C ${-r * 0.92} ${-r * 0.96} ${-r * 0.5} ${-r * 1.24} 0 ${-r * 1.24} C ${r * 0.5} ${-r * 1.24} ${r * 0.92} ${-r * 0.96} ${r * 0.92} ${-r * 0.42} Q 0 ${-r * 0.62} ${-r * 0.92} ${-r * 0.42} Z`} fill="url(#hm-steel)" stroke={O} strokeWidth={r * 0.055} />
        <path d={`M ${-r * 0.8} ${-r * 0.7} Q 0 ${-r * 0.94} ${r * 0.8} ${-r * 0.7}`} fill="none" stroke="url(#hm-gold)" strokeWidth={r * 0.07} />
        {[-0.56, -0.28, 0, 0.28, 0.56].map((k) => (
          <circle key={k} cx={r * k} cy={-r * (0.82 - k * k * 0.3)} r={r * 0.04} fill="#c4262b" stroke={O} strokeWidth={r * 0.016} />
        ))}
        <path d={`M ${-r * 1.34} ${-r * 0.78} Q ${-r * 0.86} ${-r * 0.36} 0 ${-r * 0.36} Q ${r * 0.86} ${-r * 0.36} ${r * 1.34} ${-r * 0.78} Q ${r * 1.02} ${-r * 0.24} 0 ${-r * 0.17} Q ${-r * 1.02} ${-r * 0.24} ${-r * 1.34} ${-r * 0.78} Z`} fill="url(#hm-steel)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 1.18} ${-r * 0.6} Q ${-r * 0.8} ${-r * 0.29} 0 ${-r * 0.265} Q ${r * 0.8} ${-r * 0.29} ${r * 1.18} ${-r * 0.6}`} fill="none" stroke="url(#hm-gold)" strokeWidth={r * 0.035} strokeLinecap="round" />
        <path d={`M ${-r * 0.6} ${-r * 0.88} Q ${-r * 0.42} ${-r * 1.08} ${-r * 0.16} ${-r * 1.13}`} fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth={r * 0.055} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "tudor") {
    // England's sea captain of 1588: black velvet cap worn to one side, gold cord with pearls, a big white ostrich plume
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="ht-velvet" x1="0" x2="1" y1="0" y2="0.6">
            <stop offset="0" stopColor="#5a3f86" />
            <stop offset="0.35" stopColor="#33234f" />
            <stop offset="1" stopColor="#150d24" />
          </linearGradient>
          <linearGradient id="ht-plume" x1="0" x2="0.5" y1="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#c9d3e6" />
          </linearGradient>
          <linearGradient id="ht-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.9} ${-r * 0.5} Q ${-r * 1.14} ${-r * 0.92} ${-r * 0.78} ${-r * 1.14} Q ${-r * 0.3} ${-r * 1.46} ${r * 0.3} ${-r * 1.3} Q ${r * 1.02} ${-r * 1.12} ${r * 0.94} ${-r * 0.5} Q 0 ${-r * 0.76} ${-r * 0.9} ${-r * 0.5} Z`} fill="url(#ht-velvet)" stroke={O} strokeWidth={r * 0.055} />
        {[-0.5, -0.12, 0.3, 0.62].map((k, i) => (
          <path key={k} d={`M ${r * k} ${-r * (0.66 - Math.abs(k) * 0.1)} Q ${r * (k * 1.12 - 0.02)} ${-r * 0.92} ${r * (k * 0.86)} ${-r * (1.18 - Math.abs(k) * 0.12)}`} fill="none" stroke={i % 2 ? "rgba(160,130,210,0.45)" : "rgba(0,0,0,0.5)"} strokeWidth={r * 0.035} strokeLinecap="round" />
        ))}
        <path d={`M ${-r * 1.12} ${-r * 0.36} Q 0 ${-r * 0.68} ${r * 1.12} ${-r * 0.36} L ${r * 1.0} ${-r * 0.2} Q 0 ${-r * 0.46} ${-r * 1.0} ${-r * 0.2} Z`} fill="url(#ht-velvet)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 0.93} ${-r * 0.55} Q 0 ${-r * 0.83} ${r * 0.93} ${-r * 0.55}`} fill="none" stroke={O} strokeWidth={r * 0.13} />
        <path d={`M ${-r * 0.93} ${-r * 0.55} Q 0 ${-r * 0.83} ${r * 0.93} ${-r * 0.55}`} fill="none" stroke="url(#ht-gold)" strokeWidth={r * 0.075} />
        {[-0.7, -0.46, -0.22, 0.02, 0.26].map((k) => (
          <circle key={k} cx={r * k} cy={-r * (0.69 - k * k * 0.15)} r={r * 0.045} fill="#fdfaf0" stroke={O} strokeWidth={r * 0.016} />
        ))}
        <path d={`M ${r * 0.5} ${-r * 0.62} Q ${r * 0.62} ${-r * 1.24} ${r * 0.24} ${-r * 1.52} Q ${-r * 0.2} ${-r * 1.84} ${-r * 0.74} ${-r * 1.6} Q ${-r * 0.98} ${-r * 1.46} ${-r * 0.9} ${-r * 1.22} L ${-r * 0.72} ${-r * 1.34} L ${-r * 0.66} ${-r * 1.12} L ${-r * 0.48} ${-r * 1.3} L ${-r * 0.36} ${-r * 1.06} L ${-r * 0.2} ${-r * 1.26} L ${-r * 0.04} ${-r * 1.0} L ${r * 0.08} ${-r * 1.14} L ${r * 0.2} ${-r * 0.86} L ${r * 0.28} ${-r * 0.96} Q ${r * 0.34} ${-r * 0.76} ${r * 0.36} ${-r * 0.6} Z`} fill="url(#ht-plume)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${r * 0.44} ${-r * 0.68} Q ${r * 0.46} ${-r * 1.18} ${r * 0.08} ${-r * 1.38} Q ${-r * 0.36} ${-r * 1.6} ${-r * 0.76} ${-r * 1.42}`} fill="none" stroke="rgba(110,130,170,0.75)" strokeWidth={r * 0.03} strokeLinecap="round" />
        <circle cx={r * 0.44} cy={-r * 0.62} r={r * 0.12} fill="url(#ht-gold)" stroke={O} strokeWidth={r * 0.035} />
        <circle cx={r * 0.44} cy={-r * 0.62} r={r * 0.062} fill="#d1162a" stroke={O} strokeWidth={r * 0.02} />
        <circle cx={r * 0.42} cy={-r * 0.64} r={r * 0.02} fill="#ffd5d5" />
      </g>
    );
  }
  if (hat === "kabuto") {
    // Samurai helmet: ribbed black lacquer bowl, red-lined neck guard sweeping out at the sides, gold horns on the brow
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="hk-bowl" x1="0" x2="1" y1="0" y2="0.4">
            <stop offset="0" stopColor="#2b2f45" />
            <stop offset="0.34" stopColor="#77809f" />
            <stop offset="0.6" stopColor="#2d3148" />
            <stop offset="1" stopColor="#12141f" />
          </linearGradient>
          <linearGradient id="hk-red" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e2303a" />
            <stop offset="1" stopColor="#8c0f1c" />
          </linearGradient>
          <linearGradient id="hk-gold" x1="0" x2="1" y1="0" y2="0.6">
            <stop offset="0" stopColor="#c58a1f" />
            <stop offset="0.42" stopColor="#fff0a8" />
            <stop offset="1" stopColor="#b2761a" />
          </linearGradient>
        </defs>
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <path d={`M ${sd * r * 0.8} ${-r * 0.62} L ${sd * r * 1.3} ${-r * 0.34} L ${sd * r * 1.4} ${r * 0.12} L ${sd * r * 0.98} ${r * 0.24} Q ${sd * r * 1.0} ${-r * 0.14} ${sd * r * 0.8} ${-r * 0.36} Z`} fill="url(#hk-red)" stroke={O} strokeWidth={r * 0.05} />
            {[0.33, 0.66].map((k) => (
              <path key={k} d={`M ${sd * r * (0.86 + 0.1 * k)} ${r * (-0.44 + 0.62 * k)} L ${sd * r * (1.29 + 0.1 * k)} ${r * (-0.36 + 0.46 * k)}`} stroke={O} strokeWidth={r * 0.045} />
            ))}
            {[0.33, 0.66].map((k) => (
              <path key={`g${k}`} d={`M ${sd * r * (0.88 + 0.1 * k)} ${r * (-0.475 + 0.62 * k)} L ${sd * r * (1.27 + 0.1 * k)} ${r * (-0.395 + 0.46 * k)}`} stroke="#f2c24a" strokeWidth={r * 0.02} />
            ))}
          </g>
        ))}
        <path d={`M ${-r * 0.97} ${-r * 0.36} C ${-r * 1.02} ${-r * 0.98} ${-r * 0.58} ${-r * 1.3} 0 ${-r * 1.3} C ${r * 0.58} ${-r * 1.3} ${r * 1.02} ${-r * 0.98} ${r * 0.97} ${-r * 0.36} Q 0 ${-r * 0.66} ${-r * 0.97} ${-r * 0.36} Z`} fill="url(#hk-bowl)" stroke={O} strokeWidth={r * 0.055} />
        {[-0.66, -0.34, 0.34, 0.66].map((k) => (
          <path key={k} d={`M ${r * k * 0.16} ${-r * 1.27} Q ${r * k * 1.02} ${-r * 1.12} ${r * k * 1.12} ${-r * 0.52}`} fill="none" stroke="rgba(4,5,12,0.7)" strokeWidth={r * 0.032} />
        ))}
        <path d={`M ${-r * 0.62} ${-r * 0.92} Q ${-r * 0.42} ${-r * 1.14} ${-r * 0.18} ${-r * 1.19}`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={r * 0.055} strokeLinecap="round" />
        <path d={`M ${-r * 1.06} ${-r * 0.22} Q 0 ${-r * 0.6} ${r * 1.06} ${-r * 0.22} L ${r * 0.99} ${-r * 0.46} Q 0 ${-r * 0.8} ${-r * 0.99} ${-r * 0.46} Z`} fill="url(#hk-bowl)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 1.0} ${-r * 0.29} Q 0 ${-r * 0.655} ${r * 1.0} ${-r * 0.29}`} fill="none" stroke="#f2c24a" strokeWidth={r * 0.035} />
        <path
          d={`M 0 ${-r * 0.66} C ${-r * 0.3} ${-r * 0.72} ${-r * 0.42} ${-r * 0.98} ${-r * 0.5} ${-r * 1.3} C ${-r * 0.56} ${-r * 1.56} ${-r * 0.68} ${-r * 1.72} ${-r * 0.86} ${-r * 1.84} C ${-r * 0.5} ${-r * 1.78} ${-r * 0.32} ${-r * 1.58} ${-r * 0.24} ${-r * 1.26} C ${-r * 0.19} ${-r * 1.06} ${-r * 0.12} ${-r * 0.95} 0 ${-r * 0.93} C ${r * 0.12} ${-r * 0.95} ${r * 0.19} ${-r * 1.06} ${r * 0.24} ${-r * 1.26} C ${r * 0.32} ${-r * 1.58} ${r * 0.5} ${-r * 1.78} ${r * 0.86} ${-r * 1.84} C ${r * 0.68} ${-r * 1.72} ${r * 0.56} ${-r * 1.56} ${r * 0.5} ${-r * 1.3} C ${r * 0.42} ${-r * 0.98} ${r * 0.3} ${-r * 0.72} 0 ${-r * 0.66} Z`}
          fill="url(#hk-gold)"
          stroke={O}
          strokeWidth={r * 0.05}
        />
        <circle cx={0} cy={-r * 0.79} r={r * 0.14} fill="url(#hk-red)" stroke={O} strokeWidth={r * 0.045} />
        <circle cx={-r * 0.04} cy={-r * 0.83} r={r * 0.04} fill="rgba(255,255,255,0.6)" />
      </g>
    );
  }
  if (hat === "galea") {
    // Roman officer's helmet: polished steel bowl, gold brow band with rosettes, cheek guards, a fanned red crest
    const O = "#0a0a0d";
    const fan = (k: number, R: number) => `${Math.sin(k) * R * r} ${-r * 0.3 - Math.cos(k) * R * r * 0.98}`;
    const N = 13;
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="hg-steel" x1="0" x2="1" y1="0" y2="0.35">
            <stop offset="0" stopColor="#8d97a5" />
            <stop offset="0.35" stopColor="#f1f5fa" />
            <stop offset="0.62" stopColor="#aab4c2" />
            <stop offset="1" stopColor="#5d6674" />
          </linearGradient>
          <linearGradient id="hg-crest" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#ff4a3d" />
            <stop offset="1" stopColor="#a5121a" />
          </linearGradient>
          <linearGradient id="hg-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${fan(-0.86, 0.95)} ${Array.from({ length: N * 2 + 1 }, (_, i) => `L ${fan(-0.86 + (1.72 * i) / (N * 2), i % 2 ? 1.34 : 1.27)}`).join(" ")} L ${fan(0.86, 0.95)} Z`} fill="url(#hg-crest)" stroke={O} strokeWidth={r * 0.05} />
        {Array.from({ length: N - 1 }, (_, i) => {
          const k = -0.86 + (1.72 * (i + 1)) / N;
          return <path key={i} d={`M ${fan(k, 0.98)} L ${fan(k, 1.24)}`} stroke="rgba(80,0,8,0.65)" strokeWidth={r * 0.02} strokeLinecap="round" />;
        })}
        <path d={`M ${-r * 0.95} ${-r * 0.36} C ${-r * 0.96} ${-r * 0.95} ${-r * 0.55} ${-r * 1.27} 0 ${-r * 1.27} C ${r * 0.55} ${-r * 1.27} ${r * 0.96} ${-r * 0.95} ${r * 0.95} ${-r * 0.36} Q 0 ${-r * 0.62} ${-r * 0.95} ${-r * 0.36} Z`} fill="url(#hg-steel)" stroke={O} strokeWidth={r * 0.055} />
        <path d={`M ${-r * 0.68} ${-r * 0.8} Q 0 ${-r * 1.02} ${r * 0.68} ${-r * 0.8}`} fill="none" stroke="rgba(40,48,60,0.55)" strokeWidth={r * 0.028} />
        <path d={`M 0 ${-r * 1.24} L 0 ${-r * 0.55}`} stroke="rgba(40,48,60,0.35)" strokeWidth={r * 0.03} />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * r * 0.99} ${-r * 0.4} Q ${sd * r * 1.08} ${-r * 0.02} ${sd * r * 0.92} ${r * 0.3} Q ${sd * r * 0.8} ${r * 0.34} ${sd * r * 0.74} ${r * 0.16} Q ${sd * r * 0.82} ${-r * 0.08} ${sd * r * 0.74} ${-r * 0.42} Z`} fill="url(#hg-steel)" stroke={O} strokeWidth={r * 0.05} />
        ))}
        <path d={`M ${-r * 1.0} ${-r * 0.3} Q 0 ${-r * 0.6} ${r * 1.0} ${-r * 0.3} L ${r * 0.98} ${-r * 0.47} Q 0 ${-r * 0.77} ${-r * 0.98} ${-r * 0.47} Z`} fill="url(#hg-gold)" stroke={O} strokeWidth={r * 0.045} />
        {[-0.66, -0.34, 0, 0.34, 0.66].map((k) => (
          <circle key={k} cx={r * k} cy={-r * (0.59 - k * k * 0.21)} r={r * 0.042} fill="#a5121a" stroke={O} strokeWidth={r * 0.018} />
        ))}
        <path d={`M ${-r * 0.5} ${-r * 0.95} Q ${-r * 0.3} ${-r * 1.14} ${-r * 0.02} ${-r * 1.16}`} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={r * 0.055} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "punic") {
    // Carthaginian bronze helmet: pointed bowl, gold brow band, cheek guards, a purple horsehair tail
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="hp-bronze" x1="0" x2="1" y1="0" y2="0.35">
            <stop offset="0" stopColor="#8a4f16" />
            <stop offset="0.35" stopColor="#f7c47a" />
            <stop offset="0.64" stopColor="#c07a2c" />
            <stop offset="1" stopColor="#70400f" />
          </linearGradient>
          <linearGradient id="hp-plume" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#b56bf5" />
            <stop offset="1" stopColor="#5a1f94" />
          </linearGradient>
          <linearGradient id="hp-gold" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.06} ${-r * 1.34} Q ${r * 0.02} ${-r * 1.78} ${r * 0.5} ${-r * 1.7} Q ${r * 0.98} ${-r * 1.6} ${r * 1.12} ${-r * 0.98} L ${r * 0.98} ${-r * 1.08} L ${r * 0.96} ${-r * 0.88} L ${r * 0.82} ${-r * 1.06} Q ${r * 0.62} ${-r * 1.42} ${r * 0.34} ${-r * 1.4} Q ${r * 0.14} ${-r * 1.38} ${r * 0.08} ${-r * 1.3} Z`} fill="url(#hp-plume)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${r * 0.08} ${-r * 1.46} Q ${r * 0.24} ${-r * 1.64} ${r * 0.54} ${-r * 1.56} Q ${r * 0.84} ${-r * 1.44} ${r * 0.98} ${-r * 1.16}`} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={r * 0.04} strokeLinecap="round" />
        <path d={`M ${-r * 0.95} ${-r * 0.36} C ${-r * 0.98} ${-r * 0.9} ${-r * 0.5} ${-r * 1.14} 0 ${-r * 1.36} C ${r * 0.5} ${-r * 1.14} ${r * 0.98} ${-r * 0.9} ${r * 0.95} ${-r * 0.36} Q 0 ${-r * 0.62} ${-r * 0.95} ${-r * 0.36} Z`} fill="url(#hp-bronze)" stroke={O} strokeWidth={r * 0.055} />
        <path d={`M ${-r * 0.7} ${-r * 0.78} Q 0 ${-r * 1.0} ${r * 0.7} ${-r * 0.78}`} fill="none" stroke="rgba(60,28,4,0.55)" strokeWidth={r * 0.028} />
        <path d={`M ${-r * 0.3} ${-r * 0.88} Q 0 ${-r * 1.22} ${r * 0.3} ${-r * 0.88} Q 0 ${-r * 1.0} ${-r * 0.3} ${-r * 0.88} Z`} fill="url(#hp-gold)" stroke={O} strokeWidth={r * 0.022} />
        {[-1, 1].map((sd) => (
          <path key={sd} d={`M ${sd * r * 0.99} ${-r * 0.4} Q ${sd * r * 1.06} ${-r * 0.06} ${sd * r * 0.9} ${r * 0.2} Q ${sd * r * 0.78} ${r * 0.2} ${sd * r * 0.76} ${r * 0.04} Q ${sd * r * 0.82} ${-r * 0.14} ${sd * r * 0.76} ${-r * 0.42} Z`} fill="url(#hp-bronze)" stroke={O} strokeWidth={r * 0.05} />
        ))}
        <path d={`M ${-r * 1.0} ${-r * 0.3} Q 0 ${-r * 0.6} ${r * 1.0} ${-r * 0.3} L ${r * 0.98} ${-r * 0.47} Q 0 ${-r * 0.77} ${-r * 0.98} ${-r * 0.47} Z`} fill="url(#hp-gold)" stroke={O} strokeWidth={r * 0.045} />
        <circle cx={0} cy={-r * 1.36} r={r * 0.09} fill="url(#hp-gold)" stroke={O} strokeWidth={r * 0.035} />
        <path d={`M ${-r * 0.56} ${-r * 0.9} Q ${-r * 0.38} ${-r * 1.06} ${-r * 0.16} ${-r * 1.14}`} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={r * 0.055} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "bicorne")
    // Napoleon's black bicorne worn sideways, with the blue-white-red cockade
    return (
      <g>
        <path d={`M ${-r * 1.02} ${-r * 0.5} Q ${-r * 0.75} ${-r * 1.38} 0 ${-r * 1.42} Q ${r * 0.75} ${-r * 1.38} ${r * 1.02} ${-r * 0.5} Q ${r * 0.5} ${-r * 0.74} 0 ${-r * 0.72} Q ${-r * 0.5} ${-r * 0.74} ${-r * 1.02} ${-r * 0.5} Z`} fill="#16161a" stroke="#000" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.92} ${-r * 0.58} Q 0 ${-r * 0.86} ${r * 0.92} ${-r * 0.58}`} fill="none" stroke="#c9a227" strokeWidth={r * 0.06} strokeLinecap="round" />
        <circle cx={r * 0.18} cy={-r * 1.0} r={r * 0.17} fill="#0055a4" stroke="#000" strokeWidth={r * 0.02} />
        <circle cx={r * 0.18} cy={-r * 1.0} r={r * 0.11} fill="#fff" />
        <circle cx={r * 0.18} cy={-r * 1.0} r={r * 0.055} fill="#ef4135" />
        <path d={`M ${-r * 0.5} ${-r * 1.18} Q 0 ${-r * 1.36} ${r * 0.45} ${-r * 1.2}`} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  if (hat === "janissary")
    // Ottoman janissary hat: tall white felt cap folding back, gold band, a plume in front
    return (
      <g>
        <path d={`M ${-r * 0.62} ${-r * 0.62} Q ${-r * 0.7} ${-r * 1.35} ${-r * 0.05} ${-r * 1.55} Q ${r * 0.75} ${-r * 1.7} ${r * 1.05} ${-r * 1.1} Q ${r * 0.7} ${-r * 1.18} ${r * 0.55} ${-r * 0.62} Z`} fill="#f4efe3" stroke="#3b3326" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.78} ${-r * 0.38} A ${r * 0.85} ${r * 0.3} 0 0 1 ${r * 0.78} ${-r * 0.38} L ${r * 0.7} ${-r * 0.66} A ${r * 0.75} ${r * 0.22} 0 0 0 ${-r * 0.7} ${-r * 0.66} Z`} fill="#d4a62a" stroke="#6b4e00" strokeWidth={r * 0.035} />
        <path d={`M ${-r * 0.06} ${-r * 0.7} Q ${-r * 0.3} ${-r * 1.2} ${-r * 0.12} ${-r * 1.42} Q ${r * 0.05} ${-r * 1.15} ${r * 0.06} ${-r * 0.7} Z`} fill="#c0392b" stroke="#5a1a12" strokeWidth={r * 0.025} />
        <circle cx={0} cy={-r * 0.56} r={r * 0.07} fill="#2e86de" stroke="#6b4e00" strokeWidth={r * 0.02} />
      </g>
    );
  if (hat === "hussar")
    // Polish winged hussar: two tall feathered wings behind, a pointed steel helmet with a nose guard
    return (
      <g>
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <path d={`M ${sd * r * 0.55} ${-r * 0.2} Q ${sd * r * 1.25} ${-r * 0.7} ${sd * r * 0.95} ${-r * 1.9} Q ${sd * r * 0.8} ${-r * 1.2} ${sd * r * 0.38} ${-r * 0.55} Z`} fill="#7a5230" stroke="#2b1a0c" strokeWidth={r * 0.035} />
            {Array.from({ length: 7 }, (_, i) => {
              const u = i / 6;
              const bx = sd * r * (0.62 + 0.42 * Math.sin(u * 1.3));
              const by = -r * (0.4 + 1.38 * u);
              return <path key={i} d={`M ${bx} ${by} q ${sd * r * 0.32} ${-r * 0.04} ${sd * r * 0.38} ${-r * 0.2} q ${-sd * r * 0.2} ${r * 0.02} ${-sd * r * 0.38} ${r * 0.2} Z`} fill="#fbf8f0" stroke="#8c8577" strokeWidth={r * 0.018} />;
            })}
          </g>
        ))}
        <path d={`M ${-r * 0.82} ${-r * 0.36} Q ${-r * 0.78} ${-r * 1.0} 0 ${-r * 1.2} Q ${r * 0.78} ${-r * 1.0} ${r * 0.82} ${-r * 0.36} Z`} fill="#b9c0c9" stroke="#2a2e33" strokeWidth={r * 0.04} />
        <rect x={-r * 0.88} y={-r * 0.44} width={r * 1.76} height={r * 0.12} rx={r * 0.05} fill="#c9a227" stroke="#5b4600" strokeWidth={r * 0.025} />
        <rect x={-r * 0.035} y={-r * 0.44} width={r * 0.07} height={r * 0.42} fill="#8f969e" stroke="#2a2e33" strokeWidth={r * 0.015} />
        <path d={`M ${-r * 0.35} ${-r * 1.0} Q 0 ${-r * 1.22} ${r * 0.2} ${-r * 1.12}`} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  if (hat === "stahlhelm")
    return (
      <g>
        <path d={`M ${-r * 0.86} ${-r * 0.36} A ${r * 0.88} ${r * 0.8} 0 0 1 ${r * 0.86} ${-r * 0.36} Z`} fill="#4f5a4c" stroke="#1d201c" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 1.02} ${-r * 0.22} Q ${-r * 0.95} ${-r * 0.4} ${-r * 0.82} ${-r * 0.4} L ${r * 0.82} ${-r * 0.4} Q ${r * 0.95} ${-r * 0.4} ${r * 1.02} ${-r * 0.22} L ${r * 0.86} ${-r * 0.3} L ${-r * 0.86} ${-r * 0.3} Z`} fill="#434d41" stroke="#1d201c" strokeWidth={r * 0.035} />
      </g>
    );
  if (hat === "m1")
    return (
      <g>
        <ellipse cx={0} cy={-r * 0.4} rx={r * 0.98} ry={r * 0.12} fill="#56603d" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.88} ${-r * 0.42} A ${r * 0.9} ${r * 0.84} 0 0 1 ${r * 0.88} ${-r * 0.42} Z`} fill="#626d45" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.5} ${-r * 0.95} Q ${-r * 0.2} ${-r * 1.18} ${r * 0.1} ${-r * 1.2}`} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={r * 0.06} strokeLinecap="round" />
      </g>
    );
  if (hat === "brodie")
    return (
      <g>
        <ellipse cx={0} cy={-r * 0.48} rx={r * 1.12} ry={r * 0.16} fill="#5d6a43" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.62} ${-r * 0.5} A ${r * 0.66} ${r * 0.5} 0 0 1 ${r * 0.62} ${-r * 0.5} Z`} fill="#6b7a4c" stroke="#222" strokeWidth={r * 0.04} />
      </g>
    );
  if (hat === "adrian")
    return (
      <g>
        <ellipse cx={0} cy={-r * 0.42} rx={r * 0.98} ry={r * 0.12} fill="#5f7896" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.78} ${-r * 0.44} A ${r * 0.8} ${r * 0.72} 0 0 1 ${r * 0.78} ${-r * 0.44} Z`} fill="#7590b0" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${-r * 0.5} ${-r * 0.95} Q 0 ${-r * 1.38} ${r * 0.5} ${-r * 0.95} L ${r * 0.42} ${-r * 0.88} Q 0 ${-r * 1.22} ${-r * 0.42} ${-r * 0.88} Z`} fill="#5f7896" stroke="#222" strokeWidth={r * 0.03} />
      </g>
    );
  if (hat === "ushanka")
    return (
      <g>
        <path d={`M ${-r * 0.92} ${-r * 0.3} A ${r * 0.94} ${r * 0.86} 0 0 1 ${r * 0.92} ${-r * 0.3} Z`} fill="#5a4636" stroke="#222" strokeWidth={r * 0.04} />
        <rect x={-r * 0.98} y={-r * 0.52} width={r * 1.96} height={r * 0.26} rx={r * 0.1} fill="#8a6d55" stroke="#222" strokeWidth={r * 0.04} />
        <circle cx={0} cy={-r * 0.39} r={r * 0.08} fill="#d52b1e" stroke="#222" strokeWidth={r * 0.02} />
      </g>
    );
  if (hat === "viking")
    return (
      <g>
        {/* horns */}
        <path d={`M ${-r * 0.75} ${-r * 0.55} Q ${-r * 1.35} ${-r * 0.9} ${-r * 1.15} ${-r * 1.55} Q ${-r * 0.95} ${-r * 1.0} ${-r * 0.5} ${-r * 0.75} Z`} fill="#f3ead6" stroke="#222" strokeWidth={r * 0.04} />
        <path d={`M ${r * 0.75} ${-r * 0.55} Q ${r * 1.35} ${-r * 0.9} ${r * 1.15} ${-r * 1.55} Q ${r * 0.95} ${-r * 1.0} ${r * 0.5} ${-r * 0.75} Z`} fill="#f3ead6" stroke="#222" strokeWidth={r * 0.04} />
        {/* dome */}
        <path d={`M ${-r * 0.92} ${-r * 0.35} A ${r * 0.95} ${r * 0.85} 0 0 1 ${r * 0.92} ${-r * 0.35} Z`} fill="#8d939c" stroke="#222" strokeWidth={r * 0.04} />
        <rect x={-r * 0.95} y={-r * 0.42} width={r * 1.9} height={r * 0.16} rx={r * 0.05} fill="#6d4a2a" stroke="#222" strokeWidth={r * 0.03} />
        <rect x={-r * 0.07} y={-r * 1.18} width={r * 0.14} height={r * 0.8} fill="#6d4a2a" />
      </g>
    );
  if (hat === "spike") {
    // Prussian spiked helmet: polished black leather, brass eagle, brass spike, shiny peak
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="sp-l" x1="0" x2="1" y1="0" y2="0.4">
            <stop offset="0" stopColor="#23252f" />
            <stop offset="0.34" stopColor="#6d7488" />
            <stop offset="0.6" stopColor="#2b2e3a" />
            <stop offset="1" stopColor="#101118" />
          </linearGradient>
          <linearGradient id="sp-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.07} ${-r * 1.26} L 0 ${-r * 1.86} L ${r * 0.07} ${-r * 1.26} Z`} fill="url(#sp-g)" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.25} ${-r * 1.18} Q 0 ${-r * 1.46} ${r * 0.25} ${-r * 1.18} Z`} fill="url(#sp-g)" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.95} ${-r * 0.36} C ${-r * 0.96} ${-r * 0.95} ${-r * 0.55} ${-r * 1.24} 0 ${-r * 1.24} C ${r * 0.55} ${-r * 1.24} ${r * 0.96} ${-r * 0.95} ${r * 0.95} ${-r * 0.36} Q 0 ${-r * 0.62} ${-r * 0.95} ${-r * 0.36} Z`} fill="url(#sp-l)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 1.02} ${-r * 0.24} Q 0 ${-r * 0.62} ${r * 1.02} ${-r * 0.24} L ${r * 0.97} ${-r * 0.42} Q 0 ${-r * 0.74} ${-r * 0.97} ${-r * 0.42} Z`} fill="#15161d" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.9} ${-r * 0.3} Q 0 ${-r * 0.63} ${r * 0.9} ${-r * 0.3}`} fill="none" stroke="url(#sp-g)" strokeWidth={r * 0.04} />
        <path
          d={`M 0 ${-r * 1.06} L ${r * 0.07} ${-r * 0.97} L ${r * 0.34} ${-r * 1.04} L ${r * 0.3} ${-r * 0.88} L ${r * 0.22} ${-r * 0.82} L ${r * 0.16} ${-r * 0.74} L ${r * 0.08} ${-r * 0.76} L 0 ${-r * 0.65} L ${-r * 0.08} ${-r * 0.76} L ${-r * 0.16} ${-r * 0.74} L ${-r * 0.22} ${-r * 0.82} L ${-r * 0.3} ${-r * 0.88} L ${-r * 0.34} ${-r * 1.04} L ${-r * 0.07} ${-r * 0.97} Z`}
          fill="url(#sp-g)"
          stroke={O}
          strokeWidth={r * 0.03}
        />
        <path d={`M ${-r * 0.7} ${-r * 0.74} Q ${-r * 0.56} ${-r * 1.02} ${-r * 0.3} ${-r * 1.12}`} fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "kepi") {
    // French officer's kepi, 1870: red crown, dark blue band with gold lace, black peak
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round" transform="rotate(-5)">
        <defs>
          <linearGradient id="kp-r" x1="0" x2="1" y1="0" y2="0.2">
            <stop offset="0" stopColor="#a5121a" />
            <stop offset="0.36" stopColor="#ff4a3d" />
            <stop offset="1" stopColor="#8f0f18" />
          </linearGradient>
          <linearGradient id="kp-b" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#121b3f" />
            <stop offset="0.38" stopColor="#3a4f9c" />
            <stop offset="1" stopColor="#0e1534" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.8} ${-r * 0.66} L ${-r * 0.62} ${-r * 1.36} Q 0 ${-r * 1.52} ${r * 0.62} ${-r * 1.3} L ${r * 0.8} ${-r * 0.66} Q 0 ${-r * 0.92} ${-r * 0.8} ${-r * 0.66} Z`} fill="url(#kp-r)" stroke={O} strokeWidth={r * 0.05} />
        <ellipse cx={0} cy={-r * 1.35} rx={r * 0.62} ry={r * 0.13} fill="#c81f28" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.36} ${-r * 1.35} Q 0 ${-r * 1.2} ${r * 0.36} ${-r * 1.35} M 0 ${-r * 1.46} L 0 ${-r * 1.24}`} fill="none" stroke="#f2c24a" strokeWidth={r * 0.035} />
        <path d={`M ${-r * 0.93} ${-r * 0.4} L ${-r * 0.8} ${-r * 0.76} Q 0 ${-r * 1.02} ${r * 0.8} ${-r * 0.76} L ${r * 0.93} ${-r * 0.4} Q 0 ${-r * 0.7} ${-r * 0.93} ${-r * 0.4} Z`} fill="url(#kp-b)" stroke={O} strokeWidth={r * 0.05} />
        {[0.5, 0.62].map((k) => (
          <path key={k} d={`M ${-r * (0.93 - (k - 0.4) * 0.36)} ${-r * k} Q 0 ${-r * (k + 0.29)} ${r * (0.93 - (k - 0.4) * 0.36)} ${-r * k}`} fill="none" stroke="#f2c24a" strokeWidth={r * 0.035} />
        ))}
        <path d={`M ${-r * 1.02} ${-r * 0.2} Q 0 ${-r * 0.5} ${r * 1.02} ${-r * 0.2} Q ${r * 0.98} ${-r * 0.38} ${r * 0.9} ${-r * 0.42} Q 0 ${-r * 0.7} ${-r * 0.9} ${-r * 0.42} Q ${-r * 0.98} ${-r * 0.38} ${-r * 1.02} ${-r * 0.2} Z`} fill="#17181f" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.7} ${-r * 0.36} Q ${-r * 0.4} ${-r * 0.48} ${-r * 0.1} ${-r * 0.5}`} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={r * 0.035} strokeLinecap="round" />
        <path d={`M ${-r * 0.54} ${-r * 1.02} L ${-r * 0.47} ${-r * 1.24}`} fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "raupenhelm") {
    // Bavarian helmet: black leather bowl with a fat woolly crest from front to back, brass shield, white and blue plume
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="rh-l" x1="0" x2="1" y1="0" y2="0.4">
            <stop offset="0" stopColor="#1f2430" />
            <stop offset="0.36" stopColor="#66718a" />
            <stop offset="1" stopColor="#10131c" />
          </linearGradient>
          <linearGradient id="rh-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.4" stopColor="#ffe08a" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${r * 0.68} ${-r * 0.6} Q ${r * 0.62} ${-r * 1.3} ${r * 0.8} ${-r * 1.62} Q ${r * 1.02} ${-r * 1.3} ${r * 0.86} ${-r * 0.6} Z`} fill="#fff" stroke={O} strokeWidth={r * 0.04} />
        <path d={`M ${r * 0.68} ${-r * 0.6} Q ${r * 0.66} ${-r * 0.95} ${r * 0.68} ${-r * 1.06} L ${r * 0.93} ${-r * 1.06} Q ${r * 0.92} ${-r * 0.8} ${r * 0.86} ${-r * 0.6} Z`} fill="#1f7fc8" stroke={O} strokeWidth={r * 0.03} />
        <path d={`M ${-r * 0.95} ${-r * 0.36} C ${-r * 0.96} ${-r * 0.95} ${-r * 0.55} ${-r * 1.24} 0 ${-r * 1.24} C ${r * 0.55} ${-r * 1.24} ${r * 0.96} ${-r * 0.95} ${r * 0.95} ${-r * 0.36} Q 0 ${-r * 0.62} ${-r * 0.95} ${-r * 0.36} Z`} fill="url(#rh-l)" stroke={O} strokeWidth={r * 0.05} />
        <path
          d={`M ${-r * 0.24} ${-r * 0.7} ${Array.from({ length: 15 }, (_, i) => {
            const a = Math.PI * (1.02 - (1.04 * i) / 14);
            const k = i % 2 ? 1.08 : 0.94;
            return `L ${Math.cos(a) * r * 0.3 * k} ${-r * 1.2 - Math.sin(a) * r * 0.42 * k}`;
          }).join(" ")} L ${r * 0.24} ${-r * 0.7} Q 0 ${-r * 0.84} ${-r * 0.24} ${-r * 0.7} Z`}
          fill="#1a1c24"
          stroke={O}
          strokeWidth={r * 0.05}
        />
        {[-0.12, 0, 0.12].map((k) => (
          <path key={k} d={`M ${r * k} ${-r * 0.88} Q ${r * k * 1.3} ${-r * 1.2} ${r * k} ${-r * 1.46}`} fill="none" stroke="rgba(150,160,190,0.55)" strokeWidth={r * 0.03} strokeLinecap="round" />
        ))}
        <path d={`M ${-r * 1.02} ${-r * 0.24} Q 0 ${-r * 0.62} ${r * 1.02} ${-r * 0.24} L ${r * 0.97} ${-r * 0.42} Q 0 ${-r * 0.74} ${-r * 0.97} ${-r * 0.42} Z`} fill="url(#rh-g)" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.7} ${-r * 0.74} Q ${-r * 0.6} ${-r * 0.98} ${-r * 0.4} ${-r * 1.08}`} fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "kaiserkrone") {
    // Austria's crown: gold with outlines, red velvet, white fur brim
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="kk-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.38" stopColor="#ffe794" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.62} ${-r * 0.86} Q ${-r * 0.72} ${-r * 1.4} 0 ${-r * 1.46} Q ${r * 0.72} ${-r * 1.4} ${r * 0.62} ${-r * 0.86} Z`} fill="#b3161c" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 0.09} ${-r * 0.9} Q ${-r * 0.1} ${-r * 1.3} 0 ${-r * 1.5} Q ${r * 0.1} ${-r * 1.3} ${r * 0.09} ${-r * 0.9} Z`} fill="url(#kk-g)" stroke={O} strokeWidth={r * 0.035} />
        <path d={`M ${-r * 0.78} ${-r * 0.6} L ${-r * 0.9} ${-r * 1.22} L ${-r * 0.54} ${-r * 0.98} L ${-r * 0.3} ${-r * 1.3} L 0 ${-r * 1.02} L ${r * 0.3} ${-r * 1.3} L ${r * 0.54} ${-r * 0.98} L ${r * 0.9} ${-r * 1.22} L ${r * 0.78} ${-r * 0.6} Q 0 ${-r * 0.88} ${-r * 0.78} ${-r * 0.6} Z`} fill="url(#kk-g)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 0.9} ${-r * 0.34} Q 0 ${-r * 0.7} ${r * 0.9} ${-r * 0.34} L ${r * 0.82} ${-r * 0.62} Q 0 ${-r * 0.93} ${-r * 0.82} ${-r * 0.62} Z`} fill="#fbf7ec" stroke={O} strokeWidth={r * 0.045} />
        {[-0.56, -0.2, 0.2, 0.56].map((k) => (
          <path key={k} d={`M ${r * k} ${-r * (0.66 - k * k * 0.26)} l ${r * 0.03} ${r * 0.1}`} stroke={O} strokeWidth={r * 0.045} strokeLinecap="round" />
        ))}
        {[-0.9, -0.3, 0.3, 0.9].map((k) => (
          <circle key={k} cx={r * k} cy={-r * (Math.abs(k) > 0.5 ? 1.25 : 1.33)} r={r * 0.065} fill="#fff" stroke={O} strokeWidth={r * 0.03} />
        ))}
        <circle cx={0} cy={-r * 1.55} r={r * 0.09} fill="url(#kk-g)" stroke={O} strokeWidth={r * 0.035} />
      </g>
    );
  }
  if (hat === "tricorne") {
    // Sweden's soldiers of 1700: dark blue three-cornered hat, yellow lace, a button and a cockade
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="tr-c" x1="0" x2="1" y1="0" y2="0.3">
            <stop offset="0" stopColor="#1b2748" />
            <stop offset="0.36" stopColor="#4a62a0" />
            <stop offset="1" stopColor="#121a33" />
          </linearGradient>
          <linearGradient id="tr-b" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#33477c" />
            <stop offset="1" stopColor="#141c38" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.66} ${-r * 0.62} C ${-r * 0.68} ${-r * 1.28} ${-r * 0.4} ${-r * 1.46} 0 ${-r * 1.46} C ${r * 0.4} ${-r * 1.46} ${r * 0.68} ${-r * 1.28} ${r * 0.66} ${-r * 0.62} Z`} fill="url(#tr-c)" stroke={O} strokeWidth={r * 0.05} />
        <path d={`M ${-r * 1.34} ${-r * 0.94} C ${-r * 0.96} ${-r * 1.02} ${-r * 0.56} ${-r * 1.2} 0 ${-r * 0.9} C ${r * 0.56} ${-r * 1.2} ${r * 0.96} ${-r * 1.02} ${r * 1.34} ${-r * 0.94} C ${r * 1.2} ${-r * 0.6} ${r * 1.04} ${-r * 0.38} ${r * 0.86} ${-r * 0.3} Q 0 ${-r * 0.64} ${-r * 0.86} ${-r * 0.3} C ${-r * 1.04} ${-r * 0.38} ${-r * 1.2} ${-r * 0.6} ${-r * 1.34} ${-r * 0.94} Z`} fill="url(#tr-b)" stroke={O} strokeWidth={r * 0.055} />
        {[O, "#ffd23f"].map((c, i) => (
          <path key={c} d={`M ${-r * 1.3} ${-r * 0.92} C ${-r * 0.96} ${-r * 0.98} ${-r * 0.56} ${-r * 1.15} 0 ${-r * 0.85} C ${r * 0.56} ${-r * 1.15} ${r * 0.96} ${-r * 0.98} ${r * 1.3} ${-r * 0.92}`} fill="none" stroke={c} strokeWidth={r * (i ? 0.085 : 0.15)} strokeLinecap="round" />
        ))}
        <circle cx={-r * 0.62} cy={-r * 0.78} r={r * 0.15} fill="#fff" stroke={O} strokeWidth={r * 0.04} />
        <circle cx={-r * 0.62} cy={-r * 0.78} r={r * 0.07} fill="#ffd23f" stroke={O} strokeWidth={r * 0.025} />
        <path d={`M ${-r * 0.42} ${-r * 1.14} Q ${-r * 0.34} ${-r * 1.32} ${-r * 0.1} ${-r * 1.36}`} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={r * 0.05} strokeLinecap="round" />
      </g>
    );
  }
  if (hat === "tsar") {
    // the old cap of the Russian tsars: gold cap with stones over a thick brim of brown fur
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="ts-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#a86f16" />
            <stop offset="0.36" stopColor="#ffe794" />
            <stop offset="1" stopColor="#9a6412" />
          </linearGradient>
          <linearGradient id="ts-f" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#8a5a34" />
            <stop offset="1" stopColor="#3d2212" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.78} ${-r * 0.56} C ${-r * 0.76} ${-r * 1.02} ${-r * 0.36} ${-r * 1.36} 0 ${-r * 1.54} C ${r * 0.36} ${-r * 1.36} ${r * 0.76} ${-r * 1.02} ${r * 0.78} ${-r * 0.56} Z`} fill="url(#ts-g)" stroke={O} strokeWidth={r * 0.05} />
        {[-0.4, 0, 0.4].map((k) => (
          <path key={k} d={`M ${r * k * 1.5} ${-r * 0.62} Q ${r * k * 1.3} ${-r * 1.1} ${r * k * 0.1} ${-r * 1.5}`} fill="none" stroke="#7a4d0c" strokeWidth={r * 0.03} />
        ))}
        {([[-0.38, -0.86, "#d3242d"], [0, -0.94, "#1f9d5a"], [0.38, -0.86, "#d3242d"], [-0.17, -1.16, "#2a7fd4"], [0.17, -1.16, "#2a7fd4"]] as const).map(([x, y, c]) => (
          <circle key={x} cx={r * x} cy={r * y} r={r * 0.085} fill={c} stroke={O} strokeWidth={r * 0.03} />
        ))}
        <path
          d={`M ${Array.from({ length: 23 }, (_, i) => {
            const u = i / 22;
            const x = lerpN(-1.06, 1.06, u);
            return `${r * x} ${-r * (0.94 - 0.42 * x * x + (i % 2 ? 0.06 : -0.03))}`;
          }).join(" L ")} L ${Array.from({ length: 23 }, (_, i) => {
            const u = 1 - i / 22;
            const x = lerpN(-1.02, 1.02, u);
            return `${r * x} ${-r * (0.5 - 0.3 * x * x + (i % 2 ? -0.05 : 0.02))}`;
          }).join(" L ")} Z`}
          fill="url(#ts-f)"
          stroke={O}
          strokeWidth={r * 0.05}
        />
        {Array.from({ length: 9 }, (_, i) => {
          const x = -0.8 + 0.2 * i;
          return <path key={i} d={`M ${r * x} ${-r * (0.8 - 0.36 * x * x)} l ${r * 0.05} ${r * 0.14}`} stroke="rgba(214,160,108,0.75)" strokeWidth={r * 0.035} strokeLinecap="round" />;
        })}
        <circle cx={0} cy={-r * 1.6} r={r * 0.11} fill="url(#ts-g)" stroke={O} strokeWidth={r * 0.035} />
      </g>
    );
  }
  if (hat === "kingcrown") {
    // a king's crown in gold: tall lilies, stones, a red cap under it
    const O = "#0a0a0d";
    return (
      <g strokeLinejoin="round">
        <defs>
          <linearGradient id="kc-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#b07a1c" />
            <stop offset="0.38" stopColor="#ffe794" />
            <stop offset="1" stopColor="#a86f16" />
          </linearGradient>
        </defs>
        <path d={`M ${-r * 0.62} ${-r * 0.7} Q ${-r * 0.5} ${-r * 1.22} 0 ${-r * 1.24} Q ${r * 0.5} ${-r * 1.22} ${r * 0.62} ${-r * 0.7} Z`} fill="#b3161c" stroke={O} strokeWidth={r * 0.045} />
        <path d={`M ${-r * 0.84} ${-r * 0.42} L ${-r * 0.98} ${-r * 1.24} Q ${-r * 0.76} ${-r * 1.06} ${-r * 0.6} ${-r * 0.98} Q ${-r * 0.5} ${-r * 1.18} ${-r * 0.44} ${-r * 1.42} Q ${-r * 0.24} ${-r * 1.16} ${-r * 0.17} ${-r * 1.02} Q ${-r * 0.06} ${-r * 1.3} 0 ${-r * 1.56} Q ${r * 0.06} ${-r * 1.3} ${r * 0.17} ${-r * 1.02} Q ${r * 0.24} ${-r * 1.16} ${r * 0.44} ${-r * 1.42} Q ${r * 0.5} ${-r * 1.18} ${r * 0.6} ${-r * 0.98} Q ${r * 0.76} ${-r * 1.06} ${r * 0.98} ${-r * 1.24} L ${r * 0.84} ${-r * 0.42} Q 0 ${-r * 0.8} ${-r * 0.84} ${-r * 0.42} Z`} fill="url(#kc-g)" stroke={O} strokeWidth={r * 0.05} />
        {([[-0.98, -1.28], [-0.44, -1.47], [0, -1.62], [0.44, -1.47], [0.98, -1.28]] as const).map(([x, y]) => (
          <circle key={x} cx={r * x} cy={r * y} r={r * 0.075} fill="#fff" stroke={O} strokeWidth={r * 0.03} />
        ))}
        {([[-0.56, -0.7, "#2a7fd4"], [-0.2, -0.79, "#1f9d5a"], [0.2, -0.79, "#1f9d5a"], [0.56, -0.7, "#2a7fd4"]] as const).map(([x, y, c]) => (
          <circle key={x} cx={r * x} cy={r * y} r={r * 0.075} fill={c} stroke={O} strokeWidth={r * 0.03} />
        ))}
      </g>
    );
  }
  if (hat === "crown")
    return (
      <g transform={`translate(0 ${-r * 0.82})`}>
        <path
          d={`M ${-r * 0.6} 0 L ${-r * 0.7} ${-r * 0.55} L ${-r * 0.3} ${-r * 0.25} L 0 ${-r * 0.7} L ${r * 0.3} ${-r * 0.25} L ${r * 0.7} ${-r * 0.55} L ${r * 0.6} 0 Z`}
          fill="#ffd23f"
          stroke="#7a5a00"
          strokeWidth={r * 0.04}
        />
        <rect x={-r * 0.62} y={-r * 0.06} width={r * 1.24} height={r * 0.16} fill="#c8102e" stroke="#7a5a00" strokeWidth={r * 0.03} />
        <circle cx={0} cy={-r * 0.72} r={r * 0.07} fill="#fff" />
      </g>
    );
  return null;
};

/** A detailed longsword: beveled steel blade with a fuller, curved gold crossguard with a gem, wrapped grip, round pommel. Origin = the grip. */
export const Sword: React.FC<{ x: number; y: number; angle: number; len: number }> = ({ x, y, angle, len }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const L = len;
  const w = L * 0.09;
  const sw = Math.max(2, L * 0.011);
  const bladeBase = -L * 0.17;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <defs>
        <linearGradient id={`bl${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#dbe3ec" />
          <stop offset="0.5" stopColor="#aab5c3" />
          <stop offset="1" stopColor="#7d8a9c" />
        </linearGradient>
        <linearGradient id={`gd${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1a8" />
          <stop offset="0.5" stopColor="#e2b23a" />
          <stop offset="1" stopColor="#9a6b12" />
        </linearGradient>
        <radialGradient id={`pm${uid}`} cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff3b0" />
          <stop offset="0.6" stopColor="#d9a52c" />
          <stop offset="1" stopColor="#8a5e10" />
        </radialGradient>
      </defs>
      {/* blade */}
      <path
        d={`M ${-w / 2} ${bladeBase} L ${-w * 0.42} ${-L * 0.86} L 0 ${-L} L ${w * 0.42} ${-L * 0.86} L ${w / 2} ${bladeBase} Z`}
        fill={`url(#bl${uid})`}
        stroke="#262b35"
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* fuller (groove) and edge shine */}
      <path d={`M ${-w * 0.09} ${bladeBase - L * 0.03} L ${-w * 0.06} ${-L * 0.74} L ${w * 0.06} ${-L * 0.74} L ${w * 0.09} ${bladeBase - L * 0.03} Z`} fill="#8e9bad" />
      <line x1={-w * 0.04} y1={bladeBase - L * 0.04} x2={-w * 0.03} y2={-L * 0.72} stroke="#f4f8fc" strokeWidth={sw * 0.6} />
      <line x1={-w * 0.36} y1={bladeBase - L * 0.02} x2={-w * 0.3} y2={-L * 0.85} stroke="#ffffff" strokeWidth={sw * 0.7} opacity={0.9} />
      {/* crossguard with curved quillons */}
      <path
        d={`M ${-L * 0.2} ${-L * 0.215} Q ${-L * 0.12} ${-L * 0.175} 0 ${-L * 0.185} Q ${L * 0.12} ${-L * 0.175} ${L * 0.2} ${-L * 0.215} L ${L * 0.215} ${-L * 0.185} Q ${L * 0.13} ${-L * 0.135} 0 ${-L * 0.145} Q ${-L * 0.13} ${-L * 0.135} ${-L * 0.215} ${-L * 0.185} Z`}
        fill={`url(#gd${uid})`}
        stroke="#262b35"
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <circle cx={-L * 0.208} cy={-L * 0.2} r={L * 0.022} fill={`url(#pm${uid})`} stroke="#262b35" strokeWidth={sw * 0.8} />
      <circle cx={L * 0.208} cy={-L * 0.2} r={L * 0.022} fill={`url(#pm${uid})`} stroke="#262b35" strokeWidth={sw * 0.8} />
      <circle cx={0} cy={-L * 0.165} r={L * 0.042} fill="#d3122b" stroke="#262b35" strokeWidth={sw * 0.8} />
      <circle cx={-L * 0.009} cy={-L * 0.174} r={L * 0.009} fill="#ffd0d6" />
      {/* wrapped grip */}
      <rect x={-w * 0.36} y={-L * 0.145} width={w * 0.72} height={L * 0.15} rx={w * 0.12} fill="#5a341a" stroke="#262b35" strokeWidth={sw} />
      {[0, 1, 2, 3, 4].map((k) => (
        <line key={k} x1={-w * 0.36} y1={-L * 0.135 + k * L * 0.028} x2={w * 0.36} y2={-L * 0.12 + k * L * 0.028} stroke="#2f1a0b" strokeWidth={sw * 0.8} />
      ))}
      {/* pommel */}
      <circle cx={0} cy={L * 0.035} r={L * 0.045} fill={`url(#pm${uid})`} stroke="#262b35" strokeWidth={sw} />
    </g>
  );
};

/** A few small sparks where two blades meet. */
export const ClashSparks: React.FC<{ x: number; y: number; t: number; seed?: number }> = ({ x, y, t, seed = 1 }) => {
  if (t < 0 || t > 0.3) return null;
  const k = t / 0.3;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 6 }).map((_, i) => {
        const a = -Math.PI / 2 + (i - 2.5) * 0.55 + Math.sin(i * 7.1 + seed) * 0.2;
        const v = 320 + ((i * 61 + seed * 29) % 160);
        const px = Math.cos(a) * v * t;
        const py = Math.sin(a) * v * t + 1400 * t * t;
        const tail = 0.03;
        const qx = Math.cos(a) * v * (t - tail);
        const qy = Math.sin(a) * v * (t - tail) + 1400 * (t - tail) ** 2;
        return <line key={i} x1={qx} y1={qy} x2={px} y2={py} stroke={i % 2 ? "#ffe27a" : "#fff6c8"} strokeWidth={5 * (1 - k) + 1.5} strokeLinecap="round" opacity={1 - k * k} />;
      })}
    </g>
  );
};

/**
 * Talking motion (owner, Dec 22: "when the country's talk make them move"). Wrap a video in
 * <TalkProvider t words> and give each Ball its `speaker`; while one of that speaker's words is being said the
 * ball hops, squashes and stretches and rocks, like the reference countryball videos.
 */
type TalkWord = { start: number; end: number; speaker?: string };
const TalkContext = React.createContext<{ t: number; words: TalkWord[] }>({ t: 0, words: [] });
export const TalkProvider: React.FC<{ t: number; words: TalkWord[]; children: React.ReactNode }> = ({ t, words, children }) => (
  <TalkContext.Provider value={{ t, words }}>{children}</TalkContext.Provider>
);
const talkMotion = (t: number, words: TalkWord[], speaker?: string) => {
  if (!speaker) return { hop: 0, sx: 1, sy: 1, tilt: 0 };
  let amt = 0;
  let hop = 0;
  for (const w of words) {
    if (w.speaker !== speaker) continue;
    // fade in 0.08 s before a word, out 0.15 s after it
    const a = t < w.start ? 1 - (w.start - t) / 0.08 : t > w.end ? 1 - (t - w.end) / 0.15 : 1;
    if (a <= 0) continue;
    amt = Math.max(amt, Math.min(1, a));
    if (t >= w.start && t <= w.end) hop = Math.sin((Math.PI * (t - w.start)) / Math.max(0.12, w.end - w.start));
  }
  const wob = Math.sin(t * Math.PI * 2 * 6.5);
  return { hop: hop * amt, sx: 1 - 0.045 * wob * amt, sy: 1 + 0.06 * wob * amt, tilt: 5 * Math.sin(t * Math.PI * 2 * 1.6) * amt };
};

/** The ball itself (no shadow, no sword), centred on 0,0: flag, shading, gloss, eyes, hat. */
export const BallBody: React.FC<{ r: number; flag: Flag; eyes?: Eyes; hat?: Hat; look?: number; hatDrop?: number; id: string }> = ({ r, flag, eyes = "happy", hat = "none", look = 0, hatDrop = 1, id }) => {
  const clip = `ball-${id}`;
  const on = hat !== "none" && hatDrop > 0.6;
  return (
    <>
      <defs>
        <clipPath id={clip}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${clip}-g`} cx="36%" cy="28%" r="78%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.3)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0)" />
          <stop offset="78%" stopColor="rgba(8,4,24,0.24)" />
          <stop offset="100%" stopColor="rgba(8,4,24,0.58)" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <FlagFill flag={flag} r={r} />
      </g>
      <circle r={r} fill={`url(#${clip}-g)`} />
      {/* rim light along the bottom, gloss at the top */}
      <path d={`M ${-r * 0.62} ${r * 0.68} A ${r * 0.92} ${r * 0.92} 0 0 0 ${r * 0.62} ${r * 0.68}`} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={r * 0.05} strokeLinecap="round" />
      {hat === "none" || hatDrop < 0.6 ? (
        <>
          <path d={`M ${-r * 0.62} ${-r * 0.56} A ${r * 0.84} ${r * 0.84} 0 0 1 ${-r * 0.08} ${-r * 0.83}`} fill="none" stroke="rgba(255,255,255,0.6)" strokeWidth={r * 0.075} strokeLinecap="round" />
          <circle cx={r * 0.12} cy={-r * 0.81} r={r * 0.04} fill="rgba(255,255,255,0.6)" />
        </>
      ) : null}
      <circle r={r} fill="none" stroke="#0a0a0d" strokeWidth={r * 0.062} />
      <EyeShapes eyes={eyes} r={r} look={look} low={on} />
      <g transform={`translate(0 ${-(1 - hatDrop) * r * 1.6})`} opacity={Math.min(1, hatDrop * 3)}>
        <HatShape hat={hat} r={r} />
      </g>
    </>
  );
};

/** Soft dark shadow under a ball that floats over the map. */
export const BallShadow: React.FC<{ r: number; id: string; k?: number }> = ({ r, id, k = 1 }) => (
  <>
    <defs>
      <radialGradient id={`sh-${id}`}>
        <stop offset="0.62" stopColor="rgba(4,4,14,0.62)" />
        <stop offset="1" stopColor="rgba(4,4,14,0)" />
      </radialGradient>
    </defs>
    <circle cx={r * 0.05} cy={r * 0.22} r={r * 1.18} fill={`url(#sh-${id})`} opacity={k} />
  </>
);

export const useTalk = (speaker?: string) => {
  const talk = React.useContext(TalkContext);
  return talkMotion(talk.t, talk.words, speaker);
};

export const Ball: React.FC<{
  x: number;
  y: number;
  r: number;
  flag: Flag;
  eyes?: Eyes;
  hat?: Hat;
  look?: number;
  bob?: number;
  scale?: number;
  sword?: number;
  swordSide?: 1 | -1;
  /** 0..1: the hat falls from above and lands at 1. */
  hatDrop?: number;
  /** Speaker code in the timing words (e.g. "GER"): the ball moves while that speaker talks. */
  speaker?: string;
  id: string;
}> = ({ x, y, r, flag, eyes = "happy", hat = "none", look = 0, bob = 0, scale = 1, sword, swordSide = 1, hatDrop = 1, speaker, id }) => {
  const m = useTalk(speaker);
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(bob)) * r * 0.12}) scale(${scale})`}>
      <BallShadow r={r} id={id} />
      <g transform={`translate(0 ${r - m.hop * r * 0.14}) rotate(${m.tilt}) scale(${m.sx} ${m.sy}) translate(0 ${-r})`}>
        <BallBody r={r} flag={flag} eyes={eyes} hat={hat} look={look} hatDrop={hatDrop} id={id} />
        {sword !== undefined ? <Sword x={swordSide * r * 0.85} y={r * 0.4} angle={swordSide * sword} len={r * 1.7} /> : null}
      </g>
    </g>
  );
};

/** Viking longship sailing on the map. */
export const Longship: React.FC<{ x: number; y: number; s?: number; flip?: boolean; sail?: string }> = ({ x, y, s = 1, flip = false, sail = "#c8102e" }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M -60 0 Q 0 30 60 0 L 72 -22 Q 60 -8 50 -6 L -50 -6 Q -60 -8 -72 -22 Z" fill="#7a4a24" stroke="#222" strokeWidth={4} />
    <rect x={-3} y={-80} width={6} height={76} fill="#5a3418" />
    <rect x={-34} y={-74} width={68} height={50} fill={sail} stroke="#222" strokeWidth={3} />
    <rect x={-34} y={-60} width={68} height={8} fill="#fff" />
    <rect x={-34} y={-44} width={68} height={8} fill="#fff" />
  </g>
);

/* ---------- captions + labels ---------- */

export type Word = { text: string; start: number; end: number; color?: string };

const capStyle = (top: number, size: number): React.CSSProperties => ({
  position: "absolute",
  top,
  left: 24,
  right: 24,
  textAlign: "center",
  fontFamily: ANTON,
  fontWeight: 400,
  fontSize: size,
  lineHeight: 1.04,
  color: "#fff",
  textTransform: "uppercase",
  WebkitTextStroke: "15px #0b0b10",
  paintOrder: "stroke fill",
  textShadow: "0 9px 0 #0b0b10, 0 16px 26px rgba(0,0,0,0.55)",
  letterSpacing: 1,
});
const YELLOW = "#ffe14a";
const TILT = "rotate(-2deg)";

export type SpeakerTag = { name: string; flag?: Flag; art?: React.ReactNode };
/** The small flag + name over the captions, as in the reference: who is talking. */
const Tag: React.FC<{ tag: SpeakerTag; top: number }> = ({ tag, top }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", alignItems: "center", gap: 16 }}>
    <svg width={62} height={42} viewBox="-31 -21 62 42">
      <defs>
        <clipPath id="tagflag">
          <rect x={-29} y={-19} width={58} height={38} rx={6} />
        </clipPath>
      </defs>
      <g clipPath="url(#tagflag)">
        {tag.flag ? (
          <g transform="translate(0 -8)">
            <FlagFill flag={tag.flag} r={31} />
          </g>
        ) : (
          tag.art
        )}
      </g>
      <rect x={-29} y={-19} width={58} height={38} rx={6} fill="none" stroke="#0b0b10" strokeWidth={4} />
    </svg>
    <span style={{ fontFamily: BARLOW, fontWeight: 700, fontSize: 54, letterSpacing: 6, color: "#fff", WebkitTextStroke: "9px #0b0b10", paintOrder: "stroke fill" }}>{tag.name}</span>
  </div>
);

/** Spoken captions as in the reference: 1-2 words at a time, white, above the ball. */
export const BigCaptions: React.FC<{ words: Word[]; top?: number; tags?: Record<string, SpeakerTag> }> = ({ words, top = 306, tags }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = useMemo(() => {
    type W2 = Word & { speaker?: string };
    const clean = (words as W2[]).filter((w) => w.text !== "...");
    const sentences: W2[][] = [];
    let cur: W2[] = [];
    clean.forEach((w, i) => {
      cur.push(w);
      const next = clean[i + 1];
      if (!next || /[.?!,]$/.test(w.text) || w.text.endsWith("...") || next.speaker !== w.speaker) {
        sentences.push(cur);
        cur = [];
      }
    });
    const out: { text: string; start: number; end: number; last: boolean; speaker?: string }[] = [];
    sentences.forEach((sen) => {
      const chunks: W2[][] = [];
      for (let i = 0; i < sen.length; i += 2) chunks.push(sen.slice(i, i + 2));
      const last = chunks[chunks.length - 1];
      if (chunks.length > 1 && last.length === 1 && last[0].text.replace(/[^A-Za-z]/g, "").length <= 4) {
        chunks[chunks.length - 2].push(last[0]);
        chunks.pop();
      }
      chunks.forEach((c, i) => out.push({ text: c.map((x) => x.text).join(" "), start: c[0].start, end: c[c.length - 1].end, last: i === chunks.length - 1 && /[.?!]$/.test(c[c.length - 1].text), speaker: c[0].speaker }));
    });
    // HOOK RULES: the first caption is already on screen, full size, on frame 0
    if (out.length && out[0].start < 0.6) out[0].start = 0;
    return out.map((g, i) => ({ ...g, end: i < out.length - 1 ? Math.min(out[i + 1].start, g.end + 0.9) : g.end + 0.5 }));
  }, [words]);
  const g = groups.find((x) => t >= x.start && t < x.end);
  if (!g) return null;
  const pop = g.start === 0 ? 1 : interpolate(t - g.start, [0, 0.07, 0.14], [0.7, 1.1, 1], { extrapolateRight: "clamp" });
  const text = g.text.replace(/\.\.\.$/, "").replace(/,$/, "");
  const tag = g.speaker && tags ? tags[g.speaker] : undefined;
  // never wider than the picture, also while it pops (Anton: about 0.45 of the size per letter)
  const size = Math.min(176, Math.round(970 / (0.449 * Math.max(5, text.length))));
  return (
    <>
      {tag ? <Tag tag={tag} top={top - 76} /> : null}
      <div style={{ ...capStyle(top, size), color: g.last ? YELLOW : "#fff", transform: `${TILT} scale(${pop})` }}>{text}</div>
    </>
  );
};

/** A caption-style line that appears on its own (the closing question). */
export const EndQuestion: React.FC<{ text: string; start: number; top?: number }> = ({ text, start, top = 270 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - start;
  if (t < 0) return null;
  const pop = interpolate(t, [0, 0.08, 0.16], [0.6, 1.14, 1], { extrapolateRight: "clamp" });
  return <div style={{ ...capStyle(top, 200), color: YELLOW, transform: `${TILT} scale(${pop})` }}>{text}</div>;
};

/** Faint channel watermark low in the frame, as the reference has. */
export const Watermark: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", top: 1560, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 46, letterSpacing: 4, color: "rgba(255,255,255,0.28)" }}>{text}</div>
);

export const TopLabel: React.FC<{ text: string; start: number; color?: string }> = ({ text, start, color = "#fff" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps - start;
  if (t < 0) return null;
  const pop = interpolate(t, [0, 0.1, 0.2], [0.6, 1.15, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 230,
        left: 30,
        right: 30,
        textAlign: "center",
        fontFamily: "Inter, 'Arial Black', Arial, sans-serif",
        fontWeight: 900,
        fontSize: 130,
        color,
        WebkitTextStroke: "16px #111",
        paintOrder: "stroke fill",
        transform: `scale(${pop})`,
      }}
    >
      {text}
    </div>
  );
};

export const FlashFx: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = frame - Math.round(at * fps);
  const o = interpolate(f, [0, 2, 10], [0, 0.85, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ background: "white", opacity: o }} />;
};

export type Sfx = { src: string; at: number; volume?: number };

/** `mix` = the finished soundtrack from scripts/score_cb_music.py (voices + music, mastered); it plays alone. */
export const Soundtrack: React.FC<{ voice: string; sfx?: Sfx[]; music?: string; loopMusic?: boolean; mix?: string }> = ({ voice, sfx = [], music = "music-countryball.mp3", loopMusic = true, mix }) => {
  const { fps } = useVideoConfig();
  if (mix) return <Audio src={staticFile(mix)} />;
  return (
    <>
      <Audio src={staticFile(music)} loop={loopMusic} volume={0.6} />
      <Audio src={staticFile(voice)} />
      {sfx.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.at * fps))} layout="none">
          <Audio src={staticFile(s.src)} volume={s.volume ?? 0.6} />
        </Sequence>
      ))}
    </>
  );
};

/** Light lines bursting out from behind a ball when it changes into its old empire (draw it before the Ball). */
export const TransformBurst: React.FC<{ x: number; y: number; r: number; t: number; color?: string }> = ({ x, y, r, t, color = "#ffe9a8" }) => {
  const D = 0.5;
  if (t < 0 || t > D) return null;
  const k = t / D;
  const ease = 1 - Math.pow(1 - k, 3);
  const n = 16;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - k}>
      {Array.from({ length: n }).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + (i % 2) * 0.12;
        const r0 = r * (0.9 + 0.3 * ease);
        const r1 = r * (1.3 + (i % 2 ? 0.7 : 1.1) * ease);
        const w = r * 0.035;
        const px = -Math.sin(a) * w, py = Math.cos(a) * w;
        const x0 = Math.cos(a) * r0, y0 = Math.sin(a) * r0;
        const x1 = Math.cos(a) * r1, y1 = Math.sin(a) * r1;
        return <polygon key={i} points={`${x0 + px},${y0 + py} ${x0 - px},${y0 - py} ${x1},${y1}`} fill={i % 3 === 0 ? "#ffffff" : color} />;
      })}
    </g>
  );
};

/** A whole country's land repainted in the conqueror's color at once (fades in over ~0.3 s). */
/**
 * A takeover, as a whole-country event (owner, Dec 22: "make better effects when they take over a country"):
 * the winner's color floods out from `origin` across the WHOLE country (0.45 s), the country's border glows
 * white then the winner's color, and a shockwave ring rolls out from the origin. `t` = seconds since it began.
 * After it ends the country simply stays filled.
 */
export const Takeover: React.FC<{ proj: (ll: [number, number]) => [number, number] | null; ids: string[]; color: string; t: number; origin: [number, number]; id: string }> = ({ proj, ids, color, t, origin, id }) => {
  if (t <= 0) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const path = geoPath(proj as any);
  const feats = ids.map((cid) => COUNTRIES.find((c) => String(c.id) === cid)).filter(Boolean);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const d = feats.map((f) => path(f as any) ?? "").join(" ");
  const FLOOD = 0.45;
  const u = Math.min(1, t / FLOOD);
  const ease = 1 - Math.pow(1 - u, 3);
  const R = 2600 * ease;
  const glow = t < 1.1 ? 1 - Math.max(0, t - 0.25) / 0.85 : 0;
  const ring = t < 0.9 ? t / 0.9 : -1;
  const clip = `takeover-${id}`;
  return (
    <g>
      <defs>
        <clipPath id={clip}>
          <circle cx={origin[0]} cy={origin[1]} r={R} />
        </clipPath>
      </defs>
      <path d={d} fill={color} stroke="#262a36" strokeWidth={3} strokeLinejoin="round" clipPath={u < 1 ? `url(#${clip})` : undefined} />
      {/* the moving front of the flood: a soft bright edge */}
      {u < 1 ? <circle cx={origin[0]} cy={origin[1]} r={R} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={26} clipPath={`url(#${clip}-c)`} /> : null}
      <defs>
        <clipPath id={`${clip}-c`}>
          <path d={d} />
        </clipPath>
      </defs>
      {glow > 0 ? (
        <>
          <path d={d} fill="none" stroke={color} strokeWidth={22 * glow + 4} strokeLinejoin="round" opacity={0.55 * glow} />
          <path d={d} fill="none" stroke="#fff" strokeWidth={7 * glow + 1} strokeLinejoin="round" opacity={glow} />
        </>
      ) : null}
      {ring >= 0 ? <circle cx={origin[0]} cy={origin[1]} r={60 + 700 * (1 - Math.pow(1 - ring, 2))} fill="none" stroke="#fff" strokeWidth={14 * (1 - ring)} opacity={0.8 * (1 - ring)} /> : null}
    </g>
  );
};

/** A conquered ball is knocked off the map: a squash, a puff of dust, then it flies up, spins and falls away. */
export const Knocked: React.FC<{ t: number; start: number; x: number; y: number; r?: number; dir?: 1 | -1; children: React.ReactNode }> = ({ t, start, x, y, r = 90, dir = 1, children }) => {
  const SQUASH = 0.12;
  const FLY = 0.5;
  const e = t - start;
  if (e <= 0) return <>{children}</>;
  const puff =
    e < 0.6 ? (
      <g opacity={1 - e / 0.6}>
        {Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * Math.PI * 2 + 0.4;
          const dist = r * (0.7 + 1.1 * (e / 0.6));
          return <circle key={i} cx={x + Math.cos(a) * dist} cy={y + r * 0.6 + Math.sin(a) * dist * 0.45} r={r * (0.22 + 0.25 * (e / 0.6))} fill="#e9e4da" stroke="#8a8478" strokeWidth={3} />;
        })}
      </g>
    ) : null;
  if (e < SQUASH) {
    const k = Math.sin((Math.PI * e) / SQUASH);
    return (
      <>
        <g transform={`translate(${x} ${y + r}) scale(${1 + 0.18 * k} ${1 - 0.22 * k}) translate(${-x} ${-y - r})`}>{children}</g>
        {puff}
      </>
    );
  }
  const u = Math.min(1, (e - SQUASH) / FLY);
  if (u >= 1) return puff;
  const dx = dir * 280 * u;
  const dy = -360 * u + 1200 * u * u;
  return (
    <>
      {puff}
      <g opacity={1 - u * u} transform={`translate(${dx} ${dy}) translate(${x} ${y}) rotate(${dir * 620 * u}) scale(${1 - 0.35 * u}) translate(${-x} ${-y})`}>
        {children}
      </g>
    </>
  );
};

/**
 * A big sword chopping a country on the music's beats (owner, Dec 22: "make sword effects hitting every
 * country Germany takes matching the music beat"). Each hit is {t, x, y}: t = shot time of a beat, (x, y) =
 * the point it lands on. Between beats the sword lifts back, then chops fast so the blade lands exactly on
 * the beat; each landing shows a slash streak, a small ring and a few small sparks (no flash, no shake, no
 * sound). dir 1 = swung from the left, -1 = from the right. Put the takeover on the last hit's beat.
 */
export const SwordStrikes: React.FC<{ hits: { t: number; x: number; y: number }[]; t: number; dir?: 1 | -1; len?: number }> = ({ hits, t, dir = 1, len = 440 }) => {
  if (!hits.length) return null;
  const first = hits[0].t;
  const last = hits[hits.length - 1].t;
  const LEAD = 0.38;
  const CHOP = 0.12;
  if (t < first - LEAD || t > last + 0.45) return null;
  const WIND = dir * -28;
  const IMPACT = dir * 112;
  const R = len * 0.82;
  const grip = (h: { x: number; y: number }): [number, number] => {
    const a = (IMPACT * Math.PI) / 180;
    return [h.x - R * Math.sin(a), h.y + R * Math.cos(a)];
  };
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  let i = hits.findIndex((h) => h.t >= t);
  if (i < 0) i = hits.length - 1;
  const h = hits[i];
  const prevT = i > 0 ? hits[i - 1].t : first - LEAD;
  const g0 = grip(i > 0 ? hits[i - 1] : h);
  const g1 = grip(h);
  let angle: number;
  let gx: number;
  let gy: number;
  if (t <= h.t) {
    const upStart = prevT + (i > 0 ? 0.05 : 0);
    const up = clamp((t - upStart) / Math.max(0.05, h.t - CHOP - upStart));
    const upE = 1 - Math.pow(1 - up, 2);
    const from = i > 0 ? IMPACT : WIND;
    const chop = clamp((t - (h.t - CHOP)) / CHOP);
    angle = chop > 0 ? WIND + (IMPACT - WIND) * chop * chop : from + (WIND - from) * upE;
    gx = g0[0] + (g1[0] - g0[0]) * upE;
    gy = g0[1] + (g1[1] - g0[1]) * upE;
  } else {
    angle = IMPACT;
    [gx, gy] = g1;
  }
  const fade = Math.min(clamp((t - (first - LEAD)) / 0.15), 1 - clamp((t - last - 0.2) / 0.25));
  return (
    <g>
      {hits.map((hh, k) => {
        const e = t - hh.t;
        if (e < 0 || e > 0.32) return null;
        const q = e / 0.32;
        const [hx, hy] = grip(hh);
        const a1 = ((IMPACT - dir * 38) * Math.PI) / 180;
        const a2 = (IMPACT * Math.PI) / 180;
        const p1 = [hx + R * Math.sin(a1), hy - R * Math.cos(a1)];
        const p2 = [hx + R * Math.sin(a2), hy - R * Math.cos(a2)];
        return (
          <g key={k}>
            <path d={`M ${p1[0]} ${p1[1]} A ${R} ${R} 0 0 ${dir > 0 ? 1 : 0} ${p2[0]} ${p2[1]}`} fill="none" stroke="#fff" strokeWidth={22 * (1 - q) + 2} strokeLinecap="round" opacity={0.85 * (1 - q)} />
            <circle cx={hh.x} cy={hh.y} r={18 + 70 * q} fill="none" stroke="#fff" strokeWidth={8 * (1 - q)} opacity={0.8 * (1 - q)} />
            <ClashSparks x={hh.x} y={hh.y} t={e} seed={k + 3} />
          </g>
        );
      })}
      <g opacity={fade}>
        <Sword x={gx} y={gy} angle={angle} len={len} />
      </g>
    </g>
  );
};

/** The winner lunges forward a little as it takes the land (0..1..0 over 0.35 s). */
export const bump = (t: number, start: number) => {
  const b = t - start;
  return b >= 0 && b < 0.35 ? Math.sin((Math.PI * b) / 0.35) : 0;
};

export const ConquerFill: React.FC<{ proj: (ll: [number, number]) => [number, number] | null; ids: string[]; color: string; k: number }> = ({ proj, ids, color, k }) => {
  if (k <= 0) return null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const path = geoPath(proj as any);
  return (
    <g opacity={Math.min(1, k)} style={{ mixBlendMode: "color" }}>
      {ids.map((id) => {
        const f = COUNTRIES.find((c) => String(c.id) === id);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return f ? <path key={id} d={path(f as any) ?? ""} fill={color} stroke="#262a36" strokeWidth={3} strokeLinejoin="round" /> : null;
      })}
    </g>
  );
};


/* ---------- sword duels (owner, Dec 22: copy the reference's sword effects and takeovers) ---------- */

/**
 * The clash where two blades meet, as in the owner's reference: a white-hot glowing core, many thin bright
 * rays of different lengths, and small sparks that shoot out along streaks. t = seconds since the hit;
 * big = the final, winning hit (larger, with a warm wash over the frame).
 */
export const ClashFlash: React.FC<{ x: number; y: number; t: number; big?: boolean; seed?: number }> = ({ x, y, t, big = false, seed = 0 }) => {
  const D = big ? 0.45 : 0.3;
  if (t < 0 || t > D) return null;
  const k = t / D;
  const grow = Math.min(1, 0.55 + t / 0.05);
  const fade = Math.pow(1 - k, 1.4);
  const R = (big ? 320 : 175) * (0.5 + 0.5 * grow);
  const id = `cf${Math.round(x)}${Math.round(y)}${seed}${big ? "b" : ""}`;
  const rnd = (i: number) => {
    const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
    return v - Math.floor(v);
  };
  const nRays = big ? 22 : 14;
  const nSparks = big ? 16 : 9;
  return (
    <g>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#ffffff" stopOpacity={1} />
          <stop offset="0.2" stopColor="#fffbe0" stopOpacity={0.95} />
          <stop offset="0.5" stopColor="#ffd84d" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffb000" stopOpacity={0} />
        </radialGradient>
      </defs>
      {big ? <rect x={-6000} y={-6000} width={13080} height={13920} fill="#ffe7a0" opacity={0.5 * fade} /> : null}
      <circle cx={x} cy={y} r={R} fill={`url(#${id})`} opacity={fade} />
      {/* thin rays */}
      <g transform={`translate(${x} ${y})`} opacity={fade}>
        {Array.from({ length: nRays }, (_, i) => {
          const a = (i / nRays) * 360 + rnd(i) * 14;
          const L = (big ? 440 : 250) * (0.35 + rnd(i + 40)) * (0.6 + 0.4 * grow);
          const w = (big ? 7 : 4) * (0.5 + rnd(i + 80));
          return <path key={i} transform={`rotate(${a})`} d={`M 0 ${-L} L ${w} 0 L 0 ${L * 0.12} L ${-w} 0 Z`} fill={i % 3 === 0 ? "#fff3b0" : "#ffffff"} />;
        })}
      </g>
      {/* sparks flying out along short streaks */}
      {Array.from({ length: nSparks }, (_, i) => {
        const a = rnd(i + 120) * Math.PI * 2;
        const sp = (big ? 1500 : 900) * (0.4 + rnd(i + 160) * 0.6);
        const d0 = sp * t;
        const d1 = Math.max(0, d0 - 60 - 40 * rnd(i));
        const g = 900 * t * t;
        return (
          <line
            key={`s${i}`}
            x1={x + Math.cos(a) * d1}
            y1={y + Math.sin(a) * d1 + g * 0.6}
            x2={x + Math.cos(a) * d0}
            y2={y + Math.sin(a) * d0 + g}
            stroke={i % 2 ? "#ffe27a" : "#ffffff"}
            strokeWidth={big ? 7 : 5}
            strokeLinecap="round"
            opacity={fade}
          />
        );
      })}
      <circle cx={x} cy={y} r={R * 0.2} fill="#fff" opacity={fade} />
    </g>
  );
};

/**
 * The swoosh a blade leaves when it swings, as in the reference: a few thin concentric crescents, white with
 * a light blue edge, around the grip (cx, cy) at radius R, from angle a0 to a1 (degrees, 0 = up, clockwise).
 * t = seconds since the blade reached a1; it draws on during the swing and fades over 0.22 s.
 */
export const Swoosh: React.FC<{ cx: number; cy: number; R: number; a0: number; a1: number; t: number }> = ({ cx, cy, R, a0, a1, t }) => {
  const D = 0.22;
  if (t < -0.09 || t > D) return null;
  const fade = t < 0 ? 1 : 1 - t / D;
  const head = t < 0 ? a0 + (a1 - a0) * (1 + t / 0.09) : a1;
  const tail = t < 0 ? a0 : a0 + (a1 - a0) * Math.min(1, t / D);
  const pt = (a: number, r: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const crescent = (r: number, w: number) => {
    const sweep = head > tail ? 1 : 0;
    const big = Math.abs(head - tail) > 180 ? 1 : 0;
    const [x0, y0] = pt(tail, r);
    const [x1, y1] = pt(head, r);
    const [ix1, iy1] = pt(head, r - w);
    const mid = (tail + head) / 2;
    const [mx, my] = pt(mid, r - w * 0.55);
    return `M ${x0} ${y0} A ${r} ${r} 0 ${big} ${sweep} ${x1} ${y1} L ${ix1} ${iy1} Q ${mx} ${my} ${x0} ${y0} Z`;
  };
  return (
    <g opacity={fade}>
      <path d={crescent(R * 1.02, R * 0.16)} fill="rgba(150,210,255,0.45)" />
      <path d={crescent(R, R * 0.12)} fill="rgba(255,255,255,0.9)" />
      <path d={crescent(R * 0.84, R * 0.06)} fill="rgba(255,255,255,0.6)" />
      <path d={crescent(R * 0.7, R * 0.035)} fill="rgba(200,235,255,0.5)" />
    </g>
  );
};

/** Wide pale-gold light bars that rake across the frame while the camera flies to the next place. k = 0..1. */
export const SpeedStreaks: React.FC<{ t: number; dir?: 1 | -1 }> = ({ t, dir = 1 }) => {
  const D = 0.34;
  if (t < 0 || t > D) return null;
  const k = t / D;
  return (
    <g opacity={Math.sin(Math.PI * Math.min(1, k * 1.05)) * 0.95} transform={dir > 0 ? undefined : "translate(1080 0) scale(-1 1)"}>
      <defs>
        <linearGradient id="streak" x1="0" x2="1">
          <stop offset="0" stopColor="#fff3b8" stopOpacity={0} />
          <stop offset="0.55" stopColor="#fff3b8" stopOpacity={0.55} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0.85} />
        </linearGradient>
      </defs>
      {Array.from({ length: 8 }, (_, i) => {
        const y = 60 + i * 250 + ((i * 71) % 90);
        const len = 900 + ((i * 197) % 700);
        const w = 14 + ((i * 53) % 46);
        const x = -len - (i % 3) * 320 + k * (2700 + (i % 2) * 500);
        return <rect key={i} x={x} y={y} width={len} height={w} rx={w / 2} fill="url(#streak)" transform={`rotate(-16 540 960)`} />;
      })}
    </g>
  );
};

/** The fight title: small "GERMANY VS" over the big yellow name of the country being fought. */
export const DuelTitle: React.FC<{ vs: string; name: string; t: number }> = ({ vs, name, t }) => {
  if (t < 0) return null;
  const pop = interpolate(t, [0, 0.07, 0.15], [0.5, 1.16, 1], { extrapolateRight: "clamp" });
  return (
    <>
      <div style={{ position: "absolute", top: 226, left: 0, right: 0, textAlign: "center", fontFamily: BARLOW, fontWeight: 700, fontSize: 58, letterSpacing: 8, color: "#fff", WebkitTextStroke: "10px #0b0b10", paintOrder: "stroke fill" }}>{vs}</div>
      <div style={{ ...capStyle(302, name.length > 9 ? Math.round((186 * 9) / name.length) : 186), color: YELLOW, transform: `${TILT} scale(${pop})` }}>{name}</div>
    </>
  );
};
