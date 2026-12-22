import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { TalkProvider, Ball, BigCaptions, COLORS, ClashFlash, DuelTitle, EndQuestion, Knocked, MapLayer, SpeedStreaks, Soundtrack, Swoosh, Takeover, TransformBurst, Watermark, bump, makeProjection } from "./Countryball";
import type { Flag, Hat } from "./Countryball";
import type { View } from "./Countryball";
import timing from "./ww2-timing.json";
import music from "./ww2-music.json";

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

/** The start of the video frame that contains time h: a clash is drawn on the frame of its clang, never late. */
const onFrame = (h: number) => Math.floor(h * WW2_FPS + 1e-6) / WW2_FPS - 1e-4;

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
        <Ball id="pl0" x={at(proj, PL)[0]} y={at(proj, PL)[1]} r={115} flag="poland" speaker="POL" eyes={t > wordIn(0, W_CORRIDOR) ? "shock" : "happy"} look={-0.8} />
        <Ball id="de0" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={205} flag="naziGermany" speaker="GER" eyes="smug" hat="stahlhelm" look={0.7} />
      </>
    ),
  },
  // 1 POL: Britain and France will protect me.
  {
    from: { lon: 19.4, lat: 52.1, zoom: 2.0 },
    to: { lon: 19.4, lat: 52.1, zoom: 2.12 },
    draw: ({ t, proj }) => <Ball id="pl1" x={at(proj, PL)[0]} y={at(proj, PL)[1]} r={235} flag="poland" speaker="POL" eyes={t > 0.9 ? "smug" : "happy"} look={-0.3} />,
  },
  // 2 GER: [laughs] Will they?  (then the GERMANY VS POLAND duel)
  {
    from: { lon: 15.4, lat: 51.8, zoom: 1.14 },
    to: { lon: 15.4, lat: 51.8, zoom: 1.22 },
    draw: ({ t, proj }) => {
      const [dx, dy] = at(proj, DE);
      const [px, py] = at(proj, PL);
      return (
        <>
          <Ball id="pl2b" x={px} y={py} r={115} flag="poland" speaker="POL" eyes={t > wordIn(2, W_THEY) ? "shock" : "flat"} look={-0.8} />
          <Ball id="de2" x={dx} y={dy} r={205} flag="naziGermany" speaker="GER" eyes={t < wordIn(2, W_THEY) ? "happy" : "smug"} hat="stahlhelm" look={0.7} bob={t < 0.8 ? t * 14 : 0} />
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
          <Ball id="uk3" x={ux} y={uy} r={230} flag="uk" speaker="GBR" eyes={c.on ? "angry" : "flat"} hat={c.on ? "brodie" : "none"} hatDrop={c.drop} scale={c.scale} look={0.3} sword={c.bt >= 0 ? -30 : undefined} />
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
        <Ball id="de4" x={at(proj, [8.7, 50.1])[0]} y={at(proj, [8.7, 50.1])[1]} r={110} flag="naziGermany" speaker="GER" eyes="flat" hat="stahlhelm" look={-0.8} />
        <Ball id="fr4" x={at(proj, [2.6, 47.6])[0]} y={at(proj, [2.6, 47.6])[1]} r={215} flag="france" speaker="FRA" eyes="smug" hat="adrian" look={0.6} bob={t > 2.2 && t < 2.9 ? (t - 2.2) * 9 : 0} />
      </>
    ),
  },
  // 5 GER: Then I will go around it.  -> arrow around the Maginot Line (then the NETHERLANDS and BELGIUM duels)
  {
    from: { lon: 4.8, lat: 49.4, zoom: 1.05 },
    to: { lon: 4.8, lat: 49.4, zoom: 1.12 },
    draw: ({ t, proj }) => {
      const a0 = wordIn(5, W_THEN);
      const a1 = wordIn(5, W_AROUND) + 0.3;
      const [fx, fy] = at(proj, [2.6, 47.4]);
      const [dx, dy] = at(proj, [10.0, 50.8]);
      return (
        <>
          <Maginot proj={proj} />
          <Arrow proj={proj} route={[[8.8, 50.9], [6.0, 50.4], [4.6, 49.9], [3.2, 49.2]]} k={(t - a0) / Math.max(0.3, a1 - a0)} color={DE_C} />
          <Ball id="fr5b" x={fx} y={fy} r={150} flag="france" speaker="FRA" eyes={t > a1 ? "shock" : "smug"} hat="adrian" look={0.7} />
          <Ball id="de5" x={dx} y={dy} r={175} flag="naziGermany" speaker="GER" eyes="smug" hat="stahlhelm" look={-0.8} />
        </>
      );
    },
  },
  // 6 FRA: [shocked] Through the forest?
  {
    from: { lon: 2.4, lat: 46.6, zoom: 1.9 },
    to: { lon: 2.4, lat: 46.6, zoom: 2.0 },
    draw: ({ proj }) => <Ball id="fr6" x={at(proj, [2.4, 46.2])[0]} y={at(proj, [2.4, 46.2])[1]} r={225} flag="france" speaker="FRA" eyes="shock" hat="adrian" look={0.5} />,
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
          <Ball id="de7" x={at(proj, [16.2, 51.8])[0]} y={at(proj, [16.2, 51.8])[1]} r={130} flag="naziGermany" speaker="GER" eyes="smug" hat="stahlhelm" look={0.9} />
          <Ball id="ru7" x={at(proj, [35.5, 55.4])[0]} y={at(proj, [35.5, 55.4])[1]} r={165} flag="soviet" speaker="RUS" eyes="flat" hat="ushanka" look={-0.8} />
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
          <Ball id="de8" x={at(proj, [29.2, 53.8])[0] + shiver} y={at(proj, [29.2, 53.8])[1]} r={115} flag="naziGermany" speaker="GER" eyes={cold ? "shock" : "smug"} hat="stahlhelm" look={0.8} />
          <Ball id="ru8" x={at(proj, RU)[0]} y={at(proj, RU)[1]} r={225} flag="soviet" speaker="RUS" eyes="smug" hat="ushanka" look={-0.7} />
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
          <Ball id="uk9" x={at(proj, [-2.2, 52.8])[0]} y={at(proj, [-2.2, 52.8])[1]} r={110} flag="uk" speaker="GBR" eyes="happy" hat="brodie" look={-0.8} />
          <TransformBurst x={sx} y={uy} r={190} t={c.bt} />
          <Ball id="us9" x={sx} y={uy} r={190} flag="usa" speaker="USA" eyes={c.on ? "smug" : "happy"} hat={c.on ? "m1" : "none"} hatDrop={c.drop} scale={c.scale} look={0.6} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 10 GER: [nervous] Oh no.
  {
    from: { lon: 10.2, lat: 51.2, zoom: 1.9 },
    to: { lon: 10.2, lat: 51.2, zoom: 2.05 },
    draw: ({ t, proj }) => (
      <Ball id="de10" x={at(proj, DE)[0] + Math.sin(t * 40) * 3} y={at(proj, DE)[1]} r={235} flag="naziGermany" speaker="GER" eyes="shock" hat="stahlhelm" look={-0.3} />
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
          <Ball id="de11" x={230 + lunge} y={1180} r={190} flag="naziGermany" speaker="GER" eyes="angry" hat="stahlhelm" look={1} sword={ang} />
          <Ball id="us11" x={850 - lunge} y={1180} r={190} flag="usa" speaker="USA" eyes="angry" hat="m1" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashFlash x={540} y={1084} t={since} seed={n + 1} big={n === CLASHES.length - 1} /> : null}
          {CLASHES.map((c, j) => (
            <Swoosh key={j} cx={j % 2 ? 850 - lunge - 161 : 230 + lunge + 161} cy={1256} R={300} a0={j % 2 ? 20 : -20} a1={j % 2 ? -38 : 38} t={t - c} />
          ))}
        </>
      );
    },
  },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const END_START = timing.lines[timing.lines.length - 1].start;
