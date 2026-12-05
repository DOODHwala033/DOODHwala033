# LPS-EP01 · character bible (Blender build specs)

These are our own low-poly designs, made to match the channel's *style rules*. None are copies of their models.
All sizes are Blender metres. Characters stand on Z = 0 and face −Y, which is Blender's "front" view.
`blender/lps/lps_kit.py` builds every character from the `SPECS` table in that file, so changing a number here means changing it there.

## 0. Shared style rules (every character)

| Rule | Value |
|---|---|
| Height | ~6.6 heads (head height = height ÷ 6.6; `HEADS` in the kit). Updated from the real frames, see `06-frame-study.md`. |
| Neck | **Very** long and thin: length ≈ 0.65 × head height, radius ≈ 0.14 × head width. It's the channel's signature. |
| Head | Egg shape, widest at the cranium. UV sphere with 16 segments × 10 rings, scaled (1.0, 0.92, 1.18) |
| Body shading | **Smooth shading on everything.** "Low poly" means simple silhouettes (tubes, eggs, rounded blocks), not visible facets. Cylinders 12 sides; boxes bevelled with 3 segments. |
| Outlines | **None.** No Freestyle, no inverted-hull outline. |
| Materials | Principled BSDF, roughness 0.55, specular 0.3, one flat colour per part. Decals are separate thin planes. |
| Eyes | **Tall ovals** (×1.18) with a thick black rim (torus, 0.18 × radius), about 25% of head width each, white sclera, small black pupil with a white glint, and an **upper eyelid strip with a `close` shape key** plus a thick black lid line. **Brows** are raised 3D sausages; the **nose** is a bump with a pink tip. |
| Mouth | A small flat plane with shape keys: `flat`, `smile`, `smirk`, `open`, `grin`, `yawn`, `frown`, `tch` |
| Hands | Palm + 4 fingers × 2 segments + thumb × 2 segments, each piece parented to its own bone |
| Rig | One FK armature per character, 42 bones (list in §6). Body parts are **bone-parented**, no weight painting. This gives the channel's rigid, segmented low-poly look and survives any pose. Bone rolls are aligned so rotation X+ always flexes a limb forward and the right side mirrors the left as (x, −y, −z). |

## 1. Shikamaru (hero)

**Silhouette test:** a tall spike-ponytail, square vest shoulders, slouched posture, hands in pockets.

| Part | Build | Size | Colour |
|---|---|---|---|
| Height | n/a | 1.80 m (head 0.257 m) | n/a |
| Skin | head, neck, hands | n/a | #F2D3B3 |
| Hair cap | Head sphere duplicate, top 60% kept, scaled 1.04 | n/a | #1C1C22 |
| Ponytail | 5 cones, 6 sides, fanned upward and back from a point 0.06 m behind the crown, length 0.09–0.13 | n/a | #1C1C22 |
| Ears | Flattened spheres, 8 segments | n/a | Skin |
| Earrings | Small torus studs, 0.012 m | n/a | #C9CED6 |
| Eyes | Ring outer radius 0.032. **Default lid = 55% closed** (his trademark). Brows: 3D sausages, set low. | n/a | Ring #111, sclera #FFF |
| Flak vest | Torso box, 2 subdivisions, bevelled 0.01. Front collar ring (torus, scaled tall). 4 pocket boxes on the chest. | Chest width 0.40 | Vest #5F7A3A, pockets #4E6630 |
| Undershirt / sleeves | Arm cylinders, 8 sides | n/a | #2A3142 |
| Mesh wrist cuffs | Thin cylinders at the wrists | n/a | #3A4258 |
| Leaf plate on upper left arm | Rounded box 0.07 × 0.04, embossed leaf decal | n/a | Cloth #2A3142, plate #B8BEC7 |
| Trousers | Leg cylinders, 8 sides | n/a | #2A3142 |
| Shin wraps | Cylinders with 3 horizontal seam rings | n/a | #E8E6DF |
| Sandals | Wedge boxes with an open toe; toes = 1 flattened capsule | n/a | #2C4A7A |

