# EP60 · "Spider-Man's Deal With the Devil" · build plan (The Cost of Being a Hero #2)

49 shots in eight clips, 82.0 s, 1080×1920, 30 fps. The colour script is the story: the hospital is cold blue-white,
the marriage memories are warm amber gold, and after the deal there is no warm light anywhere, even in daylight. The
final ring stays gold but is lit cold. Cut to black on the empty hand.

**Style reference:** Polystick, used as in EP58/EP59: the frame-0 split face-off (Spider-Man, mask off, over Mephisto
smiling in the dark), dressed sets, lifted shadows, ~1.7 s mean shot (slower than EP59 for a tragedy).
Board metrics: L* 49.9, p5 19.3, p95 77.6, saturation 0.21, colourfulness 13.3 (`docs/lps/ep60-board-metrics.txt`):
brighter and much less saturated than EP59, on purpose (cold flat hospital daylight).

## Voiceover
- Script: `public/lps60/script.txt` (33 lines, 213 words, read exactly). Voice: Kokoro `am_michael` at **1.2×** (EP59
  used 1.3×; the tragedy needs room), tightened with `200 380`.
- "Spider-Man" is one caption word: the two Kokoro tokens were merged in `voiceover.json` so `lps_timing.mjs` counts
  match the script (213 = 213).
- Pauses (`scripts/lps60_vo_hinge.py`):

  | Where | Pause |
  |---|---|
  | after "...wasn't his soul." (the price lands) | 0.5 s |
  | before "A bullet" | 0.55 s |
  | "The man who saves everyone... can't save" | 0.4 s + 0.45 s |
  | before "Until something" / around "Mephisto." | 0.55 s, 0.65 s, 0.5 s |
  | **around "Erased."** (hard silence) | **0.7 s + 0.6 s** |
  | before "And she says yes" | 0.6 s |
  | **before "So they make the deal"** | **1.0 s** |
  | after "deal" | 0.75 s |
  | "how to love... by losing" | 0.55 s |
  | **before "He destroyed his own"** (the verdict) | **0.85 s** |

- Override: Mephisto `/məfˈɪstoʊ/`. Whisper check: word for word (82.6 s).

## Sets (`src/LpsEp60/sets60.tsx`)

| Set | What's in it | Grade |
|---|---|---|
| Rooftop | tar roof, parapet, water tower, AC units, roof door; a lit skyline backdrop + near buildings with windows; moon; the muzzle flash across the street (D05) | night, cool |
| Void | black, a glossy floor, one cold top light (the ring hand, Mephisto), red rim for the devil; the floating ring that breaks into gold dust (D37); the last gold dust (D28 "Erased.") | none |
| Wedding | sunset sky backdrop with bokeh and treeline, wooden deck, white flower arch (30 flowers), sheer drapes, string lights, two blocks of white chairs, aisle runner, petals falling and on the floor, trees | warm (sepia 0.16) |
| Hospital | bed with rails, wheels, pillow (a raised wedge in the morning), the blanket over the legs; live heart monitor (period/height/HR per shot: weakening through C2, healthy in the morning); IV stand; visitor's chair; bedside table with the red mask, cup, wilted flowers, **the one warm lamp (dies with the deal in D36)**; tall window (night city / flat overcast); door; the dark corner | night cold blue / morning cold daylight |
| Corridor | 16 m hall, wainscot + handrails, doors with small windows, **the door that slams** (hinge swing + bounce, D15), benches, a far window, ceiling panels (they hum in D16) | cold, flat |
| Home | golden kitchen: sunny window with plants and curtains, a sunbeam with dust, round table with mugs, toast, a vase, two chairs, counter + cabinets, fridge with photos, shelves | warm |

## Cast (worn wardrobe)
- **Peter** (`peter`): rumpled blue shirt, sleeves pushed up (short sleeves), jeans, tired eyes (eye bags).
  Variants: `spidey` (batsuit shell, red + blue, NEW `spider` emblem, mask off, the NEW `spidermask` prop hanging from the
  hand), `peterwed` (black suit), `peterhome` (grey tee).
- **Mary Jane** (`mj`): NEW `long` hair (crown with side part, back curtain past the shoulders, two front locks), green
  eyes, cream blouse. Variants: `mjwed` (white gown), `mjhome` (sweater).
- **Aunt May** (`may`): NEW `bun` hair, pale-blue gown, NEW `cannula`; lying pose `lie_may` (arms flat along the sides),
  sitting-up pose `may_tea` with the teacup.
- **Mephisto** (`mephisto`): deep red skin, slicked black hair, goatee, yellow eyes, black suit, NEW `highCollar`.
  Variant `mephg` adds `eyeGlow` for the reveal in the dark corner (D18, with `SHOT_K` 0.08: almost no key light).
- Doctors: `doctor`, `doctor2`.

## Animation and hands
- **Peter:** hunched at the bedside, his hand on May's (`peter_sit_hold`, checked with FK so the hand rests ON the
  mattress); the thumb strokes her knuckles (D07), the grip tightens and the fingers shake (D31), his trembling stops
  under Mary Jane's hand (D33); he folds over his clasped hands (D11); pleads with open hands (D12); phone pressed to
  his ear, eyes shut on NO ANSWER (D13); looks up in hope (D23); looks away (D30); walks, heavy (D40); his head follows
  her too late (D44). On the roof: the head snaps to the muzzle flash, the body turns through a spring (D05).
- **The ring hand (D02/D49):** the thumb rolls the ring a quarter turn, one tremble; at the end the empty fingers close.
- **The couple:** joined hands swing (D03/D25); they lean in for the kiss and the whole frame FREEZES for 8 frames
  (`FREEZE`, D04); laughter (D26); a slow swaying embrace (D27).
- **Mary Jane:** turns from the window with a smile (D24); reaches down (D32); one small nod: yes (D35); walks past
  without breaking stride (D41-D43).
- **May:** shallow breath (D10); lifts the cup, a sip (D38).
- **Mephisto:** steps out of the shadow (D19), a courteous half bow (D20), the arm extends and the palm opens (D21), the
  offered hand closes on the deal (D36), the smile grows (D46), his fingers close over the ring (D48).

## Sound (`scripts/lps60_audio.py`)
- **No beds** (channel rule), so the score the script asks for is built from one-shots:
  - the felt-piano motif (E4 G4 D4, three separate notes): WHOLE once at the wedding (D03), again at the window (D24),
    two detuned notes at breakfast (D26), and after the deal only two notes, never the third (D44);
  - single bowed cello swells (D06, D11, D19, D46) and a consonant chord tone for the offer (D21).
- One-shots: sub swell and hit on "devil", the ring tone and the drop on "soul", the gunshot, sparse monitor beeps
  (slowing in D08), breath, heartbeats, the dial tone + handset, footsteps away, the door slam, a reversed swell into
  the devil, gold-dust shimmer, a teaspoon on the cup, footsteps crossing and then separating hard left/right (D43).
- Digital silence (−240 dB) before and after "Erased.", before "So they make the deal" and before the verdict.
- Master −14.8 LUFS, −1.9 dBTP. Speech-band clarity minimum 13.6 dB.

## Camera notes (found in the still pass)
- Hand inserts: target the hand part (`peter.hand_r`, `mj.hand_r`) only after checking with FK that it sits where you
  think; D07/D31 look down over Peter's right shoulder (az 225, el 50).
- D02/D49: shot from above (el 58) so Peter's face stays out of frame and the hand reads against the dark suit.
- D19: Mephisto steps only 12 cm toward the lens; D18 key light 8%.
