"""Join several ElevenLabs takes (one per script part) into one voiceover with one words list.
Long scripts (over ~750 characters) must be voiced in parts, because ElevenLabs returns no
word timings for longer text. Split the script at line boundaries into parts of at most
~700 characters, voice each part once, save each part's mp3 and its "words" array, then:

  python3 scripts/merge_voice.py public/vo/<id>.mp3 words.json part1.mp3 part1.json part2.mp3 part2.json ...

Each part's word times are shifted by the real length of the parts before it plus a short
pause (GAP), so apply_voice.py can use the merged words.json as usual."""
import json, subprocess, sys

GAP = 0.3
out_mp3, out_words, rest = sys.argv[1], sys.argv[2], sys.argv[3:]
if len(rest) < 2 or len(rest) % 2:
    sys.exit("Give pairs of part.mp3 part.json")
parts = list(zip(rest[0::2], rest[1::2]))

def duration(p):
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]).decode().strip())

words, offset, inputs, filters = [], 0.0, [], []
for i, (mp3, wj) in enumerate(parts):
    raw = json.load(open(wj))
    for w in raw:
        if isinstance(w, dict):
            if w.get("type", "word") != "word":
                continue
            words.append({"text": w["text"], "start": round(w["start"] + offset, 3), "end": round(w["end"] + offset, 3)})
        else:
            words.append({"text": w[0], "start": round(w[1] + offset, 3), "end": round(w[2] + offset, 3)})
    inputs += ["-i", mp3]
    pad = f",apad=pad_dur={GAP}" if i < len(parts) - 1 else ""
    filters.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=mono{pad}[a{i}]")
    offset += duration(mp3) + (GAP if i < len(parts) - 1 else 0)

graph = ";".join(filters) + ";" + "".join(f"[a{i}]" for i in range(len(parts))) + f"concat=n={len(parts)}:v=0:a=1[out]"
subprocess.check_call(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph, "-map", "[out]",
                       "-c:a", "libmp3lame", "-b:a", "160k", out_mp3])
json.dump(words, open(out_words, "w"))
print(f"OK: {len(parts)} parts, {len(words)} words, {duration(out_mp3):.2f}s (words end at {words[-1]['end']:.2f}s)")