const CLASHES = (() => {
  return (timing.endClashes as number[]).map((c) => onFrame(END_START + c) - END_START);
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


/* ---------- the GERMANY VS ... sword duels (copied from the owner's second reference) ---------- */

type Duel = {
  id: string;
  name: string;
  start: number;
  end: number;
  /** camera on the border: the attacker stands on its own land, the defender on its land */
  view: View;
  /** +1: Germany on the right, the defender on the left */
  side: 1 | -1;
  flag: Flag;
  hat?: Hat;
  ids: string[];
};
/** Where each fight is filmed. Times and clash moments come from ww2-timing.json, which
 * scripts/build_ww2_audio.py writes from the clangs inside the music, so every clash is on a clang. */
const DUEL_LOOK: Record<string, Omit<Duel, "name" | "start" | "end">> = {
  POLAND: { id: "pl", view: { lon: 16.8, lat: 52.2, zoom: 1.55 }, side: -1, flag: "poland", ids: ["616"] },
  NETHERLANDS: { id: "nl", view: { lon: 6.4, lat: 52.0, zoom: 3.0 }, side: 1, flag: "netherlands", ids: ["528"] },
  BELGIUM: { id: "be", view: { lon: 5.6, lat: 50.4, zoom: 3.0 }, side: 1, flag: "belgium", ids: ["056", "442"] },
  FRANCE: { id: "fr", view: { lon: 4.6, lat: 48.2, zoom: 1.45 }, side: 1, flag: "france", hat: "adrian", ids: ["250"] },
};
type DuelJson = { name: string; start: number; end: number; clashes: number[] };
const DUELS: (Duel & { hits: number[] })[] = (timing.duels as DuelJson[]).map((d) => ({
  ...DUEL_LOOK[d.name],
  name: d.name,
  start: d.start,
  end: d.end,
  hits: d.clashes.map((c) => onFrame(d.start + c) - d.start),
}));
/** Clash times (seconds into the duel): every clang in its music; the last one is the winning hit. */
function duelBeats(du: Duel) {
  const hits = (du as Duel & { hits: number[] }).hits;
  return { clashes: hits.slice(0, -1), final: hits[hits.length - 1] };
}
/** Everything Germany has taken by video time t stays German. */
function takenAt(t: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (const du of DUELS) {
    if (t >= du.start + duelBeats(du).final) du.ids.forEach((id) => (out[id] = DE_C));
  }
  return out;
}
const R_DUEL = 215;
const GAP = 268;
const C_ANG = 30; // blade angle at the clash
const W_ANG = -38; // wound back
/** Blade angle (screen degrees, before the side flip) of one fighter at duel time t. */
function bladeAngle(t: number, hits: number[], mine: boolean[], finalIdx: number) {
  let prev = 0.15;
  for (let n = 0; n < hits.length; n++) {
    const c = hits[n];
    if (t < c) {
      const big = n === finalIdx;
      const wind = big ? -75 : W_ANG;
      if (!mine[n]) return C_ANG - 14 + 14 * Math.max(0, 1 - (c - t) / 0.1); // blocks: steady, meets the blade
      const swingStart = c - (big ? 0.11 : 0.085);
      if (t >= swingStart) {
        const u = (t - swingStart) / (c - swingStart);
        return wind + ((big ? 95 : C_ANG) - wind) * u * u;
      }
      const u = Math.min(1, Math.max(0, (t - prev - 0.05) / Math.max(0.05, swingStart - prev - 0.05)));
      return C_ANG + (wind - C_ANG) * (1 - Math.pow(1 - u, 2));
    }
    prev = c;
  }
  return C_ANG;
}
const DuelScene: React.FC<{ du: Duel; t: number; proj: Proj; hideAttacker?: boolean }> = ({ du, t, proj, hideAttacker = false }) => {
  const { clashes, final } = duelBeats(du);
  const hits = [...clashes, final];
  const finalIdx = hits.length - 1;
  // Germany swings first, then they trade; Germany always lands the last, winning hit.
  const gerSwings = hits.map((_, n) => n === finalIdx || n % 2 === 0);
  const s = du.side;
  const lunge = hits.reduce((acc, c) => acc + 30 * Math.exp(-Math.pow((t - c) / 0.07, 2)), 0);
  const press = Math.min(1, t / (du.end - du.start));
  const hop = (mineSwing: boolean[]) => hits.reduce((acc, c, n) => acc + (mineSwing[n] ? 46 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (t - c + 0.2) / 0.32)))) : 0), 0);
  const recoil = hits.reduce((acc, c, n) => acc + (gerSwings[n] && t > c ? 22 * Math.min(1, (t - c) / 0.12) : 0), 0);
  const ax = 540 + s * GAP - s * lunge - s * bump(t, final) * 40 - s * 40 * press;
  const ay = 1150 - hop(gerSwings) + Math.sin(t * 7) * 6;
  const bx = 540 - s * GAP + s * lunge - s * Math.min(60, recoil * 0.5);
  const by = 1120 - hop(gerSwings.map((g) => !g)) + Math.sin(t * 7 + 2) * 6;
  const aAng = t > final ? 95 : bladeAngle(t, hits, gerSwings, finalIdx);
  const bAng = bladeAngle(t, hits, gerSwings.map((g) => !g), finalIdx);
  const len = R_DUEL * 1.7;
  const gripA: [number, number] = [ax - s * R_DUEL * 0.85, ay + R_DUEL * 0.4];
  const gripB: [number, number] = [bx + s * R_DUEL * 0.85, by + R_DUEL * 0.4];
  // where the blades cross at the clash angle
  const dirA = [-s * Math.sin((C_ANG * Math.PI) / 180), -Math.cos((C_ANG * Math.PI) / 180)];
  const dirB = [s * Math.sin((C_ANG * Math.PI) / 180), -Math.cos((C_ANG * Math.PI) / 180)];
  const den = dirA[0] * dirB[1] - dirA[1] * dirB[0];
  const ua = ((gripB[0] - gripA[0]) * dirB[1] - (gripB[1] - gripA[1]) * dirB[0]) / den;
  const cx = gripA[0] + dirA[0] * ua;
  const cy = gripA[1] + dirA[1] * ua;
  const won = t >= final;
  return (
    <>
      <Takeover id={`du-${du.id}`} proj={proj} ids={du.ids} color={DE_C} t={(t - final) * 3} origin={[cx, cy]} />
      <Knocked t={t} start={final + 0.02} x={bx} y={by} r={R_DUEL} dir={(-s) as 1 | -1}>
        <Ball id={`du-${du.id}-d`} x={bx} y={by} r={R_DUEL} flag={du.flag} hat={du.hat ?? "none"} eyes={won ? "shock" : "angry"} look={s} sword={won ? undefined : bAng} swordSide={s} />
      </Knocked>
      {hideAttacker ? null : <Ball id={`du-${du.id}-g`} x={ax} y={ay} r={R_DUEL + 10} flag="naziGermany" hat="stahlhelm" eyes={won ? "smug" : "angry"} look={-s} sword={aAng} swordSide={(-s) as 1 | -1} />}
      {hits.map((c, n) => (
        <Swoosh
          key={`w${n}`}
          cx={gerSwings[n] ? gripA[0] : gripB[0]}
          cy={gerSwings[n] ? gripA[1] : gripB[1]}
          R={len * 0.95}
          a0={(gerSwings[n] ? -s : s) * (n === finalIdx ? -75 : W_ANG)}
          a1={(gerSwings[n] ? -s : s) * (n === finalIdx ? 95 : C_ANG)}
          t={t - c}
        />
      ))}
      {hits.map((c, n) => (
        <ClashFlash key={`f${n}`} x={cx} y={cy} t={t - c} big={n === finalIdx} seed={n + 2} />
      ))}
    </>
  );
};
/** Camera for a duel: whips in from the previous place, then a slow push. */
function duelView(du: Duel, t: number): View {
  const k = Math.min(1, t / (du.end - du.start));
  return { ...du.view, lon: du.view.lon - du.side * 0.25 * k, zoom: du.view.zoom * (1 + 0.06 * k) };
}

