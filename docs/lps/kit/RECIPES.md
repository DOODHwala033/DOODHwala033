# LPS Recipes: from any script to a finished 9:16 Short

Each recipe is a fixed procedure. The **gate** at the end of a step must pass before moving on.
The full command list is in §9.

## 1. Script recipe (`TEMPLATES/script_template.md`)

1. **Pick the matchup.**
   - The villain's strength must be able to become his downfall.
   - The hero must be able to win by being himself.
2. **Fill the 11-line skeleton:**

| Line | Job |
|---|---|
| L1 | Title |
| L2 | Villain + impossible rule ("because") |
| L3 | Hero: superlative + concrete extreme + "like you" joke |
| L4 | The tool and its limit |
| L5 | The plan / bait |
| L6 | The trap image |
| L7 | "But" turn |
| L8 | The chain |
| L9 | The villain walks into it himself |
| L10 | The lock (punch) |
| L11 | Verdict that loops into L1 |

3. **Count words:** 185–215 in total. Merge short sentences into causal chains.
4. **Checks before moving on:**
   - "But" at about 60%;
   - one rule of three;
   - at least two specific numbers;
   - one relatable joke;
   - a narration loop.

**Gate:** word count in range; every line contains an image the animator can draw.

## 2. Voice recipe

1. **Write the script file:** `public/lpsNN/script.txt`, one line per row. Spell out numbers the voice must say ("two A M", "eleven fifty-eight").
2. **Record.** Use ElevenLabs Joe with Scribe, or the free voice:
   `~/.venvs/tts/bin/python scripts/kokoro_tts.py public/lpsNN/script.txt out/lpsNN_vo --voice am_michael --speed 1.3`
3. **Tighten the line gaps:**
   `~/.venvs/tts/bin/python scripts/lps02_vo_tighten.py out/lpsNN_vo public/lpsNN`
4. **Verify word for word:** `WHISPER_MODEL=small.en node scripts/transcribe.mjs <copy of voice.wav>`. Compare against the script; Whisper splits words and writes numbers as digits, so ignore those.

**Gate:** 61–64 s, and every word is present.

## 3. Storyboard recipe (`TEMPLATES/storyboard_template.py`, or the scaffolded `epNN_storyboard_src.py`)

One `S(...)` row per shot:
- id, clip, line, target duration, set, size, caption;
- camera `C(target, az, el, dist, lens, push/orbit/crane/pan)`;
- cast with keys `(frame, pose, expression)`;
- picture, body mechanics, effects, sound;
- `handoff` on the last shot of each clip.

**Shot recipes by beat**

| Beat | Shots | Recipe |
|---|---|---|
| Hook (L1) | 2 | ECU of the hero's eyes (85 mm, ≥1 m) → wide-low villain silhouette in his iconic set |
| Villain rule (L2) | 4–6 | Wide-high establishing → tilt-up "years" → evidence detail → two MCUs of the rule in action → a top-down reticle (sets up a match cut) |
| Hero (L3) | 3–4 | Top-down hero in his habitat → CU face + IQ / sparkle sticker → wide action gag → the "like you" mirror shot (a different person in the same pose) |
| Tool + limit (L4) | 2–3 | Low-MS hero using the tool → the tool working on something small → the limit (light dims, the tool fails, "tch") |
| Bait (L5) | 2–3 | Medium at the bait location → **punch** CU with a stamp sticker → the villain's reaction (grip, ゴゴゴ, vein) |
| Trap (L6) | 3–4 | Wide exterior establishing → hero settles in → **long hold** on the trap image → **punch** ECU of the trigger (handle, phone, clock) |
| "But" (L7) | 3–4 | Low-wide entrance → MCU "?" (not who we expected) → top-down contact (ink-shadow flash) → **punch** frozen orbit |
| Chain (L8) | 2–3 | **Punch** macro of the tiny cause → medium puppet action → insert UI (phone / screen) |
| Villain walks in (L9) | 4–5 | His phone / reaction → memory (sepia) of his vanity → wide approach → hero's one-eye CU → **long hold** on the entrance |
| Lock (L10) | 3 | Top-down contact → fast push on the hero (eyes fully open, speed lines) → **punch** frozen villain (white eyes, reticle, stamp) |
| Verdict + loop (L11) | 3–4 | Wide consequence (police, crowd) → villain's quiet CU → hero's lazy beat → ECU matching shot 1 |

