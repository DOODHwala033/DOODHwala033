# Project rules

## 3D animation stack (always use this — one stack, no alternatives)

Every 3D animation in this repo is a Remotion composition built with:

| Job | Tool | Package |
| --- | --- | --- |
| 3D scenes | Three.js via React Three Fiber, inside `<ThreeCanvas>` | `three`, `@react-three/fiber`, `@remotion/three` |
| Captions | `Caption[]` JSON + `createTikTokStyleCaptions()` | `@remotion/captions` |
| Transcribing voiceovers into captions | Whisper.cpp (`npm run transcribe -- <file>`) | `@remotion/install-whisper-cpp` |
| Audio (music, voiceover, SFX) | `<Audio>` | `@remotion/media` |

Do not bring in other 3D engines (Babylon, Spline, raw WebGL), other caption
libraries, or a separate video editor. Start new 3D videos by copying
`src/Motion3D/` (scene, captions and audio already wired) and registering the
new composition in `src/Root.tsx`.

For 9:16 "Deep Dive" explainer Shorts (Zack D. Films-like: sunlit 3D people,
x-ray cutaways, camera journeys inside the body, 1-3 word captions), copy
`src/DeepDive/` instead and follow `docs/deep-dive-shorts.md`.

For narrated 9:16 story shorts with named 3D characters, cuts every ~1-2 s and
accumulating yellow captions (the "Could X escape Y?" style), copy
`src/AlcatrazIntro/` (procedural `Humanoid`, cell/island environments, frost
overlay, captions) and follow `docs/alcatraz-reference-analysis.md`.

## Rules for Three.js inside Remotion

- Wrap all 3D content in `<ThreeCanvas width={width} height={height}>` from `@remotion/three`, with lighting.
- Drive every animation from `useCurrentFrame()` (plus `interpolate()` / `spring()`).
- Never use `useFrame()` from `@react-three/fiber`, `THREE.Clock`, or self-animating shaders/models. They run on wall-clock time and flicker in renders.
- Any `<Sequence>` inside `<ThreeCanvas>` must have `layout="none"`.
- Put captions and other 2D overlays outside the `<ThreeCanvas>`, layered on top in an `<AbsoluteFill>`.

## Assets

- Put audio, captions JSON, models and textures in `public/` and load them with `staticFile()`.
- One captions JSON per voiceover, e.g. `public/motion3d/voiceover.mp3` → `public/motion3d/voiceover.json`.

## Voiceover

- **Main voice: ElevenLabs** (connector). Current InkMan voice: "Joe - Cool Presenter"
  (`ExKxkRpZWnl4ImIPkTZL`), model `eleven_v4`. Verify every take word-for-word
  with ElevenLabs Scribe and build captions from its word timings.
- **Free local voice + caption timings: Kokoro** (installed in `~/.venvs/tts`, Python 3.12):
  `~/.venvs/tts/bin/python scripts/kokoro_tts.py <script.txt> <out> --voice am_michael --speed 1.1`
  writes `<out>.wav` and a `Caption[]` JSON from Kokoro's own word timestamps.
- **More emotion (optional, separate run): Chatterbox** (CPU-capable, slow) or
  **Orpheus** (3B, needs a GPU; not practical in the cloud container).

## Checks and rendering

- `npm run lint` (eslint + tsc) must pass.
- Preview: `npm run dev`. Render: `npx remotion render <CompositionId> out/<name>.mp4`.
- On a machine without a GPU (CI, cloud containers), add `--gl=swangle`.

## Character wardrobe and acting (strict, since EP06)

- Never paint clothes on a character's body. Characters wear garments: give the look a
  `wear` value (`coat`, `shirt`, `tactical`, `jacket`, `hazmat`) so `src/Lps/Wardrobe.tsx`
  draws separate shells with lining, hems, cuffs, collars, buttons, pockets, belts and
  coat panels that swing with the legs. Add a new `wear` type there for new outfits.
- In serious beats, give characters head twitches synced to their face (a sharp 3-frame
  jerk that decays, with a lid squint/brow snap); calm characters get a slow tilt plus a
  micro-twitch instead. See `TWITCH` / `twitchAt` in `src/LpsEp06/Episode.tsx`.
- Character motion goes through the physics + bio kits (since EP07): run keyed poses through
  `bioPose()` from `src/Lps/biokit.ts` (spring-mass joints, head stabilisation, counter-balance,
  anatomical joint limits) and drive secondary motion and events with `src/Lps/physkit.ts`
  (cape chain, braid, topple, knockback, debris/shards with bounces, smoke, frost, shockwave).
  Both are deterministic (integrated from the shot's first frame). See `src/LpsEp07/Episode.tsx`.
- SFX are designed one-shots processed with Spotify's `pedalboard` (reverb, saturation,
  compression, pitch, bitcrush; `uv pip install --python ~/.venvs/cbx/bin/python pedalboard`),
  with no beds or room tone. While words are spoken, the effects bus has the speech band
  (300 Hz-4 kHz) carved out so the voice stays clear. See `scripts/lps53_audio.py`.
- Captions use the style system in `src/Lps/captionStyles.tsx` (`classic`, `pop`, `cinema`,
  `comic`, `hud`, `karaoke`, `impact`), chosen per render with the `captionStyle` prop.
  **The channel style is WORD POP (`pop`, `DEFAULT_CAPTION_STYLE`), chosen by the user: use it
  for every new episode** (white caps, the spoken word pops in a coloured box, keywords in
  their character/category colours) unless the user asks for another.
  Keywords get colours per episode (`KEYWORDS` in the episode). Keep SFX cues short
  (`MAXLEN` 0.7 s in the mix script) so no tail rings on under the narration.