/* ---------- one continuous timeline: every change of place is a fast whip pan, never a hard cut ---------- */

type Seg = { start: number; end: number; view: (lt: number) => View; draw: (lt: number, proj: Proj, hideAttacker?: boolean) => React.ReactNode; duel?: Duel };
const SEGS: Seg[] = (() => {
  const out: Seg[] = [];
  timing.lines.forEach((l, i) => {
    const shot = SHOTS[i];
    const d = l.end - l.start;
    out.push({
      start: l.start,
      end: l.end,
      view: (lt) => {
        const k = Math.min(1, Math.max(0, lt / d));
        const e = k * k * (3 - 2 * k);
        return { lon: lerp(shot.from.lon, shot.to.lon, e), lat: lerp(shot.from.lat, shot.to.lat, e), zoom: lerp(shot.from.zoom, shot.to.zoom, e) };
      },
      draw: (lt, proj) => shot.draw({ t: lt, d, proj }),
    });
  });
  DUELS.forEach((du) => out.push({ start: du.start, end: du.end, view: (lt) => duelView(du, lt), draw: (lt, proj, hide) => <DuelScene du={du} t={lt} proj={proj} hideAttacker={hide} />, duel: du }));
  return out.sort((x, y) => x.start - y.start);
})();
const mixView = (a: View, b: View, u: number): View => ({
  lon: lerp(a.lon, b.lon, u),
  lat: lerp(a.lat, b.lat, u),
  zoom: Math.exp(lerp(Math.log(a.zoom), Math.log(b.zoom), u)),
});
/** How far apart two shots are on screen (px, measured in the first shot's camera). */
const shotDistance = (a: View, b: View) => {
  const [x, y] = makeProjection(a)([b.lon, b.lat]) as [number, number];
  return Math.hypot(x - 540, y - 1100);
};
/** Each change of shot: a whip pan. Far apart shots get a longer move that pulls back over the map. */
/** One beat of the soundtrack. The music is beat-continuous from frame 0, so beats fall on k * BEAT. */
const BEAT: number = music.beat;
const hitsOf = (g: Seg) => (g.duel ? (g.duel as Duel & { hits: number[] }).hits : []);
/** Each change of shot is a camera move that starts and lands on beats of the music:
 * one beat long, two beats for far-apart shots (pulls back over the map). It never covers a clash. */
