# LPS-EP02 vs the reference channel: measured comparison and improvement scope

**What was compared:** `out/lps_ep02_final.mp4` (62.3 s, 1870 frames, 44 shots) against:
- the decoded reference Short (44 shots / 63 s, every cut timed);
- the 23 real frames from the channel's most-viewed Shorts.

The comparison tool is `scripts/lps02_compare.py`.

**What could not be compared:** the reference's motion, frame by frame. YouTube blocks the video files here (bot check, then HTTP 403/429), so there is no reference footage to track movement in.

What *was* done frame by frame is a check of **every one of EP02's 1870 frames**:
- it measures the per-frame change inside each shot;
- a spike that isn't a cut means a pop or glitch;
- a shot with almost no change means a dead hold.

## 1. Scorecard

| Dimension | Reference | EP02 | Closeness |
|---|---|---|---|
| **Shot count / 63 s** | 44 | 44 | **100%** |
| **Mean shot length** | 1.43 s | 1.42 s | **99%** |
| **Shot-length rhythm** (histogram overlap, see §2) | 7 · 24 · 9 · 2 · 2 | 1 · 26 · 16 · 1 · 0 | **80%** |
| **Shot-size mix** (faces / medium + inserts / wides) | ~43% / 43% / 14% | 36% / 43% / 20% | **93%** |
| **Frame brightness** (median L*) | 41.2 | 44.7 | 92% |
| **Shadows** (median 5th percentile) | 12.0 | 9.2 | 77% |
| **Highlights** (median 95th percentile) | 82.5 | 90.1 | 91% |
| **Saturation** | 0.31 | 0.30 | **97%** |
| **Warmth** (R−B) | +0.04 | +0.04 | **100%** |
| **Rim / edge highlights** | 1.29% | 1.52% | 85% (slightly more rim than the channel) |
| **Brightness consistency** (interquartile range of frame L*) | 32–47 (15 points) | 26–66 (40 points) | **38%** |
| **Animation QA** (dead holds / unintended pops) | n/a | 0 / 0 after fixes | Pass |
| **Narration pace** | ~3.3 words/s | 3.44 words/s | 96% |
| **Loudness** | n/a | −15.0 LUFS (target −14.8 ±0.4) | Pass |

Where it matches the reference:
- Pacing, overall grade (saturation, warmth), shot-size grammar and narration pace are within a few percent.

Where it still falls short:
- **Consistency:** EP02 swings between a bright lab and dark rooms far more than the channel does.
- **Rhythm variety:** almost no punch cuts under 1 s, and no long build-up holds.
- **Model and set detail:** see §4.

## 2. Pacing

| Shot length | <1 s | 1–1.5 s | 1.5–2 s | 2–3 s | >3 s |
|---|---|---|---|---|---|
| Reference | 7 | 24 | 9 | 2 | 2 |
| EP02 | 1 | 26 | 16 | 1 | 0 |

The averages match, but the reference uses contrast:
- **Seven punch cuts** under a second, on reactions and impacts.
- **Two slow holds** of 3–4 s right before the payoff.

EP02 splits every line evenly in proportion, which smooths that out.

## 3. Animation QA (frame by frame, all 1870 frames)

**Problems the check found, and the fixes:**

| Problem | Fix |
|---|---|
| Sparkle stickers jumped from nothing to full size in one frame (E10) | Stickers grow in with an overshoot (easeOutBack, 6 frames) |
| L's hand travelled lap → chin in about 2 frames (E10) | Pose transitions up to 14 frames; L's thinking beat starts at frame 16. He now glides, which fits his "slow and economical" note. |
| The caption blanked for exactly one frame between word groups, all through the video | The previous words now hold until the next word lands |
| Crushed blacks in the dark sets (shadows at L* ~3.6) | Per-set shadow fill, lighter surfaces, a softer vignette. Shadows now at L* 9.2. |

