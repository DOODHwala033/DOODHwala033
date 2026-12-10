---
name: lps-storyboard-pdf
description: Plan an LPS episode and produce the premium storyboard PDF with real rendered frames - cast design (looks, wardrobe, expressions, poses, grips), set design (surfaces, furniture, lights, mood per scene), the 40-45 shot list with camera/acting/sound, timing from the VO, the model sheet, stills and the PDF. Use when the user asks for planning, a storyboard, a PDF, or "build this one planning".
---

# Storyboard + premium PDF (phase 1 of the visuals)

The PDF is the contract with the user. It shows real frames from the real composition, so the sets and cast must exist
(at least dressed and posed) before it is made. Read `docs/STYLE-BIBLE.md` and the rules in `.agents/rules/` first.
Examples: `examples/EP57_storyboard_premium.pdf` (and EP54, EP55), and `docs/lps/ep57-storyboard.md`.

## A. Design pass (write it down before coding)

Write `docs/lps/NN-epNN-build-plan.md` with the following sections. Copy the layout of `docs/lps/23-ep57-build-plan.md`.

1. **Worlds:** 3–6 sets, each with its own feeling. For each set, list:
   - the floor and wall surfaces;
   - the ceiling;
   - 8+ props and furniture;
   - wear marks;
   - practical lights;
   - atmosphere;
   - the light mood (`k`, rim colour).
2. **Cast:** for each character, list:
   - height and build;
   - the `wear` type and every garment detail (collar, cuffs, emblem, belt, boots);
   - accessories and props;
   - the signature colour;
   - the expressions they need;
   - poses and the grip each pose uses.
3. **Hands list:** every shot where hands act (grip changes, trembling, holding, reaching, touching a surface).
4. **Sound list:** one-shot effects per beat, the silent pauses, and the big moment placed after its word.

## B. Build the assets the frames need

1. **Looks** (`src/Lps/design.ts`): add `CharId`s and `LOOKS`, plus new Look fields if needed, implemented in
   `Character.tsx`, `Wardrobe.tsx` or `face.ts`. Add expressions to `EXPRESSIONS`.
2. **Poses** (`src/LpsEp02/motion.ts`): `Object.assign(EXTRA_POSES, { hero_stand: {...}, ... })`. Then fill
   `POSE_GRIPS` in the episode for every pose.
3. **Sets** (`src/LpsEpNN/setsNN.tsx`): replace the cloned EP57 sets.
   - Each set is a component with the full dressing standard: `useSurface` floors and walls, a ceiling, props, practical
     lights, atmosphere.
   - Fill `ANCHORS` (cast spots and camera points), `SET_VIEWS` and `SET_LIGHT`.
   - Update `ORDER` to the new shot ids.
4. **Model sheet** (`src/Lps/SheetEpNN.tsx`): every cast member, the key poses with their grips, and a row of heads.
   ```bash
   npx remotion still LpsSheetEpNN out/lpsNN_sheet.png        # add --gl=swangle without a GPU
   ```
   Look at it: garments seated, props in hands, faces readable, silhouettes distinct.

## C. The shot list (`blender/lps/epNN_storyboard_src.py`)

- Rewrite `SHOTS`: 40–45 `S(...)` records in clips. Use the helpers at the top of the file (`C()` for the camera, `K()`
  for keys, `P_()` for cast, plus per-character shortcuts like `D_` and `X_`). Each record has:
  - `id`, `clip`, `line` (1-based script line) and `dur` (relative weight);
  - `set`, `size` and `caption` (the words under it);
  - `cam = C(target, az, el, dist, lens, push=/orbit=/crane=/pan=)`;
  - `cast`, with keys `(frame, pose, expression)`;
  - `action` (the picture), `mech` (body + hand mechanics), `fx`, `sfx` and `handoff`.
- Fill `BG` with one dressing line per set or shot.
- Then generate the files:
  ```bash
  python3 blender/lps/epNN_storyboard_src.py               # -> blender/lps/epNN_storyboard.json + docs/lps/epNN-storyboard.md
  node scripts/lps_timing.mjs public/lpsNN blender/lps/epNN_storyboard.json src/LpsEpNN   # -> storyboard.ts + timing.ts
  ```
  The timing script prints the length and the mean, min and max shot. Aim for a mean of about 1.5 s and a minimum of at
  least 0.7 s.
- In `Episode.tsx`, set `LOOK`, `FEEL`, `propsFor`, `POSE_GRIPS`, `KEYWORDS` and a first `act()` (or leave it empty for
  the board). Then run `npm run lint`.

## D. Board meta + the PDF

1. Fill `blender/lps/epNN_board_meta.json`: the title, code, logline, format, clips (dark colours), beats per line, devices,
   design rows, `sfx_focus` per shot and `twitch` per shot. Field guide: `.agents/rules/08-script-story.md`.
2. Build the PDF. Stills are rendered from the composition at 62% of each shot:
   ```bash
   python3 scripts/lps_board.py NN
   ```
   This writes `out/lpsNN_board/`, `out/lps_epNN_storyboard_premium.html` and `out/lps_epNN_storyboard_premium.pdf`.
3. **Compare with the style reference, side by side.** The rules are in `.agents/rules/10-reference-style.md`:
   ```bash
   python3 scripts/lps_refcompare.py out/lpsNN_refcompare.png reference/ep58_polystick/thumb.jpg:out/lpsNN_board/fXXXX.jpg:"face-off" ...
   python3 scripts/lps_qa.py NN <video>          # or the board metrics; targets: L* 35-40, p5 >= 10, sat ~0.31
   ```
   If the board is brighter, darker or more saturated than the reference, adjust `SET_LIGHT` `k`/`fill`, the
   hemisphere lights, and very light or very saturated surfaces, then re-render the stills.
4. **Review every panel** before showing the user. Each panel needs:
   - the subject in frame and lit;
   - the set dressed;
   - the hands readable;
   - the caption not covering a face.

   Fix the problems, then re-run. Check the cover page fits on one page.
5. Show the user the PDF, the model sheet and a short note per set. In plan mode, wait for approval.

The PDF has a cover, then a design page, then one page per clip. Each clip page shows:
- frames with the shot id and time;
- the camera move in words;
- the cast and expressions;
- motion and twitch notes;
- the background;
- the SFX focus;
- the handoff.
