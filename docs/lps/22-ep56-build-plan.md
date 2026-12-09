# EP56 · "Could L Catch Johan Without Becoming His Pawn?" · build plan

Two worlds:
- **L's world** is cold blue darkness and screen glow.
- **Johan's world** is soft warm light. He always looks calm and safe, and that contrast is the horror.

44 shots in nine clips, 60.1 s, 1080×1920, 30 fps. The cut-off ending loops to frame 0.

## Hand kit (new, `src/Lps/handkit.ts` + `LpsHand` in `src/Lps/Character.tsx` + `src/Lps/biokit.ts`)
The ask was smooth, animated hands and fingers, with holding physics, never a still pose.

**The hand model**
- Three phalanges per finger, with knuckle balls so there are no gaps when bent.
- Real proportions: the middle finger is longest and the pinky short.
- A natural curl cascade: the proximal joint bends least, the middle joint most, the tip in between.
- Fingers fan with `spread`.
- A two-segment thumb whose metacarpal swings across the palm with `thumbOp`. It rests at the side on an open
  hand.
- Fingernails on bare hands; gloves have none.
- Wrist flexion toward the palm.

**Springs.** Before this, curl was not sprung: hands snapped between keys. Now curl, thumb, spread, opposition and
wrist flexion all run through fast, slightly under-damped springs. Each finger has its own frequency (index 5.6 Hz
down to pinky 4.1 Hz), so a grip rolls closed finger by finger, opens with overlap, and taps and strikes rebound
naturally.

