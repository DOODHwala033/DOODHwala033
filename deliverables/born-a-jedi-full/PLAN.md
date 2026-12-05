# Born a Jedi: the complete video, production plan

**What this is:** the full life story, continuing straight on from the finished 10 s clip.
The 10 s clip stays untouched as the cold open (birth → trial → knight). The new chapters pick
up on its last frame and carry the same protagonist from age 25 to the end of their life,
then loop back to the cradle.

Unofficial fan work. Original protagonist, mentor, apprentice, enemy and places; no logos,
no canon characters.

## 1. Format
| | |
|---|---|
| Length | **87.0 s** (10 s cold open + 77 s new), set by the recorded voiceover (step 3) |
| Frame | 1920 × 1080, 24 fps, same 2.5D layered camera and rig as the clip |
| Voice | One narrator for the whole film, second person ("You…"). The ElevenLabs credits ran out, so the whole film, cold open included, was re-voiced with local Kokoro TTS (`am_michael`). That keeps one voice with no join at 10 s |
| Music | One continuous score for the whole video, so there is no join at 10 s |
| Shape | 7 chapters, 18 shots, ≈ 3–4 s per shot, every beat covered wide → insert |

## 2. Story spine (why each chapter exists)
| # | Chapter | Age | Question it answers | Emotion | Light / palette |
|---|---|---|---|---|---|
| 1 | Born · Trial · Knight *(existing clip)* | 0 → 25 | How do you become a Jedi? | Wonder → resolve | Gold → day blue → storm cyan |
| 2 | The First Mission | 25 | What is a Jedi *for*? | Duty, homecoming | Warm dusk gold (echoes the nursery) |
| 3 | The War | 30 | What does the galaxy do to you? | Weight | Holo blue → war orange/steel |
| 4 | The Fall | 33 | What could break you? | Loss, temptation | Ember red / black; red creeps into the frame, then drains |
| 5 | The Master | 45 | What do you pass on? | Warmth, pride | Day temple (same set as the trial) |
| 6 | The Last Day | 82 | How does it end? | Peace | Dawn gold on the storm overlook (same set, storm gone) |
| 7 | Close | — | What was it all? | Full circle | Back in the nursery, the eye glint |

**The thread that ties it together: the wooden sphere.** It's the toy the baby pulls up in shot 1.
It comes back as the gift you give your apprentice (ch. 5). It drops and rolls when you become one with the Force (ch. 6),
and it rolls back into the nursery for the close. One object, birth to death: the "not unlinked" rule made visible.

## 3. Continuity bible
- **Protagonist**: olive-tan skin `#c08a64`, dark hair and eyes, cyan blade `#38BDF8`, slate cloak. They age with one rig:
  - 25: as in the clip
  - 30–33: same look
  - 45: grey at the temples, short beard
  - 82: white hair, long white beard, forehead lines
- **Mentor ("Your Master")**: tan and brown robes, grey hair and beard, darker skin, green blade. Only in ch. 4.
- **Dark warrior**: black robes, hood shadowing the eyes (two red eye glints), red blade, red rim light. Never shown in full light.
- **Apprentice**: chibi kid at 45 (auburn hair, lighter skin, padawan braid); adult with the same hair at 82.
- **Places** (original names):
  - DUSTFALL, the frontier homeworld (desert village, the same mesas seen through the nursery window)
  - the war room
  - the VEYRA front
  - the ASHFALL ruins
  - SKYREACH temple (trial set)
  - the overlook (knight set)
- **Brightness arc**: bright → dark (ch. 4 darkest) → warm → dawn, following the style bible.
- **Screen direction**: the hero travels left → right through ch. 2–3. The enemy sits screen-right in ch. 4. The apprentice stands screen-right in ch. 5–6, the side the future comes from.

## 4. Transition chain (every cut is motivated; nothing "unlinks")
| Cut | From → to | Link |
|---|---|---|
| T1 | Clip end (knight, blade up) → ch. 2 | **Tilt up with the blade**: the blade glow becomes a starship's engine streak across the sky (match on light) |
| T2 | Ship → village | **Cut on movement**: the ship lands left → right; the knight walks in left → right |
| T3 | Kid's eye glint → war room | **Match cut**: the glint becomes a hologram star |
| T4 | Hologram → battlefield | The red half of the split galaxy **floods the frame** (colour wipe) |
| T5 | Battlefield → ruins | An explosion **flash** whites out, then settles on embers |
| T6 | Ruins → temple, 12 years later | You **close your eyes** (blink transition), open on daylight |
| T7 | Sphere rising → overlook | Tilt up to the **sun**; match on the sun to the dawn overlook |
| T8 | Ignition → nursery | The **sphere rolls** out of frame; match on the rolling sphere beside the cradle |

Each transition uses the v8 kit rules: no edge gaps, no empty holds, local flashes only.

## 5. Production order (what happens, in order)
1. Script locked (`SCRIPT.md`).
2. Shot list and storyboard (`STORYBOARD.md`): time, VO, picture, camera, transition and sound for every shot.
3. **Voiceover recorded per chapter**, then measured. The timing table is locked from the real audio, not from guesses.
4. Rig extensions: costumes, beards, aging, hood, seated pose, blade colour, fade-to-light.
5. Build the chapters in story order. Each one gets stills at every key → a visual storyboard sheet, checked before moving on.
6. One full-length score + SFX, mixed under the VO, −14 LUFS.
7. Render (concurrency 1). The 10 s clip's frames are reused, so only new frames render. Then the anti-slop pass:
   - `frame_qc.py`
   - read the frames on labelled sheets
   - fix and re-render
8. Deliver: video, storyboard sheet, plan/script docs, QC log.

## 6. Risks and how they're handled
| Risk | Plan |
|---|---|
| Violence in ch. 3–4 | **Implied**, per the style bible: silhouettes, flashes, a dropped hilt. No wounds, no on-screen death |
| A long render (≈ 2 h for 70 s at concurrency 1) | Render in the background in chunks; reuse the clip's 240 frames |
| Floating parts / slop in new characters | The same QC checklist as v5, run on every chapter's stills before the full render |
| VO too long for the picture | Chapter lengths follow the VO; the picture is built to the measured times |
