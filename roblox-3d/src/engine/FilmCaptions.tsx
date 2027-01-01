import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { words } from "./timing";
import type { Story } from "./types";

/** Captions of the film style: 1-3 words in heavy white capitals, the key words yellow, thick black outline, low on the screen, with a tiny pop. */
const FONT = `"Inter Heavy", Inter, "Arial Black", sans-serif`;
let ctx: CanvasRenderingContext2D | null = null;
const widthAt100 = (t: string) => { ctx ??= document.createElement("canvas").getContext("2d")!; ctx.font = `900 100px ${FONT}`; return ctx.measureText(t).width; };
const RING = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; });

export const FilmCaptions: React.FC<{ story: Story }> = ({ story }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const list = words(story); let n = 0;
  const g = story.groups!.map((s) => { const hot = s.startsWith("*"), text = s.replace(/^\*/, ""), k = text.split(/\s+/).length, start = list[n]?.start ?? 0; const said = list.slice(n, n + k).map((w) => w.text).join(" ").toLowerCase().replace(/[^a-z' ]/g, ""); if (said !== text.toLowerCase().replace(/[^a-z' ]/g, "")) throw new Error(`Caption "${text}" does not match the spoken "${said}"`); n += k; return { text: text.toUpperCase(), hot, start }; });
  if (n !== list.length) throw new Error(`${story.id}: captions hold ${n} words, the voice says ${list.length}`);
  let i = -1; for (let q = 0; q < g.length; q++) if (t + 0.5 / fps >= g[q].start) i = q; if (i < 0) return null;
  const c = g[i], size = Math.min(138, (940 / widthAt100(c.text)) * 100), age = frame - Math.round(c.start * fps);
  const scale = interpolate(age, [0, 2, 4], [0.84, 1.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }); const o = Math.max(9, size * 0.095);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: "71%", transform: `translateY(-50%) scale(${scale})`, fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: "-0.01em", color: c.hot ? "#f7b91c" : "#ffffff", whiteSpace: "nowrap", textShadow: [...RING.map(([x, y]) => `${(x * o).toFixed(1)}px ${(y * o).toFixed(1)}px 0 #000`), ...RING.map(([x, y]) => `${(x * o * 0.55).toFixed(1)}px ${(y * o * 0.55).toFixed(1)}px 0 #000`), `0 ${(o * 1.7).toFixed(1)}px ${(o * 1.1).toFixed(1)}px rgba(0,0,0,0.55)`].join(", ") }}>{c.text}</div>
    </AbsoluteFill>
  );
};
