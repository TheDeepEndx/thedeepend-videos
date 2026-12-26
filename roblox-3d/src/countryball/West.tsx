import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { BigCaptions, EndQuestion, Soundtrack, Watermark } from "./Countryball";
import type { SpeakerTag } from "./Countryball";
import timing from "./west-timing.json";

/* America vs Mexico (1846-48): the second 3D film. The picture is drawn in Blender (film3d/west/, see COUNTRYBALL.md
 * "3D FILM LOOK"); this file only lays the captions, the closing question and the sound over it. */

export const WEST_FPS = 30;
export const WEST_FRAMES = 1562;
const end = timing.lines[timing.lines.length - 1].start;

const stripes = (cols: string[]) => cols.map((c, i) => <rect key={i} x={-29} y={-19 + (38 / cols.length) * i} width={58} height={38 / cols.length + 0.5} fill={c} />);
const star = (x: number, y: number, r: number, k: number) => (
  <path key={k} d={Array.from({ length: 10 }, (_, i) => { const q = -Math.PI / 2 + (i * Math.PI) / 5; const s = i % 2 ? r * 0.4 : r; return `${i ? "L" : "M"} ${(x + s * Math.cos(q)).toFixed(2)} ${(y + s * Math.sin(q)).toFixed(2)}`; }).join(" ") + " Z"} fill="#fff" />
);
const TAGS: Record<string, SpeakerTag> = {
  USA: {
    name: "AMERICA",
    art: (
      <>
        {stripes(["#c4202f", "#fff", "#c4202f", "#fff", "#c4202f", "#fff", "#c4202f", "#fff", "#c4202f"])}
        <rect x={-29} y={-19} width={27} height={21.2} fill="#1d3570" />
        {[0, 1, 2].flatMap((r) => [0, 1, 2, 3].map((c) => star(-25.4 + c * 6.6, -15.2 + r * 6.7, 2.5, r * 4 + c)))}
      </>
    ),
  },
  MEX: {
    name: "MEXICO",
    art: (
      <>
        <rect x={-29} y={-19} width={20} height={38} fill="#0d7a43" />
        <rect x={-9.6} y={-19} width={19.6} height={38} fill="#fff" />
        <rect x={9.6} y={-19} width={19.6} height={38} fill="#c8202f" />
        <path d="M 0 -7 l 2 1.8 l 5.4 -1.4 l -1.4 5.2 l -3.4 2.4 l 1.6 4 h -8.4 l 1.6 -4 l -3.4 -2.4 l -1.4 -5.2 l 5.4 1.4 Z" fill="#7a4a1e" />
        <path d="M -5.6 7.4 a 7 5 0 0 0 11.2 0" fill="none" stroke="#2c8a4b" strokeWidth={2} />
      </>
    ),
  },
  TEX: {
    name: "TEXAS",
    art: (
      <>
        <rect x={-29} y={-19} width={58} height={19.4} fill="#fff" />
        <rect x={-29} y={0} width={58} height={19} fill="#c4202f" />
        <rect x={-29} y={-19} width={20} height={38} fill="#1d3a80" />
        {star(-19, 0, 7.6, 0)}
      </>
    ),
  },
};

export const WestVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#7fb0e8" }}>
    <OffthreadVideo src={staticFile("west-film.mp4")} muted style={{ width: "100%", height: "100%" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(6,10,28,0.34) 0%, rgba(6,10,28,0.20) 22%, rgba(6,10,28,0) 36%)" }} />
    <Watermark text="CONQUERED KINGDOM" />
    <BigCaptions words={timing.words} tags={TAGS} />
    <EndQuestion text="WHO WINS?" start={end + 0.6} />
    <Soundtrack voice="" mix="mix-west.wav" />
  </AbsoluteFill>
);
