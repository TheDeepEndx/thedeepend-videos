#!/bin/bash
# Usage: ./render.sh <CompositionId> <output.mp4> [extra args]
set -e
cd "$(dirname "$0")"
npx remotion render "$1" "$2" --gl=swangle --browser-executable=/opt/pw-browsers/chromium --concurrency=1 "${@:3}"
