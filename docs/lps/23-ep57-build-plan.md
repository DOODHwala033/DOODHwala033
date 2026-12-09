# EP57 · "Could Daredevil Survive SCP-096?" · build plan

42 shots in nine clips, 67.2 s, 1080×1920, 30 fps. The ending cuts on "faces" and loops to frame 0.

**Retention arc:** curiosity → anticipation → false security → unexpected danger → payoff → debate.

**Worlds**
- **The facility** is cold steel and concrete under stuttering light.
- **The breach** is red beacons and haze.
- **Daredevil's world** is black, with every surface drawn as blue outlines and every sound a ripple of light.

## Voiceover
- Script: `public/lps57/script.txt` (17 lines). Kokoro `am_michael` at 1.3×, then `lps02_vo_tighten.py` and
  `scripts/lps57_vo_hinge.py`.
- Pauses added by the hinge script:
  - a 0.5 s hold after "He's blind." (the hero reveal);
  - a 0.45 s breath before "But there's one problem";
  - **the hinge: 0.95 s of silence after "But then"**, before "It runs right past him";
  - 0.45 s before "But here's where things get terrifying".
- Phoneme overrides:

  | Word | Override |
  | --- | --- |
  | SCP | `/ˌɛssˌiːpˈiː/` |
  | 096 | "zero ninety-six" |
  | Daredevil | `/dˈɛɹdɛvəl/` |
  | Murdock | `/mˈɜɹdɑk/` |

  A substitution bug double-wrapped "Daredevil's"; it was caught and fixed.
- Whisper check: word for word, apart from tokenisation.
- Captions are WORD POP. Keyword colours:

  | Colour | Words |
  | --- | --- |
  | Red | Daredevil, Matt, Murdock, blind |
  | Pale steel | SCP, 096, monster, creature, face |
  | Violet | sees, seen, seeing, photograph, eyes, looking |
  | Radar blue | hears, screams, sound, noise, claws, breath, sobbing, radar |
  | Yellow | numbers |

## Surfaces (new)
- **`steelplate`:** riveted wall panels with raised seams, rivet rows, rust weeping from each rivet, and scuffs.
- **`hazard`:** painted yellow and black stripes, worn through to the concrete.

Reused: concrete, cinder, lino, drywall, ceiling.

## Sets (`src/LpsEp57/sets57.tsx`)

| Set | Floor / walls | Elements | Light and feeling |
| --- | --- | --- | --- |
| Containment cell | steel plate (floor, walls, ceiling) | hazard stripes round every wall base, a floor drain with a rust bloom, a caged lamp that stutters, the observation window (thick glass, red-lit control room behind), a wall camera with a blinking light, a wheel-locked door, a DO NOT LOOK sign, dust | hard cold light from one cage; dread |
| Facility corridor | concrete floor with hazard-striped edges / painted block walls | three pipes and a cable tray on hangers, five fluorescent tubes (they stutter in the breach), the SITE-19 sign, junction boxes, a fire cabinet, the buckled blast door with a torn gap; in the breach: red rotating beacons, haze, debris and spent casings, and the door bursting into bouncing chunks (physkit `burst`) | sickly green, then red alarm |
| Archive desk | lino / drywall / tile ceiling | a steel desk with drawers, an anglepoise lamp (the only light), the SCP-096 file (LEVEL 4 ONLY), a terminal printing the subject notes, a mug with steam, a redacted photograph print, filing cabinets, a chair; a camera flash pops | small, quiet, then the flash |
| Radar world | black | the corridor drawn as outlines (floor grid, walls, pipes, the blast door); every sound source blooms expanding rings (claws, breath, sobs); the scream is a white storm of rings plus noise bars; faces rebuilt from contour rings, bottom to top (a man's, then 096's with its gaping mouth, cut before it completes) | blue light on black; the senses made visible |

## Cast (worn wardrobe)
- **Daredevil:**
  - the armoured suit system (`batsuit` wear) in dark red: a moulded chest plate with an interlocked **DD**
    emblem, segmented abdominal armour, a belt, gauntlets without fins, and boots;
  - a cowl shell with two short horns swept back from the brow and dark, glossy red lenses (`cowlHorns`,
    `lensColor`).
- **SCP-096:**
  - 2.45 m tall, emaciated (`bulk` 0.72), corpse-pale, with long arms (`armLen` 1.32) and long fingers;
  - **a blank face:** two faint hollows, no brows. It is never shown: hands over it, its back to us, or a cut;
  - poses: crouched facing the wall, standing hunched, sitting and rocking, the sprint, the scream, the claw.
- **MTF soldiers:** tactical vests, helmets and gloves, rifles; three variants that cower with eyes shut.
- **The researcher:** a white coat and glasses, holding the photograph.

## Animation and hands (hand kit)
- **SCP-096:**
  - **Covering its face:** its long fingers spread over its face and tremble while it sobs (shoulders
    hitching); it rocks when sitting.
  - **The reaction:** its head snaps up before a hard cut to black. It jerks, and its hands fall from its
    face.
  - **The sprint:** a long-stride gait (1.7 m stride), passing a stride beside Daredevil.
  - **The claw:** curls as it drags back across the floor, then reaches again.
  - **The scream:** it rears up with its arms flung wide.
- **The soldiers:** whole-body shiver, fingers trembling on the rifle grip (high-frequency finger tremor through
  the finger springs). One grip loosens and clenches; one man turns his head and opens his eyes.
- **Daredevil:**
  - walks straight down the corridor, then makes a fist that rolls closed finger by finger;
  - walks with his arm out, fingers open, reading the space;
  - cocks his head to listen, drops to his knees with his fingers clamped to his head (they tighten), shakes in
    the static;
  - turns his head after the creature, then rises, his fists opening finger by finger.
- **The photograph:** held in a trembling pinch; the camera flash.
- Every locked shot drifts slowly; head twitches follow the TWITCH table.

## Sound (`scripts/lps57_audio.py`)
- No beds. All the suspense pauses measure −120 dB.
- One-shots:
  - **The threat:** a sub hit, sobs, metal ticks, a joint creak, the hard-cut bass impact, paper, the camera
    shutter, a wet breath, slapping feet, the door burst and pebbles.
  - **The breach:** a short alarm, breaths, a rifle rattle, boots, a leather creak, the fingertip brush.
  - **The radar world:** a hum swell, the claw squeal, a trembling breath, sobbing.
  - **The scream:** a heartbeat, the scream (placed after the word "screams", so it never covers the voice),
    tinnitus ringing, a static burst.
  - **The payoff and twist:** feet, the near-miss whoosh, a distant impact, a breath out, rising tones,
    heartbeats.
- Speech-band clarity is at least 20.5 dB in every shot. Master: −14.8 LUFS, −1.9 dBTP.
