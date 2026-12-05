# Born in Lore: style breakdown and recreation guide

Channel: youtube.com/@Borninlore ("what if you were born as [game character]").
Analysed: the 5 most-viewed uploads as of 2026-12-05.

| # | Video | Views | Length | Words | Pace |
|---|-------|-------|--------|-------|------|
| 1 | What If You Were Born as Ghost? (Call of Duty) | 6.42 M | 13:18 | 2,050 | 154 wpm |
| 2 | What If You Were Born as CJ? (GTA San Andreas) | 2.65 M | 11:13 | 1,796 | 160 wpm |
| 3 | What If You Were Born as Kratos? (God of War) | 1.58 M | 8:06 | 1,210 | 149 wpm |
| 4 | What If You Were Born as Master Chief? (Halo) | 1.46 M | 12:54 | 1,991 | 154 wpm |
| 5 | What If You Were Born as Arthur Morgan? (RDR2) | 0.69 M | 9:18 | 1,428 | 154 wpm |

### How this was measured (and the limits)

- **Video streams could not be downloaded.** This cloud session's network blocks YouTube's
  video host. What did come through: full auto-captions (timed transcripts), chapter lists,
  descriptions, **storyboard sprite sheets (one frame every ~4.95 s, 653 frames in all)** and
  three **1280×720 stills per video** (at 25 / 50 / 75 %), plus the thumbnails.
- Outline widths, palettes, brightness and shot-change rates below were measured from those
  pixels with Python (numpy k-means, dark-pixel run lengths). Proportions were measured on the
  720p stills.
- **To get true frame-by-frame data** (exact easing curves, blink timing, lip-sync frame
  counts), run the `tools/decode_video.py` script in this repo on your own computer. It
  downloads the video and dumps every cut, a contact sheet per chapter and per-shot
  colour/motion stats. See "Frame-by-frame on your machine" at the end.

---

## 1. The format (why it works)

Every video is the *same machine* with a different character plugged in:

1. **Cold-open hook (0:00–0:15)**: three escalating "you'd…" facts, then the twist.
   - "If you were born as Ghost, you'd be buried alive. Then dig your way out with a dead
     man's jawbone. Then fake your own death in a burning house. And the man who finally kills
     you, you'll call him sir."
   - Pattern: `If you were born as X, you'd [feat 1], then [feat 2], then [feat 3]. And
     [ironic twist about the ending].`
2. **The reset line (~0:13)**: *"But right now, you're a baby [in PLACE]. No [iconic item],
   no [iconic item], not even a [iconic item]."* Visual: a cute angry chibi baby in a crib.
3. **Second person, present tense, the whole way.** "You're born Simon Riley." "You freeze."
   It's a life lived, not a wiki read.
4. **Plant and pay-off tags**: "Remember that." / "Hold that thought." / "Remember that hat."
   (1–3 per video). Each pays off in the final chapter.
5. **The age skip**: "Years pass, and the cute kid? Gone." (used word for word in Kratos and
   Arthur). Visual switch from chibi to the semi-realistic adult.
6. **Ten chapters, every time**: `Prologue: <title>` then `I · <title>` … `IX · <title>`.
   The prologue (childhood) is 9–21 % of the runtime; chapters run 30–150 s.
7. **Mid-video engagement card** at ~40 % of runtime: a fake comment-poll overlay ("Which
   character should be born next?") and a "Keep the lore going" subscribe checklist.
8. **Closing formula**: *"Not bad for [childhood image from the reset line]. You [3-item recap
   of losses/wins]. So, tell me, would you still [the key choice]?"*
