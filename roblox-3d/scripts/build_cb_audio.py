"""Build a countryball video's soundtrack, gapped voice and timing from a config (any number of sword duels).

Rules (owner, Dec 22 2026): clear music, no swooshes, every sword clash on a clang of the music.
  * Talking and camera moves: a clean bar of the ORIGINAL song (19.027-20.903 s) looped; its one clang is
    swapped for the separated clean stem in a 0.22 s window.
  * Each duel: the ORIGINAL song from 12 ms before the fight's first clang (so its riser never plays) to just
    after the winning clang, fading out before the next clang. Every clang in that span is a sword clash.
  * Joins keep the bar (source jumps are whole bars); the first clang hides the groove -> fight join.
  * The voice gets silent gaps where the duels go.

Config (json):
  {"name": "ww1", "voice": "<original voice mp3>", "timing": "<original timing json>",
   "groups": [{"after_line": 2, "fights": ["SERBIA"], "pause": 0.5}, ...],  # duels after that line, in order;
                                                                   # pause = silent seconds before the first one (a joke or a reveal);
                                                                   # settle = silent seconds after the last one
   "fights": {"SERBIA": "A", ...},                                 # which fight section of the song
   "end_fight": "END"}                                             # the WHO WINS fight (last line)
Sections: A 13.868-16.218 (7 clashes), B 17.62-19.027 (4), C 21.371-22.778 (5), D 23.242-25.123 (5),
          END 15.275-17.151 (6). Short ones for a story with a lot of talking: T 17.62-18.548 (3), K 18.084-18.548 (2).
"score": {"bed": "ww2"} = the owner's song from the WW2 video (Dec 25 2026: "Change the music to the one we used for the ww2 video"):
  writes public/song-<name>.wav; then run score_cb_music.py, which mixes it with the voices. Every clash is a clang of the song.
Writes public/music-<name>.wav, public/vo-countryball/<name>.mp3, src/countryball/<name>-timing.json and
src/countryball/<name>-music.json.
Usage: python3 scripts/build_cb_audio.py <config.json>
"""
import json
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 44100
BED = "public/music-countryball.mp3"
STEM_CLEAN = "public/stems-countryball/clean.wav"
P = (25.123 - 13.868) / 24
BAR = 4 * P
G0 = 13.868
LOOP = (19.027, 19.027 + BAR)
LOOP_CLANG = 19.027
START_SRC = G0 + 12 * P
CLANGS = [
    13.868, 14.108, 14.342, 14.811, 15.275, 15.744, 16.218, 16.453, 16.687, 17.151,
    17.62, 18.084, 18.548, 19.027,
    21.371, 21.84, 22.309, 22.544, 22.778, 23.242, 23.482, 23.716, 24.185, 25.123,
]
SECTIONS = {"A": (13.868, 16.218), "B": (17.62, 19.027), "C": (21.371, 22.778), "D": (23.242, 25.123), "END": (15.275, 17.151), "T": (17.62, 18.548), "K": (18.084, 18.548)}
PRE, TAIL = 0.012, 0.32
LEAD = P
HOLD = 0.35
GAP = 0.55
XF_IN, XF_OUT = 0.010, 0.060
SCRATCH = "/tmp/claude-0/s/347558349664/scratchpad"


def clangs_in(a, b):
    return [c for c in CLANGS if a - 1e-6 <= c <= b + 1e-6]


