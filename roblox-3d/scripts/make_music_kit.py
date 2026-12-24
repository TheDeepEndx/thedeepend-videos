"""Build music-kit/ (the instruments of the countryball score) from two public-domain (CC0) libraries, VSCO 2 CE and VCSL,
plus a choir rendered from MuseScore General (MIT). Run once; the kit is committed, so daily videos do not need this.

Every recording is trimmed so its hit sits at a known time, and its real pitch is measured (names are not trusted).
Usage: python3 scripts/make_music_kit.py <folder holding vsco-2-ce and vcsl>"""
import glob, json, os, re, subprocess, sys, tempfile
from multiprocessing import Pool

import numpy as np
import soundfile as sf

SR = 44100
OUT = "music-kit"
V = f"{sys.argv[1]}/vsco-2-ce"
C = f"{sys.argv[1]}/vcsl"
P1 = f"{V}/VSCO 1 Percussion"
M = f"{C}/Membranophones/Struck Membranophones"
I = f"{C}/Idiophones/Struck Idiophones"
# instrument: (glob patterns, seconds kept, pitched)
SETS = {
    "bass_spic": ([f"{V}/Strings/Solo Contrabass/Spic/*_v3_*.wav", f"{V}/Strings/Solo Contrabass/Spic/*_v1_*.wav"], 1.1, True),
    "cello_spic": ([f"{V}/Strings/Cello Section/spic/*_v2_*.wav"], 1.1, True),
    "viola_spic": ([f"{V}/Strings/Viola Section/spic/*_v2_*.wav"], 1.0, True),
    "violin_spic": ([f"{V}/Strings/Violin Section/Spic/*_v2_*.wav"], 1.0, True),
    "bass_sus": ([f"{V}/Strings/Solo Contrabass/SusNV/*_v[23]*.wav"], 5.0, True),
    "cello_sus": ([f"{V}/Strings/Cello Section/susvib/*_v3_1.wav"], 5.0, True),
    "viola_sus": ([f"{V}/Strings/Viola Section/susvib/*_v[23]*.wav"], 5.0, True),
    "violin_sus": ([f"{V}/Strings/Violin Section/susVib/*_v2.wav"], 5.0, True),
    "horn_stac": ([f"{V}/Brass/F Horn/stac/*_v3_*.wav"], 1.3, True),
    "horn_sus": ([f"{V}/Brass/F Horn/sus/*_v3_1.wav"], 4.0, True),
    "trumpet_stac": ([f"{V}/Brass/Trumpet/stac/*_v3_*.wav"], 1.2, True),
    "trumpet_sus": ([f"{V}/Brass/Trumpet/sus/*_v[23]*.wav"], 4.0, True),
    "trombone_stac": ([f"{V}/Brass/Tenor Trombone/stac/*_v[34]_*.wav"], 1.3, True),
    "trombone_sus": ([f"{V}/Brass/Tenor Trombone/sus/*.wav"], 4.0, True),
    "tuba_stac": ([f"{V}/Brass/Tuba/stac/*_v2_rr[12]*.wav"], 1.4, True),
    "tuba_sus": ([f"{V}/Brass/Tuba/sus/*.wav"], 4.0, True),
    "timpani": ([f"{V}/Percussion/Timpani/*Hit_v[3-9]*.wav"], 2.5, True),
    "taiko_big": ([f"{P1}/drums/other/ethnic/giant/mallet/*_ff_*.wav", f"{P1}/drums/other/ethnic/giant/mallet/*_f_*.wav"], 3.0, False),
    "taiko_stick": ([f"{P1}/drums/other/ethnic/giant/sticks/*_f*.wav", f"{P1}/drums/other/ethnic/giant/sticks/*_mf_*.wav"], 2.0, False),
    "bassdrum": ([f"{V}/Percussion/BDrumNewhit_v[67]*.wav", f"{M}/Bass Drum 2/bassdrum_hit_f*.wav"], 3.0, False),
    "tenor": ([f"{P1}/drums/tenor/tenor_lower/tenor_ff*.wav", f"{P1}/drums/tenor/tenor_lower/tenor_f_*.wav"], 1.5, False),
    "tenor_soft": ([f"{P1}/drums/tenor/tenor_lower/tenor_mf*.wav"], 1.2, False),
    "tenor_hi": ([f"{P1}/drums/tenor/tenor_higher/*_ff*.wav", f"{P1}/drums/tenor/tenor_higher/*_f_*.wav"], 1.5, False),
    "snare": ([f"{V}/Percussion/Snare2-HitSN_v[79]_*.wav"], 1.0, False),
    "snare_soft": ([f"{V}/Percussion/Snare2-HitSN_v[35]_*.wav"], 0.8, False),
    "rope": ([f"{M}/Snare Drum, Rope Tension/Low/*.wav"], 1.0, False),
    "frame": ([f"{M}/Frame Drum/*.wav"], 1.5, False),
    "darbuka": ([f"{M}/Darbuka/*.wav"], 0.8, False),
    "tamb": ([f"{V}/Percussion/Tamb1-Hit_v2*.wav", f"{V}/Percussion/Tamb1-Hit_v1*.wav"], 0.7, False),
    "tamb_shake": ([f"{V}/Percussion/Tamb1-Shake_v1*.wav"], 0.5, False),
    "anvil": ([f"{I}/Anvil/*_v3_*.wav", f"{I}/Anvil/*_v2_*.wav"], 2.5, False),
    "brake": ([f"{I}/Brake Drum/*Hammer*_v[23]_*.wav"], 1.5, False),
    "crash": ([f"{P1}/varMetal/Cymbals/clash/crash_hit_ff*_tight.wav", f"{P1}/varMetal/Cymbals/clash/crash_hit_ff_loose.wav", f"{P1}/varMetal/Cymbals/clash/crash_hit_fff*.wav", f"{I}/Clash Cymbals 2/*fff*.wav", f"{I}/Clash Cymbals 1/*short*.wav"], 4.0, False),
    "gong": ([f"{P1}/varMetal/Gong/gong_hit_ff.wav", f"{P1}/varMetal/Gong/gong_hit_fff.wav"], 6.0, False),
}
PC = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}


