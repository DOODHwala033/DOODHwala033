# LPS-EP01 · building it in Blender with Blender MCP

**Status:** the kit in `blender/lps/` is written against the stable `bpy` API for Blender 4.2 LTS and 5.x.
It has **not been run yet.** Blender couldn't be installed in the cloud container where it was written.
A static check confirmed two things:
- Every pose, expression and anchor that the storyboard names exists in the kit.
- All four Python files compile.

Expect one round of small fixes on the first run (§6 lists the likely ones).

## 1. What runs where

| Piece | Where | What it does |
|---|---|---|
| `storyboard_src.py` | Anywhere (plain Python) | Single source for the 43 shots. Writes `storyboard.json` and `docs/lps/04-storyboard.md`. |
| `lps_kit.py` | Inside Blender | Characters (procedural low-poly, FK rig, faces with shape keys), 41 poses, 15 expressions, blink, pupil look, pigeon |
| `lps_sets.py` | Inside Blender | 7 set blockouts with lights and 30 named anchors |
| `lps_shots.py` | Inside Blender | Builds the whole episode: sets, cast, every pose key, a camera per shot with its move, and timeline markers bound to the cameras, so the cuts play back live. Also `render_shot()`. |

Blender MCP (the `blender-mcp` add-on plus its MCP server) gives Claude a tool that executes Python inside your open Blender.
That's how these files run.

**Blender runs on your computer, not in this cloud session.** So either:
- **(a)** use Claude Desktop or Claude Code on your computer with Blender MCP connected; or
- **(b)** attach your computer to this session through Remote Control, and I can drive it from here.

## 2. One-time setup

1. Install **Blender 4.2 LTS or newer** (5.x is fine).
2. Install the Blender MCP add-on: Edit → Preferences → Add-ons → Install from file, then enable it.
3. In the add-on's N-panel tab, click **Connect**.
4. Register its MCP server in your Claude app, following the add-on's README (usually `uvx blender-mcp`).
5. Get this repo on that computer: `git pull` on branch `ccr-1cd03d70-5mw8vu`. You need the `blender/lps/` folder and `storyboard.json`.
6. In Blender: **File → New → General**, then delete the default cube, camera and light. Save as `LPS-EP01.blend`.

## 3. Build order (send each step as its own message, and check the viewport between steps)

**Step 1 — a single character first (turnaround check)**

```python
import sys, importlib; sys.path.insert(0, r"<REPO>/blender/lps")
import lps_kit as K; importlib.reload(K)
rig = K.build_character("shika")
K.set_pose(rig, "stand_idle", 1); K.set_expression(rig, "default_bored", 1)
```

Look at it from the front, the side and three-quarter view. Compare against `03-character-bible.md` §1:
- the slouch and the long neck;
- the 55% half-lid with its black lid line;
- the ponytail spikes;
- the vest pockets;
- the leaf plate on the left arm.

Tune numbers in `SPECS` and `build_character()` until it reads. Every size there is a fraction of height, so tuning one character tunes them all.

**Step 2 — pose calibration (once)**

```python
for f, p in enumerate(["seal_rat", "lie_clouds", "sit_bed_edge", "sneak_a", "frozen_step", "walk_a"]):
    K.set_pose(rig, p, f * 10 + 1)
```

Scrub frames 1–51. Expected results:
- `seal_rat`: hands meet in front of the chest.
- `lie_clouds`: on his back, hands behind his head, left knee up.
- `sit_bed_edge`: thighs horizontal, feet on the floor.

If a limb bends the wrong way, flip the sign of that axis for that bone in `POSES`. The kit's convention is X+ = flex forward, and the right side mirrors as (x, −y, −z).

**Step 3 — the whole episode**

```python
import lps_sets, lps_shots; importlib.reload(lps_sets); importlib.reload(lps_shots)
lps_shots.build_all(r"<REPO>/blender/lps/storyboard.json")
```

Press Space in the timeline. The cameras cut at the markers S01–S43, and each set appears only during its own shots.

**Step 4 — preview render:** Render → Viewport Render Animation at 50% resolution. Check the pace against the storyboard's times.

**Step 5 — final render, per shot**, so a fix only re-renders that shot:

