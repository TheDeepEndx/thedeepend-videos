import type { Story } from "../engine/types";
import { tokensOf } from "../engine/timing";
import { midnightStory } from "./midnight";

/**
 * Test cut: the first four Midnight lines, filmed in Roblox Studio on the owner's Mac.
 * Clips live in public/studio-test/shotN.mp4 (any aspect; cropped to fill 9:16).
 */
const N = 4;
const tokens = midnightStory.lines.slice(0, N).reduce((n, l) => n + tokensOf(l.text).length, 0);

export const studioTestStory: Story = {
  id: "StudioTest",
  title: "Roblox Studio test (Midnight, first 4 lines)",
  voiceover: midnightStory.voiceover,
  timings: midnightStory.timings?.slice(0, N),
  wordTimes: midnightStory.wordTimes?.slice(0, tokens),
  lines: midnightStory.lines.slice(0, N).map((l, i) => ({
    ...l,
    shot: { ...l.shot, clip: `studio-test/shot${i + 1}.mp4`, clipStart: [0.6, 0.8, 0.5, 0.15][i] },
  })),
};
