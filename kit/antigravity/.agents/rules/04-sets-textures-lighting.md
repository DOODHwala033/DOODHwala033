---
trigger: model_decision
description: "Apply when building or dressing a set/environment: floors, walls, ceilings, textures, furniture and props, practical lights, atmosphere, colour mood per scene, anchors."
---

# Sets, textures, lighting and atmosphere

Each episode has 3–6 sets in `src/LpsEpNN/setsNN.tsx`. Each set is a React component `({ f, shot, lf, len }) => <group>`,
registered in `SET_VIEWS` with a light setting in `SET_LIGHT`, and with named `ANCHORS` for cast and camera.
**Every scene change is a change of experience:** each set has its own palette, light and sound.

## The dressing standard (no bare boxes)

Every set has all of the following:

1. **A floor with a real surface**: `useSurface("concrete" | "lino" | "parquet" | "cobble" | "steelplate" | ..., [rx, rz],
   tint)`, with a matching repeat so tiles read at the right scale (about 1 tile = 0.5–1 m).
2. **Walls** with their own surface (cinder, drywall, panel, damask, brick, subway, stoneblock, steelplate, rock), plus a
   **base trim** (skirting, hazard stripes, a kerb).
3. **A ceiling or sky** (`ceiling` tiles, pipes, beams, a cave roof, a night gradient). The top of the frame is never empty
   grey.
4. **Eight or more story props.** The objects that tell you where you are and what happened there: furniture, signage,
   paperwork, screens, wear. Name them in the storyboard's `bg` line.
5. **Wear and story marks:** rust weeping from rivets, scuffs, stains, a drain with a rust bloom, debris, casings, dust.
   Wear is drawn into the surface canvas, or added as small decals and meshes.
6. **Practical lights** that explain the light: a caged lamp, fluorescent tubes, an anglepoise, monitors, beacons, a window
   with light behind it. Each is a `pointLight` or `spotLight` near an emissive mesh.
7. **Atmosphere:** `fog`, haze puffs (`smoke()`), dust motes, and a light stutter or flicker. All of it is deterministic
   from `f` (e.g. `hash(Math.floor(f / 3))` for a stuttering tube).

**Surfaces available** (`src/Lps/textures.ts`, colour + bump, procedural):
cinder, lino, terrazzo, wood, subway, ceiling, carpet, stucco, drywall, concrete, parquet, panel, damask, rock, grate,
marble, books, brick, cobble, stoneblock, steelplate, hazard.

To add a surface, add a case to the `Surface` union and a `DRAW[kind] = { size, draw(colour, bump, S, tint) }` painter.
Paint the colour map and the bump map together (the same seams on both). Keep it deterministic: hash the coordinates, no
`Math.random`.

## Building blocks

- Use the small primitives at the top of each sets file: `Bx` (box), `Cy` (cylinder), `Glow` (additive sphere), `Edges`
  (outline box, for wireframe worlds). Give each mesh `castShadow receiveShadow`, a roughness and a metalness.
- **Screens and paper:** `useCanvas()` for static paper (a file, a redacted photo, a sign). For animated screens, use
  `Screen` with a `draw(g, W, H)` that reads the frame.
- **Shot-dependent dressing:** `at(shot, "G12")` is true from shot G12 onward, so you can, for example, burst the door from
  G12. Use `ORDER` and `at()` for continuity: what breaks stays broken.
- **Anchors:** `"c.dd": { p: [x, y, z], yaw }`, prefixed by set (`s.`, `c.`, `a.`, `r.`). Characters stand on anchors;
  cameras aim at anchors or body parts. Add an anchor rather than nudging cast positions in shots. If a character must
  stand against a wall for a framing, make a dedicated anchor (`c.ddWall`) and a camera anchor (`c.ddWallC`).

## Lighting

- **`LpsLights k rim`** is the calibrated rig:
  - a hemisphere fill;
  - a warm key, high front-left, that casts shadow;
  - a cool fill at a quarter of the key;
  - two rims (cool back-right, warm back-left).

  `k` scales the whole rig: 0.35–0.45 for dark, moody sets, 1.0 for daylight. `rim` sets the mood colour (red for a breach,
  pale green-white for a containment cell, warm for a desk lamp).
- **`SET_LIGHT[set] = { k, rim, bg, fill }`:** `bg` is the page colour behind the canvas; `fill` adds a cool ambient.
- **Targets** (frame-wide, measured by `scripts/lps_qa.py`): mean L* about 41, p5 about 12 (shadows lifted, never
  crushed), p95 about 82 (no clipping), saturation about 0.31, slightly warm. Planned dark worlds (a radar world, a black
  void) may sit at L* 4–20, but the subject must still read: give it a rim and a key point light.
- **Overexposure trap:** a point light right next to a face or a screen in a close-up blows it out. Move practical lights
  away from close-up subjects, or lower their intensity per shot.
- **Colour mood per scene** (copy the idea, change the palette):

  | Scene | Palette |
  |---|---|
  | Containment | cold steel green-grey, white cage light |
  | Breach | red beacons, black, haze |
  | Archive | one warm lamp in darkness |
  | Senses world | blue outlines on black |
  | Manor | warm amber, wood |
  | Cave | cold blue, wet rock |
  | Plaza | overcast stone |

## Special worlds

- **Outline or "senses" world:** `<color attach="background">` black, `fog`, the set re-drawn as `Edges` boxes, the cast
  re-coloured with a look override (`RADARIZE`), and sound sources drawn as expanding `Ripple` rings at their positions.
  See the EP57 `Radar`.
- **Contour faces:** stacked rings that build bottom to top over the shot (`ContourFace k`).
- **Destruction:** `burst()` chunks with bounces from the impact frame. Keep the chunks in the set after the impact.
