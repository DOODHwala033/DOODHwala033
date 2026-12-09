---
trigger: model_decision
description: "Apply when writing storyboard shots or fixing framing: shot sizes, lenses, camera targets and moves, cut rhythm, clip handoffs."
---

# Camera and cutting

## Rhythm

- 40–45 shots for 60–70 s. **The mean shot is about 1.5 s** (min 0.75 s, max 3 s for a held hinge or reveal). A cut lands
  every 1–2 s, and on the word the picture illustrates.
- Shots are grouped in **clips** (6–9), one story beat each, with a colour and a name on the PDF. Each clip ends on a
  **handoff** into the next: a match cut, continued action, cause then effect, or a hard cut to black.
- The shot's `caption` field holds the words spoken under it. `scripts/lps_timing.mjs` splits each script line's time
  across its shots in proportion to their `dur`, so a shot's `dur` is a relative weight. The VO decides the real length.

## The shot record (`blender/lps/epNN_storyboard_src.py`)

```python
S("G21", clip, line, dur, "corridor", "MCU", "caption words", C("c.ddWallC", -35, 4, 1.4, 40, push=0.05),
  [D_("c.ddWall", (0, "dd_feel", "dd_calm"))],
  "What we see (one sentence).", "Body + hand mechanics.", ["effects"], ["sounds"], handoff="")
```

- `C(target, az, el, dist, lens, push=, orbit=, crane=, pan=)` defines the camera:

  | Argument | Meaning |
  |---|---|
  | `target` | `"char.part"` (head, eyes, chest, neck, hips, feet, hand_r, phone) or an anchor name |
  | `az` | degrees around the target, relative to its facing (0 = in front, 180 = behind) |
  | `el` | elevation in degrees |
  | `dist` | metres |
  | `lens` | mm (fov from a 36 mm sensor) |

  Moves are fractions over the shot: `push=0.06` closes 6% of the distance, `orbit` is in degrees, `crane` in metres,
  `pan` in degrees.
- **Lens:** 24–28 for rooms and scale, 32–40 for people, 45–55 for faces and hands, 60+ for compressed telephoto
  insert detail.
- **Shot sizes:** WIDE (where are we), MS (who and what), MCU/CU (feeling), ECU (eyes and lenses), INSERT (hands, props,
  paper), POV, OTS, LOW (power, scale), HIGH (smallness).

## Rules learned the hard way

- **Every shot moves.** If a shot has no move, the episode adds a 3% push, so no frame is ever dead. Shots longer than 2 s
  get a real move (a push of 0.05–0.12, or an orbit of 6–12°).
- **The camera must never sit inside a body or a wall.** With `hand_r` or `chest` targets at `dist` under 0.8, check the
  still. If the camera clips, raise `el`, change `az`, or aim at an anchor placed in front of the subject.
- **Frame the real body part.** Targets are sampled at the middle of the shot from the posed body (`partWorld`), so a
  crouching character's head is where it really is. If a character keeps missing frame, the fix is an anchor + camera
  anchor pair (EP57 G21: `c.ddWall` + `c.ddWallC` at az −35), not repeated offset guesses.
- **Low angle** (el < 3) for scale and threat. **High angle** (el > 30) for smallness or a reveal. **Eye level** to
  connect.
- **Frame 0 is the hook:** a striking frame with the title overlay, never a black or empty frame.
- **The ending cuts on the last word** (or before it) and loops back to frame 0. It never fades out.
- **Planned hard cuts** (a cut to black before a reveal, a flash) are deliberate spikes in QA. List them in the plan, so QA
  can tell them from bugs.
- **Shake** (`shakeAt(shot, lf, len)`) only on impacts, screams and sprints past the camera. It decays exponentially and is
  never constant.
- **Per-shot fixes live in `Episode.tsx`** (`CAM_FIX[id] = { az, el, dist }`). Better still, fix the storyboard source and
  regenerate.
