---
name: lps-build-scenes
description: Animate and polish every shot of an LPS episode - acting per shot, hand/finger/grip animation, holding physics, walks, head twitches, physics events (debris, cape, topple), set dressing detail, lighting, camera fixes, overlays and keyword captions. Use after the storyboard exists, or when the user asks to improve animation, hands, detail, textures or lighting.
---

# Build the scenes (phase 2 of the visuals)

Work clip by clip. After each clip, render its stills and look at them. Rules: `.agents/rules/03-hands-acting-physics.md`,
`04-sets-textures-lighting.md` and `05-camera-cutting.md`. Template: `src/LpsEp57/Episode.tsx`.

## 1. Acting per shot: `act(shot, char, lf, len, base)`

Return `{ pose?, expr?, move?, lift?, turn?, fall?, hide?, recline?, off?, spin?, wind? }` as a pure function of `lf`.
Patterns to copy from EP57:

| Need | Pattern |
|---|---|
| Walk or run toward the camera | `walk(base, ff => (ff / 30) * 1.25, lf, 1.0)` (sprint: speed 3.4, stride 1.7) |
| Head snaps up on a beat | `headPitch: base - 0.95 * ss((lf - 7) / 3)` |
| Sob hitches | rectified sine on `spine` + `headPitch` at 0.42 rad/frame |
| Rocking | `spine + 0.12 * sin(lf * 0.14)` |
| Fear shiver | `spine + 0.015 * sin(lf * 2.1)`, plus `tremble()` on both arms |
| Turn to look | `headYaw: base - 0.5 * ss((lf - 14) / 8)` |
| Fist rolls closed | `armR: grip(base.armR, "fist", ss((lf - 4) / 16))` |
| Fists open finger by finger | `grip(arm, "open", ss((lf - 18) / 14))`, left and right offset by 4 frames |
| Claw rake | per-finger curl with a 0.04 phase lag, and the hand dragging back on a cycle |
| Fingertips along a wall | a walk, plus a wrist bump and a phased finger wave |
| A held photo trembles | `tremble(base.armR, lf, 0.5, seed)` |
| A grip loosens and re-clenches | `fingers.map((x, i) => x - 0.3 * max(0, sin(lf * 0.5 - i * 0.3)))` |

**Every shot needs a visible action** that starts in the first 6 frames. For hand inserts, the hand is the action.

## 2. Hands

- `POSE_GRIPS` covers every pose; `SHOT_GRIPS` handles one-off overrides. A talking character gets `talkR: 0.3–0.6`.
- **Props:** `propsFor(shot, char, pose)` returns `{ L?, R? }`. `holdSway` applies automatically to held props, except
  body-mounted ones (the tray, the file).
- **Check:** render the hand inserts at full size.
  - The thumb opposes the grip.
  - No finger passes through the prop.
  - Gloved hands have no nails.
  - The grip changes roll; they don't snap.

## 3. Head acting

Fill `TWITCH` (+ for sharp jerks in tense beats, − for calm tilts). Blinks are automatic, except for cowls and blank faces.

## 4. Physics events

- Debris: `burst()` from the impact frame, kept on the floor afterwards (`at(shot, "G12")`). Capes: `capeChain`. Falls:
  `topple`. Hits: `knockback`. Smoke: `smoke`. Turning bodies: `springTo`.
- Camera shake goes in `shakeAt()`: an exponential decay on impacts and a small constant only during a scream or static.

## 5. Detail and lighting pass, per set

- Go down the dressing standard: floor, walls, trim, ceiling, 8+ props, wear, practical lights, atmosphere.
  Add what's missing.
- Render one wide and one close-up per set. Check the lighting with
  `python3 scripts/lps_qa.py NN <video>` (after a render) or by eye on the stills:
  - shadows lifted;
  - no blown faces;
  - a rim on every character.
- Special worlds (outline, senses, void) get their look override and their own lights.

## 6. Camera fixes

For each shot, check that the subject is in frame, the camera is not inside anything, and the move suits the shot length.
Fix the storyboard source (preferred) and regenerate the timing, or use `CAM_FIX` and `KEY_FIX`.

## 7. Overlays and captions

- Write `Overlays` per shot: the frame-0 title, tags, the ruler, slams, stamps, the hard cut and static. Each is a pure
  function of `lf`.
- Set `KEYWORDS` colours (hero, threat, themes, yellow numbers) and the `accent` colour.

## 8. Stills review (the gate)

```bash
npm run lint
python3 - <<'EOF'
import json,re;t=open('src/LpsEpNN/timing.ts').read();SH=json.loads(re.search(r'SHOT_FRAMES[^=]*= (\{.*?\});',t).group(1))
print(",".join(str(round(a+(b-a)*0.62)) for a,b in SH.values()))
EOF
node scripts/stills.mjs LpsEpNN "<frames from above>" out/lpsNN_board
```

Look at every still. A shot that fails any of these checks gets fixed and re-rendered:
- the subject reads;
- the set is dressed;
- the light is right;
- the hands read;
- the caption is not over a face;
- the camera is not inside anything.

Also check 2–3 extra frames in shots with fast action (early and late in the shot).
