"""Join per-country ElevenLabs takes into one dialogue track with word timings.

Usage: python3 scripts/build_dialogue.py spec.json out.mp3 out-timing.json

spec.json:
{
  "speakers": {"SWE": {"mp3": "SWE.mp3", "words": [{"text": "Denmark,", "start": 0, "end": 0.74}, ...]}, ...},
  "lines": [["SWE", 0, 8], ["DEN", 0, 6], ...],   # speaker, first word index, last word index (inclusive), in speaking order
                                                   # optional 4th value: silent seconds after that line (something happens on screen)
  "end": 3.0                                       # seconds of silent closing shot ("WHO WINS?")
}
Each speaker's take is ONE ElevenLabs generation with that speaker's lines joined by " ... ";
the words array is the take's "words" list as ElevenLabs returns it ("..." entries included).
Every line becomes one shot: timing.lines[i] is the time range of spoken line i, plus a last
silent line for the closing shot.
"""
import json, subprocess, sys, tempfile, os

spec_path, out_mp3, out_json = sys.argv[1:4]
spec = json.load(open(spec_path))
base = os.path.dirname(os.path.abspath(spec_path))
tmp = tempfile.mkdtemp()

def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))

t = 0.0; words = []; lines = []; parts = []
L = spec['lines']
for n, (sp, a, b, *more) in enumerate(L):
    src = os.path.join(base, spec['speakers'][sp]['mp3'])
    # Decode each take to WAV once: cutting an MP3 close to its last frame can make ffmpeg's loudnorm hang.
    wav = os.path.join(tmp, f'src-{sp}.wav')
    if not os.path.exists(wav):
        subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src, '-ar', '44100', wav], check=True)
    src = wav
    ws = spec['speakers'][sp]['words']
    s0 = max(0, ws[a]['start'] - 0.06)
    nxt = ws[b + 1]['start'] if b + 1 < len(ws) else dur(src)
    s1 = min(ws[b]['end'] + 0.15, nxt - 0.02, dur(src) - 0.03)  # ffmpeg's loudnorm can hang when the cut ends exactly at the file's end
    out = os.path.join(tmp, f'p{n}.wav')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(s0), '-to', str(s1), '-i', src, '-af', 'loudnorm=I=-16:TP=-1.5,aresample=44100', '-ac', '2', out], check=True)
    d = dur(out)
    for w in ws[a:b + 1]:
        words.append({'text': w['text'], 'start': round(t + w['start'] - s0, 3), 'end': round(t + w['end'] - s0, 3), 'speaker': sp})
    gap = more[0] if more else (0.10 if n + 1 < len(L) and L[n + 1][0] == sp else 0.04)  # owner, Dec 31 2026: no long pauses between dialogue (each clip already has about 0.2 s of its own edges)
    lines.append({'start': round(t, 3), 'speaker': sp}); parts.append(out)
    t += d + gap
    g = os.path.join(tmp, f'g{n}.wav')
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', str(gap), g], check=True); parts.append(g)
for i in range(len(lines) - 1):
    lines[i]['end'] = lines[i + 1]['start']
lines[-1]['end'] = round(t, 3)
lines.append({'start': round(t, 3), 'end': round(t + spec.get('end', 3.0), 3), 'speaker': 'END'})
lst = os.path.join(tmp, 'list.txt')
open(lst, 'w').write(''.join(f"file '{p}'\n" for p in parts))
subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c:a', 'libmp3lame', '-b:a', '192k', out_mp3], check=True)
json.dump({'words': [w for w in words if w['text'] != '...'], 'lines': lines}, open(out_json, 'w'), indent=1)
print(f"{round(t + spec.get('end', 3.0), 2)} s, {len(lines) - 1} spoken lines")
