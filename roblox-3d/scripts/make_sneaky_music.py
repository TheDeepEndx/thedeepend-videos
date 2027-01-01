"""The "sneaky" story music (owner, Jan 1 2027: "same voice and music as expressed in the video").
The example's music is one 4.828 s riff: a low G with E - C sharp - D - E above it, then a rest, 99.42 bpm,
tuned 35 cents sharp. This plays that riff again with a clean synthesized pluck whose overtones and decay were
measured from the example, so there is no talking, swoosh or distortion in it.
  python3 make_sneaky_music.py <out.wav> <number of riffs>"""
import sys
import numpy as np
import soundfile as sf
SR = 44100
RIFF = 212916 / SR
TUNE = 2 ** (35 / 1200)
# loudness of overtones 1..10 at the strike, and how fast each one fades (dB a second)
AMP = np.array([-3, -3.5, 0, -1, -3, -10, -16, -22, -31, -40.])
FADE = np.array([9, 8, 11, 25, 31, 34, 36, 40, 42, 45.])

def note(f0, dur, vel=1.0, seed=0):
    rel = 0.8
    n = int((dur + rel) * SR); t = np.arange(n) / SR; rng = np.random.default_rng(seed); out = np.zeros((n, 2))
    for h, (a, d) in enumerate(zip(AMP, FADE), 1):
        f = h * f0 * (1 + 0.00006 * h * h)
        g = 10 ** (a / 20) * 10 ** (-d * t / 20)
        for c in (0, 1):
            out[:, c] += g * np.sin(2 * np.pi * f * (1 + (0.0006 if c else -0.0006)) * t + rng.uniform(0, 6.28))
    env = np.minimum(1, t / 0.013) * np.where(t < dur, 1, np.exp(-(t - dur) * 6.5)) * np.minimum(1, (n / SR - t) / 0.02)
    pluck = rng.normal(size=n) * np.exp(-t * 220) * 0.09
    pluck = np.convolve(pluck, np.ones(24) / 24, "same")
    return (out * env[:, None] / 3.2 + pluck[:, None]) * vel

def reverb(x, seconds=1.5, wet=0.24, seed=3):
    rng = np.random.default_rng(seed); n = int(seconds * SR); t = np.arange(n) / SR
    from scipy.signal import fftconvolve, butter, sosfilt
    ir = rng.normal(size=(n, 2)) * np.exp(-t * 3.6)[:, None]; ir = sosfilt(butter(2, 2600, "low", fs=SR, output="sos"), ir, axis=0)
    ir /= np.sqrt((ir ** 2).sum(0)); w = np.stack([fftconvolve(x[:, c], ir[:, c]) for c in (0, 1)], 1)[: len(x)]
    return x + wet * w

def riff():
    b = 60 / 99.42; mid = lambda m: 440 * 2 ** ((m - 69) / 12) * TUNE
    return [(0.0, mid(43), 2.7, 0.85), (0.0, mid(52), 0.50, 1.0), (0.75 * b, mid(49), 0.48, 0.95), (1.5 * b, mid(50), 0.60, 0.95), (2.5 * b, mid(52), 1.2, 1.05)]

def build(k):
    n = int(round(k * RIFF * SR)); x = np.zeros((n, 2))
    for i in range(k):
        for j, (at, f, d, v) in enumerate(riff()):
            y = note(f, d, v, seed=10 * i + j); s = int(round((i * RIFF + at) * SR)); idx = (s + np.arange(len(y))) % n  # the tail wraps, so it loops
            np.add.at(x, idx, y)
    x = reverb(np.concatenate([x, x]))[n:]
    return x * 10 ** (-2 / 20) / np.abs(x).max()  # about 3 dB under the voice (owner, Jan 1 2027: "Make the music a little louder")

if __name__ == "__main__":
    k = int(sys.argv[2]); x = build(k); sf.write(sys.argv[1], x, SR, subtype="PCM_16"); print(k, "riffs", round(len(x) / SR, 3), "s")
