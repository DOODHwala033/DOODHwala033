# LPS Style Kit: the Low Poly Stick-style animation system for any script

Everything learned and built while studying the Low Poly Stick channel and making three videos:
- **LPS-EP01 v2** "Could Shikamaru Catch Red John?";
- **LPS-EP02** "Could L Catch Red John Without Leaving His Chair?";
- the 5 s turntable.

It covers the rules, the recipes, templates, the working code and the learning notes.

## Start here

1. **`STYLE-BIBLE.md`:** the rules of the style (script, voice, characters, lighting, camera and cutting, overlays, sound, continuity), with measured targets.
2. **`RECIPES.md`:** step-by-step procedures from any script to a finished Short. Every step has a gate, and §9 is the full command list.
3. **`TEMPLATES/`:**

| File | Use |
|---|---|
| `script_template.md` | The 11-line script skeleton |
| `plan_template.md` | Six-clip plan with handoffs and gates |
| `storyboard_example_ep01v2.py` | A complete 41-shot storyboard source to copy from |

## What's in the zip

| Folder | Contents |
|---|---|
| `kit/` | This README, the style bible, the recipes, the templates |
| `learning/` | The research behind the rules (see the table below) |
| `code/src/Lps/` | Characters (design data, face painter, FK body with props), calibrated light rig, character sheets, turntable |
| `code/src/LpsEp01/` | Template episode: composition, the set library (rooftop, studio, motel exterior/room) with the ink-shadow mechanic, overlays |
| `code/src/LpsEp02/` | Shared motion library (poses, walks, idle life, expressions), forward kinematics for cameras, screen UIs, sets (L's room, CBI, dark room, lab, car, office, street, student), second example episode |
| `code/scripts/` | See the scripts table below |
| `code/blender/lps/` | Blender kit for the same storyboards (characters, rig, poses, sets, shot builder), storyboard sources and JSON, the PDF renderer |
| `examples/` | Character sheets, storyboard PDFs, the handoff sheet, QA contact sheets, and both finished videos |

**Learning notes in `learning/`:**

| File | Topic |
|---|---|
| `01-channel-study.md` | What performs, script beat map, visual rules |
| `06-frame-study.md` | Construction and face rules from 23 frames |
| `07-camera-lighting.md` | Cut statistics, lighting numbers, rig |
| `08-script-craft.md` | The 12 writing rules, with two scripts written to them |
| `11-ep02-vs-reference.md` | Measured comparison and improvement scope |
| `12-ep01-build-plan.md` | The six-clip plan with results |
| `03-character-bible.md`, `05-blender-mcp-guide.md` | Characters, and the Blender route |

**Scripts in `code/scripts/`:**

| Script | Job |
|---|---|
| `lps_new_episode.py` | Scaffold a new episode |
| `lps_timing.mjs` | VO → shot frames |
| `lps_audio_auto.py` | Sound mixed automatically from the storyboard's sound lines, with the voice clean chain and the balance rules |
| `lps_vo_clarity.py` | Voice clarity per shot |
| `lps01_compare.py` | Frame-by-frame motion QA + reference comparison |
| `lps02_vo_tighten.py` | Tighten VO line gaps |
| `kokoro_tts.py` | Free voiceover |
| `sfxlib.py` | Procedural sound effects |
| `html2pdf.cjs` | HTML → PDF |
| `lps01_audio.py`, `lps02_audio.py`, `lps01_timing.mjs`, `lps02_timing.mjs` | The hand-tuned versions used for the two episodes |

## Using the code

The code runs inside this repo's stack:
- Remotion 4 + React Three Fiber (`@remotion/three`), three.js 0.186;
- ffmpeg;
- Python 3 with numpy;
- Kokoro in `~/.venvs/tts`.

`CLAUDE.md` applies:
- 3D inside `<ThreeCanvas>`;
- every motion from `useCurrentFrame()`;
- overlays outside the canvas;
- render with `--gl=swangle` on a machine without a GPU.

**To use it in another Remotion project:**
1. Copy `code/src/*` into `src/` and `code/scripts/*` into `scripts/`.
2. Register the compositions in `Root.tsx`. The examples are `LpsEp01`, `LpsEp02`, `LpsSheet`, `LpsSheetEp02` and `LpsTurntable`.

## Not included

- The reference channel's own frames and videos. They were used only for private study.
- Large WAV masters. They regenerate from the scripts.
