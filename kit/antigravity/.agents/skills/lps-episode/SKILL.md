---
name: lps-episode
description: Make a complete InkRush/LPS 9:16 versus Short from a script (and character sheet), from scaffold to final MP4. Use when the user uploads or pastes a new episode script, asks to "build this one", "plan this episode", "make the video", or "render it directly".
---

# LPS episode: from script to final video

This is the master workflow. It calls the phase skills in order. **Gates are hard stops:** do not start a phase until the
previous gate holds. Report progress to the user after each phase, in one line.

## 0. Read the input

- The script (often `EPNN_Polished_Script.md` or similar) holds the title, the narration lines and sometimes per-line
  visual notes.
- The character sheet describes the hero, the threat and the supporting cast (look, clothes, personality, signature colour).
- Decide the episode number `NN` (next free `src/LpsEpNN`) and the title ("Could X Survive Y?").
- If the user said "plan" or "build this one planning", stop after phase 3 (the PDF) and ask for approval. If they said
  "render directly", run all phases without stopping, but still pass every gate.

## 1. Scaffold

```bash
python3 scripts/lps_new_episode_v2.py NN "Could X Survive Y?"
npm run lint
```

This clones EP57 into `src/LpsEpNN`, the storyboard source, the board meta, the audio and hinge scripts, and the model
sheet, and registers the composition. Paste the user's script into `public/lpsNN/script.txt`: **one beat per line, the
user's words exactly**, ideally 14–18 lines. Rules: `.agents/rules/08-script-story.md`.

## 2. Voice: skill `lps-voiceover`

**Gate:** the Whisper transcript matches `script.txt`; `public/lpsNN/voice.wav` and `voiceover.json` exist; the
suspense pauses are placed.

## 3. Storyboard + premium PDF: skill `lps-storyboard-pdf`

This covers the cast design, set design, the shot list, the timing, first stills, the model sheet and the PDF.

**Gate:**
- 40–45 shots;
- every shot has a set, camera, cast keys, action, mechanics, sounds and a `bg` line;
- the PDF is made and shown to the user;
- in plan mode, the user approves.

## 4. Build the scenes: skill `lps-build-scenes`

This covers full set dressing, worn wardrobe, acting per shot, hands and grips, physics, camera fixes and overlays.

**Gate:**
- `npm run lint` passes;
- a still of every shot has been reviewed (no camera in a body, no missing character, nothing blown out, the hands
  read);
- the planned spikes are listed.

## 5. Sound: skill `lps-sound-mix`

**Gate:** −14.8 LUFS, ≤ −1 dBTP, clarity ≥ 12 dB in every speech shot, and pauses at −120 dB.

## 6. Render, QA and deliver: skill `lps-render-qa`

**Gate:**
- the QA script shows only planned spikes and no dead holds;
- the contact sheet has been checked;
- `out/lps_epNN_final.mp4` is muxed;
- loudness is confirmed.

## 7. Write-up

- `docs/lps/NN-epNN-build-plan.md` follows the EP57 pattern: the voice, the surfaces, a sets table, the cast, the animation
  and hands, and the sound.
- Regenerate the PDF from the final video with `python3 scripts/lps_board.py NN --from-video out/lps_epNN_final.mp4`.
- Deliver to the user:
  - the final MP4;
  - the premium PDF;
  - the model sheet;
  - the contact sheet;
  - a short summary of the sets, wardrobe, hands and sound.
- Optional: the thumbnail (skill `lps-thumbnail`).

## Quality bar (what the user expects)

- Background detail on every set: textured floors and walls, furniture, props, wear, practical lights, atmosphere. Each
  scene feels different (palette, light, sound).
- Clothes are worn, with their details (seams, hems, collars, emblems).
- Hand and finger movement reads as animation, never a still: grips roll closed, fingers tremble, props lag the hand.
- Everything flows: springs, no snaps, every shot moving, cuts on the words.
- The sound is clean: no background noise, the voice is always clear, and the silent hinge stays silent.
