# Side-by-side review: reference vs the LoreStyle kit (v1 → v2)

Comparison sheet: `out/compare/side_by_side_v1_v2.jpg` (local render, not committed: it
contains reference frames). Rows: baby, kids, adult bust, map, evidence board, chapter card.
Columns: reference | v1 (first build) | v2 (after this review).

## v4: cinematic camera, adult performance, living screens, transitions

Video: `out/LoreStyleDemo_v4.mp4` (composition **LoreStyleDemoV4**, 38 s, 14 shots).
Contact sheets: `out/compare/v4_shots.jpg` (one frame per shot), `out/compare/v4_transitions.jpg`
(mid-transition frames). Rig preview: composition **LoreRigTest**.

v4 is "Chapter IV: The Night Shift", the adult chapter of the same life story. It was built
to the v4 brief: realistic motion, cinematic camera, living backgrounds, device mockups,
living photos and motivated transitions.

### What changed, by brief item

| Brief item | v3 | v4 |
|------------|----|----|
| Camera | 2D layer slide + 0.6 %/s push | **True multi-plane 3D camera** (`kit/Cine.tsx`): every `<Layer>` sits at a real z depth in a CSS perspective. Push-ins, dollies, cranes, orbits (±6°), tilts for high/low angle, dutch roll, layered-noise handheld, and directional motion blur computed from the camera's own speed. Existing sets work unchanged. |
| Shot variety | wide / close per scene | establishing crane, multi-plane dolly through foreground leaves, close-up push, screen insert with orbit, low-angle orbit, high-angle crane over the audience, handheld documentary audience shot, push-through into a photo |
| Transitions | hard cuts | `kit/Transitions.tsx` `<Timeline>`: light sweep, zoom-through (with light burst), whip pan (60 px directional blur), rack-focus depth dissolve, lit-edge wipe, iris reveal, parallax push, flash, and a **seamless push-into-photo → flashback** match |
| Adult performance | bust: blink + lip flap | `characters/Adult.tsx`, waist-up rig: **eyes lead** (held gaze → 3–4 frame saccades, micro-saccades, reading sweeps, audience scanning); **head follows** at 60 % on a slow spring; blinks every 2–5 s irregularly, plus on big gaze shifts and expression changes, with occasional double blinks; breathing in shoulders and chest; slow weight transfer with a head counter-roll; posture lean (forward = focused, back = thinking) |
| Expressions | 3 fixed | parametric face (brows, furrow, asymmetry, lids, cheeks, smile, width, jaw, mouth shift, teeth) with presets **neutral, smile, bigSmile, thinking, focused, confident, surprised** blended on an overdamped spring (~12 f), plus micro-motion so a held face is never frozen |
| Hands | none on adults | 2-bone IK arms with gravity-correct elbows; gestures **type, present, explain, think, point, open, wave, rest** travel on arcs with slight overshoot; talk beats pulse the hands, brows and a small nod; 6 hand shapes; the thinking hand cradles the other elbow |
| Background life | wind, grass, leaves | + night traffic light streaks, office windows switching on and off, blinking antenna lights, a plane, coworkers typing (monitor flicker on faces), people walking past, pendant lights swaying, glass reflections sliding, steam, moving stage beams in drifting haze, audience heads bobbing and turning, phones held up, clapping |
| Screens / photos | flat polaroids | `kit/Devices.tsx`: CSS-3D **laptop** (hinged lid, keyboard deck, glowing logo when seen from behind), **phone** (wakes with a notification), **LED wall** (pixel grid, panel seams). Every panel has emissive glow that spills onto the desk and the face, a glass glare band that slides as the device turns, and perspective foreshortening. Live UI: bursty human-rhythm code typing → terminal deploy, analytics dashboard (counting KPIs, chart drawing itself, bars rising, activity feed, cursor with arc motion, click ripple, toast). |
| Screen-driven lighting | none | the face's spill light, glasses reflection and laptop glow change colour with the screen content (blue while coding, green when tests pass) |
| Photo → video | none | `kit/LivingPhoto.tsx`: a framed print that contains a **live scene** with its own drifting camera (kids blink, wave, grass moves). The camera pushes in until the print fills the frame, then cuts to the same scene full-screen with no seam (`<Sequence from={-108}>` keeps the animation time continuous). A warm memory grade and light leak are applied to both. |

