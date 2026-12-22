"""Build the WW2 countryball soundtrack so every sword clash lands on a clang that is in the music.

The background music is the instrumental of the owner's reference video, and it still carries that video's
sword clangs (one per beat during its fights). So:
  * fights use pieces of the music that hold those clangs, and the clash times come from the clangs;
  * talking parts use a clean, clang-free stretch of the music, looped on whole beats;
  * every join keeps the beat (source jump is a whole number of beats), with a short crossfade;
  * the voice gets silent gaps where the fights go.

Writes public/music-ww2.wav, public/vo-countryball/ww2.mp3 and src/countryball/ww2-timing.json.
Usage: python3 scripts/build_ww2_audio.py <original voice mp3> <original timing json>
"""
import json
import subprocess
import sys

import numpy as np
import soundfile as sf

SR = 44100
BED = "public/music-countryball.mp3"
P = 0.469  # one beat: the clangs in the music are this far apart
CLEAN = (5.2, 5.2 + 8 * P)  # clang-free stretch, 8 beats, looped for the talking parts
XF = 0.012  # crossfade at every join
VO_TMP = "/tmp/claude-0/s/347558349664/scratchpad/ww2-vo.wav"

# Clangs found in the music (time, strength in dB over the median of the 2.5-9 kHz band).
CLANGS = [
    13.868, 14.108, 14.342, 14.811, 15.275, 15.744, 16.218, 16.453, 16.687, 17.151,
    17.62, 18.084, 18.548, 19.027,
    21.371, 21.84, 22.309, 22.544, 22.778, 23.242, 23.482, 23.716, 24.185, 25.123,
]

# Fight pieces of the music: (bed start, bed end, [(name, bed split end, ...)])
POL = (13.55, 16.40)  # clangs 13.868 .. 16.218 (final)
RUN = (17.35, 25.55)  # NETHERLANDS 17.62..19.027 | BELGIUM 21.371..22.778 | FRANCE 23.242..25.123
RUN_SPLITS = [("NETHERLANDS", 20.08), ("BELGIUM", 23.0), ("FRANCE", 25.55)]
END = (14.95, 17.55)  # Germany vs USA: 15.275 .. 17.151 (final)
HOLD = 0.35  # the fight picture stays this long after its music piece ends (loser flies off, land floods)


def load_bed():
    y, sr = sf.read(BED, always_2d=True)
    assert sr == SR
    return y


def clangs_in(a, b):
    return [c for c in CLANGS if a <= c < b]


def main(vo_path, timing_path):
    bed = load_bed()
    orig = json.load(open(timing_path))
    words, lines = orig["words"], orig["lines"]

    def speech_end_before(t):
        return max(w["end"] for w in words if w["start"] < t)

    # Original voice cut points (original time): after "Will they?", after "Through the forest?", after "Oh no."
    p1 = (speech_end_before(lines[3]["start"]) + min(w["start"] for w in words if w["start"] >= lines[3]["start"])) / 2
    p3 = (speech_end_before(lines[7]["start"]) + min(w["start"] for w in words if w["start"] >= lines[7]["start"])) / 2
    p_end = speech_end_before(1e9) + 0.25

    music = []  # (out start, bed start, bed end)
    out = 0.0
    src = CLEAN[0]

    def filler_until(t_min, next_src):
        """Clean music from `out` until a time >= t_min where the beat lines up with next_src."""
        nonlocal out, src
        # length so that (src + length) and next_src are a whole number of beats apart
        need = t_min - out
        frac = ((next_src - src) - need) % P
        length = need + frac
        t = 0.0
        while t < length - 1e-9:
            seg_end = min(CLEAN[1], src + (length - t))
            music.append((out + t, src, seg_end))
            t += seg_end - src
            src = seg_end
            if src >= CLEAN[1] - 1e-9:
                src = CLEAN[0]
        out += length
        return out

    def piece(a, b):
        nonlocal out, src
        music.append((out, a, b))
        out += b - a
        # carry on with clean music on the same beat
        src = CLEAN[0] + ((b - CLEAN[0]) % P)

    voice = []  # (out start, orig start, orig end)
    duels = []

    # 1) lines 0-2, then GERMANY VS POLAND
    voice.append((0.0, 0.0, p1))
    t_pol = filler_until(p1 + 0.1, POL[0])
    piece(*POL)
    cl = clangs_in(*POL)
    duels.append({"name": "POLAND", "start": t_pol, "end": t_pol + POL[1] - POL[0] + HOLD, "clashes": [c - POL[0] for c in cl]})
    # 2) lines 3-6, then NETHERLANDS, BELGIUM, FRANCE back to back
    v2 = out + HOLD
    voice.append((v2, p1, p3))
    t_run = filler_until(v2 + (p3 - p1) + 0.05, RUN[0])
    piece(*RUN)
    a = RUN[0]
    for name, b in RUN_SPLITS:
        cl = clangs_in(a, b)
        end = t_run + (b - RUN[0]) + (HOLD if name == "FRANCE" else 0)
        duels.append({"name": name, "start": t_run + (a - RUN[0]), "end": end, "clashes": [c - a for c in cl]})
        a = b
    # 3) lines 7-10, then the WHO WINS fight
    v3 = out + HOLD
    voice.append((v3, p3, p_end))
    t_end = filler_until(v3 + (p_end - p3), END[0])
    piece(*END)
    total = out + 0.15
    end_clashes = [c - END[0] for c in clangs_in(*END)]

    # ---- render the music ----
    n = int(round(total * SR))
    mix = np.zeros((n, 2))
    xf = int(XF * SR)
    for o, s0, s1 in music:
        a = int(round(s0 * SR))
        b = int(round(s1 * SR))
        seg = bed[a:b + xf].copy()
        ramp = np.linspace(0, 1, xf)[:, None]
        seg[:xf] *= ramp
        seg[-xf:] *= ramp[::-1]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        if m > 0:
            mix[oi:oi + m] += seg[:m]
    sf.write("public/music-ww2.wav", mix, SR)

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
