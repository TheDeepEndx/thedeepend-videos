"""Give ONE speaker of a finished video a new voice without moving the picture.

Every new line starts where the old one started and its words are nudged onto the captions that are already on screen (words are
stretched by a few percent, pauses take the rest), so the timing json, the rendered frames and the clashes stay exactly as they are.
Usage: python3 scripts/revoice.py <slug> <SPEAKER> take.mp3 take-words.json
  take-words.json = scripts/align_words.py output for the take (same lines, same order as in the video, "..." between lines)
Changes countryball-originals/<slug>-orig.mp3. Then run build_cb_audio.py and score_cb_music.py, and put the new
public/mix-<slug>.wav under the finished video:
  ffmpeg -i old.mp4 -i public/mix-<slug>.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart new.mp4
"""
import json, os, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, sosfiltfilt
sys.path.insert(0, "scripts")

SR = 44100
slug, spk, take, take_words = sys.argv[1:5]
orig, timing = f"countryball-originals/{slug}-orig.mp3", json.load(open(f"countryball-originals/{slug}-timing-orig.json"))


def load(p):
    r = subprocess.run(["ffmpeg", "-v", "error", "-nostdin", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).astype(np.float64)


def warp(y, src, dst):
    """Play y so that src[i] (seconds) lands on dst[i]: WSOLA, same pitch; a stretch of 1 leaves the sound untouched."""
    win, hop, look = 2048, 1024, int(0.012 * SR)
    n = int(dst[-1] * SR)
    pad = win + look
    q = np.pad(y, (pad, pad + win))
    out, w = np.zeros(n + 2 * win), np.hanning(win + 1)[:win]
    want = None
    for o in range(-hop, n, hop):
        c = np.interp((o + hop) / SR, dst, src) * SR - hop + pad  # where this window's middle comes from
        a = int(np.clip(round(c), look, len(q) - win - look - 1))
        if want is not None:
            z = q[a - look:a + look + win]
            num = np.correlate(z, want, "valid")
            en = np.sqrt(np.maximum(1e-9, np.convolve(z ** 2, np.ones(win), "valid")))
            a = a - look + int(np.argmax(num / en - 1e-6 * np.abs(np.arange(2 * look + 1) - look)))
        out[o + hop:o + hop + win] += q[a:a + win] * w
        want = q[a + hop:a + hop + win] if a + hop + win <= len(q) else np.zeros(win)
    return out[hop:hop + n]


y = load(take)
L = [[]]
for x in json.load(open(take_words)):
    L.append([]) if x["text"] == "..." else L[-1].append(x)
old = [(l, [w for w in timing["words"] if l["start"] - 1e-6 <= w["start"] < l["end"] - 1e-6]) for l in timing["lines"] if l["speaker"] == spk]
assert len(old) == len(L), (len(old), len(L))
v = load(orig)
hp = butter(2, 70, "high", fs=SR, output="sos")
from score_cb_music import lufs  # noqa: E402
for (line, ow), nw in zip(old, L):
    assert len(ow) == len(nw), ([w["text"] for w in ow], [w["text"] for w in nw])
    # the real first and last sound of the line
    a0, b0 = max(0, nw[0]["start"] - 0.05), min(len(y) / SR, nw[-1]["end"] + 0.12)
    e = np.sqrt(uniform_filter1d(y[int(a0 * SR):int(b0 * SR)] ** 2, int(0.01 * SR)))
    on = np.where(e > 0.03 * e.max())[0]
    first, last = a0 + on[0] / SR, a0 + on[-1] / SR
    nw[0]["start"], nw[-1]["end"] = max(first, nw[0]["start"]), last
    # anchors: word starts, and word ends where a pause follows; g = target place, weight, and how stiff the piece after it is
    A, G, K = [], [], []
    for i, (n_, o_) in enumerate(zip(nw, ow)):
        A.append(n_["start"]); G.append((o_["start"], 1.0))
        gap = i + 1 < len(nw) and nw[i + 1]["start"] - n_["end"] > 0.05
        K.append(3.0)
        if gap:
            A.append(n_["end"]); G.append((0, 0.0)); K.append(0.05)
    A.append(nw[-1]["end"]); G.append((ow[-1]["end"], 0.15))
    A = np.array(A)
    m = len(A)
    M, r = [], []
    for i in range(m):
        row = np.zeros(m); row[i] = 100.0 if i == 0 else 10 * G[i][1]
        M.append(row); r.append(row[i] * G[i][0])
    for i in range(m - 1):
        d = max(0.02, A[i + 1] - A[i])
        row = np.zeros(m); row[i], row[i + 1] = -K[i] / np.sqrt(d), K[i] / np.sqrt(d)
        M.append(row); r.append(K[i] * (A[i + 1] - A[i]) / np.sqrt(d))
    U = np.linalg.lstsq(np.array(M), np.array(r), rcond=None)[0]
    assert (np.diff(U) > 0.02).all(), U
    # 40 ms of room before the first word, 120 ms after the last
    s_, t_ = np.concatenate([[A[0] - 0.04], A, [A[-1] + 0.12]]), np.concatenate([[U[0] - 0.04], U, [U[-1] + 0.12]])
    seg = warp(y, np.maximum(0, s_), t_ - t_[0])
    # even it out: the ends of the sentences are lifted towards the rest
    seg = sosfiltfilt(hp, seg)
    e = np.sqrt(uniform_filter1d(seg ** 2, int(0.12 * SR)))
    top = np.quantile(e[e > 0.1 * e.max()], 0.8)
    g = np.clip(0.55 * 20 * np.log10(top / np.maximum(e, 1e-5)), -4, 8) * np.clip((20 * np.log10(np.maximum(e, 1e-6) / top) + 34) / 10, 0, 1)
    seg = seg * 10 ** (uniform_filter1d(g, int(0.10 * SR)) / 20)
    z = np.concatenate([np.zeros(SR // 2), seg, np.zeros(SR // 2)])
    seg = seg * 10 ** ((-16 - lufs(np.stack([z, z], 1))) / 20)
    pk = np.abs(seg).max()
    if pk > 0.84:  # as loudnorm's true-peak ceiling: soft, only the tips
        k = 0.7
        seg = np.where(np.abs(seg) > k, np.sign(seg) * (k + (0.84 - k) * np.tanh((np.abs(seg) - k) / (0.84 - k))), seg)
    f = int(0.012 * SR)
    seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)
    # out with the old line, in with the new one
    i, j = int((line["start"]) * SR), int(line["end"] * SR)
    v[i:j] = 0
    p = int((U[0] - 0.04) * SR)
    v[p:p + len(seg)] += seg[:len(v) - p]
    st = [U[list(A).index(n_["start"])] for n_ in nw]
    print(f"{' '.join(w['text'] for w in ow):32s} words vs captions (ms) {[round(1000 * (s - o_['start'])) for s, o_ in zip(st, ow)]}, stretch {(U[-1] - U[0]) / (A[-1] - A[0]):.2f}, sound ends {round(1000 * (U[-1] - ow[-1]['end']))} ms after the caption word, room left in the line {line['end'] - U[-1] - 0.12:.2f} s, peak {np.abs(seg).max():.2f}")
tmp = os.path.join(tempfile.mkdtemp(), "voice.wav")
sf.write(tmp, np.stack([v, v], 1), SR, subtype="PCM_24")
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp, "-c:a", "libmp3lame", "-b:a", "192k", orig], check=True)