9. **Comedy beats every ~20–30 s** in the childhood section (snappy asides: "Cute, right?
   Hold that thought." / "Not this year, kid." / "Not a fashion choice, a promise."), then
   heavier tone once the character is an adult.

Fill-in script template: [`script-template.md`](script-template.md).
Side-by-side review of the kit against the reference, with problems and fixes: [`review.md`](review.md).

---

## 2. Visual style

### 2.1 Two character designs per life

| Stage | Design | Proportions (measured) | Where |
|------|--------|------------------------|-------|
| Baby | Chibi: round head, dot eyes with 2 highlights, pink blush, cowlick | Head ≈ **50 %** of height (2 heads tall) | Prologue opening, thumbnails |
| Kid | Same chibi, slightly taller body, very short legs, big white oval shoes; hair is a separate outlined shape outside the skull | Head ≈ **45 %**, torso ≈30 %, legs ≈12 % | Rest of prologue |
| Adult | Semi-realistic flat vector, angular jaw, small almond eyes, heavy brows | ≈ **7 heads** full body (Arthur: crown 55 px → feet 700 px, head ≈ 93 px at 720p) | Chapters I–IX |
| Thumbnail | Chibi baby on the left, adult (bigger, rim-lit) on the right, split by a slanted white line | — | Every thumbnail |

**Adult framing**: the bust shot (chest up) is the workhorse. Head top sits at ~30–35 % of frame
height, eyes at ~50–55 %, the shoulders are cut by the bottom edge, and the character sits on a
third or dead centre. Full-body shots are saved for "hero" moments (Arthur against the sunset,
Kratos on the throne).

### 2.2 Line work

- Outline colour is **never pure black**: warm near-black, measured mean RGB ≈ (15–50,
  10–25, 7–30), e.g. `#1f1612`. Night scenes lean blue (`#0f0d18`), fire scenes lean brown.
- Width (dark-pixel run lengths at 720p, ×1.5 for 1080p):
  - chibi silhouette: **4.5 px @720p → 7 px @1080p** (chibis are drawn thicker)
  - adult silhouette: **3–4 px @720p → 5 px @1080p**
  - inner details (folds, pockets, eyebrows): **2 px → 3 px**
  - background buildings/props: **1–2 px → 2–3 px**, and usually blurred
  - sky, far mountains, skyline: **no outline at all**
- Lines have uniform width (vector strokes, not brush), round caps.

### 2.3 Colour and lighting

- **Flat base + ONE cel-shade tone** per material (no gradients on characters). The shade is
  the base colour darkened ~20–30 % and pushed toward purple/blue.
- **Coloured rim (back) light** on the shadow-side silhouette: orange at sunset (Vernon,
  Ghost thumbnail), blue-white at night, cyan in sci-fi.
- **Mood colour per scene** (measured palettes in [`palettes.json`](palettes.json) and
  [`palette_swatches.png`](palette_swatches.png)):
  - Dusk desert / prairie: `#4a2c5e → #e9a05b` sky, ground `#d29870`
  - Night: `#05040f → #29203e`, moonlit blue walls
  - Warm interior: `#31150a / #542812 / #6d3c23` with lamp pools
  - Bright day (childhood): `#5089b9 → #b3cee1` sky, grass `#60a93d`
  - Fire / war: `#110306 → #b56733`
  - Sci-fi: `#050718 → #282a55`, cyan holograms
- **It's a dark channel**: 27–61 % of sampled frames have mean brightness < 60/255. Master
  Chief is the darkest (61 %), Kratos the brightest. Childhood scenes are bright; adult life gets
  darker. That brightness arc is part of the storytelling.
- Atmosphere on top of almost every shot: **floating dust motes / embers**, **soft vignette**,
  **light pools** from lamps and windows, **god rays** behind hero shots, **bokeh circles** in night and
  sci-fi scenes.

### 2.4 Depth (the "2.5D" look)

Shots are built from 3–5 flat layers: sky → far silhouettes → mid set → character →
optional foreground (crib bars, bar counter, glass). The camera does a slow push-in (≈4–8 %
zoom over the shot) with a little lateral drift, and the layers parallax. **Background layers
are Gaussian-blurred 4–10 px** (fake depth of field). That blur is why the flat characters
pop. See the Vernon still: cactus, fence and mesas are all soft, while the character is sharp.

### 2.5 Graphic overlays (the channel's "UI kit")

| Element | Look | Used for |
|---------|------|----------|
| Name label + arrow | Heavy rounded white sans, small subtitle under it, hard dark drop shadow, hand-drawn curved white arrow that draws on | "VERNON / your own commander", "BIRTHMARKS" (3 arrows) |
| Age tag | White pill, dark text | "AGE 8", "AGE 13" |
| Location stamp | Small dark pill, top right, letter-spaced caps | "GHOST · THE COMIC · MANCHESTER" |
| Chapter card | Black with a vignette, small emblem, "CHAPTER II", bold serif title | Every chapter break |
| Speech bubble | White rounded box, dark outline, tail | Short quotes, "NO!" |
| Polaroids / corkboard | Pinned photos, marker captions, red X | Family, mug shots, "LOOSE ENDS" |
| Map | Parchment, dashed red route that draws on, pins | Travel between locations |
| Documents | Newspaper, journal page, wanted posters, dossiers | Exposition |
| Big numbers | Centered bold count-up (23,000,000,000 / 29,988) | Stakes |
| Split screen | Two scenes side by side, audio waveform line across | Phone/radio calls |
| Comic FX | Impact star, anger mark, sweat drops, X eyes | Childhood comedy |
| Watermark | "@borninlore" italic serif + round "B" logo, **moves** between corners and onto props (beer mat, walls) | Anti-reupload |

Fonts (closest free matches): labels/thumbnails **Nunito Black** (or Fredoka / Baloo 2);
chapter titles and watermark **Alegreya** bold / italic; marker notes **Permanent Marker**.

### 2.6 Animation

The style is **puppet/cut-out animation**, not frame-by-frame drawing:

- Characters are split into parts (head, jaw/mouth, eyes, brows, torso, arms) and moved with
  keyframes.
- **Idle loop on everything that's alive**: breathing (≈1–2 % vertical scale on the torso, ~3 s
  period), blinks every ~3–4 s (3–4 frames closed), a tiny head tilt.
