# Style bible

Measured from the five most-viewed videos of the reference channel (13:18, 11:13, 8:06,
12:54 and 9:18 long; 653 storyboard frames and 15 HD stills analysed with k-means palettes,
dark-pixel run lengths and ORB feature matching). All pixel values are for **1920×1080**.
The kit already implements every rule here. Use this file to make choices and to judge the
contact sheet.

## 1. The look in one paragraph
Flat 2D vector "cut-out" animation. Characters have uniform warm-dark outlines, flat fills,
ONE darker cel-shade tone, and a thin coloured rim light on the shadow side. They stand in
front of soft-focus, layered, always-slightly-moving sets, with dust motes, light pools,
bokeh and a vignette. Childhood is bright and cute (chibi). Adult life is darker,
semi-realistic and cinematic. White heavy-sans labels with hand-drawn arrows explain who is who.

## 2. Characters

| Stage | Design | Proportions | Kit |
|-------|--------|-------------|-----|
| Baby | Chibi, round head, dot eyes with 2 highlights, blush, cowlick | head ≈ 50 % of height | `baby` shot, cast `type: "baby"` |
| Kid | Same chibi, short legs, big white oval shoes, hair is a separate outlined shape that sticks out past the skull | head ≈ 45 %, torso ≈ 30 %, legs ≈ 12 % | `kids`, `kidsWalk` shots, cast `type: "kid"` |
| Adult | Semi-realistic flat vector, angular jaw, almond eyes, brows | ≈ 7 heads; shown waist-up | `adult` shot (performer rig), `bust` shot (older puppet) |

- **Same person, two designs**: keep hair colour and skin tone identical between the `kid`
  and `adult` cast entries so viewers connect them across the age skip.
- **Framing** (the engine does this for you):
  - close: the head fills ~45 % of the height
  - medium: chest-up with gestures visible
  - wide: whole desk or set

  The adult sits on a third (`pos: left/right`) or dead centre.
- **Skin tones**: `light`, `tan`, `brown`, `dark` (each with a matched shade).
- Suggested kid shirt colours: `#3f73c4` blue, `#3f9a5a` green, `#d0503c` red, `#e0a33a` mustard, `#8a5ac2` purple.
- Hair colours: `#1a120e` black, `#3a2418` dark brown, `#6a3a1e` brown, `#8a4b25` auburn, `#c89a52` blond.

## 3. Line and colour
- **Outline colour** `#1f1612` (warm near-black). Never `#000`.
- **Widths**:
  - chibi silhouette 7 px
  - adult silhouette 5 px
  - inner details 3 px
  - props 3.5 px
  - background 2 px
  - sky, mountains and skylines have no outline
- **Shading**: flat base + one shade (base darkened 20–30 % and pushed toward purple). No gradients on characters.
- **Rim light**: a thin line on the shadow-side silhouette. Orange at dusk, blue-white at night, cyan in sci-fi, purple on stage.
- **Moods** (`set` / `mood` values) and their measured palettes:

| Mood | Sky | Use for |
|------|-----|---------|
| `day` | `#5089b9 → #b3cee1`, grass `#60a93d` | childhood, happy memories |
| `dusk` | `#4a2c5e → #e9a05b`, ground `#d29870` | mentors, journeys, turning points, westerns |
| `night` | `#05040f → #29203e` | babies, loneliness, secrets, late work |
| `interior` | `#31150a → #6d3c23` warm lamp pools | homes, bars, cabins, conversations |
| `fire` | `#110306 → #b56733` with embers | war, loss, rage, disasters |
| `scifi` | `#050718 → #282a55` cyan grid | tech, labs, space, futures, stats |

- **Brightness arc**: 27–61 % of reference frames are dark (mean < 60/255). Start bright and get darker as life gets harder.

## 4. Depth, light and atmosphere
- Every shot is 3–5 layers: sky → far → mid set → character → optional foreground (leaves, crib bars, desk).
- Backgrounds are Gaussian-blurred 4–16 px (fake depth of field). Characters stay sharp.
- Atmosphere on almost every shot: dust motes or embers, a soft vignette, light pools, and bloom
  near light sources. God rays are only for hero moments. Bokeh is for night and tech scenes.
