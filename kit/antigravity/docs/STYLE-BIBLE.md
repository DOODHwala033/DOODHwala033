# InkRush LPS style bible (v2, after EP57)

This is what the finished episodes look and sound like, with numbers. Compare every new episode against
`examples/EP57_final.mp4`, `examples/EP57_contact_sheet.png` and `examples/EP57_storyboard_premium.pdf`.

## 1. Format

| Item | Value |
|---|---|
| Frame | 9:16, 1080×1920, 30 fps, H.264 + AAC 256k |
| Length | 60–70 s (EP57 is 67.2 s). It loops: the last word cuts to frame 0 |
| Title | "Could [hero] survive / catch / beat [threat]?" Two franchises, one verb, the threat's one rule implied |
| Shots | 40–45, a 1.5–1.6 s mean, 0.75 s min, 3 s max (held hinge or reveal) |
| Structure | 6–9 clips (story beats), each with a name and colour on the PDF |

## 2. The look

- **Characters:** low-poly stylised people with egg heads, 6.6 heads tall, and painted faces with big readable eyes.
  - They wear **real garments**, layered shells with hems, cuffs, collars, seams and emblems.
  - **Hands have three-phalanx fingers** with knuckles and nails, and a two-segment opposable thumb.
  - **Creatures** break the proportions (096: 2.45 m, long arms, emaciated, a blank face).
- **Surfaces:** procedural colour + bump on every floor, wall and ceiling, with visible tile, plate or block seams at
  real-world scale, plus wear (rust runs, scuffs, stains).
- **Sets:**
  - fully dressed: 8+ story props, furniture, signage, practical lights, atmosphere (haze, dust, flicker);
  - each set is a different experience: its own palette, light colour and sound vocabulary;
  - the top of the frame is never empty.
- **Light:**
  - a warm key from front-left, a cool fill, and two rims (cool back-right, warm back-left);
  - shadows lifted (p5 L* about 12) and highlights below clip (p95 L* about 82);
  - mean L* about 41, saturation about 0.31;
  - dark sets use rig `k` 0.35–0.45 with strong practical lights.
- **Mood palettes used so far:**

  | Episode | Palettes |
  |---|---|
  | EP54 | interview room, forensics lab, police bullpen, Dexter's apartment, the door |
  | EP55 | manor study, batcave, Light's room, sickroom, gala, void |
  | EP56 | warm house, kitchen, river and stone bridge, plaza, L's room, bare concrete |
  | EP57 | containment cell, breach corridor, archive desk, blue radar world |

## 3. Motion

- Springs everywhere (the bio kit), so limbs carry weight, overlap and settle. Nothing snaps.
- Every frame moves: camera drift, breathing, weight shift, blinks, finger micro-life, atmosphere.
- **Hands act:**
  - grips roll closed finger by finger (index first, pinky last) and open with overlap;
  - fear makes fingers tremble;
  - talking hands wave;
  - held props lag the hand.
- **Heads act:** sharp twitches with a lid squint in tense beats, slow tilts for calm characters.
- **Walks** match the stride to the speed (no foot sliding); sprints use stride 1.7.
- **Physics events:** debris bursts with bounces, capes, toppling, knockback, smoke, shockwaves.

## 4. Camera

- 24–28 mm for rooms and scale, 32–40 for people, 45–55 for faces and hands, 60+ for compressed telephoto insert detail.
- Every shot has a move: a 3% push minimum, and shots over 2 s get a push of 5–12% or an orbit of 6–12°.
- Low angles for threat and scale, eye level to connect, high angles for smallness.
- Hard cuts on the words. A cut to black before a forbidden reveal. Shake only on impacts.

## 5. Captions and overlays

- WORD POP: white caps, 3 words per chunk, the spoken word popping in a coloured box. Keywords take character and theme
  colours; numbers are yellow.
- About 6–8 overlays per episode:
  - the frame-0 "HERO vs THREAT" title;
  - a tag ("SCP-096 · EUCLID");
  - a measurement ruler;
  - a giant slam word ("BLIND.");
  - a stamp ("0 PUNCHES");
  - static bars;
  - a black cut.
- A soft vignette on every frame.

## 6. Sound

- Narrator: Kokoro `am_michael` at 1.3× with IPA overrides for names, or ElevenLabs "Joe - Cool Presenter".
- Tight line gaps (0.28 s), 0.42–0.5 s before "But" turns and after reveals, and **0.95 s of dead silence at the hinge**.
- One-shot effects only (≤ 0.7 s), designed with pedalboard, on words or shot moments. Big effects go after the word that
  names them.
- No music bed, no ambience, no room tone. Silence is digital zero.
- **Master:**
  - −14.8 LUFS, true peak ≤ −1 dBTP;
  - the effects lose the speech band under words;
  - speech-band clarity ≥ 12 dB in every shot (EP57: 20.5 dB minimum).

## 7. The planning deliverables (before any full render)

1. **A build plan**, `docs/lps/NN-epNN-build-plan.md`: the worlds, the surfaces, a sets table, the cast and wardrobe,
   hands and animation, and the sound.
2. **A model sheet**, `out/lpsNN_sheet.png`: the full cast, the key poses with grips, a row of heads.
3. **The premium storyboard PDF:**
   - a cover with the title, logline, specs, a clip timeline, the model sheet, the story spine (one line per beat) and the
     storytelling devices;
   - a design page;
   - one page per clip with real rendered frames;
   - each frame noted with the camera move in words, cast and expressions, motion and twitch, the background, the SFX
     focus and the handoff.
