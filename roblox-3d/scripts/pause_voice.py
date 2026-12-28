"""Add short silent beats after chosen lines of an ElevenLabs take (picture jokes need a moment to land).
Usage: python3 scripts/pause_voice.py raw.mp3 words.json gaps.json out.mp3 out-words.json
gaps.json: {"<index of the last word before the pause>": seconds, ...}. Word times are shifted to match."""
import json, subprocess, sys
import numpy as np
raw, wj, gj, out, ow = sys.argv[1:6]
SR = 44100
a = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", raw, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
W = [list(w) for w in json.load(open(wj))]; G = {int(k): v for k, v in json.load(open(gj)).items()}
parts, new, pos, shift = [], [], 0, 0.0
for i, (t, s, e) in enumerate(W):
    new.append([t, round(s + shift, 3), round(e + shift, 3)])
    if i in G:
        # cut at the quietest 6 ms between this word and the next one
        lo = int((e - 0.03) * SR); hi = int((W[i + 1][1] + 0.01) * SR) if i + 1 < len(W) else len(a); k = int(0.006 * SR)
        c = lo + min(range(0, max(1, hi - lo - k), 40), key=lambda q: float(np.sum(a[lo + q:lo + q + k] ** 2))) + k // 2
        seg = a[pos:c].copy(); f = int(0.008 * SR); seg[-f:] *= np.linspace(1, 0, f); 
        if pos: seg[:f] *= np.linspace(0, 1, f)
        parts += [seg, np.zeros(int(G[i] * SR), np.float32)]; pos = c; shift += G[i]
tail = a[pos:].copy(); f = int(0.008 * SR); tail[:f] *= np.linspace(0, 1, f); parts.append(tail)
x = np.concatenate(parts)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "192k", out], input=x.tobytes(), check=True)
json.dump(new, open(ow, "w")); print(f"{len(a)/SR:.2f}s -> {len(x)/SR:.2f}s, last word ends {new[-1][2]:.2f}s")
