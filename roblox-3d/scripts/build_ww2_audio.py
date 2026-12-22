"""Build the WW2 countryball soundtrack: clear music, no swooshes, every sword clash on a clang of the music.

The background music is the instrumental of the owner's reference video. It has its sword clangs on the beats of
its fight sections, risers ("swooshes") right before each fight section, and a siren-like build-up early on.
  * Talking and camera moves: a clean bar of the ORIGINAL song (19.027-20.903 s, 4 beats, no riser), looped.
    Its one clang (19.027) is swapped for the separated clean stem in a 0.2 s window, so the loop has no clang.
  * Fights: the ORIGINAL song, starting 12 ms before the fight's first clang (so its riser never plays) and
    ending before the next clang after the winning one. Every clang in a fight is a sword clash.
  * Every join keeps the bar (source jump is a whole number of bars) with a crossfade, so the beat never stumbles,
    and the groove runs straight into the fight music: the first clang hides the join.
  * The voice gets silent gaps where the fights go.

Writes public/music-ww2.wav, public/vo-countryball/ww2.mp3, src/countryball/ww2-timing.json and ww2-music.json.
Usage: python3 scripts/build_ww2_audio.py <original voice mp3> <original timing json>
"""
import json
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 44100
BED = "public/music-countryball.mp3"
STEM_CLEAN = "public/stems-countryball/clean.wav"
P = (25.123 - 13.868) / 24  # one beat
BAR = 4 * P
G0 = 13.868  # a beat of the song's grid; downbeats at G0 + k * BAR
LOOP = (19.027, 19.027 + BAR)  # clean bar of the original song, looped under talking
LOOP_CLANG = 19.027  # its one clang, swapped for the clean stem
START_SRC = G0 + 12 * P  # 19.496: the video starts on a downbeat of the loop
VO_TMP = "/tmp/claude-0/s/347558349664/scratchpad/ww2-vo.wav"

CLANGS = [
    13.868, 14.108, 14.342, 14.811, 15.275, 15.744, 16.218, 16.453, 16.687, 17.151,
    17.62, 18.084, 18.548, 19.027,
    21.371, 21.84, 22.309, 22.544, 22.778, 23.242, 23.482, 23.716, 24.185, 25.123,
]
# Fights: (name, first clang, winning clang). Every clang from first to winning is a clash.
FIGHTS = [
    ("POLAND", 13.868, 16.218),
    ("NETHERLANDS", 17.62, 19.027),
    ("BELGIUM", 21.371, 22.778),
    ("FRANCE", 23.242, 25.123),
]
END_FIGHT = (15.275, 17.151)  # Germany vs USA
PRE = 0.012  # fight music starts this long before its first clang
TAIL = 0.32  # and runs this long after the winning clang (less if another clang comes sooner)
LEAD = P  # the fight picture starts one beat before the first clash (entrance), over the groove
HOLD = 0.35  # the fight picture stays after its music ends (loser flies off, land floods)
GAP = 0.55  # at least this much groove between two fights, for the camera move
XF_IN = 0.010  # groove -> fight crossfade (hidden under the first clang)
XF_OUT = 0.060  # fight -> groove crossfade


def load_bed():
    y, sr = sf.read(BED, always_2d=True)
    assert sr == SR
    return y


def clangs_in(a, b):
    return [c for c in CLANGS if a - 1e-6 <= c <= b + 1e-6]