def pitch(y):
    """Pitch in MIDI (float) from the steady part: harmonic-product spectrum refined by the strongest partials."""
    a = y[int(0.04 * SR):int(0.04 * SR) + 32768]
    if len(a) < 4096:
        return None
    a = a * np.hanning(len(a))
    n = 1 << 18
    S = np.abs(np.fft.rfft(a, n))
    f = np.arange(len(S)) * SR / n
    L = np.log(S + 1e-6 * S.max())
    best = None
    for m in np.arange(23, 90, 0.05):
        f0 = 440 * 2 ** ((m - 69) / 12)
        k = np.arange(1, 9) * f0
        k = k[k < 6000]
        idx = np.round(k / SR * n).astype(int)
        off = np.round((k - f0 / 2) / SR * n).astype(int)
        w = 1 / np.sqrt(np.arange(1, len(k) + 1))
        sc = float((w * (L[idx] - L[off])).sum() / w.sum() + 0.12 * L[idx].max() - 0.12 * L.max())
        if best is None or sc > best[0]:
            best = (sc, m)
    return best[1]


def one(job):
    name, path, k, keep, pitched = job
    y, sr = sf.read(path, always_2d=True)
    if y.shape[1] == 1:
        y = np.repeat(y, 2, 1)
    y = y[:, :2]
    if sr != SR:
        from scipy.signal import resample_poly
        from math import gcd
        g = gcd(sr, SR)
        y = resample_poly(y, SR // g, sr // g, axis=0)
    mono = y.mean(1)
    hop = 64
    n = len(mono) // hop
    env = np.sqrt((mono[:n * hop].reshape(n, hop) ** 2).mean(1))
    env = np.convolve(env, np.ones(3) / 3, "same")
    head = env[:int(0.6 * SR / hop)]
    on = int(np.argmax(head > (0.35 if pitched else 0.3) * head.max())) * hop
    pre = int(0.030 * SR)
    a = max(0, on - pre)
    y = y[a:a + int(keep * SR)]
    onset = (on - a) / SR
    fi = int(0.004 * SR)
    y[:fi] *= np.linspace(0, 1, fi)[:, None]
    fo = min(int(0.12 * SR), len(y) // 3)
    y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    pk = float(np.abs(y).max())
    if pk < 1e-4:
        return None
    y = y / pk * 0.97
    info = {"file": f"{name}_{k:02d}.flac", "onset": round(onset, 4), "src": os.path.basename(path)}
    body = y[int(onset * SR):int((onset + 0.25) * SR)]
    info["rms"] = round(float(np.sqrt((body ** 2).mean())), 4)
    if pitched:
        m = pitch(y[int(onset * SR):].mean(1))
        nm = re.findall(r"_([A-G]#?)(-?\d)", os.path.basename(path))
        if nm and m is not None:
            pc = PC[nm[0][0]]
            d = ((m - pc + 6) % 12) - 6
            info["cents"] = round(d * 100)
            info["name"] = nm[0][0] + nm[0][1]
            if abs(d) > 0.7:
                info["bad"] = True
        info["midi"] = None if m is None else round(float(m), 3)
    sf.write(f"{OUT}/{info['file']}", y, SR, subtype="PCM_16")
    return name, info


def choir():
    """Sustained choir 'Ah' notes from MuseScore General."""
    out = []
    sfont = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"
    if not os.path.exists(sfont):
        return out
    import struct
    for i, m in enumerate(range(45, 80, 3)):
        ev = b"\x00\xc0\x34" + b"\x00\x90" + bytes([m, 112]) + b"\x8f\x00\x80" + bytes([m, 0]) + b"\x83\x60\xff\x2f\x00"
        mid = b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(ev)) + ev
        t = tempfile.mktemp(suffix=".mid")
        open(t, "wb").write(mid)
        w = t[:-4] + ".wav"
        subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "1.0", "-r", str(SR), "-F", w, sfont, t], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        y, _ = sf.read(w, always_2d=True)
        y = y[:int(2.6 * SR)]
        env = np.abs(y).max(1)
        on = int(np.argmax(env > 0.3 * env.max()))
        y = y / np.abs(y).max() * 0.97
        f = f"choir_{i:02d}.flac"
        sf.write(f"{OUT}/{f}", y, SR, subtype="PCM_16")
        out.append({"file": f, "onset": round(on / SR, 4), "midi": float(m), "rms": round(float(np.sqrt((y[on:on + SR // 2] ** 2).mean())), 4), "src": "MuseScore General choir"})
    return out


if __name__ == "__main__":
    for f in glob.glob(f"{OUT}/*.flac"):
        os.remove(f)
    jobs = []
    for name, (pats, keep, pitched) in SETS.items():
        files = []
        for p in pats:
            files += sorted(glob.glob(p.replace("[", "[") if "[" in p else p))
        files = files[:40]
        if not files:
            print("NOTHING FOUND", name)
        jobs += [(name, f, k, keep, pitched) for k, f in enumerate(files)]
    kit = {}
    with Pool(4) as pool:
        for r in pool.imap(one, jobs, 4):
            if r:
                kit.setdefault(r[0], []).append(r[1])
    kit["choir"] = choir()
    json.dump(kit, open(f"{OUT}/kit.json", "w"), indent=0)
    for n, v in kit.items():
        c = [x["cents"] for x in v if "cents" in x and not x.get("bad")]
        ms = [x["midi"] for x in v if x.get("midi")]
        print(f"{n:14s} {len(v):3d} files", f"midi {min(ms):.0f}-{max(ms):.0f} cents median {np.median(c) if c else 0:.0f} spread {np.ptp(c) if c else 0:.0f} bad {[x['src'] for x in v if x.get('bad')][:6]}" if ms else "")