### Honest limits
- This is still the Born in Lore **2D cel style**. "Premium commercial" here means camera,
  timing, transitions, lighting and performance, not photorealism. Photoreal humans would
  need a 3D pipeline (Blender, Unreal MetaHumans) or AI video, which is a different product.
- The adult rig is parametric. The reference's hand-drawn likenesses still have more
  individual character in the face.
- Arms are drawn in front of the torso (no true depth sorting of a crossed arm behind the body).
- Background people are silhouettes on purpose, so they don't compete with the hero.
- Render cost: roughly 2–4× v3 per frame, because of 3D planes, filters and live DOM UIs.
- Render with `--concurrency=1`. Parallel tabs corrupt frames that use the 3D camera
  (a repeated tile pattern) in headless software-GL Chromium; see the README.

## v3: motion, wind, grass, texture, shadows

Comparison sheet: `out/compare/side_by_side_v2_v3.jpg` (v2 | v3 per shot, plus the new
walking shot). Video: `out/LoreStyleDemo_v3.mp4` (28 s, 10 shots).

The v2 feedback was: backgrounds too plain, kids too stiff (no leg or hand motion).
v3 goes past the reference on the points below. The reference holds most of its
backgrounds still and animates characters with a few poses per shot.

| Parameter | Reference | v2 | v3 |
|-----------|-----------|----|----|
| Background motion | mostly held; occasional particles | particles only | **every set moves**: one shared wind field drives grass, trees, shrubs, ocotillo, curtains, flag, clouds, birds, dust, leaves, tumbleweed |
| Grass | flat green shapes with a few tufts | 40 static "w" strokes | **650+ tapered blades per shot**, depth-sorted, 5 greens, gust waves roll across the field, flowers on swaying stems |
| Legs | short legs, mostly static or pose swaps | static capsules | **2-bone IK legs**: knees bend, feet stay planted, walk/run/jump/tantrum cycles, heel-strike and toe-off shoe pitch |
| Arms / hands | pose swaps | rigid capsules, 5 fixed poses | **shoulder → elbow → hand** with open, fist and point hands; arms swing opposite the legs with lag; gestures (wave, cheer, point, fist pump, hands on hips, shrug) blend in on a spring |
| Secondary motion | hair mostly static | — | hair lags the head and leans in the wind; spikes flutter; head lags the body bob; idle weight shift, breathing, glances |
| Physics | hand-keyed bounces | ballistic tumble | + squash/stretch jumps, a crib mobile run as a real pendulum sim from frame 0, rolling and hopping tumbleweed, dust puffs on landings |
| Texture | flat vector | flat | static speckle and mottle on sand, grass, floors and rugs; cork pores; paper grain on the map. It is static so it never "boils" |
| Shadows | contact ellipse | contact ellipse | contact shadow that shrinks in the air; long dusk shadows that fall away from the sun; fence, lamp and bench cast shadows; AO bands at wall and ground joins; head shadow on the chest; darker back limbs |
| Tracking shot | used for walks | none | **new**: the park path scrolls at exactly the walk speed (4.38 px/frame), so planted feet don't skate, and near grass overlaps the feet |

**How the no-skate walk works:** each foot spends 50 % of the cycle planted and slides back
at a constant speed of `2·stride / (stance·cycle)` = 60 / 13 = 4.62 model px per frame. The set
scrolls at that speed times the character scale. A sine-based cycle (v2 plan) would
skate, because sine speed isn't constant.

