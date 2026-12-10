# InkRush LPS kit: agent instructions (always on)

This workspace makes **narrated 9:16 versus Shorts** in the InkRush / LPS style: "Could [hero] survive / catch / beat [threat]?"
60–70 s, 1080×1920, 30 fps, 40–45 shots cut every ~1.5 s. The cast is low-poly 3D people in worn clothes, with real hands that
grip and tremble, on fully dressed, textured sets. Captions are WORD POP, the voice is a narrator, and every sound effect is a
designed one-shot with no background noise.

Four finished episodes ship with the kit (EP54–EP57). **EP57 (`src/LpsEp57`) is the scaffold template.** When unsure how
something is done, open EP57 and copy the pattern.

**EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?" (`src/LpsEp58`) is in progress.** The voice, the cast,
the five dressed sets, the 47-shot storyboard, the premium PDF and the sound mix are done. It is the worked example of:
- the split-screen frame 0 (`SPLIT` + `SceneView`);
- sepia memories (`SEPIA`);
- the `gown` wear;
- the `cigar`, `wineglass` and `card` props.

EP58 and EP59 are rendered (`examples/EP58_final.mp4`, `examples/EP59_final.mp4`). EP59 is the worked example of:
- a progressive grade (`GRADE` per clip);
- the `pigtails` hairstyle and the `eyeGlow` look field;
- a recurring sound and picture motif (the pen touch at I02/I06/I42/I44).

**EP60 "Spider-Man's Deal With the Devil" (`src/LpsEp60`)** is planned and mixed, ready for `/lps-render-qa`. It is the
worked example of:
- a colour script graded per set (`GRADE(clip, set)`: memories warm, hospital cold, everything desaturated after the deal);
- a per-shot freeze frame (`FREEZE`) and a per-shot key-light scale (`SHOT_K`, the devil's dark corner);
- a score built only from one-shots (the felt-piano `motif()` and `cello()` in `scripts/lps60_audio.py`);
- the `long` / `bun` hair, `cannula`, `highCollar`, the `spider` emblem, the `ring` / `ringpalm` / `spidermask` props;
- hand-insert cameras checked against FK (`partWorld`): see the lessons file.

**Style reference:** the Polystick (Low Poly Stick) channel. The study is `docs/research/24-reference-polystick-study.md`
and the rules are `.agents/rules/10-reference-style.md`. Its frames are in `reference/`. Compare boards side by side with
`scripts/lps_refcompare.py`.

## The workflow (always in this order: the skills hold the details)

| # | Phase | Skill | Gate (do not continue until it holds) |
|---|---|---|---|
| 1 | Scaffold | `lps-episode` | `python3 scripts/lps_new_episode_v2.py NN "Title"` ran; `npm run lint` passes |
| 2 | Voice | `lps-voiceover` | Whisper transcript matches `script.txt` word for word; pauses placed |
| 3 | Storyboard + PDF | `lps-storyboard-pdf` | 40–45 shots; premium PDF + model sheet made; **the user approves the PDF** |
| 4 | Build scenes | `lps-build-scenes` | Sets dressed, cast worn, acting + hands + physics in, every still QA'd |
| 5 | Sound | `lps-sound-mix` | −14.8 LUFS, ≤ −1 dBTP, speech-band clarity ≥ 12 dB every shot, pauses −120 dB |
| 6 | Render + QA | `lps-render-qa` | No unplanned spikes, no dead holds, contact sheet checked, final MP4 muxed |
| 7 | Thumbnail (optional) | `lps-thumbnail` | 1080×1920 and 1280×720 stills |

The user's input is usually a **script + character sheet** (markdown). Keep the user's words exactly. Plan first, show the
PDF, then build. When the user says "render directly", still run every gate yourself.

## Non-negotiable rules (detail in `.agents/rules/`)

1. **Stack:** Remotion 4 + React Three Fiber inside `<ThreeCanvas>`. No other 3D engines, caption libraries or editors.
2. **Determinism:** every motion is a pure function of `useCurrentFrame()`. Never use `useFrame`, `THREE.Clock`, `Math.random`
   or `Date`; use the seeded `hash()` instead. Physics is integrated from the shot's first frame (`biokit`, `physkit`).
3. **Worn wardrobe:** clothes are garment shells (`look.wear`), never painted on the body.
4. **Hands are alive:** every pose has a grip (`POSE_GRIPS`), fingers spring closed one at a time, resting hands get finger
   life, held props lag the hand (`holdSway`). No still hands, ever.
5. **Nothing is ever frozen:** locked shots drift (a 3% push), idle breathing and blinks, head twitches in serious beats.
6. **Sets are dressed:** a textured floor, walls and ceiling (`useSurface`), at least 8 story props, practical lights,
   atmosphere. Never a bare box.
7. **Sound:** one-shots only (`MAXLEN` 0.7 s), no beds, no room tone, no background noise. Effects are carved out of the
   300 Hz–4 kHz band under words. Silence is digital zero.
8. **Captions:** WORD POP (`captionStyle: "pop"`), with keywords coloured per episode in `KEYWORDS`.
9. `npm run lint` (eslint + tsc) must pass before any render.
10. **Never swap a texture map mid-render:** mount both versions and toggle `visible`.

## Where things are

- `src/Lps/` is the shared library:

  | File | What it holds |
  |---|---|
  | `design.ts` | looks, poses, expressions, proportions |
  | `Character.tsx` | the body, hands and props |
  | `Wardrobe.tsx` | garments |
  | `face.ts` | painted faces |
  | `handkit.ts` | grips, finger life, holding physics |
  | `biokit.ts` | spring joints, balance, joint limits |
  | `physkit.ts` | cape, braid, topple, debris, smoke, shockwave |
  | `textures.ts` | 22 procedural surfaces |
  | `Lights.tsx` | the light rig |
  | `captionStyles.tsx` | captions |

- `src/LpsEp02/motion.ts` holds the shared pose library (`EXTRA_POSES`), sampling, ease, idle life and blinks; `fk.ts`
  holds the body-part world positions used for camera targets.
- `src/LpsEpNN/` holds one episode: `Episode.tsx` (cast, acting, hands, camera, captions), `setsNN.tsx` (sets, anchors,
  lights), `overlays.tsx` (2D titles and stamps), and the generated `storyboard.ts` and `timing.ts` (never edit by hand).
- `blender/lps/epNN_storyboard_src.py` is the storyboard source, a Python data file. Blender itself is not used.
  `storyboard_premium.py` builds the PDF.
- `scripts/` holds the voice, timing, stills, PDF, mix, QA and scaffold tools. `docs/` holds `STYLE-BIBLE.md` (the look,
  with numbers), `CODE-MAP.md` (API reference), `templates/` (script, character sheet, board meta), worked build plans
  and storyboards in `docs/lps/`, and research in `docs/research/`.
- Every bug hit so far and its fix: `.agents/rules/09-lessons-pitfalls.md`. Read it before debugging.

## Machine notes

- **Render:** `npx remotion render LpsEpNN out/lps_epNN_video.mp4 --muted`. On a machine without a GPU, add `--gl=swangle`.
- **Python** (voice and sound) runs from `.venv` (Python 3.12; `pip install -r requirements.txt`). ffmpeg must be on PATH.
- On Windows, use `.venv\Scripts\python`, and quote paths that contain spaces.
