import type { Caption } from "@remotion/captions";

export type Scene = {
  /** Image in public/, e.g. "hippo/01.png". Leave empty for a plain background. */
  image: string;
  /** When this scene starts, in seconds from the start of the Short. */
  startSeconds: number;
};

export type ShortProps = {
  /** Voiceover in public/, e.g. "hippo/voice.mp3". Leave empty for silence. */
  voiceover: string;
  /** Word-level captions (Remotion Caption format). */
  captions: Caption[];
  scenes: Scene[];
  /** Extra seconds kept after the last spoken word. */
  tailSeconds: number;
};
