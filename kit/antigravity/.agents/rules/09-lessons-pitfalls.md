---
trigger: model_decision
description: "Apply when debugging or QA-ing anything (visual glitches, framing misses, lighting, lint errors, voice mispronunciations, audio masking), and before every full render as a checklist."
---

# Lessons and pitfalls: every one of these happened in a real build

## Picture

| Symptom | Cause | Fix |
|---|---|---|
| Blank or flashing frames on a board or screen | A texture map swapped mid-render; parallel tabs load the new map late | Mount both versions and toggle `visible`, or draw both states into one canvas |
| A frame jumps in an otherwise smooth shot (QA spike) | A pose or prop switched without a spring; the yaw snapped; a key landed on the cut | Route through `bioPose` and `springTo`; put keys at least 3 frames inside the shot |
| Dead hold (20+ identical frames) | Locked camera + no idle life | The default 3% push; `withLife`, `lifeHands`, blinks, atmosphere flicker |
| Character missing from frame | Target offsets guessed against the wrong facing | A dedicated anchor + camera anchor pair (EP57 `c.ddWall`/`c.ddWallC`), az −35 |
| Camera inside a body or prop | `hand_r`/`chest` target with a small `dist` | Raise `el`, change `az`, increase `dist`, or aim at a custom point in front ("file" target, EP56) |
| Close-up blown out | A practical point light right next to the face or screen | Move the light, or cut its intensity for that shot; check the p95 L* |
| A creature's hands at its chin, not over its face | Arms not lifted far enough for a long-armed body | A dedicated `coverArms` (lift 1.62, elbow 2.3) and the head bowed (`headPitch` 0.6) |
| Horns, ears or accessories inside the cowl | Mounted on the head radius, not the cowl shell | Offset them outward to the shell surface |
| A held file or tray faces the wrong way, or floats | The prop was mounted on the hand when it should hang from the body | Body-mount it (tray, file) with an explicit position and rotation (`[0.96, π, 0]` for the EP56 file) |
| A pen or prop at the wrong scale or place | Copied from another hand size | Check it on the hand sheet; scale it to the hand, then fit the grip |
| A tee showed a belt, or the hem clipped | The wardrobe type assumed a belt | `tee` gets a hem shell and no belt |
| The pick-up beat read wrong | The reach and grip happened at the same time | Stage it: reach (pose) → close the grip (springs) → lift (`vic_reach_grip`, EP56) |
| Lying characters floated or faced the wrong way | Laid down about the wrong axis | Poses starting `lie_` rotate −π/2 about X, raised 0.13 m; head toward −Z |
| Premium PDF panels didn't match the stills | `round()` in one script, `int()` in the other | Both use `round(a + (b - a) * 0.62)` |
| PDF cover spilled onto a blank page | A story spine of 17 lines | The builder switches to a dense table above 13 lines |
| A clip header was unreadable | A near-white clip colour under white text | Pick dark clip colours |
| The camera stared at the floor (EP58 H43) | Target was an anchor whose `p` has y = 0 (a standing spot) | Aim at a body part (`cop2.chest`), or give camera anchors a real height |
| Table props hid the subject down a long table (EP58 H33) | Candelabras sat on the axis between camera and subject | Step centre-line props aside for that beat (`two ?` offsets), or move the camera off-axis |
| An insert lost its prop after a set change (EP58 H31) | The insert's anchor still pointed at the old prop position | Move insert anchors with their props |
| A wide's camera ended up outside the room or inside a wall (EP58 H41, H46, H48) | `az 0` puts the camera along the facing direction, sometimes behind a wall | Check `az`/`dist` against the room size; turn the character (`turn` through `springTo`) instead of pushing the camera through walls |
| The female guest's "flow" hair rendered as a spiky crown | `flow` is the spiky anime style | Long feminine hair: `braid`, `bob` or `ponytail` |
| The gown showed the legs through a front slit | The hakama panel layout keeps gaps between panels | The `gown` wear overlaps the panels (`gp` 0.16 rad) |
| Board too bright and warm against the reference (EP58: L* 51, warm +0.17) | Near-white tablecloth + rig `k` 0.55 + strong chandelier | Measure the board and lower `k`, fill and the brightest surfaces until L* is about 35–40 |

## Code and lint