**Where the reference still leads:** the adult likenesses, which are drawn one by one. The adult bust
didn't get the wind and secondary-motion upgrade in v3, so that is next. The reference sets are also more specific to each scene.
Kid arms are short by design (chibi), so a wave keeps the hand beside the head.

**Render cost:** grass is plain SVG paths. A shot with about 1,500 blades renders at roughly 2–3 fps
per Chrome tab. Lower `count` on `GrassField` for faster previews.

## Scorecard (how close to the reference, 1–10)

| Area | v1 | v2 | What still separates v2 from the reference |
|------|----|----|---------------------------------------------|
| Chibi kids | 4 | 8 | Reference faces have more individual quirks (gap teeth, cowlicks, ear shapes) per kid |
| Chibi baby | 5 | 7 | Reference shows the baby full-body in expressive poses (arms up, sitting); ours mostly hides the body behind the crib |
| Adult bust | 3 | 6.5 | Reference adults are drawn one by one as likenesses (bone structure, wrinkles, hair texture). A parametric puppet can't reach that. **This is the biggest remaining gap.** |
| Backgrounds | 4 | 7.5 | Reference sets are more specific to each scene (Greek key frieze, wind turbines, bar bottles) |
| Lighting / atmosphere | 5 | 8 | Reference bloom is softer and wider; a little chromatic haze |
| Overlays / UI | 7 | 9 | Matches |
| Map | 3 | 7 | Reference uses real geography with labelled countries/oceans |
| Evidence board | 4 | 8 | Reference uses cork texture and more items (5–6) |
| Chapter card | 6 | 8.5 | Reference emblem changes per character (spartan helmet, skull…) |
| Cutting rhythm | 4 | 8 | v2 averages 2.7 s per shot; reference ≈2–3 s |
| Camera moves | 4 | 8 | v1 pushed in ~3× too fast |

## Problems found in v1 (all fixed in v2)

**Characters**
1. **Kid proportions wrong.** Head was 36 % of height with long legs (stick-toddler look).
   The reference kid's head is ≈45 %, the torso ≈30 % and the legs only ≈12 %, with big white oval shoes.
2. **Hair clipped inside the skull.** It read as a painted cap. In the reference, hair is a
   separate outlined shape that sticks out past the head (spikes, fringe, cowlick). This was
   the single biggest visual difference.
3. **Lines too thin on chibis.** Measured 4.5 px @720p on chibis vs 3 px on adults. Now 7 px vs 5 px @1080p.
4. **Hard blue ring rim on the chibi head** in every scene. The reference uses a soft shade crescent
   plus a faint highlight in daylight, and rim light only at night or around fire.
5. **Adult torso too narrow.** Shoulders were 2.1× head width; the reference is ≈2.9×.
6. **Adult face flat and "anime".** No lips, a stick nose, big round eyes, dotted stubble.
   The reference uses 3 skin tones, small almond eyes with lid lines, a nose with tip,
   nostrils and cast shadow, coloured lips, ears with inner detail, and a soft stubble tone.
7. **Uniform too bare.** Added seams, epaulettes, pocket flaps with buttons, a name tape, a patch and folds.
8. **Rim light 16 px thick.** The reference rim is a thin ≈5 px line on the shadow edge.
9. **Framing.** The adult sat too low and too small. The reference bust has the head top at 33 % of frame
   height and the head covering 36 % of the height. Use `frameBust()`.

**Sets and light**

10. **Empty backgrounds.** Added mesas with a lit top plane, wispy clouds with lit undersides,
    horizon haze, fence wire, pebbles, shrubs, ocotillo, prickly pear with flowers, and a light road streak.
11. **God rays in an ordinary shot.** The reference keeps rays for hero moments only, and they're very soft.
12. **One-tone ground.** The reference splits big shapes into a lit half and a shaded half (the hill), and
    adds a dirt patch, a path, flowers and grass tufts.
