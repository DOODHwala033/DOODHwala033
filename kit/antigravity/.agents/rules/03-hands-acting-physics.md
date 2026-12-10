---
trigger: model_decision
description: "Apply when animating characters: poses, keyframes, walking, acting per shot, hands and fingers, grips, holding props, the bio kit, physics (cape, debris, topple)."
---

# Motion, acting, hands and physics

The motion stack runs per character, per frame, in this order (from `src/LpsEp57/Episode.tsx`). Keep the order:

```
keyed pose (storyboard keys, samplePose)        what the body should do
  -> gripped()  POSE_GRIPS / SHOT_GRIPS          the hand shape INTO the keyed pose (so springs animate it)
  -> act()      per-shot acting                  walks, trembles, snaps, sobs, finger rolls (pure fn of lf)
  -> bioPose()  spring joints + balance + limits the body carries weight, overlaps and settles
  -> withLife() breathing, weight shift, head drift
  -> lifeHands() finger micro-life + talking wave
  -> holdSway()  held prop lags the hand
  -> twitchAt()  head twitch + lid/brow snap
  -> capeChain() cape physics (if any)
```

## Poses and keys

- **Poses** are named in `EXTRA_POSES` (`src/LpsEp02/motion.ts`), grouped per episode with `Object.assign(EXTRA_POSES,
  {...})`. A pose holds `armL`/`armR` (`lift`, `out`, `elbow`, `twist`, `curl`, `thumb`, `wrist`, plus the hand fields),
  `legL`/`legR` (`lift`, `out`, `knee`, `foot`), `spine`, `twist`, `headYaw`/`Pitch`/`Roll` and `hipDrop`. All angles
  are in radians.
- **Storyboard keys:** `(frame, "pose", "expression")`, with frames in the shot's target timing. The keys are rescaled to
  the real shot length (`scale`). Blends use `ease()`.
- Prefer two or three keys per shot (start pose → action pose → settle). The springs make the in-betweens.
- **Lying poses** start with `lie_`; the episode lays the body on its back. `act` can also return `recline` (tip back about
  the hips), `off` [x, y, z] (offset), `spin` (extra yaw), `fall` (topple about the feet), `lift` (vertical), `move`
  (distance along the facing) and `turn` (yaw degrees).

## The bio kit (`src/Lps/biokit.ts`): never skip it

- `bioPose(lf, poseAt, FEEL)` runs every joint through a damped spring (Hz, ζ) per body group. Legs are stiff and planted;
  the head is slowest and slightly under-damped. Then come head stabilisation, counter-balance and anatomical joint limits.
- **`FEEL` presets:**
  - `FEEL_HUMAN` is the default;
  - `FEEL_HEAVY` is for armour (slower and more damped);
  - `FEEL_LIGHT` is for creatures and fast, twitchy people (quicker, less damped).
- `poseAt(ff)` must be a pure function of the frame. It includes `gripped()` and `act()`, so springs see every change.

## Hands (`src/Lps/handkit.ts`): the hand is alive in every frame

- **Grips:**

  | Grip | Use |
  |---|---|
  | `relaxed` | |
  | `power` | knife, rifle, handset, bar |
  | `pinch` | photo, page corner |
  | `lpinch` | L's pinch with splayed fingers |
  | `pen` | tripod |
  | `flat` | under a file |
  | `open` | spread palm, covering a face |
  | `explain` | soft open hand |
  | `thumb` | thumb to the lips |
  | `point` | |
  | `fist` | |
  | `cradle` | cup, half-closed and ready |

- **`POSE_GRIPS`** maps each pose to `{ L?: Grip, R?: Grip, talkR?: number }`. Every pose an episode uses gets an entry.
  **`SHOT_GRIPS`** overrides grips for a single shot.
- **Grips go into the keyed pose**, before the bio kit. The per-finger springs (index fastest, pinky slowest) then roll a
  grip closed finger by finger, and open it with a little overlap. Never a snap.
- **Animate grips in `act()`:**
  - `grip(arm, "fist", ss((lf - 4) / 16))` rolls a fist closed over 16 frames;
  - `grip(arm, "open", ss((lf - 18) / 14))` opens it.
- **Finger-level acting:** set `arm.fingers = [index, middle, ring, pinky]` directly.
  - A claw raking curls each finger with a 0.04 phase lag.
  - Fingertips trailing a wall bump in a phase wave.
  - A grip loosens and clenches with `x - 0.3 * max(0, sin(lf*0.5 - i*0.3))`.
