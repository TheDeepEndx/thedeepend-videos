import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Ball, BigCaptions, COLORS, ClashSparks, ConquerFill, EndQuestion, MapLayer, Soundtrack, TransformBurst, Watermark, makeProjection } from "./Countryball";
import type { View } from "./Countryball";
import timing from "./ww1-timing.json";

export const WW1_FPS = 30;
export const WW1_SECONDS = timing.lines[timing.lines.length - 1].end;

type Proj = ReturnType<typeof makeProjection>;
type ShotFn = (p: { t: number; d: number; proj: Proj }) => React.ReactNode;
type Shot = { from: View; to: View; draw: ShotFn };

const AH: [number, number] = [17.2, 47.4]; // Austria-Hungary (between Vienna and Budapest)
const RS: [number, number] = [20.8, 44.0]; // Serbia
const RU: [number, number] = [32.0, 54.0];
const DE: [number, number] = [10.2, 51.2];
const FR: [number, number] = [2.4, 46.8];
const BE: [number, number] = [4.6, 50.6];
const UK: [number, number] = [-1.9, 52.9];

/** 1914 map: Austria-Hungary as one gold empire over today's countries it ruled. */
const AH_IDS = ["040", "348", "203", "703", "705", "191", "070"];
const AH_COLOR = "#c9a227";
const BASE: Record<string, string> = {
  ...Object.fromEntries(AH_IDS.map((id) => [id, AH_COLOR])),
  "688": "#c9474d", // Serbia
  "056": "#f7e36b", // Belgium
};

const at = (proj: Proj, ll: [number, number]) => proj(ll) as [number, number];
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

/** A conquered ball gets knocked off the map: it flies up, spins and falls away (0.5 s). */
const KNOCK = 0.5;
const Knocked: React.FC<{ t: number; start: number; x: number; y: number; dir?: 1 | -1; children: React.ReactNode }> = ({ t, start, x, y, dir = 1, children }) => {
  const u = Math.min(1, Math.max(0, (t - start) / KNOCK));
  if (u >= 1) return null;
  if (u <= 0) return <>{children}</>;
  const dx = dir * 260 * u;
  const dy = -320 * u + 1100 * u * u;
  return (
    <g opacity={1 - u * u} transform={`translate(${dx} ${dy}) translate(${x} ${y}) rotate(${dir * 600 * u}) scale(${1 - 0.35 * u}) translate(${-x} ${-y})`}>
      {children}
    </g>
  );
};
/** The winner bumps forward a little as it takes the land. */
const bump = (t: number, start: number) => {
  const b = t - start;
  return b >= 0 && b < 0.35 ? Math.sin((Math.PI * b) / 0.35) : 0;
};

const W_ALMOST = findWord("Almost");
const W_ENOUGH = findWord("enough");
const W_SCRAP = findWord("scrap");
const W_ME_DE = findWord("me", findWord("Austria"));
const W_TOO = findWord("too");
const W_BELGIUM_DE = findWord("Belgium", findWord("Fine"));
const W_YES = findWord("Yes");