- **Talking** = 3–4 mouth shapes swapped every 2–3 frames (simple lip flap, not full
  phoneme lip-sync).
- Overlays pop in with an **overshoot spring** (scale 0 → 1.15 → 1 over ~8–10 frames). Arrows and
  routes **draw on** over 10–15 frames.
- Big actions are often **implied**: cut to the result, a silhouette, a flash, a sound effect, or a
  newspaper, rather than animating a full fight. That keeps production cost low.
- **Shot length**: feature matching shows only 3–6 % of frames are still the same shot 5 s later,
  so the average shot is **≈2–3 s** (≈20–30 cuts/min, about one shot per sentence). Each scene
  is 2–4 shots (wide → medium → close/insert). Camera: slow push-in ≈0.5–0.65 %/s, 30–60 % of
  shots locked off. Full data in [`review.md`](review.md) and [`camera_cuts.json`](camera_cuts.json).
- Transitions: mostly hard cuts; fades to black into chapter cards; occasional whip/slide.

### 2.7 Sound

- A single narrator (calm, warm, slightly wry; ~154 wpm) carries everything.
- Original underscore that changes per chapter mood; music swells at "Years pass…".
- Occasional dialogue sting from characters (spoken in-character lines, flagged `>>` in the
  captions); crying baby SFX at the reset line.

---

## 3. Per-video notes

**Ghost (6.4 M).** Opens on the masked adult in a burning street, then the baby in a blue
night bedroom with a looming shadow-silhouette dad (lighting tells the story: the dad is only a
shadow). Heavy use of police-style evidence boards, polaroids and maps (Mexico route).
Darkest palette of the five after Halo; lots of night interiors and red-warm pubs. Split-screen
radio call with a waveform line (Ghost/Soap). Chapters: Prologue: The Rileys · Manchester · Day of
the Dead · Unbreakable · Home · Christmas Eve · What Was Left · One Man Army · Loose Ends · Second
Life.