**Expressions:**
- **default_bored:** lids 55%, mouth `flat`, brows low.
- **eyes_open_rare:** lids 0%, pupils small. Used once, at "Shadow Possession".
- **tch:** mouth `tch` (one-sided), one brow down.
- **smirk.**
- **yawn:** mouth `yawn`, lids 90%, tear dots.
- **sleepy_one_eye:** left lid 100%, right lid 40%.

**Signature poses** (pose library names):
- `lie_clouds`: on his back, hands behind head, one knee up.
- `hands_in_pockets_slouch`
- `seal_rat`: fingers interlocked in front of the chest. This is his shadow jutsu sign.
- `crouch_think`: crouched, fingertips touching in a circle.
- `sit_bed_edge`: elbows on knees.
- `guest_chair_slouch`: legs crossed, one arm over the backrest.

**Motion personality:**
- Everything is slow and economical; he never moves more than a shot needs.
- Weight always sinks into the hips.
- Head turns lead with the eyes by 3 frames.
- Hand signs snap in 4 frames, then ease out over 10 frames.

## 2. Red John (villain)

**Silhouette test:** a long coat to the knees, flat cap, and a narrow tall frame that leans forward slightly.

**How the channel draws him:** a **pure-black faceless silhouette** (`silhouette=True` in `SPECS`, every material #0B0B0D). We keep that. His face pieces stay hidden (`hidden_face`) until S39, where two white shocked eyes pop open on the black. The colours in the table below are only used if you switch the silhouette off.

| Part | Build | Size | Colour |
|---|---|---|---|
| Height | n/a | 1.86 m | n/a |
| Coat | Torso box flaring into a skirt cone (8 sides), split at the back. Lapels as two thin wedges. | Hem at the knee | #2E2B2A, lining #5A1E1E |
| Flat cap | Squashed cylinder + brim wedge | n/a | #3B3633 |
| Gloves | The hand set, recoloured | n/a | #1A1A1A |
| Face | Ordinary, middle-aged, **calm closed-lip smile** (mouth `smile` at 30%), eyes half-lidded 35%, soft wrinkles as 2 thin decal lines | n/a | Skin #E7C9AE |
| Signature prop | Folded handkerchief in the breast pocket | n/a | #B3171F |
| Smiley-face decal | Separate plane: a red painted face with drips, alpha texture or 3 curve strokes | n/a | #B3171F |

**Expressions:** `calm_smile`, `admiring` (head tilted 12°, lids 50%), `frozen_shock` (pupils small, sweat drop, mouth `o`), `seat_stare` (neutral, eyes down).

**Motion personality:**
- Smooth and gliding, with small steps.
- His hands move only at the wrist.
- He tilts his head toward things he likes.

## 3. The follower (intruder)

| Part | Build | Colour |
|---|---|---|
| Height | 1.76 m | n/a |
| Hoodie | Torso box + hood (half-sphere shell behind the head) + kangaroo pocket plane | #23252B |
| Mask | Plane curved around the face, white with a painted red smiley | #F4F1EA, paint #B3171F |
| Face under the mask | Plain nervous face: lids 10%, pupils tiny, sweat drops, mouth `frown` | Skin #EBC7A3 |
| Knife | Blade wedge + handle cylinder | Blade #C9CED6, handle #2B2B2B |
| Jeans, sneakers | Cylinders, wedge shoes | #3D4E6E, #EDEDED |

**Motion:**
- Sneaking: crouched, knees bent 35°, steps 0.3 m long, 18 frames per step.
- Once possessed, he moves as a **mirror of Shikamaru, delayed 0 frames**, with a jerky in-between: stepped keys every 2 frames.

## 4. Supporting cast (instances of the base body)

| Character | Changes |
|---|---|
| CBI agent A (mole) | White shirt #EDEFF2, navy tie, holster; phone with a tiny smiley wallpaper |
| CBI agent B | Grey suit #6A6F78 |
| TV anchor | Burgundy blazer #6E1F2E, desk mic |
| Student (S11 gag) | Hoodie #8FB3D9, textbook prop, phone hidden in the book; uses Shikamaru's `default_bored` face |
| Police officers ×3 | Navy uniform #1E2A44, cap |

## 5. Sets (blockout list; dressing makes the shot rich)

| Set | Key props | Key light | Rim / accent | Grade |
|---|---|---|---|---|
| Rooftop | Concrete roof 12×12 m, parapet, water tank, AC units, laundry line, scattered case files, a pigeon | Sun 4.0, warm #FFE7C2 | Sky blue rim #8EC5FF | Bright and airy, saturated sky |
| CBI bullpen | 3×3 desks with monitors, a corkboard with red string, a wall calendar, a smiley painted on the evidence wall, blinds | Overhead area lights, cool #DDE7F2 | Window rim #FFC98A | Neutral cool |
| TV studio | Two guest chairs, desk, LED wall with a "LIVE" bug, 3 studio lights on stands | Soft key 800 W | Magenta rim #FF4FA3 | Glossy, high contrast |
| Red John's dark room | Armchair, side table, CRT TV, teacup | TV glow only, #9FC4FF | Thin red rim #B3171F | Very dark, crushed blacks |
| Motel exterior | Two-storey motel block, neon "MOTEL" sign, parking lot, 2 cars, puddles | Night moon #7A8CC7 | Neon pink #FF3D7F flicker | Wet, cold; at dawn: orange #FF9A4D |
| Motel room | Bed, nightstand, lamp, curtains, carpet; **one bare bulb above the door** (point light 60 W, radius 0.02, warm #FFC07A) | The bulb | None at night; at dawn the sun through the door | Pitch dark except the bulb's cone |

**Shadow rule (important for the story):**
- Shadows must be **long and crisp**. Use a point light with a small radius for the bulb, and a sun with angle 0.5° for the sunrise.
- Turn on **Soft Shadows OFF** for these two lights. In EEVEE, raise **Shadows → Resolution limit**.

## 6. Rig: bone list (every character)

```
root
└ hips
  ├ spine ─ chest ─ neck ─ head ─ (lid.L, lid.R, jaw)
  │           ├ shoulder.L ─ upper_arm.L ─ forearm.L ─ hand.L ─ (thumb1/2, index1/2, middle1/2, ring1/2, pinky1/2).L
  │           └ shoulder.R ─ … (mirror)
  ├ thigh.L ─ shin.L ─ foot.L ─ toe.L
  └ thigh.R ─ shin.R ─ foot.R ─ toe.R
```

- **Controls:** FK only, which is what the pose library keys. If a hand must stay planted (on a knee or a table), add an IK constraint in Blender: on `forearm.L/R` with chain 2, targeting a new empty.
- **Face controls** (objects under the `head` bone, not bones):
  - **Eyelids:** the `lid.L/R` meshes have a shape key `close`: 0 = open, 1 = shut. The lower edge sweeps down along a curve, like a real lid.
  - **Mouth:** the `mouth` mesh has shape keys smile, frown, smirk, tch, open, grin, yawn, o.
  - **Pupils and glints:** move them with `delta_location` (±0.006 m = a full side look; `lps_kit.pupil_look`) and scale them for shock.
  - **Brows:** `delta_location` Z raises them.

## 7. Expression presets (keyed together)

| Preset | lid.L | lid.R | Mouth shape keys | Pupil scale | Extras |
|---|---|---|---|---|---|
| default_bored | 55% | 55% | flat 1.0 | 1.0 | Brows low |
| eyes_open_rare | 0 | 0 | flat 1.0 | 0.8 | Brows level |
| tch | 60% | 45% | tch 1.0 | 1.0 | Left brow down |
| smirk | 45% | 45% | smirk 0.8 | 1.0 | n/a |
| yawn | 90% | 90% | yawn 1.0 | 1.0 | Tear dots |
| frozen_shock | 0 | 0 | open 0.4 | 0.55 | Sweat drop |
| calm_smile | 35% | 35% | smile 0.3 | 1.0 | n/a |
| nervous | 10% | 10% | frown 0.7 | 0.6 | Sweat drops ×2 |
| (blink) | 100% for 2 frames, eased 2 in / 3 out (`lps_kit.blink`) | n/a | n/a | n/a | n/a |
