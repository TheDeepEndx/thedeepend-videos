"""Score a countryball video: an original hard-beat battle track (phonk style) written to its timing, with real sword hits.

Why this style: reports/Countryball battle music and sword sounds.md (the biggest countryball Shorts run on phonk, and the owner
likes the beat of the reference song). Nothing here is taken from that song: own chords, own tune.

Reads src/countryball/<slug>-timing.json (+ the gapped voice) and writes public/music-<slug>.wav (music and swords, no voice)
and public/mix-<slug>.wav (voices levelled + music, mastered: this is what the video plays):
  * fights: kick on every beat, clean deep bass that breathes between the kicks, clap, one hook that starts again with every
    fight, played by the instrument of the country that attacks; every fight adds a layer, the last one has the choir;
  * talking: the same song held back; the speaker's own instrument answers in the gaps between the words;
  * the last 3/4 beat before every fight is silent, then the first clash and the full beat land together;
  * every clash is a recording of two real blades (music-kit/blades/), its loudest sample exactly on the clash time.
No sirens, risers, swooshes or distortion. No anvil.

Usage: python3 scripts/score_cb_music.py <slug> [--stems DIR]
countryball-configs/<slug>.json needs
  "score": {"hook": "steppe" | "legion" | "crown", "key": 0,          hook = tune + chords; key = semitones up or down (-3 to 3)
            "leads": {"MON": "erhu", "JPN": "shamisen"},     instrument per speaker (see LEADS)
            "tunes": {"JPN": "b"},                           "b" = the hook in the second country's scale
            "by": {"KOREA": "MON", "STORM": "JPN"},          who attacks in each duel
            "drone": {"MON": "throat"},                      "throat" (Mongol throat singing) or "horn" under that speaker
            "blades": "katana" | "gladius", "dip_lines": [3], "seed": 1}
"""
import json, os, sys
import numpy as np
import soundfile as sf
from scipy.ndimage import maximum_filter1d, uniform_filter1d
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt, sosfiltfilt

SR = 44100
KIT = "music-kit"
P = (25.123 - 13.868) / 24  # one beat (127.9 bpm), the beat the pictures are cut to

kit = {**json.load(open(f"{KIT}/kit.json")), **json.load(open(f"{KIT}/world/world.json"))}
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
        y = sf.read(f"{KIT}/{x['file']}", always_2d=True)[0].astype(np.float32)
        _wav[x["file"]] = np.repeat(y, 2, 1) if y.shape[1] == 1 else y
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

    def play(self, bus, inst, t, vel=1.0, midi=None, dur=None, gain=1.0, pan=0.0, human=0.004, rel=0.09, att=0.0, tune=0.0, which=None, slide=0.0):
        """Place a recording so its HIT is at time t."""
        x = kit[inst][which % len(kit[inst])] if which is not None else self.pick(inst, midi)
        y = wav(x)
        on = x["onset"]
        ratio = 2 ** (((midi - x["midi"]) if midi is not None else tune) / 12)
        if abs(ratio - 1) > 1e-4 or slide:
            n = int(len(y) / ratio)
            p = np.arange(n) * ratio
            if slide:  # the bow arrives from below, like a horse fiddle
                q = np.maximum(0, np.arange(n) / SR - on / ratio)
                p = np.cumsum(ratio * 2 ** (-slide * np.exp(-q / 0.045) / 12))
                p -= p[min(n - 1, int(on / ratio * SR))] - on * SR
                p = np.clip(p, 0, len(y) - 2)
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


# ---------------------------------------------------------------- the songs
# hook: 4 bars of (16th step, length in 16ths, semitones above the tonic); "a" = first country's scale, "b" = the second's
SONGS = {
    "steppe": {  # E minor. a = Mongolian five-note scale, galloping 3-3-2; b = the same ride in a Japanese scale
        "tonic": 40, "bass": [28, 36, 31, 38], "chords": [(0, 3, 7), (8, 12, 15), (3, 7, 10), (10, 14, 17)],
        "a": [[(0, 3, 0), (3, 3, 0), (6, 2, 3), (8, 3, 5), (11, 3, 3), (14, 2, 0)], [(0, 3, 3), (3, 3, 3), (6, 2, 5), (8, 4, 7), (12, 4, 5)],
              [(0, 3, 7), (3, 3, 7), (6, 2, 10), (8, 3, 7), (11, 3, 5), (14, 2, 3)], [(0, 3, 5), (3, 3, 5), (6, 2, 3), (8, 4, -2), (12, 4, 2)]],
        "b": [[(0, 3, 0), (3, 3, 0), (6, 2, 2), (8, 3, 3), (11, 3, 2), (14, 2, 0)], [(0, 3, 8), (3, 3, 8), (6, 2, 7), (8, 4, 3), (12, 4, 0)],
              [(0, 3, 7), (3, 3, 7), (6, 2, 8), (8, 3, 7), (11, 3, 3), (14, 2, 2)], [(0, 3, 2), (3, 3, 2), (6, 2, 3), (8, 4, 2), (12, 4, -2)]]},
    "legion": {  # D minor. a = a marching legion; b = the answer from the south
        "tonic": 38, "bass": [38, 34, 29, 33], "chords": [(0, 3, 7), (8, 12, 15), (3, 7, 10), (7, 11, 14)],
        "a": [[(0, 4, 0), (4, 2, 0), (6, 2, 3), (8, 4, 7), (12, 2, 5), (14, 2, 3)], [(0, 4, 8), (4, 2, 8), (6, 2, 7), (8, 4, 3), (12, 4, 5)],
              [(0, 4, 7), (4, 2, 7), (6, 2, 10), (8, 4, 7), (12, 2, 5), (14, 2, 3)], [(0, 4, 2), (4, 2, 2), (6, 2, 3), (8, 4, 5), (12, 4, -1)]],
        "b": [[(0, 4, 7), (4, 1, 7), (5, 1, 8), (6, 2, 7), (8, 4, 5), (12, 2, 3), (14, 2, 5)], [(0, 4, 3), (4, 1, 3), (5, 1, 5), (6, 2, 7), (8, 4, 8), (12, 4, 7)],
              [(0, 4, 7), (4, 1, 7), (5, 1, 8), (6, 2, 7), (8, 4, 3), (12, 2, 2), (14, 2, 3)], [(0, 4, 2), (4, 1, 2), (5, 1, 3), (6, 2, 2), (8, 4, 5), (12, 4, -1)]]},
    "crown": {  # C minor. a = a royal march; b = the answer from the Balkans and Anatolia
        "tonic": 36, "bass": [36, 29, 32, 31], "chords": [(0, 3, 7), (5, 8, 12), (8, 12, 15), (7, 11, 14)],
        "a": [[(0, 3, 0), (3, 1, 0), (4, 2, 3), (6, 2, 0), (8, 4, 7), (12, 4, 5)], [(0, 3, 8), (3, 1, 8), (4, 2, 7), (6, 2, 5), (8, 4, 8), (12, 4, 5)],
              [(0, 3, 12), (3, 1, 12), (4, 2, 10), (6, 2, 8), (8, 4, 7), (12, 4, 3)], [(0, 3, 2), (3, 1, 2), (4, 2, 5), (6, 2, 3), (8, 4, 2), (12, 4, -1)]],
        "b": [[(0, 2, 7), (2, 1, 8), (3, 1, 7), (4, 2, 5), (6, 2, 7), (8, 4, 3), (12, 4, 0)], [(0, 2, 8), (2, 1, 10), (3, 1, 8), (4, 2, 7), (6, 2, 8), (8, 4, 5), (12, 4, 3)],
              [(0, 2, 12), (2, 1, 14), (3, 1, 12), (4, 2, 10), (6, 2, 8), (8, 4, 7), (12, 4, 8)], [(0, 2, 7), (2, 1, 8), (3, 1, 7), (4, 2, 5), (6, 2, 2), (8, 4, -1), (12, 4, 2)]]},
}
# instrument: (long notes, short notes, octave above the tonic, level, slide in semitones, repeats fast notes)
LEADS = {
    "erhu": ("erhu_sus", "erhu_stac", 24, 1.0, 1.6, False), "shamisen": ("shamisen", "shamisen", 24, 1.05, 0, True), "koto": ("koto", "koto", 24, 1.0, 0, True),
    "lute": ("lute", "lute", 24, 1.05, 0, True), "horn": ("warhorn_sus", "warhorn_stab", 12, 1.0, 0, False), "shakuhachi": ("shakuhachi", "shakuhachi", 24, 0.9, 0.8, False),
    "trumpet": ("trumpet_sus", "trumpet_stac", 24, 0.9, 0, False), "strings": ("violin_sus", "violin_spic", 36, 0.9, 0, False), "choir": ("choir", "choir", 24, 0.9, 0, False),
}