**CJ (2.65 M).** Warm suburban day palette for childhood (green lawns, beige houses), graffiti
gags ("GROVE ST 4 LIFE" being painted letter by letter), then purple/magenta night city with
bokeh for the adult section. Phone call split-screen. Hand-drawn red ellipse to point at a car.

**Kratos (1.58 M).** Shortest (8 min), brightest. Greek key border on the walls, a chibi baby
with red birthmarks + three arrows. Adult section is fire-heavy (red-orange), with god
silhouettes on clouds and scroll documents ("SINS"). A "SAME SHADE = full moon" comparison gag.

**Master Chief (1.46 M).** Darkest. Sci-fi blues and purples, holographic X-ray body diagrams,
grid displays of candidate children, a planet glassing, a "23,000,000,000" stat card, and a
timeline bar. Childhood is a bright day hill (King of the Hill, X-eyes knockout gag).

**Arthur Morgan (0.69 M).** Western sunset palette, god rays, wanted posters, a journal page
"THINGS TO REMEMBER" with circled marker notes, a campfire and a tent set. The hat is the
plant/pay-off object.

---

## 4. Tools: what to use to make this

The original credits say "All illustrations, animation and music are original". The exact
software isn't public. These tools reproduce the look, free first.

### Free pipeline (recommended, uses this repo)

| Step | Tool | Why |
|------|------|-----|
| Script | Any editor + `script-template.md` | Format is formulaic |
| Voice | Your own mic (Audacity, free) or ElevenLabs / any TTS | One narrator, ~154 wpm |
| Word timestamps | **Whisper** (`openai-whisper` or `faster-whisper`, free) | Cut on sentence boundaries |
| Character + set art | **Inkscape** (vector, free) or **Krita**; export SVG layers | Flat vector + uniform strokes |
| Animation + compositing | **Remotion** (this repo) using `src/LoreStyle` kit | Parallax, blur, springs, overlays, all in code |
| Alternative animators | **Blender Grease Pencil**, **OpenToonz**, **Synfig** (all free) | If you prefer a timeline UI |
| Music | Original, or royalty-free libraries | Mood per chapter |
| SFX | freesound.org (check licences) | Pops, whooshes, impacts |
| Edit / final mix | **DaVinci Resolve** (free) or ffmpeg | Ducking, loudness (−14 LUFS for YouTube) |

### Paid equivalents (what studios in this niche usually use)

Adobe Illustrator + After Effects (with the Duik rigging plugin), Moho Pro, or Reallusion Cartoon
Animator. These are faster for character rigging, but the Remotion kit here covers the same
techniques.

### Install list (your machine)

```bash
# Node 20+ and this repo
npm install
npm run dev          # opens Remotion Studio -> pick "LoreStyleDemo"

# Analysis tools (frame-by-frame decoding of reference videos)
pip install yt-dlp opencv-python numpy pillow scenedetect faster-whisper
# ffmpeg: https://ffmpeg.org (or: winget install ffmpeg / brew install ffmpeg / apt install ffmpeg)

# Art
#   Inkscape  https://inkscape.org
#   Krita     https://krita.org
#   Blender   https://blender.org   (Grease Pencil, optional)
```

### Useful repos

- `remotion-dev/remotion`: the renderer used here
- `Breakthrough/PySceneDetect`: exact cut detection (shot list with timecodes)
- `SYSTRAN/faster-whisper`: word-level timestamps for your voiceover
- `yt-dlp/yt-dlp`: download reference videos for study
- `inkscape/inkscape`, `KDE/krita`, `opentoonz/opentoonz`, `synfig/synfig`: art and animation

---

## 5. The Remotion starter kit in this repo

`src/LoreStyle/` turns the measurements above into reusable components:

