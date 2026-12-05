# Rendering, timing and quality control

All commands run inside `template/`.

## One-time setup
```bash
npm install                    # Node 18+; installs Remotion, React and the fonts
pip install faster-whisper     # only if you time to a voiceover
# ffmpeg is needed for scripts/check_tiles.py: https://ffmpeg.org
```
Remotion downloads its own headless Chrome on the first render. If one is already installed,
add `--browser-executable=/path/to/chrome`.

## Timing
| Situation | Command |
|-----------|---------|
| No voiceover yet | `python3 scripts/timing.py script.txt > timing.json` (154 wpm + pauses) |
| Voiceover exists | `python3 scripts/transcribe.py public/vo/ep.mp3 > words.json` then `python3 scripts/timing.py script.txt --words words.json > timing.json` |
| Skeleton episode from the timing | `python3 scripts/new_episode.py my-episode "My Title" timing.json` |

`timing.py` prints JSON: `{"total": 63.4, "shots": [{"i": 1, "line": "...", "start": 0.0, "seconds": 2.8, "chapter": null}, ...]}`.
It splits sentences longer than ~4.2 s at commas or "then" / "and" / "but", and flags chapter headings.
With a voiceover, each shot starts on its first word and ends where the next shot starts, so
pauses are absorbed and the sum equals the audio length.

## Preview
```bash
npm run dev                      # Remotion Studio: scrub the timeline and play
npx tsc --noEmit                 # schema check of every episode
npx remotion still src/index.ts <Id>-sheet out/<Id>-sheet.png --frame=0      # contact sheet
npx remotion still src/index.ts <Id> out/f.png --frame=<n>                    # one frame
npx remotion render src/index.ts <Id> out/part.mp4 --frames=300-420 --concurrency=1   # a motion check
```

## Final render
```bash
bash scripts/render.sh <Id>      # = render with --concurrency=1, then scan for corrupt frames
```
**Known issue (important):** headless Chrome with software GL corrupts frames when more than one
frame renders at a time and the shot uses the 3D camera (`Cine`). The top-left part of the frame is
repeated as a 3×3 grid. It was reproduced at concurrency 2 and 4, with every `--gl` backend, with
JPEG and PNG capture, and in multi-process mode. Concurrency 1 is clean. `scripts/check_tiles.py
out/<Id>.mp4` lists any affected frames. If it reports frames, re-render those ranges with
concurrency 1.

Speed: roughly 30–40 s of rendering per second of video at concurrency 1 on 4 cores. To go
faster, split the video into frame ranges, render them in separate processes **one at a time each**
(e.g. on different machines), and join them with ffmpeg:
```bash
npx remotion render src/index.ts <Id> out/a.mp4 --frames=0-899 --concurrency=1
npx remotion render src/index.ts <Id> out/b.mp4 --frames=900-1799 --concurrency=1
printf "file 'a.mp4'\nfile 'b.mp4'\n" > out/list.txt && ffmpeg -f concat -safe 0 -i out/list.txt -c copy out/<Id>.mp4
```
Audio (voiceover, music, sfx) is mixed into the MP4 by Remotion automatically.

## Contact-sheet review checklist
Go through it shot by shot. Fix the episode, then re-render the sheet.
1. **Picture matches the line**: the visual shows what the narration says (or its feeling).
2. **Readable composition**: the subject isn't cut off. Labels don't cover faces. Text stays inside the frame.
3. **Variety**: no two neighbours look alike; wide/medium/close alternate.
4. **Continuity**: the same person keeps the same colours. Kid → adult hair and skin match.
5. **Brightness arc**: bright childhood, darker adult life.
6. **Overlays**: every new person is labelled once, every new place has a location stamp, ages are tagged.
7. **Chapters**: each chapter has a card, and the end has the "Not bad for…" end card.
8. **Timing**: total length = voiceover length. No shot under 1.5 s (except a deliberate flash).
Then check motion on 2–3 short ranges: transitions, the desk → memory push, and any custom shot.

## Troubleshooting
| Symptom | Fix |
|---------|-----|
| `Episode: cast member "x" is not defined` | Add `x` to `cast` |
| tsc error on a shot | A field name or value doesn't exist; compare with `episode-schema.md` |
| The 3×3 tile pattern in the video | Render with `--concurrency=1` (`scripts/render.sh` does this) |
| Feet sliding in a custom walk | Ground scroll speed ≠ `4.62 × height/400 × speed` |
| A frame looks soft | Motion blur on a fast camera move. Lower `strength` or slow the move |
| The render is very slow | Many grass blades / 3D planes. Preview with the sheet and short ranges; render overnight |
| No sound | The file must be in `public/` and the path relative to it (`vo/ep.mp3`, not `public/vo/ep.mp3`) |
| Fonts look wrong | Run `npm install` (the fonts come from `@fontsource` packages) |
