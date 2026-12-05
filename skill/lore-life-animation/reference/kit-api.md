# Kit API (for custom shots)

Use this only when the shot library can't show a beat. A custom shot is a React component
rendered inside the episode through a small extension point. It uses the same kit pieces as the
library, so it matches the style. Paths are relative to `template/src/LoreStyle/`.

## Adding a custom shot kind
1. In `episode/types.ts`, add a variant to the `Shot` union, e.g. `| { kind: "campfire"; who: string }`.
2. In `episode/shots.tsx`, add a `case "campfire":` to `renderShot` that returns
   `{ node, subject }`, where `subject` is the screen position of the main head (labels aim at it).
3. Inside the node, wrap the moving picture in a camera:
   `const c = cam("push"); <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>…</Cine>`.
4. Convert seconds to frames with `toF(ctx, t)`. It includes the transition pre-roll, so `t = 0` is
   the moment the shot is fully on screen.
5. Run `npx tsc --noEmit`, then check the contact sheet.

## Camera and depth
- `kit/Cine.tsx`: `<Cine keys handheld perspective depthUnit overscan motionBlur>`. This is a multi-plane 3D camera.
  - `keys`: `[{ f, x, y, z, orbit, tilt, roll, ease }]` (frames). A missing value holds the previous key's value.
  - `handheld`: 0–1. `motionBlur`: 0–1 (only fast moves blur).
- `kit/Camera.tsx`: `<Layer depth blur>`. Every element inside a camera must sit in a Layer:
  - depth 1 = the character plane, 3 = far sky, 0.5 = foreground
  - `blur` = depth-of-field px
  - Elements outside any Layer don't move with the camera. Use that for screen-space overlays.
- `LensStreak` (anamorphic flare line).

## Characters
- `characters/Chibi.tsx`: `<Chibi x y age="baby|kid" height skin hair hairStyle shirt stripe pants shoes
  expression motion gesture gestureAt facing speed talking look rim lightFrom freckles rotate seed wind
  shadowLength shadowAngle>`.
  - (x, y) is the ground point under the feet.
  - Walking on a scrolling set: the ground speed must be `4.62 × height/400` px/frame × `speed`, or the feet skate.
- `characters/Adult.tsx`: `<Adult x y scale skin hair hairStyle outfit jacket shirt eyes beard glasses rim
  rimStrength lightFrom spill reflection expr look gestures lean talk seed>`.
  - (x, y) is the chin.
  - Timelines use frames: `expr=[{at, e}]`, `look=[{at, x, y, mode}]` (x, y in −1…1, y+ = down; mode
    hold | read | scan), `gestures=[{at, g}]`, `lean=[{at, v}]`, `talk=[[a, b]]`.
  - Waist-up only: the torso ends 640·scale px below the chin.
  - `frameMedium(h, x)` returns `{x, y, scale}`.
- `characters/AdultBust.tsx`: `<AdultBust x y scale skin hair jacket shirt eyes rim lightFrom talking beard hat
  nameTape patch expression seed>`. `frameBust(h, x, headFrac, topFrac)`.

## Sets (each one is several Layers: drop it straight inside `<Cine>`)
- `scenes/Sets.tsx`:
  - `DayHill({crestY})`: grass, trees, clouds, birds, flag, school
  - `DuskDesert({blur, sunX})`
  - `NightBedroom()` + `CribFront({y})`
  - `ParkPath({speed, groundY})` + `ParkFrontGrass` (a scrolling tracking set)
  - `Sky`, `Flag`, `hillPath`
- `scenes/Office.tsx`:
  - `CityNight({windowAt})`
  - `OfficeBack({walkers, blurBack})`
  - `OfficeDesk({y, laptopX, glow, photo})`
  - `ForegroundLeaves({side})`
  - `StageBack({screen, screenBlur, wallX, wallY, wallW})`
  - `StageBeams`, `Haze`, `StageBokeh`

## Nature, physics, texture
- `kit/Wind.ts`: `windAt(frame, x)`, `gust`, `snoise`. Every moving prop samples this one wind field.
- `kit/Nature.tsx`: `SwayTree`, `DriftClouds`, `Birds`, `BlowingLeaves`, `WindStreaks`, `SandDrift`, `Tumbleweed`, `Curtain`,
  `Mobile` (pendulum), `DustPuff`.
- `kit/Grass.tsx`: `GrassField` (hundreds of blades; lower `count` for speed), `GrassTuft`, `Flowers`, `GRASS.day|dusk|dry|night`.
- `kit/Physics.tsx`: `follow`, `overlap`, `squash`, `ballistic` (tumbles), `idle`, `MotionLines`.
- `kit/Texture.tsx`: `Speckle`, `Mottle`, `PaperGrain`, `CastShadow`, `AOBand`.

## Atmosphere and overlays
- `kit/Atmosphere.tsx`: `Particles`, `Bokeh`, `LightPool`, `GodRays` (hero moments only), `Vignette`, `Grain`, `Bloom`,
  `LightShafts`, `ForegroundBlur`.
- `kit/Overlays.tsx`: `LabelArrow`, `AgeTag`, `LocationStamp`, `ChapterCard`, `SpeechBubble`, `ImpactStar`, `AngerMark`,
  `Polaroid`, `MapRoute`, `Watermark`, `NoteCard`, `RedString`.

## Devices, crowds, photos
- `kit/Devices.tsx`:
  - `Laptop` / `Phone` / `LedWall` (CSS 3D, glow, glare)
  - UIs: `CodeEditor`, `Dashboard`, `Cursor`, `PhoneNotification`
  - `UI_COL` palette
- `kit/Crowd.tsx`: `CrowdLane` (walkers), `DeskWorker`, `Audience`.
- `kit/LivingPhoto.tsx`: `LivingPhoto` (a framed print containing a live scene), `MemoryGrade`.

## Theme
`theme.ts`: `INK`, `LINE` widths, `MOODS` (6 palettes with rim/particle/vignette), `SKIN`, `UI` colours, `FONTS`, `PACING`.

## Rules for custom art
- Draw in SVG with `stroke={INK}` and the `LINE` widths. Use flat fills plus one shade, round line caps.
- Give anything alive an idle motion (sin/noise with a per-object seed). Never "boil" textures.
- Blur far layers, and add atmosphere (Particles + Vignette) on top.
- Keep custom shots deterministic: no `Math.random()`. Use `snoise(frame/…, seed)`.
- Reference implementations: `LoreStyleDemo.tsx` (v3: kids, desert, map, board) and
  `LoreStyleDemoV4.tsx` (v4: the cinematic adult chapter).
