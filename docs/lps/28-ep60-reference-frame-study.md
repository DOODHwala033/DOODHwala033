# EP60 · frame-by-frame study of the three Polystick reference Shorts (and what changed)

Sources (MP4s supplied by the user, kept in `reference/ep60/`, not in git): "Could Ayanokoji Escape Alcatraz?" (1080×1920,
60 fps), "Could Gojo's Infinity Stop Golden Experience Requiem?" (720×1280, 60 fps), "Could Patrick Jane Catch Jeff the
Killer?" (360×640, 30 fps). Each was mapped at 2 fps, then the key moments were read frame by frame.

## Walks
| Reference moment | What the frames show | EP60 change |
|---|---|---|
| Jeff walks along the fence (Jane 13.5-15.0 s, every frame) | a step every ~8 frames at 30 fps (0.27 s); the stance foot stays put while the body passes over it; small arm swing; slight forward lean; **the camera tracks alongside**, the character stays centred and the fence slides | `walkkit.plantedWalk` (foot-locked IK) with short steps (0.36-0.42 m, 0.3-0.4 s per step), arm swing 0.22; `CAM_TRACK` dollies with the walker (D14, D40, D42) |
| The boss walks out of the door (Gojo 22.9-24.5 s, every 2nd frame) | walks straight at the lens, the camera eases back; arms relaxed; stops and settles his weight | frontal walks centred on their anchor; contact shadow under the feet |
| Ayanokoji on the pier (Ayanokoji 55.9-57.5 s) | hands in pockets, gentle hip sway, the camera dollies back at his speed so he stays the same size | Mary Jane's close-up walk (D42) is tracked the same way |

## Faces
| Reference moment | What the frames show | EP60 change |
|---|---|---|
| Giorno close-up (Gojo 43.8-45.8 s, every 4th frame) | eyes dart left/right every 4-8 frames between beats; on the reaction word the eyes snap WIDE (bigger whites, tiny pupils), a blue sweat drop appears, the brows jump; the change is instant | saccades in every CU/ECU (a jump every 8 frames); expression keys blend over 4 frames; new `eyeScale` (shock eyes: D23, D44) and `sweat` (D13, D20) |
| Patrick's smirk (Jane 0.4-2.4 s, every 2nd frame) | the camera snap-zooms from a medium to an ECU in ~8 frames; asymmetric lids (one half shut), eyes slide sideways, a thin crooked smile | `SNAP` camera punch-ins on reaction beats (D19, D23, D35, D44, D46); Mephisto's asymmetric smirk lids (D19, D46) |

## Impacts and contact
| Reference moment | What the frames show | EP60 change |
|---|---|---|
| Ayanokoji punches the dummy (13.4-14.3 s) | on the contact frame: a white flash disc, then a yellow 8-point star in a thin ring at the fist, shrinking over ~10 frames | `Burst` overlay on the door slam (D15) and the gunshot (D05) |
| Requiem's punch lands on Gojo (Gojo 56.3-57.7 s) | the head snaps, a starburst at the cheek, a cut, the body flies in an arc and lands | camera shake on every hit frame (`shakeAt`: D02, D05, D15, D36) |
| Hands with objects (spoons in the vent, dummy heads, the raft) | hands touch surfaces, they never sink in | every EP60 hand contact solved with FK (`partWorld`): Peter's hand on May's on the mattress, Mary Jane's on Peter's on his knee, the ring resting on the palm, the phone at the ear |

## Graphic beats
- "?" and "!" icons pop over heads with an overshoot and a bob (guards, Ayanokoji): EP60 uses "!" when Peter hears
  "May will live" (D23) and "?" over Mary Jane as she passes him like a stranger (D42), each with a soft pop sound.

## Bodies
- Slim, smooth figures; narrow sloped shoulders; a fuller neck; long legs; small hands: the `slim` look flag (sloped
  trapezius instead of shoulder balls, arms ×0.86, neck +25%, chest narrower, a thin outline round the head).
