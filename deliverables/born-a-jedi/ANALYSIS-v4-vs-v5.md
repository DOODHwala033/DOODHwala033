# Born a Jedi: frame-by-frame QC and the "AI slop" cleanup, v4 → v5

**What was asked:**
1. Check every frame for floating heads, broken hand movement and anything that looks like AI slop.
2. Fix what turns up.
3. Compare against both reference videos with a match percentage.
4. Make the cut feel human-edited.
5. Improve the skill zip.

## 1. How it was checked
1. **Every frame, by eye.** All 240 frames of v4 were extracted and laid out as 12 labelled sheets of 20 frames, and every frame was read. The suspect frames were then re-rendered at half resolution.
2. **A script for what eyes miss.** `frame_qc.py` (new in the skill) checks every frame for:
   - black edge strips during a push (`EDGE_GAP`)
   - empty held frames (`BLANK`)
   - grey washout flashes (`WASHOUT`)
   - one-frame pops (`POP`)

   Run on all five cuts, it found the same defects in v1, v2, v3 and v4: they had been carried along since the first version.
3. **v5, the same way.** Every frame was read again after the fixes. That re-read caught one new bug introduced by my own whip fix (section 2, item 7), which was then fixed and re-rendered.

## 2. Defect log (see `qc-fixes-v4-v5.png`)
| # | Frames (v4) | What a viewer sees | Why it happened | v5 fix |
|---|---|---|---|---|
| 1 | 70–73 | **Black strip** at the right edge, then the left, during the whip | Each shot slid ±900 px on its own, with nothing behind it | **One continuous push.** The outgoing shot drags the incoming one in behind it (frozen on its first frame), and the reverse on the other side. Each side travels half a frame, so the two halves meet exactly |
| 2 | 76–83 | A **translucent cyan sheet** across the teen's face, torso and an extra during the twirl | The smear was a full pie wedge from hilt to tip at 32 % opacity | Smear only at the **tip**: a tapered band from 62 % of the blade to the tip, plus 2 dry-brush streaks, span capped at 48° |
| 3 | 18–36 | The baby reaches, but the sphere stops **~330 px short of the hand**, then falls back to the floor. The reach and the toy never connect | The sphere path only rose 190 px and drifted 70 px | The sphere is **pulled to a palm-width from the open hand**, hovers, then **drops onto the linen beside the baby** and bounces. Its floor shadow fades as it lifts, and a new contact shadow appears where it lands |
| 4 | 16–34 | The baby's "o" mouth reads as a **red dot by the cheek** | Too big and too red for a head rotated −62° | Smaller, dark brown |
| 5 | 165–170 | **6 frames of flat empty blue** with a stray glowing arc during the robe wipe | The slab eased slowly through the frame | **Cloth wipe.** It accelerates in and decelerates out, so it covers the frame for about 2 frames around the cut. It has folds, a hem and a cyan rim, so it reads as cloth |
| 6 | 183–190 | The whole frame goes **grey and foggy** on the ignition | A full-frame screen layer at 40 % held for 8 frames | **Local flash on the blade**: a radial burst with a 1-frame peak and 4–5 frames of decay. The face and robe get the light, not the sky |
| 7 | (v5 draft) 72–76 | During the new whip, the left side showed the **wrong part of the birth shot** | The birth close-up is zoomed 3.1×, and its SVG layers draw far outside the frame, so they spilled over the trial shot | Each sliding panel is clipped (`overflow: hidden`). Found only by reading the frames; the script can't see it |
| 8 | 82–90 | Place badge **blinks twice to 25 %**, which reads as dropped frames | Two hard flicker frames | One soft dip to 60 % |

**Checked and found fine** (no change):
- Neck-to-collar joins on the teen and the knight on every frame, including head tilts and turns.
- The baby's raised arm connects through its sleeve.
- The blade always leaves from the fist.
- Labels and tags never cover a face or hand.
- No corners show at the maximum dutch roll; the horizon is level on the final hold.
- The split panel keeps the knight fully inside.
- The extras keep moving.
- The 2-frame impact flash at f125 stays: it's a normal hit frame, not a wash.

