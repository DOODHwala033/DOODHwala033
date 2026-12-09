---
trigger: glob
globs: "src/**/*.tsx, src/**/*.ts"
description: "Remotion + React Three Fiber rules for every LPS composition: determinism, structure, performance."
---

# Remotion + Three.js rules (apply to every file in `src/`)

## Determinism: renders must match the preview, frame for frame

- Drive everything from `useCurrentFrame()`, using `interpolate()`, `spring()` or the kit's `ease()`, `ss()` and `clamp01()`.
- **Forbidden:**
  - `useFrame()` from `@react-three/fiber`;
  - `THREE.Clock` and `performance.now()`;
  - `Date`;
  - `Math.random()`;
  - CSS animations and transitions;
  - self-animating shaders or GLTF animations.

  These run on wall-clock time and flicker when rendered in parallel.
- **For randomness**, use the seeded hash:

  ```ts
  const hash = (x: number) => { const v = Math.sin(x * 12.9898) * 43758.5453; return v - Math.floor(v); };
  ```

  Seed it with the shot, the character index or the frame block.
- **Physics** (`bioPose`, `capeChain`, `holdSway`, `springTo`, `burst`, `knockback`) integrates from the shot's local
  frame 0 every frame. It is a pure function of `lf`, so do not cache state between frames.
- Every value a set or character reads comes from props such as `f`, `lf`, `len` and `shot`. Never read module state from
  another component's render.

## Structure

- Wrap all 3D in `<ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>`, with `<LpsLights>` and the set.
- Any `<Sequence>` inside `<ThreeCanvas>` must have `layout="none"`.
- Put 2D overlays (titles, stamps, captions, vignette) **outside** the canvas, in `<AbsoluteFill>` layers on top.
- **Audio:** `<Audio src={staticFile(audioFile)} />` from `@remotion/media`. Only the final mix plays; the episode never
  layers SFX itself.
- **Assets:** keep them in `public/lpsNN/` and load them with `staticFile()`. Everything visual is procedural: no image
  textures, no GLTF.
- Each episode exports `LpsEpNN`, `LPSNN_DURATION = END`, `LPSNN_FPS = FPS` and `lpsNNSchema` (zod:
  `audioFile`, `captionStyle`), and is registered in `src/Root.tsx` (the scaffolder does this).
- **Generated files:** `storyboard.ts` and `timing.ts` come from `scripts/lps_timing.mjs`. Never edit them by hand.
  Override per shot in `Episode.tsx` instead, through `CAM_FIX`, `KEY_FIX`, `YAW_FIX`, `SET_OVERRIDE`, `EXTRA_CAST` and
  `SHOT_GRIPS`.

## Textures and materials

- Make textures with `useSurface(kind, [repX, repY], tint)` (colour + bump) and `useCanvas(w, h, draw, key)` (signs,
  screens, photos, paper). Both are memoised and create a canvas once.
- **Never swap a texture map on a mesh mid-render.** Remotion renders frames in parallel tabs, and a swapped map shows
  blank frames. Mount both meshes and toggle `visible`, or draw both states into one canvas up front.
- `Screen` (from `src/LpsEp02/sets.tsx`) redraws its canvas every frame. It is the only correct way to make animated
  screen content.
- Use `meshStandardMaterial` with roughness and metalness set per material (steel 0.35/0.8, paint 0.7/0, cloth 0.9/0,
  glass 0.05/0 with `transparent`). Glows use `meshBasicMaterial` with `AdditiveBlending` and `depthWrite={false}`.

## Performance (renders run with `--concurrency=4` on CPU)

- Keep geometry segment counts modest: 16–24 for cylinders, 16×12 for spheres. Repeat detail with `Array.from({length})`.
- Shadow maps are 2048 on the key light only. Point lights don't cast shadows unless the shot needs it.
- `useMemo` for geometry built from math (`EdgesGeometry`, `Shape`). Its dependencies must be complete, or eslint fails.

## Checks

- `npm run lint` (eslint + tsc) must pass. Watch for `noUnusedLocals` (remove unused helpers) and
  `react-hooks/exhaustive-deps`.
- After any change, render 3–6 stills of the affected shots with `node scripts/stills.mjs LpsEpNN "f1,f2" out/check`, and
  look at them before a full render.
