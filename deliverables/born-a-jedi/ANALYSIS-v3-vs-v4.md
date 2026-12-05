# Born a Jedi: staging, camera and action, v3 → v4

**Reference 2:** a newer Born in Lore episode with an 80s-neon crime life story. Techniques only: no characters, places or logos were copied.

**Source material.** YouTube's four full-HD frames (25 %, 50 %, 75 % and the thumbnail). Other sources were blocked:
- the metadata and storyboard requests hit YouTube's bot check
- the watch-page fetch was refused by the session's permission system, so I didn't retry it
- the vidIQ watch and transcript tools need 5–25 credits; the account has 4

So the movement timing below is designed by animation convention, not measured from the reference.

## What reference 2 adds, and what v4 does with it

| # | Reference 2 | v3 | v4 |
|---|---|---|---|
| 1 | **Diagonal split-screen**: two places side by side, divided by a slanted white line (story frame + thumbnail) | Object wipe only | 0.75 s before the 7 s cut, the knight's storm overlook slides in on a slanted panel: **age 14 and age 25 share the frame**. Then the robe sweep wipes the teen away |
| 2 | Tilted compositions; frames rotate "off" and back | Level horizon | **Dutch roll**. The trial wide goes −4° → +1.5°; the medium counter-rolls +3° → −1.5° through the hit. The knight wide leans −3°; the insert rights itself from +1.6° and **settles to 0° on the 9.2 s lock** |
| 3 | **Extras in depth** behind the lead (corridor) | Empty courtyard | Two small apprentices **spar on the far terrace**, mirrored, on their own rhythm |
| 4 | **Framed place badge** in the lower-left with an icon tile | Grey pill in the upper-right | `PlaceBadge` "SKYREACH / Cliffside temple · Training" with a temple-spire icon. It slides in, flickers on, and shows on the wide only, so it never covers the hand in the medium |
| 5 | Adults in **hard two-tone cel** with crisp folds | Mottled shade on the knight | The knight's shade is hard-edged, with extra hard fold shapes on the robe; kids keep the mottled look |
| 6 | Crisp backgrounds | 5–8 px blur | Far layers 3–5 px |
| 7 | Light pools on the ground | Key only | Pools for the window (birth) and the blade (knight); cyan rain splash rings at the knight's feet |

## New action, beat by beat (see the `motion-*-v3-v4.png` strips)

**Birth (f0–42).** v3 had breathing, a blink and a coo. v4 adds a reach:
1. The baby's eyes find the wooden sphere.
2. Its arm comes **out of the swaddle and reaches**.
3. The sphere **lifts about 190 px**, glowing and circled by motes, and drifts toward the hand.
4. The baby goes "o" with awe.
5. The sphere drops, **squashes on contact and bounces**, and the baby **grins**.

This sets up the Force before the training beat.

**Trial (f72–168).**
- v4 opens with a **360° saber twirl** in the hand (16 f, smear arcs). It says "skilled" before the test starts.
- The sparring extras keep the place alive.
- The deflection acting from v3 is kept: focus → crouch → snap → shout → sweat drop.

**Split (f150–168).** Age 14 | age 25 for a beat. It's the clip's whole promise ("born → Jedi") in one frame.

**Jedi (f168–240).**
- The ignition throws a **gust through the cloak**.
- The **head turns** from three-quarter left to three-quarter right to look at the blade.
- **Splash rings** at the feet turn cyan once the blade is lit.
- The dutch roll settles on the lock.

## QC
- 240 f @ 24 fps, rendered with `--concurrency=1`, −13.9 LUFS integrated.
- The tile checker flags only frame 170: the flat robe-wipe false positive, same as every earlier version.
- Checked stills: the knight sits fully inside the split panel, no corners show at the maximum roll, the badge never covers a hand or face, and the eye goes to the hero first with the extras present.

## Still different from the reference
- Its sets are 3D-built with real perspective moves; ours are 2.5D layers.
- Its adults have patterned cloth (pinstripes, prints); the robes here are plain by design.
- The music is still the synthesised placeholder.

## Files
- `BornAJedi_10s_v4.mp4`, `BornAJedi_v4_contact-sheet.png`
- `motion-birth-v3-v4.png`, `motion-twirl-v3-v4.png`, `motion-split-v3-v4.png`, `motion-ignition-v3-v4.png`
- `../skill/lore-life-animation-v7.zip`, which adds:
  - `reference/staging-and-transitions.md`
  - `SplitPanel`
  - `PlaceBadge`
  - the baby's `reach` / `smile` props
  - hard cel for adults
  - the updated short template
  - SKILL.md rule 10
