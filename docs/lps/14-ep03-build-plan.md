# LPS-EP03 · "Could Doctor Doom Survive Gojo's Domain Expansion?" · plan and build

Topic #2 from the trend list. It was built end to end with the style kit (`docs/lps/kit/`).

## Story logic (why it works)

The episode rests on three canon facts:

- **Gojo's Infinity** slows anything that comes at him, so it never arrives.
- **Infinite Void** floods anyone inside it with infinite information. In canon, 0.2 seconds of it is enough to shut a brain down (Shibuya).
- **Doctor Doom** routinely sends Doombots in his place, and he watches through them.

The twist comes after "But" at about 60%: a robot has no mind to drown. It survives the domain by simply recording it, then sends the recording home. Doom's own habit, watching through his robots, delivers the domain to him. The episode ends on Gojo's smile, which loops back to the hook.

## Script

There are 11 lines and 200 words, read by Kokoro `am_michael` at speed 1.32. After tightening the gaps, the voiceover is 62.9 s (gate: 61–64 s). Whisper `small.en` heard every word; the only mismatches were tokenisation splits such as "go jo" and "doom bot".

## Six linked clips

| Clip | Lines | Time | Beat | Handoff into the next clip |
| --- | --- | --- | --- | --- |
| C1 | L1–L2 | 0–11.9 s | Hook, then Gojo's Infinity: a punch stops, rocks hang in the air | Match cut from Gojo's grin to Doom's mask |
| C2 | L3–L4 | 11.9–24.9 s | Genius, sorcerer, king; the little-brother gag; the Doombot ignites | Push into the monitor: the feed becomes the castle |
| C3 | L5–L6 | 24.9–37.5 s | Gojo in Latveria; a metal Doom steps out; the blindfold comes off; the domain opens; "you" shut down in 0.2 s | Match cut from your head to the Doombot's head |
| C4 | L7–L8 | 37.5–48.8 s | The robot doesn't drown: it records every star, every thought, all of forever, then beams it home | The beam continues and lands on the castle antenna |
| C5 | L9–L10 | 48.8–56.6 s | A thousand miles away, Doom opens the report: the monitors flood, DELIVERED | Continued action: Doom clutching his head, then on his knees |
| C6 | L11 | 56.6–63 s | Doom never stepped in; his robot brought it home; Gojo smiles | Loops back to D01 |

There are 43 shots with a mean length of 1.47 s, against a channel average of 1.43 s.

The storyboard lives in three places:

- Source: `blender/lps/ep03_storyboard_src.py`.
- Readable version: `docs/lps/ep03-storyboard.md`.
- PDF: `out/lps_ep03_storyboard.pdf`.

## New assets

### Looks

New looks in `src/Lps/design.ts`, with the same changes in `Character.tsx` and `face.ts`:

- **Gojo:**
  - New flags: `hairStyle: "spiky"` (a crown shell with 15 upward cones), `blindfold`, `collar` and `iris`.
  - The `gojoE` variant drops the blindfold to reveal the bright blue Six Eyes.
- **Doctor Doom:**
  - `ironMask` paints the face plate: brow ridge, slanted eye slits, nose ridge, slotted mouth grille and rivets.
  - Also new: `hood` (shell and mantle), `cape` (back shell), `belt` (gold, with buckle) and a green tunic skirt.
  - The arms and legs are silver armour.
- **Doombot:** identical to Doom, with `slitGlow` adding emissive red slits. The `doombotOff` variant looks exactly like Doom until its eyes ignite.
- **Kid brother** (1.32 m), **thug**, and **you** (the student look with short hair).
- **Model sheet:** the `LpsSheetEp03` still, rendered to `out/lps03_sheet.png`.

### Poses

New poses in `src/LpsEp02/motion.ts`:

