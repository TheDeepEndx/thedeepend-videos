import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Ball, BigCaptions, COLORS, ClashSparks, EndQuestion, Knocked, MapLayer, Soundtrack, SwordStrikes, Takeover, TransformBurst, Watermark, bump, makeProjection } from "./Countryball";
import music from "./music-countryball-beats.json";
import type { View } from "./Countryball";
import timing from "./ww2-timing.json";

export const WW2_FPS = 30;
export const WW2_SECONDS = timing.lines[timing.lines.length - 1].end;

type Proj = ReturnType<typeof makeProjection>;
type ShotFn = (p: { t: number; d: number; proj: Proj }) => React.ReactNode;
/** focus: camera punch-ins inside a shot. Each key {t, v} eases (0.3 s) from the previous view to v at shot
 * time t; v null = back to the shot's own move. Used to zoom in on every country Germany takes. */
type Focus = { t: number; v: View | null }[];
type Shot = { from: View; to: View; draw: ShotFn; focus?: () => Focus };
type LL = [number, number];

const DE: LL = [11.6, 51.4];
const PL: LL = [19.4, 52.1];
const UK: LL = [-1.9, 52.9];
const RU: LL = [37.0, 55.6];
const US: LL = [-12.5, 47.0]; // out in the Atlantic: America arrives from the west

const DE_C = COLORS["276"];
const PL_C = COLORS["616"];
const FR_C = COLORS["250"];
const SOV_C = COLORS["643"];
const LOWLANDS = ["056", "528", "442"]; // Belgium, Netherlands, Luxembourg

/** 1939 map: Germany already holds Austria and Czechia; the Soviet Union is one color. */
const BASE: Record<string, string> = {
  "040": DE_C,
  "203": DE_C,
  "112": SOV_C,
  "804": SOV_C,
  "498": SOV_C,
};

const at = (proj: Proj, ll: LL) => proj(ll) as [number, number];
const lineStart = (i: number) => timing.lines[i].start;
const wordIn = (shot: number, w: number) => timing.words[w].start - lineStart(shot);
const findWord = (text: string, from = 0) => timing.words.findIndex((w, i) => i >= from && w.text.replace(/[^A-Za-z]/g, "") === text);

/** A country gearing up: the helmet falls on (0.28 s), then light lines burst and the ball pops. */
const DROP = 0.28;
function change(t: number, start: number) {
  const u = Math.min(1, Math.max(0, (t - start) / DROP));
  const c1 = 1.70158, c3 = c1 + 1;
  const drop = u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  const bt = t - start - DROP;
  const pop = bt >= 0 && bt < 0.3 ? Math.sin((Math.PI * bt) / 0.3) * 0.07 : 0;
  return { on: t >= start, drop, bt, scale: 1 + pop };
}

