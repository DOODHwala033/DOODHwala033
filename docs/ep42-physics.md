# EP42 physics layer (reusable)

`src/Ep42/physics.ts` adds deterministic physics to the InkMan rig. Every
simulation integrates from the start of its shot to the current frame, so any
frame renders identically on any worker (no `useFrame`, no clocks).

- `springPose(f, poseAt, feel)` / `physPose` (rig.tsx): every joint is a damped
  spring chasing the animator's key poses. Hips/spine are slow and overshoot a
  little, the head lags the torso, arms follow, hands snap fastest, so weight,
  overlapping action and follow-through come for free. Tune per group with
  `feel` (`{ head: [freqHz, damping] }`).
- `rope(...)`: Verlet rope with gravity, drag, wind, bending stiffness and body
  collision (`bodyCollider`). Used for Makima's braid (`MakimaBraid`) and Gojo's
  blindfold tails (`GojoTails`); the anchor follows the simulated head via
  `headMatrix` (FK mirror of BaseCharacter).
- `kick`, `springStep`, `slamAngle`: impulse/step responses for slams, lids,
  pops and landings (accelerating close + damped rebound).
- `shakeAt(f, hits)`: camera shake from impacts. `ballistic`, `flutter`:
  debris, sparks, shards and falling paper.

Shots stay keyed in poses; physics adds the motion between and after them.
