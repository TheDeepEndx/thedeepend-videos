"""VOICE PACE (owner, Dec 31 2026: "so slowed paced with lots of pauses" about the old way, "too fast paced" about no gaps at all: aim for the middle).
Takes an ElevenLabs take as it is (no slowing down) and shortens every gap between words that is longer than --max.
Usage: python3 scripts/tight_voice.py raw.mp3 words.json out.mp3 out-words.json [--max 0.14] [--speed 1.0] [--keep "<index>:0.3,<index>:0.25"]
Shortens every gap between words that is longer than --max; the --keep list holds the small breaths after lines (see RECIPE.md VOICE AND PACE)."""
import argparse, json, subprocess
import numpy as np
p = argparse.ArgumentParser(); [p.add_argument(x) for x in ("raw", "words", "out", "outwords")]; p.add_argument("--max", type=float, default=0.14); p.add_argument("--speed", type=float, default=1.0); p.add_argument("--keep", default=""); p.add_argument("--first", type=int, default=0)
o = p.parse_args(); SR = 44100
f = [] if abs(o.speed - 1) < 1e-3 else ["-af", f"atempo={o.speed}"]
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", o.raw, *f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
W = [[t, s / o.speed, e / o.speed] for t, s, e in json.load(open(o.words))]
if o.first: W = W[: o.first]; a = a[: int((W[-1][2] + 0.1) * SR)]
keep = {int(x.split(":")[0]): float(x.split(":")[1]) for x in o.keep.split(",") if x}
parts, new, pos, shift = [], [], 0, 0.0; F = int(0.006 * SR)
def seg(i, j):
    s = a[i:j].copy(); n = min(F, len(s) // 2); s[:n] *= np.linspace(0, 1, n); s[-n:] *= np.linspace(1, 0, n); return s
for i, (t, s, e) in enumerate(W):
    new.append([t, round(s - shift, 3), round(e - shift, 3)])
    if i + 1 == len(W): break
    gap = W[i + 1][1] - e; want = keep.get(i, min(gap, o.max))
    if abs(gap - want) < 0.012: continue
    if want < gap:  # leave the word's own tail and the next word's attack alone, cut the quiet middle
        c1 = e + want * 0.6; c2 = W[i + 1][1] - want * 0.4; parts.append(seg(pos, int(c1 * SR))); pos = int(c2 * SR); shift += c2 - c1
    else:
        lo, hi = int((e - 0.02) * SR), int((W[i + 1][1] + 0.01) * SR); n = int(0.008 * SR); c = min(range(lo, max(lo + 1, hi), n // 2), key=lambda q: float(np.square(a[max(0, q - n):q + n]).mean()))  # cut in the quietest spot between the words
        parts += [seg(pos, c), np.zeros(int((want - gap) * SR), np.float32)]; pos = c; shift -= want - gap
parts.append(seg(pos, len(a))); x = np.concatenate(parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", o.out], input=x.tobytes(), check=True)
json.dump(new, open(o.outwords, "w")); print(f"{o.out}: {len(a)/SR:.2f}s -> {len(x)/SR:.2f}s, {len(W)/new[-1][2]*60:.0f} words a minute")
