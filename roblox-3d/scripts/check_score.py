"""Measure a scored countryball mix: python3 scripts/check_score.py <slug> [music.wav] [mix.wav]"""
import json, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfiltfilt, find_peaks
slug = sys.argv[1]
P = (25.123 - 13.868) / 24
tm = json.load(open(f"src/countryball/{slug}-timing.json"))
m, SR = sf.read(sys.argv[2] if len(sys.argv) > 2 else f"public/music-{slug}.wav")
x, _ = sf.read(sys.argv[3] if len(sys.argv) > 3 else f"public/mix-{slug}.wav")
L = tm["lines"]
F = [(d["name"], [d["start"] + c for c in d["clashes"]]) for d in tm["duels"]] + [("WHO WINS", [L[-1]["start"] + c for c in tm["endClashes"]])]
C = sorted(c for _, f in F for c in f)
bp = lambda y, a, b: sosfiltfilt(butter(3, [a, b], "band", fs=SR, output="sos"), y)
db = lambda v: 20 * np.log10(max(v, 1e-9))
rms = lambda y: float(np.sqrt((y ** 2).mean()))
mono, st = m.mean(1), bp(m.mean(1), 2000, 7000)
off, over = [], []
for c in C:
    i = int(c * SR)
    w = np.abs(st[i - int(.03 * SR):i + int(.05 * SR)])
    off.append((int(np.argmax(w)) - int(.03 * SR)) / SR * 1000)
    over.append(db(rms(st[i:i + int(.05 * SR)])) - db(rms(st[i - int(.16 * SR):i - int(.03 * SR)])))
print(f"{slug}: {len(C)} clashes, steel peak vs picture: median {np.median(off):+.1f} ms, range {min(off):+.1f} to {max(off):+.1f}; jump over what was before: median {np.median(over):.1f} dB, least {min(over):.1f}")
fm = np.zeros(len(mono), bool)
for _, f in F:
    fm[int((f[0]) * SR):int((f[-1] + P) * SR)] = True
S = np.abs(np.fft.rfft(mono[fm])) ** 2
fr = np.fft.rfftfreq(int(fm.sum()), 1 / SR)
b = lambda a, z: 100 * S[(fr >= a) & (fr < z)].sum() / S.sum()
print(f"fight energy: under 120 Hz {b(0,120):.0f}%, 120-250 {b(120,250):.0f}%, 250-1000 {b(250,1000):.0f}%, 1-4k {b(1000,4000):.0f}%, over 4k {b(4000,20000):.0f}%")
side = (m[:, 0] - m[:, 1]) / 2
print(f"side/mid in fights {db(rms(side[fm])) - db(rms(mono[fm])):.1f} dB; crest {db(np.abs(mono[fm]).max()) - db(rms(mono[fm])):.1f} dB")
md = np.abs(bp(mono, 300, 5000))
on, off2, six = [], [], []
for _, f in F:
    k = round(f[0] / P)
    while k * P < f[-1] - 0.05:
        g = lambda t: db(np.sqrt((md[int(t * SR):int((t + .07) * SR)] ** 2).mean()))
        if not any(abs((k + .5) * P - c) < .1 for c in C):
            on.append(g(k * P)); off2.append(g((k + .5) * P)); six.append(g((k + .25) * P))
        k += 1
print(f"300-5000 Hz: on the beat {np.mean(on):.1f}, half way {np.mean(off2):.1f}, first sixteenth {np.mean(six):.1f} dB (want half way at least 6 under)")
gaps = []
for _, f in F:
    q = [db(rms(mono[int((f[0] - t) * SR):int((f[0] - t + .05) * SR)])) for t in np.arange(.4, .049, -.05)]
    gaps.append([round(v) for v in q])
print("level in the last 0.4 s before each fight (50 ms steps):", dict(zip([n for n, _ in F], gaps)))
# metal-like bursts away from any clash
e = np.abs(bp(mono, 3000, 9000)); k = int(.01 * SR); e = np.convolve(e, np.ones(k) / k, "same")
pk, _ = find_peaks(e, height=0.5 * np.median([e[int(c * SR):int((c + .02) * SR)].max() for c in C]), distance=int(.05 * SR))
stray = [round(p / SR, 2) for p in pk if min(abs(p / SR - c) for c in C) > .09]
print("bright bursts away from a clash:", stray)
# siren / riser test: long steady rise of the spectral centre
n = 4096; h = 2048
c_ = [np.average(np.fft.rfftfreq(n, 1 / SR), weights=np.abs(np.fft.rfft(mono[i:i + n] * np.hanning(n))) + 1e-9) for i in range(0, len(mono) - n, h)]
run = best = 0
for a, z in zip(c_, c_[1:]):
    run = run + 1 if z > a * 1.01 else 0
    best = max(best, run)
print(f"longest steady rise in brightness {best * h / SR:.2f} s")
sp = lambda y: y[int(1 * SR):]
print(f"loop: last 20 ms {db(rms(x[-int(.02*SR):])):.0f} dB, first 20 ms {db(rms(x[:int(.02*SR)])):.0f} dB, jump at the seam {abs(x[0]-x[-1]).max():.3f} (largest jump inside {np.abs(np.diff(x,axis=0)).max():.3f})")
print(f"mix peak {db(np.abs(x).max()):.1f} dBFS, clipped samples {int((np.abs(x) > .999).sum())}, length {len(x)/SR:.3f} vs {L[-1]['end']:.3f}")
