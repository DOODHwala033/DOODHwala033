# LPS-EP01 · "Could Shikamaru Catch Red John?" · build plan (six linked 10-second clips)

**Format:** 9:16, 1080×1920, 30 fps, about 62.3 s. Built in the repo's Remotion + Three.js stack, reusing the EP02 engine:
- forward-kinematics cameras;
- keyed poses with anticipation and settle;
- procedural walks;
- idle life;
- the cleaned voice chain and balanced mix.

**Voice:** v2 script from `08-script-craft.md` §3, recorded with Kokoro (am_michael, speed 1.3). Line gaps are tightened to the channel's pace.
- 195 words in 62.3 s, about 3.1 words/s.
- Checked word for word with Whisper: all words present.

## 1. The six clips and how each one hands over (the "no unlinking" rule)

Every clip starts from the exact state the previous one ended in. A **handoff** is one of these:
- a **continued action** (the same motion carries over the cut);
- a **match cut** (the same shape or angle on both sides);
- **cause → effect** (the last image triggers the first).

| Clip | Time | Lines | Story beat | Last frame of the clip | Handoff into the next clip |
|---|---|---|---|---|---|
| **C1** | 0.0–11.9 | L1–L2 | Hook question + the villain who can't be caught | Top-down on the CBI bullpen; a red reticle locks onto the follower | **Match cut:** top-down on the bullpen → top-down on the rooftop (same angle, same reticle position, now Shikamaru lying among case files) |
| **C2** | 11.9–24.3 | L3–L4 | The hero, the gag, the rule (light only) | A cloud covers the sun; Shikamaru drops the hand sign and slouches, "tch" | **Continued action:** the slouch-and-yawn starts on the roof and finishes in the TV studio guest chair |
| **C3** | 24.3–34.1 | L5–L6 | The bait on live TV; the trap with one bulb | The door handle of room 7 turns | **Continued action:** the handle finishes turning and the door swings open at the start of C4 |
| **C4** | 34.1–45.6 | L7–L8 | It's only a follower; the shadow lock; the puppet text | The phone shows "it's done" → SENT | **Cause → effect:** the sent message lands on Red John's phone, which lights up on frame 1 of C5 |
| **C5** | 45.6–56.6 | L9–L10 | Red John's vanity; the sunrise; the shadow lands | Red John frozen in the doorway, white shocked eyes, reticle + COMPLETE | **Cause → effect:** the freeze → police lights outside the same motel at dawn |
| **C6** | 56.6–62.3 | L11 | Verdict + loop | Shikamaru's eyes closing (ECU) | **Loop:** matches C1's first frame (eyes opening); the narration's last line runs into the title question |

**Continuity rules within and across clips:**
1. **Screen direction.**
   - Red John always enters from frame right.
   - Shikamaru always faces frame left in two-shots.
   - Shadows travel toward Shikamaru.
2. **Light logic.**
   - Roof: sun, then a cloud.
   - Motel room at night: only the bulb (the lamp clicks off in C3).
   - Dawn: sunlight through the open door.
   - The bulb stays on in every motel shot until the dawn shots.
3. **Props persist.**
   - The smiley painted in C4 is on the wall in every later motel shot.
   - The follower stays frozen in the corner through C5.
   - The case files stay on the roof in C2 and C6.
4. **Pose persistence across cuts.** A character's last pose in one shot is their first pose in the next shot they appear in. The builder checks this.
5. **Sound bridges every handoff:**
   - a whoosh on the match cut;
   - the yawn carrying from roof to studio;
   - the door creak starting before the cut;
   - the phone ping crossing the cut;
   - the siren starting under the freeze.

## 2. Storyboard

**Source:** `blender/lps/ep01v2_storyboard_src.py`, which writes:
- `ep01v2_storyboard.json`;
- `docs/lps/13-ep01v2-storyboard.md`;
- the PDF.

41 shots, about 1.52 s on average.

**Rhythm upgrade from the EP02 comparison** (`11-ep02-vs-reference.md` §2):
- **Five punch cuts under 1 s:** the stamp, the shadow contact, the eyes snapping open, COMPLETE, the thumb twitch.
- **Two long holds of 2.5–3 s** at the build-up: the bulb (S21) and the sunrise door (S34).

## 3. Assets

