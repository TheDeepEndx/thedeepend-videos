"""Clash light vs clang sound in the finished mp4: python3 finalcheck.py video.mp4 timing.json"""
import json, subprocess, sys, numpy as np
vid, tim = sys.argv[1:3]
T = json.load(open(tim))
C = [(d['name'], d['start'] + c) for d in T['duels'] for c in d['clashes']]
e = T['lines'][-1]['start']
C += [('END', e + c) for c in T['endClashes']]
sr = 44100
raw = subprocess.run(['ffmpeg','-v','error','-i',vid,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout
y = np.frombuffer(raw, np.float32)
W, H = 108, 192
v = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',vid,'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout, np.uint8).reshape(-1,H,W).astype(np.int16)
n, hop = 512, 110
win = np.hanning(n); fr = np.fft.rfftfreq(n, 1/sr); band = (fr > 2500) & (fr < 9000)
def env(t0, t1):
    a = int(t0*sr); k = int((t1-t0)*sr/hop)
    return np.array([np.sum(np.abs(np.fft.rfft(y[a+i*hop:a+i*hop+n]*win))[band]**2) if a+i*hop+n <= len(y) else 0 for i in range(k)])
bad = 0
for name, c in C:
    en = 10*np.log10(env(c-0.12, c+0.12)+1e-9); d = np.diff(en, prepend=en[0]); d = np.convolve(d, np.ones(3), 'same')
    k = int(np.argmax(d)); s = c-0.12 + (k*hop+n/2)/sr
    f = int(c*30+1e-6)
    bright = [(v[j] > 245).mean()*100 for j in range(f-2, f+3)]
    jump = int(np.argmax(np.diff(bright))) + 1 - 2
    ok = abs(jump) <= 1 and abs(s-c) < 0.04
    bad += not ok
    print(f'{name:9s} {c:6.2f}s clang {1000*(s-c):+5.0f} ms  flash frame {jump:+d}  {"" if ok else "<-- CHECK"}')
print('clashes', len(C), 'to check', bad, 'frames', len(v))
