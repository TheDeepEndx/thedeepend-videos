import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Ball, BigCaptions, COLORS, ClashSparks, ConquerFill, EndQuestion, Longship, MapLayer, Soundtrack, TransformBurst, Watermark, makeProjection } from "./Countryball";
import type { View } from "./Countryball";
import timing from "./vikings-timing.json";
import music from "./vikings-music.json";

export const VIKINGS_FPS = 30;
export const VIKINGS_SECONDS = timing.lines[timing.lines.length - 1].end;

type Proj = ReturnType<typeof makeProjection>;
type ShotFn = (p: { t: number; d: number; proj: Proj }) => React.ReactNode;
type Shot = { from: View; to: View; draw: ShotFn; overrides?: Record<string, string> };

const DK: [number, number] = [9.3, 56.1];
const SE: [number, number] = [15.2, 60.2];
const FI: [number, number] = [26.0, 62.6];
const DE: [number, number] = [10.2, 51.6];
const NO: [number, number] = [9.2, 61.3];

const at = (proj: Proj, ll: [number, number]) => proj(ll) as [number, number];
const word = (i: number) => timing.words[i];
const lineStart = (i: number) => timing.lines[i].start;

/** A country changing into its old empire: the hat falls on (0.28 s), then light lines burst and the ball pops. */
const DROP = 0.28;
function change(t: number, start: number) {
  const u = Math.min(1, Math.max(0, (t - start) / DROP));
  const c1 = 1.70158, c3 = c1 + 1;
  const drop = u <= 0 ? 0 : 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); // ease-out-back: lands with a small bounce
  const bt = t - start - DROP;
  const pop = bt >= 0 && bt < 0.3 ? Math.sin((Math.PI * bt) / 0.3) * 0.07 : 0;
  return { on: t >= start, drop, bt, scale: 1 + pop };
}

/** Time (within the shot) when a given word of the whole video starts. */
const wordIn = (shot: number, w: number) => word(w).start - lineStart(shot);
const findWord = (text: string, from = 0) => timing.words.findIndex((w, i) => i >= from && w.text.replace(/[^A-Za-z]/g, "") === text);

const W_EMPIRE = findWord("Empire");
const W_FINE_DK = findWord("Fine");
const W_ENGLAND = findWord("England");
const W_VIKING_NO = findWord("Viking", findWord("Wait"));

