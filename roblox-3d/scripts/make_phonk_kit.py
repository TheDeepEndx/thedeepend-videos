"""Build music-kit/world/: the signature instruments of each country (run once; the kit is committed).

Sources, all free for commercial use without credit:
  erhu (horse-fiddle style lead)  sfzinstruments/aliexpress-erhu, CC0
  war tuba (war horn)             sfzinstruments/karoryfer.war-tuba, CC0
  lute, strumstick, throat singing enisn/music-harness (Freesound j_e_f_f_g and others, VCSL), CC0
  shamisen, koto, shakuhachi      MuseScore General soundfont, MIT
Usage: python3 scripts/make_phonk_kit.py <folder holding the three cloned repos>
"""
import glob, json, os, struct, subprocess, sys, tempfile
import numpy as np
import soundfile as sf
from multiprocessing import Pool
from scipy.signal import butter, resample_poly, sosfiltfilt

ROOT, OUT, SR = sys.argv[1] if len(sys.argv) > 1 else "/home/user", "music-kit/world", 44100
E, T, H = f"{ROOT}/sfzinstruments/aliexpress-erhu/Samples", f"{ROOT}/sfzinstruments/karoryfer.war-tuba/Samples", f"{ROOT}/enisn/music-harness/instruments/builtin"
PC = {"c": 0, "db": 1, "d": 2, "eb": 3, "e": 4, "f": 5, "gb": 6, "g": 7, "ab": 8, "a": 9, "bb": 10, "b": 11}
SF2 = "/usr/share/sounds/sf2/MuseScore_General_Full.sf2"


def note(s, shift=0):
    return 12 * (int(s[-1]) + 1 + shift) + PC[s[:-1].lower()]