- An unused helper fails `noUnusedLocals`. Delete it; don't comment it out.
- `useMemo` dependencies must be complete (`react-hooks/exhaustive-deps`). For canvas textures keyed by content, pass a
  `key` string.
- `Math.random` breaks determinism and the lint review. Use a seeded hash.
- Duplicate keys in a pose or expression object literal fail the TypeScript build. Search before adding `l_stare`.
- A recursive helper (`JK()` wrapping itself after a find-and-replace) blows the stack. Replace once, with care.
- Function arity changes (a `shade2(hex, f)` call with three arguments) only show in `tsc`, so run the lint after every
  edit batch.
- The repo's `tsc` compiles every `.ts` file it can find, including a nested kit copy. Keep `kit`, `out` and
  `node_modules` in `tsconfig.json` `exclude`.
- `design.ts` has runtime assertions on anchors. If an assertion fires, the anchor name is wrong, not the assertion.

## Voice

- Misheard words ("innocent", "page", "SCP", "096", names): fix them with `[word](/IPA/)` overrides. Re-verify with
  Whisper every time.
- A double replacement (Daredevil inside Daredevil's) produced a broken token. Use a lookbehind, or replace the longest
  form first.
- A multi-token number ("five-eleven", "511") breaks the caption word count. Merge it into one caption word.
- Kokoro weakens function words ("he could use" heard as "he'd use"). Stress them with an override:
  `[could](/kˈʊd/)`.
- Many short lines (35 in EP58) add up to long gaps. Tighten with `lps02_vo_tighten.py <vo> <pub> 200 380`
  (0.2 s between lines, 0.38 s before "But"), then add the deliberate pauses in the hinge script.

## Sound

- A scream on top of the word "screams" masked the voice (2.8 dB). Place big effects after the word ends, lower the gain,
  and set `maxlen` to 0.6.
- A phone bell masked the speech band. Brighten it (4.3 kHz) and lower it; the carve does the rest.
- Line hiss or room tone gave a "background noise" complaint. No beds of any kind; floor-gate the master at −70 dBFS.
- A long effect tail rang under the next line. Cap every cue at `MAXLEN` 0.7 s with a 30 ms fade to zero.
- Clock ticks fell into the preserved pause (EP58, −38.6 dB). Stop anticipation cues more than a second before the
  reveal word (`if at(...) < W("chair") - 1.15`), then measure the gap: it must read −120 dB or lower.

## Process

- **Render stills before the full render**, and look at every shot (`round(a + (b - a) * 0.62)`). A full render takes about
  25 minutes on CPU; a still pass takes 2.
- Fix a bad shot by re-rendering only its frame range (`--frames=a-b`) and splicing it in with the ffmpeg concat filter.
  Never re-render the whole video for one shot.
- QA spikes that are planned (a hard cut to black, a camera flash, a head snap) are listed in the plan. Everything else on
  the spike list is a bug until proven otherwise.
- Props that change state (a notebook that opens, a door, a lid) must animate between states over several frames. A
  prop that swaps from closed to open between two frames shows up as a QA spike and reads as a glitch (EP59 I05). Give it
  a 0..1 driver (`openK`) eased over at least 0.3 of the shot. A fast swing of a dark cover over a white page still
  causes small spikes. That is real motion and is fine; a one-frame jump is not.
- Before framing a hand insert, compute where the hand really is with FK (`partWorld(pose, look, anchor, yaw, "hand_r")`;
  bundle a tiny script with esbuild). A seated character's reaching hand can end up inside the mattress or the table
  (EP60: Peter's hand was 10 cm under the mattress top), and then every camera on it shows furniture. Fix the pose first,
  then frame the shot.
- A lying character (`lie_*` poses) is laid on its back, so arm `lift` points the arm at the ceiling. For arms resting
  on the bed use a lying pose with lift about 0 and a small elbow bend (`lie_may`).
- A walking character in a close-up leaves the frame: the camera aims at the anchor, not at the walk. Centre the walk on
  the anchor (move from -d/2 to +d/2) and keep close-up walks short (0.3 m).
- A character with `cam.target` aimed at its head who steps toward the camera walks into the lens. Keep `move` small or
  pull the camera back.
- If a scene needs music but the channel rule is one-shots, build the score from separate short notes (a three-note
  motif played as three one-shots), never from a held bed. Silences that matter ("Erased.") must measure -240 dB: check
  that no tail from the previous shot leaks into them.
