"""Last step of every video: find scrambled frames, draw them again, compress for upload.

python3 scripts/finish.py <raw.mp4> <out.mp4> <CompositionId> [--second small.mp4]   (add --check to only list suspicious frames)

--second: a small copy of the same video, drawn a second time (SCALE=0.25 node scripts/render_chunked.mjs <Id> small.mp4 <otherDir>).
Drawing faults are random, so they never hit the same frame twice in the same way: every frame where the two copies differ is
drawn again. This is the only check that sees a ball that is missing for one frame in the middle of a fight (Dec 25 2026). Always use it.

Chrome now and then hands back a scrambled picture (the top-left corner repeated as tiles), about one frame in 500.
deglitch.py only sees it when the picture is nearly still, so it missed the ones during camera flights (Dec 24 2026).
Here every suspicious frame (repeated tiles, or far from both neighbours) is rendered again on its own and compared:
if the new picture differs, it replaces the bad one. The result is checked again at the end."""
import json, os, subprocess, sys, tempfile
import numpy as np

W, H = 135, 240


def load(src):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vf", f"scale={W}:{H}:flags=area", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32).mean(3)


def tiled(a):
    """How well the picture matches itself when shifted: normal frames 0.3-0.7 depending on the map,
    scrambled ones much more than the frames next to them."""
    c = a.std() + 1e-6
    down = max(1 - np.abs(a[s:] - a[:-s]).mean() / c for s in range(16, 90))
    side = max(1 - np.abs(a[:, s:] - a[:, :-s]).mean() / c for s in range(16, 90))
    return max(down, side)


def suspects(g):
    n = len(g)
    d1 = [0.0] + [float(np.abs(g[i] - g[i - 1]).mean()) for i in range(1, n)]
    T = np.array([tiled(a) for a in g])
    out = {}
    for i in range(n):
        t = float(T[i])
        # flat maps look a little tiled all the time, so a scrambled frame must stand out from the frames around it
        if t > 0.5 and t > np.median(T[max(0, i - 7):i + 8]) + 0.12:
            out[i] = f"tiles {t:.2f}"
        elif 0 < i < n - 1:
            d2 = float(np.abs(g[i + 1] - g[i - 1]).mean())
            if min(d1[i], d1[i + 1]) > 9 and min(d1[i], d1[i + 1]) > 1.35 * d2:
                out[i] = f"jump {d1[i]:.0f}/{d1[i + 1]:.0f}/{d2:.0f}"
    return out


def blocks(a, b, k=15):
    """Largest difference of any small block of the picture (a missing ball is local, the mean over the frame hides it)."""
    d = np.abs(a - b)
    return d.reshape(*d.shape[:-2], H // k, k, W // k, k).mean((-1, -3)).max((-1, -2))


def main():
    src, dst = sys.argv[1], sys.argv[2]
    g = load(src)
    sus = suspects(g)
    if "--second" in sys.argv:
        q = load(sys.argv[sys.argv.index("--second") + 1])
        assert len(q) == len(g), f"the small copy has {len(q)} frames, the video {len(g)}"
        b = blocks(g, q)
        far = [int(i) for i in np.where(b > 18)[0]]
        print(f"second look: usual difference {np.median(b):.1f}, highest of the good frames {b[b <= 18].max():.1f}, frames that differ: {far}")
        for i in far:
            sus.setdefault(i, f"differs from the second look by {b[i]:.0f}")
    print(f"{len(g)} frames, suspicious: {sus}")
    if "--check" in sys.argv:
        return
    comp = sys.argv[3]
    fps = eval(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", src], capture_output=True, text=True).stdout.strip().strip(","))
    bad = []
    tmp = tempfile.mkdtemp()
    if sus:
        subprocess.run(["node", "scripts/stills.mjs", comp, tmp, ",".join(map(str, sus))], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, stdin=subprocess.DEVNULL)
        for f in sus:
            a = load(f"{tmp}/f{f}.png")[0]
            diff = float(np.abs(a - g[f]).mean())
            if tiled(a) > 0.5 and sus[f].startswith("tiles") and diff < 3:
                print(f"frame {f}: looks tiled but renders the same twice, kept")
            elif diff > 3 or float(blocks(a, g[f])) > 18:
                bad.append(f)
                print(f"frame {f}: scrambled (differs by {diff:.0f}), replaced")
    # frame by frame through a pipe: exactly frame f is swapped, nothing else moves
    # (through RGB: a direct full-range to TV-range conversion made the picture slightly too dark)
    size = 1080 * 1920 * 3
    fix = {}
    for f in bad:
        fix[f] = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{tmp}/f{f}.png", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
        assert len(fix[f]) == size
    dec = subprocess.Popen(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-map", "0:v", "-vf", "scale=flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1080x1920", "-r", str(fps), "-i", "-", "-i", src,
                            "-map", "0:v", "-map", "1:a", "-vf", "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=yuv420p", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "11M", "-bufsize", "22M", "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709",
                            "-c:a", "copy", "-movflags", "+faststart", dst], stdin=subprocess.PIPE)
    n = 0
    while True:
        buf = dec.stdout.read(size)
        if len(buf) < size:
            break
        enc.stdin.write(fix.get(n, buf))
        n += 1
    enc.stdin.close()
    assert enc.wait() == 0 and dec.wait() == 0
    h = load(dst)
    assert len(h) == len(g), (len(h), len(g))
    for f in bad:
        a = load(f"{tmp}/f{f}.png")[0]
        assert float(np.abs(a - h[f]).mean()) < 4 and float(blocks(a, h[f])) < 18, f"frame {f} was not replaced"
    left = {k: v for k, v in suspects(h).items() if v.startswith("tiles") and k not in bad}
    print(f"done: {dst} ({os.path.getsize(dst) / 1e6:.0f} MB), replaced {len(bad)}, scrambled frames left: {left or 'none'}")


main()
