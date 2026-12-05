#!/usr/bin/env bash
# Render an episode safely, then verify it.
#   bash scripts/render.sh <EpisodeId> [extra remotion flags, e.g. --browser-executable=/path/chrome]
# Output: out/<EpisodeId>.mp4 and out/<EpisodeId>-sheet.png
set -euo pipefail
ID="${1:?usage: bash scripts/render.sh <EpisodeId> [remotion flags]}"
shift || true
cd "$(dirname "$0")/.."
mkdir -p out

echo "== typecheck"
npx tsc --noEmit

echo "== contact sheet -> out/${ID}-sheet.png"
npx remotion still src/index.ts "${ID}-sheet" "out/${ID}-sheet.png" --frame=0 --log=error "$@"

echo "== render -> out/${ID}.mp4 (concurrency 1: required for the 3D camera)"
time npx remotion render src/index.ts "$ID" "out/${ID}.mp4" --concurrency=1 --log=error "$@"

echo "== frame check"
if command -v ffmpeg >/dev/null && python3 -c "import numpy" 2>/dev/null; then
  python3 scripts/check_tiles.py "out/${ID}.mp4"
else
  echo "(skipped: needs ffmpeg + numpy)"
fi
echo "done: out/${ID}.mp4"
