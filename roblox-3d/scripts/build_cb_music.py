"""Soundtrack for a countryball video whose only sword fight is the final "WHO WINS?" shot (Vikings, WW1).

Same rules as build_ww2_audio.py, without touching the voice:
  * talking: the clean bar of the ORIGINAL song (19.027-20.903 s) looped, its one clang swapped for the clean stem;
  * the final fight: the ORIGINAL song from 12 ms before the first clang of END_FIGHT to just after the winning
    clang, so every clang is a sword clash and the song's riser ("swoosh") never plays;
  * the loop starts at the bar position that makes it run straight into the fight music on the beat;
  * the groove carries on under "WHO WINS?" to the end.

Usage: python3 scripts/build_cb_music.py <timing json> <out wav> <out music json> [lead seconds]
The fight starts `lead` seconds (default 0.4) after the last line ("END") starts.
"""
import json
import sys

import numpy as np
import soundfile as sf

SR = 44100
BED = "public/music-countryball.mp3"
STEM_CLEAN = "public/stems-countryball/clean.wav"
P = (25.123 - 13.868) / 24
BAR = 4 * P
LOOP = (19.027, 19.027 + BAR)
LOOP_CLANG = 19.027
CLANGS = [13.868, 14.108, 14.342, 14.811, 15.275, 15.744, 16.218, 16.453, 16.687, 17.151, 17.62]
END_FIGHT = (15.275, 17.151)
PRE, TAIL = 0.012, 0.32
XF_IN, XF_OUT = 0.010, 0.060


def main(timing_path, out_wav, out_json, lead=0.4):
    timing = json.load(open(timing_path))
    total = timing["lines"][-1]["end"]
    fight_at = timing["lines"][-1]["start"] + lead  # first clash
    first, final = END_FIGHT
    a, later = first - PRE, [c for c in CLANGS if c > final + 1e-6]
    b = min(final + TAIL, later[0] - 0.015 - XF_OUT)
    o_piece = fight_at - PRE
    # loop phase so that at o_piece the bar position equals that of `a`
    src0 = LOOP[0] + ((a - o_piece) - LOOP[0]) % BAR
    music = []  # (out, src0, src1, kind)

    def groove(o, s, length):
        t = 0.0
        while t < length - 1e-9:
            e = min(LOOP[1], s + (length - t))
            music.append((o + t, s, e, "loop"))
            t += e - s
            s = e if e < LOOP[1] - 1e-9 else LOOP[0]
        return s

    groove(0.0, src0, o_piece)
    music.append((o_piece, a, b, "fight"))
    o_after = o_piece + (b - a)
    groove(o_after, LOOP[0] + (b - LOOP[0]) % BAR, total - o_after + 0.05)

    bed, sr = sf.read(BED, always_2d=True)
    clean, sr2 = sf.read(STEM_CLEAN, always_2d=True)
    assert sr == SR and sr2 == SR
    loop_src = bed.copy()
    i, j = int((LOOP_CLANG - 0.02) * SR), int((LOOP_CLANG + 0.20) * SR)
    w = np.ones(j - i)
    fx = int(0.008 * SR)
    w[:fx] = np.linspace(0, 1, fx)
    w[-fx:] = np.linspace(1, 0, fx)
    loop_src[i:j] = bed[i:j] * (1 - w[:, None]) + clean[i:j] * 10 ** (1.9 / 20) * w[:, None]

    n = int(round(total * SR)) + 1
    mix = np.zeros((n, 2))
    for k, (o, s0, s1, kind) in enumerate(music):
        prv = music[k - 1][3] if k > 0 else None
        nxt = music[k + 1][3] if k + 1 < len(music) else None
        xin = XF_IN if (kind == "fight" and prv == "loop") else (XF_OUT if (kind == "loop" and prv == "fight") else 0.006)
        xout = XF_IN if (kind == "loop" and nxt == "fight") else (XF_OUT if (kind == "fight" and nxt == "loop") else 0.006)
        buf = bed if kind == "fight" else loop_src
        seg = buf[int(round(s0 * SR)):int(round((s1 + xout) * SR))].copy()
        ki, ko = int(xin * SR), int(xout * SR)
        if k > 0 and ki:
            seg[:ki] *= np.sqrt(np.linspace(0, 1, ki))[:, None]
        if nxt is not None and ko:
            seg[-ko:] *= np.sqrt(np.linspace(1, 0, ko))[:, None]
        oi = int(round(o * SR))
        m = min(len(seg), n - oi)
        if m > 0:
            mix[oi:oi + m] += seg[:m]
    # end of the video: short fade so the loop point is clean
    fo = int(0.25 * SR)
    mix[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = np.abs(mix).max()
    if peak > 0.98:
        mix *= 0.98 / peak
    sf.write(out_wav, mix, SR)
    clashes = [round(lead + (c - first), 4) for c in CLANGS if first - 1e-6 <= c <= final + 1e-6]
    end_start = timing["lines"][-1]["start"]
    json.dump({"beat": P, "endClashes": clashes, "clashTimes": [round(end_start + c, 4) for c in clashes]}, open(out_json, "w"))
    print(out_wav, "total", total, "clashes (s into last shot)", clashes)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]) if len(sys.argv) > 4 else 0.4)
