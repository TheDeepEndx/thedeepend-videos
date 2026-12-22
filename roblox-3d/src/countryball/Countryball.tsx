import React, { useMemo } from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-50m.json";

/* ---------- map ---------- */

type Feat = { id: string; properties: { name: string }; geometry: unknown };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COUNTRIES: Feat[] = (feature(world as any, (world as any).objects.countries) as any).features.filter((f: Feat) => {
  return !["010", "304"].includes(String(f.id)); // drop Antarctica and Greenland's huge outline
});

export const SEA = "#56627a";
export const COLORS: Record<string, string> = {
  "208": "#e0505c", // Denmark
  "752": "#3f7fe0", // Sweden
  "578": "#9b5ad1", // Norway
  "826": "#d9a13a", // UK
  "372": "#4aa65a", // Ireland
  "246": "#e8e8f0", // Finland
  "276": "#f0a33a", // Germany
  "250": "#2f56c8", // France
  "528": "#ff8a3a", // Netherlands
  "056": "#f0d040", // Belgium
  "616": "#e8e8e8", // Poland
  "352": "#5a8fd6", // Iceland
  "643": "#3f9a6a", // Russia
  "233": "#4a8fd6",
  "428": "#a83a4a",
  "440": "#c9b03a",
  "724": "#e0b040",
  "380": "#3faa5a",
  "756": "#d63a3a",
  "040": "#e86a6a",
  "203": "#5a7ad6",
  "620": "#4a9a4a",
  "112": "#c84a4a",
  "804": "#4a90e0",
  "442": "#6ab0e0",
  "234": "#9b5ad1",
};
const LAND = "#8a8f7a";

export type View = { lon: number; lat: number; zoom: number };
const BASE_SCALE = 4000;

export const makeProjection = (v: View) => geoMercator().scale(BASE_SCALE * v.zoom).center([v.lon, v.lat]).translate([540, 1100]);

export const MapLayer: React.FC<{ view: View; overrides?: Record<string, string>; children?: (proj: ReturnType<typeof makeProjection>) => React.ReactNode }> = ({
  view,
  overrides = {},
  children,
}) => {
  const proj = makeProjection(view);
  const path = geoPath(proj);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <rect width={1080} height={1920} fill={SEA} />
      {COUNTRIES.map((f) => {
        const d = path(f as never);
        if (!d) return null;
        const id = String(f.id);
        return <path key={id} d={d} fill={overrides[id] ?? COLORS[id] ?? LAND} stroke="#2b3040" strokeWidth={2.5} strokeLinejoin="round" />;
      })}
      {children ? children(proj) : null}
    </svg>
  );
};

/* ---------- balls ---------- */

export type Flag = "denmark" | "sweden" | "norway" | "uk";
export type Eyes = "happy" | "flat" | "angry" | "shock" | "smug";
export type Hat = "none" | "viking" | "crown";

