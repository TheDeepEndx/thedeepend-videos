"""Score a countryball video: an original orchestral battle track written to its timing (real recorded instruments, music-kit/).

Reads src/countryball/<slug>-timing.json (+ the gapped voice) and writes public/music-<slug>.wav (music alone) and
public/mix-<slug>.wav (voices levelled + music, mastered to -14 LUFS: this is what the video plays):
  * talking: low string pulse, heartbeat drums, one low hit on each line's punch word, ducked under the voice;
  * fights: full orchestra, war drums and the theme; anvil + crash + drums + brass land exactly on every sword clash;
  * last fight: the theme with trumpets and choir; its last bar resolves into the first beat, so the video loops.
No sirens, no risers, no swooshes, nothing distorted. The anvil only ever plays on a clash.

Usage: python3 scripts/score_cb_music.py <slug> [--stems DIR]
Optional in countryball-configs/<slug>.json:  "score": {"dip_lines": [4], "seed": 1, "key": 0, "theme": 0}
  dip_lines = spoken lines (0-based) where the drums stop (the deadpan line); key = semitones up or down (-3 to 3).
  theme = 0, 1 or 2 (melody and string pattern). Give each new video a different theme/key pair from the last two.
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt

SR = 44100
KIT = "music-kit"
P = (25.123 - 13.868) / 24  # one beat (127.9 bpm), the beat the pictures are cut to

kit = json.load(open(f"{KIT}/kit.json"))
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
for inst, items in kit.items():
    named = [x for x in items if "name" in x and x.get("midi")]
    if named:
        nm = lambda x: 12 * int(x["name"][-1]) + PC[x["name"][:-1]]
        off = int(np.median([round((x["midi"] - nm(x)) / 12) for x in named])) * 12
        for x in named:
            x["midi"] = nm(x) + off + (0 if x.get("bad") else x["cents"] / 100)
        kit[inst] = [x for x in items if not x.get("bad")]

_wav = {}


def wav(x):
    if x["file"] not in _wav:
        _wav[x["file"]] = sf.read(f"{KIT}/{x['file']}", always_2d=True)[0].astype(np.float32)
    return _wav[x["file"]]


class Mix:
    def __init__(self, total, seed):
        self.n = int(round(total * SR))
        self.pad = 8 * SR
        self.bus = {}
        self.rng = np.random.default_rng(seed)
        self.rr = {}

    def add(self, bus, y, t, gain=1.0, pan=0.0):
        b = self.bus.setdefault(bus, np.zeros((self.n + 2 * self.pad, 2), np.float32))
        i = int(round(t * SR)) + self.pad
        if i < 0:
            y, i = y[-i:], 0
        m = min(len(y), len(b) - i)
        if m <= 0:
            return
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.414, np.sin((pan + 1) * np.pi / 4) * 1.414
        b[i:i + m, 0] += y[:m, 0] * gain * l
        b[i:i + m, 1] += y[:m, 1] * gain * r

    def pick(self, inst, midi=None):
        items = kit[inst]
        if midi is not None:
            d = min(abs(x["midi"] - midi) for x in items)
            items = [x for x in items if abs(x["midi"] - midi) < d + 0.6]
        k = self.rr.get((inst, midi), int(self.rng.integers(len(items))))
        self.rr[(inst, midi)] = k + 1
        return items[k % len(items)]

    def play(self, bus, inst, t, vel=1.0, midi=None, dur=None, gain=1.0, pan=0.0, human=0.004, rel=0.09, att=0.0, tune=0.0, which=None):
        """Place a recording so its HIT is at time t."""
        x = kit[inst][which % len(kit[inst])] if which is not None else self.pick(inst, midi)
        y = wav(x)
        on = x["onset"]
        ratio = 2 ** (((midi - x["midi"]) if midi is not None else tune) / 12)
        if abs(ratio - 1) > 1e-4:
            n = int(len(y) / ratio)
            p = np.arange(n) * ratio
            i = np.minimum(p.astype(int), len(y) - 2)
            f = (p - i)[:, None].astype(np.float32)
            y = y[i] * (1 - f) + y[i + 1] * f
            on = on / ratio
        y = y.copy()
        if att:
            k = int((on + att) * SR)
            y[:k] *= (np.linspace(0, 1, k)[:, None] ** 1.5).astype(np.float32)
        if dur is not None:
            e = int((on + dur) * SR)
            r = int(rel * SR)
            if e + r < len(y):
                y = y[:e + r]
                y[-r:] *= (np.cos(np.linspace(0, np.pi / 2, r)) ** 2)[:, None].astype(np.float32)
        v = float(np.clip(vel * (1 + self.rng.normal(0, 0.05) * (human > 0)), 0.02, 1.3))
        if v < 0.7:  # softer playing is darker, not only quieter
            y = sosfilt(butter(1, 1500 + 14000 * v ** 2, fs=SR, output="sos"), y, axis=0).astype(np.float32)
        level = 0.16 / max(x["rms"], 0.02)
        self.add(bus, y, t - on + (self.rng.normal(0, human) if human else 0), gain * level * v ** 1.6, pan)


# ---------------------------------------------------------------- harmony (D minor, MIDI)
CH = {  # root, third, fifth (pitch classes from D = 0)
    "Dm": (0, 3, 7), "Bb": (8, 12, 15), "Gm": (5, 8, 12), "A": (7, 11, 14), "C": (10, 14, 17), "F": (3, 7, 10), "Eb": (1, 5, 8),
}
D2 = 38
THEME = {  # (beat, beats, semitones from D)
    "Dm": [(0, 1.5, 12), (1.5, 0.5, 7), (2, 0.5, 12), (2.5, 0.5, 14), (3, 1, 15)],
    "Bb": [(0, 1.5, 15), (1.5, 0.5, 14), (2, 1, 12), (3, 1, 8)],
    "Gm": [(0, 1.5, 17), (1.5, 0.5, 15), (2, 1, 12), (3, 1, 8)],
    "A": [(0, 1.5, 19), (1.5, 0.5, 17), (2, 1, 14), (3, 1, 11)],
    "F": [(0, 1.5, 15), (1.5, 0.5, 10), (2, 0.5, 15), (2.5, 0.5, 17), (3, 1, 19)],
    "C": [(0, 1.5, 17), (1.5, 0.5, 14), (2, 1, 10), (3, 1, 14)],
}
THEMES = [THEME, {  # 1: a march
    "Dm": [(0, 1, 12), (1, 0.5, 12), (1.5, 0.5, 14), (2, 1.5, 15), (3.5, 0.5, 14)],
    "Bb": [(0, 1, 15), (1, 0.5, 15), (1.5, 0.5, 17), (2, 1, 19), (3, 1, 15)],
    "Gm": [(0, 1, 17), (1, 0.5, 17), (1.5, 0.5, 15), (2, 1, 12), (3, 1, 8)],
    "A": [(0, 1, 14), (1, 1, 11), (2, 1, 14), (3, 1, 19)],
    "F": [(0, 1, 19), (1, 0.5, 17), (1.5, 0.5, 15), (2, 1, 10), (3, 1, 15)],
    "C": [(0, 1, 17), (1, 1, 14), (2, 1, 10), (3, 1, 14)],
}, {  # 2: riders on the steppe
    "Dm": [(0, 0.5, 7), (0.5, 1.5, 12), (2, 0.5, 10), (2.5, 0.5, 12), (3, 1, 15)],
    "Bb": [(0, 0.5, 12), (0.5, 1.5, 15), (2, 1, 12), (3, 1, 8)],
    "Gm": [(0, 0.5, 12), (0.5, 1.5, 17), (2, 1, 15), (3, 1, 12)],
    "A": [(0, 0.5, 11), (0.5, 1.5, 14), (2, 1, 19), (3, 1, 14)],
    "F": [(0, 0.5, 10), (0.5, 1.5, 15), (2, 1, 19), (3, 1, 15)],
    "C": [(0, 0.5, 10), (0.5, 1.5, 14), (2, 1, 17), (3, 1, 14)],
}]
OSTINATI = [[0, 0, 12, 0, 0, 7, 0, 0, 0, 0, 12, 0, 0, 7, 3, 0], [0, 0, 7, 12, 0, 0, 7, 0, 12, 0, 0, 7, 0, 0, 3, 7], [0, 12, 0, 7, 0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 3, 7]]
SPANS = [["Dm", "Bb", "Gm", "A"], ["Dm", "F", "Gm", "A"], ["Gm", "A", "Dm", "Bb"], ["Bb", "C", "Dm", "A"]]


def near(pc, lo):
    """Pitch class (semitones from D) placed at or above lo."""
    m = 26 + (pc % 12)
    while m < lo:
        m += 12
    return m


def main():
    slug = sys.argv[1]
    cfg = {}
    if os.path.exists(f"countryball-configs/{slug}.json"):
        cfg = json.load(open(f"countryball-configs/{slug}.json")).get("score", {})
    tm = json.load(open(f"src/countryball/{slug}-timing.json"))
    lines, words, duels = tm["lines"], tm["words"], tm["duels"]
    total = lines[-1]["end"]
    N = int(round(total / P))
    key = cfg.get("key", 0)
    theme = cfg.get("theme", sum(map(ord, slug)) % len(THEMES))
    mx = Mix(total, cfg.get("seed", 1))
    R = mx.rng
    dips = set(cfg.get("dip_lines", []))

    # ---- the plan: action spans (runs of fights) and talking in between, in beats
    fights = [[d["start"] + c for c in d["clashes"]] for d in duels] + [[lines[-1]["start"] + c for c in tm["endClashes"]]]
    spans = []
    for f in fights:
        a, z = round(f[0] / P), f[-1] / P
        talk_between = spans and any(l["speaker"] != "END" and spans[-1]["z"] * P < l["start"] + 0.4 < a * P for l in lines)
        if spans and not talk_between:
            spans[-1]["z"] = z
            spans[-1]["fights"].append(f)
        else:
            spans.append({"a": a, "z": z, "fights": [f]})
    spans[-1]["final"] = True
    clashes = sorted(c for f in fights for c in f)

    # ---- one chord per beat; bar lines run from each span's first clash
    chord, bar, mode, lvl = ["Dm"] * N, [0] * N, ["talk"] * N, [0.0] * N
    prev_end = 0
    for k, s in enumerate(spans):
        end = N if s.get("final") else int(np.ceil(s["z"] + 0.35))
        for b in range(prev_end, s["a"]):
            back = s["a"] - b
            bar[b] = (4 - back) % 4
            chord[b] = "A" if back <= 4 else ("Eb" if back <= 8 and s["a"] - prev_end > 9 else "Dm")
            if back > 12 and b - prev_end >= 4 and ((back - 1) // 4) % 2:  # long talks move around instead of sitting on one chord
                chord[b] = ("Gm", "Bb")[((back - 1) // 8) % 2]
            lvl[b] = 0.35 + 0.4 * max(0, 1 - back / 8)
        prog = SPANS[k % len(SPANS)]
        for b in range(s["a"], end):
            q = b - s["a"]
            bar[b], mode[b], lvl[b] = q % 4, "fight", 0.85 + 0.05 * min(k, 2)
            chord[b] = prog[(q // 4) % 4]
            if s.get("final"):
                left = N - b
                chord[b] = "C" if left <= 2 else ("Bb" if left <= 4 else "Dm")
                lvl[b] = 1.0
        s["end"] = end
        prev_end = end

    def line_at(t):
        for i, l in enumerate(lines):
            if l["start"] - 1e-3 <= t < l["end"] and l["speaker"] != "END":
                return i
        return None

    dipped = [mode[b] == "talk" and line_at((b + 0.5) * P) in dips for b in range(N)]
    T = lambda b: b * P

    # ---- strings: the engine
    OST = OSTINATI[theme]
    ACC = [1, .55, .8, 1, .55, .75, 1, .55, .95, .55, .8, 1, .55, .75, .95, .6]
    for b in range(N):
        r0, th, fi = CH[chord[b]]
        minor3 = (th - r0) % 12
        for s in range(4):
            st = (bar[b] * 4 + s) % 16
            t = T(b + s / 4)
            deg = OST[st]
            pc = r0 + (minor3 if deg == 3 else deg)
            a = ACC[st]
            low = near(r0, 36 + key) + (pc - r0) + key
            if mode[b] == "fight":
                mx.play("strings", "cello_spic", t, 0.95 * a * lvl[b], low, gain=0.85, pan=0.25)
                mx.play("strings", "viola_spic", t, 0.9 * a * lvl[b], low + 12, gain=0.62, pan=0.05)
                hi = [0, 7, 12, 7, 3, 7, 12, 15][st % 8]
                hp = near(r0, 62 + key) + (hi if hi not in (3, 15) else hi - 3 + minor3) + key
                mx.play("strings", "violin_spic", t, 0.85 * a * lvl[b], hp, gain=0.42, pan=-0.35)
                if s in (0, 2):
                    mx.play("strings", "bass_spic", t, 0.9 * a, near(r0, 28 + key) + key, gain=0.8, pan=0.1)
            elif not dipped[b]:
                if s in (0, 2) or lvl[b] > 0.58:
                    mx.play("strings", "cello_spic", t, (0.72 * a) * (0.75 + 0.5 * lvl[b]), low, gain=0.75, pan=0.22)
                if s == 0:
                    mx.play("strings", "bass_spic", t, 0.6, near(r0, 28 + key) + key, gain=0.55, pan=0.08)

    # ---- sustained strings, brass, choir: runs of the same chord
    runs, b = [], 0
    while b < N:
        e = b
        while e < N and chord[e] == chord[b] and mode[e] == mode[b] and (e == b or bar[e] != 0 or mode[b] == "talk"):
            e += 1
        runs.append((b, e))
        b = e
    for a, e in runs:
        r0, th, fi = CH[chord[a]]
        d = (e - a) * P
        if mode[a] == "talk":
            v = 0.34 + 0.2 * lvl[a]
            for m, ins, g, p in ((near(r0, 26 + key), "bass_sus", 0.5, 0.1), (near(r0, 36 + key), "cello_sus", 0.45, 0.25), (near(fi, 43 + key), "cello_sus", 0.26, 0.3)):
                q = a
                while q < e:  # re-bow before a recording runs out
                    ln = min(e - q, 8)
                    mx.play("pads", ins, T(q), v, m + key, dur=ln * P + 0.05, gain=g, pan=p, att=0.12, rel=0.25, human=0)
                    q += ln
            continue
        final = a >= spans[-1]["a"]
        big = lvl[a]
        for m, ins, g, p in ((near(r0, 26 + key), "bass_sus", 0.55, 0.1), (near(r0, 38 + key), "cello_sus", 0.5, 0.25), (near(fi, 50 + key), "viola_sus", 0.42, 0.1),
                             (near(th, 62 + key), "violin_sus", 0.36, -0.3), (near(fi, 67 + key), "violin_sus", 0.30, -0.4)):
            mx.play("pads", ins, T(a), 0.8 * big, m + key, dur=d, gain=g, pan=p, att=0.03, rel=0.2, human=0)
        for m, g, p in ((near(r0, 50 + key), 0.5, -0.25), (near(fi, 50 + key), 0.45, 0.25), (near(th, 60 + key), 0.42, -0.1), (near(r0, 62 + key), 0.4, 0.15)):
            mx.play("choir", "choir", T(a), (0.95 if final else 0.62) * big, m + key, dur=d, gain=g * (1.0 if final else 0.6), pan=p, att=0.02, rel=0.22, human=0)
        for m, ins, g, p in ((near(r0, 29 + key), "tuba_sus", 0.42, 0.1), (near(r0, 38 + key), "trombone_sus", 0.40, 0.3), (near(fi, 43 + key), "trombone_sus", 0.32, 0.2)):
            mx.play("brass", ins, T(a), 0.8 * big, m + key, dur=d - 0.04, gain=g, pan=p, att=0.0, rel=0.12, human=0)

    # ---- the theme (horns in every fight, trumpets and high strings join, choir on the last)
    for k, s in enumerate(spans):
        q = s["a"]
        while q < s["end"]:
            c = chord[q]
            n = 1
            while q + n < s["end"] and chord[q + n] == c and n < 4:
                n += 1
            for st, ln, sm in THEMES[theme][c]:
                if st >= n - 1e-6:
                    continue
                ln = min(ln, n - st)
                t, m = T(q + st), 50 + sm + key
                while m > 69:
                    m -= 12
                mx.play("theme", "horn_sus" if ln > 0.6 else "horn_stac", t, 0.95, m - 12, dur=ln * P * 0.94, gain=0.85, pan=-0.3, rel=0.08, human=0.003)
                mx.play("theme", "trombone_sus" if ln > 0.6 else "trombone_stac", t, 0.9, m - 12, dur=ln * P * 0.94, gain=0.5, pan=0.28, rel=0.08, human=0.003)
                if k >= 1 or q >= s["a"] + 8 or s.get("final"):
                    mx.play("theme", "trumpet_sus" if ln > 0.6 else "trumpet_stac", t, 0.9, m, dur=ln * P * 0.92, gain=0.42 + 0.12 * bool(s.get("final")), pan=-0.05, rel=0.07, human=0.003)
                if s.get("final"):
                    mx.play("theme", "choir", t, 1.0, m, dur=ln * P * 0.95, gain=0.6, pan=0.1, att=0.01, rel=0.1, human=0)
                if s.get("final") or k >= 1:
                    mx.play("theme", "violin_sus", t, 0.95, m + 12, dur=ln * P * 0.98, gain=0.5, pan=-0.35, att=0.0, rel=0.08, human=0)
            q += n

    # ---- modern low end: a tight kick and a clean bass line under the orchestra
    def kick(t, g):
        n = int(0.30 * SR)
        x = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(48 + 150 * np.exp(-x / 0.016) + 400 * np.exp(-x / 0.003)) / SR
        y = np.sin(ph) * np.exp(-x / 0.11) * np.minimum(1, x / 0.0008) * np.minimum(1, (0.30 - x) / 0.04)
        mx.add("kick", np.repeat(y[:, None], 2, 1).astype(np.float32), t, g)

    def bass(t, dur, m, g):
        n = int((dur + 0.03) * SR)
        x = np.arange(n) / SR
        f = 440 * 2 ** ((m - 69) / 12)
        y = np.sin(2 * np.pi * f * x) + 0.30 * np.sin(4 * np.pi * f * x) + 0.14 * np.sin(6 * np.pi * f * x) + 0.06 * np.sin(8 * np.pi * f * x)
        y *= np.minimum(1, x / 0.006) * np.minimum(1, (dur + 0.03 - x) / 0.03) * (0.75 + 0.25 * np.exp(-x / 0.12))
        mx.add("bass", np.repeat(y[:, None], 2, 1).astype(np.float32), t, g)

    span_of = [next((k for k, s in enumerate(spans) if s["a"] <= b < s["end"]), None) for b in range(N)]
    for b in range(N):
        if mode[b] != "fight":
            if not dipped[b] and bar[b] in (0, 2):
                bass(T(b), 0.7 * P, near(CH[chord[b]][0], 28 + key) + key, 0.35)
            continue
        m = near(CH[chord[b]][0], 28 + key) + key
        k = span_of[b]
        for x in ([0] if k and k > 0 else {0: [0], 1: [0.5], 2: [0, 0.75], 3: [0.5]}[bar[b]]):
            kick(T(b + x), 1.0 if x == 0 else 0.8)
        for x, ln in ((0.0, 0.25), (0.25, 0.25), (0.5, 0.5)) if k and k > 0 else ((0.0, 0.5), (0.5, 0.5)):
            bass(T(b + x), ln * P * 0.92, m, 0.55 if x == 0 else 0.8)

    # ---- drums
    for b in range(N):
        t = T(b)
        v = lvl[b]
        if mode[b] == "fight":
            for s in range(4):  # war-drum gallop
                st = (bar[b] * 4 + s) % 16
                acc = [1, .4, .5, .85, .4, .5, .9, .45, .95, .4, .5, .85, .5, .9, .7, .8][st]
                mx.play("drums", "tenor" if acc > 0.6 else "tenor_soft", t + s * P / 4, acc * v, gain=0.62, pan=[-0.45, 0.45, -0.2, 0.3][s])
                mx.play("drums", "taiko_stick", t + s * P / 4, acc * v * 0.9, gain=0.36, pan=[0.5, -0.5][s % 2])
            for x, g in {0: ((0, 1.0),), 1: ((0.5, 0.8),), 2: ((0, 0.9), (0.75, 0.6)), 3: ((0.5, 0.85),)}[bar[b]]:
                mx.play("drums", "taiko_big", t + x * P, g * v, gain=0.95, pan=0.0)
                mx.play("low", "bassdrum", t + x * P, g * v, gain=0.7)
            for s in range(4):  # tambourine and darbuka: brightness and an old-world feel
                mx.play("ticks", "tamb", t + s * P / 4, [0.55, 0.35, 0.95, 0.4][s] * v, gain=0.55, pan=0.35)
                if (bar[b] * 4 + s) % 8 in (0, 3, 4, 6, 7):
                    mx.play("ticks", "darbuka", t + s * P / 4, [0.9, 0.6, 0.8, 0.7][s] * v, gain=0.5, pan=-0.4)
            if bar[b] in (1, 3):
                mx.play("drums", "snare", t, 0.9 * v, gain=0.62, pan=0.05)
                mx.play("drums", "tenor_hi", t, 0.95 * v, gain=0.55, pan=-0.1)
        elif not dipped[b]:
            if bar[b] in (0, 2):  # heartbeat
                mx.play("drums", "taiko_big", t, 0.62 + 0.25 * v, gain=0.6)
                mx.play("low", "bassdrum", t, 0.55 + 0.25 * v, gain=0.4)
                mx.play("drums", "taiko_big", t + 0.75 * P, 0.42 + 0.2 * v, gain=0.45, pan=0.1)
            for s in range(4):  # hand drum
                if (bar[b] * 4 + s) % 8 in (0, 3, 6):
                    mx.play("ticks", "darbuka", t + s * P / 4, 0.75, gain=0.4, pan=-0.35)
                if s == 2:
                    mx.play("ticks", "tamb", t + s * P / 4, 0.6, gain=0.4, pan=0.35)
                mx.play("drums", "frame", t + s * P / 4, (0.55 if s == 0 else [0, .28, .42, .34][s]) * (0.6 + 0.6 * v), gain=0.34, pan=[-0.3, 0.35, -0.15, 0.25][s])
    for s in spans:  # drum fill in the beat before every fight; a half bar before the last one
        L = 2 if s.get("final") else 1
        for i in range(4 * L):
            u = (i + 1) / (4 * L)
            t = T(s["a"] - L + i / 4)
            mx.play("drums", "tenor" if i % 2 == 0 else "tenor_hi", t, 0.45 + 0.5 * u, gain=0.7, pan=-0.4 + 0.8 * (i % 4) / 3)
            mx.play("drums", "snare_soft" if u < 0.6 else "snare", t, 0.35 + 0.5 * u, gain=0.42)

    # ---- low hits on the punch word of each line, and on the very first beat
    def low_hit(t, g, m):
        mx.play("low", "bassdrum", t, 1.0, gain=0.95 * g, human=0)
        mx.play("drums", "taiko_big", t, 1.0, gain=0.8 * g, human=0)
        mx.play("stabs", "tuba_stac", t, 1.0, m, gain=0.55 * g, human=0)
        mx.play("stabs", "trombone_stac", t, 1.0, m + 12, gain=0.45 * g, pan=0.25, human=0)
        mx.play("strings", "cello_spic", t, 1.0, m + 12, gain=0.7 * g, pan=0.2, human=0)
        mx.play("strings", "bass_spic", t, 1.0, m, gain=0.7 * g, human=0)

    low_hit(0, 1.25, near(0, 29 + key) + key)
    mx.play("gong", "gong", 0, 0.7, gain=0.35, human=0)
    for i, l in enumerate(lines[:-1]):
        w = [x for x in words if l["start"] - 0.05 <= x["start"] < l["end"]]
        if w:
            b = round(w[-1]["start"] / P * 2) / 2
            low_hit(T(b), 0.8, near(CH[chord[min(int(b), N - 1)]][0], 29 + key) + key)

    # ---- the clashes: anvil, crash, drums, brass, all on the exact time the blades meet
    for f in fights:
        for i, c in enumerate(f):
            last = i == len(f) - 1
            b = min(int(c / P + 0.25), N - 1)
            r0, th, fi = CH[chord[b]]
            g = 1.15 if last else 1.0
            mx.play("metal", "anvil", c, 1.0, gain=0.62 * g, pan=0.12 if i % 2 else -0.12, human=0, tune=[0, 0.0, -1.0][i % 3], which=[0, 1, 2][i % 3])
            mx.play("metal", "anvil", c, 1.0, gain=0.34 * g, pan=-0.3 if i % 2 else 0.3, human=0, tune=-5, which=1)
            mx.play("metal", "crash", c, 1.0, gain=(0.62 if last else 0.34), human=0, which=(2 if last else 0))
            mx.play("drums", "taiko_big", c, 1.0, gain=1.0 * g, human=0)
            mx.play("drums", "tenor", c, 1.0, gain=0.6, human=0)
            mx.play("low", "bassdrum", c, 1.0, gain=0.85 * g, human=0)
            for m, ins, gg, p in ((near(r0, 29 + key), "tuba_stac", 0.6, 0.1), (near(r0, 41 + key), "trombone_stac", 0.55, 0.3), (near(fi, 45 + key), "trombone_stac", 0.45, 0.2),
                                  (near(r0, 50 + key), "horn_stac", 0.6, -0.3), (near(th, 53 + key), "horn_stac", 0.5, -0.4), (near(fi, 65 + key), "trumpet_stac", 0.42, -0.05)):
                mx.play("stabs", ins, c, 1.0, m + key, gain=gg * g, pan=p, human=0)
            # a clean sub under each hit
            n = int(0.42 * SR)
            x = np.arange(n) / SR
            f0 = 440 * 2 ** ((near(r0, 26) + key - 69) / 12)
            ph = 2 * np.pi * np.cumsum(f0 * (1 + 1.6 * np.exp(-x / 0.018))) / SR
            sub = np.sin(ph) * np.exp(-x / 0.16) * np.minimum(1, x / 0.002) * np.minimum(1, (0.42 - x) / 0.05)
            mx.add("low", np.repeat(sub[:, None], 2, 1).astype(np.float32), c, 0.34 * g)
        mx.play("gong", "gong", f[-1], 0.95, gain=0.5 if f is not fights[-1] else 0.7, human=0)
        mx.play("low", "timpani", f[-1], 1.0, near(CH[chord[min(int(f[-1] / P + 0.25), N - 1)]][0], 38 + key) + key, gain=0.7, human=0)

    # ---------------------------------------------------------------- mixing
    n, pad = mx.n, mx.pad

    def hp(y, f, o=2):
        return sosfilt(butter(o, f, "high", fs=SR, output="sos"), y, axis=0)

    def lp(y, f, o=2):
        return sosfilt(butter(o, f, "low", fs=SR, output="sos"), y, axis=0)

    def bell(y, f, q, db):
        A, w = 10 ** (db / 40), 2 * np.pi * f / SR
        al = np.sin(w) / (2 * q)
        a0 = 1 + al / A
        sos = np.array([[(1 + al * A) / a0, -2 * np.cos(w) / a0, (1 - al * A) / a0, 1, -2 * np.cos(w) / a0, (1 - al / A) / a0]])
        return sosfilt(sos, y, axis=0)

    def comp(y, thr, ratio, atk, rel, make=0.0):
        e = np.abs(y).max(1)
        e = maximum_filter1d(e, int(0.004 * SR))
        g = np.maximum(0, 20 * np.log10(e + 1e-6) - thr) * (1 - 1 / ratio)
        k = 64
        gs = g[::k]
        o = np.zeros_like(gs)
        ca, cr = np.exp(-k / (atk * SR)), np.exp(-k / (rel * SR))
        s = 0.0
        for i, v in enumerate(gs):
            c = ca if v > s else cr
            s = c * s + (1 - c) * v
            o[i] = s
        g = np.interp(np.arange(len(e)), np.arange(len(gs)) * k, o)
        return y * (10 ** ((make - g) / 20))[:, None]

    B = {k: v.astype(np.float64) for k, v in mx.bus.items()}
    B["strings"] = bell(bell(hp(B["strings"], 70), 320, 1.0, -2.0), 3200, 0.8, 2.5)
    B["pads"] = bell(hp(B["pads"], 45), 350, 0.9, -3.0)
    B["brass"] = bell(bell(hp(B["brass"], 45), 420, 1.0, -2.0), 2600, 0.9, 2.0)
    B["choir"] = bell(hp(B["choir"], 180), 2800, 0.8, 2.0)
    B["drums"] = comp(bell(bell(hp(B["drums"], 38), 380, 1.0, -4.0), 3500, 0.7, 3.0), -16, 2.5, 0.012, 0.12, 1.5)
    B["low"] = lp(hp(B["low"], 30), 3500)
    B["metal"] = bell(hp(B["metal"], 350), 5200, 0.8, 1.0)
    B["gong"] = hp(B["gong"], 60)
    B["theme"] = bell(bell(hp(B["theme"], 90), 420, 0.9, -2.5), 3000, 0.8, 3.0)
    B["stabs"] = bell(bell(hp(B["stabs"], 45), 380, 0.9, -2.5), 2800, 0.8, 3.0)
    B["ticks"] = hp(B["ticks"], 500)
    # everything steps back for a moment under each clash, so the blades punch through
    t_ = np.arange(n + 2 * pad) / SR - pad / SR
    dk = np.zeros(n + 2 * pad)
    for c in clashes:
        i, j = int((c - 0.01) * SR) + pad, int((c + 0.30) * SR) + pad
        u = t_[i:j] - c
        dk[i:j] = np.maximum(dk[i:j], np.where(u < 0, (u + 0.01) / 0.01, np.exp(-u / 0.10)))
    for k, d in (("strings", 4.0), ("pads", 5.0), ("brass", 5.0), ("choir", 2.5), ("theme", 2.5), ("bass", 6.0), ("ticks", 3.0)):
        B[k] = B[k] * (10 ** (-d * dk / 20))[:, None]
    # balance: every group is set to its place in the mix, measured over the fights
    fz = np.zeros(n + 2 * pad, bool)
    for s in spans:
        fz[int(T(s["a"]) * SR) + pad:int(min(total, T(s["end"])) * SR) + pad] = True
    lev = lambda z: 20 * np.log10(np.sqrt((z[fz] ** 2).mean()) + 1e-9)
    PLACE = {"drums": -19.5, "low": -23.5, "kick": -20.5, "bass": -21.0, "theme": -20.5, "strings": -20.0, "stabs": -23.5, "brass": -28.0,
             "metal": -21.5, "choir": -24.5, "pads": -27.5, "ticks": -26.5, "gong": -34.0}
    PLACE.update(cfg.get("levels", {}))
    LEV = {k: 10 ** ((PLACE[k] - lev(B[k])) / 20) for k in B}
    SEND = {"strings": 0.10, "pads": 0.16, "brass": 0.14, "choir": 0.26, "theme": 0.17, "stabs": 0.15, "drums": 0.11, "low": 0.02, "kick": 0.0, "bass": 0.0, "metal": 0.13, "gong": 0.1, "ticks": 0.09}
    # concert-hall reverb: decorrelated noise, highs die first, with early reflections
    rg = np.random.default_rng(7)
    ln = int(2.2 * SR)
    x = np.arange(ln) / SR
    ir = np.zeros((ln, 2))
    for lo, hi, rt in ((80, 300, 1.7), (300, 1200, 1.6), (1200, 4000, 1.25), (4000, 10000, 0.8)):
        for ch in (0, 1):
            nz = sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), rg.normal(size=ln))
            ir[:, ch] += nz / nz.std() * np.exp(-6.9 * x / rt) * (hi - lo) ** 0.12
    ir *= np.minimum(1, x / 0.02)[:, None]
    for d_, g_ in ((0.011, .5), (0.019, .42), (0.027, .36), (0.037, .3), (0.049, .22)):
        ir[int(d_ * SR), 0] += g_ * 14
        ir[int((d_ + 0.004) * SR), 1] += g_ * 14
    ir /= np.sqrt((ir ** 2).sum(0)).mean()
    ir = np.vstack([np.zeros((int(0.018 * SR), 2)), ir])
    dry, send = 0, 0
    for k in B:
        B[k] = B[k] * LEV[k]
        dry = dry + B[k]
        send = send + B[k] * SEND[k]
    send = hp(send, 140)
    wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:len(send)] for c in (0, 1)], 1)
    stems = {**{k: B[k] for k in B}, "hall": wet}

    def fold(y):
        """Wrap what rings past the end back onto the start (and early attacks onto the end), so the loop has no seam."""
        o = y[pad:pad + n].copy()
        tail = y[pad + n:pad + n + pad]
        m = min(len(tail), n)
        o[:m] += tail[:m] * 0.8
        o[-pad:] += y[:pad]
        return o

    y = fold(dry + wet)

    # ---- mastering tone: steer the fights towards the balance of a finished trailer track (at most 5 dB, very smooth)
    fm0 = np.zeros(n, bool)
    for s in spans:
        fm0[int(T(s["a"]) * SR):int(min(total, T(s["end"])) * SR)] = True
    cen = np.array([42, 85, 177, 354, 707, 1414, 2828, 5657, 11300])
    want = np.array([-7.0, -6.5, -9.5, -10.5, -10.5, -10.5, -11.0, -12.5, -17.0])
    z = y[fm0].mean(1)
    F = np.abs(np.fft.rfft(z)) ** 2
    fr = np.fft.rfftfreq(len(z), 1 / SR)
    have = np.array([10 * np.log10(F[(fr >= c / 1.414) & (fr < c * 1.414)].sum() / F.sum()) for c in cen])
    corr = np.clip(want - have, -5, 6)
    corr -= np.average(corr, weights=10 ** (want / 10))
    m_ = 1 << 14
    ff = np.fft.rfftfreq(m_, 1 / SR)
    h = np.fft.irfft(10 ** (np.interp(np.log(np.maximum(ff, 10)), np.log(cen), corr) / 20))
    h = np.roll(h, m_ // 2) * np.hanning(m_)
    ext = np.vstack([y[-m_:], y, y[:m_]])  # filtered in a circle, so the loop stays seamless
    y = np.stack([fftconvolve(ext[:, c], h, "same") for c in (0, 1)], 1)[m_:m_ + n]
    print("tone correction dB", dict(zip(cen.tolist(), corr.round(1).tolist())))

    # ---- make room for the voice: middle down while someone talks, lows a little
    v, vsr = sf.read(f"public/vo-countryball/{slug}.mp3", always_2d=True)
    v = v.mean(1)
    if vsr != SR:
        v = np.interp(np.arange(int(len(v) * SR / vsr)) / SR, np.arange(len(v)) / vsr, v)
    v = np.pad(v, (0, max(0, n - len(v))))[:n]
    # every line equally loud (the voices were recorded at very different levels), then gently evened out
    vg = np.zeros(n)
    said = []
    for l in lines[:-1]:
        w = [x for x in words if l["start"] - 0.05 <= x["start"] < l["end"]]
        if not w:
            continue
        i, j = int(max(0, w[0]["start"] - 0.12) * SR), min(n, int((w[-1]["end"] + 0.25) * SR))
        seg = sosfilt(butter(2, 75, "high", fs=SR, output="sos"), v[i:j])
        e = np.sqrt(np.maximum(0, uniform_filter1d(seg ** 2, int(0.05 * SR))))
        on_ = e > 0.25 * e.max()
        lvv = lambda q: 20 * np.log10(np.sqrt((q[on_] ** 2).mean()) + 1e-9)
        speech = lambda q: lvv(sosfiltfilt(butter(4, [300, 4000], "band", fs=SR, output="sos"), q))
        # a very deep voice keeps little where phones play and ears understand (300-4000 Hz): lift that part, up to 7 dB
        lift = float(np.clip(-5.5 - (speech(seg) - lvv(seg)), 0, 7))
        if lift > 0.3:
            upper = sosfiltfilt(butter(1, 380, "high", fs=SR, output="sos"), seg)
            seg = seg + upper * (10 ** (lift / 20) - 1)
        fe = int(0.02 * SR)
        wn = np.ones(j - i)
        wn[:fe], wn[-fe:] = np.linspace(0, 1, fe), np.linspace(1, 0, fe)
        v[i:j] = v[i:j] * (1 - wn) + seg * wn
        gdb = float(np.clip(-20.5 - 0.5 * (speech(seg) + 4 + lvv(seg)) + 4.0, -9, 12))
        vg[i:j] = gdb
        said.append((i, j, w, gdb))
        print(f"line {' '.join(x['text'] for x in w)[:32]:34s} voice {gdb:+.1f} dB, clearer by {lift:.1f} dB")
    for a_, b_ in zip([0] + [x[1] for x in said], [x[0] for x in said] + [n]):  # silence between lines keeps the nearest gain
        vg[a_:b_] = np.interp(np.arange(a_, b_), [a_, max(a_ + 1, b_)], [vg[a_ - 1] if a_ else (said[0][3] if said else 0), vg[b_] if b_ < n else vg[a_ - 1]]) if b_ > a_ else 0
    v = v * 10 ** (vg / 20)
    v = comp(np.stack([v, v], 1), -15, 2.2, 0.008, 0.10, 1.0)[:, 0]

    # from here on everything runs on the track laid end to start, so the loop point has no seam
    W = 2 * SR
    ring = lambda q: np.concatenate([q[-W:], q, q[:W]])
    y, v, n0, n = ring(y), ring(v), n, n + 2 * W
    ve = np.sqrt(np.maximum(0, uniform_filter1d(v ** 2, int(0.05 * SR))))
    act = maximum_filter1d((ve > 0.02).astype(float), int(0.35 * SR))
    act = uniform_filter1d(act, int(0.18 * SR))
    lowb = sosfiltfilt(butter(2, 260, "low", fs=SR, output="sos"), y, axis=0)
    highb = sosfiltfilt(butter(2, 5000, "high", fs=SR, output="sos"), y, axis=0)
    midb = y - lowb - highb
    db = lambda d: (10 ** (-d * act / 20))[:, None]
    y = lowb * db(2.0) + midb * db(5.5) + highb * db(3.0)

    # ---- level: fights loud, talking clearly under the voice; then glue and a clean limiter
    y = comp(y, -14, 1.8, 0.02, 0.15, 0)
    fm = np.zeros(n, bool)
    for s in spans:
        fm[W + int(T(s["a"]) * SR):W + int(min(total, T(s["end"])) * SR)] = True
    fm[:W], fm[-W:] = fm[n0:n0 + W], fm[W:2 * W]
    lv = lambda z, mk: 20 * np.log10(np.sqrt((z[mk] ** 2).mean()) + 1e-9)
    gf, gt = -13.2 - lv(y, fm), -19.6 - lv(y, ~fm)
    g = uniform_filter1d(np.where(maximum_filter1d(fm.astype(float), int(0.02 * SR)) > 0, gf, gt), int(0.03 * SR), mode="wrap")
    y *= (10 ** (g / 20))[:, None]
    pk = maximum_filter1d(np.abs(y).max(1), int(0.006 * SR))
    lim = np.minimum(1, 0.93 / np.maximum(pk, 1e-6))
    lim = uniform_filter1d(-maximum_filter1d(-lim, int(0.006 * SR)), int(0.006 * SR))
    y *= lim[:, None]
    y = np.clip(y, -0.98, 0.98)

    # ---- final mix: voice + music, the voice always at least 10 dB over the music where speech lives (300-4000 Hz)
    MUS = 0.6
    bp = butter(4, [300, 4000], "band", fs=SR, output="sos")
    vb, yb = sosfiltfilt(bp, v), sosfiltfilt(bp, y.mean(1)) * MUS
    extra = np.zeros(n)
    for i, j, w, _ in said:
        mk = np.zeros(n, bool)
        for x in w:
            mk[W + int(x["start"] * SR):W + int(x["end"] * SR)] = True
        r = 20 * np.log10(np.sqrt((vb[mk] ** 2).mean()) + 1e-9) - 20 * np.log10(np.sqrt((yb[mk] ** 2).mean()) + 1e-9)
        d = float(np.clip(10 - r, 0, 8))
        extra[W + i:W + j] = d
        print(f"line {' '.join(x['text'] for x in w)[:32]:34s} over the music by {r:.1f} dB, music down {d:.1f} more")
    extra[:W], extra[-W:] = extra[n0:n0 + W], extra[W:2 * W]
    extra = uniform_filter1d(extra, int(0.16 * SR))
    y = y * (10 ** (-extra / 20))[:, None]
    mix = y * MUS + v[:, None]

    def lufs(z):  # integrated loudness, ITU-R BS.1770 (gated)
        k1 = np.array([[1.5308412300498355, -2.6509799951536985, 1.1690790799210682, 1.0, -1.6636551132560204, 0.7125954280732254]])
        k2 = np.array([[1.0, -2.0, 1.0, 1.0, -1.9891696736297957, 0.9891990357870394]])
        q = (sosfilt(k2, sosfilt(k1, z, axis=0), axis=0) ** 2).sum(1)
        cs = np.concatenate([[0], np.cumsum(q)])
        bl, hop = int(0.4 * SR), int(0.1 * SR)
        st = np.arange(0, len(q) - bl, hop)
        p = (cs[st + bl] - cs[st]) / bl
        L = -0.691 + 10 * np.log10(p + 1e-12)
        p1 = p[L > -70]
        g1 = -0.691 + 10 * np.log10(p1.mean()) - 10
        return -0.691 + 10 * np.log10(p[L > g1].mean())

    def limit(z, top):
        up = np.abs(resample_poly(z, 4, 1, axis=0)).max(1)[:4 * len(z)].reshape(-1, 4).max(1)
        w_ = int(0.005 * SR) | 1
        gn = np.minimum(1, top / np.maximum(maximum_filter1d(up, 2 * w_ + 1), 1e-6))
        return z * uniform_filter1d(-maximum_filter1d(-gn, w_), w_)[:, None], gn

    for _ in range(3):  # -14 LUFS is what YouTube plays at
        mix = mix * 10 ** ((-14.0 - lufs(mix[W:W + n0])) / 20)
        mix, gn = limit(mix, 0.87)
    out = mix[W:W + n0]
    sf.write(f"public/mix-{slug}.wav", out, SR, subtype="PCM_24")
    sf.write(f"public/music-{slug}.wav", y[W:W + n0], SR, subtype="PCM_16")
    print("final mix", round(lufs(out), 1), "LUFS, peak", round(float(np.abs(out).max()), 2), "limiter over 1 dB", round(float((gn < 0.89).mean() * 100), 2), "% of the time")
    y, fm, n = y[W:W + n0], fm[W:W + n0], n0
    if "--stems" in sys.argv:
        d = sys.argv[sys.argv.index("--stems") + 1]
        os.makedirs(d, exist_ok=True)
        for k, s_ in stems.items():
            sf.write(f"{d}/{k}.wav", fold(s_) * 0.5, SR)
    print(f"{slug}: {total:.2f} s, {N} beats, fights at", [(s["a"], round(s["z"], 1)) for s in spans])
    print("chords", " ".join(f"{c}" for c in chord[::2]))
    print("fight level", round(lv(y, fm), 1), "talk level", round(lv(y, ~fm), 1), "limiter works", round(float((lim < 0.9).mean() * 100), 1), "% of the time, max", round(float(20 * np.log10(lim.min())), 1), "dB")


main()