- **Light motivates colour**: screens and stages tint the face (`spill`). The kit changes the spill
  colour with the screen content.

## 5. Camera (v4 cinematic level)
- A real multi-plane 3D camera on every shot: no dead-locked frames.
- The reference's base move is a slow push-in of ≈0.6 %/s. The v4 upgrade adds dolly, orbit, crane,
  low/high angle, handheld and motion blur on fast moves.
- Pick by meaning:

| Camera | Meaning |
|--------|---------|
| `push` | default; attention, intimacy |
| `pushFast` | realisation, shock |
| `pullBack` | reveal, loneliness, scale |
| `dollyLeft` / `dollyRight` | travel, explore a place |
| `orbitLeft` / `orbitRight` | thinking, decision |
| `craneDown` | establishing a city or place |
| `craneUp` | ending, letting go |
| `lowAngle` | power, confidence, a hero |
| `highAngle` | small, overwhelmed, an overview |
| `handheld` | chaos, crowd, reactions, documentary |
| `locked` | comedy beats, deadpan, text |

## 6. Cutting and transitions
- **Shot length 2–3 s** (≈20–30 cuts/min, one shot per sentence). Each scene gets 2–4 shots.
- **Inside a scene**: straight cuts, alternating wide / medium / close.
- **Between scenes, places or times**: a motivated transition. Pick by meaning:

| Transition | Use for |
|------------|---------|
| `lightSweep` | into chapter cards, title cards and hopeful beats |
| `zoom` | through a window or screen, into a detail |
| `whip` | fast energy, the same day somewhere else |
| `depth` | rack focus, into thoughts or memory |
| `wipe` | time passes, the next step |
| `iris` | into a big event or stage |
| `push` | moving to the next place |
| `flash` | shock, punchline, a hard reveal |
| `cut` | default |

- Chapter cards come in on `lightSweep` (the reference fades to black; v4 uses the light sweep).

## 7. Graphic overlays (the channel's "UI kit")

| Overlay | Look | When |
|---------|------|------|
| `label` | Heavy rounded white sans (Nunito 900) with a small subtitle and a hard drop shadow; a hand-drawn arrow draws on | First appearance of every important person or object ("SAM / your first mentor") |
| `age` | White pill with dark text | Every age jump ("AGE 8") |
| `location` | Small dark pill, top right, letter-spaced caps ("CHAPTER I · THE CITY · AGE 29") | Every new place |
| Chapter card (`chapter` shot) | Black with vignette, glowing emblem, small kicker, gothic title | 10 per long video: Prologue + I–IX |
| `bubble` | White rounded box with a short tail | Short spoken quotes, "NO!" |
| `impact` / `anger` | Comic star / anger mark | Childhood comedy, hits |
| Board, map, big number | Cork board with polaroids and red string; parchment map with a drawn route; a count-up number | Exposition, travel, stakes |

- **Fonts**: Nunito 800/900 (labels), Alegreya (titles and quotes), Grenze Gotisch (chapter
  titles), Permanent Marker (polaroid captions).
- Overlays pop in with an overshoot spring (scale 0 → 1.15 → 1 over 8–10 frames). Arrows and
  routes draw on over 10–15 frames.
- The **watermark** moves between corners from shot to shot (anti-reupload). Use the user's own handle.

## 8. Animation principles (built into the rigs)
- **Everything alive idles**: breathing, weight shift, blinks every 2–5 s irregularly, micro head motion.
- **Adults**: the eyes lead and the head follows. Expressions blend over ~12 frames, gestures move on
  arcs with overshoot, and talk beats pulse the brows and hands.
- **Kids**: IK legs with planted feet (no skating), arms swing opposite the legs, hair lags and
  moves in the wind, squash and stretch on jumps.
- **Backgrounds** share one wind field, so gusts travel across grass, trees, curtains and flags together.

## 9. Sound
- One warm, slightly wry narrator at ~154 wpm, in second person, present tense.
- The music changes mood per chapter and swells at the age skip. Duck it under the voice (the
  engine sets music volume to 0.14 when a voiceover exists).
- A few SFX: whoosh on whips, pop on labels, a crowd on the audience, a crying baby at the reset
  line. You supply the files (check licences).
