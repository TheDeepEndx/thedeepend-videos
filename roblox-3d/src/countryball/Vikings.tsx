import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-50m.json";
import { Ball, BigCaptions, FlashFx, Longship, MapLayer, Soundtrack, TopLabel, makeProjection } from "./Countryball";
import type { View } from "./Countryball";
import timing from "./vikings-timing.json";

export const VIKINGS_FPS = 30;
export const VIKINGS_SECONDS = timing.lines[timing.lines.length - 1].end;

type Proj = ReturnType<typeof makeProjection>;
type ShotFn = (p: { t: number; d: number; proj: Proj }) => React.ReactNode;
type Shot = { from: View; to: View; draw: ShotFn; overrides?: Record<string, string>; overlay?: (t0: number) => React.ReactNode };

const DK: [number, number] = [9.3, 56.1];
const SE: [number, number] = [15.2, 60.2];
const NO: [number, number] = [9.2, 61.3];
const UK: [number, number] = [-1.6, 52.8];

const at = (proj: Proj, ll: [number, number]) => proj(ll) as [number, number];
const popIn = (t: number, start: number) => interpolate(t - start, [0, 0.12, 0.22], [0, 1.18, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const UK_FEATURE = (feature(world as any, (world as any).objects.countries) as any).features.find((f: { id: string }) => String(f.id) === "826");

/** Danish-red overlay on the eastern half of England ("Danelaw"). */
const Danelaw: React.FC<{ proj: Proj; reveal: number }> = ({ proj, reveal }) => {
  const d = geoPath(proj)(UK_FEATURE) ?? "";
  const [x] = at(proj, [-1.9, 53]);
  const [, yTop] = at(proj, [0, 55.2]);
  return (
    <>
      <defs>
        <clipPath id="danelaw">
          <rect x={x} y={yTop} width={1080} height={1920} />
        </clipPath>
        <pattern id="hatch" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="26" height="26" fill="#e0505c" />
          <rect width="10" height="26" fill="#c8102e" />
        </pattern>
      </defs>
      <g clipPath="url(#danelaw)" opacity={reveal}>
        <path d={d} fill="url(#hatch)" stroke="#2b3040" strokeWidth={2.5} />
      </g>
    </>
  );
};

const SHOTS: Shot[] = [
  // 1 Sweden called Denmark the most boring country in Europe.
  {
    from: { lon: 12.4, lat: 57.8, zoom: 0.95 },
    to: { lon: 12.4, lat: 57.8, zoom: 1.05 },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      const [dx, dy] = at(proj, DK);
      return (
        <>
          <Ball id="se1" x={sx} y={sy} r={120} flag="sweden" eyes="smug" look={-1} bob={t * 3} />
          <Ball id="dk1" x={dx} y={dy} r={110} flag="denmark" eyes={t > 1.5 ? "shock" : "flat"} look={0.8} />
        </>
      );
    },
  },
  // 2 Denmark said, I used to be the Vikings.
  {
    from: { lon: 9.6, lat: 56.0, zoom: 1.6 },
    to: { lon: 9.6, lat: 56.0, zoom: 1.85 },
    draw: ({ proj }) => {
      const [dx, dy] = at(proj, DK);
      return <Ball id="dk2" x={dx} y={dy} r={180} flag="denmark" eyes="angry" look={0.6} />;
    },
  },
  // 3 Sweden laughed. Then go back to being Vikings.
  {
    from: { lon: 14.5, lat: 59.4, zoom: 1.35 },
    to: { lon: 14.5, lat: 59.4, zoom: 1.5 },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      return <Ball id="se3" x={sx} y={sy} r={170} flag="sweden" eyes="happy" look={-0.6} bob={t * 14} />;
    },
  },
  // 4 So he did.
  {
    from: { lon: 9.6, lat: 56.0, zoom: 1.9 },
    to: { lon: 9.6, lat: 56.0, zoom: 1.7 },
    overrides: { "208": "#8a1020" },
    draw: ({ t, proj }) => {
      const [dx, dy] = at(proj, DK);
      const p = popIn(t, 0.05);
      return <Ball id="dk4" x={dx} y={dy} r={180} flag="denmark" eyes="angry" hat={p > 0 ? "viking" : "none"} scale={0.9 + 0.1 * p} sword={-30} />;
    },
    overlay: (t0) => (
      <>
        <FlashFx at={t0 + 0.02} />
        <TopLabel text="VIKING MODE" start={t0 + 0.1} color="#ff5a5a" />
      </>
    ),
  },
  // 5 Britain saw the boats and said, Oh no. Not again.
  {
    from: { lon: 4.2, lat: 55.2, zoom: 0.85 },
    to: { lon: 2.6, lat: 54.6, zoom: 0.98 },
    draw: ({ t, d, proj }) => {
      const [ux, uy] = at(proj, UK);
      const k = t / d;
      return (
        <>
          {[0, 1, 2].map((i) => {
            const [bx, by] = at(proj, [7.6 - k * 5.2 - i * 0.6, 55.6 - i * 0.9 - k * 0.6]);
            return <Longship key={i} x={bx} y={by} s={0.9} flip />;
          })}
          <Ball id="uk5" x={ux} y={uy} r={120} flag="uk" eyes={t > 1.3 ? "shock" : "flat"} look={0.9} />
        </>
      );
    },
  },
  // 6 Denmark took half of England by lunch.
  {
    from: { lon: -1.6, lat: 53.4, zoom: 1.45 },
    to: { lon: -1.6, lat: 53.4, zoom: 1.6 },
    draw: ({ t, d, proj }) => {
      const [ex, ey] = at(proj, [0.4, 52.9]);
      const [wx, wy] = at(proj, [-3.6, 52.4]);
      return (
        <>
          <Danelaw proj={proj} reveal={Math.min(1, t / (d * 0.5))} />
          <Ball id="uk6" x={wx} y={wy} r={130} flag="uk" eyes="shock" look={1} />
          <Ball id="dk6" x={ex} y={ey} r={140} flag="denmark" eyes="smug" hat="viking" look={-1} sword={-20 + Math.sin(t * 8) * 18} />
        </>
      );
    },
    overlay: (t0) => <TopLabel text="BY LUNCH 🍽️" start={t0 + 1.4} color="#ffd23f" />,
  },
  // 7 Then Norway showed up. Wait, I was a Viking too.
  {
    from: { lon: 10.2, lat: 59.8, zoom: 1.05 },
    to: { lon: 10.2, lat: 59.8, zoom: 1.15 },
    overrides: { "208": "#8a1020" },
    draw: ({ t, proj }) => {
      const [nx, ny] = at(proj, NO);
      const [dx, dy] = at(proj, DK);
      const p = popIn(t, 0.1);
      const h = popIn(t, 1.3);
      return (
        <>
          <Ball id="dk7" x={dx} y={dy} r={100} flag="denmark" eyes="shock" hat="viking" look={-0.3} />
          <Ball id="no7" x={nx} y={ny + (1 - p) * 300} r={140} flag="norway" eyes={h > 0 ? "angry" : "happy"} hat={h > 0 ? "viking" : "none"} look={0.4} scale={Math.max(0.01, p)} sword={h > 0 ? -25 : undefined} />
        </>
      );
    },
  },
  // 8 Sweden went quiet. So was I.
  {
    from: { lon: 14.5, lat: 59.6, zoom: 1.5 },
    to: { lon: 14.5, lat: 59.6, zoom: 1.75 },
    overrides: { "752": "#1f4fa0" },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      const h = popIn(t, 1.25);
      return <Ball id="se8" x={sx} y={sy} r={180} flag="sweden" eyes={h > 0 ? "angry" : "flat"} hat={h > 0 ? "viking" : "none"} sword={h > 0 ? -30 : undefined} />;
    },
  },
  // 9 Britain said, Fine. If we're going back,
  {
    from: { lon: -2.4, lat: 53.6, zoom: 1.55 },
    to: { lon: -2.4, lat: 53.6, zoom: 1.75 },
    draw: ({ proj }) => {
      const [ux, uy] = at(proj, [-1.8, 53.2]);
      return <Ball id="uk9" x={ux} y={uy} r={190} flag="uk" eyes="angry" look={0.7} />;
    },
  },
  // 10 I'm going back to the British Empire.
  {
    from: { lon: -2.4, lat: 53.6, zoom: 1.75 },
    to: { lon: -2.4, lat: 53.6, zoom: 1.3 },
    overrides: { "826": "#ffcf3a", "372": "#ffcf3a" },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, [-1.8, 53.2]);
      const p = popIn(t, 1.75);
      return <Ball id="uk10" x={ux} y={uy} r={190} flag="uk" eyes="smug" hat={p > 0 ? "crown" : "none"} scale={0.9 + 0.1 * p} sword={p > 0 ? -35 : undefined} />;
    },
    overlay: (t0) => (
      <>
        <FlashFx at={t0 + 1.75} />
        <TopLabel text="EMPIRE MODE" start={t0 + 1.8} color="#ffd23f" />
      </>
    ),
  },
  // 11 Vikings or the British Empire. Who wins?
  {
    from: { lon: 5.5, lat: 57.0, zoom: 0.72 },
    to: { lon: 5.5, lat: 57.0, zoom: 0.8 },
    overrides: { "208": "#8a1020", "752": "#1f4fa0", "578": "#6a3aa0", "826": "#ffcf3a", "372": "#ffcf3a" },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, UK);
      const [dx, dy] = at(proj, DK);
      const [sx, sy] = at(proj, SE);
      const [nx, ny] = at(proj, NO);
      const swing = Math.sin(t * 7) * 15;
      return (
        <>
          <Ball id="no11" x={nx} y={ny} r={95} flag="norway" eyes="angry" hat="viking" look={-1} sword={-30 + swing} />
          <Ball id="se11" x={sx} y={sy} r={95} flag="sweden" eyes="angry" hat="viking" look={-1} sword={-30 - swing} />
          <Ball id="dk11" x={dx} y={dy} r={95} flag="denmark" eyes="angry" hat="viking" look={-1} sword={-30 + swing} />
          <Ball id="uk11" x={ux} y={uy} r={120} flag="uk" eyes="angry" hat="crown" look={1} sword={-30 - swing} />
        </>
      );
    },
    overlay: () => <TopLabel text="WHO WINS?" start={timing.words[timing.words.length - 1].end + 0.6} />,
  },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const VikingsVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const i = Math.max(0, timing.lines.findIndex((l) => t >= l.start && t < l.end));
  const line = timing.lines[i] ?? timing.lines[timing.lines.length - 1];
  const shot = SHOTS[i];
  const d = line.end - line.start;
  const lt = t - line.start;
  const k = Math.min(1, Math.max(0, lt / d));
  const ease = k * k * (3 - 2 * k);
  const view: View = { lon: lerp(shot.from.lon, shot.to.lon, ease), lat: lerp(shot.from.lat, shot.to.lat, ease), zoom: lerp(shot.from.zoom, shot.to.zoom, ease) };
  return (
    <AbsoluteFill style={{ background: "#56627a" }}>
      <MapLayer view={view} overrides={shot.overrides}>
        {(proj) => shot.draw({ t: lt, d, proj })}
      </MapLayer>
      {shot.overlay ? shot.overlay(line.start) : null}
      <BigCaptions words={timing.words} />
      <Soundtrack voice="vo-countryball/vikings.mp3" />
    </AbsoluteFill>
  );
};
