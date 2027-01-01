import type React from "react";
import type { CameraMove } from "../three/Camera";

export type ShotCtx = {
  /** Frame inside this shot. */
  frame: number;
  /** Shot length in frames. */
  duration: number;
  /** 0..1 progress through the shot. */
  t: number;
  /** Seconds since the shot started. */
  time: number;
  /** Shot length in seconds. */
  dur: number;
  fps: number;
};

export type Shot = {
  /** 3D content: set + characters. Rendered inside a ThreeCanvas. */
  world: (ctx: ShotCtx) => React.ReactNode;
  camera: CameraMove | ((ctx: ShotCtx) => CameraMove);
  /**
   * Filmed footage (e.g. recorded in Roblox Studio), a path in public/. When set it replaces the
   * 3D world: the clip is scaled to fill 9:16 and starts at clipStart seconds.
   */
  clip?: string;
  clipStart?: number;
  /** 2D overlay drawn above the 3D scene, under captions. */
  overlay?: (ctx: ShotCtx) => React.ReactNode;
  /** Film style: background blur in close-ups, 0 = sharp. */
  dof?: number;
  /** Red horror grade 0..1 */
  red?: number | ((ctx: ShotCtx) => number);
  /** Blue "frozen / night" grade 0..1 */
  blue?: number | ((ctx: ShotCtx) => number);
};

export type StoryLine = {
  text: string;
  shot: Shot;
  /** Minimum seconds on screen when timing is estimated. */
  minSec?: number;
  /** Extra pause after the line (dramatic beat). */
  pause?: number;
};

export type Story = {
  id: string;
  title: string;
  lines: StoryLine[];
  /** The last line flows straight back into the first: no outro hold, no fade on the first cut. */
  loop?: boolean;
  /** Path in public/ of the voiceover, if one is available. */
  voiceover?: string;
  /** Measured line timings in seconds (from the voiceover), one per line. */
  timings?: { start: number; end: number }[];
  /** Exact per-word [start, end] in seconds from the voiceover, one per caption token, in order. */
  wordTimes?: [number, number][];
  /** Frames per second (default 60). Long ~3 min videos use 30 to halve render time. */
  fps?: number;
  /** FILM STYLE (owner's example, Jan 1 2027): warm film light, cloth texture, big white/yellow capitals low on the screen. */
  cinema?: boolean;
  /** Film-style caption groups (1-3 spoken words each, in order). A leading * = yellow. Together they must hold every spoken word. */
  groups?: string[];
  /** Background music of this story instead of the channel music; the file is as long as the video or loops cleanly. */
  music?: { src: string; volume: number };
  /** Social copy. */
  post?: { hook: string; caption: string; tags: string[] };
};
