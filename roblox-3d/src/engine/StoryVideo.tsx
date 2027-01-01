import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { CameraRig, camState } from "../three/Camera";
import { SceneFX } from "../three/SceneFX";
import { Cloth } from "../three/Avatar";
import { FilmCaptions } from "./FilmCaptions";
import { getStory } from "../stories";
import { useFonts } from "../three/fonts";
import { shotSpans, words } from "./timing";
import type { Shot, Story } from "./types";

/** Music file in public/ and where its audio actually starts (skips leading silence). */
const MUSIC = { src: "music.mp3", startSec: 0.76, volume: 0.55 };

const ShotView: React.FC<{ shot: Shot; duration: number; fadeIn: boolean; cine?: boolean }> = ({ shot, duration, fadeIn, cine }) => {
  const frame = useCurrentFrame();
  const { width, height, fps: FPS } = useVideoConfig();
  const ctx = {
    frame,
    duration,
    t: Math.min(1, frame / Math.max(1, duration - 1)),
    time: frame / FPS,
    dur: duration / FPS,
    fps: FPS,
  };
  const cam = typeof shot.camera === "function" ? shot.camera(ctx) : shot.camera;
  const red = typeof shot.red === "function" ? shot.red(ctx) : shot.red ?? 0;
  const blue = typeof shot.blue === "function" ? shot.blue(ctx) : shot.blue ?? 0;
  // Hard cuts like the reference: a dark dip on every cut reads as flicker when lines are short.
  const fade = 0;
  void fadeIn;
  return (
    <AbsoluteFill>
      {shot.clip ? (
        <OffthreadVideo
          src={staticFile(shot.clip)}
          muted
          trimBefore={Math.round((shot.clipStart ?? 0) * FPS)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
      <ThreeCanvas width={width} height={height} shadows gl={{ antialias: false, preserveDrawingBuffer: true }} camera={{ fov: cam.fov ?? 50, near: 0.1, far: 500, position: cam.from }}>
          <CameraRig {...cam} frame={frame} duration={duration} />
          <Cloth.Provider value={!!cine}>{shot.world(ctx)}</Cloth.Provider>
          <SceneFX {...camState(cam, frame, duration)} frame={frame} cine={cine} dof={cine ? shot.dof ?? 0 : 0} />
        </ThreeCanvas>
      )}
      {red > 0 ? <AbsoluteFill style={{ background: `rgba(170,0,0,${0.3 * red})`, mixBlendMode: "multiply" }} /> : null}
      {blue > 0 ? <AbsoluteFill style={{ background: `rgba(40,90,200,${0.28 * blue})`, mixBlendMode: "multiply" }} /> : null}
      {shot.overlay ? shot.overlay(ctx) : null}
      {fade > 0 ? <AbsoluteFill style={{ background: "black", opacity: fade }} /> : null}
    </AbsoluteFill>
  );
};

/** One word at a time, white with a thick black outline, like the reference. */
const Captions: React.FC<{ story: Story }> = ({ story }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const list = words(story);
  const total = durationInFrames / fps;
  const idx = list.findIndex((w, i) => t >= w.start && t < (i === list.length - 1 ? total : list[i + 1].start));
  if (idx < 0) return null;
  const w = list[idx];
  const pop = spring({ frame: frame - Math.round(w.start * fps), fps, config: { damping: 13, stiffness: 320 }, durationInFrames: 10 });
  const scale = interpolate(pop, [0, 1], [0.93, 1]);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          top: "53%",
          transform: `translateY(-50%) scale(${scale})`,
          fontFamily: "Inter, 'Arial Black', Arial, sans-serif",
          fontWeight: 900,
          fontSize: 92,
          letterSpacing: -0.5,
          color: "#ffffff",
          WebkitTextStroke: "13px #000",
          paintOrder: "stroke fill",
          textShadow: "7.0px 0.0px 0 #000, 6.5px 2.7px 0 #000, 4.9px 4.9px 0 #000, 2.7px 6.5px 0 #000, 0.0px 7.0px 0 #000, -2.7px 6.5px 0 #000, -4.9px 4.9px 0 #000, -6.5px 2.7px 0 #000, -7.0px 0.0px 0 #000, -6.5px -2.7px 0 #000, -4.9px -4.9px 0 #000, -2.7px -6.5px 0 #000, -0.0px -7.0px 0 #000, 2.7px -6.5px 0 #000, 4.9px -4.9px 0 #000, 6.5px -2.7px 0 #000, 0 9px 0 #000, 0 12px 10px rgba(0,0,0,0.45)",
          whiteSpace: "nowrap",
        }}
      >
        {w.text}
      </div>
    </AbsoluteFill>
  );
};

export const StoryVideo: React.FC<{ storyId: string; captions?: boolean }> = ({ storyId, captions = true }) => {
  const story = getStory(storyId);
  const spans = shotSpans(story);
  const { fps } = useVideoConfig();
  if (!useFonts()) return null;
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {story.lines.map((l, i) => (
        <Sequence key={i} from={spans[i].from} durationInFrames={spans[i].duration} name={l.text.slice(0, 32)}>
          <ShotView shot={l.shot} duration={spans[i].duration} fadeIn={i > 0} cine={story.cinema} />
        </Sequence>
      ))}
      {captions ? story.groups ? <FilmCaptions story={story} /> : <Captions story={story} /> : null}
      {story.music ? <Audio src={staticFile(story.music.src)} volume={story.music.volume} /> : <Audio src={staticFile(MUSIC.src)} loop trimBefore={Math.round(MUSIC.startSec * fps)} volume={story.voiceover ? 0.22 : MUSIC.volume} />}
      {story.voiceover ? <Audio src={staticFile(story.voiceover)} /> : null}
    </AbsoluteFill>
  );
};