db = lambda v_: 10 ** (v_ / 20)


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


def main():
    slug = sys.argv[1]
    cfg = json.load(open(f"countryball-configs/{slug}.json")).get("score", {})
    tm = json.load(open(f"src/countryball/{slug}-timing.json"))
    lines, words, duels = tm["lines"], tm["words"], tm["duels"]
    total = lines[-1]["end"]
    N = int(round(total / P))
    key = cfg.get("key", 0)
    song = cfg.get("song") or SONGS[cfg.get("hook", "legion")]  # "song": a new one written in the config, same shape as SONGS
    speakers = [l["speaker"] for l in lines if l["speaker"] != "END"]
    first = speakers[0]
    second = next((s for s in speakers if s != first), first)
    leads = {first: "horn", second: "lute", **cfg.get("leads", {})}
    tunes = {second: "b", **cfg.get("tunes", {})}
    by, drones = cfg.get("by", {}), cfg.get("drone", {})
    mx = Mix(total, cfg.get("seed", 1))
    R = mx.rng
    dips = set(cfg.get("dip_lines", []))
    TON = song["tonic"] + key
    T = lambda b: b * P
    S = P / 4

    # ---- the plan, in beats: spans = fights with no talking in between; duel starts restart the song
    fights = [[d["start"] + c for c in d["clashes"]] for d in duels] + [[lines[-1]["start"] + c for c in tm["endClashes"]]]
    who = [by.get(d["name"], first) for d in duels] + ["ALL"]
    clashes = sorted(c for f in fights for c in f)
    spans = []
    for f, w in zip(fights, who):
        a, z = round(f[0] / P), f[-1] / P
        talk = spans and any(l["speaker"] != "END" and spans[-1]["z"] * P < l["start"] + 0.4 < a * P for l in lines)
        if spans and not talk:
            spans[-1]["z"] = z
            spans[-1]["duels"].append((a, z, w))
        else:
            spans.append({"a": a, "z": z, "duels": [(a, z, w)]})
    spans[-1]["final"] = True
    for k, s in enumerate(spans):
        s["k"], s["end"] = k, (int(np.floor(s["z"])) + 1 if s.get("final") else int(np.ceil(s["z"] + 0.6)))
    if cfg.get("bed") == "ww2":
        return owner_song(slug, cfg, tm, fights, spans, total)
    fight = np.zeros(N, bool)
    seg = [None] * N  # (span, duel, beat inside the duel's own count, beats until the next duel)
    for s in spans:
        for j, (a, z, w) in enumerate(s["duels"]):
            e = s["duels"][j + 1][0] if j + 1 < len(s["duels"]) else s["end"]
            for b in range(a, min(N, e)):
                fight[b], seg[b] = True, (s, w, b - a, e - b, j)
    on_clash = lambda t: any(abs(t - c) < 0.06 for c in clashes)

    def talking(t, before=0.10, after=0.16):
        return any(w["start"] - before < t < w["end"] + after for w in words)

    def line_at(t):
        return next((i for i, l in enumerate(lines) if l["start"] - 1e-3 <= t < l["end"]), len(lines) - 1)

    # a deadpan line stands almost alone; the band comes back half a beat after its last word, never later
    hush = {}
    for i in dips:
        w = [x["end"] for x in words if lines[i]["start"] - 0.05 <= x["start"] < lines[i]["end"]]
        hush[i] = float(np.ceil((max(w) + 0.12) / P * 2) / 2 * P) if w else lines[i]["end"]
    quiet = lambda i, t: i in hush and t < hush[i] - 1e-3

    # ---- machine sounds, all clean
    def st(y):
        return np.repeat(np.asarray(y, np.float32)[:, None], 2, 1)

    def env(n, a, d):
        x = np.arange(n) / SR
        return np.minimum(1, x / a) * np.exp(-x / d) * np.minimum(1, (n / SR - x) / 0.02)

    kicks, sung = [], []

    def kick(t, g=1.0, soft=False):
        n = int(0.34 * SR)
        x = np.arange(n) / SR
        ph = 2 * np.pi * np.cumsum(49 + 135 * np.exp(-x / 0.020) + (0 if soft else 700 * np.exp(-x / 0.0022))) / SR
        y = np.tanh(1.35 * np.sin(ph) * np.exp(-x / 0.12)) * np.minimum(1, x / 0.0006) * np.minimum(1, (0.34 - x) / 0.05)
        mx.add("kick", st(y), t, g)
        kicks.append((t, g))
        if not soft:
            m = int(0.012 * SR)
            c = sosfilt(butter(2, [1800, 7000], "band", fs=SR, output="sos"), R.normal(size=m)) * np.exp(-np.arange(m) / SR / 0.0022)
            mx.add("click", st(c * 0.35), t, g)

    def bass(t, dur, m, g=1.0):
        n = int((dur + 0.03) * SR)
        x = np.arange(n) / SR
        f = 440 * 2 ** ((m - 69) / 12)
        y = sum(h * np.sin(2 * np.pi * f * k * x) for k, h in ((1, 1.0), (2, 0.36), (3, 0.20), (4, 0.11), (5, 0.06)))
        mx.add("bass", st(y * np.minimum(1, x / 0.008) * np.minimum(1, np.maximum(0, (dur + 0.03 - x)) / 0.03)), t, g)

    def bell(t, m, g=1.0, bus="bell", decay=0.22, pan=0.0):
        """The cowbell voice of the style: two square-ish tones a fifth apart, struck."""
        n = int(0.55 * SR)
        x = np.arange(n) / SR
        f = 440 * 2 ** ((m - 69) / 12)
        y = np.zeros(n)
        for r, a in ((1.0, 1.0), (1.4983, 0.62)):
            for h in range(1, 16, 2):
                if f * r * h < 9000:
                    y += a / h ** 1.15 * np.sin(2 * np.pi * f * r * h * x + 0.7 * h)
        y *= (0.55 * np.exp(-x / 0.028) + 0.45 * np.exp(-x / decay)) * np.minimum(1, x / 0.0012) * np.minimum(1, (0.55 - x) / 0.05)
        mx.add(bus, st(y * 0.3), t, g, pan)

    def clap(t, g=1.0):
        n = int(0.24 * SR)
        x = np.arange(n) / SR
        e = sum(np.where(x >= d, np.exp(-np.maximum(0, x - d) / 0.006), 0) for d in (0.0, 0.010, 0.019)) * 0.5 + np.where(x >= 0.026, np.exp(-np.maximum(0, x - 0.026) / 0.055), 0)
        for ch, p in ((0, -0.35), (1, 0.35)):
            y = sosfilt(butter(2, [950, 5200], "band", fs=SR, output="sos"), R.normal(size=n)) * e * np.minimum(1, (0.24 - x) / 0.03)
            mx.add("clap", st(y * 0.5), t, g, p)
        mx.play("clap", "snare", t, 0.95, gain=0.55 * g, human=0)

    def hat(t, g=1.0, d=0.030, pan=0.2):
        n = int((d * 6 + 0.02) * SR)
        y = sosfilt(butter(3, 7500, "high", fs=SR, output="sos"), R.normal(size=n)) * env(n, 0.0008, d)
        mx.add("hats", st(y * 0.4), t, g, pan)

    def tune(who_, bar, b0, beats, k, g=1.0, final=False):
        """Play one bar of the hook at beat b0 with the instrument of the country that attacks."""
        names = [first, second] if who_ == "ALL" else [who_]
        for i, w in enumerate(names):
            long_, short, up, lev, slide, rolls = LEADS[leads.get(w, "horn")]
            notes = song[tunes.get(first if who_ == "ALL" else w, "a")][bar]
            for step, ln, sm in notes:
                if step >= beats * 4 - 0.01:
                    continue
                t, m, acc = T(b0) + step * S, TON + up + sm, 1.0 if step % 4 == 0 else (0.72 if step % 4 == 3 else 0.55)
                d = min(ln, beats * 4 - step) * S
                sung.append((round(t, 3), round(d, 3), m, w))
                ins = long_ if ln >= 2 else short
                pan = (-0.18, 0.18)[i] if len(names) > 1 else 0.0
                mx.play("lead", ins, t, acc, m, dur=d * 0.94, gain=lev * g, pan=pan, human=0.003, rel=0.06, slide=slide if step in (0, 8) else 0)
                if k >= 1:  # a second player, a hair later and slightly out of tune: a group, not one sample
                    mx.play("lead2", ins, t + 0.013, acc * 0.9, m + 0.06, dur=d * 0.94, gain=lev * g * 0.6, pan=-0.6, human=0.004, rel=0.06)
                    mx.play("lead2", ins, t + 0.019, acc * 0.9, m - 0.06, dur=d * 0.94, gain=lev * g * 0.6, pan=0.6, human=0.004, rel=0.06)
                if rolls and ln >= 3:  # plucked strings keep a long note alive by striking it again
                    for q in range(2, ln, 2):
                        mx.play("lead", short, t + q * S, 0.36, m, dur=S * 1.8, gain=lev * g, pan=pan, human=0.003, rel=0.05)
                bell(t, TON + 36 + sm if TON + 36 + sm < 90 else TON + 24 + sm, acc * g)
                if final:
                    mx.play("choir", "choir", t, 1.0, TON + 24 + sm, dur=d * 0.95, gain=0.8, att=0.01, rel=0.1, human=0)

    # ---------------------------------------------------------------- fights
    for b in range(N):
        if not fight[b]:
            continue
        s, w, q, left, j = seg[b]
        k, final = s["k"], s.get("final", False)
        lvl = min(3, k + (j > 0)) if not final else 3
        t = T(b)
        bar = (q // 4) % 4
        if final and q >= 3:
            bar = 3  # turn round to the start of the video
        # the last beat before the next duel of the same run holds its breath for half a beat
        breath = left == 1 and j + 1 < len(s["duels"])
        clash = on_clash(t)
        kick(t, 1.0)
        mx.play("beat", "taiko_big", t, 1.0 if q % 2 == 0 else 0.85, gain=1.0, human=0)
        mx.play("beat", "tenor", t, 0.9, gain=0.7, human=0)
        root = song["bass"][bar] + key
        bass(t, P * (0.5 if breath else 1.0), root, 1.0)
        if not breath and q % 4 == 3:
            bass(t + 3 * S, S * 0.9, root + 12, 0.55)
        if q % 2 == 1 and not clash:
            clap(t, 1.0)
        if not breath:
            hat(t + 2 * S, 0.5, 0.040 if lvl >= 2 else 0.026)
        hat(t, 0.8, 0.022, -0.15)
        if lvl >= 1:  # the gallop: two soft strokes into the next beat
            if not breath:
                mx.play("gallop", "frame", t + 2 * S, 0.40, gain=0.45, pan=0.3)
                mx.play("gallop", "tenor_soft", t + 3 * S, 0.65, gain=0.8, pan=-0.3)
            if q % 2 == 0:
                mx.play("stab", "warhorn_stab", t, 1.0, root + 12 if root < 36 else root, dur=0.26, gain=0.9, human=0)
                mx.play("stab", "trombone_stac", t, 0.95, root + 24 if root < 36 else root + 12, dur=0.24, gain=0.5, pan=0.12, human=0)
        if lvl >= 2 and q % 4 == 0:
            c = song["chords"][bar]
            for i, iv in enumerate(c):
                n_ = min(4, left)
                mx.play("choir", "choir", t, 0.7, TON + 12 + iv, dur=n_ * P * 0.96, gain=0.42, pan=(-0.3, 0.3, 0)[i], att=0.03, rel=0.15, human=0)
        if q % 4 == 0:
            tune(w, bar, b, min(4, left) - (0.5 if j + 1 < len(s["duels"]) and left <= 4 else 0), k, 1.0, final)
        if final and q == 3:
            tune(w, 3, b, max(1, s["end"] - b), k, 1.0, True)
    for s in spans:  # drones under a country's own fights
        for a, z, w in s["duels"]:
            for sp in ([first, second] if w == "ALL" else [w]):
                if drones.get(sp) == "throat":
                    d = (z - a) * P + 0.3
                    mx.play("drone", "throat_low", T(a), 1.0, TON, dur=d, gain=1.0, att=0.02, rel=0.2, human=0)
                    mx.play("drone", "throat_high", T(a), 1.0, TON + 12, dur=min(d, 3.4), gain=0.45, att=0.05, rel=0.3, human=0)
                elif drones.get(sp) == "horn":
                    for m, g in ((TON, 0.8), (TON + 7, 0.6)):
                        mx.play("drone", "warhorn_sus", T(a), 1.0, m, dur=min(2.6, (z - a) * P), gain=g, att=0.0, rel=0.35, human=0)

    # ---------------------------------------------------------------- talking: the same song, held back
    prev = 0
    for s in spans:
        a0, a1 = prev, s["a"]
        L = a1 - a0
        for b in range(a0, a1):
            t, back, i = T(b), a1 - b, line_at(T(b + 0.5))
            sp = lines[i]["speaker"]
            if quiet(i, t):
                continue
            deg = [0, 0, 1, 1][((back - 1) // 4) % 4] if back > 4 else 3
            root = song["bass"][deg] + key
            opening = s["k"] == 0
            if opening or (back - 1) % 2 == 1 or s.get("final") or i in dips:
                kick(t, 0.60 if opening or s.get("final") else 0.5, soft=True)
            if (back - 1) % 2 == 1 or b == a0 or (i in dips and quiet(i, t - P)):
                bass(t, P * 1.9 if back >= 2 else P, root, 0.42)
            if opening or s.get("final") or i in dips:
                hat(t + 2 * S, 0.30, 0.022)
        # the hook, whispered by the speaker's instrument, only where nobody talks
        for b in range(a0, a1 - 1):
            i = line_at(T(b + 0.5))
            sp = lines[i]["speaker"] if lines[i]["speaker"] != "END" else second
            long_, short, up, lev, slide, rolls = LEADS[leads.get(sp, "horn")]
            back = a1 - b
            bar = ((b - a0) // 4) % 2
            for step, ln, sm in song[tunes.get(sp, "a")][bar]:
                if step // 4 != (b - a0) % 4:
                    continue
                t = T(b) + (step % 4) * S
                if quiet(i, t) or talking(t) or talking(t + 0.12):
                    continue
                mx.play("reply", long_ if ln >= 2 else short, t, 0.8, TON + up + sm, dur=ln * S * 0.94, gain=lev, human=0.004, rel=0.08, slide=slide if step in (0, 8) else 0)
        prev = s["end"]
    for b in range(prev, N):  # after the winning blow: the pulse and the turn of the tune lead straight back into the first frame
        t = T(b)
        kick(t, 0.6, soft=True)
        hat(t + 2 * S, 0.3, 0.022)
        bass(t, P * 0.95, song["bass"][3] + key, 0.45)
        ins, short, up, lev, slide, _ = LEADS[leads.get(first, "horn")]
        for step, ln, sm in song[tunes.get(first, "a")][3]:
            if step // 4 == (b - N) % 4:
                mx.play("reply", ins if ln >= 2 else short, t + (step % 4) * S, 0.85, TON + up + sm, dur=ln * S * 0.94, gain=lev, human=0.004, rel=0.08)
    # each speaker's drone under the line; the deadpan line keeps only a breath of flute
    for i, l in enumerate(lines[:-1]):
        nxt = min([s["a"] * P for s in spans if s["a"] * P > l["start"] + 0.2] + [l["end"]])
        d = min(l["end"], nxt) - l["start"]
        sp = l["speaker"]
        if i in dips:
            mx.play("reply", "shakuhachi" if leads.get(sp) in ("shamisen", "koto") else LEADS[leads.get(sp, "horn")][0], l["start"], 0.6, TON + 24 + 7, dur=min(2.2, d, hush[i] - l["start"]), gain=0.45, att=0.15, rel=0.4, human=0)
            mx.play("drum", "taiko_big", hush[i], 1.0, gain=1.0, human=0)
            d -= hush[i] - l["start"]
            l = {**l, "start": hush[i]}
            if d < 0.3:
                continue
        if drones.get(sp) == "throat":
            mx.play("bed", "throat_low", l["start"], 1.0, TON, dur=d, gain=0.8, att=0.05, rel=0.25, human=0)
        for ins, m, g in (("cello_sus", TON + 12, 0.5), ("bass_sus", TON, 0.45)):
            u = l["start"]
            while u < l["start"] + d - 0.2:
                n_ = min(4 * P * 2, l["start"] + d - u)
                mx.play("bed", ins, u, 0.5, near_kit(ins, m), dur=n_ + 0.05, gain=g, att=0.12, rel=0.25, human=0)
                u += n_
    # frame 0 of the video: one full hit, so the first instant already sounds like the fight (and catches the loop)
    kick(0.0, 1.0)
    bass(0.0, P * 0.9, song["bass"][0] + key, 0.8)
    mx.play("drum", "taiko_big", 0.0, 1.0, gain=1.0, human=0)
    mx.play("stab", "warhorn_stab", 0.0, 1.0, TON, dur=0.4, gain=1.0, human=0)
    for l in lines[:-1]:  # a low drum on the punch word of each line
        w = [x for x in words if l["start"] - 0.05 <= x["start"] < l["end"]]
        if w:
            t = T(round(w[-1]["start"] / P * 2) / 2)
            mx.play("drum", "taiko_big", t, 0.9, gain=0.75, human=0)
            kick(t, 0.7, soft=True)

    # ---------------------------------------------------------------- the swords: two real blades, loudest sample on the clash
    bl = json.load(open(f"{KIT}/blades/blades.json"))
    blades = bl[cfg.get("blades", "gladius")]
    read = lambda x: sf.read(f"{KIT}/blades/{x['file']}")[0]
    recent = []

    def steel(bus, x, t, tune_, g, pan=0.0, hp_=250, lp_=None, cut=None, fade=0.05):
        y = read(x)
        r = 2 ** (tune_ / 12)
        n = int(len(y) / r)
        y = np.interp(np.arange(n) * r, np.arange(len(y)), y)
        y = sosfiltfilt(butter(2, hp_, "high", fs=SR, output="sos"), y)
        if lp_:
            y = sosfiltfilt(butter(1, lp_, "low", fs=SR, output="sos"), y)
        h = int(np.argmax(np.abs(y)))
        if cut:
            e = np.ones(n)
            u = np.maximum(0, np.arange(n) - h) / SR
            e *= np.exp(-np.maximum(0, u - 0.03) / (cut / 4.6))
            y = y * e
        y /= np.abs(y).max()
        if bus == "blade" and not lp_:  # every take equally bright: a dull one would sound like a miss
            z = sosfiltfilt(butter(3, [2500, 9000], "band", fs=SR, output="sos"), y)[max(0, h - 200):h + 1760]
            y *= 10 ** (np.clip(-17.0 - 20 * np.log10(np.sqrt((z ** 2).mean()) + 1e-9), -5, 5) / 20)
        mx.add(bus, st(y), t - h / SR, g, pan)

    for f, w in zip(fights, who):
        for i, c in enumerate(f):
            last = i == len(f) - 1
            power = "heavy" if last or i == 0 or (i % 3 == 2) else ("light" if i % 4 == 3 else "medium")
            pool = [x for x in blades[power] if x["file"] not in recent[-7:]] or blades[power]
            x = pool[0] if last and w == "ALL" else pool[int(R.integers(len(pool)))]
            other = [z for z in blades["heavy"] + blades["medium"] if z["file"] not in recent[-7:] + [x["file"]]]
            z = other[int(R.integers(len(other)))]
            recent += [x["file"], z["file"]]
            lv_ = {"heavy": 0.0, "medium": -1.5, "light": -3.0}[power] + R.uniform(-0.7, 0.7) + (2.0 if last else 0)
            g = 10 ** (lv_ / 20)
            tn = {"heavy": -0.6, "medium": 0.0, "light": 0.6}[power] + R.uniform(-0.6, 0.6)
            pan = 0.12 * (1 if i % 2 else -1)
            steel("blade", x, c, tn, g, pan)
            if power != "light":
                steel("blade", z, c + R.uniform(0.008, 0.014), tn - (4.5 if last else R.uniform(2, 4)), g * (0.56 if power == "heavy" else 0.45), -pan * 2, lp_=7000)
                nxt = min([v - c for v in clashes if v > c + 0.05] + [9])
                to = ((TON % 12) - 9 + 6) % 12 - 6  # the ring sounds an A (40 cents flat): move it to the song's key note
                steel("ring", bl["ring"][int(R.integers(len(bl["ring"])))], c + 0.004, to + 0.4, g * (0.26 if last else 0.22 if power == "heavy" else 0.16), pan * 3, 1800, 8500, cut=1.1 if last else min(0.42, nxt))
            mx.play("knock", "rope", c, 1.0, gain=0.9 * g, human=0, tune=-3)
            if last or i == 0:
                mx.play("drum", "taiko_big", c, 1.0, gain=1.0, human=0)
            if last:
                mx.play("crash", "crash", c, 1.0, gain=0.6, human=0, which=0)
                bass(c, 0.5, song["bass"][0] + key, 0.5)

    # ---------------------------------------------------------------- mixing
    n, pad = mx.n, mx.pad
    M = n + 2 * pad
    tt = np.arange(M) / SR - pad / SR

    def hp(y, f, o=2):
        return sosfilt(butter(o, f, "high", fs=SR, output="sos"), y, axis=0)

    def lp(y, f, o=2):
        return sosfilt(butter(o, f, "low", fs=SR, output="sos"), y, axis=0)

    def bell_eq(y, f, q, db):
        A, w = 10 ** (db / 40), 2 * np.pi * f / SR
        al = np.sin(w) / (2 * q)
        a0 = 1 + al / A
        sos = np.array([[(1 + al * A) / a0, -2 * np.cos(w) / a0, (1 - al * A) / a0, 1, -2 * np.cos(w) / a0, (1 - al / A) / a0]])
        return sosfilt(sos, y, axis=0)

    B = {k_: v_.astype(np.float64) for k_, v_ in mx.bus.items()}
    fz = np.zeros(M, bool)
    for s in spans:
        fz[int(T(s["a"]) * SR) + pad:int(min(total, T(s["end"])) * SR) + pad] = True
    lev = lambda z, mk: 20 * np.log10(np.sqrt((z[mk] ** 2).mean()) + 1e-9)
    # the bass breathes: it dips under every kick and swells back before the next one
    pump = np.zeros(M)
    for t, g in kicks:
        i, j = int((t - 0.004) * SR) + pad, int((t + 0.30) * SR) + pad
        u = tt[i:j] - t
        pump[i:j] = np.maximum(pump[i:j], min(1, g) * np.where(u < 0, 1 + u / 0.004, np.clip(1 - (u - 0.03) / 0.20, 0, 1) ** 1.2))
    # everything steps back for a moment under each clash
    dk = np.zeros(M)
    for c in clashes:
        i, j = int((c - 0.008) * SR) + pad, int((c + 0.35) * SR) + pad
        u = tt[i:j] - c
        dk[i:j] = np.maximum(dk[i:j], np.where(u < 0, 1 + u / 0.008, np.exp(-np.maximum(0, u - 0.05) / 0.07)))
    air = butter(2, [2300, 6500], "band", fs=SR, output="sos")
    for k_ in B:
        if k_ in ("blade", "ring", "knock", "crash"):
            continue
        if k_ not in ("kick", "bass", "drum", "beat"):
            hi = sosfiltfilt(air, B[k_], axis=0)
            B[k_] = B[k_] - hi * (1 - db(-6 * dk))[:, None]
            B[k_] = B[k_] * db(-3.0 * dk - 1.5 * pump)[:, None]
    B["bass"] = lp(B["bass"], 900) * db(-9.0 * pump)[:, None]
    if "lead" in B:
        B["lead"] = bell_eq(bell_eq(hp(B["lead"], 170), 300, 0.9, -3.0), 2300, 0.8, cfg.get("bite", 1.5))
    if "lead2" in B:
        B["lead2"] = hp(B["lead2"], 350)
    B["bell"] = lp(hp(B["bell"], 420), 3200)  # a dull bell: nothing but the swords may sound like metal
    if "clap" in B:  # short fights can have a clash on every off-beat, then nobody claps
        B["clap"] = lp(hp(B["clap"], 220), 4000)
    B["beat"] = bell_eq(bell_eq(hp(B["beat"], 75), 200, 0.8, -5.0), 1500, 0.7, 5.0)
    B["stab"] = bell_eq(hp(B["stab"], 60), 260, 0.9, -4.0)
    B["drum"] = bell_eq(B["drum"], 220, 0.9, -4.0)
    for k_, f_, d_ in (("gallop", 110, -4.0), ("choir", 220, -3.0), ("drone", 90, -4.0), ("bed", 60, -5.0), ("reply", 200, -2.0)):
        if k_ in B:
            B[k_] = bell_eq(hp(B[k_], f_), 260, 0.9, d_)
    B["knock"] = lp(hp(B["knock"], 190), 1200)
    PLACE = {"kick": -16.0, "bass": -16.5, "click": -42.0, "beat": -20.5, "lead": -20.0, "lead2": -27.0, "bell": -26.5, "clap": -27.0, "hats": -36.0, "gallop": -30.0, "stab": -25.0,
             "choir": -26.5, "drone": -26.5, "drum": -25.0, "crash": -31.0}
    PLACE.update(cfg.get("levels", {}))
    for k_ in list(B):
        if k_ in PLACE:
            act_ = fz & (np.abs(B[k_]).max(1) > 1e-4) if k_ in ("drone", "choir", "lead", "lead2", "stab", "clap") else fz
            if act_.sum() > SR // 2:
                B[k_] *= db(PLACE[k_] - lev(B[k_], act_))
    tz = ~fz
    tz[:pad], tz[pad + n:] = False, False
    for k_, v_ in (("bed", -31.0), ("reply", -27.0)):
        if k_ in B:
            on_ = tz & (np.abs(B[k_]).max(1) > 1e-3)
            B[k_] *= db(v_ - lev(B[k_], on_))
    # a short room for the band, a hall only for the talking and the winning blow
    rg = np.random.default_rng(7)

    def room(rt, pre):
        ln = int(rt * 1.4 * SR)
        x = np.arange(ln) / SR
        ir = np.zeros((ln, 2))
        for lo, hi_, q_ in ((200, 900, 1.0), (900, 3500, 0.85), (3500, 9000, 0.55)):
            for ch in (0, 1):
                nz = sosfilt(butter(2, [lo, hi_], "band", fs=SR, output="sos"), rg.normal(size=ln))
                ir[:, ch] += nz / nz.std() * np.exp(-6.9 * x / (rt * q_))
        ir *= np.minimum(1, x / 0.004)[:, None]
        ir /= np.sqrt((ir ** 2).sum(0)).mean()
        return np.vstack([np.zeros((int(pre * SR), 2)), ir])

    conv = lambda z, ir: np.stack([fftconvolve(z[:, c], ir[:, c])[:len(z)] for c in (0, 1)], 1)
    near_ = {"lead": 0.16, "lead2": 0.2, "bell": 0.14, "clap": 0.12, "stab": 0.12, "gallop": 0.1, "choir": 0.22, "drone": 0.1, "hats": 0.05}
    far_ = {"reply": 0.30, "bed": 0.12, "crash": 0.10}
    wet = conv(hp(sum(B[k_] * g for k_, g in near_.items() if k_ in B), 250), room(0.75, 0.012)) + conv(hp(sum(B[k_] * g for k_, g in far_.items() if k_ in B), 250), room(1.9, 0.02))

    def fold(z):
        """Wrap what rings past the end back onto the start, so the loop has no seam."""
        o = z[pad:pad + n].copy()
        tail = z[pad + n:pad + n + pad]
        m = min(len(tail), n)
        o[:m] += tail[:m] * 0.8
        o[-pad:] += z[:pad]
        return o

    metal = {"blade", "ring", "knock"}
    y = fold(sum(B[k_] for k_ in B if k_ not in metal) + wet)
    # below 150 Hz everything sits in the middle, and the sides stay narrow, so a phone loses nothing
    mid, side = y.mean(1), (y[:, 0] - y[:, 1]) / 2
    side = sosfiltfilt(butter(2, 200, "high", fs=SR, output="sos"), side) * cfg.get("width", 0.8)
    y = np.stack([mid + side, mid - side], 1)

    # ---- silence before every fight: the band drops away for half a beat (a story fight grows out of the talk, so it is a held breath, not a cut)
    gate = np.ones(n)
    tn_ = np.arange(n) / SR
    for s in spans:
        a = T(s["a"])
        gate *= 1 - 0.9 * np.clip((tn_ - (a - 0.5 * P)) / 0.05, 0, 1) * (tn_ < a - 0.004)
    gate = uniform_filter1d(gate, int(0.004 * SR))
    y = y * gate[:, None]

    # ---- gentle tone: steer the fights towards the balance of the beat the owner liked (at most 3 dB, very smooth)
    fm = np.zeros(n, bool)
    for s in spans:
        fm[int(T(s["a"]) * SR):int(min(total, T(s["end"])) * SR)] = True
    cen = np.array([42, 85, 177, 354, 707, 1414, 2828, 5657, 11300])
    want = np.array([-7.0, -6.0, -11.0, -12.0, -10.5, -10.0, -11.5, -14.5, -18.5])
    F = np.abs(np.fft.rfft(y[fm].mean(1))) ** 2
    fr = np.fft.rfftfreq(int(fm.sum()), 1 / SR)
    have = np.array([10 * np.log10(F[(fr >= c / 1.414) & (fr < c * 1.414)].sum() / F.sum()) for c in cen])
    corr = np.clip(want - have, -4, 4)
    corr -= np.average(corr, weights=10 ** (want / 10))
    print("balance before", dict(zip(cen.tolist(), have.round(1).tolist())))
    print("tone correction dB", dict(zip(cen.tolist(), corr.round(1).tolist())))
    m_ = 1 << 14
    ff = np.fft.rfftfreq(m_, 1 / SR)
    h = np.roll(np.fft.irfft(10 ** (np.interp(np.log(np.maximum(ff, 10)), np.log(cen), corr) / 20)), m_ // 2) * np.hanning(m_)
    ext = np.vstack([y[-m_:], y, y[:m_]])
    y = np.stack([fftconvolve(ext[:, c], h, "same") for c in (0, 1)], 1)[m_:m_ + n] * gate[:, None]

    # ---- the swords go on top of the finished band: set by their peak, about 9 dB over the band where steel lives (2-6 kHz)
    steel_ = fold(B["blade"] + B["ring"] + B["knock"] * db(-9 - 20 * np.log10(np.abs(B["knock"]).max() + 1e-9)) + conv(hp(B["blade"] * 0.10, 400), room(0.4, 0.006)))
    bp2 = butter(3, [2000, 6000], "band", fs=SR, output="sos")
    yb2 = sosfiltfilt(bp2, y.mean(1))
    near = lambda z, c: 20 * np.log10(np.sqrt((z[int(c * SR):int((c + 0.06) * SR)] ** 2).mean()) + 1e-9)
    goal = cfg.get("steel", 10.0)
    band_ = float(np.median([near(yb2, c) for c in clashes]))
    d_ = np.array([near(sosfiltfilt(bp2, steel_.mean(1)), c) - 0.5 * near(yb2, c) - 0.5 * band_ for c in clashes])
    steel_ *= db(goal - float(np.median(d_)))
    d_ -= np.median(d_)
    fix = np.clip(np.where(d_ < -1.5, -1.5 - d_, np.where(d_ > 2.0, 2.0 - d_, 0)), -5, 6)
    gc = np.zeros(n)
    for c, f_ in zip(clashes, fix):
        gc[max(0, int((c - 0.012) * SR)):int((c + (1.5 if c == clashes[-1] else 0.9)) * SR)] = f_
    steel_ *= db(uniform_filter1d(gc, int(0.006 * SR)))[:, None]
    ov = [near(sosfiltfilt(bp2, steel_.mean(1)), c) - near(yb2, c) for c in clashes]
    print("swords over the band at 2-6 kHz: median", round(float(np.median(ov)), 1), "dB, weakest", round(float(min(ov)), 1), "strongest", round(float(max(ov)), 1))
    pk_ = np.quantile([np.abs(steel_[int((c - 0.003) * SR):int((c + 0.02) * SR)]).max() for c in clashes], 0.5)
    soft = 1.15 * pk_
    steel_ = np.where(np.abs(steel_) > soft, np.sign(steel_) * (soft + (1 - np.exp(-(np.abs(steel_) - soft) / (0.35 * soft))) * 0.35 * soft), steel_)

    master(slug, cfg, lines, words, total, n, y, steel_, fm, spans)
    if "--stems" in sys.argv:
        d = sys.argv[sys.argv.index("--stems") + 1]
        os.makedirs(d, exist_ok=True)
        for k_, s_ in {**B, "room": wet}.items():
            sf.write(f"{d}/{k_}.wav", fold(s_), SR)
        json.dump(sung, open(f"{d}/hook.json", "w"))
    print(f"{slug}: {total:.2f} s, {N} beats, fights", [[(a, round(z, 1), w) for a, z, w in s["duels"]] for s in spans])


def owner_song(slug, cfg, tm, fights, spans, total):
    """The owner's song (the one in the WW2 video), as build_cb_audio.py cut it to this video: its own clangs are the swords.
    Nothing is played on top. Fights at full weight, the talking parts lower, no tone changes."""
    y, sr = sf.read(f"public/song-{slug}.wav", always_2d=True)
    n = int(round(total * SR))
    y = np.pad(y, ((0, max(0, n - len(y))), (0, 0)))[:n]
    fm = np.zeros(n, bool)
    for f in fights:
        fm[int((f[0] - 0.012) * SR):int(min(total, f[-1] + 0.45) * SR)] = True
    cfg = {"fight": -1.0, "talk": 6.0, "lufs": -14.0, "release": 0.35, **cfg}
    print(f"{slug}: {total:.2f} s, the owner's song; song in the fights {lufs_mask(y, fm):.1f} LUFS, under the talking {lufs_mask(y, ~fm):.1f}")
    master(slug, cfg, tm["lines"], tm["words"], total, n, y, np.zeros_like(y), fm, spans if "bed" not in cfg else [])


def master(slug, cfg, lines, words, total, n, y, steel_, fm, spans):
    """Voices evened out, music set against them, loudness; writes public/mix-<slug>.wav and public/music-<slug>.wav."""
    T = lambda b: b * P
    # ---- the voices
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
        gdb = float(np.clip(-20.5 - 0.5 * (speech(seg) + 4 + lvv(seg)) + 4.0, -9, 12)) + cfg.get("boost", {}).get(l["speaker"], 0.0)
        vg[i:j] = gdb
        said.append((i, j, w, gdb))
        print(f"line {' '.join(x['text'] for x in w)[:32]:34s} voice {gdb:+.1f} dB, clearer by {lift:.1f} dB")
    for a_, b_ in zip([0] + [x[1] for x in said], [x[0] for x in said] + [n]):  # silence between lines keeps the nearest gain
        vg[a_:b_] = np.interp(np.arange(a_, b_), [a_, max(a_ + 1, b_)], [vg[a_ - 1] if a_ else (said[0][3] if said else 0), vg[b_] if b_ < n else vg[a_ - 1]]) if b_ > a_ else 0
    v = v * 10 ** (vg / 20)
    v = comp(np.stack([v, v], 1), -15, 2.2, 0.008, 0.10, 1.0)[:, 0]

    # from here on everything runs on the track laid end to start, so the loop point has no seam
    W = 2 * SR
    ring_ = lambda q_: np.concatenate([q_[-W:], q_, q_[:W]])
    y, v, metal_, n0, n = ring_(y), ring_(v), ring_(steel_), n, n + 2 * W
    fm = np.concatenate([fm[-W:], fm, fm[:W]])
    ve = np.sqrt(np.maximum(0, uniform_filter1d(v ** 2, int(0.05 * SR))))
    act = uniform_filter1d(maximum_filter1d((ve > 0.02).astype(float), int(0.30 * SR)), int(0.14 * SR))
    lowb = sosfiltfilt(butter(2, 200, "low", fs=SR, output="sos"), y, axis=0)
    y = lowb * db(-1.0 * act)[:, None] + (y - lowb) * db(-3.5 * act)[:, None]

    # ---- level against the voice: a fight is as loud as the talking (it feels bigger through bass and punch), talking beds sit low
    vl = lufs(np.stack([v, v], 1)[W:W + n0])
    seglv = lambda mk: lufs_mask(y, mk)
    gf, gt = vl + cfg.get("fight", 0.5) - seglv(fm), vl - cfg.get("talk", 6.0) - seglv(~fm)
    gl = np.where(fm, gf, gt)
    for s in spans:  # every fight a touch louder than the one before
        mk = np.zeros(n, bool)
        mk[W + int(T(s["a"]) * SR):W + int(min(total, T(s["end"])) * SR)] = True
        gl = np.where(mk, vl + cfg.get("fight", 0.5) + 0.35 * (s["k"] - (len(spans) - 1) / 2) - seglv(mk), gl)
    g = uniform_filter1d(ring_(gl[W:W + n0]), int(0.012 * SR), mode="wrap")
    if cfg.get("release"):  # down to the talking level over a third of a second instead of a step
        r_ = np.linspace(0, 1, int(cfg["release"] * SR))
        for i in np.where(fm[:-1] & ~fm[1:])[0]:
            m = min(len(r_), len(g) - i - 1)
            g[i + 1:i + 1 + m] = np.maximum(g[i + 1:i + 1 + m], (gf + (gt - gf) * r_)[:m])
    y *= db(g)[:, None]
    metal_ *= db(gf)
    y = comp(y, -11, 1.8, 0.018, 0.12, 0)

    # ---- the voice stays at least 10 dB over the music where speech lives (300-4000 Hz)
    bp = butter(4, [300, 4000], "band", fs=SR, output="sos")
    full = y + metal_
    vb, yb = sosfiltfilt(bp, v), sosfiltfilt(bp, full.mean(1))
    extra = np.zeros(n)
    for i, j, w, _ in said:
        mk = np.zeros(n, bool)
        for x in w:
            mk[W + int(x["start"] * SR):W + int(x["end"] * SR)] = True
        r = 20 * np.log10(np.sqrt((vb[mk] ** 2).mean()) + 1e-9) - 20 * np.log10(np.sqrt((yb[mk] ** 2).mean()) + 1e-9)
        d = float(np.clip(12 - r, 0, 9))
        extra[W + i:W + j] = d
        print(f"line {' '.join(x['text'] for x in w)[:32]:34s} over the music by {r:.1f} dB, music down {d:.1f} more")
    extra[:W], extra[-W:] = extra[n0:n0 + W], extra[W:2 * W]
    extra = uniform_filter1d(extra, int(0.12 * SR))
    full = full * db(-extra)[:, None]
    mix = full + v[:, None]
    for _ in range(3):
        mix = mix * 10 ** ((cfg.get("lufs", -13.5) - lufs(mix[W:W + n0])) / 20)
        mix, gn = limit(mix, 0.87)
    out = mix[W:W + n0]
    sf.write(f"public/mix-{slug}.wav", out, SR, subtype="PCM_24")
    alone = full[W:W + n0]
    alone = alone * 0.89 / max(0.89, np.abs(alone).max())
    sf.write(f"public/music-{slug}.wav", alone, SR, subtype="PCM_16")
    print("final mix", round(lufs(out), 1), "LUFS, peak", round(float(np.abs(out).max()), 2), "limiter over 1 dB", round(float((gn < 0.89).mean() * 100), 2), "% of the time, over 3 dB", round(float((gn < 0.708).mean() * 100), 2), "%")


def near_kit(ins, m):
    """The nearest octave this instrument was recorded in."""
    lo, hi = min(x["midi"] for x in kit[ins]) - 2, max(x["midi"] for x in kit[ins]) + 2
    while m < lo:
        m += 12
    while m > hi:
        m -= 12
    return m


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


def lufs_mask(z, mk):
    """Loudness of the parts of z marked in mk."""
    k1 = np.array([[1.5308412300498355, -2.6509799951536985, 1.1690790799210682, 1.0, -1.6636551132560204, 0.7125954280732254]])
    k2 = np.array([[1.0, -2.0, 1.0, 1.0, -1.9891696736297957, 0.9891990357870394]])
    q = (sosfilt(k2, sosfilt(k1, z, axis=0), axis=0) ** 2).sum(1)
    return -0.691 + 10 * np.log10(q[mk].mean() + 1e-12)


if __name__ == "__main__":
    main()