| File | What it gives you |
|------|-------------------|
| `theme.ts` | Line widths, ink colour, 6 mood palettes, skin tones, UI colours, pacing constants |
| `kit/Camera.tsx` | `<Camera move>` slow push-in/drift/shake + `<Layer depth blur>` parallax with depth-of-field blur |
| `kit/Atmosphere.tsx` | `Particles`, `Bokeh`, `LightPool`, `GodRays`, `Vignette`, `Grain` |
| `kit/Overlays.tsx` | `LabelArrow`, `AgeTag`, `LocationStamp`, `ChapterCard`, `SpeechBubble`, `ImpactStar`, `AngerMark`, `Polaroid`, `MapRoute`, `Watermark` |
| `characters/Chibi.tsx` | Baby/kid rig (v3): IK legs with planted feet, shoulder–elbow–hand arms (open/fist/point), `motion` = idle / walk / run / jump / tantrum / talk, `gesture` = wave / cheer / point / fist / hips / shrug blended on a spring at `gestureAt`, 3/4 `facing`, `look`, `talking`, hair in the wind, cast shadow that shrinks in the air |
| `characters/AdultBust.tsx` | Adult bust puppet: cel-shade plane, rim light, stubble/beard, beret, blink, talking jaw |
| `scenes/Sets.tsx` | Animated layered sets: `NightBedroom` (billowing curtains, twinkling stars, moon shafts, dust) + `CribFront`, `DayHill` (grass field, swaying trees, clouds, birds, flag), `DuskDesert` (sand drift, wind streaks, swaying shrubs, long shadows), `ParkPath` + `ParkFrontGrass` (self-scrolling tracking shot) |
| `kit/Wind.ts` | One shared wind field (`windAt`, `gust`, `windDrift`, smooth noise) that every moving element samples, so gusts travel across the frame |
| `kit/Grass.tsx` | `GrassField` (hundreds of wind-bent blades, depth-sorted), `GrassTuft`, `Flowers`, palettes `GRASS.day/dusk/dry/night` |
| `kit/Nature.tsx` | `SwayTree`, `DriftClouds`, `Birds`, `BlowingLeaves`, `WindStreaks`, `SandDrift`, `Tumbleweed`, `Curtain`, `Mobile` (pendulum sim), `DustPuff` |
| `kit/Cine.tsx` (v4) | `<Cine keys handheld motionBlur>`, a true multi-plane 3D camera: push, dolly, crane, orbit, tilt, roll, handheld, velocity motion blur; `LensStreak` |
| `kit/Transitions.tsx` (v4) | `<Timeline shots>` with light sweep, zoom-through, whip, depth (rack focus), wipe, iris, push and flash transitions |
| `characters/Adult.tsx` (v4) | Waist-up adult performer: gaze and saccades, natural blinks, breathing, weight shift, lean, IK gesture arms, blended expressions, talk beats, glasses with screen reflections, screen-light spill |
| `kit/Devices.tsx` (v4) | CSS-3D `Laptop`, `Phone` and `LedWall` with glow and glare; live UIs `CodeEditor`, `Dashboard`, `Cursor` and `PhoneNotification` |
| `kit/LivingPhoto.tsx` (v4) | A framed photo containing a live scene (push-in → seamless flashback), plus `MemoryGrade` |
| `kit/Crowd.tsx` (v4) | `CrowdLane` walkers, `DeskWorker` coworkers, and an `Audience` with phones and clapping |
| `scenes/Office.tsx` (v4) | `CityNight`, `OfficeBack`, `OfficeDesk`, `ForegroundLeaves`, `StageBack`, `StageBeams` and `Haze` |
| `kit/Texture.tsx` | `Speckle`, `Mottle`, `PaperGrain` (static, no boiling), `CastShadow`, `AOBand` |
| `kit/Physics.tsx` | Spring follow-through, overlap, squash and stretch, ballistic tumbles, motion lines, idle loop |
| `LoreStyleDemo.tsx` | 28 s sampler (v3), 10 shots at the measured cutting rhythm: chapter card → baby (wide, tantrum close) → kids walking (tracking shot) → kids (wide, action with jump and tumble) → adult (medium, close) → map → evidence board |

