# Code map: API reference for the LPS kit

## Anatomy of an episode (`src/LpsEp57/Episode.tsx`, about 360 lines)

| Section | What to edit for a new episode |
|---|---|
| `lpsNNSchema` | Nothing (`audioFile`, `captionStyle`) |
| `LOOK` | Episode variants: `{ ...LOOKS, m2: { ...LOOKS.mtf, skin: "#..." } }` |
| Look override (`RADARIZE`) | Only for special worlds (recolour everyone when `CUR_SET === "radar"`) |
| `FEEL` | Spring feel per character: `FEEL_HUMAN` / `FEEL_HEAVY` / `FEEL_LIGHT` |
| `SET_OVERRIDE`, `CAM_FIX`, `YAW_FIX`, `KEY_FIX`, `EXTRA_CAST` | Per-shot overrides on top of the generated storyboard |
| `propsFor(shot, char, pose)` | Which prop is in which hand |
| `POSE_GRIPS`, `SHOT_GRIPS` | The hand shape for each pose and per-shot overrides (`talkR` for a talking hand) |
| `gait`, `walk`, `addArm`, `tremble` | Helpers: copy them as they are |
| `act(shot, char, lf, len, base)` | **Per-shot acting** (the main creative code) |
| `TWITCH`, `twitchAt` | Head twitch table (+ sharp, − calm) |
| `shakeAt` | Camera shake per shot |
| `camFor` | The camera solver: copy it as it is (targets, drift, moves) |
| `KEYWORDS` | Caption colours |
| `LpsEpNN` component | The render loop: copy it as it is (order: keys → grips → act → bio → life → hands → sway → twitch → cape) |

## The storyboard record (`blender/lps/epNN_storyboard_src.py`)

```python
S(id, clip, line, dur, set, size, caption, cam, cast, action, mech, fx, sfx, handoff="")
C(target, az, el, dist, lens, push=0.0, orbit=0, crane=0.0, pan=0)
P_(char, anchor, (frame, pose, expr), ..., yaw=999)   # yaw 999 = use the anchor's yaw
BG = { "G01": "background dressing line", ... }        # shown on the PDF
```

Running it writes `epNN_storyboard.json` (`{fps, title, resolution, shots[]}`, each shot with `t: [start, end]`) and
`docs/lps/epNN-storyboard.md`.

`scripts/lps_timing.mjs <public> <storyboard.json> <srcDir>` turns the word timings into:

| Export | Meaning |
|---|---|
| `FPS` | 30 |
| `END` | last word end + 0.45 s |
| `LINE_START` | |
| `SHOT_FRAMES` | `{id: [f0, f1]}`; each line's shots split `[lineStart − 3f, nextLineStart − 3f)` in proportion to `dur` |
| `WORDS` | `[{w, s, e}]` |

It also writes `storyboard.ts` (`SHOTS`, typed `Shot`).

## Types (`src/Lps/design.ts`)

```ts
Arm  = { lift, out, elbow, twist?, curl, thumb?, wrist?,          // radians; curl/thumb 0..1
         fingers?: [index, middle, ring, pinky] /*0..1*/, spread?, thumbOp?, wristFlex?, sway? }
Leg  = { lift, out, knee, foot? }
Pose = { armL, armR, legL, legR, spine?, twist?, headYaw?, headPitch? /*+ down*/, headRoll?, hipDrop?, breathe?,
         cape?: number[], braid?, page?, fileShut?, wheel?, wheelWob?, flutter? }
Expr = { lidL?, lidR?, gaze?: [x, y], pupil?, mouth?, browY?, browAng?, blush?, tears?, glow?, closedArc? }
Key  = [frame, poseName, exprName]                               // src/LpsEp02/motion.ts
```

**Look fields:**

| Group | Fields |
|---|---|
| Base | `id`, `height`, `skin`, `hair`, `brow`, `top`, `top2` (trim), `sleeve`, `pants`, `shoes`, `nose`, `hairStyle` (`ponytail`, `messy`, `short`, `spiky`, `flow`, `bob`, `neat`, `braid`, `curly`, `slick`, `none`) |
| Wardrobe | `wear` (`coat`, `shirt`, `tactical`, `jacket`, `hazmat`, `batsuit`, `doomarmor`, `hakama`, `suit3`, `suit`, `tailcoat`, `tee`), `coat`, `vest`, `tie`, `bowtie`, `turtleneck`, `belt`, `beltBadge`, `holster`, `watch`, `stetho`, `shortSleeve`, `barefoot`, `collar`, `scarf`, `pauldrons`, `chain`, `cape`, `hood`, `cap`, `headband`, `glove`, `emblem` (`bat`, `dd`, `none`) |
| Masks and heads | `cowl`, `cowlHorns`, `lensColor`, `ironMask`, `slitGlow`, `faceMask`, `blindfold`, `mask`, `silhouette`, `blankFace` |
| Face | `iris`, `irisRim`, `ringEyes`, `eyeBags`, `glasses`, `goatee`, `moustache` |
| Build | `bulk`, `armLen` |
| Creature parts | `wings`, `headWings`, `wheel`, `bladeArm`, `neckRing`, `jojoCap`, `badge` |

## Library functions