const WHIPS: { A: Seg; B: Seg; b: number; len: number; dist: number; t0: number; t1: number }[] = [];
{
  let prev = 0;
  SEGS.slice(1).forEach((B, k) => {
    const A = SEGS[k];
    const b = B.start;
    const vA = A.view(b - A.start);
    const vB = B.view(0);
    const dist = shotDistance(vA, vB);
    const len = (dist > 900 ? 2 : 1) * BEAT;
    // land on the beat nearest the next speaker's first word (fights and the ending: right after the boundary)
    const first = (timing.words as { start: number }[]).find((w) => w.start >= b - 0.15);
    const target = !B.duel && B.start < lineStart(END) && first ? first.start : b + len / 2;
    let t1 = Math.round(target / BEAT) * BEAT;
    const hB = hitsOf(B);
    if (hB.length) while (t1 > B.start + hB[0] - 0.12) t1 -= BEAT; // land before the first clash
    const hA = hitsOf(A);
    if (hA.length) while (t1 - len < A.start + hA[hA.length - 1] + 0.3) t1 += BEAT; // leave after the winning hit
    while (t1 - len < prev) t1 += BEAT; // moves never overlap
    prev = t1;
    WHIPS.push({ A, B, b, len, dist, t0: t1 - len, t1 });
  });
}
const ease3 = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
/** Draw a shot that was framed for camera `native` inside the current camera `cur` (same Mercator map). */
const Reframe: React.FC<{ native: View; cur: View; opacity: number; children: (proj: Proj) => React.ReactNode }> = ({ native, cur, opacity, children }) => {
  if (opacity <= 0.001) return null;
  const s = cur.zoom / native.zoom;
  const [px, py] = makeProjection(cur)([native.lon, native.lat]) as [number, number];
  return (
    <g transform={`translate(${px} ${py}) scale(${s}) translate(-540 -1100)`} opacity={opacity}>
      {children(makeProjection(native))}
    </g>
  );
};

