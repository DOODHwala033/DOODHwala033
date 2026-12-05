---
name: lore-life-animation
description: Turn a narration script into a finished animated video in the "life story" 2D cel style decoded from the top "What if you were born as X" videos (study reference @Borninlore). Chibi childhood, semi-realistic adult chapters, rim light, dusty atmosphere, chapter cards, labels with arrows, evidence boards and maps, cut at ~2–3 s per shot, with a cinematic multi-plane camera, an adult performer rig with natural blinking, gaze, breathing and gestures, living backgrounds, device screens and motivated transitions. Use when the user gives a script, story or voiceover and wants the video "in this style", "in the lore style", "like the born-as videos", or asks to animate, storyboard, time or render an episode with this kit. Built on Remotion (React); a whole video is one typed episode file.
---

# Lore life-story animation

You turn a **script** (and optionally a **voiceover**) into a rendered **1920×1080 / 30 fps
MP4** in one fixed visual style. The style is decoded from the five most-viewed videos of
the "What if you were born as X" life-story channel @Borninlore (techniques only, see
`reference/originality.md`) and upgraded to a cinematic camera and performance level (v4).

You never draw frame by frame. The `template/` folder is a ready Remotion project with:

- **the kit** (`src/LoreStyle/`): characters, sets, atmosphere, overlays, camera and transitions
- **the episode engine** (`src/LoreStyle/episode/`): you write ONE object, an `Episode`, and the
  engine builds every shot (set + characters + camera + overlays + transition + sound) from it

So your job is mostly **writing a good episode file**. Write custom React only when a beat
truly needs something the shot library does not have (`reference/kit-api.md`).

## Read these when you need them

| File | Read it when |
|------|--------------|
| `reference/style-bible.md` | Before the first episode, and when making any visual decision |
| `reference/story-format.md` | The user gives a topic or rough idea instead of a finished script, or asks you to write/fix the script |
| `reference/script-to-episode.md` | **Always**: how to split a script into shots, which shot kind/camera/transition fits each line |
| `reference/episode-schema.md` | **Always**: every shot kind, field, overlay, with examples |
| `reference/kit-api.md` | Only for custom shots beyond the library |
| `reference/rendering-and-qc.md` | Rendering, voiceover timing, review checklist, known render bug |
| `reference/originality.md` | Before naming characters or using real game/brand characters |
| `examples/example-founder.ts` + `examples/example-founder.script.md` | A complete working episode (every shot kind) and the script it came from |

## Workflow

Follow these steps in order. Steps marked **(run)** need a shell. If you cannot run
commands (e.g. a plain chat model), produce the files and give the user the exact commands
from `prompts/README-other-chat-models.md` instead.

### 1. Intake (ask only what you can't infer)
- The **script** (required). If the user only has an idea, write the script first with
  `reference/story-format.md` and get a yes before animating.
- **Voiceover audio?** If yes, timing comes from it (step 3b). If no, timing is estimated at
  154 words/min, and the user can record to the finished timing or add TTS later.
- Channel **handle** for the watermark (default `@yourchannel`), captions on/off (default off;
  the reference style has no subtitles), music file (optional).

### 2. Set up the project (run, once)
```bash
cd template && npm install
```
Node 18+ is needed. Put audio in `template/public/` (`vo/`, `music/`, `sfx/`).

### 3. Timing: one narration sentence ≈ one shot ≈ 2–3 s
- **3a. No voiceover (run):** `python3 scripts/timing.py script.txt > timing.json`
- **3b. Voiceover (run):** `python3 scripts/transcribe.py public/vo/ep.mp3 > words.json`, then
  `python3 scripts/timing.py script.txt --words words.json > timing.json`

`timing.json` lists each shot line with its exact `seconds`. **Use those seconds unchanged**.
The engine adds them up to place every shot on the voiceover, so sync holds.
Without a shell, estimate seconds = words ÷ 2.57 + 0.15, and keep each shot at 1.5–4.2 s.

### 4. Write the episode (the main creative step)
Create `template/src/episodes/<slug>.ts` (or run `python3 scripts/new_episode.py <slug> "<Title>" timing.json`,
which writes a skeleton with every line already timed) and register it in
`template/src/episodes/index.ts`. Then, following `reference/script-to-episode.md`:

1. **Cast**: define each character once (kid/baby/adult looks). The same person as kid and
   adult = two cast keys (`you`, `youAdult`) with matching hair/skin colours.
2. **Chapters**: cold open → reset line → `Prologue` chapter card → childhood → age skip →
   `Chapter I…` → close with an `endCard`.
3. **Each line → one shot**: pick the `kind`, framing, camera, transition and overlays by the
   rules, and copy the line into `line`.
4. **Variety pass**: no two neighbouring shots with the same kind+framing+camera; alternate
   wide / medium / close; something new every 2–3 s; transitions only at scene or time
   changes (straight cuts inside a scene).
5. Check the `seconds` add up to the voiceover length (± 0.3 s).

### 5. Check (run): typecheck → contact sheet → fix
```bash
npx tsc --noEmit
npx remotion still src/index.ts <Id>-sheet out/<Id>-sheet.png --frame=0
```
Look at the sheet (one numbered frame per shot) with the checklist in
`reference/rendering-and-qc.md`. Fix and repeat. For motion, render 2–3 short ranges
(`--frames=a-b`) instead of the whole video.

### 6. Render (run)
```bash
bash scripts/render.sh <Id>
```
This renders with `--concurrency=1` (**required**: parallel rendering corrupts frames that use the
3D camera, as a repeated 3×3 tile pattern), then scans every frame for that corruption. Expect
roughly 30–40 s of rendering per second of video on a 4-core machine.

### 7. Deliver
Send the MP4 plus the contact sheet. List anything you approximated (e.g. "the battle is
implied with an impact flash, the kit has no fight animation").

## Non-negotiable style rules (details in `reference/style-bible.md`)
1. Outlines are never pure black (`#1f1612` warm ink). Flat fills plus ONE cel-shade tone, and a coloured rim light.
2. Childhood = bright `hill` / `day` world, chibi kids (head ≈ 45 % of height). Adult life gets darker
   (night, office, stage, interior, fire, scifi). That **brightness arc** is part of the storytelling.
3. Background is always blurred (depth of field) and always moving (wind, particles, people, lights).
4. Average shot 2–3 s. Each scene gets 2–4 shots: wide → medium → close/insert.
5. Overlays are the channel's UI: label + hand-drawn arrow for every new character, an age tag at age
   jumps, a location stamp at every new place, a chapter card at every chapter.
6. Big action is **implied** (impact star, flash, silhouette, newspaper, board, map), never a long fight.
7. Original characters only. Never copy the reference channel's characters, art, logo or watermark.

## What the kit can and can't do
**Can:** babies and kids (idle, walk, run, jump, tantrum, talk, wave, cheer, point, fist, hips, shrug),
adults (waist-up performer with 7 expressions and 8 gestures, talking, gaze, blinking, glasses),
older bust puppet (beret, beard, name tape), 6 sets plus 6 mood backdrops, city, office, stage,
audience, laptop/phone/LED wall with live UI, living photo → flashback, map, evidence board, big
numbers, title cards, end card, and 9 transition types.

**Can't (yet):** full-body adults, fights, vehicles, animals, real-world maps, specific
landmarks, vertical 9:16 layouts, lip-sync to phonemes (it uses a talk flap with beats).
For these, either imply them with the existing shots or write a custom shot (`reference/kit-api.md`),
and tell the user.
