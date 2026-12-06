# LPS Style Bible: the rules of the style

This style was learned from the Low Poly Stick channel and proven in three builds (LPS-EP01 v2, LPS-EP02, the turntable).
Every rule below is either measured from the channel or a mistake that was caught and fixed during a build.

**Numbers are targets.** Where a value is measured, the source is named.

---

## 1. Format

| Item | Rule |
|---|---|
| Frame | 9:16, 1080×1920, 30 fps (the channel renders at 60; 30 halves render time and reads the same) |
| Length | ~60–63 s, looping |
| Title | "Could [hero] from [show] [verb] [villain/threat]?" Two names from two different franchises, one verb |
| Best formats (54-Short study) | Chess matchup (median 1.09M views); detective catches killer (1.00M, top 3.2M); power vs power (0.58M); survive (0.47M) |

## 2. Script

These rules were measured from two complete reference scripts.

1. **Pace:** about **3.3 words/s**, i.e. **185–215 words in 63 s**. The voice never waits; the picture breathes.
2. **Sentences:** only **9–11 long sentences**, about 21 words each. Each is a cause-and-effect chain joined by ", and / , so / , but". One sentence carries 2–3 shots.
3. **Line 1 is the title, word for word,** naming the hero's show.
4. **Line 2** introduces the villain the same way ("X, from Show, …") with **one impossible rule** joined by "because".
5. **Line 3** introduces the hero with **one superlative**, **one concrete extreme**, and **one "like you …" relatable joke**.
6. **Line 4 plants the tool** the ending will use (and its limit).
7. **Write concretely:**
   - present tense;
   - concrete actions and **specific numbers**;
   - nouns the animator can draw;
   - no "imagine", and no questions except the title.
8. **The turn starts with "But"** at about 60%.
9. **Rule of three** for escalation and set dressing.
10. **The villain's defining strength causes his downfall.** The hero wins by being himself.
11. **End on an image and loop the narration:** the last line runs straight back into the title question.
12. **Understated humour.** Deadpan facts, slapstick in the picture, flaws stated flatly.

## 3. Voice

**Delivery**
- One calm, deadpan, slightly amused narrator.
- Stress names, numbers and the first word after "But".
- Gaps between lines: 0.28 s (0.42 s before "But").

**Sources**
- ElevenLabs "Joe – Cool Presenter" (eleven_v4), verified with Scribe.
- Or Kokoro `am_michael` at speed ~1.3 (free).
- Always verify word for word.

**Clean chain** (ffmpeg, in `scripts/lps_audio_auto.py`):
`highpass 85 Hz → lowpass 13 kHz → afftdn (nr 12) → −2.5 dB @ 280 Hz → +2.5 dB @ 3.2 kHz → −2 dB @ 7.5 kHz → compressor 3:1 → de-ess → gate (pauses to silence) → limiter`

## 4. Characters

**Construction**

| Part | Rule |
|---|---|
| Shading | **Smooth everywhere.** "Low poly" means simple silhouettes (tubes, eggs, rounded blocks), never visible facets. **No outlines.** |
| Height | ~6.6 heads |
| Head | Smooth egg, ×1.16 tall |
| Neck | **Long thin tube, ~0.65 head heights.** This is the signature. |
| Shoulders | High, narrow, boxy |
| Limbs | Long tube arms and legs; fuller tubes read better than sticks |
| Hands | Mitten palm + 4 sausage fingers + thumb; posed to hold props |
| Eyes | **Tall ovals with thick black rims**, white sclera, dot pupil + glint; the half-lid is a **thick straight black line** with skin above |
| Face | Raised **3D sausage brows**; a **nose bump with a pink tip**; a thick ink mouth line; open mouths with a **teeth grid**; blush ovals; tears |
| Hair | Chunky primitives: cone spikes, sphere clusters for curls, caps, buns; a shaggy mop for messy hair (tufts falling down and out, never a hedgehog) |
| Clothes | Colour blocking + simple trims: vest pockets, collar rings, lapels, ties, belts, badges, shin wraps |
| Silhouette villain | Pure black and faceless; shows **white eyes only at the reveal**, with props (bucket and brush) as the readable detail |

**Personality in motion**

| Type | How they move |
|---|---|
| Lazy genius | Slow and economical; lids at 55% |
| Wired genius | Never blinks on screen; crouches with feet on the seat |
| Villain | Glides with small steps; tilts his head toward things he likes |
| Puppet | Stepped keys every 2 frames |

