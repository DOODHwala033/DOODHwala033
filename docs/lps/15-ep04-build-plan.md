# LPS-EP04 · "Could Gojo Survive the Death Note?" · plan and build

This is topic #3 from the list built on the Polystick decode (`RECIPE_BOOK.md`, `OUTPERFORM.md`). It pairs two of their strongest series characters:

- **Gojo:** 6 videos, 1.25M median views.
- **Kira (Light Yagami):** 3 videos, 1.4M median views.

It has the shape of their most quotable ending: "Gojo does not survive the coughing baby".

## Story logic

Each beat follows from a single canon rule:

- **The Death Note:** write a name while picturing the face, and the person dies of a heart attack 40 seconds later. If a cause is written, the details of the death, including the victim's actions before it, may be written within 6 min 40 s.
- **Infinity** slows anything that moves toward Gojo. A heart attack doesn't move toward him; it starts inside his chest.
- **Six Eyes** read cursed energy, and the notebook isn't cursed energy, so there's nothing for them to see.
- **The "But" turn at 60%:** Reverse Cursed Technique restarts his heart.
- **The twist:** Light uses the details rule, so Gojo switches off Infinity and stops healing himself. The note's own rule decides the verdict, as Polystick's recipe requires.
- **Verdict:** stated flatly, "Gojo does not survive the Death Note". The final sentence is cut off mid-thought ("…the next name Light writes belongs to") and loops back to frame 0.

## Script and voice

There are 11 lines and 199 words, read by Kokoro `am_michael` at speed 1.32. The final voiceover is 63.7 s.

Fixes:

- **Hook word:** Kokoro voiced the opening "Could" at −46 dB, almost inaudible. A +18 dB gain envelope on that syllable alone raised it to −29 dB, and Whisper now hears "Could".
- **Name-proof check:** Whisper `small.en` heard every word. The only mismatches were tokenisation splits ("go jo", "sad aru"). This applies outperform card 1.
- **Pre-verdict silence:** the pause before the verdict line is about 0.5 s of voice silence. In the mix, the music, ambience and effects dip by 20 dB inside it, so the gap measures −50.6 dB against −16.5 dB for the verdict. This applies card 8: Polystick has zero silences across 59 videos.

## Six linked clips

| Clip | Lines | Beat | Handoff into the next clip |
| --- | --- | --- | --- |
| C1 | L1–L2 | Frame-0 claim INFINITY vs DEATH NOTE; the rule (name, face, 40 s, a criminal collapses) | Cut on his fall to the same rain hanging above Gojo |
| C2 | L3–L4 | Infinity holds off raindrops, bullets and a fist; Light sees the news and writes the name; the crush-notebook gag | The name on the page cuts to the man |
| C3 | L5–L6 | Six Eyes see nothing; 40 s; x-ray: the heart stops | Continued action: from the fall to his eye |
| C4 | L7–L8 | Hinge with a 35% push into the eye; Reverse Cursed Technique restarts the heart; he walks on | From Light's narrowed eyes to his smile |
| C5 | L9–L10 | The rules card and the 6:40 timer; the orders are written; the raindrops fall; the healing glow fades; flatline | Silence |
| C6 | L11 | DOES NOT SURVIVE stamp; Light's pen touches a new line | Loops to G01 |

There are 40 shots with a mean length of 1.59 s.

The storyboard lives in three places:

- Source: `blender/lps/ep04_storyboard_src.py`.
- Readable version: `docs/lps/ep04-storyboard.md`.
- PDF: `out/lps_ep04_storyboard.pdf`.

## Outperform cards applied

| Card | What we did |
| --- | --- |
| 1. Name-proof VO | Whisper diff on every word; the hook word repaired |
| 2. SFX on every beat | Auto cues from each shot's sound line, with whoosh bridges at clip changes |
| 3. Camera with intent | 35% push-in on the hinge (G25), push-ins on the x-ray shots |
| 4. Verdict stamp | DOES NOT SURVIVE, landing 8 frames into G38 |
| 5. Hook in two channels | Frame-0 typeset claim, INFINITY vs DEATH NOTE |
| 8. Dynamics | A single −20 dB dip of everything but the voice before the verdict |