const SHOTS: Shot[] = [
  // 1 SWE: Denmark, you are the most boring country in Europe.
  {
    from: { lon: 14.6, lat: 59.4, zoom: 1.2 },
    to: { lon: 14.6, lat: 59.4, zoom: 1.3 },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      const [dx, dy] = at(proj, DK);
      return (
        <>
          <Ball id="no1" x={at(proj, NO)[0]} y={at(proj, NO)[1]} r={85} flag="norway" eyes="flat" look={0.6} />
          <Ball id="fi1" x={at(proj, FI)[0]} y={at(proj, FI)[1]} r={85} flag="finland" eyes="flat" look={-0.6} />
          <Ball id="dk1" x={dx} y={dy} r={95} flag="denmark" eyes={t > 1.6 ? "shock" : "flat"} look={0.8} />
          <Ball id="se1" x={sx} y={sy} r={230} flag="sweden" eyes="smug" look={-0.8} bob={t * 2.5} />
        </>
      );
    },
  },
  // 2 DEN: Boring? I used to be the Vikings.
  {
    from: { lon: 10.4, lat: 56.0, zoom: 1.75 },
    to: { lon: 10.4, lat: 56.0, zoom: 1.9 },
    draw: ({ proj }) => {
      const [dx, dy] = at(proj, DK);
      return (
        <>
          <Ball id="de2" x={at(proj, DE)[0]} y={at(proj, DE)[1]} r={95} flag="germany" eyes="flat" look={0.4} />
          <Ball id="se2" x={at(proj, SE)[0]} y={at(proj, SE)[1]} r={95} flag="sweden" eyes="smug" look={-0.8} />
          <Ball id="dk2" x={dx} y={dy} r={235} flag="denmark" eyes="angry" look={0.5} />
        </>
      );
    },
  },
  // 3 SWE: Then go back to being Vikings.
  {
    from: { lon: 15.4, lat: 60.0, zoom: 1.45 },
    to: { lon: 15.4, lat: 60.0, zoom: 1.6 },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      return <Ball id="se3" x={sx} y={sy} r={240} flag="sweden" eyes="happy" look={-0.6} bob={t * 12} />;
    },
  },
  // 4 DEN: Fine. (puts the helmet on)
  {
    from: { lon: 10.4, lat: 56.0, zoom: 2.0 },
    to: { lon: 10.4, lat: 56.0, zoom: 1.9 },
    draw: ({ t, proj }) => {
      const [dx, dy] = at(proj, DK);
      const c = change(t, Math.max(0.05, wordIn(3, W_FINE_DK) + 0.15));
      return (
        <>
          <TransformBurst x={dx} y={dy} r={240} t={c.bt} />
          <Ball id="dk4" x={dx} y={dy} r={240} flag="denmark" eyes={c.on ? "smug" : "flat"} hat={c.on ? "viking" : "none"} hatDrop={c.drop} scale={c.scale} sword={c.bt >= 0 ? -28 : undefined} />
        </>
      );
    },
  },
  // 5 GBR: Oh no. Not the boats again.
  {
    from: { lon: -0.6, lat: 53.6, zoom: 1.3 },
    to: { lon: -0.9, lat: 53.6, zoom: 1.42 },
    draw: ({ t, d, proj }) => {
      const [ux, uy] = at(proj, [-1.9, 52.9]);
      const k = t / d;
      return (
        <>
          {[0, 1, 2].map((i) => {
            const [bx, by] = at(proj, [5.2 - k * 2.4 - i * 0.55, 55.2 - i * 0.8 - k * 0.3]);
            return <Longship key={i} x={bx} y={by} s={1.1} flip />;
          })}
          <Ball id="uk5" x={ux} y={uy} r={230} flag="uk" eyes={t > 0.25 ? "shock" : "flat"} look={0.9} />
        </>
      );
    },
  },
  // 6 DEN: Hello again, England. (the WHOLE UK turns Danish red at once)
  {
    from: { lon: -1.6, lat: 54.6, zoom: 1.12 },
    to: { lon: -1.6, lat: 54.6, zoom: 1.2 },
    draw: ({ t, proj }) => {
      const [ex, ey] = at(proj, [1.6, 55.4]);
      const [wx, wy] = at(proj, [-3.6, 53.0]);
      const c0 = wordIn(5, W_ENGLAND);
      return (
        <>
          <ConquerFill proj={proj} ids={["826"]} color={COLORS["208"]} k={(t - c0) / 0.3} />
          <Ball id="uk6" x={wx} y={wy} r={120} flag="uk" eyes="shock" look={1} />
          <Ball id="dk6" x={ex} y={ey} r={210} flag="denmark" eyes="smug" hat="viking" look={-1} sword={-20 + Math.sin(t * 6) * 10} />
        </>
      );
    },
  },
  // 7 NOR: Wait. I was a Viking too.
  {
    from: { lon: 10.0, lat: 60.6, zoom: 1.25 },
    to: { lon: 10.0, lat: 60.6, zoom: 1.35 },
    draw: ({ t, proj }) => {
      const [nx, ny] = at(proj, NO);
      const c = change(t, wordIn(6, W_VIKING_NO));
      return (
        <>
          <Ball id="se7" x={at(proj, SE)[0]} y={at(proj, SE)[1]} r={90} flag="sweden" eyes="shock" look={-0.8} />
          <TransformBurst x={nx} y={ny} r={235} t={c.bt} />
          <Ball id="no7" x={nx} y={ny} r={235} flag="norway" eyes={c.on ? "smug" : "shock"} hat={c.on ? "viking" : "none"} hatDrop={c.drop} scale={c.scale} look={0.3} sword={c.bt >= 0 ? -25 : undefined} />
        </>
      );
    },
  },
  // 8 SWE: So was I.
  {
    from: { lon: 15.4, lat: 60.0, zoom: 1.6 },
    to: { lon: 15.4, lat: 60.0, zoom: 1.75 },
    draw: ({ t, proj }) => {
      const [sx, sy] = at(proj, SE);
      const c = change(t, 0.45);
      return (
        <>
          <Ball id="no8" x={at(proj, NO)[0]} y={at(proj, NO)[1]} r={90} flag="norway" eyes="smug" hat="viking" look={0.8} />
          <TransformBurst x={sx} y={sy} r={240} t={c.bt} />
          <Ball id="se8" x={sx} y={sy} r={240} flag="sweden" eyes={c.on ? "smug" : "flat"} hat={c.on ? "viking" : "none"} hatDrop={c.drop} scale={c.scale} sword={c.bt >= 0 ? -30 : undefined} />
        </>
      );
    },
  },
  // 9 GBR: Fine. If we are going back...
  {
    from: { lon: -2.0, lat: 53.3, zoom: 1.75 },
    to: { lon: -2.0, lat: 53.3, zoom: 1.9 },
    draw: ({ proj }) => {
      const [ux, uy] = at(proj, [-2.0, 53.2]);
      return <Ball id="uk9" x={ux} y={uy} r={240} flag="uk" eyes="angry" look={0.6} />;
    },
  },
  // 10 GBR: Then I am going back to the British Empire.
  {
    from: { lon: -2.0, lat: 53.3, zoom: 1.9 },
    to: { lon: -3.0, lat: 53.6, zoom: 1.4 },
    draw: ({ t, proj }) => {
      const [ux, uy] = at(proj, [-2.0, 53.2]);
      const c = change(t, wordIn(9, W_EMPIRE) - 0.1);
      return (
        <>
          <ConquerFill proj={proj} ids={["826", "372"]} color={COLORS["826"]} k={c.bt / 0.3} />
          <TransformBurst x={ux} y={uy} r={240} t={c.bt} />
          <Ball id="uk10" x={ux} y={uy} r={240} flag="uk" eyes={c.on ? "smug" : "angry"} hat={c.on ? "crown" : "none"} hatDrop={c.drop} scale={c.scale} sword={c.bt >= 0 ? -32 : undefined} />
        </>
      );
    },
  },
  // 11 WHO WINS? (the two empires trade blows: four clashes)
  {
    from: { lon: 3.4, lat: 54.6, zoom: 0.95 },
    to: { lon: 3.4, lat: 54.6, zoom: 1.02 },
    draw: ({ t }) => {
      const { pull, since, n } = clashState(t);
      const ang = 38 - 58 * pull;
      const lunge = (1 - pull) * 14;
      return (
        <>
          <Ball id="dk11" x={230 + lunge} y={1180} r={190} flag="denmark" eyes="angry" hat="viking" look={1} sword={ang} />
          <Ball id="uk11" x={850 - lunge} y={1180} r={190} flag="uk" eyes="angry" hat="crown" look={-1} sword={ang} swordSide={-1} />
          {n >= 0 ? <ClashSparks x={540} y={1084} t={since} seed={n + 1} /> : null}
        </>
      );
    },
  },
];

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Clash beats in the last shot (seconds into the shot). */
/** Clash times in the last shot = the clangs of the fight music (scripts/build_cb_music.py), drawn on the
 * frame that contains each clang. */