- **Tremble** (fear, sobbing, a held photo): add a small two-frequency sine per finger and wrist. EP57 `tremble(arm, lf, k,
  seed)` uses k = 0.5 for a steady hand and 1.2 for terror.
- **`lifeHands()`** (always on) adds incommensurate micro drifts, so a resting hand is never frozen. `talkR` 0.3–0.6 gives
  a speaking character's hand a rolling wave.
- **Holding physics:** `holdSway(lf, ff => armLift + elbow)` returns the prop's lag angle, through a soft wrist spring.
  Apply it to every held prop except body-mounted ones (the tray, a file held against the chest).
- **Check:** render the hand sheet (`npx remotion still HandSheet out/handsheet.png`) and close-ups of every hand insert.
  - Fingers must not intersect the prop.
  - The thumb opposes the grip.
  - Gloves (`look.glove`) hide the nails.

## Walking and running

- `walk(base, move(ff), lf, stride)` (copy it from EP57) turns distance over time into a gait:
  - leg swing, knee bend and arm counter-swing, phased by the distance travelled;
  - a bounce of `lift` (larger when running).
- **Stride:** 1.0 for a walk and 1.7 for a sprint. Speeds run from 1.25 m/s (a walk) to 3.4 m/s (a charge).
- Feet must not slide: the stride matches the speed. Bodies turn through a spring (`springTo`) and never snap their yaw.

## Physics kit (`src/Lps/physkit.ts`)

- `capeChain(lf, drive, n, seed)`: cape panels driven by forward speed, vertical speed and lean, plus wind.
- `braidSwing(lf, headAngle)`: a braid follows head turns.
- `topple(lf, at, height, push)`: a rigid pendulum fall about the feet.
- `knockback(t, v0, lift, drag)`: a hit body's arc.
- `burst(...)` gives debris chunks with gravity, bounces and spin (a door bursting, glass); `bounceBody` is a single object.
- `smoke(t, {...})` gives puffs; `frostFront` and `shockwave` cover the rest.
- `springTo(lf, target, hz, zeta)`: any value that should settle (a turning body, a swinging sign).

## Acting principles

- **Every shot has one readable action.** It starts within the first 6 frames and settles before the cut.
- **Anticipation:** a small counter-move before a big move (the head dips before it snaps up). Overshoot and settle come
  from the springs.
- **Fear:** shiver plus finger tremble. **Grief:** sob hitches in the shoulders (`spine` + `headPitch`, rectified sine at
  about 0.42 rad/frame). **Calm power:** stillness, slow head tilts, a fist closing one finger at a time.
- **A creature's long fingers** spread over its face (`open` grip, `coverArms`). The face is never shown: cut on the
  reveal.

## Walking (since the EP60 refinement)
- Every walk uses `plantedWalk()` from `src/Lps/walkkit.ts`: the distance the body travels drives two-bone leg IK,
  so the planted foot stays fixed on the floor while the body passes over it (no skating, no floating steps). Hips bob
  (lowest at heel strike), the pelvis and shoulders counter-rotate, arms swing opposite, the head stays level.
- In the episode, `walk(base, move, lf, c, stride, heavy)` returns `{ move, pose, plant: true }`; after `bioPose` the
  legs and `hipDrop` are overwritten with the IK result. Never let a spring chase a walking leg.
- Step length 0.5-0.6 m at 0.9-1.2 m/s; `heavy` 0.5-0.6 for grief (shorter lift, more knee, head down).
- Centre a walk on its anchor (move from -d/2 to +d/2): the camera aims at the anchor.
- Every standing character gets a soft contact shadow under the feet (a radial blob on the floor that follows the walk).

## Contact (no interpenetration)
- Hands that touch something (a hand on a hand, a hand on a knee, a ring in a palm) are placed with FK first:
  `partWorld(pose, look, anchor, yaw, "hand_r")`, then the partner's anchor and pose are solved so the hands land within
  2-4 cm (EP60 D32/D33: Mary Jane's hand on Peter's hand on his knee). A held prop sits ON the palm (`ringpalm`), not in it.
- Impacts get a reaction: a short camera shake (`shakeAt`) on the hit frame, a flinch or head snap, and a sound on the
  same frame. Nothing passes through anything without a hit.
