# Reference study: Polystick, "Could Patrick Jane Catch Jeff the Killer?" (Shorts, 62 s)

**Source.** YouTube Shorts `0Qdyj4kQUDI`, from the Polystick channel (@LowPolyStick): 1080×1920, 60 fps, about 225k views.

The video stream could not be downloaded here (YouTube returned 403). The study uses two public sources:
- YouTube's storyboard preview sprites: 64 frames, about one per second, covering the whole video;
- the full-resolution thumbnail.

Frame metrics come from `scripts/lps_refcompare.py` and the metric script.

**For true frame-by-frame work**, drop the MP4 into `reference/` and run
`ffmpeg -i reference/ref.mp4 -vf fps=2,scale=270:480,tile=12x8 reference/ref_sheet.png`. Then compare it with `lps_refcompare.py`.

## What the reference does (and what we copy)

| Area | Reference | Rule for our build |
|---|---|---|
| **Frame 0** | A split-screen face-off: hero's face on top, villain's face below, extreme close-ups, a thin dark seam, the title question on the seam | Split screen on frame 0 (EP58 H01, `SPLIT` in `Episode.tsx`) |
| **Faces** | Big round eyes with thick black outlines, white sclera, small pupils with a highlight, heavy upper lids (sleepy or smug), a line mouth, a blob nose; matte skin | Our face painter already matches. Use heavy-lid expressions for smug or tired characters (Columbo's squint, Hannibal's calm) |
| **Bodies** | Full body in about 60% of shots; characters walk or run through the frame; arms swing; they lean into actions | More full-body mediums; every shot has a body action (walks, turns, toasts, laughs), not just heads |
| **Sets** | Dense: carnival booths, striped tents, bunting, lights, neon signs; a police office with a corkboard covered in pinned papers, green walls, checkered floor; white clapboard houses with picket fences and lawns | Every set has 8+ story props plus signage. EP58 copies the corkboard (statements, photos, red string) and the clapboard porches |
| **Floor clutter** | The ground is always busy (confetti, leaves, papers) | Clutter on every floor: rose petals on the cloth, wet leaves on the sidewalk, autumn leaves on the lawn, papers on the office floor, scuffs in the cell |
| **Background people** | Rows of police (8+), crowds; people in about 40% of shots | Fill rooms: six dinner guests, office cops, street pedestrians, three officers at the door |
| **Colour** | Saturated purples, reds and teals at night, still readable | Strong set colours (burgundy damask, green office, blue/yellow houses), with lifted shadows |
| **Light** (measured, 64 frames) | **L\* 34.7**, **shadow p5 12.1**, p95 67.5, saturation 0.31, colourfulness 11.8 | Keep the shadow floor at 10 or more: never crushed blacks, a fill in every set. EP57 sat at p5 3.8 (too crushed for this style) |
| **Grade** | A sepia or golden tint for imagination and explanation beats | Sepia CSS filter for memories (EP58 H22–H24) |
| **Camera** | Wide establishing shots, full-body mediums, ECU faces, low angles in big spaces, the subject moving through the frame | Mix sizes on every page of the board; keep subjects moving in the wides |
| **Pace** | Scene changes at nearly every 1 s sample (about 1.0–1.3 s per shot) | Aim for 1.2–1.4 s in montage stretches. Hold only for hinges and reveals (EP58: 1.55 s mean, with planned holds) |
| **Captions** | Yellow lowercase, 3 words, thin black outline, mid-frame | The channel keeps WORD POP (the user's choice). The reference style is the `classic` caption option |

## Side by side (EP58 vs reference)

`docs/lps/ep58_refcompare.png` pairs reference frames with EP58 frames, with metrics:
- face-off;
- corkboard office;
- sepia memory;
- clapboard porch;
- police in a doorway.

## Measured result

| Set of frames | L\* | p5 | p95 | sat | colourfulness |
|---|---|---|---|---|---|
| Reference (64 frames) | 34.7 | 12.1 | 67.5 | 0.31 | 11.8 |
| EP57 (horror, dark by design) | 23.0 | 3.8 | 50.2 | 0.50 | 16.2 |
| EP56 | 38.2 | 8.4 | 76.0 | 0.31 | 10.0 |
| EP58 board, first pass | 50.9 | 12.4 | 89.0 | 0.40 | 18.9 |
| EP58 board, after the light pass (47 frames) | 47.6 | 10.2 | 86.3 | 0.43 | 18.5 |

**Reading the numbers:**
- **Matched:** EP58 holds the reference's lifted shadow floor (p5 10–12).
- **Still brighter and more colourful than the reference:** L* +13, saturation +0.1. Half the shots are Hannibal's
  burgundy, candlelit dining room, which the script asks for ("warm candlelight, elegance": the two-world contrast).
- **Next polish pass, if the user wants it closer:**
  - lower the dining rig `k` to about 0.35;
  - desaturate the damask tint by about 15%;
  - put a slight purple-blue night ambience on the porches, like the reference's carnival nights.
- **Caveat:** the reference figures come from YouTube's small preview frames. Compression softens their highlights and
  colourfulness a little, so the true gap is smaller than the table shows.
