import type { Story } from "./types";

export const FPS = 60;
export const fpsOf = (story: Story) => story.fps ?? FPS;
/** Reading pace for one-word captions without narration. */
const WORDS_PER_SEC = 2.75;
const GAP = 0.25;

export type TimedLine = { text: string; start: number; end: number };

export const lineTimes = (story: Story): TimedLine[] => {
  if (story.timings) {
    return story.lines.map((l, i) => ({ text: l.text, ...story.timings![i] }));
  }
  let t = 0.05;
  return story.lines.map((l) => {
    const words = l.text.split(/\s+/).length;
    // Punctuation inside a line costs a little extra time.
    const commas = (l.text.match(/[,.…?!]/g) ?? []).length;
    const dur = Math.max(words / WORDS_PER_SEC + commas * 0.08, l.minSec ?? 0);
    const out = { text: l.text, start: t, end: t + dur };
    t += dur + GAP + (l.pause ?? 0);
    return out;
  });
};

const outro = (story: Story) => (story.loop ? 0.15 : 1.5);

export const totalFrames = (story: Story) => {
  const lines = lineTimes(story);
  return Math.round((lines[lines.length - 1].end + outro(story)) * fpsOf(story));
};

export const shotSpans = (story: Story) => {
  const lines = lineTimes(story);
  const total = totalFrames(story);
  const FPS = fpsOf(story);
  const lead = Math.round(0.08 * FPS);
  return lines.map((l, i) => {
    const from = i === 0 ? 0 : Math.round(l.start * FPS) - lead;
    const to = i === lines.length - 1 ? total : Math.round(lines[i + 1].start * FPS) - lead;
    return { from, duration: to - from };
  });
};

export type Word = { text: string; start: number; end: number };

export const tokensOf = (text: string) => text.replace(/[“”"]/g, "").split(/\s+/).filter(Boolean);
const clean = (tok: string) => tok.replace(/[,;:]+$/, "");

export const words = (story: Story): Word[] => {
  if (story.wordTimes) {
    const toks = story.lines.flatMap((l) => tokensOf(l.text));
    if (toks.length !== story.wordTimes.length) {
      throw new Error(`${story.id}: ${toks.length} caption words but ${story.wordTimes.length} word timings`);
    }
    return toks.map((t, i) => ({ text: clean(t), start: story.wordTimes![i][0], end: story.wordTimes![i][1] }));
  }
  return lineTimes(story).flatMap((l) => {
    const tokens = l.text.replace(/[“”"]/g, "").split(/\s+/).filter(Boolean);
    const weights = tokens.map((w) => w.length + 3 + (/[,.?!…]$/.test(w) ? 3 : 0));
    const sum = weights.reduce((a, b) => a + b, 0);
    let t = l.start;
    return tokens.map((tok, i) => {
      const d = ((l.end - l.start) * weights[i]) / sum;
      const w = { text: tok.replace(/[,;:]+$/, ""), start: t, end: t + d };
      t += d;
      return w;
    });
  });
};