const SHOTS: Shot[] = [
  // 0 AUT: Serbia. You have forty-eight hours.
  {
    from: { lon: 18.6, lat: 46.0, zoom: 1.15 },
    to: { lon: 18.6, lat: 46.0, zoom: 1.25 },
    draw: ({ t, proj }) => (
      <>
        <Ball id="rs0" x={at(proj, RS)[0]} y={at(proj, RS)[1]} r={95} flag="serbia" eyes={t > 0.9 ? "shock" : "flat"} look={-0.7} />
        <Ball id="ah0" x={at(proj, AH)[0]} y={at(proj, AH)[1]} r={225} flag="austriaHungary" eyes="smug" look={0.6} />
      </>
    ),
  },
  // 1 SRB: We accept... almost everything.
  {
    from: { lon: 20.6, lat: 44.3, zoom: 2.0 },
    to: { lon: 20.6, lat: 44.3, zoom: 2.15 },
    draw: ({ t, proj }) => (
      <Ball id="rs1" x={at(proj, RS)[0]} y={at(proj, RS)[1]} r={235} flag="serbia" eyes={t > 1.3 ? "smug" : "flat"} look={-0.3} />
    ),
  },
  // 2 AUT: Almost is not enough.
  {
    from: { lon: 18.9, lat: 45.7, zoom: 1.15 },
    to: { lon: 18.9, lat: 45.7, zoom: 1.22 },
    draw: ({ t, proj }) => {
      const s = wordIn(2, W_ALMOST) + 0.3;
      const tk = wordIn(2, W_ENOUGH) + 0.2;
      const [ax, ay] = at(proj, AH);
      const [sx, sy] = at(proj, RS);
      const b = bump(t, tk);
      return (
        <>
          <ConquerFill proj={proj} ids={["688"]} color={AH_COLOR} k={(t - tk) / 0.2} />
          <Knocked t={t} start={tk} x={sx} y={sy} dir={1}>
            <Ball id="rs2" x={sx} y={sy} r={95} flag="serbia" eyes="shock" look={-0.7} />
          </Knocked>
          <Ball id="ah2" x={ax + b * 40} y={ay + b * 40} r={205} flag="austriaHungary" eyes="angry" look={0.8} sword={t > s ? -30 : undefined} />
        </>
      );
    },
  },
  // 3 RUS: Touch Serbia, and you deal with me.
  {
    from: { lon: 27.0, lat: 49.5, zoom: 0.72 },
    to: { lon: 27.5, lat: 50.0, zoom: 0.78 },
    draw: ({ proj }) => (
      <>
        <Ball id="ah3" x={at(proj, [19.6, 47.2])[0]} y={at(proj, [19.6, 47.2])[1]} r={85} flag="austriaHungary" eyes="shock" look={0.8} />
        <Ball id="ru3" x={at(proj, RU)[0]} y={at(proj, RU)[1]} r={230} flag="russia" eyes="angry" look={-0.8} />
      </>
    ),
  },
  // 4 GER: Touch Austria, and you deal with me. (puts the Pickelhaube on)
  {
    from: { lon: 12.0, lat: 50.4, zoom: 1.05 },
    to: { lon: 11.6, lat: 50.6, zoom: 1.18 },
    draw: ({ t, proj }) => {
      const [gx, gy] = at(proj, DE);
      const c = change(t, wordIn(4, W_ME_DE) - 0.05);
      return (
        <>
          <Ball id="ah4" x={at(proj, AH)[0]} y={at(proj, AH)[1]} r={95} flag="austriaHungary" eyes="smug" look={-0.6} />
          <TransformBurst x={gx} y={gy} r={230} t={c.bt} />
          <Ball id="de4" x={gx} y={gy} r={230} flag="germanEmpire" eyes={c.on ? "smug" : "flat"} hat={c.on ? "pickelhaube" : "none"} hatDrop={c.drop} scale={c.scale} look={0.4} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 5 FRA: [sighs] Then you deal with me too. (puts the Adrian helmet on)
  {
    from: { lon: 3.4, lat: 47.6, zoom: 1.2 },
    to: { lon: 3.4, lat: 47.6, zoom: 1.32 },
    draw: ({ t, proj }) => {
      const [fx, fy] = at(proj, FR);
      const c = change(t, wordIn(5, W_TOO) - 0.05);
      return (
        <>
          <Ball id="de5" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={95} flag="germanEmpire" eyes="shock" hat="pickelhaube" look={-0.7} />
          <TransformBurst x={fx} y={fy} r={230} t={c.bt} />
          <Ball id="fr5" x={fx} y={fy} r={230} flag="france" eyes={c.on ? "smug" : "flat"} hat={c.on ? "adrian" : "none"} hatDrop={c.drop} scale={c.scale} look={0.5} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 6 GER: Fine. I will go through Belgium. (ALL of Belgium turns German at once)
  {
    from: { lon: 6.6, lat: 50.6, zoom: 1.75 },
    to: { lon: 6.2, lat: 50.6, zoom: 1.9 },
    draw: ({ t, proj }) => {
      const c0 = wordIn(6, W_BELGIUM_DE);
      return (
        <>
          <ConquerFill proj={proj} ids={["056"]} color={COLORS["276"]} k={(t - c0) / 0.3} />
          <Knocked t={t} start={c0 + 0.1} x={at(proj, BE)[0]} y={at(proj, BE)[1]} dir={-1}>
            <Ball id="be6" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={80} flag="belgium" eyes={t > c0 ? "shock" : "happy"} look={0.8} />
          </Knocked>
          <Ball id="de6" x={at(proj, [8.6, 50.9])[0] - bump(t, c0) * 50} y={at(proj, [8.6, 50.9])[1]} r={215} flag="germanEmpire" eyes="smug" hat="pickelhaube" look={-0.8} sword={-20 + Math.sin(t * 6) * 8} />
        </>
      );
    },
  },
  // 7 BEL: Excuse me?
  {
    from: { lon: 4.6, lat: 50.6, zoom: 2.6 },
    to: { lon: 4.6, lat: 50.6, zoom: 2.75 },
    draw: ({ proj }) => <Ball id="be7" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={230} flag="belgium" eyes="shock" look={0.4} />,
  },
  // 8 GBR: Nobody touches Belgium. We signed a treaty.
  {
    from: { lon: 0.6, lat: 52.2, zoom: 1.25 },
    to: { lon: 0.2, lat: 52.4, zoom: 1.38 },
    draw: ({ proj }) => (
      <>
        <Ball id="be8" x={at(proj, BE)[0]} y={at(proj, BE)[1]} r={80} flag="belgium" eyes="happy" look={-0.8} />
        <Ball id="uk8" x={at(proj, UK)[0]} y={at(proj, UK)[1]} r={225} flag="uk" eyes="flat" look={0.7} />
      </>
    ),
  },
  // 9 GER: [laughs] You would go to war over a scrap of paper?
  {
    from: { lon: 6.4, lat: 49.2, zoom: 1.0 },
    to: { lon: 6.4, lat: 49.2, zoom: 1.07 },
    draw: ({ t, proj }) => {
      const tk = wordIn(9, W_SCRAP);
      const [dx, dy] = at(proj, [10.6, 51.0]);
      const [fx, fy] = at(proj, FR);
      const b = bump(t, tk);
      return (
        <>
          <ConquerFill proj={proj} ids={["250"]} color={COLORS["276"]} k={(t - tk) / 0.2} />
          <Knocked t={t} start={tk + 0.05} x={fx} y={fy} dir={-1}>
            <Ball id="fr9" x={fx} y={fy} r={120} flag="france" eyes={t > tk ? "shock" : "flat"} hat="adrian" look={0.7} />
          </Knocked>
          <Ball id="de9" x={dx - b * 60} y={dy + b * 50} r={200} flag="germanEmpire" eyes={t < 0.9 ? "happy" : "smug"} hat="pickelhaube" look={-0.6} bob={t < 0.9 ? t * 14 : 0} sword={t > tk ? -25 : undefined} />
        </>
      );
    },
  },
  // 10 GBR: Yes. (puts the Brodie helmet on)
  {
    from: { lon: -1.9, lat: 53.0, zoom: 1.9 },
    to: { lon: -1.9, lat: 53.0, zoom: 2.0 },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, UK);
      const c = change(t, Math.max(0.02, wordIn(10, W_YES) + 0.1));
      return (
        <>
          <TransformBurst x={ux} y={uy} r={235} t={c.bt} />
          <Ball id="uk10" x={ux} y={uy} r={235} flag="uk" eyes={c.on ? "smug" : "flat"} hat={c.on ? "brodie" : "none"} hatDrop={c.drop} scale={c.scale} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 11 WHO WINS? Germany against Britain, four clashes, then the swords stay crossed.
  {
    from: { lon: 4.0, lat: 51.2, zoom: 0.95 },
    to: { lon: 4.0, lat: 51.2, zoom: 1.02 },
    draw: ({ t, proj }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <ConquerFill proj={proj} ids={["056"]} color="#f7e36b" k={(t - CLASHES[0]) / 0.2} />
          <ConquerFill proj={proj} ids={["250"]} color={COLORS["250"]} k={(t - CLASHES[1]) / 0.2} />
          <Ball id="de11" x={230 + lunge} y={1180} r={190} flag="germanEmpire" eyes="angry" hat="pickelhaube" look={1} sword={ang} />
          <Ball id="uk11" x={850 - lunge} y={1180} r={190} flag="uk" eyes="angry" hat="brodie" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

const CLASHES = [0.4, 1.0, 1.6, 2.2];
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

export const WW1Video: React.FC = () => {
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
  const view: View = { lon: lerp(shot.from.lon, shot.to.lon, ease), lat: lerp(shot.from.lat, shot.to.lat, ease), zoom: lerp(shot.from.zoom, shot.to.zoom, ease) };
  // Once Germany has gone through Belgium (shot 6), all of Belgium stays German.
  const occupied = i >= 7;
  // Serbia stays Austro-Hungarian after shot 2; France stays German after shot 9.
  const serbiaTaken = i >= 3;
  const franceTaken = i >= 10;
  return (
    <AbsoluteFill style={{ background: "#5b6276" }}>
      <MapLayer view={view} overrides={{ ...BASE, ...(serbiaTaken ? { "688": AH_COLOR } : {}), ...(occupied ? { "056": COLORS["276"] } : {}), ...(franceTaken ? { "250": COLORS["276"] } : {}) }}>
        {(proj) => <>{shot.draw({ t: lt, d, proj })}</>}
      </MapLayer>
      <Watermark text="CONQUERED KINGDOM" />
      <BigCaptions words={timing.words} />
      <EndQuestion text="WHO WINS?" start={lineStart(END) + 0.6} />
      <Soundtrack voice="vo-countryball/ww1.mp3" />
    </AbsoluteFill>
  );
};