| Character | Poses |
| --- | --- |
| Gojo | `pockets`, `pockets_lean`, `domain_sign`, `lift_blindfold` |
| Thug | `punch_wind`, `punch_extend` |
| Doom | `throne_sit`, `throne_lean`, `throne_point`, `throne_clutch`, `doom_cross`, `doom_send`, `clutch_head`, `kneel_clutch` |
| Doombot | `robot_stand`, `robot_scan`, `robot_transmit` |
| Kid, "you" | `kid_nervous`, `couch_point` |

### Sets

New sets in `src/LpsEp03/sets03.tsx`:

- **castle:** Latveria in a storm. It has a keep, towers and a gate whose doors swing open, green banners, an antenna, rain and lightning, plus the red report beam.
- **lab:** Doom's throne room, with the throne, torches and a floor rune circle. The 3×2 monitor wall faces the throne and has five modes:

  | Mode | What the screens show |
  | --- | --- |
  | `feed_castle` / `rec` | The Doombot's live camera feed |
  | `incoming` | An INCOMING alert with a progress bar |
  | `report` | The `INFINITE_VOID.REC` file and an OPEN button |
  | `flood` | A white-out of stars and glyphs |

  The lab also holds the sorcery orb, which sits on Doom's hand using forward kinematics.
- **void:** the Infinite Void. It has 900 stars and galaxy rings, and the whole field scales up from 20% as the domain opens. Glowing rings mark the "floor", data packets converge on a head, and the red transmission beam carries packets home.
- **home:** a living room with a couch, a door with bright light spilling in, a TV, a lamp and a rug.
- **rooftop** (reused from EP01): adds the Infinity ripples at the stopped fist. The rocks halve their distance every 9 frames and never arrive (Zeno). A faint Infinity shell surrounds Gojo.

### Overlays

The stickers in `src/LpsEp03/overlays.tsx`:

- labels: JUJUTSU KAISEN, INFINITY, GENIUS, SORCERER, KING, LATVERIA, 1,000 MILES;
- the eye, ear and signal icons;
- the brain meter, and the brain with a ✕;
- the 0.00 → 0.20 s timer with a SHUTDOWN stamp;
- the 無量空処 title card;
- REC with a terabyte counter;
- thought glyphs;
- a spinning clock with ∞;
- the METAL and DELIVERED stamps.

## QA log

The first pass of mid-shot stills on all 43 shots found five problems:

| Problem | Fix |
| --- | --- |
| The lab cameras sat behind the monitor wall, so the screen text read mirrored | Moved the wall to z = 4.65 and its backing panel behind the screens |
| D06 and D08 whited out: ripples sized for a wide shot, and a gap anchor not at the fist | Placed the gap anchor at the forward-kinematics midpoint between the thug's fist and Gojo's eyes |
| The punch landed at chest height | Raised `punch_extend` to lift 2.2 and moved the thug to x = −0.45, so the fist stops about 13 cm from the face |
| The white flood and the orb glow blew out | Lowered the flood light, the screen glow and the orb size |
| D14 framing | Moved the camera directly behind the kid so the door is ahead of him |

The second pass, after these fixes, came back clean.

The full-render pass checked every frame. All the in-shot spikes it flagged are deliberate flashes: ambient lightning, the D21 lightning reveal, the white-out into the domain and the SHUTDOWN stamp. One dead hold turned up in D38: from behind, the tall throne hid Doom. D38 was reframed from the front, with a floating "REPORT RECEIVED · OPEN" card that clicks.

Lighting against the channel targets:

| Measure | EP03 | Target |
| --- | --- | --- |
| Mean L* | 43.9 | 41 |
| Shadows (p5) | 11.6 | 12 |
| Highlights (p95) | 77.5 | 82 |
| Saturation | 0.35 | 0.31 |

The warmth is −0.06 against a target of +0.04. The void and the storm are cool by design.

## Sound

- The mix comes from `scripts/lps_audio_auto.py` and measures −14.9 LUFS, with a true peak of −3.8 dBTP.
- Per-shot clarity from `scripts/lps_vo_clarity.py`: the speech band is never below 12 dB (minimum 13.2 dB, median 28.1 dB).
- The master WAV is re-muxed into the rendered MP4.