| Kind | Items | Status |
|---|---|---|
| Cast | Shikamaru, Red John (silhouette), follower (masked), detectives A/B, TV anchor, student, two police officers, pigeon | All exist except the TV anchor's look (a variant) and the pigeon (simple mesh) |
| Sets | **Rooftop** (new): concrete, parapet, water tank, AC units, laundry, skyline, drifting clouds | New |
| | **TV studio** (new): LED wall with LIVE, guest chairs, desk, studio lights | New |
| | **Motel exterior** (new), night (rain, neon) and dawn (orange sky, low sun) variants | New |
| | **Motel room** (new): bed, lamp, door with a handle, swinging bulb with a light cone, the wall for the smiley | New |
| | **CBI bullpen, Red John's dark room, student room, police street:** reused from EP02 | Exist |
| Poses | Lying (clouds / catch paper / yawn-stretch), guest-chair slouch, seated yawn, bed edge, lamp reach, sneak, frozen step, paint strokes, sitting against the wall (+ seal), admire, door push | New, in `src/LpsEp02/motion.ts` (shared) |
| FX | **Ink shadows** (stylised black stretching shapes on the floor; the story's mechanic), contact flash, cloud shadow, sepia memory grade | New |
| | Stickers: IQ 200+, "!", COPYCAT stamp, ゴゴゴ, anger vein, "?", reticle lock, COMPLETE stamp, sweat drop | Partly new |
| Sound | Cues per shot (§4 of the storyboard); cleaned voice chain; the balance rules from the EP02 audio fix | Script `scripts/lps01_audio.py` |

## 4. Build order with gates (nothing moves on until its gate passes)

| Step | Work | Gate |
|---|---|---|
| 1 | VO + word check | All words present; 61–64 s ✅ |
| 2 | Storyboard source → JSON, MD, PDF | Every shot has a handoff-safe first and last state; 6 clips; punch cuts and holds in place |
| 3 | Timing from the VO (each line's shots in the storyboard's proportions; cuts 3 frames before each phrase) | Clip boundaries land on lines L3, L5, L7, L9, L11 |
| 4 | Sets, poses, ink shadows, overlays | One still per new set and pose reads correctly |
| 5 | Mid-frame QA of every shot | Framing on the real body parts (FK); no occlusion; handoffs match |
| 6 | **Handoff QA:** last frame of each clip next to the first frame of the next | Same screen direction, light logic and pose continuity |
| 7 | Sound mix | Voice ≥ 10 dB clear of everything in the speech band in every shot; −14.8 ±0.4 LUFS |
| 8 | Full render + frame-by-frame motion QA (all frames) | No dead holds; no unintended pops |
| 9 | Remux the master audio; deliver; commit | n/a |

## 5. Risks

| Risk | Mitigation |
|---|---|
| Lying poses are hard to frame | FK targets include the lying root transform, so cameras aim at the real eyes |
| Shadow mechanic unclear | Stylised ink shadows (high contrast, animated length) plus a contact flash and a sticker at each lock |
| Too many new sets | Simple-primitive dressing with strong practical lights; reuse the four EP02 sets |
| Render time (~11 min per full render) | Mid-frame QA and handoff stills before any full render; at most one corrective re-render |

## 6. Results (`out/lps_ep01_final.mp4`)

| Gate | Result |
|---|---|
| 1 · VO | 62.3 s; all 195 words present (Whisper check) ✅ |
| 2 · Storyboard | 41 shots / 6 clips; every clip has a handoff; 5 punch cuts, 3 long holds ✅ |
| 3 · Timing | Clip boundaries on L3/L5/L7/L9/L11: C1 0–11.8 s · C2 –24.2 · C3 –34.0 · C4 –45.5 · C5 –56.5 · C6 –62.4 ✅ |
| 4–5 · Sets, poses, mid-frame QA | Two QA rounds. Fixed: the follower's mask not rendering, three cameras inside walls or below the floor, the street shot walking direction, the student's bangs over his face, three framings, the dark car shot, the pigeon model ✅ |
| 6 · Handoffs | All six verified side by side: match cut (reticle → sparkle), slouch → yawn, handle → door, SENT → phone, COMPLETE → police, eyes closed → eyes closed (loop) ✅ |
| 7 · Sound | Cleaned voice chain; voice median 23 dB clear of everything in the speech band; the only low readings are word tails with no speech under them; −14.9 LUFS ✅ |
| 8 · Frame-by-frame motion QA (1871 frames) | 0 dead holds. 4 flags, all intended: lamp click (S20), contact flash (S25), the arms dropping the sign (S15), the sunrise flooding in (S34) ✅ |

**Against the reference** (`scripts/lps01_compare.py`):

| Measure | Reference | EP01 v2 |
|---|---|---|
| Mean shot length | 1.43 s | 1.52 s |
| Punch cuts under 1 s | 7 | 5 (EP02 had 1) |
| Shadows (5th percentile L*) | 12.0 | 12.6 (EP02 was 9.2) |
| Saturation | 0.31 | 0.36 |
| Frame brightness (median L*) | 41 | 55 |
| Warmth (R−B) | +0.04 | +0.13 |

- **Rhythm** is closer to the reference than EP02 was.
- **Shadows** now match the reference.
- **Brightness and warmth** run high because this story spends a lot of time on a sunlit roof and in warm motel light. That's a deliberate daylight mood, but it's the next thing to tune if you want the exact channel grade.