/** An invasion arrow that draws itself along a route of lon/lat points (k: 0..1). */
const Arrow: React.FC<{ proj: Proj; route: LL[]; k: number; color: string }> = ({ proj, route, k, color }) => {
  if (k <= 0) return null;
  const pts = route.map((p) => at(proj, p));
  let total = 0;
  const seg = pts.slice(1).map((p, i) => {
    const l = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]);
    total += l;
    return l;
  });
  let left = total * Math.min(1, k);
  const drawn: [number, number][] = [pts[0]];
  for (let i = 0; i < seg.length && left > 0; i++) {
    const f = Math.min(1, left / seg[i]);
    drawn.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
    left -= seg[i];
  }
  const [ex, ey] = drawn[drawn.length - 1];
  const [px, py] = drawn[Math.max(0, drawn.length - 2)];
  const ang = Math.atan2(ey - py, ex - px);
  const h = 46;
  const head = `M ${ex + Math.cos(ang) * h * 0.6} ${ey + Math.sin(ang) * h * 0.6} L ${ex + Math.cos(ang + 2.4) * h} ${ey + Math.sin(ang + 2.4) * h} L ${ex + Math.cos(ang - 2.4) * h} ${ey + Math.sin(ang - 2.4) * h} Z`;
  const d = `M ${drawn.map((p) => `${p[0]} ${p[1]}`).join(" L ")}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#262a36" strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" />
      <path d={head} fill={color} stroke="#262a36" strokeWidth={5} strokeLinejoin="round" />
    </g>
  );
};

/** The Maginot Line along the French-German border: a row of grey forts. */
const MAGINOT: LL[] = [[7.55, 47.6], [7.8, 48.6], [8.2, 48.95], [7.0, 49.2], [6.3, 49.45], [5.9, 49.5]];
const Maginot: React.FC<{ proj: Proj }> = ({ proj }) => {
  const d = `M ${MAGINOT.map((p) => at(proj, p).join(" ")).join(" L ")}`;
  return (
    <g>
      <path d={d} fill="none" stroke="#262a36" strokeWidth={24} strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#9aa0aa" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" strokeDasharray="18 10" />
    </g>
  );
};

/** Snow over the whole frame from `start` on. */
const Snow: React.FC<{ t: number; start: number }> = ({ t, start }) => {
  const e = t - start;
  if (e <= 0) return null;
  const fade = Math.min(1, e / 0.4);
  return (
    <g opacity={fade}>
      <rect x={0} y={0} width={1080} height={1920} fill="rgba(220,235,255,0.18)" />
      {Array.from({ length: 70 }, (_, i) => {
        const sx = (i * 197) % 1080;
        const sp = 260 + ((i * 53) % 220);
        const y = (((i * 331) % 1920) + e * sp) % 1980 - 30;
        const x = sx + Math.sin(e * 2 + i) * 22;
        return <circle key={i} cx={x} cy={y} r={5 + (i % 4) * 2.5} fill="#fff" opacity={0.9} />;
      })}
    </g>
  );
};

/** Beats of music-countryball.mp3 in video time (the music loops), so the sword lands on the beat. */
const BEATS = [...music.beats, ...music.beats.map((b) => b + music.dur)];
/** The beat nearest to video time `v`, at or after `min` if given. */
const beatAt = (v: number, min = -1) => BEATS.filter((b) => b >= min).reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a));
const beatIndex = (b: number) => BEATS.indexOf(b);

const W_CORRIDOR = findWord("corridor");
const W_THEY = findWord("they");
const W_WAR_GB = findWord("war");
const W_THEN = findWord("Then");
const W_AROUND = findWord("around");
const W_SOVIET = findWord("Soviet");
const W_WINTER = findWord("Winter");
const W_WAR_US = findWord("war", findWord("somebody"));

const SHOTS: Shot[] = [
  // 0 GER: Poland. That corridor belongs to me.
  {
    from: { lon: 15.4, lat: 51.8, zoom: 1.1 },
    to: { lon: 15.4, lat: 51.8, zoom: 1.18 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="pl0" x={at(proj, PL)[0]} y={at(proj, PL)[1]} r={115} flag="poland" eyes={t > wordIn(0, W_CORRIDOR) ? "shock" : "happy"} look={-0.8} />
        <Ball id="de0" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={205} flag="naziGermany" eyes="smug" hat="stahlhelm" look={0.7} />
      </>
    ),
  },
  // 1 POL: Britain and France will protect me.
  {
    from: { lon: 19.4, lat: 52.1, zoom: 2.0 },
    to: { lon: 19.4, lat: 52.1, zoom: 2.12 },
    draw: ({ t, proj }) => <Ball id="pl1" x={at(proj, PL)[0]} y={at(proj, PL)[1]} r={235} flag="poland" eyes={t > 0.9 ? "smug" : "happy"} look={-0.3} />,
  },
  // 2 GER: [laughs] Will they?  -> ALL of Poland floods German, Poland is knocked off
  {
    from: { lon: 15.4, lat: 51.8, zoom: 1.14 },
    to: { lon: 15.4, lat: 51.8, zoom: 1.22 },
    focus: () => {
      const bi = beatIndex(beatAt(lineStart(2) + wordIn(2, W_THEY) + 0.2));
      return [{ t: BEATS[bi - 2] - lineStart(2) - 0.35, v: { lon: 18.6, lat: 52.0, zoom: 1.8 } }];
    },
    draw: ({ t, proj }) => {
      const bk = beatAt(lineStart(2) + wordIn(2, W_THEY) + 0.2);
      const tk = bk - lineStart(2);
      const bi = beatIndex(bk);
      const [dx, dy] = at(proj, DE);
      const [px, py] = at(proj, PL);
      const b = bump(t, tk);
      const hits = [BEATS[bi - 2], BEATS[bi - 1], bk].map((v) => ({ t: v - lineStart(2), x: px - 40, y: py - 30 }));
      return (
        <>
          <Takeover id="pl2" proj={proj} ids={["616"]} color={DE_C} t={t - tk} origin={at(proj, [14.6, 52.3])} />
          <Knocked t={t} start={tk + 0.15} x={px} y={py} r={115} dir={1}>
            <Ball id="pl2b" x={px} y={py} r={115} flag="poland" eyes="shock" look={-0.8} />
          </Knocked>
          <SwordStrikes hits={hits} t={t} dir={1} len={420} />
          <Ball id="de2" x={dx + b * 60} y={dy} r={205} flag="naziGermany" eyes={t < tk ? "happy" : "smug"} hat="stahlhelm" look={0.7} bob={t < 0.8 ? t * 14 : 0} />
        </>
      );
    },
  },
  // 3 GBR: [sighs] Fine. We declare war.  (Brodie helmet on)
  {
    from: { lon: -1.9, lat: 53.0, zoom: 1.8 },
    to: { lon: -1.9, lat: 53.0, zoom: 1.92 },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, UK);
      const c = change(t, wordIn(3, W_WAR_GB) - 0.05);
      return (
        <>
          <TransformBurst x={ux} y={uy} r={230} t={c.bt} />
          <Ball id="uk3" x={ux} y={uy} r={230} flag="uk" eyes={c.on ? "angry" : "flat"} hat={c.on ? "brodie" : "none"} hatDrop={c.drop} scale={c.scale} look={0.3} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 4 FRA: Relax. Nobody gets past my Maginot Line.
  {
    from: { lon: 5.2, lat: 48.6, zoom: 1.35 },
    to: { lon: 5.2, lat: 48.6, zoom: 1.45 },
    draw: ({ t, proj }) => (
      <>
        <Maginot proj={proj} />
        <Ball id="de4" x={at(proj, [8.7, 50.1])[0]} y={at(proj, [8.7, 50.1])[1]} r={110} flag="naziGermany" eyes="flat" hat="stahlhelm" look={-0.8} />
        <Ball id="fr4" x={at(proj, [2.6, 47.6])[0]} y={at(proj, [2.6, 47.6])[1]} r={215} flag="france" eyes="smug" hat="adrian" look={0.6} bob={t > 2.2 && t < 2.9 ? (t - 2.2) * 9 : 0} />
      </>
    ),
  },
  // 5 GER: Then I will go around it.  -> arrow through Belgium, the Low Countries then ALL of France flood German
  {
    from: { lon: 4.8, lat: 49.4, zoom: 1.05 },
    to: { lon: 4.8, lat: 49.4, zoom: 1.12 },
    focus: () => {
      const bi = beatIndex(beatAt(lineStart(5) + wordIn(5, W_AROUND) + 0.25));
      return [
        { t: BEATS[bi - 1] - lineStart(5) - 0.3, v: { lon: 5.0, lat: 50.8, zoom: 2.0 } },
        { t: BEATS[bi + 1] - lineStart(5) - 0.32, v: { lon: 2.8, lat: 47.5, zoom: 1.55 } },
      ];
    },
    draw: ({ t, proj }) => {
      const a0 = wordIn(5, W_THEN);
      const bk = beatAt(lineStart(5) + wordIn(5, W_AROUND) + 0.25);
      const bi = beatIndex(bk);
      const tk = bk - lineStart(5);
      const tf = BEATS[bi + 1] - lineStart(5);
      const [lx, ly] = at(proj, [4.7, 50.6]);
      const [fx, fy] = at(proj, [2.6, 47.4]);
      const [dx, dy] = at(proj, [10.0, 50.8]);
      const b = bump(t, tk) + bump(t, tf);
      return (
        <>
          <Takeover id="lc5" proj={proj} ids={LOWLANDS} color={DE_C} t={t - tk} origin={at(proj, [6.4, 50.8])} />
          <Takeover id="fr5" proj={proj} ids={["250"]} color={DE_C} t={t - tf} origin={at(proj, [3.6, 50.2])} />
          <Maginot proj={proj} />
          <Arrow proj={proj} route={[[8.8, 50.9], [6.0, 50.4], [4.6, 49.9], [3.2, 49.2]]} k={(t - a0) / Math.max(0.3, BEATS[bi - 1] - lineStart(5) - a0)} color={DE_C} />
          <SwordStrikes
            hits={[
              { t: BEATS[bi - 1] - lineStart(5), x: lx, y: ly },
              { t: tk, x: lx, y: ly },
              { t: tf, x: fx + 40, y: fy - 40 },
            ]}
            t={t}
            dir={-1}
            len={400}
          />
          <Knocked t={t} start={tf + 0.05} x={fx} y={fy} r={150} dir={-1}>
            <Ball id="fr5b" x={fx} y={fy} r={150} flag="france" eyes={t > tk ? "shock" : "smug"} hat="adrian" look={0.7} />
          </Knocked>
          <Ball id="de5" x={dx - b * 50} y={dy} r={175} flag="naziGermany" eyes="smug" hat="stahlhelm" look={-0.8} sword={t > tk ? -25 : undefined} />
        </>
      );
    },
  },
  // 6 FRA: [shocked] Through the forest?
  {
    from: { lon: 2.4, lat: 46.6, zoom: 1.9 },
    to: { lon: 2.4, lat: 46.6, zoom: 2.0 },
    draw: ({ proj }) => <Ball id="fr6" x={at(proj, [2.4, 46.2])[0]} y={at(proj, [2.4, 46.2])[1]} r={225} flag="france" eyes="shock" hat="adrian" look={0.5} />,
  },
  // 7 GER: Now, the Soviet Union.  -> arrow east toward Moscow
  {
    from: { lon: 25.0, lat: 53.0, zoom: 0.5 },
    to: { lon: 25.5, lat: 53.2, zoom: 0.54 },
    draw: ({ t, proj }) => {
      const a0 = wordIn(7, W_SOVIET) - 0.2;
      return (
        <>
          <Arrow proj={proj} route={[[15.5, 52.2], [22.5, 52.8], [29.0, 54.0], [34.5, 55.3]]} k={(t - a0) / 0.9} color={DE_C} />
          <Ball id="de7" x={at(proj, [16.2, 51.8])[0]} y={at(proj, [16.2, 51.8])[1]} r={130} flag="naziGermany" eyes="smug" hat="stahlhelm" look={0.9} />
          <Ball id="ru7" x={at(proj, [35.5, 55.4])[0]} y={at(proj, [35.5, 55.4])[1]} r={165} flag="soviet" eyes="flat" hat="ushanka" look={-0.8} />
        </>
      );
    },
  },
  // 8 RUS: Come in. Winter is waiting.  -> snow; Germany freezes and shivers
  {
    from: { lon: 33.0, lat: 54.6, zoom: 1.0 },
    to: { lon: 33.0, lat: 54.6, zoom: 1.08 },
    draw: ({ t, proj }) => {
      const w = wordIn(8, W_WINTER);
      const cold = t > w;
      const shiver = cold ? Math.sin(t * 70) * 6 : 0;
      return (
        <>
          <Arrow proj={proj} route={[[22.5, 52.8], [29.0, 54.0], [31.6, 54.6]]} k={1} color={DE_C} />
          <Ball id="de8" x={at(proj, [29.2, 53.8])[0] + shiver} y={at(proj, [29.2, 53.8])[1]} r={115} flag="naziGermany" eyes={cold ? "shock" : "smug"} hat="stahlhelm" look={0.8} />
          <Ball id="ru8" x={at(proj, RU)[0]} y={at(proj, RU)[1]} r={225} flag="soviet" eyes="smug" hat="ushanka" look={-0.7} />
          <Snow t={t} start={w - 0.1} />
        </>
      );
    },
  },
  // 9 USA: [cheerful] Did somebody say war?  -> America slides in from the Atlantic, helmet on at "war"
  {
    from: { lon: -7.0, lat: 50.0, zoom: 0.74 },
    to: { lon: -7.0, lat: 50.0, zoom: 0.78 },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, US);
      const slide = Math.min(1, t / 0.45);
      const sx = ux - (1 - (1 - Math.pow(1 - slide, 3))) * 700;
      const c = change(t, wordIn(9, W_WAR_US) - 0.05);
      return (
        <>
          <Ball id="uk9" x={at(proj, [-2.2, 52.8])[0]} y={at(proj, [-2.2, 52.8])[1]} r={110} flag="uk" eyes="happy" hat="brodie" look={-0.8} />
          <TransformBurst x={sx} y={uy} r={190} t={c.bt} />
          <Ball id="us9" x={sx} y={uy} r={190} flag="usa" eyes={c.on ? "smug" : "happy"} hat={c.on ? "m1" : "none"} hatDrop={c.drop} scale={c.scale} look={0.6} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 10 GER: [nervous] Oh no.
  {
    from: { lon: 10.2, lat: 51.2, zoom: 1.9 },
    to: { lon: 10.2, lat: 51.2, zoom: 2.05 },
    draw: ({ t, proj }) => (
      <Ball id="de10" x={at(proj, DE)[0] + Math.sin(t * 40) * 3} y={at(proj, DE)[1]} r={235} flag="naziGermany" eyes="shock" hat="stahlhelm" look={-0.3} />
    ),
  },
  // 11 WHO WINS? Germany against America. Every clash floods a country free again.
  {
    from: { lon: 9.0, lat: 50.0, zoom: 0.8 },
    to: { lon: 9.0, lat: 50.0, zoom: 0.85 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <Takeover id="e-fr" proj={proj} ids={["250"]} color={FR_C} t={t - CLASHES[0]} origin={at(proj, [-1.0, 48.5])} />
          <Takeover id="e-lc" proj={proj} ids={["056", "442"]} color="#f7e36b" t={t - CLASHES[1]} origin={at(proj, [3.0, 50.8])} />
          <Takeover id="e-nl" proj={proj} ids={["528"]} color={COLORS["528"] ?? "#f08a3c"} t={t - CLASHES[1]} origin={at(proj, [4.5, 52.6])} />
          <Takeover id="e-pl" proj={proj} ids={["616"]} color={PL_C} t={t - CLASHES[2]} origin={at(proj, [23.5, 52.2])} />
          <Ball id="de11" x={230 + lunge} y={1180} r={190} flag="naziGermany" eyes="angry" hat="stahlhelm" look={1} sword={ang} />
          <Ball id="us11" x={850 - lunge} y={1180} r={190} flag="usa" eyes="angry" hat="m1" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const END_START = timing.lines[timing.lines.length - 1].start;
const CLASHES = (() => {
  const first = BEATS.findIndex((b) => b >= END_START + 0.35);
  return [0, 1, 2, 3].map((k) => BEATS[first + k] - END_START);
})();
function clashState(t: number) {
  let n = -1;
  CLASHES.forEach((c, i) => {
    if (t >= c) n = i;
  });
  const since = n >= 0 ? t - CLASHES[n] : -1;
  let pull: number;
  if (n < 0) pull = 1 - Math.pow(Math.max(0, t / CLASHES[0]), 3);
  else if (n === CLASHES.length - 1) pull = 0;
  else {
    const hold = 0.12;
    const u = Math.max(0, since - hold) / (CLASHES[n + 1] - CLASHES[n] - hold);
    pull = Math.sin(Math.PI * Math.min(1, u));
  }
  return { pull, since, n };
}
const END = timing.lines.length - 1;

const mix = (a: View, b: View, u: number): View => ({ lon: lerp(a.lon, b.lon, u), lat: lerp(a.lat, b.lat, u), zoom: lerp(a.zoom, b.zoom, u) });
const applyFocus = (base: View, t: number, keys: Focus): View => {
  let cur = base;
  for (const k of keys) {
    if (t < k.t) break;
    const u = Math.min(1, (t - k.t) / 0.3);
    cur = mix(cur, k.v ?? base, u * u * (3 - 2 * u));
  }
  return cur;
};

export const WW2Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const found = timing.lines.findIndex((l) => t >= l.start && t < l.end);
  const i = found < 0 ? timing.lines.length - 1 : found;
  const line = timing.lines[i];
  const shot = SHOTS[i];
  const d = line.end - line.start;
  const lt = t - line.start;
  const k = Math.min(1, Math.max(0, lt / d));
  const ease = k * k * (3 - 2 * k);
  const base: View = { lon: lerp(shot.from.lon, shot.to.lon, ease), lat: lerp(shot.from.lat, shot.to.lat, ease), zoom: lerp(shot.from.zoom, shot.to.zoom, ease) };
  const view = applyFocus(base, lt, shot.focus ? shot.focus() : []);
  // What Germany has taken stays German in every later shot.
  const poland: Record<string, string> = i >= 3 ? { "616": DE_C } : {};
  const west: Record<string, string> = i >= 6 ? Object.fromEntries([...LOWLANDS, "250"].map((id) => [id, DE_C])) : {};
  return (
    <AbsoluteFill style={{ background: "#5b6276" }}>
      <MapLayer view={view} overrides={{ ...BASE, ...poland, ...west }}>
        {(proj) => <>{shot.draw({ t: lt, d, proj })}</>}
      </MapLayer>
      <Watermark text="CONQUERED KINGDOM" />
      <BigCaptions words={timing.words} />
      <EndQuestion text="WHO WINS?" start={lineStart(END) + 0.6} />
      <Soundtrack voice="vo-countryball/ww2.mp3" />
    </AbsoluteFill>
  );
};
