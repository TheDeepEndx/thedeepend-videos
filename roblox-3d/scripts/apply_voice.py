"""Write exact line + word timings from an ElevenLabs take into a story file.
Usage: python3 scripts/apply_voice.py src/stories/<story>.tsx words.json
words.json: the "words" array from creative_get_flow_run_status (list of {text,start,end})
or a list of [text, start, end]. Every caption word in the story's lines must match the
spoken words in order (it checks and stops if not)."""
import json, re, sys

story_path, words_path = sys.argv[1], sys.argv[2]
raw = json.load(open(words_path))
ws = [[w["text"], w["start"], w["end"]] if isinstance(w, dict) else w for w in raw
      if not (isinstance(w, dict) and w.get("type", "word") != "word")]
s = open(story_path).read()
lines = [l.replace('\\"', '"') for l in re.findall(r'^\s+(?:\{ )?text: "((?:[^"\\]|\\.)*)",', s, re.M)]
toks = [[t for t in l.replace("“", "").replace("”", "").replace('"', "").split() if t] for l in lines]
flat = [t for ts in toks for t in ts]
norm = lambda x: re.sub(r"\W", "", x.lower())
if len(flat) != len(ws):
    sys.exit(f"Story has {len(flat)} caption words but the voice has {len(ws)} words. Make line texts match the script exactly.")
bad = [(i, a, b[0]) for i, (a, b) in enumerate(zip(flat, ws)) if norm(a) != norm(b[0])]
if bad:
    sys.exit(f"Word mismatch (index, caption, spoken): {bad[:5]}")
T, i = [], 0
for ts in toks:
    T.append((ws[i][1], ws[i + len(ts) - 1][2])); i += len(ts)
block = ("  timings: [" + ", ".join("{ start: %g, end: %g }" % x for x in T) + "],\n"
         "  wordTimes: [" + ", ".join("[%g, %g]" % (w[1], w[2]) for w in ws) + "],")
s, n = re.subn(r"^  timings: \[.*\],\n  wordTimes: \[.*\],$", block, s, count=1, flags=re.M)
if n == 0:
    s, n = re.subn(r'^(  voiceover: ".*",)$', r"\1\n" + block.replace("\\", "\\\\"), s, count=1, flags=re.M)
if n == 0:
    sys.exit('Add a line like  voiceover: "vo/<id>.mp3",  to the story first.')
open(story_path, "w").write(s)
print(f"OK: {len(lines)} lines, {len(ws)} words, voice ends at {ws[-1][2]:.2f}s")