## 5. Lighting

Measured on 23 channel frames (CIE L*, 0 = black, 100 = white).

| Measure | Target |
|---|---|
| Frame brightness (median L*) | **~41** (keep sets inside 35–50) |
| Shadows (5th percentile) | **~12**: lifted, never crushed |
| Highlights (95th percentile) | ~82: below clipping |
| Saturation | **~0.31** (it comes from sets and costumes, not coloured key light) |
| Warmth (R−B) | ~+0.04 (near-neutral, slight warm key) |
| Rim / edge highlights | ~1.3% of pixels |

**Rig** (`src/Lps/Lights.tsx`):

| Light | Setting |
|---|---|
| Hemisphere fill | 1.3 |
| Key | 2.7, warm, high front-left, soft shadows |
| Fill | 0.55, cool, low front-right |
| Rim, cool | 3.4, back-right |
| Rim, warm | 1.8, back-left |

**Dark sets:** add an ambient shadow fill of 0.7–1.1, lighten the darkest surfaces, and keep the vignette ≤ 22%.

## 6. Camera and cutting

**Pace**
- About **1.43 s per shot** (44 shots / 63 s).
- 70% of shots last 1–1.5 s.
- About 7 **punch cuts under 1 s** (reactions, stamps, contacts).
- **2 long holds of 2.5–4 s** at the build-up before the twist.
- Cut rate drops to about 24/min there, then snaps back.

**Grammar**
- Wide → medium → close-up inside each beat.
- Never the same angle twice in a row.
- Cut ~3 frames before the first word of a phrase.

**Mix**
- About 43% face shots.
- About 43% medium or group shots.
- About 14% wide shots.

**Lenses** (vertical FOV = 2·atan(36 / 2·lens)):

| Use | Lens |
|---|---|
| Faces | 50–85 mm |
| Wides | 24–28 mm |

A two-eye ECU in 9:16 needs **≥ ~1 m at 85 mm**.

**Moves**

| Move | Setting |
|---|---|
| Push | 5–10% on holds |
| Orbit | ±15° on reveals |
| Crane / tilt | For scale |
| Top-down | For maps, contacts and match cuts |
| Fast push | 40% on the climax |

**Aim at real body parts** (forward kinematics), never at guessed offsets.

## 7. Overlays and captions

**Captions**
- Lowercase, Montserrat 800, **yellow #FFE45C with a 13 px black outline**, 1–3 words, accumulating.
- Hook at 47% of the frame height, then **65%**.
- **Never a blank frame between chunks.**

**Stickers** (all grow in with an **easeOutBack overshoot**, never popping in at full size):
- yellow 4-point sparkles, a big "?", "!";
- anger vein + steam, blue sweat drop;
- the ゴゴゴ menace column;
- red target reticle;
- stamp words (COPYCAT, COMPLETE);
- thought bubbles with tiny heads or cards.

**In-world UIs** are canvas textures redrawn per frame: phones, laptops, a login, a delete dialog, an account card, a countdown.

## 8. Sound

| Element | Rule |
|---|---|
| Voice | ≥ **12 dB clear of everything** in the speech band (300 Hz–4 kHz) in every shot; median ~21–23 dB |
| Music bed | 0.11 of full scale, ducked 62% under speech with a 120 ms smoothed envelope. Dips for tension holds, swells into the reveal |
| Ambience | 0.055 of full scale, ducked 55% |
| Effects | Ducked ~7 dB under speech and **capped 4 dB below the voice peak**. They hit at full strength between lines |
| Bridges | Every clip handoff carries a sound across the cut |
| Master | **−14.8 ±0.4 LUFS**, true peak ≤ −1 dBTP. Re-mux the master audio after the render (the encoder drops ~0.5 LU) |

## 9. Continuity (the "no unlinking" rules)

**Build episodes as 10 s clips.** Each clip ends on a **handoff** into the next:
- a **match cut**: the same angle or shape;
- a **continued action**: the motion carries over;
- **cause → effect**: the last image triggers the first.

**Within a clip and across clips:**
- **Screen direction is fixed per character.**
- **Light logic:** a lamp off stays off; dawn is dawn.
- **Props persist:** paint stays painted.
- **Poses persist** across cuts.
- **Seated characters face their seat.**