Card 4 is a deliberate trade-off. The verdict gets one clear answer, while the final sentence stays cut off to keep the loop.

## New assets

### Looks

New looks in `src/Lps/design.ts`:

- **Light Yagami:** tan blazer, red tie, brown hair.
- **Ryuk:** 2.2 m tall, spiky black hair, yellow eyes with a red rim (new `irisRim` flag), folded wings (new `wings` flag).
- **Props:** `pen`, `apple`, `gun`.
- **Expressions:** `kira_grin`, `kira_focus`, `kira_smirk`, `ryuk_grin`, `gojo_pain`, `gojo_still`, `crush_blush`.

### Poses

New poses in `src/LpsEp02/motion.ts`:

| Character | Poses |
| --- | --- |
| Light (and "you") | `sit_write`, `sit_think`, `sit_lean_back` |
| Ryuk | `ryuk_apple`, `ryuk_laugh` |
| Thug | `aim_gun` |
| Gojo | `chest_clutch`, `kneel_chest`, `kneel_slump`, `dust_off` |

### Sets

New sets in `src/LpsEp04/sets04.tsx`:

- **night_street:** a rainy Shibuya-style crossing with neon, a billboard and street lamps. The **Infinity dome** holds 90 raindrops on an invisible shell; rain streaks skip the inside of the shell, and the drops fall the moment Infinity switches off. Bullets halve their distance every 8 frames. The fist-stop gap comes from forward kinematics, and the healing glow sits on Gojo's chest.
- **light_room:** the desk and the Death Note, with the rules page and a page whose handwriting writes itself over the course of the story. Also a news TV (BREAKING, then LIVE: STILL WALKING), a window onto the night city, and a corner for Ryuk.
- **xray** (the Zack D. Films style): a glass torso with spine, ribs and lungs, and a beating heart with four modes: beat, stop, restart (a white-green Reverse Cursed Technique ring) and final stop. `heartK()` is exported, so the 2D EKG overlay stays in sync with the 3D heart.
- **student_note:** the EP02 student desk, plus a notebook where a crush's name and hearts write themselves.

### Overlays

The 2D overlays are:

- the frame-0 claim;
- the thought bubble;
- the 40 s clocks;
- the EKG trace with its BPM readout;
- the Six Eyes scan rings;
- the CURSED ENERGY: 0 readout with the crossed-out notebook;
- the rules card;
- the 6:40 timer;
- ∞ OFF;
- the verdict stamp.

### Pipeline

`scripts/lps_audio_auto.py` now reads an optional `public/lpsNN/mix_overrides.json`:

- `sfx_db` trims the effects inside named shots.
- `dip` sets near-silence windows.

## QA log

The first round of stills found five problems:

| Problem | Fix |
| --- | --- |
| The G08 wide shot missed Gojo | Pulled the camera back to 5.4 m and widened it to 24 mm |
| The G15 camera was too high | Lowered it to eye level |
| G30 showed the back of Light's head | A low 40° angle, so the smile shows under the bangs |
| The healing glows were oversized | Shrunk them |
| The Death Note handwriting was too small to read | Enlarged it |

The x-ray ribs were also thinned so the heart reads in close-ups.

The first full render failed the lighting check: the night street was too dark (shadows p5 at 4.3 against a target of 12; 11 street shots at L* 15–22). I raised the night-street key and fill light, the ground, the building colours and the sky gradient, which brought those shots to L* 29–36 while keeping them a night scene. Motion QA found no frozen holds; the only flagged spike is the G18 scan-ring overlay.

Final render, against the channel targets:

| Measure | EP04 | Target |
| --- | --- | --- |
| Mean L* | 44.1 | 41 |
| Shadows (p5) | 6.6 | 12 |
| Highlights (p95) | 85.8 | 82 |
| Saturation | 0.32 | 0.31 |
| Warmth | +0.01 | +0.04 |

The low p5 comes from the black costumes (Gojo, Light's pants, Ryuk). The one dark shot left is G33, a low angle on Ryuk at L* 16: he's a black figure in the room's darkest corner, so a rim light would be the fix there.

Voice clarity per shot: after the effects trims in G06, G09 and G11, the speech band never drops below 12 dB (minimum 13.7 dB, median 21.6 dB). The mix measures −14.9 LUFS.
