# Low Poly Stick · camera, cuts and lighting analysis + LPS-EP01 visual design

**Sources**
- **Cuts:** the fully decoded Short "Could Batman Beat Wonder of U" (44 shots, see `docs/inkman/polystick-style-analysis.md`).
- **Framing and lighting:** 23 real frames from the most-viewed Shorts (`06-frame-study.md`), measured in CIE L*.
- **Calibration check:** the LPS-EP01 demo render, measured the same way.

**Built from this analysis:**

| Output | File |
|---|---|
| Character sheet | `LpsSheet` still (`src/Lps/Sheet.tsx`) |
| 5 s turntable demo | `LpsTurntable` composition (`src/Lps/Turntable.tsx`) |
| Characters | `src/Lps/Character.tsx` |
| Design data | `src/Lps/design.ts` |
| Light rig | `src/Lps/Lights.tsx` |

## 1. Cuts and pacing

| Metric | Value |
|---|---|
| Shots per 63 s | **44** |
| Shot length | mean **1.43 s**, median 1.37 s, shortest 0.58 s, longest 4.22 s |
| Distribution | 7 shots under 1 s · **24 between 1 and 1.5 s** · 9 between 1.5 and 2 s · 2 between 2 and 3 s · 2 between 3 and 5 s |
| Cut rate over time | 48 cuts/min in the first 20 s (the hook), 42/min in the middle, **24/min at the build-up** (40–50 s, the deliberate slow-down before the payoff), 41/min at the payoff |
| Where cuts land | On the first word of a phrase, ~3 frames early |
| Beat grammar | **Wide → medium → close-up** inside each beat (establish, act, react) |

**Rules for our edit:**
- Keep 70% of shots between 1.0 and 1.5 s.
- Allow exactly **two long shots (3–4 s)**, both at the build-up before the twist. In LPS-EP01 those are S20–S21 (the bulb and the shadow line-up) and S36–S37 (the sunrise door).
- Drop the cut rate to about 24/min for those 10 s, then snap back.

## 2. Camera language

**Shot sizes across the 23 frames:**

| Size | Share | Examples |
|---|---|---|
| Extreme close-up / close-up / medium close-up (faces) | ~43% | Patrick Jane, Jotaro, Gojo, Sherlock (rage) |
| Medium / group | ~43% | Aizen trio, seated laugh, chess players |
| Wide / full body | ~14% | Red John silhouette at the wall, monitor-wall over-the-shoulder, corridor |

**Angles**
- Mostly eye level.
- **Low hero angles** for power or anger (Jotaro's glowing eyes, Sherlock's rage).
- **Over-the-shoulder** onto screens or walls.
- Top-down shots for maps and impacts (in the decoded video).

**Moves** (from the decoded video):

| Move | Typical size and use |
|---|---|
| Slow push-in | 5–10% on holds |
| Orbit | ±15° on reveals |
| Handheld drift | Close-ups |
| Tilt-up | Reveals of scale (the cave ceiling) |
| Top-down crane | Impacts |
| Shake | 3 frames on impact |

Never the same angle twice in a row.

**Lenses** (estimated from perspective):
- Faces: ~50–85 mm equivalent, flat and flattering, background soft.
- Wides: ~24–28 mm, often low with foreground objects for depth.

**In LPS-EP01:** every shot in `04-storyboard.md` already sets one of these (az/el/lens plus push/orbit/crane/pan). The demo uses a slow 4% drift during the turn and a fast push-in on the hand-sign snap.

## 3. Lighting (measured)

| Metric (CIE L*, 0 black to 100 white) | Reference median (23 frames) | Range | LPS-EP01 demo after calibration |
|---|---|---|---|
| Mean frame brightness | **41.2** | 20–78 | **44.6** |
| Shadows (5th percentile) | **12.0** (lifted, never crushed) | 2–56 | **14.4** |
| Highlights (95th percentile) | **82.5** (below clipping) | 42–99 | 71.9 (still a little soft) |
| Saturation (HSV mean) | **0.31** | 0.17–0.56 | **0.31** |
| Warmth (mean R − B) | **+0.04** (near-neutral, slightly warm) | −0.10 to +0.37 | **+0.06** |
| Rim / edge highlights (% of pixels) | **1.29** | 0.2–3.0 | 0.85 |

**How the calibration went** (each pass was a measured render):
1. **Navy studio:** too dark in the highlights (p95 51) and too cool (−0.11).
2. **Grey studio:** too bright (L* 53) and too grey (saturation 0.13).
3. **Saturated amber-to-teal set + brighter rims:** close on mean, shadows, saturation and warmth.

What still differs:
- **Highlights:** the reference frames contain bright set pieces (windows, lamps, white props) that a plain turntable backdrop doesn't have.
- **Rim share:** the reference has more busy edges.

Both close up naturally on dressed sets.

**Character of the light:**
- Soft key, gentle rim and coloured sets: medium exposure with lifted shadows and no crushed blacks. Even night scenes keep mid-tones (the night-city lounge measures L* 31 with readable faces).
- Saturation comes from the **sets and costumes**, not from coloured key light. The key stays near white with a slight warmth.

**Rig:** the same rig is in `src/Lps/Lights.tsx`; for Blender, match the ratios in `blender/lps/lps_sets.py`.

| Light | Position | Colour | Relative intensity | Job |
|---|---|---|---|---|
| Hemisphere sky/ground | n/a | #F1EEE8 / #6A5C50 | 1.3 | Lifts the shadow side (p5 ≈ 12–14) |
| Key (directional, soft shadows) | High front-left | #FFF1DE | 2.7 | Form and warmth |
| Fill | Low front-right | #DCE6FF | 0.55 (~1:5 of key) | Keeps shadow faces readable |
| Rim, cool | Back-right | #A8CCFF | 3.4 | The edge glow |
| Rim, warm | Back-left | #FFD2A8 | 1.8 | Second kicker; separates the silhouette from the set |

**Per-set grades:** keep the frame mean at L* 35–50 and saturation at 0.25–0.4. Push hue through the set colour:
- warm amber interiors (studio, motel at dawn);
- teal or blue nights (motel exterior, rooftop sky);
- one red accent (the smiley, the reticles).

## 4. LPS-EP01 visual design (built)

**Character sheet** (`npx remotion still LpsSheet out/lps_character_sheet.png --gl=swangle`):
- **Shikamaru turnaround** (front, 3/4, side, back) over head-unit guides at 6.6 heads.
- **Red John:** an all-black silhouette with a paint bucket and brush.
- **The follower:** masked, holding the knife.
- **Face library:** bored, smirk, tch, yawn, eyes open, one eye, follower unmasked, and Red John's reveal (white eyes on black).
- **Palette** and construction notes.

**5 s demo** (`npx remotion render LpsTurntable out/lps_turntable_5s.mp4 --gl=swangle`):
- **0–4 s:** a 360° turntable under the calibrated rig, with breathing, head sway and two blinks. A degree readout, the view name and a progress bar sit in the overlay.
- **4–5 s:** one beat of body mechanics. Anticipation (6 frames), a 4-frame snap into the rat hand sign with a spring overshoot, his eyes open for the only time, a push-in, and the channel-style caption "shadow possession".

**Known gaps:**
- The hand sign reads as interlocked forearms rather than a precise rat sign. It needs finger-level poses.
- The hair is a smooth helmet shape. The reference uses chunkier primitives; adding a few cone strands at the temples would help.