def load(f):
    y, sr = sf.read(f, always_2d=True)
    y = y.mean(1)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = resample_poly(y, SR // g, sr // g)
    return y


def put(inst, name, y, midi, length, soft=False, hp=40):
    y = sosfiltfilt(butter(2, hp, "high", fs=SR, output="sos"), y)
    k = int(0.002 * SR)
    env = np.convolve(np.abs(y), np.ones(k) / k, "same")
    top = env[:int(0.8 * SR)].max()
    on = int(np.argmax(env > (0.45 if soft else 0.25) * top))
    a = max(0, on - int(0.03 * SR))
    y = y[a:a + int(length * SR)]
    on -= a
    y[:32] *= np.linspace(0, 1, 32) if a else 1
    f = min(int(0.15 * SR), len(y) // 3)
    y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
    y = y / np.abs(y).max() * 0.95
    sf.write(f"{OUT}/{name}.flac", y, SR, subtype="PCM_16")
    return inst, {"file": f"world/{name}.flac", "onset": round(on / SR, 4), "midi": midi, "rms": round(float(np.sqrt((y[on:on + SR // 4] ** 2).mean())), 4)}


def gm(prog, m, secs):
    ev = bytes([0, 0xC0, prog]) + bytes([0, 0x90, m, 118]) + b"\x96\x00\x80" + bytes([m, 0]) + b"\x83\x60\xff\x2f\x00"
    d = tempfile.mkdtemp()
    open(f"{d}/a.mid", "wb").write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480) + b"MTrk" + struct.pack(">I", len(ev)) + ev)
    subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "1.0", "-r", str(SR), "-F", f"{d}/a.wav", SF2, f"{d}/a.mid"], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return load(f"{d}/a.wav")[:int((secs + 0.2) * SR)]


def tuned(r):
    """Replace the written note by the one that was really played (a few cents matter in a tune)."""
    import librosa
    inst, x = r
    y, _ = sf.read(f"{OUT}/{x['file'][6:]}")
    m, on = x["midi"], x["onset"]
    if m is None:
        return r
    z = y[int((on + 0.12) * SR):int((on + (1.2 if "sus" in inst or inst == "shakuhachi" else 0.45)) * SR)]
    if len(z) < 9000:
        return r
    f = librosa.yin(z, fmin=440 * 2 ** ((m - 71.5) / 12), fmax=440 * 2 ** ((m - 66.5) / 12), sr=SR, frame_length=4096 if m > 45 else 8192)
    c = float(np.median(librosa.hz_to_midi(f)))
    if abs(c - m) < 0.6:
        x["midi"] = round(c, 3)
    return inst, x


def job(j):
    return tuned(job_(j))


def job_(j):
    kind, a = j[0], j[1:]
    if kind == "erhu":
        f, art = a
        s = os.path.basename(f).split("_")
        return put(f"erhu_{art}", f"erhu_{art}_{s[1]}_{s[3][:3]}", load(f), note(s[1], -1), 2.6 if art == "sus" else 0.8, art == "sus", 160)
    if kind == "horn":
        f, art = a
        s = os.path.basename(f)
        y = load(f)
        z = load(f.replace("_cnd", "_dyn"))
        n = min(len(y), len(z))
        return put(f"warhorn_{art}", f"warhorn_{art}_{s.split('_')[0]}_{'x' if art == 'sus' else s.split('_')[3]}", y[:n] + z[:n], note(s.split("_")[0], 1), 3.2 if art == "sus" else 1.0, False)
    if kind == "lute":
        s = os.path.basename(a[0])[:-4].split("_")
        return put("lute", f"lute_{s[1]}{s[2]}", load(a[0]), note(s[2] + s[1]), 1.8, False, 60)
    if kind == "stick":
        s = os.path.basename(a[0]).split("_")
        return put("strumstick", f"strumstick_{s[4]}_{s[2]}", load(a[0]), None, 1.4, False, 60)
    if kind == "gm":
        inst, prog, m, secs = a
        return put(inst, f"{inst}_{m}", gm(prog, m, secs), m, secs, inst == "shakuhachi", 60)


def throat():
    """Two steady notes: a deep kargyraa growl and a higher khoomei, cut where the singer holds the pitch."""
    out = {}
    for name, f, a, b, m in (("throat_low", "732443_Kargyraa_Throat_Chant_Singing_Lower_Register_Vocal_Folds.wav", 0.75, 8.3, 37.15), ("throat_high", "240916_Overtone_singing_-Khoomei.wav", 0.4, 4.3, 53.95)):
        y = load(f"{H}/vocals/throat/{f}")[int(a * SR):int(b * SR)]
        y = sosfiltfilt(butter(2, 50, "high", fs=SR, output="sos"), y)
        y /= np.abs(y).max() / 0.95
        sf.write(f"{OUT}/{name}.flac", y, SR, subtype="PCM_16")
        out[name] = [{"file": f"world/{name}.flac", "onset": 0.0, "midi": m, "rms": round(float(np.sqrt((y ** 2).mean())), 4)}]
    return out


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    keep = lambda f: 62 <= note(os.path.basename(f).split("_")[1], -1) <= 79
    jobs = [("erhu", f, "sus") for f in sorted(glob.glob(f"{E}/sus/*.wav")) if keep(f)]
    jobs += [("erhu", f, "stac") for f in sorted(glob.glob(f"{E}/stac/*rr[12].wav")) if keep(f)]
    jobs += [("horn", f, "sus") for f in sorted(glob.glob(f"{T}/*[0-9]_sus_cnd.wav"))]
    jobs += [("horn", f, "stab") for f in sorted(glob.glob(f"{T}/*[0-9]_s_vl4_rr[12]_cnd.wav"))]
    jobs += [("lute", f) for f in sorted(glob.glob(f"{H}/plucked/nylon_lute/*.wav"))] + [("stick", f) for f in sorted(glob.glob(f"{H}/plucked/strumstick/*.wav"))]
    jobs += [("gm", "shamisen", 106, m, 1.2) for m in range(57, 89, 2)] + [("gm", "koto", 107, m, 1.6) for m in range(50, 86, 3)] + [("gm", "shakuhachi", 77, m, 2.6) for m in range(59, 84, 3)]
    kit = {}
    with Pool(4) as p:
        for inst, x in p.imap(job, jobs, 4):
            kit.setdefault(inst, []).append(x)
    kit.update(throat())
    json.dump(kit, open(f"{OUT}/world.json", "w"), indent=0)
    for k, v in kit.items():
        print(k, len(v), [x["midi"] for x in v][:40])