def main(cfg_path, first_src=None):
    cfg = json.load(open(cfg_path))
    if first_src is not None:
        cfg["_src"] = first_src
    name = cfg["name"]
    orig = json.load(open(cfg["timing"]))
    words, lines = orig["words"], orig["lines"]

    def words_of(i):
        l = lines[i]
        return [w for w in words if l["start"] - 1e-6 <= w["start"] < l["end"] - 1e-6]

    def cut_after(i):
        return (max(w["end"] for w in words_of(i)) + min(w["start"] for w in words_of(i + 1))) / 2

    # The old song had to resume on the same beat of its bar; the original score (score_cb_music.py) only needs the beat, so
    # videos with a "score" block have no dead waits.
    GRID = P if cfg.get("score") else BAR

    cuts = [cut_after(g["after_line"]) for g in cfg["groups"]]
    p_end = max(w["end"] for w in words) + 0.25
    bounds = [0.0] + cuts + [p_end]

    bed = cfg.get("score", {}).get("bed")  # "ww2": the video plays the owner's song itself (score_cb_music.py only mixes it)
    music = []
    out = 0.0
    src = cfg.get("_src", START_SRC)

    def wrap(x):
        return LOOP[0] + ((x - LOOP[0]) % BAR)

    def groove_until(t_min, next_src):
        nonlocal out, src
        need = max(0.0, t_min - out)
        length = need + (((next_src - src) - need) % GRID)
        t = 0.0
        while t < length - 1e-9:
            e = min(LOOP[1], src + (length - t))
            music.append((out + t, src, e, "loop"))
            t += e - src
            src = e
            if src >= LOOP[1] - 1e-9:
                src = LOOP[0]
        out += length
        return out

    def fight(first, final):
        nonlocal out, src
        a = first - PRE
        later = [c for c in CLANGS if c > final + 1e-6]
        b = min(final + TAIL, (later[0] - 0.015 - XF_OUT) if later else final + TAIL)
        o_first = out + PRE
        music.append((out, a, b, "fight"))
        out += b - a
        src = wrap(b)
        return o_first, [c - first for c in clangs_in(first, final)]

    voice, duels = [], []
    v_out = 0.0
    for k, g in enumerate(cfg["groups"]):
        s0, s1 = bounds[k], bounds[k + 1]
        voice.append((v_out, s0, s1))
        t_min = v_out + (s1 - s0) + 0.1 + g.get("pause", 0) + LEAD - PRE
        for j, fname in enumerate(g["fights"]):
            first, final = SECTIONS[cfg["fights"][fname]]
            groove_until(t_min, first - PRE)
            o1, cl = fight(first, final)
            last = j == len(g["fights"]) - 1
            duels.append({"name": fname, "start": o1 - LEAD, "end": out + (HOLD if last else 0.2), "clashes": [LEAD + c for c in cl]})
            t_min = out + GAP + LEAD
        v_out = out + HOLD + g.get("settle", 0)
    s0, s1 = bounds[-2], bounds[-1]
    voice.append((v_out, s0, s1))
    first, final = SECTIONS[cfg.get("end_fight", "END")]
    groove_until(v_out + (s1 - s0) + LEAD - PRE, first - PRE)
    o1, cl = fight(first, final)
    t_end = o1 - LEAD
    end_clashes = [LEAD + c for c in cl]
    groove_until(out + 0.9, LOOP[0])
    total = out
    if bed and "_src" not in cfg:  # start the loop so that the first fight comes in on the right beat of the bar
        k0 = next(k for k, m in enumerate(music) if m[3] == "fight")
        return main(cfg_path, wrap(music[k0][1] - music[k0][0]))

    # ---- music ----
    song, sr = sf.read(BED, always_2d=True)
    clean, sr2 = sf.read(STEM_CLEAN, always_2d=True)
    assert sr == SR and sr2 == SR
    loop_src = song.copy()
    i, j = int((LOOP_CLANG - 0.02) * SR), int((LOOP_CLANG + 0.20) * SR)
    w = np.ones(j - i)
    fx = int(0.008 * SR)
    w[:fx] = np.linspace(0, 1, fx)
    w[-fx:] = np.linspace(1, 0, fx)
    loop_src[i:j] = song[i:j] * (1 - w[:, None]) + clean[i:j] * 10 ** (1.9 / 20) * w[:, None]
    n = int(round(total * SR)) + 1
    mix = np.zeros((n, 2))
    for k, (o, s0_, s1_, kind) in enumerate(music):
        prv = music[k - 1][3] if k > 0 else None
        nxt = music[k + 1][3] if k + 1 < len(music) else None
        xin = XF_IN if (kind == "fight" and prv == "loop") else (XF_OUT if (kind == "loop" and prv == "fight") else 0.006)
        xout = XF_IN if (kind == "loop" and nxt == "fight") else (XF_OUT if (kind == "fight" and nxt == "loop") else 0.006)
        buf = song if kind == "fight" else loop_src
        seg = buf[int(round(s0_ * SR)):int(round((s1_ + xout) * SR))].copy()
        ki, ko = int(xin * SR), int(xout * SR)
        if k > 0 and ki:
            seg[:ki] *= np.sqrt(np.linspace(0, 1, ki))[:, None]
        if nxt is not None and ko:
            seg[-ko:] *= np.sqrt(np.linspace(1, 0, ko))[:, None]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        if m > 0:
            mix[oi:oi + m] += seg[:m]
    fo = int((0.012 if bed else 0.25) * SR)  # the song runs straight into its own start when the Short loops
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = np.abs(mix).max()
    if peak > 0.98:
        mix *= 0.98 / peak
    sf.write(f"public/{'song' if bed else 'music'}-{name}.wav", mix, SR)

    # ---- voice ----
    v, vsr = sf.read(cfg["voice"], always_2d=True)
    vo = np.zeros((n, v.shape[1]))
    for o, a_, b_ in voice:
        seg = v[int(round(a_ * vsr)):int(round(b_ * vsr))]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        vo[oi:oi + m] += seg[:m]
    tmp = f"{SCRATCH}/{name}-vo.wav"
    sf.write(tmp, vo, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-nostdin", "-i", tmp, "-b:a", "160k", f"public/vo-countryball/{name}.mp3"], check=True)

    # ---- timing ----
    def shift(t):
        for o, a_, b_ in voice:
            if a_ - 1e-6 <= t <= b_ + 1e-6:
                return round(o + (t - a_), 3)
        raise ValueError(t)

    new_words = [{**w, "start": shift(w["start"]), "end": shift(w["end"])} for w in words]
    starts = []
    for i in range(len(lines) - 1):
        starts.append(shift(words_of(i)[0]["start"]) - 0.12)
    starts[0] = 0.0
    fight_starts = [d["start"] for d in duels] + [t_end]
    resumes = [d["end"] for d in duels]
    out_lines = []
    for i, l in enumerate(lines[:-1]):
        s = starts[i]
        e = starts[i + 1] if i + 1 < len(starts) else t_end
        for c in fight_starts:
            if s < c < e:
                e = c
        for r in resumes:
            # the first line after a duel gets the whole time from the end of the duel (its shot shows what was won)
            if r <= starts[i] + 0.12 and i > 0 and starts[i - 1] < r - 0.13:
                s = r
        out_lines.append({"start": round(s, 3), "end": round(e, 3), "speaker": l["speaker"]})
    out_lines.append({"start": round(t_end, 3), "end": round(total, 3), "speaker": "END"})
    for d in duels:
        d["start"], d["end"] = round(d["start"], 3), round(d["end"], 3)
        d["clashes"] = [round(c, 3) for c in d["clashes"]]
    timing = {"words": new_words, "lines": out_lines, "duels": duels, "endClashes": [round(c, 3) for c in end_clashes]}
    json.dump(timing, open(f"src/countryball/{name}-timing.json", "w"), indent=1)
    clashes = [d["start"] + c for d in duels for c in d["clashes"]] + [t_end + c for c in end_clashes]
    json.dump({"beat": P, "clashes": [round(c, 4) for c in clashes]}, open(f"src/countryball/{name}-music.json", "w"))
    print("total", round(total, 3))
    for d in duels:
        print(d["name"], d["start"], d["end"], d["clashes"])
    print("END", round(t_end, 3), timing["endClashes"])
    print([(x["start"], x["end"], x["speaker"]) for x in out_lines])


if __name__ == "__main__":
    main(sys.argv[1])