Run `npm run dev` and open **LoreStyleDemo** (v3 childhood sampler) or **LoreStyleDemoV4** (v4 cinematic adult chapter), or render:

```bash
npx remotion render src/index.ts LoreStyleDemo out/LoreStyleDemo.mp4
npx remotion render src/index.ts LoreStyleDemoV4 out/LoreStyleDemo_v4.mp4 --concurrency=1
```

> **v4 render note:** render v4 with `--concurrency=1`. Its 3D camera planes make
> headless Chromium (software rendering) return corrupted frames when several tabs
> render at once: the top-left tile of the frame is repeated across the whole image.
> In tests it happened at concurrency 2 and 4 with every `--gl` backend and with PNG
> or JPEG capture; concurrency 1 was clean. On this 4-core container that is about
> 22 min for 38 s. Spot-check a few frames of the output whichever way you render.

All characters and sets in the kit are original. Do not trace the channel's frames or copy
their characters. Use the *techniques* (proportions, line weights, lighting, layout grammar)
with your own designs and subjects. The reference channel itself labels its videos as
unofficial fan works with original art; if you also cover game characters, design your own
versions and add a similar disclaimer.

### Script → video: the episode engine and the skill package

`src/LoreStyle/episode/` turns ONE plain object (an `Episode`: cast + a list of shots in seconds)
into a finished video. It covers 18 shot kinds (chapter cards, baby, kids, a walking tracking shot,
the adult performer in 6 sets or 6 mood backdrops, the bust puppet, city, screens, phone, desk →
memory push, stage, audience, map, board, big numbers, title and end cards), camera presets,
transitions, overlays that aim at the subject automatically, captions, voiceover, music and SFX.
Episodes live in `src/episodes/` (example: `example-founder.ts`). Each one gets a video
composition and a `-sheet` contact-sheet composition.

`skill/lore-life-animation/` is the same thing packaged as a reusable **skill** for any chat model:
- `SKILL.md`, the reference docs and prompts
- helper scripts (timing from a script or a voiceover, skeleton generator, safe render, frame check)
- a ready-to-run template project

Build the zip with:

```bash
bash tools/build_skill.sh     # -> out/lore-life-animation-skill.zip
```

### Production recipe for one 10-minute episode

1. Write the script from the template (≈1,500 words = 10 min at 154 wpm).
2. Record the voiceover, then run Whisper to get word timestamps.
3. Split it into shots: one sentence ≈ one shot ≈ 2–3 s → ~230 shots for 10 min.
4. Build a small set library per episode (6–10 sets) and 2–3 character designs (chibi, adult,
   plus 3–5 side characters). Reuse sets with different camera moves and overlays.
5. In Remotion, one `<Sequence>` per shot: set + characters + 1 overlay + atmosphere.
6. Chapter cards at the 10 chapter boundaries, the engagement card at ~40 %.
7. Music per chapter, duck under the voice, export, then check loudness.

---

## 6. Frame-by-frame on your machine

The session that made this guide couldn't download video. On your own computer:

```bash
pip install yt-dlp opencv-python numpy pillow scenedetect
python tools/decode_video.py "https://www.youtube.com/watch?v=<id>" --out decode/<name>
```

You get `shots.csv` (every cut, with timecodes and duration), `contact_*.jpg` (one frame per shot,
for each chapter), `stats.json` (shot-length histogram, mean brightness per shot, dominant
palette per shot, average motion per shot) and `frames/` with the middle frame of every shot
at full resolution. Step through a shot with
`ffmpeg -ss <t> -i video.mp4 -frames:v 60 frames_%03d.png` to read exact easing and blink timing.