const FlagFill: React.FC<{ flag: Flag; r: number }> = ({ flag, r }) => {
  const s = r * 2;
  const x0 = -r;
  const y0 = -r;
  const crossX = x0 + s * 0.36;
  const bar = s * 0.16;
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

const EyeShapes: React.FC<{ eyes: Eyes; r: number; look: number }> = ({ eyes, r, look }) => {
  const ex = r * 0.3;
  const ey = -r * 0.08;
  const w = r * 0.2;
  const h = r * 0.26;
  const dx = look * r * 0.12;
  const one = (side: number) => {
    const cx = side * ex + dx;
    const stroke = { stroke: "#111", strokeWidth: r * 0.035 };
    if (eyes === "happy")
      return <path key={side} d={`M ${cx - w} ${ey + h * 0.2} A ${w} ${h} 0 0 1 ${cx + w} ${ey + h * 0.2} Z`} fill="#fff" {...stroke} />;
    if (eyes === "flat") return <rect key={side} x={cx - w} y={ey - h * 0.15} width={w * 2} height={h * 0.45} rx={h * 0.1} fill="#fff" {...stroke} />;
    if (eyes === "angry") {
      const inner = side < 0 ? cx + w : cx - w;
      const outer = side < 0 ? cx - w : cx + w;
      return <path key={side} d={`M ${outer} ${ey - h * 0.45} L ${inner} ${ey + h * 0.05} L ${inner} ${ey + h * 0.55} L ${outer} ${ey + h * 0.55} Z`} fill="#fff" {...stroke} />;
    }
    if (eyes === "smug") {
      return <path key={side} d={`M ${cx - w} ${ey} L ${cx + w} ${ey} A ${w} ${h * 0.8} 0 0 1 ${cx - w} ${ey} Z`} fill="#fff" {...stroke} />;
    }
    return <ellipse key={side} cx={cx} cy={ey} rx={w * 1.05} ry={h * 1.1} fill="#fff" {...stroke} />;
  };
  return (
    <>
      {one(-1)}
      {one(1)}
    </>
  );
};

const HatShape: React.FC<{ hat: Hat; r: number }> = ({ hat, r }) => {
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

export const Sword: React.FC<{ x: number; y: number; angle: number; len: number }> = ({ x, y, angle, len }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <rect x={-len * 0.035} y={-len} width={len * 0.07} height={len * 0.85} fill="#dfe6ee" stroke="#333" strokeWidth={3} />
    <rect x={-len * 0.16} y={-len * 0.17} width={len * 0.32} height={len * 0.06} fill="#c9a227" stroke="#333" strokeWidth={3} />
    <rect x={-len * 0.03} y={-len * 0.12} width={len * 0.06} height={len * 0.14} fill="#6d4a2a" />
    <circle cx={0} cy={len * 0.03} r={len * 0.04} fill="#c9a227" />
  </g>
);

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
  id: string;
}> = ({ x, y, r, flag, eyes = "happy", hat = "none", look = 0, bob = 0, scale = 1, sword, id }) => {
  const clip = `ball-${id}`;
  return (
    <g transform={`translate(${x} ${y - Math.abs(Math.sin(bob)) * r * 0.12}) scale(${scale})`}>
      <ellipse cx={0} cy={r * 1.02} rx={r * 0.8} ry={r * 0.16} fill="rgba(0,0,0,0.28)" />
      <defs>
        <clipPath id={clip}>
          <circle r={r} />
        </clipPath>
        <radialGradient id={`${clip}-g`} cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="60%" stopColor="rgba(255,255,255,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.3)" />
        </radialGradient>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <FlagFill flag={flag} r={r} />
      </g>
      <circle r={r} fill={`url(#${clip}-g)`} stroke="#111" strokeWidth={r * 0.05} />
      <EyeShapes eyes={eyes} r={r} look={look} />
      <HatShape hat={hat} r={r} />
      {sword !== undefined ? <Sword x={r * 0.85} y={r * 0.4} angle={sword} len={r * 1.6} /> : null}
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

/** Big countryball-style captions: 1-3 words at a time, white with a thick black outline. */
export const BigCaptions: React.FC<{ words: Word[]; top?: number }> = ({ words, top = 470 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const groups = useMemo(() => {
    const out: { text: string; start: number; end: number; color?: string }[] = [];
    let cur: Word[] = [];
    words.forEach((w, i) => {
      cur.push(w);
      const endSentence = /[.?!,]$/.test(w.text);
      const speakerChange = i < words.length - 1 && words[i + 1].color !== w.color;
      if (cur.length === 3 || endSentence || speakerChange || i === words.length - 1) {
        out.push({ text: cur.map((c) => c.text).join(" "), start: cur[0].start, end: cur[cur.length - 1].end, color: cur[0].color });
        cur = [];
      }
    });
    return out.map((g, i) => ({ ...g, end: i < out.length - 1 ? out[i + 1].start : g.end + 0.6 }));
  }, [words]);
  const g = groups.find((x) => t >= x.start && t < x.end);
  if (!g) return null;
  const pop = interpolate(t - g.start, [0, 0.08, 0.16], [0.7, 1.12, 1], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 40,
        right: 40,
        textAlign: "center",
        fontFamily: "Inter, 'Arial Black', Arial, sans-serif",
        fontWeight: 900,
        fontSize: 104,
        lineHeight: 1.05,
        color: g.color ?? "#fff",
        textTransform: "uppercase",
        WebkitTextStroke: "14px #111",
        paintOrder: "stroke fill",
        textShadow: "0 8px 0 rgba(0,0,0,0.35)",
        transform: `scale(${pop})`,
      }}
    >
      {g.text.replace(/\.\.\.$/, "").replace(/[,]$/, "")}
    </div>
  );
};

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

export const Soundtrack: React.FC<{ voice: string }> = ({ voice }) => {
  return (
    <>
      <Audio src={staticFile("music-countryball.mp3")} loop volume={0.6} />
      <Audio src={staticFile(voice)} />
    </>
  );
};