export const WW2Video: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const w = WHIPS.find((x) => t >= x.t0 && t < x.t1);
  // the shot on screen: changes only when a camera move finishes
  let seg = SEGS[0];
  for (const x of WHIPS) if (t >= x.t1) seg = x.B;
  let view = seg.view(t - seg.start);
  let layers: { s: Seg; native: View; opacity: number }[] = [{ s: seg, native: view, opacity: 1 }];
  let fixedGermany: React.ReactNode = null;
  let titleSeg = seg;
  let streak = -1;
  let dir: 1 | -1 = 1;
  let blur = 0;
  if (w) {
    const t0 = w.t0;
    const u = Math.min(1, Math.max(0, (t - t0) / w.len));
    const e = ease3(u);
    const vA = w.A.view(Math.max(0, t0 - w.A.start));
    const vB = w.B.view(Math.max(0, w.t1 - w.B.start));
    view = mixView(vA, vB, e);
    // long trips pull back over the map in the middle of the move
    const pull = Math.min(0.5, w.dist / 4200) * Math.sin(Math.PI * u);
    view = { ...view, zoom: view.zoom * (1 - pull) };
    const nA = w.A.view(t - w.A.start);
    const nB = w.B.view(Math.max(0, t - w.B.start));
    const fade = Math.min(1, Math.max(0, (u - 0.3) / 0.4));
    layers = [
      { s: w.A, native: nA, opacity: 1 - fade },
      { s: w.B, native: nB, opacity: fade },
    ];
    titleSeg = u < 0.5 ? w.A : w.B;
    if (w.A.duel && w.B.duel && w.A.duel.side === w.B.duel.side) {
      const sd = w.A.duel.side;
      const x = 540 + sd * (GAP - 40 + 40 * e);
      fixedGermany = <Ball id="du-fixed-g" x={x} y={1150} r={R_DUEL + 10} flag="naziGermany" hat="stahlhelm" eyes={u < 0.5 ? "smug" : "angry"} look={-sd} sword={95 + (C_ANG - 95) * e} swordSide={(-sd) as 1 | -1} />;
    }
    streak = u * 0.34;
    dir = (vB.lon >= vA.lon ? -1 : 1) as 1 | -1;
    blur = 6 * Math.sin(Math.PI * u);
  }
  return (
    <AbsoluteFill style={{ background: "#5b6276" }}>
      <AbsoluteFill style={{ filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
        <TalkProvider t={t} words={timing.words}>
          <MapLayer view={view} overrides={{ ...BASE, ...takenAt(t) }}>
            {() => (
              <>
                {layers.map((L, k) => (
                  <Reframe key={k} native={L.native} cur={view} opacity={L.opacity}>
                    {(proj) => L.s.draw(t - L.s.start, proj, fixedGermany !== null)}
                  </Reframe>
                ))}
                {fixedGermany}
              </>
            )}
          </MapLayer>
        </TalkProvider>
      </AbsoluteFill>
      {streak >= 0 ? (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
          <SpeedStreaks t={streak} dir={dir} />
        </svg>
      ) : null}
      <Watermark text="CONQUERED KINGDOM" />
      {titleSeg.duel ? <DuelTitle vs="GERMANY VS" name={titleSeg.duel.name} t={Math.max(0.2, t - titleSeg.start)} /> : <BigCaptions words={timing.words} />}
      <EndQuestion text="WHO WINS?" start={lineStart(END) + 0.6} />
      <Soundtrack voice="vo-countryball/ww2.mp3" music="music-ww2.wav" loopMusic={false} />
    </AbsoluteFill>
  );
};
