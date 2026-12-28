"""Raise a finished soundtrack to a good YouTube level without distortion (plain volume, no limiter).

python3 scripts/loudness.py <workDir>/audio.wav     (the audio.wav render_chunked.mjs leaves in its work folder)
Then run the same render_chunked.mjs command again: it keeps every picture and joins them with the louder sound.
Target -15 LUFS, but never above -1.5 dBFS true peak. Running it twice changes nothing."""
import re, subprocess, sys

f = sys.argv[1]


def measure(p):
    t = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    t = t[t.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+) LUFS", t)[1]), float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", t)[1])


i, p = measure(f)
g = min(-15 - i, -1.5 - p)
print(f"before {i} LUFS, peak {p} dBFS, change {g:+.1f} dB")
if abs(g) > 0.2:
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", f, "-af", f"volume={g:.2f}dB", "-c:a", "pcm_s16le", f + ".tmp.wav"], check=True)
    subprocess.run(["mv", f + ".tmp.wav", f], check=True)
    print("after %s LUFS, peak %s dBFS" % measure(f))