**Grips** are hand shapes applied to the keyed pose, so the springs animate every change:
- relaxed, power (knife), pinch (page corner, letter);
- **L's pinch** (thumb and index meet, the other three fingers lifted and splayed);
- pen (tripod), flat (holding the file), open, explain (Johan's soft open hand);
- thumb-to-lips (L's thinking pose), point, fist, cradle.

**Finger life.** After the springs, incommensurate micro-drifts on every finger keep a resting hand from ever
freezing. A talking hand (Johan) gets a slow wave that rolls across the fingers, with a wrist turn.

**Holding physics.** A held prop (knife, letter, sugar cube, pen) lags the hand like a weight on a soft wrist. The
lag angle comes from a damped spring chasing the hand's swing.

**Scripted hand acting**
- **L:**
  - his thumb taps his lip (F12), then leaves it when he sees the plan (F25);
  - he types, each finger striking in turn (F19, F21);
  - he forms the L pinch around a sugar cube (F13).
- **Johan:**
  - his explaining hand (F01, F03, F26);
  - his finger traces a line of the letter (F22);
  - the pen hand travels along the line (F27);
  - one finger taps his thigh in the chair (F33), and both hands tighten as the smile goes (F40, F41).
- **The knife man:** his hand reaches the block and wraps a power grip round the knife (F05).

**The case file** is a thick manila folder held open in both hands, tilted up toward L's eyes.
- The unread stack is on his right. Each sheet turns around the spine, with its outer half curling behind.
- The page turns are locked to the words:
  1. "page by page" turns to the burned orphanage;
  2. then "511";
  3. then "his sister" (two children);
  4. then "his real name" (a record with one line circled);
  5. then "with each page".
- L's right hand reaches the corner, the pinch closes, he carries the sheet over the spine on an arc, and lets go.
- In F44 the cover slams shut on a spring, on the cut "can—".
- Test sheet: `HandSheet` still (`out/handsheet.png`).

## Voiceover
- Script: `public/lps56/script.txt` (11 lines). Kokoro `am_michael` at 1.34×, then `scripts/lps02_vo_tighten.py`
  and `scripts/lps56_vo_hinge.py`.
- The hinge pass gives 0.72 s of silence before "So L walks in." and 0.45 s after it, adds a breath before "A
  monster lives on mystery", and clips the last word "can" at 55%.
- Phoneme overrides:

  | Word | Override | Why |
  | --- | --- | --- |
  | L | `/ˈɛl/` | |
  | Johan | `/jˈoʊhɑn/` ("YO-han") | |
  | Liebert | `/lˈiːbɚt/` | |
  | Kinderheim | `/kˈɪndɚhaɪm/` | read "five eleven"; the caption token merged back to "511" |
  | innocent | `/ˈɪnoʊsɛnt/` | Whisper heard "instant" |
  | page | `/pˈeɪʤ/` | Whisper heard "paid" |
  | solves | `/sˈɑlvz/` | |

- Whisper check: word for word, apart from name spellings and number formatting.
- Captions are WORD POP. Keyword colours:

  | Colour | Words |
  | --- | --- |
  | Ice blue | L, screen |
  | Gold | Johan |
  | Red | knife, bridge, river, drowns, murders, weapon |
  | Violet | monster, belief, mystery |
  | Yellow | numbers |
  | Teal | file, page, name, life, past |

## Surfaces
New this episode:
- **`cobble`:** wet cobblestone setts with crowns, gaps and puddles.
- **`stoneblock`:** ashlar courses, chisel marks and moss in the joints.

Reused: parquet, damask, panel, lino, subway, marble, carpet, drywall, concrete, books.

## Sets and moods (`src/LpsEp56/sets56.tsx`)

| Set | Floor / walls | Furniture and elements | Light and feeling |
| --- | --- | --- | --- |
| Johan's warm room | parquet / cream damask / panel ceiling | a tall window with a sheer curtain glowing and heavy drapes, a fabric floor lamp, an armchair, a side table with white flowers, a writing desk (inkwell, lit candle, letters), a framed landscape, a bookcase; a dark doorway where a shadow holds a knife | soft gold; safe, kind. The horror is how safe it looks |
| Night kitchen | checker lino / subway tile | base cabinets with doors and handles, a stone worktop, wall cabinets, a sink with a dripping tap, a cutting board and onion, a kettle, the walnut knife block (one knife leaves it), a fridge with its little light, a pendant lamp, moonlit blinds | cold flat light |
| River and bridge | mud bank, stones / stone-block bridge | the bridge deck and balustrade, piers, iron lamps with halos; live black water (lamp reflections broken by the surface, drifting ripples, rings where a body goes in); reeds that sway; low fog; the city skyline and moon | cold night, sodium lamps |
| Plaza | cobblestones / stone facades | a blank wall with a tall faceless shadow (long arms and fingers), facades with lit windows, a lamp post; a crowd of silhouettes that stare, then turn away as the shadow fades | the rule made visible |
| L's room | carpet / blue-grey damask | drapes drawn with a sliver of city light; the desk of screens (the gothic L, the case files landing with red seals and SOLVED marks, the last letter with only an address, four camera feeds dying one by one); side monitors with data; a laptop; strawberry shortcake; tea with steam; sugar-cube towers; candy wrappers; papers on the floor; L's chair; a sofa in the dark | cold screen glow, nothing else |
| The concrete room | concrete floor, walls, ceiling (stains, a crack, a damp patch, a drain) | one wooden chair dead centre; a bulb on its cord drifting like a pendulum (the shadows swing); a heavy riveted steel door that opens onto cold light; four corner cameras with blinking red lights that go dead after F31; dust in the bulb's cone | warm bulb on Johan, cold door light on L |

## Wardrobe (worn, `src/Lps/Wardrobe.tsx`)
- **L, new `tee` wear:** a loose long-sleeve white crew-neck with a ribbed collar, soft folds at the waist, and an
  untucked hem that hides the waistband (no belt). Baggy jeans with outer seams, a pocket opening, and cuffs
  rolled twice above bare feet. Messy black hair and dark eye rings.
- **Johan:** an open dark suit over a black turtleneck, rolled at the neck in ribbed rings. Neat parted blond
  hair, blue eyes.
- **Watari:** a dark suit and tie, white gloves, round glasses, slicked white hair and a white moustache, with the
  silver tray.
- **The smiling men:**
  - a grey zip jacket (the knife man);
  - a beige coat with a tie (the bridge man);
  - a shirt (the river man).

## Motion
- Bio kit on every body, plus the hand kit above.
- Walks are distance-locked: L walks in hunched with his hands in his pockets; the river man walks into the water,
  sinking as the bank drops.
- The bridge man tips forward off the rail as a rigid pendulum, then drops under gravity.
- The crowd turns away in a stagger.
- The bulb pendulum swings, the door swings open, and the file shuts on a spring.

## Sound (`scripts/lps56_audio.py`)
- No beds. Pauses are digital silence (the hinge measures −120 dB).
- One-shots:
  - **Threat:** a sub hit, screen hums, the knife sliding from the block, tap drips, a cloth whoosh and a distant
    splash, a china clink.
  - **L's screen and the cases:** letter thumps, typing, paper.
  - **The river:** water steps, the water closing over him.
  - **Counter-move:** a heartbeat, a nib scratch, camera beeps, four blip-outs.
  - **Hinge:** the steel door unlatching and swinging.
  - **Payoff:** five page turns locked to the file, and the file slamming shut on the cut.
- Speech-band clarity is at least 13.3 dB in every shot. Master: −14.8 LUFS, −1.9 dBTP.
