#!/bin/bash
# Usage: scripts/render_queue.sh <workDir> Id:out.mp4 [Id:out.mp4 ...]
# Runs resumable renders one after another; re-run it after a restart to continue.
cd "$(dirname "$0")/.."
W=$1; shift
for p in "$@"; do
  id=${p%%:*}; out=${p#*:}
  [ -f "$out" ] && continue
  node scripts/render_chunked.mjs "$id" "$out.tmp.mp4" "$W/$id" >> "$W/$id.log" 2>&1 && mv "$out.tmp.mp4" "$out"
  echo "$id $(python3 scripts/deglitch.py "$out" x --dry 2>&1 | tail -1 | cut -c1-60)" >> "$W/status.txt"
done