## 3. Match percentage against the two references
**How it's measured.** Seven measurable style proxies, computed on the references' full-HD stills and on every 12th frame of each cut. Each score is the min/max ratio, so 100 % means identical. These numbers can't see acting, timing or story; they show where the look still differs. Chart: `match-percent-v1-v5.png`.

| Proxy | Ref 1: v1 | v2 | v3 | v4 | **v5** | Ref 2: v1 | v2 | v3 | v4 | **v5** |
|---|---|---|---|---|---|---|---|---|---|---|
| Edge density | 39 | 41 | 45 | 51 | **62** | 29 | 31 | 33 | 38 | **45** |
| Ink-line density | 26 | 31 | 36 | 40 | **45** | 21 | 25 | 29 | 32 | **37** |
| Saturation | 52 | 50 | 52 | 53 | **68** | 67 | 65 | 66 | 68 | **87** |
| Contrast | 85 | 94 | 97 | 98 | **99** | 76 | 84 | 86 | 87 | **88** |
| Colourfulness | 38 | 37 | 39 | 39 | **54** | 44 | 43 | 45 | 46 | **63** |
| Flat-fill share | 92 | 89 | 89 | 90 | **90** | 86 | 84 | 84 | 84 | **84** |
| Palette (ΔE) | 72 | 72 | 72 | 72 | **76** | 67 | 69 | 69 | 69 | **69** |
| **Overall** | 58 | 59 | 61 | 63 | **70** | 56 | 57 | 59 | 60 | **68** |

**What moved the numbers in v5.** Measuring showed v4 at half the references' saturation and colourfulness, and half their edge density. Two changes followed:
- **One grade node over the whole cut** (`saturate 1.28, contrast 1.03`), the way a colourist does a final pass.
- **Far-layer blur cut** from 5–8 px to 1.5–4 px. The newer reference backgrounds are crisp and outlined.

The storm keeps its mood, and the day scene reads sunnier.

**Judged areas** (my assessment from the frame read, not measured):

| Area | v4 | v5 | Why |
|---|---|---|---|
| Body and prop contact (hands, held and Force-pulled objects) | 70 | 90 | The sphere now reaches the hand and lands somewhere logical |
| Transitions read as edited, not generated | 55 | 90 | No edge gaps, no empty holds, no washout |
| FX restraint (smears, flashes, flickers) | 60 | 88 | Smears at the tip, local flash, one soft flicker |
| Character construction (no floating parts) | 92 | 94 | It was already clean; the baby mouth is fixed |

## 4. Still different from the references
- **Ink lines in the backgrounds** (45 % / 37 %): the reference sets are fully outlined 3D-style builds; our far layers are flat shapes. This is the biggest remaining measurable gap.
- **Colourfulness** (54 % / 63 %): the references use more hue contrast (neon rims, warm/cool pairs) in each frame.
- Real 3D camera moves on 3D sets vs our 2.5D layers.
- The music is still the synthesised placeholder.

## 5. QC numbers (v5)
- 240 frames @ 24 fps, rendered at concurrency 1.
- −13.9 LUFS integrated.
- `check_tiles.py`: 0 corrupted frames.
- `frame_qc.py`: **no flags** (v1–v4 each had 3–4).
- All 240 frames read by eye after the final render.

## Files
- `BornAJedi_10s_v5.mp4`
- `BornAJedi_v5_contact-sheet.png`
- `qc-fixes-v4-v5.png`: each defect, same frame, v4 vs v5
- `match-percent-v1-v5.png`
- `../skill/lore-life-animation-v8.zip`, which adds:
  - `reference/qc-anti-slop.md`
  - `scripts/frame_qc.py`
  - `WhipPush` / `ClothWipe` / `LocalFlash` / `Grade` in the kit
  - the tip-only smear
  - the soft badge flicker
  - crisper background rules
  - SKILL.md step 7b and rule 12
  - system-prompt rule 18
