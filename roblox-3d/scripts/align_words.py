"""When is each word really said? ElevenLabs' word times can be 0.1-0.3 s off (worst on the last word of a sentence),
which puts captions and hat drops off the voice. This lines the known words up with the sound (pocketsphinx, offline:
`pip install pocketsphinx`).
Usage: python3 scripts/align_words.py take.mp3 "Nobody has ever stopped my horses" "But now I have four thousand ships" ...
       one sentence per argument, in the order they are spoken in the take; prints the words list for spec.json and each word's level.
"""
import json
import re
import subprocess
import sys

import numpy as np
from pocketsphinx import Decoder

path, sentences = sys.argv[1], sys.argv[2:]
raw = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", path, "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], capture_output=True, check=True).stdout
y = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
clean = lambda w: re.sub(r"[^a-z']", "", w.lower())
d = Decoder(samprate=16000, loglevel="FATAL", beam=1e-80, wbeam=1e-60, pbeam=1e-80)
d.set_align_text(" ".join(clean(w) for s in sentences for w in s.split()))
d.start_utt()
d.process_raw(raw, full_utt=True)
d.end_utt()
seg = [(re.sub(r"\(\d+\)$", "", s.word), s.start_frame / 100, (s.end_frame + 1) / 100) for s in d.seg()] if d.hyp() else []
seg = [s for s in seg if not s[0].startswith(("<", "["))]
want = [w for s in sentences for w in s.split()]
if len(seg) != len(want):
    sys.exit(f"could not align: {len(seg)} of {len(want)} words found ({seg})")
out, i = [], 0
for n, s in enumerate(sentences):
    if n:
        out.append({"text": "...", "start": seg[i - 1][2], "end": seg[i][1]})
    for w in s.split():
        a, b = seg[i][1], seg[i][2]
        k = y[int(a * 16000):int(b * 16000)]
        h = [np.sqrt(np.mean(k[j:j + 640] ** 2)) for j in range(0, max(1, len(k) - 640), 320)]
        print(f"{w:12s} {a:6.2f} {b:6.2f}  peak {20 * np.log10(max(h) + 1e-6):6.1f} dB", file=sys.stderr)
        out.append({"text": w, "start": round(a, 3), "end": round(b, 3)})
        i += 1
print(json.dumps(out))
