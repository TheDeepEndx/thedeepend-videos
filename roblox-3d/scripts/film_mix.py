"""Sound for FILM STYLE videos (RECIPE.md). The voice stays exactly as recorded: no speed change, no compressor, no limiter.
(Owner, Jan 1 2027, about an 11% sped-up, levelled take: "Why does it sound robotic and the voice is to loud turn it down".)
python3 scripts/film_mix.py <voice.wav, untouched take> <words.json [[word,start,end],..]> <music.wav> <seconds> <mix.wav> [video.mp4 out.mp4]
Voice -18.7 LUFS, music -20 LUFS with a soft dip where speech sits; only words that sink under the music are lifted, by 4.5 dB at most."""
import json, re, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
VOICE, MUSIC = -18.7, -20.0
voice, words, music, secs, out = sys.argv[1:6]; secs = float(secs); sr = 44100
def read(p, af="anull"):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", p, "-af", af, "-ar", str(sr), "-c:a", "pcm_f32le", out + ".t.wav"], check=True); y, _ = sf.read(out + ".t.wav", always_2d=True); return y
def lufs(x):
    sf.write(out + ".t.wav", x, sr, subtype="FLOAT"); t = subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-i", out + ".t.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.search(r"I:\s+(-[\d.]+)", t[t.rindex("Summary:"):])[1])
st = lambda x: np.repeat(x[:, None], 2, 1)
x = read(voice)[:, 0]; mu = read(music, "equalizer=f=1500:t=q:w=0.6:g=-5"); mu = mu if mu.shape[1] == 2 else st(mu[:, 0]); W = json.load(open(words))
mu = mu * 10 ** ((MUSIC - lufs(mu)) / 20); x = x * 10 ** ((VOICE - lufs(st(x))) / 20)
so = butter(4, [300, 4000], "band", fs=sr, output="sos"); mb = sosfiltfilt(so, mu[:, 0]); k = np.hanning(int(0.09 * sr)); k /= k.sum()
def over(x):
    vb = sosfiltfilt(so, x); return np.array([10 * np.log10((vb[int(a * sr):int(b * sr)] ** 2).mean() / (mb[int(a * sr):int(b * sr)] ** 2).mean()) for _, a, b in W])
G = np.zeros(len(x))
for (_, a, b), s in zip(W, over(x)):
    if s < 0: G[int(max(0, a - 0.02) * sr):int((b + 0.02) * sr)] = min(4.5, -s)
x = x * 10 ** (np.convolve(G, k, "same") / 20); x *= 10 ** ((VOICE - lufs(st(x))) / 20); n = int(secs * sr); m = np.zeros((n, 2)); m[:min(n, len(x))] += x[:n, None]; m[:min(n, len(mu))] += mu[:n]
peak = 20 * np.log10(np.abs(m).max()); m *= min(1, 10 ** ((-1 - peak) / 20)); sf.write(out, m, sr, subtype="PCM_24"); q = over(x)
subprocess.run(["rm", "-f", out + ".t.wav"]); print(f"voice {VOICE}, music {MUSIC}, mix {lufs(m):.1f} LUFS, peak {min(peak, -1):.1f} dB; speech over music: middle {np.median(q):.1f} dB, weakest", [(W[i][0], round(float(q[i]), 1)) for i in np.argsort(q)[:5]]); subprocess.run(["rm", "-f", out + ".t.wav"])
if len(sys.argv) > 7:
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", sys.argv[6], "-i", out, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-t", str(secs), "-movflags", "+faststart", sys.argv[7]], check=True); print("saved", sys.argv[7])