```python
lps_shots.render_shot("S24", r"<REPO>/blender/lps/storyboard.json", r"<REPO>/out/lps_ep01")
```

## 4. The animation polish pass (what makes it look like the channel)

The builder places the **key poses** (the storyboard's "Animation keys"). These six passes are what make the motion attractive.
Do them per shot, following the **Body mechanics** line of each shot in `04-storyboard.md`.

1. **Timing at 30 fps:**
   - Snaps (hand signs, catches) happen in 3–4 frames, and their settles take 8–12.
   - Holds always keep a tiny drift (0.5–1° on the chest) so nothing goes dead.
2. **Anticipation:**
   - Before every fast action, move 2–3 frames the *opposite* way: the elbow dips before the catch (S10), the knee pulls back before the drawer bump (S06).
3. **Overlap and drag:**
   - Shoulder leads, elbow follows 2 frames later, wrist 2 frames after that (S30's paint strokes).
   - The coat skirt lags the hips by 3 frames (S34).
   - The ponytail overshoots by 8° and settles in 2 bounces (S38).
4. **Arcs:**
   - Hands travel on curves. In the Graph Editor, make sure X and Z don't peak on the same frame.
5. **Weight:**
   - Sitting down adds a 2 cm, 4-frame hip bounce (S19).
   - A walk has the hips lowest on contact and highest on the passing pose (`walk_a` → `walk_b`, 16 frames per step).
6. **Faces carry the comedy:**
   - Lids move first and the head 3 frames later.
   - Use `K.blink(rig, frame)` roughly every 2–4 s on characters in close-ups (never mid-snap).
   - Use `K.pupil_look(rig, frame, x, z)` for side glances (S05, S28).

**The puppet effect (S26–S30):** the possessed follower should move in **stepped** keys. Select his rig's pose channels in those shots and set the interpolation to **Constant** (T → Constant), with keys every 2 frames. That jerky motion is what makes him read as controlled.

**Shadows are the story:**
- Before rendering S20–S24 and S36–S37, check that the bulb and the sunrise give long, crisp shadows that actually **touch**.
- If needed, move the anchors `room.step_in` and `room.doorway_in` a few centimetres.

## 5. Effects, captions and sound

**In Blender, as real 3D:**
- The shadow-stretch plane (S12): a black plane scaled along Y.
- The ink-link flash (S24, S37): a black ring plus a white emissive spark.
- The red smiley drips (shape keys).
- Rain, dust motes and volumetric light cones.

**2D on top, in the repo's Remotion stack:**
- Captions (yellow, lowercase, 1–3 words).
- ゴゴゴ text, ! ? stickers, sweat drops, the anger vein, reticles, stamps (COPYCAT, COMPLETE), the "10 YEARS" counter and the typed phone text.

Render the Blender shots as PNG sequences, then put them in a Remotion composition with `<OffthreadVideo>`/`<Img>`. Layer the overlays and captions on top, following `src/AlcatrazIntro/` captions and `src/Gk01/elements.tsx` stickers.

**Sound:**
- VO from ElevenLabs Joe, with timings from Scribe.
- Effects follow the **Sound** line of each shot, using the house `sfxlib` and an audio script like `scripts/gk01_audio.py`.
- Master to −14.8 LUFS.

## 6. If something fails on the first run

| Symptom | Fix |
|---|---|
| `KeyError: 'Principled BSDF'` | Material defaults differ in your version. Create the node: `nodes.new("ShaderNodeBsdfPrincipled")`. |
| `AttributeError: 'Action' object has no attribute 'fcurves'` | Blender 5's layered actions. `_constant()` already falls back; if it still fails, select all keys and press T → Constant for location, rotation and visibility. |
| The engine won't set | Pick EEVEE in Render Properties by hand. The kit tries both `BLENDER_EEVEE_NEXT` and `BLENDER_EEVEE`. |
| `mode_set` context error when building a rig | Click once in the 3D viewport, then re-run Step 1. Blender needs an active 3D view for edit mode. |
| A body part floats away from its bone | Build characters only at frame 0 with no pose applied. `attach()` assumes the rest pose. |
| Limbs bend the wrong way | Flip that bone's axis sign in `POSES` (see Step 2). |
| A camera is upside down on a lying character | Use az 0 with a high elevation (see the note at the top of `storyboard_src.py`). |
