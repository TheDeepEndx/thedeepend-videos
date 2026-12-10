"""Find frames Chrome captured as a tiled/garbled image and replace them with the nearest good frame.
Usage: python3 deglitch.py in.mp4 out.mp4 [--dry]"""
import subprocess, sys, numpy as np

src, dst = sys.argv[1], sys.argv[2]
dry = "--dry" in sys.argv
W, H = 1080, 1920
sw, sh = 54, 96

def frames(w, h, gray):
    fmt = "gray" if gray else "rgb24"
    ch = 1 if gray else 3
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", fmt, "-"], stdout=subprocess.PIPE)
    n = w * h * ch
    while True:
        b = p.stdout.read(n)
        if len(b) < n: break
        yield np.frombuffer(b, np.uint8).reshape(h, w, ch).astype(np.float32) if not gray else np.frombuffer(b, np.uint8).reshape(h, w).astype(np.float32)

small = np.stack(list(frames(sw, sh, True)))
N = len(small)
def d(a, b): return float(np.mean(np.abs(small[a] - small[b])))

bad = set()
for i in range(1, N - 1):
    for span in (1, 2, 3):  # allow runs of up to 3 bad frames
        a, b = i - 1, i + span
        if b >= N: break
        base = d(a, b)
        if base < 6 and all(d(a, k) > base + 10 and d(k, b) > base + 10 for k in range(i, i + span)):
            bad.update(range(i, i + span))
            break
print(f"{N} frames, {len(bad)} glitched: {sorted(bad)[:60]}")
if dry or not bad:
    if not dry and not bad:
        subprocess.run(["cp", src, dst], check=True)
    sys.exit(0)

enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", "60", "-i", "-",
                        "-i", src, "-map", "0:v", "-map", "1:a?", "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
                        "-c:a", "copy", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
last = None
for i, f in enumerate(frames(W, H, False)):
    if i in bad and last is not None:
        f = last
    else:
        last = f
    enc.stdin.write(f.astype(np.uint8).tobytes())
enc.stdin.close(); enc.wait()
print("wrote", dst)
