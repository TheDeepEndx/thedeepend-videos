import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { BigCaptions, EndQuestion, Soundtrack, Watermark } from "./Countryball";
import type { SpeakerTag } from "./Countryball";
import timing from "./cats-timing.json";

/* Persia vs Egypt vs Greece (525-480 BC): the first 3D film. The picture is drawn in Blender (film3d/, see COUNTRYBALL.md
 * "3D FILM LOOK"); this file only lays the captions, the closing question and the sound over it. */

export const CATS_FPS = 30;
export const CATS_FRAMES = 1534;
const end = timing.lines[timing.lines.length - 1].start;

const stripes = (cols: string[]) => cols.map((c, i) => <rect key={i} x={-29} y={-19 + (38 / cols.length) * i} width={58} height={38 / cols.length + 0.5} fill={c} />);
const TAGS: Record<string, SpeakerTag> = {
  EGY: {
    name: "EGYPT",
    art: (
      <>
        {stripes(["#d0202c", "#ffffff", "#17171a"])}
        <path d="M 0 -5.4 l 1.6 2 l 4.6 -1.6 l -1 5.6 l -3 1.6 l 1 3.2 h -6.4 l 1 -3.2 l -3 -1.6 l -1 -5.6 l 4.6 1.6 Z" fill="#d9a019" />
      </>
    ),
  },
  PER: {
    name: "PERSIA",
    art: (
      <>
        <rect x={-29} y={-19} width={58} height={38} fill="#9c1730" />
        <rect x={-29} y={-19} width={58} height={6} fill="#e0a92e" />
        <rect x={-29} y={13} width={58} height={6} fill="#1d3f8f" />
        <path d="M 0 -9 a 3 3 0 0 1 2.6 4.4 l 15 -4.6 l -3.4 8.4 l -10.4 4 l 3 6.6 h -13.6 l 3 -6.6 l -10.4 -4 l -3.4 -8.4 l 15 4.6 a 3 3 0 0 1 2.2 -4.4 Z" fill="#f2bf3c" />
      </>
    ),
  },
  GRE: {
    name: "GREECE",
    art: (
      <>
        {stripes(["#1668c8", "#fff", "#1668c8", "#fff", "#1668c8", "#fff", "#1668c8", "#fff", "#1668c8"])}
        <rect x={-29} y={-19} width={21.2} height={21.2} fill="#1668c8" />
        <path d="M -29 -8.4 h 21.2 M -18.4 -19 v 21.2" stroke="#fff" strokeWidth={4.2} />
      </>
    ),
  },
};

export const CatsVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#7fb0e8" }}>
    <OffthreadVideo src={staticFile("cats-film.mp4")} muted style={{ width: "100%", height: "100%" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,10,28,0.34) 0%, rgba(6,10,28,0.20) 22%, rgba(6,10,28,0) 36%)" }} />
    <Watermark text="CONQUERED KINGDOM" />
    <BigCaptions words={timing.words} tags={TAGS} />
    <EndQuestion text="WHO WINS?" start={end + 0.6} />
    <Soundtrack voice="" mix="mix-cats.wav" />
  </AbsoluteFill>
);
