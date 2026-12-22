"""Synthesize sword sound effects (no samples, no ElevenLabs): metal clangs and a sword-draw 'shing'."""
import numpy as np, wave, sys
SR = 44100
rng = np.random.default_rng(7)

def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    st = np.stack([x, x], 1)
    with wave.open(name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def clang(seed, base=1.0, length=1.4):
    r = np.random.default_rng(seed)
    t = np.arange(int(SR * length)) / SR
    x = np.zeros_like(t)
    # inharmonic partials of a struck steel blade
    for f, a, d in [(612, 1.0, 0.9), (1474, 0.8, 0.55), (2391, 0.7, 0.42), (3530, 0.55, 0.3), (4870, 0.4, 0.22), (6420, 0.3, 0.15), (8100, 0.2, 0.1)]:
        f = f * base * (1 + r.uniform(-0.03, 0.03))
        x += a * np.sin(2 * np.pi * f * t + r.uniform(0, 6.28)) * np.exp(-t / d) * (1 + 0.15 * np.sin(2 * np.pi * r.uniform(3, 7) * t))
    # sharp hit transient
    n = r.standard_normal(len(t)) * np.exp(-t / 0.012)
    n = np.diff(n, prepend=0)  # brighter
    x = x * 0.75 + n * 0.9
    # short metallic ring-off
    x *= np.minimum(1, t / 0.0015)
    return x

def shing(length=0.6):
    t = np.arange(int(SR * length)) / SR
    n = rng.standard_normal(len(t))
    # band of noise sweeping up (blade sliding out of the scabbard)
    out = np.zeros_like(t)
    spec = np.fft.rfft(n)
    freqs = np.fft.rfftfreq(len(n), 1 / SR)
    band = np.exp(-((freqs - 6500) / 2500) ** 2)
    out = np.fft.irfft(spec * band, len(n))
    env = np.minimum(1, t / 0.18) * np.exp(-np.maximum(0, t - 0.18) / 0.12)
    ring = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-np.maximum(0, t - 0.15) / 0.25) * np.minimum(1, t / 0.15)
               for f, a in [(3300, 0.5), (5150, 0.35), (7400, 0.2)])
    return out / np.max(np.abs(out)) * env + ring * 0.35

for i, (seed, base) in enumerate([(1, 1.0), (2, 1.06), (3, 0.95), (4, 1.1)]):
    save(f'public/sfx/clang{i+1}.wav', clang(seed, base))
save('public/sfx/shing.wav', shing())
print('ok')