**Rhythm rule:** give punch shots a target of 0.55–0.75 s and holds 2.5–2.8 s. The timing script scales each line to the real voice, so punches stay under 1 s and holds stay long.

**Gate:**
- 40–44 shots;
- 6 clips, each ending on a stated handoff;
- ≥5 punch cuts and 2–3 holds after timing.

## 4. Timing recipe

`node scripts/lps_timing.mjs public/lpsNN blender/lps/epNN_storyboard.json src/LpsEpNN`

- Each line's shots share the real window `[line start − 3 f, next line start − 3 f)` in the storyboard's proportions.
- Shot 1 starts at frame 0.

**Gate:** clip boundaries land on line starts; mean shot length about 1.4–1.55 s.

## 5. Animation recipes (`src/LpsEp02/motion.ts`, shared)

**Pose library:**

| Group | Poses |
|---|---|
| Standing | stand_idle, slouch, stand_coat, admire_tilt |
| Hand sign | seal_anticip, seal_rat |
| Crouch on a chair | crouch_type, crouch_eat, crouch_think |
| Seated | sit_desk_type, sit_desk_phone, anchor_sit, guest_chair_slouch, yawn_sit, sit_bed_edge, reach_lamp, sit_armchair_grip, sit_phone_look, car_seat |
| Floor / lying | sit_wall_lean, sit_wall_seal, lie_clouds, lie_catch_paper, lie_yawn_stretch |
| Action | phone_type, paint_a / paint_b, frozen_step, frozen_coat, door_open_step |
| Walk cycles (procedural) | walk_*, cuffed_walk_*, sneak |

**Keys**
- `[frame, pose, expression]`, with frames relative to the shot.
- Transitions run 4–14 frames: an anticipation dip in the first 25%, an ease-in-out, and a 4% overshoot that settles.
- Snappy beats use short gaps; slow characters (the wired genius) use ≥14 frames.

**Idle life on every pose**
- breathing over 42 frames;
- a slow weight shift;
- head drift;
- deliberate stillness for the genius and the villain.

**Faces**
- Blinks every 2.5–4 s, 2 frames shut. Never for the wired genius (one allowed blink at his reveal).
- Expressions blend lids, pupils and brows over 4 frames; the mouth switches at the midpoint.

**Acting layer** (`act()` per shot): typing taps, bites, thumb twitches, head scans, glove clenches, tremble, walk distance (`move`).

**Special bodies**
- **Lying:** wrap the character in a −90° X root, lifted 0.13 m; camera targets use the same transform.
- **Seated:** the seat anchor's direction wins over the storyboard yaw.

**Gate:** mid-frame stills of all shots read correctly (step 7).

## 6. Set, effect and lighting recipes

**Sets**
- Built from simple primitives, densely dressed.
- One practical light per mood:
  - a laptop or monitor glow;
  - a bulb with a light cone;
  - a TV glow;
  - a neon sign;
  - the sun through a door.
- Anchors are named points; a character at an anchor faces +Z at yaw 0.

**Ink shadow** (`InkShadow`): a stylised black strip with a head blob, driven from → to by `k`. At the contact, add a `ContactFlash` plus a thump sound plus the hand sign.

**Screens**: a `Screen` with a per-frame canvas painter keyed by shot id (`src/LpsEp02/screens.ts`).

**Grades**
- Roof sky gradient.
- Dawn orange.
- Sepia memory: CSS `sepia(0.85)` on the whole frame.
- Dark sets: shadow fill.

## 7. QA recipe (gates that caught real mistakes)