13. **No bloom.** The reference washes the area near the sun or lamp toward white. Added `Bloom`.
14. **No window light, no foreground depth.** Added `LightShafts` and `ForegroundBlur`
    (the reference puts a blurred pot or toy in front of the camera).

**Overlays**

15. Speech-bubble tail too long. It's now capped at 60 px.
16. Label arrow ran through the subtitle text. It now starts past the end of the text.
17. Map was a blob with a dashed route. It's now a chart with coastline, sea tint, grid, region names,
    a solid glowing route with a moving marker, pins, and a legend card with a wax seal.
18. Board photos were too small and in a straight row. They're now bigger and irregular,
    with a note card and red string.
19. Chapter card used a book serif with a flat dot. It now has an ornate gothic title and a glowing emblem.

**Motion**

20. **Shots too long and one shot per scene.** v1 averaged 3.5 s. v2 covers each scene with 2 shots
    (wide, then close/action) at an average of 2.7 s.
21. **Camera push-in about 3× too fast.** It was 8 % over 4 s; the reference is ≈0.5–0.65 % per second.
22. **No physics.** Added spring follow-through (hair, arms), squash and stretch, ballistic
    tumbles with spin, motion lines, and camera shake on impact.

## Camera and cuts, measured

Method: consecutive storyboard frames (4.95 s apart) were compared with ORB feature matching
plus a RANSAC similarity transform. A good match means the same shot, and the transform gives
zoom and pan. Data: `camera_cuts.json`.

| Video | Same shot after 5 s | Moving shots: zoom per 5 s | Locked-off shots | Typical pan |
|-------|----|-----|-----|-----|
| Ghost | 6.4 % | +2.3 % | 30 % | ≈150 px / 5 s |
| CJ | 3.8 % | ±0 | 60 % | — |
| Kratos | 6.3 % | +3.2 % | 50 % | ≈150 px / 5 s |
| Master Chief | 2.6 % | +2.3 % | 25 % | ≈45 px / 5 s |
| Arthur | 5.4 % | ±0 (in 17 %, out 33 %) | 50 % | ≈9 px / 5 s |

- **Shot length.** Only 3–6 % of frames are still the same shot 5 s later, so the average shot is
  ≈2–3 s (≈20–30 cuts per minute). That's roughly one shot per sentence, and sometimes 2 shots for one sentence.
- **Cuts per scene.** A "scene" (one location/beat) is usually 2–4 shots: establishing wide →
  medium on the speaker → close-up or insert (photo, map, document) → back out.
- **Cuts per chapter.** At least 11 shot changes per minute were detected, and that number is
  capped by the 5 s sampling, so the real figure is higher. Examples: Ghost "Loose Ends" (146 s) ≥ 28 changes; Master Chief prologue
  (168 s) ≥ 32; Kratos "Brothers" (33 s) ≥ 6.
- **Camera vocabulary.** Slow push-in (most common); locked-off (30–60 %); slow lateral pan across
  wide sets; pull-out for reveals (Arthur). Shake only on impacts. No handheld wobble, no fast whips.
  The sample of matched pairs is small (only same-shot pairs can be measured), so treat these
  numbers as ±50 %.

## What tools the reference most likely uses

The channel doesn't publish its toolchain. These are inferences from the pixels, not facts:

