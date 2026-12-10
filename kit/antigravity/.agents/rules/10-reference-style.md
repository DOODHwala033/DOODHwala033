---
trigger: model_decision
description: "Apply when planning shots, dressing sets, lighting, or reviewing stills against the style reference (Polystick / Low Poly Stick): frame-0 face-off, busy sets, floor clutter, background people, lifted shadows, sepia memories, full-body action."
---

# Reference style lock: Polystick (Low Poly Stick)

The target look is the Polystick channel. The worked study is "Could Patrick Jane Catch Jeff the Killer?" (in
`docs/research/24-reference-polystick-study.md`). Compare every board against it **side by side, with numbers**:

```bash
python3 scripts/lps_refcompare.py out/refcompare.png reference/thumb.jpg:out/lpsNN_board/f0040.jpg:"face-off" \
    reference/sb0_0.jpg@3:out/lpsNN_board/f1700.jpg:"office"
```

## Rules taken from the reference

1. **Frame 0 is a split-screen face-off:** hero's face on top, threat's face below, a thin dark seam, the title on the
   seam. Build it with the `SPLIT` table in the episode (see `src/LpsEp58/Episode.tsx`): two `SceneView` panes, each with
   its own set, camera and cast.
2. **Full bodies acting:** about 60% of shots show the whole body doing something (walking, turning, toasting, laughing,
   typing). Heads alone only for reactions.
3. **Busy sets:** 8+ story props, signage, practical lights, and **clutter on every floor** (petals, leaves, papers,
   confetti, scuffs).
4. **Background people** in about 40% of shots: guests, officers, pedestrians, crowds. Give each one a look variant (skin,
   hair, colours) and idle life, so no two match.
5. **Strong colour, readable shadows:** saturated set colours, but the shadow floor stays lifted. Targets: frame L* 35–40,
   **p5 ≥ 10**, p95 65–80, saturation about 0.31. Measure with `scripts/lps_qa.py` or `lps_refcompare.py`. A p5 below 8
   means add fill (`SET_LIGHT.fill`, hemisphere light) or lighten a wall.
6. **Memories and imagination are sepia:** wrap those shots in `filter: sepia(0.85) saturate(1.15) brightness(1.05)`
   (the `SEPIA` set in the episode). Repeat a camera angle across memories when the repetition is the clue.
7. **Pace:** about 1.2–1.4 s per shot in montage stretches. Hold longer only for the hinge and reveals.
8. **No AI slop:** every prop belongs to the story. No random clutter that contradicts the place, no floating objects,
   no faces melting into props, no text gibberish. Signage is short and readable or absent.

## Review checklist (each board, before the PDF)

- [ ] Frame 0 is the face-off.
- [ ] The board's frame metrics are within the targets above, and outliers are planned.
- [ ] At least half the shots are full body, and every shot has a visible action.
- [ ] Every set shows floor clutter and 8+ story props.
- [ ] Background people appear where a real place would have them.
- [ ] The side-by-side comparison has been made and looked at.
