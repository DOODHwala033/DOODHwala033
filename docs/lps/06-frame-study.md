# Low Poly Stick · frame study from 23 real frames (December 2026)

**Source**
- The public thumbnails of the channel's 23 most-viewed Shorts, fetched from YouTube's image server. Shorts thumbnails are frames taken from the video itself, at 1080×1920 or 1280×720.
- The frames are kept out of the repo. Only the findings are recorded here.

**Why only single frames**
- Every video download now hits YouTube's "Sign in to confirm you're not a bot" check, or HTTP 403. Getting past that would take login cookies, which I didn't use.
- That rules out a true frame-by-frame study of motion for now. Uploading MP4s here makes it possible (see the end).
- The motion rules in `01-channel-study.md` still come from the two videos decoded in full earlier.

## 1. What these frames correct in our earlier assumptions

| Area | We assumed | The frames show | Now in the kit |
|---|---|---|---|
| Shading | Faceted low-poly on clothes | **Smooth shading everywhere.** "Low poly" means simple *silhouettes* (tubes, eggs, rounded blocks), not visible facets. | Every part smooth-shaded; cylinders 12 sides; boxes bevelled with 3 segments |
| Head | ~1/7 of height | **~1/6.6**: a big smooth egg, slightly taller than wide | `HEADS = 6.6` |
| Neck | ~0.55 head heights | **~0.65 head heights, very thin.** It's the signature, and it reads at any distance. | Neck from 0.745 H up to the head |
| Shoulders | Normal | **High, narrow and boxy.** Arms are long thin tubes with small mitten hands and sausage fingers. | Shoulders at 0.735 H, half-width 0.105 H |
| Eyes | Round rings | **Tall ovals** with a **thick black rim**, white sclera, a small dot pupil with a glint. The half-lid is a **thick straight black line** with skin above it. | Eyes scaled ×1.18 tall, rim 0.18 × radius |
| Brows | Flat painted boxes | **Raised 3D sausage shapes**, very expressive (Patrick Jane, Jotaro) | Brows are stretched spheres in the hair colour, or `brow` in `SPECS` |
| Nose | A skin bump | **A small bump with a pink tip** | `nose` + `nose_tip` (#E9A99A) |
| Mouth | A painted line | **A thick black line** (smile, smirk), **open with a teeth grid** (laugh, rage), a small "o" for shock | Mouth shape keys; add a teeth plane for `grin` and rage |
| Red John | A man in a coat, face lit at the end | **The channel always shows him as a pure-black faceless silhouette**, carrying a paint bucket and brush, in front of a giant red painted smiley | `SPECS.redjohn.silhouette = True`. He stays faceless (`hidden_face`) until S39, where two white shocked eyes pop open on the black silhouette. |

## 2. Character construction (what every frame agrees on)

| Part | How it's built |
|---|---|
| Body | Rounded box chest with high corners; a thin tube neck; an egg head. Robes and coats are smooth flared shapes. |
| Clothing detail | Colour blocking. A white V-shirt inside dark lapels; obi/belt bands (white sash); pinstripe *texture* on suits; collar bands; jackets with a zipper line (Naruto). |
| Hair | Chunky separate primitives, smooth-shaded: **clusters of spheres** for curls (Patrick Jane), **cones** for spikes (Gojo, Naruto), a cap for slicked hair, a bun sphere |
| Hands | Small mitten palms with **4 sausage fingers and a thumb**, posed to hold props (teacup, chess piece, stopwatch) |
| Ears | Flat half-discs on the sides of the egg |
| Props | Clean and recognisable, slightly oversized: teacup, stopwatch, chess pieces, newspaper, paint bucket |

## 3. Face library seen in the frames

| Expression | Eyes | Brows | Mouth | Extras |
|---|---|---|---|---|
| Smug / bored (the channel's default) | Half-lid line at ~45% | Level, raised 3D | Small smile line | n/a |
| Big laugh | Closed "^ ^" arcs | Up | Wide open, teeth, tongue | Blush ovals, sweat drop |
| Shock / creepy wide | Huge round eyes, tiny pupils | Up | Wide grid of teeth | n/a |
| Rage | Narrow, slanted | Thick, angled down | Clenched teeth grid | **Red face gradient**, anger-vein sticker, white steam puff |
| Cool power | Glowing pale-blue eyes with a **lens-flare streak** | Heavy, down | Flat | n/a |
| Worried | Wide | Up and in | Small wavy line | **Blue sweat drop** |
| Hologram / ghost | n/a | n/a | n/a | Translucent purple wireframe figure with a fresnel glow |

## 4. Overlays and graphics

- **Captions:** lowercase, **bold, light yellow (#FFE45C) with a thick black outline**, 2–3 words, centred around 65–70% of the frame height.
- **Sparkles:** yellow 4-point stars with black outlines, used for cool or smug moments (Gojo, Naruto).
- **Big yellow "?"** with a black outline above a thinking head.
- **Anger vein:** red cross-arcs with a white steam cloud.
- **Blue sweat drop**, blush ovals, glowing-eye flare.
- **Props as graphics:** a stopwatch with a green wedge shows time passing (Naruto, "every 75 seconds").

## 5. Lighting and sets

- Bright, soft key light, low contrast, gentle rim. Nothing is crushed, even at night: the night city (Light Yagami) still shows mid-tones.
- **Dense sets** with real dressing: a Victorian street with gaslight, a wood-panelled study, a brick monitor wall, a city-view lounge, a desert with crowds of clones, a sun swirling with particle lava.
- A **monitor wall** shows many characters at once, which is a cheap way to show "everyone" (L vs Red John).

## 6. Camera (from framing in single frames)

- **Extreme close-ups** of faces fill the frame (Patrick Jane, Jotaro, Gojo). Faces carry the comedy.
- **Low hero angles** for power moments (Sherlock rage, Jotaro).
- **Over-the-shoulder** shots onto screens (the L monitor wall).
- **Medium group shots** with all heads in the top third (the Aizen trio).

## 7. Changes made to LPS-EP01 from this study

1. **Kit:**
   - Head 1/6.6 of height, longer thinner neck, high narrow shoulders.
   - Smooth shading with rounder bevels.
   - Oval thick-rimmed eyes, 3D sausage brows, pink-tipped nose.
2. **Red John:** a faceless black silhouette in every shot until S39, where the reveal is two white shocked eyes on the silhouette. That fits how the audience already knows him from this channel.
3. **Bible §0** updated to match (smooth shading, proportions).

## 8. To do a real frame-by-frame study

Upload 3–5 MP4s of the top Shorts here. For each, I'll do two things:
- **Cut and shot analysis:** detect every cut, extract all frames of the hook and of the main actions, and lay out labelled 10 fps strips and key-pose sheets.
- **Visual storyboard PDF:** one panel per real shot, with timings, camera moves and poses. I'll use it to tighten the Blender poses and timing.
