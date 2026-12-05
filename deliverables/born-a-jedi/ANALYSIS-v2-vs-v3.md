# Born a Jedi: character design and acting, v2 → v3

**Reference:** the same Born in Lore episode as before. Techniques only: no characters, art or logo were copied.

**New source material.** This time the study used **full-HD frames** of the video:
- YouTube's own 1280×720 stills at 25 %, 50 % and 75 % of the runtime
- the 1280×720 thumbnail

The earlier pass only had 160×90 storyboard thumbnails, which are far too small to study character design.

**Limits.** The video itself still couldn't be downloaded, and the vidIQ watcher has 4 of the 25 credits it needs. So the
motion keys below are timed by animation convention, not measured from the reference.

## Frame-by-frame findings (reference → v2 → v3)

| # | What the reference does | v2 | v3 fix |
|---|---|---|---|
| 1 | **Childhood is chibi**: the head is ≈ 40–45 % of the figure, the body is short and stubby | Teen drawn as a thin 1:6.5 paper doll | Teen = chibi, head Ø 0.42 H |
| 2 | **Adults are heroic and chunky**: broad shoulders, big hands, a heavy costume | Thin, tall knight with a small head | Knight 1:6.4, shoulders 0.15 H each side, thicker limbs, bigger hands, square jaw |
| 3 | **One thick, even outline** on every figure | 5 px on big figures (reads thin) | Line = 0.95 % of figure height (≈ 6.6 px on the teen) |
| 4 | **Airbrushed head shading**: a soft gradient away from the key + a rim on the lit side | Flat skin + one hard shape | Radial skin gradient toward the key, rim stroke on the key side, cheeks on the kids |
| 5 | **Faces act**: thick filled brows (angry, worried, raised), dark ovals with catch-lights, a tiny "v" nose, a mouth that opens wide with a tongue | Thin brows, one static smile | 6 expressions + `mouthOpen`; the brows angle 24° on effort and lift on awe |
| 6 | **3/4 faces**: features slide toward the look direction | Dead-front faces | `turn`: features shift, the far eye and ear compress |
| 7 | **Hair**: a dark cap with a jagged fringe, a highlight band and stray hairs | A smooth cap | Same construction (kid and baby); swept hair with a parting and strands (adult) |
| 8 | **Mitten hands** that read at a glance (fist, open, relaxed) | Circles | Palm + fingers + thumb, 4 poses; the blade hand grips the hilt |
| 9 | **Cloth**: one shade broken into mottled painted patches, plus fold lines at elbows, chest, belt and hem | Flat panels | Noise-masked shade on every cloth panel; elbow creases, pleats, belt bunching, bell cuffs, bracers |
| 10 | **Hatching** in the shade on adult heroes | none | 38° hatch inside the knight's face and torso shade |
| 11 | **Chunky boots** | Sticks | Toe-cap boots, top band, sole highlight |
| 12 | **Emotion marks** on beats (anger vein over the baby, the hat-pop on the soldier) | none | A sweat drop flies off the teen right after the deflection |
| 13 | **Strong cast shadows** | Opacity 0.3 | 0.45 (teen) / 0.5 (knight) |

## Body motion, motion by motion (see `motion-*-v2-v3.png`)

**Deflection (f112–136, every 3 frames):**

| Frames | v2 | v3 |
|---|---|---|
| 112 | — | calm face, weight shifting |
| 115–118 | — | eyes swing to the remote first; brows drop into **focus** |
| 118–121 | Same face throughout, only the arm moves | **coil**: crouch, plus squash 0.05 |
| 121–124 | — | **snap**: stretch, blade smear arc, mouth opens into an **effort shout** on contact |
| 124–130 | — | the head arrives 3 f after the body (overlap); the shout holds |
| 130–136 | — | a sweat drop flies off; the face settles to **determined**; the follow-through settles |

**Ignition (f172–200):**

| Frames | v2 | v3 |
|---|---|---|
| 172–178 | Same face throughout | **focus** on the dip |
| 178–186 | — | smear on the raise |
| 186–215 | — | **awe** as the blade lights the face; the head follows the hand 3 f late |
| 215–240 | — | **determined** smirk at the lock |

**Baby:**

| Frames | v2 | v3 |
|---|---|---|
| 12–32 | Blink only | a coo (mouth opens) and a hand wiggle |
| 10–60 | — | the gaze drifts across the room |
| 56 | — | eye glint before the whip |

## Bible note
The production bible lists the Padawan at 1:6.5. The reference style draws childhood as chibi, so v3 follows the
reference for the teen. The knight keeps the bible's "adult hero" read at 1:6.4.

## What still differs
- The reference's adult hero is armoured, with many layered plates and edge highlights. Our knight wears robes, so there are fewer shapes to light.
- Its environments are low-poly 3D, so cameras orbit for real. Ours are 2.5D.
- Music is still the synthesised placeholder.

## Files
- `BornAJedi_10s_v3.mp4`: 240 f @ 24 fps, audio loudness-normalised to −14 LUFS
- `BornAJedi_v3_contact-sheet.png`
- `../skill/lore-life-animation-v6.zip`, which adds:
  - `reference/character-design.md`
  - a new `FullBody.tsx` (chibi apprentice, heroic knight, Baby, `pose()`/`rig()`)
  - the updated short template
  - SKILL.md rules 8–9
