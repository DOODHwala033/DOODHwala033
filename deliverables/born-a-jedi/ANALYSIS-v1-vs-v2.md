# Born a Jedi: reference analysis and v1 → v2 improvements

**Reference studied:** a Born in Lore video, "Live the Doom Slayer's Entire Life in 10 Minutes"
(10:58). Techniques only: nothing was copied (see the skill's `originality.md`).

**How it was studied**
- The full video download was refused by YouTube (403, then a bot check).
- The vidIQ watcher had too few credits.
- So the analysis uses YouTube's own storyboard thumbnails: **150 frames, one every ~4.95 s, covering the whole video**, plus the English captions.
- Composition, light, grade, staging and cut rhythm are read straight from the frames. Camera *motion* between frames is
  inferred from consecutive frames of the same shot, and is less certain.

## What the reference does (and v1 didn't)

| # | Technique in the reference | Where it shows (approx.) | v1 | v2 fix |
|---|----------------------------|--------------------------|----|--------|
| 1 | **One motivated key light** with deep falloff: a desk lamp lighting one pool on a table, everything else near-black | 0:50–1:00 (lamp + file on desk), 1:40 (silhouettes against a bright doorway) | Even, flat light everywhere | `KeyFalloff` on every shot (window / sun / blade), stronger on night |
| 2 | **Directional cast shadows** that agree with the key; long low-sun shadows; contact shadows | 0:40–0:45 (training ground), corridors with ceiling light strips | Only a soft blob under the feet | `FloorShadow`: the rig's own silhouette sheared away from the key + a tight contact shadow; the blade throws a shadow on ignition |
| 3 | **Pools of light** on floors (lamp, window, portal glow) | interiors, 3:20 corridor, 4:40 portal | none | `FloorPool` under the window and the blade bounce |
| 4 | **Perspective staging**: vanishing-point floors, corridors, from-behind and 3/4 angles, low angle for power, top-down for objects | throughout | Front-on, centred | Padawan moved to the left third (the remote owns the right third); low-angle hero kept; perspective floor grids |
| 5 | **Wide → detail-insert rhythm**, a cut every ~2–3 s | documents, hands, faces cut in after every wide | One take per beat (3 / 4 / 3 s) | 6 shots: each beat = wide + insert (eye glint · deflection medium · cyan face light), as the bible's "closer detail" panels also asked |
| 6 | **Camera never stops dead**: slow pushes everywhere, pushes onto details | consecutive same-shot frames show the framing tightening | Smooth but mechanically clean, dead stop at 9.2 s | `handheld` drift on all shots, speed-ramp into the whip, `shake` on the deflection and ignition, `settle` overshoot at the 9.2 s lock, rack focus in the baby insert |
| 7 | **Layered air**: embers, ash, snow, rain, dust clouds, lightning, at several depths | Hell chapters, ice world, storm castle | one particle plane | far + near `DepthDust` (near = big, blurred, fast), `WindLines` in the courtyard, near rain glints that turn cyan after ignition |
| 8 | **Asymmetric bodies caught mid-action**; weight on one leg; heads lead | character shots throughout | Symmetric, upright, stiff | Rig now has `lean` / `shift` / `crouch` / `headTilt`: idle weight shift, a crouch-and-coil before the deflection, follow-through after it, a dip before the hilt raise, and the gaze turning toward the blade |
| 9 | **Physics that reads** | n/a | The blade swung straight up, so the deflection happened off-frame | The blade swings OUT toward the remote; the bolt, spark and flash land inside the medium shot |

**Also fixed:** a v1 bug. The shot 2 character plane ignored the camera, because a `style` override dropped the
Layer transform, so the Padawan never zoomed. It's fixed in the clip and in the skill's kit (`Layer` merges styles safely).

## What still differs from the reference
- The reference builds its environments as **low-poly 3D** sets, so its corridors and rooms get real depth and true
  camera orbits. This kit is 2D/2.5D: orbits are faked (counter-moving layers + ±14° `rotateY`).
- Its characters carry comic-style hatching. Ours keep the flat fill + one shade from the style bible.
- The music is still a synthesised placeholder (the ElevenLabs music cue needs more credits).

## Files
- `BornAJedi_10s_v2.mp4`: the improved clip (240 f @ 24 fps, −14 LUFS)
- `BornAJedi_v2_contact-sheet.png`: 10 frames across the 6 shots
- `../skill/lore-life-animation-v5.zip`: the upgraded skill:
  - `reference/cinematography.md` (all rules with numbers)
  - `reference/short-clip.md` (production bible → short)
  - `kit/Cinematic.tsx`
  - `characters/FullBody.tsx`
  - the short as a template example
  - the Layer bug fix
  - an optimised `SKILL.md`