**Remaining flags (all intended):**
- **E10, E11:** a caption group being replaced.
- **E25, E27, E28:** a thought bubble growing in.
- **E32:** the delete dialog appearing, then the file vanishing.

**Result:** no shot is a dead hold. Every one has idle life (breathing, weight shift, blinks), or deliberate stillness for L and Red John.

**Problems fixed earlier,** from the mid-frame check of all 44 shots:
- Cameras now aim at body parts computed by forward kinematics, which matches the rig exactly.
- The monitor wall moved behind L.
- The laptop and clock screens now face the right way.
- Furniture no longer blocks Red John.
- Seated characters face the way their seats face.
- The fingerprint screen is no longer cropped.

## 4. Side by side (`out/lps02_compare/side_by_side.jpg`)

| Shot type | Reference frame | EP02 | Gap |
|---|---|---|---|
| Face close-up | Patrick Jane (tall oval eyes, 3D brows, pink nose, curls) | E01, L's eyes | **Construction matches.** The reference has richer hair (sphere curls) and skin shading with subtle ambient occlusion. |
| Red John | Black silhouette, bucket, brush, giant smiley on striped wallpaper | E02 | **Very close**, including the convention itself. The reference wall has paint texture and a dust haze. |
| Thinking genius | Messy hair, hand to face, big "?" | E10 | Close. The reference hair is more sculpted, and the hands and props are more detailed. |
| Group, medium shot | Aizen trio (robes, sashes, three expressions) | E13, the briefing | The reference costumes have more design (lapels, sashes, pinstripes) and its sets more props. |
| Reaction + sticker | Sherlock rage (red face, anger vein, steam) | E38, the sheriff reveal | Stickers match in style. The reference does more expression work: a red face gradient and a teeth grid. |
| Wide set with screens | L's monitor wall | E43 | Similar idea. The reference set is denser and has light bloom. |

## 5. Improvement scope (ranked by visual impact)

| # | Area | Gap now | What to do | Expected gain |
|---|---|---|---|---|
| 1 | **Set richness and textures** | Flat-coloured primitives; few props per set | Texture maps (wood, paper, fabric, wallpaper), 2–3× more props per set, a post-process pass (bloom, ambient occlusion, light haze) | Biggest jump in "looks like the channel"; moves the side-by-side gap from obvious to subtle |
| 2 | **Brightness consistency** | Frame L* spread of 40 points vs 15 | Pull the lab down (L* ~45) and the dark rooms up (~35); keep every set inside L* 35–50 | Consistency 38% → ~90% |
| 3 | **Edit rhythm** | 1 sub-second cut, no long holds | Re-time from the VO with explicit punch cuts (reactions, stickers, the 11:58 flip) and two 3–4 s holds (the E26–E29 bind, the E30–E32 deletion) | Rhythm 80% → ~95%; more tension before "But" |
| 4 | **Hair and costume detail** | Cone hair, plain clothes | Sphere-cluster and layered-cone hair; lapels, seams, pinstripe or fabric textures, collar shapes | Characters read as "designed", like the reference |
| 5 | **Acting inside shots** | Key poses + idle life | More full-body beats per shot: L swivels his chair, officers glance around, secondary motion on hair and coat, brow pops on stressed words | Livelier motion; closer to the channel's busy frames |
| 6 | **Expression extras** | No red-face rage or teeth grid on the stressed beats | Add the rage gradient, anger-vein and teeth-grid presets to the face painter | Matches the reference's comedic punch |
| 7 | **Voice** | Kokoro am_michael (free, local) | ElevenLabs "Joe – Cool Presenter" when credits reset (currently 43 left), verified with Scribe | A more polished narrator |
| 8 | **Captions over screen text** | E17's caption overlaps the screen's own text | Move captions to 75% height for insert shots | Readability |

Doing items 1–3 would close most of the measurable gap. Item 1 is the largest single visual difference from the reference frames.