| Module | Function | Notes |
|---|---|---|
| `LpsEp02/motion.ts` | `samplePose(keys, f, scale)`, `sampleExpr`, `ease(k)`, `withLife(p, f, seed, still)`, `blinkLid(f, seed)`, `poseOf(name)` | Poses live in `EXTRA_POSES`, plus `POSES` in `design.ts` |
| `LpsEp02/fk.ts` | `partWorld(pose, look, at, yawDeg, part)` | Parts: hips, chest, neck, feet, head, eyes, hand_r / phone |
| `Lps/biokit.ts` | `bioPose(lf, poseAt, feel)`, `springPose`, `balance`, `jointLimits`, `FEEL_HUMAN` / `HEAVY` / `LIGHT` | Hand springs 5.2 Hz, ζ 0.6; finger i at (5.6 − 0.5i) Hz |
| `Lps/handkit.ts` | `GRIPS`, `grip(arm, g, w)`, `gripPose(p, side, g, w)`, `fingerLife`, `lifeHands(p, f, seed, talkL, talkR)`, `holdSway(lf, drive, hz=2.2, zeta=0.35, gain=0.6)` | Grips: relaxed, power, pinch, lpinch, pen, flat, open, explain, thumb, point, fist, cradle |
| `Lps/walkkit.ts` | `plantedWalk(base, dist, scale, stride, speed, heavy)` → `{ pose, bob }`, `legIK(dz, v, footPitch)` | Foot-locked walk (since EP60): the stance foot stays planted, the swing foot arcs, hips bob, arms swing, head level. Mark the act `plant: true` so the legs bypass the bio springs |
| `Lps/physkit.ts` | `capeChain(lf, drive, n, seed)`, `braidSwing`, `topple(lf, at, h, push)`, `bounceBody`, `burst(...)` → chunks, `knockback(t, v0, lift, drag)`, `smoke(t, {...})` → puffs, `frostFront`, `shockwave`, `springTo`, `kick`, `ballistic`, `rand`, `clamp01` | All deterministic in `lf` |
| `Lps/textures.ts` | `useSurface(kind, [rx, ry], tint)` → `{map, bump}`, `useCanvas(w, h, draw, key)` | 22 surfaces (see the sets rule) |
| `Lps/Character.tsx` | `<LpsCharacter look pose expr props={{L, R}} />`, `LpsHand`, `LpsHead` | Props listed in `type Prop` |
| `Lps/Wardrobe.tsx` | Garment shells per `wear` | Add new outfits here |
| `Lps/face.ts` | `drawFace(g, look, expr)`, masks | Painted face canvas |
| `Lps/Lights.tsx` | `<LpsLights k rim shadows />` | Calibrated rig |
| `Lps/captionStyles.tsx` | `<StyledCaption style words f fps w h keywords accent />`, `DEFAULT_CAPTION_STYLE = "pop"` | 7 styles |
| `LpsEp02/sets.tsx` | `Screen` (an animated canvas screen) | |
| `LpsEp03/sets.tsx` | `type Anchor = {p, yaw}`, `type SetProps` | Set component props: `{ f, shot, lf, len, screens }` |
| `InkMan/ep/stage.tsx` | `CamRig2 cam shake t` | The camera rig used by every episode |

## Scripts

| Command | In → out |
|---|---|
| `python3 scripts/lps_new_episode_v2.py NN "Title"` | Clones EP57 → episode NN, registered in `Root.tsx` |
| `PY scripts/kokoro_tts.py out/lpsNN_tts.txt out/lpsNN_vo --voice am_michael --speed 1.3` | TTS text → `out/lpsNN_vo.wav` + `.json` |
| `PY scripts/lps02_vo_tighten.py out/lpsNN_vo public/lpsNN` | → `public/lpsNN/voice.wav` + `voiceover.json` |
| `PY scripts/lpsNN_vo_hinge.py public/lpsNN` | Inserts suspense pauses in place |
| `node scripts/transcribe.mjs public/lpsNN/voice.wav` | Whisper check → `voice.json` (delete it after comparing) |
| `python3 blender/lps/epNN_storyboard_src.py` | → `epNN_storyboard.json` + `docs/lps/epNN-storyboard.md` |
| `node scripts/lps_timing.mjs public/lpsNN blender/lps/epNN_storyboard.json src/LpsEpNN` | → `timing.ts` + `storyboard.ts` |
| `node scripts/stills.mjs LpsEpNN "f1,f2,..." out/dir` | JPEG stills at 0.4 scale (`REMOTION_GL`, `REMOTION_BROWSER` env) |
| `npx remotion still LpsSheetEpNN out/lpsNN_sheet.png` | Model sheet |
| `python3 scripts/lps_board.py NN [--from-video mp4]` | Stills + premium HTML + PDF |
| `PY scripts/lpsNN_audio.py out/lpsNN_mix.wav` | The mix (+ `_stems.npz`, `_voice_clean.wav`, `_pre.wav`) |
| `PY scripts/lps_vo_clarity.py out/lpsNN_mix_stems.npz src/LpsEpNN public/lpsNN` | Clarity per shot |
| `npx remotion render LpsEpNN out/lps_epNN_video.mp4 --muted [--gl=swangle]` | The video |
| `python3 scripts/lps_qa.py NN out/lps_epNN_final.mp4` | Spikes, holds, lighting |