1. **Mid-frame stills of every shot** (`node scripts/stills.mjs LpsEpNN "<mid frames>" out/qa`, then contact sheets). These caught:
   - cameras inside walls or below floors;
   - screens facing away;
   - props blocking characters;
   - masks not passed;
   - hair over faces;
   - framing that missed the eyes;
   - wrong seat directions.
2. **Handoff stills:** the last frame of each clip next to the first frame of the next, plus the loop.
3. **Audio clarity** (stems + `vo_snr`): the voice is ≥12 dB clear of everything in the speech band where speech exists. Word-tail-only windows don't count.
4. **Full render, then frame-by-frame motion QA of every frame** (`scripts/lps01_compare.py`):

| Result | Meaning | What it caught |
|---|---|---|
| A spike inside a shot | A pop or glitch | Stickers appearing at full size; a hand teleporting in 2 frames; a one-frame caption blank |
| A ~zero-change shot | A dead hold | n/a |

5. **Reference comparison:** pacing histogram, lighting stats, shot-size mix.

## 8. Clip-linking recipe (six 10 s clips)

1. **Split at line starts** about every 10 s: C1 = L1–L2, C2 = L3–L4, C3 = L5–L6, C4 = L7–L8, C5 = L9–L10, C6 = L11.
2. **Choose each handoff before writing the shots:**
   - a top-down → top-down **match cut**;
   - the same pose finishing in a new place (**continued action**);
   - a trigger and its result (**cause → effect**);
   - a **loop** back to shot 1.
3. **Put a sound bridge on every handoff:**
   - a whoosh 0.15 s before the cut;
   - or a sound that starts in clip N and ends in clip N+1.

## 9. Commands, start to finish (example episode 03)

```bash
python3 scripts/lps_new_episode.py 03 "Could X from Show catch Y?"        # scaffold
#   write public/lps03/script.txt and blender/lps/ep03_storyboard_src.py (recipes 1 + 3)
~/.venvs/tts/bin/python scripts/kokoro_tts.py public/lps03/script.txt out/lps03_vo --voice am_michael --speed 1.3
~/.venvs/tts/bin/python scripts/lps02_vo_tighten.py out/lps03_vo public/lps03
ffmpeg -i public/lps03/voice.wav -c:a libmp3lame -b:a 160k public/lps03/voice.mp3
python3 blender/lps/ep03_storyboard_src.py
node scripts/lps_timing.mjs public/lps03 blender/lps/ep03_storyboard.json src/LpsEp03
npm run lint
node scripts/stills.mjs LpsEp03 "<mid frames>" out/lps03_qa                # QA 1 (+ handoff stills)
python3 scripts/lps_audio_auto.py public/lps03 src/LpsEp03 blender/lps/ep03_storyboard.json out/lps03_mix.wav
ffmpeg -i out/lps03_mix.wav -c:a libmp3lame -b:a 192k public/lps03/mix.mp3  # set audioFile to lps03/mix.mp3 in Root
npx remotion render LpsEp03 out/lps_ep03.mp4 --gl=swangle
ffmpeg -i out/lps_ep03.mp4 -i out/lps03_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/lps_ep03_final.mp4
python3 blender/lps/storyboard_pdf.py ep03_storyboard.json ep03_storyboard_src.py lps_ep03_storyboard && node scripts/html2pdf.cjs out/lps_ep03_storyboard.html out/lps_ep03_storyboard.pdf
```

**Notes**
- New sets, poses and stickers go into the shared modules:
  - `src/LpsEp01/sets.tsx` (sets);
  - `src/LpsEp02/motion.ts` (poses);
  - the episode's `overlays.tsx` (stickers).
- New characters go into `src/Lps/design.ts` (`LOOKS`), using the feature flags: hair style, eye bags, barefoot, cap, coat, tie, badge, glasses, silhouette, mask.
- For Blender, use `blender/lps/` and `docs/lps/05-blender-mcp-guide.md`. The kit (`lps_kit.py`, `lps_sets.py`, `lps_shots.py`) reads the same storyboard JSON.