const CLASHES: number[] = music.endClashes.map((c: number) => Math.floor((timing.lines[timing.lines.length - 1].start + c) * 30 + 1e-6) / 30 - 1e-4 - timing.lines[timing.lines.length - 1].start);
function clashState(t: number) {
  let n = -1;
  CLASHES.forEach((c, i) => {
    if (t >= c) n = i;
  });
  const since = n >= 0 ? t - CLASHES[n] : -1;
  let pull: number;
  if (n < 0) pull = 1 - Math.pow(Math.max(0, t / CLASHES[0]), 3); // wind up, then strike
  else if (n === CLASHES.length - 1) pull = 0; // hold the final cross
  else {
    const hold = 0.12; // blades stay locked for a moment after each hit
    const u = Math.max(0, since - hold) / (CLASHES[n + 1] - CLASHES[n] - hold);
    pull = Math.sin(Math.PI * Math.min(1, u));
  }
  return { pull, since, n };
}
const END = timing.lines.length - 1;


export const VikingsVideo: React.FC = () => {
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
  // Once Denmark has taken the UK, all of it stays Danish red until Britain becomes the Empire (shot 10).
  const danish = i >= 6 && i <= 9;
  const empire = i === 10;
  const [shx, shy] = [0, 0];
  return (
    <AbsoluteFill style={{ background: "#5b6276" }}>
      <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px)` }}>
      <MapLayer view={view} overrides={{ ...(shot.overrides ?? {}), ...(danish ? { "826": COLORS["208"] } : {}), ...(empire ? { "372": COLORS["826"] } : {}) }}>
        {(proj) => <>{shot.draw({ t: lt, d, proj })}</>}
      </MapLayer>
      </AbsoluteFill>
      <Watermark text="CONQUERED KINGDOM" />
      <BigCaptions words={timing.words} />
      <EndQuestion text="WHO WINS?" start={lineStart(END) + 0.2} />
      <Soundtrack voice="vo-countryball/vikings.mp3" music="music-vikings.wav" loopMusic={false} />
    </AbsoluteFill>
  );
};