def main(vo_path, timing_path):
    orig = json.load(open(timing_path))
    words, lines = orig["words"], orig["lines"]

    def speech_end_before(t):
        return max(w["end"] for w in words if w["start"] < t)

    # Original voice cut points (original time): after "Will they?", after "Through the forest?", after "Oh no."
    p1 = (speech_end_before(lines[3]["start"]) + min(w["start"] for w in words if w["start"] >= lines[3]["start"])) / 2
    p3 = (speech_end_before(lines[7]["start"]) + min(w["start"] for w in words if w["start"] >= lines[7]["start"])) / 2
    p_end = speech_end_before(1e9) + 0.25

    music = []  # (out start, src start, src end, kind) kind: "loop" or "fight"
    out = 0.0
    src = START_SRC

    def wrap(x):
        """A source time inside the loop with the same place in the bar as x."""
        return LOOP[0] + ((x - LOOP[0]) % BAR)

    def groove_until(t_min, next_src):
        """Loop the clean bar from `out` until a time >= t_min at which the bar lines up with next_src."""
        nonlocal out, src
        need = max(0.0, t_min - out)
        length = need + (((next_src - src) - need) % BAR)
        t = 0.0
        while t < length - 1e-9:
            seg_end = min(LOOP[1], src + (length - t))
            music.append((out + t, src, seg_end, "loop"))
            t += seg_end - src
            src = seg_end
            if src >= LOOP[1] - 1e-9:
                src = LOOP[0]
        out += length
        return out

    def fight(first, final):
        """Original song from just before `first` to just after `final`; returns (out of first clang, clashes)."""
        nonlocal out, src
        a = first - PRE
        later = [c for c in CLANGS if c > final + 1e-6]
        b = min(final + TAIL, (later[0] - 0.015 - XF_OUT) if later else final + TAIL)  # fade done before the next clang
        o_first = out + PRE
        music.append((out, a, b, "fight"))
        out += b - a
        src = wrap(b)
        return o_first, [c - first for c in clangs_in(first, final)]

    voice = []  # (out start, orig start, orig end)
    duels = []

    # 1) lines 0-2, then GERMANY VS POLAND
    voice.append((0.0, 0.0, p1))
    name, f0, f1 = FIGHTS[0]
    groove_until(p1 + 0.1 + LEAD - PRE, f0 - PRE)
    o1, cl = fight(f0, f1)
    duels.append({"name": name, "start": o1 - LEAD, "end": out + HOLD, "clashes": [LEAD + c for c in cl]})
    # 2) lines 3-6, then NETHERLANDS, BELGIUM, FRANCE, with a little groove between them for the camera
    v2 = out + HOLD
    voice.append((v2, p1, p3))
    t_min = v2 + (p3 - p1) + 0.05 + LEAD - PRE
    for name, f0, f1 in FIGHTS[1:]:
        groove_until(t_min, f0 - PRE)
        o1, cl = fight(f0, f1)
        duels.append({"name": name, "start": o1 - LEAD, "end": out + (HOLD if name == "FRANCE" else 0.2), "clashes": [LEAD + c for c in cl]})
        t_min = out + GAP + LEAD
    # 3) lines 7-10, then the WHO WINS fight
    v3 = out + HOLD
    voice.append((v3, p3, p_end))
    groove_until(v3 + (p_end - p3) + LEAD - PRE, END_FIGHT[0] - PRE)
    o1, cl = fight(*END_FIGHT)
    t_end = o1 - LEAD
    end_clashes = [LEAD + c for c in cl]
    groove_until(out + 0.9, LOOP[0])  # groove under "WHO WINS?"
    total = out

    # ---- render the music ----
    bed = load_bed()
    clean, sr1 = sf.read(STEM_CLEAN, always_2d=True)
    assert sr1 == SR
    # the loop bar of the original song, with its one clang swapped for the clean stem
    loop_src = bed.copy()
    a, b = int((LOOP_CLANG - 0.02) * SR), int((LOOP_CLANG + 0.20) * SR)
    w = np.ones(b - a)  # weight of the clean stem: 1 inside the window, fading at its edges
    fx = int(0.008 * SR)
    w[:fx] = np.linspace(0, 1, fx)
    w[-fx:] = np.linspace(1, 0, fx)
    loop_src[a:b] = bed[a:b] * (1 - w[:, None]) + clean[a:b] * 10 ** (1.9 / 20) * w[:, None]
    n = int(round(total * SR)) + 1
    mix = np.zeros((n, 2))
    for i, (o, s0, s1, kind) in enumerate(music):
        nxt = music[i + 1][3] if i + 1 < len(music) else None
        prv = music[i - 1][3] if i > 0 else None
        xin = XF_IN if (kind == "fight" and prv == "loop") else (XF_OUT if (kind == "loop" and prv == "fight") else 0.006)
        xout = XF_IN if (kind == "loop" and nxt == "fight") else (XF_OUT if (kind == "fight" and nxt == "loop") else 0.006)
        srcbuf = bed if kind == "fight" else loop_src
        ia = int(round(s0 * SR))
        ib = int(round((s1 + xout) * SR))
        seg = srcbuf[ia:ib].copy()
        ki, ko = int(xin * SR), int(xout * SR)
        if i > 0 and ki:
            seg[:ki] *= np.sqrt(np.linspace(0, 1, ki))[:, None]
        if nxt is not None and ko:
            seg[-ko:] *= np.sqrt(np.linspace(1, 0, ko))[:, None]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        if m > 0:
            mix[oi:oi + m] += seg[:m]
    peak = np.abs(mix).max()
    if peak > 0.98:
        mix *= 0.98 / peak
    sf.write("public/music-ww2.wav", mix, SR)
    clashes = [d["start"] + c for d in duels for c in d["clashes"]] + [t_end + c for c in end_clashes]
    json.dump({"beat": P, "clashes": [round(c, 4) for c in clashes]}, open("src/countryball/ww2-music.json", "w"))

    # ---- the voice with gaps ----
    v, vsr = sf.read(vo_path, always_2d=True)
    vo = np.zeros((n, v.shape[1]))
    for o, s0, s1 in voice:
        a, b = int(round(s0 * vsr)), int(round(s1 * vsr))
        seg = v[a:b]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        vo[oi:oi + m] += seg[:m]
    sf.write(VO_TMP, vo, SR)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-nostdin", "-i", VO_TMP, "-b:a", "160k", "public/vo-countryball/ww2.mp3"], check=True)

    # ---- timing ----
    def shift(t):
        for o, s0, s1 in voice:
            if s0 - 1e-6 <= t <= s1 + 1e-6:
                return round(o + (t - s0), 3)
        raise ValueError(t)

    new_words = [{**w, "start": shift(w["start"]), "end": shift(w["end"])} for w in words]
    # lines: from the first word of the line to the first word of the next (or to the fight)
    starts = []
    for i, l in enumerate(lines[:-1]):
        lw = [w for w in words if l["start"] <= w["start"] < l["end"]]
        starts.append(shift(lw[0]["start"]) - 0.12)
    starts[0] = 0.0
    cuts = [d["start"] for d in duels] + [t_end]
    resumes = [d["end"] for d in duels]
    out_lines = []
    for i, l in enumerate(lines[:-1]):
        s = starts[i]
        e = starts[i + 1] if i + 1 < len(starts) else t_end
        # a fight between this line and the next ends the line where the fight starts
        for c in cuts:
            if s < c < e:
                e = c
        # the line after a fight starts where the fight picture ends
        for r in resumes:
            if starts[i] - 0.6 < r <= starts[i] + 0.12 and i > 0:
                s = r
        out_lines.append({"start": round(s, 3), "end": round(e, 3), "speaker": l["speaker"]})
    out_lines.append({"start": round(t_end, 3), "end": round(total, 3), "speaker": "END"})
    for d in duels:
        d["start"] = round(d["start"], 3)
        d["end"] = round(d["end"], 3)
        d["clashes"] = [round(c, 3) for c in d["clashes"]]
    timing = {"words": new_words, "lines": out_lines, "duels": duels, "endClashes": [round(c, 3) for c in end_clashes]}
    json.dump(timing, open("src/countryball/ww2-timing.json", "w"), indent=1)
    print("total", round(total, 3))
    for d in duels:
        print(d["name"], d["start"], d["end"], d["clashes"])
    print("END", round(t_end, 3), timing["endClashes"])
    print([(x["start"], x["end"], x["speaker"]) for x in out_lines])


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
