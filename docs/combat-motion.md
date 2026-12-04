# Combat motion (for real exchanged blows, not posed stand-ins)

Feedback on EP42/EP43: too little body movement, characters read as nearly
static, no actual punches/power thrown between the two sides. Two fixes,
both reusable starting with the next episode.

## 1. Idle motion turned up (`src/InkMan/BaseCharacter.tsx`, `idlePose`)
The old amplitudes (hip shift 0.018 m, head yaw 0.08 rad, arm sway 0.04 rad)
were tuned for "breathing while listening," which reads as frozen in a wide
shot. v4 roughly doubles weight shift, head turn and shoulder roll, and adds
a shoulder-roll term (`shrug`). Any shot that needs true stillness (a held
breath, a freeze-frame) already builds its pose without `alive()`/`idlePose`,
so this doesn't fight those.

## 2. New `src/InkMan/combat.ts`: real strike choreography
Previously, "fight" scenes mostly placed two characters near an effect
(a beam, a slash) without their bodies actually throwing or receiving
anything. This module drives full-body strikes:

- **`punch(f, at, opts)`** — one strike, 4 beats: windup (hip rotates away,
  weight back, fist cocks to the ribs) → drive (hip rotates through, weight
  forward, torso leads) → impact (arm reaches out, a 3-frame hard hold) →
  retract. `mirror` picks the arm, `reach` scales a jab (~0.6) vs a haymaker
  (1), `windup` sets speed. Body rotation uses the mirror side; **arm reach
  kinematics don't mirror** — early versions multiplied the arm's forward
  rotation by the mirror sign and by a large lateral (`z`) term, which swung
  the fist out to the side instead of forward. Keep forward reach on `x`
  (more negative = further forward/up) and `z` small (0.1–0.25) — it only
  needs to clear the torso.
- **`stance(lead)`** — a guard stance (feet apart, fists up) to build from.
- **`takeHit(f, at, dir, heavy)`** — the receiver's head/torso snap away,
  stagger step, damped recoil settle.
- **`exchange(f, beats, stanceA, stanceB)`** — drives two fighters through a
  beat list (`{at, attacker, mirror, reach, dir, heavy}`); whoever isn't
  attacking on a beat is reacting to the previous hit. This is the one to
  call from a scene: build the beat list from the VO's word hits, same as
  every other shot in this repo is timed.
- **`clashStrain(t, t0, dur, side, give)`** — a sustained power clash (two
  characters braced against each other or against a beam): legs dig in,
  shake escalates, and `give` drives a final stagger when one side loses.

## Verified
`src/InkMan/CombatLab.tsx` (`CombatLab` composition) runs a 3-beat exchange
between two re-skinned Gojo bodies. Stills at the impact frames show both
fists actually meeting mid-frame with full-body commitment (planted stance,
hip/torso rotation, weight transfer) — not two models standing still beside
an effect. Camera: a slightly off-axis 3/4 angle (not a flat profile) reads
the punch and the stance width at once.

## Using it in the next build
Call `exchange()` for every trade of blows the storyboard scripts, and
`clashStrain()` for any sustained push-against-push beat (a domain clash, a
beam struggle). Keep the idle v4 amplitude as the floor for any character
standing "idle" on screen — if a shot needs more stillness than that, say so
explicitly in the pose rather than falling back to the old small numbers.

## EP44: one continuous arena (`src/Ep44/fight.ts`)
For a single locked stage, every beat is simulated in ONE arena driven by
the global frame: an event list (swaps, walks, slashes, punches, blocks)
built from the VO word hits, a `stateAt(f)` that replays it (so positions
persist across beats), and per-joint springs integrated over a 60-frame
sliding window (cheap, deterministic, settled). `simFrame(f)` remaps time
for the verdict freeze and the loop ending (the last frames run back into
frame 0's poses). SFX are exported from the same schedule
(`out/ep44_events.json`), so every snap/slash/block sounds on its frame.
