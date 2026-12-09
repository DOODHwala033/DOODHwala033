# EP53 · "Could Doctor Doom Beat Mahoraga Without Magic?" · storyboard build notes

63.1 s · 42 shots (M01–M42) in six clips · 1080×1920 · 30 fps · composition `LpsEp53`.

## Voiceover

- The script is read exactly as written; only the em-dashes became commas.
- It is split into 13 timing lines.
- Kokoro `am_michael` at speed 1.34. "Mahoraga" and "Latveria" are pronounced through phoneme overrides (`[Mahoraga](/mˌɑhoʊɹˈɑɡə/)`), and the captions keep the real spellings.
- Lines are tightened. The deliberate pause before "But Doom never wanted it dead." is opened to 0.72 s.
- The hook word is lifted 14 dB. Verified with Whisper.

## Wardrobe (worn, never painted)

- **`doomarmor`:**
  - steel cuirass, gorget and three-lame pauldrons, all separate metal shells;
  - segmented arm and leg plate, and gauntlets with flared cuffs;
  - a green wool tunic over the armour: V-neck, side lacing, a leather belt with the gold disc buckle, and split skirt panels that swing with each leg;
  - a hood with a dark lining, and a green cloak on the physics cape chain.
- **`hakama`:**
  - Mahoraga's bare sculpted torso (pectorals, abdominal blocks, obliques);
  - an obi sash with a knot and swinging tails;
  - a floor-length pleated hakama in split panels.
- **Mahoraga extras:** head wings, the blade arm, and the eight-handled wheel turned by `pose.wheel` (45° clicks with a spring overshoot).

## Sets (`src/LpsEp53/sets53.tsx`)

- **Latverian battlefield:** weapon FX and the Time Platform.
- **Edo courtyard.**
- **Throne hall:** with weapon racks.
- **RULE stage:** the wheel and a resetting clock.
- **Looped-second desert.**

## Sound

`~/.venvs/cbx/bin/python scripts/lps53_audio.py out/lps53_mix.wav` (needs numpy, scipy, pedalboard).

- **Processing:** effects run through pedalboard: hall, room and yard reverbs per set, distortion and compression on blasts, pitch shift on the growl, bitcrush and phaser on the scrambler, reverse reverb on the portal and loop ticks. The signature wheel clunk is a gear ratchet, then a clunk, then a struck bronze bell in a hall, with its tail ending inside the shot.
- **Silence:** no beds and no room tone; the pauses are digital zero.
- **Clarity:** while words are spoken, the speech band is carved out of the effects bus. Speech-band SNR is at least 12 dB in every shot except M06, the signature wheel moment, at 10.2 dB on purpose.
- **Master:** -14.8 LUFS, -1.9 dBTP.

## Deliverables

- `out/lps_ep53_storyboard_premium.pdf` (14 pages)
- `out/lps53_sheet.png`
- `out/lps_ep53_animatic.mp4`: the board frames timed to the VO, with the new mix.