| Evidence in the frames | What it implies |
|------------------------|-----------------|
| Perfectly uniform stroke widths, crisp flat fills, scalable close-ups without softening | Vector artwork (Adobe Illustrator, Affinity Designer, or Inkscape) |
| Body parts move independently, mouth swaps of 3–4 shapes, no in-betweened drawing | Cut-out / puppet rigging: **After Effects + Duik Angela** (or Joysticks 'n Sliders), **Moho Pro**, or **Cartoon Animator** |
| Layers parallax with real Gaussian depth-of-field blur and soft push-ins | 2.5D camera: After Effects 3D camera with depth of field (or Moho's camera) |
| Hair and arm overshoot, bouncy pop-ins, tumbles on arcs | Spring/inertia expressions: AE "inertial bounce", Duik *Bounce/Wiggle/Inertia*, Moho *smart bones + physics*, Cartoon Animator *spring bones* |
| Floating motes, bokeh, glows | Particle/glow plugins (AE CC Particle World / Trapcode Particular, Deep Glow) |
| Ten-chapter formula at ~154 wpm, original score credited | A scripted pipeline; the narration may be a human voice or a TTS voice (can't be determined from captions) |

**You don't need any of those paid tools to get this look.** The `src/LoreStyle` kit does the
same jobs in Remotion. Rigging is SVG parts with pivots, physics is `kit/Physics.tsx`, the
camera is `kit/Camera.tsx`, and glow and particles are `kit/Atmosphere.tsx`.

## Character kit: what to prepare per character

The reference treats every life as a cast of rigged puppets. For each character, make:

1. **Model sheet**: chibi baby, chibi kid, adult bust, adult full-body (front and ¾ view), with the
   palette (base + shade + highlight per material) and line widths noted.
2. **Rig parts** (separate SVG groups, each with a pivot):
   head · jaw/mouth (4 shapes: closed, small, medium, wide) · eyes (open, half, closed,
   wide) · brows (neutral, angry, sad, raised) · hair (pivot at the crown, follows the head with lag) ·
   torso (breathing scale from the hips) · upper arm, forearm, hand (pivots at the shoulder, elbow
   and wrist) · legs for full-body shots · props (hat, weapon, phone).
3. **Expression set**: neutral, happy, grin, angry, shock, sad, KO, smirk.
4. **Pose set**: idle, wave, cheer, fist, point, sit, run (full-body).
5. **Bio card** (for the script): name, age tags used on screen, 3 iconic items for the reset line,
   the "Remember that" plant object, relationships (each gets a label + arrow the first time they
   appear), and a one-line role for the label subtitle ("your own commander").

`Chibi.tsx` and `AdultBust.tsx` already expose most of these parts and sets as props.
Per-character art beyond that (a likeness) should be drawn in Inkscape and dropped in as SVG layers.

## Do you need more tools?

Only to close the last gap, which is adult likeness and scene-specific detail:

| Need | Free option | Paid option |
|------|-------------|-------------|
| Per-character adult art | **Inkscape** (draw over your own sketches, export layers as separate SVG groups) | Illustrator, Affinity Designer |
| Faster rigging with a timeline UI | **Blender Grease Pencil**, **OpenToonz**, Synfig | Moho Pro, Cartoon Animator, AE + Duik (Duik itself is free) |
| Exact frame-by-frame timing from references | `tools/decode_video.py` on your own computer (this session's network blocks YouTube video) | — |
| Voice | Your own mic + Audacity | ElevenLabs (already connected to this account) |
| Word timing for cuts | faster-whisper | — |

**Render optimisation in Remotion**
- Blur filters are the expensive part. Keep `blur` on 2–3 layers per shot, and pre-render static
  blurred backgrounds to PNG with `npx remotion still` and use `<Img>` instead of live SVG.
- `follow()` replays the physics from frame 0 on every frame. That's fine for shots under 20 s;
  for longer shots, start the simulation at the shot start (wrap characters in a `<Sequence>`).
- Use `--concurrency` equal to your CPU cores and `jpeg` frames (already set in `remotion.config.ts`).
- Render each chapter as its own composition and join them with ffmpeg, so a fix only re-renders one chapter.

## Next steps to get closer

1. Draw 1–2 real adult characters as layered SVGs (one likeness per life) and wire them into
   the rig parts listed above.
2. Build a set library per episode (6–10 sets) with scene-specific props.
3. Add a full-body adult puppet (walk/run/sit) for hero shots.
4. Run `tools/decode_video.py` on the reference at home, then copy the exact blink, pop and
   push-in timings from `shots.csv` into `theme.ts` (`PACING`).
