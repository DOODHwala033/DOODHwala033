---
trigger: model_decision
description: "Apply when designing, adding or changing a character: proportions, look fields, worn wardrobe, faces, expressions, head acting, model sheets."
---

# Characters, wardrobe and faces

## The body (`src/Lps/design.ts`, `src/Lps/Character.tsx`)

- **Proportions:**
  - Reference height `H = 1.8 m` and 6.6 heads tall. Each look sets its own `height` (Daredevil 1.85, SCP-096 2.45, a
    child 1.3).
  - An egg head (`HEAD_R 0.132`, `EGG_Y 1.16`).
  - Limbs: upper arm 0.30, forearm 0.27, thigh 0.40, shin 0.40.
- **Build modifiers:** `bulk` (0.72 emaciated, 1.4 hulking), `armLen` (1.32 for long creature arms), `barefoot`,
  `shortSleeve`.
- **A character is a `Look`** (an entry in `LOOKS`, keyed by a `CharId`). To add one:
  1. Extend the `CharId` union.
  2. Add the `LOOKS` entry.
  3. Add any new field to `type Look`, with a comment naming the episode.
  4. Implement the field in `Character.tsx`, `Wardrobe.tsx` or `face.ts`.

  Episode-local variants spread a base look, e.g. `m2: { ...LOOKS.mtf, skin: "#E2BC98", top: "#3A3E30" }`.
- **Colours:** use real, slightly desaturated colours (saturation target 0.31 for the whole frame). Every character has
  one signature colour that the captions reuse in `KEYWORDS`: Daredevil red `#E04A4A`, SCP pale `#C8D0DA`.

## Worn wardrobe (strict): clothes are garments, never paint

- Give every clothed look a `wear` value:

  | `wear` | Used for |
  |---|---|
  | `coat` | |
  | `shirt` | |
  | `tactical` | soldiers |
  | `jacket` | |
  | `hazmat` | |
  | `batsuit` | armoured suits; `emblem` `"bat"` or `"dd"` |
  | `doomarmor` | |
  | `hakama` | |
  | `suit3` | three-piece, with a `vest` |
  | `suit` | |
  | `tailcoat` | `bowtie`, wing collar |
  | `tee` | hem shell, no belt |

  `Wardrobe.tsx` draws separate shells over the body with lining, hems, cuffs, collars, buttons, pockets, belts, and coat
  panels that swing with the legs.
- For a new outfit, add a new `wear` type in `Wardrobe.tsx` (torso shell + sleeves + leg pieces). Don't tint the body.
- **Accessories are geometry:** `tie`, `bowtie`, `watch`, `stetho`, `turtleneck`, `holster`, `beltBadge`, `glasses`,
  `cap` (`flat`/`police`/`porkpie`/`helmet`), `cape` (physics chain), `cowl` (3D mask shell; `cowlHorns`, `lensColor`),
  `hood`, `scarf`, `pauldrons`.
- **Props in hand** (`Prop`): knife, phone, handset, pen, photo, rifle, gun, teacup, teapot, tray, file (with pages), letter,
  flute, flask, vial, deathnote, cuffs, sugar, cake, apple, bucket, brush. Each prop is mounted in the hand with grip-correct
  orientation. For a new prop, add it to `LpsHand` and give it a grip in `POSE_GRIPS`.

## Faces (`src/Lps/face.ts`)

- Faces are painted on a canvas patch on the head. `Expr` fields:
  - `lidL` and `lidR` (0 open, 1 shut), `gaze` [x, y], `pupil` scale;
  - `mouth`: `flat`, `smile`, `smirk`, `tch`, `open`, `grin`, `yawn`, `o`, `frown` or `none`;
  - `browY`, `browAng` (+ = angry), `blush`, `tears`, `closedArc`.
- Name expressions per character in `EXPRESSIONS` (`dd_calm`, `mtf_shut`, `scp_none`, ...). Shots reference them by name in
  storyboard keys: `(frame, "pose", "expression")`.
- **Special faces:**

  | Field | Face |
  |---|---|
  | `blankFace` | two hollows, no features (a face that must never be seen) |
  | `ironMask` | metal face plate with eye slits |
  | `faceMask` | guard symbol mask |
  | `blindfold` | band over the eyes |
  | `iris` + `irisRim` | coloured eyes |
  | `ringEyes` | ringed eyes |
  | `eyeBags` | insomnia rings |
  | `moustache` / `goatee` | facial hair |

- **Blinks:** `blinkLid()` every 2.8–4 s. Skip it for cowls and blank faces.

## Head acting (since EP06): the face sells the beat

- **Serious beats:** head twitches synced to the face. A sharp 3-frame jerk decays over about 5 frames, with a lid squint
  and a brow snap. **Calm characters** get a slow tilt plus a micro-twitch instead.
- **Table:** `TWITCH = { G17: { m1: 0.6 }, G15: { dd: -0.2 } }`. Positive values are hard jerks (amplitude); negative
  values are calm tilts. The function is `twitchAt(shot, char, lf, seed)` in the episode. Copy it from EP57.
- `withLife()` adds breathing, weight shift and head drift to every pose, so nobody stands frozen.

## Model sheet (`src/Lps/SheetEpNN.tsx`)

- Show every cast member full body, front and back where useful, plus the key poses (e.g. covering, screaming), and a row
  of heads. Render it with `npx remotion still LpsSheetEpNN out/lpsNN_sheet.png`. It goes on the PDF cover and the design
  page.
- Check it before building shots:
  - silhouettes read at thumbnail size;
  - garments sit on the body (no clipping at the shoulders or hips);
  - props sit in the hands;
  - faces are readable.

## Body shape (since the EP60 refinement, from the Polystick reference)
- Set `slim: true` on new characters: narrow SLOPED shoulders (a trapezius slope from the neck instead of a shoulder
  ball), slimmer arms (0.86), a fuller neck, a narrower chest, a thin dark outline round the head. Geometry only: the
  joint pivots and FK are unchanged, so cameras and hand placements still line up.
- Long hair gets texture: tapered locks in two tones over the curtain and a sheen band on the crown (`long` hair).
