"""Print the public Shorts and view counts of a channel: python3 live_shorts.py ConqueredKingdomsX"""
import re, subprocess, sys
for h in sys.argv[1:]:
    s = subprocess.run(["curl", "-sS", "-L", "--max-time", "30", "-H", "Accept-Language: en-US", "-A", "Mozilla/5.0",
                        f"https://www.youtube.com/@{h}/shorts"], capture_output=True).stdout.decode("utf8", "replace")
    seen = {}
    for m in re.finditer(r'"accessibilityText":"((?:[^"\\]|\\.)*?views?[^"]*?)".{0,1500}?"videoId":"([\w-]{11})"', s):
        seen.setdefault(m[2], m[1].replace(" - play Short", "").replace("\\u0026", "&"))
    print(f"{h}: {len(seen)} public Shorts" if seen else f"{h}: COULD NOT READ THE PAGE ({len(s)} characters)")
    for i, t in seen.items():
        print("  ", i, t)
