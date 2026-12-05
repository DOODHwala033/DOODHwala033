# Low Poly Stick (@lowpolystick): channel study, December 2026

The aim is to learn why this channel works, then build an original episode in the same format.
That means the same structure, pace and visual language, with our own script and our own models. No copied text or assets.

## What was collected this time

| Source | What | Status |
|---|---|---|
| Channel Shorts list | 54 Shorts with titles and view counts (`channel-shorts-2026-12.json`) | Complete |
| "Could L Catch Red John?" (3.28M views, 70K likes, 63 s, 1080×1920, 60 fps) | Auto-captions, metadata, YouTube "most replayed" curve | Complete |
| MP4s of the top videos | Video files for frame-by-frame study | **Blocked.** YouTube returned HTTP 403 for every video file. I didn't try to get around it. |
| Earlier frame-by-frame studies of this channel | "Could Batman Beat Wonder of U" (all 44 shots, `docs/inkman/polystick-style-analysis.md`), "Could Ayanokoji Escape Alcatraz" (first 5 s at 60 fps, `docs/alcatraz-reference-analysis.md`) | In the repo; used for the visual rules below |

To go deeper on motion, upload 3–5 MP4s of the top Shorts.
I'll decode each one frame by frame, the same way as the Batman and Alcatraz videos.

## 1. What performs (54 Shorts, 58.7M views in total, median 0.85M)

| Format | Shorts | Median views | Best |
|---|---|---|---|
| Chess matchup ("Could [chess player] beat [anime genius] at chess?") | 10 | **1.09M** | 2.8M (Magnus Carlsen vs Meruem) |
| Detective catches killer ("Could [detective] catch [killer]?") | 23 | 1.00M | **3.2M** (L vs Red John; Sherlock vs Red John) |
| Power vs power | 9 | 0.58M | 1.6M |
| Survive or escape | 12 | 0.47M | 3.0M (Gojo vs the Sun) |

- **Best heroes by total views:**

  | Hero | Shorts | Total views |
  |---|---|---|
  | Sherlock Holmes | 13 | 16.2M |
  | Magnus Carlsen | 6 | 9.8M |
  | Gojo | 4 | 6.3M |
  | L | 4 | 5.2M |
  | Patrick Jane | 3 | 5.0M |

  Patrick Jane has the best median: 2.1M.
- **Best villain: Red John** (The Mentalist). His four episodes got 3.2M, 3.2M, 1.4M and 0.93M, so he is the safest villain to reuse.
- **The pattern:** a famous genius or overpowered hero, an opponent from a *different* franchise, and a question the viewer wants to argue about in the comments.

## 2. How the script works (from the L vs Red John captions)

About **155 words in 63 s**, roughly 2.5 words per second. Every sentence moves the plan forward. There is no filler.

| Time | Beat | What the line does |
|---|---|---|
| 0–2 s | **Hook question** | "Could L from Death Note catch Red John?" Two names, two franchises, one verb. |
| 2–10 s | **Why the villain is impossible** | One concrete rule: he hid for 10+ years *because people looking for him secretly worked for him*. |
| 10–17 s | **Hero intro + relatable joke** | "Crouched in a chair like you are with your smartphone at three in the morning." The viewer is pulled into the frame. |
| 17–21 s | **Hero's edge** | He only talks through a laptop, so the spies don't know his face. |
| 21–34 s | **The plan** | Seven suspects each get a different secret, and the villain's own reaction exposes them. |
| 34–42 s | **The turn** | Hidden cameras: the villain's counter-move becomes the evidence. |
| 42–55 s | **The chain** | Each arrested henchman makes one call, and they all dial the same number. |
| 55–60 s | **The reveal** | The phone rings in the villain's pocket, and it's L on the line. |
| 60–63 s | **Verdict line** | "His own henchmen led L straight to him." The villain's strength becomes his downfall. |

The rule under every good episode: **the villain's defining strength is the exact thing that catches him.** The hero wins by being himself, with no new powers.

**Most-replayed curve:**
- It peaks at 0 s (value 1.0), falls to 0.28 by 3.2 s, 0.11 by 10 s and 0.02 by 41 s.
- On Shorts the start gets replayed every time the video loops, so this mostly measures loop restarts.
- Takeaway: the first 1–3 s carry the video, and **the last frame should cut cleanly back into the first** so the loop is seamless.

## 3. Visual language (from the earlier frame-by-frame studies)

**Look**
- Smooth-shaded low-poly 3D with **no outlines**.
- Soft key light, one **coloured rim light per set**, gentle bloom, soft shadows.
- A colour grade per set (blue cave, warm café, pink office, cold night).

**Characters**
- About 7 heads tall and slender, with a **long thin neck** and an egg-shaped head.
- **Big eyes with a black ring** and heavy half-lids (the bored stare). Tiny line mouth, small nose bump.
- One flat outfit colour plus decals: emblems, belts, seams.
- Hands with **four fingers and a thumb**, posed (relaxed, fist, point, grip).

**Pace**
- About **44 shots per 63 s, 1.43 s on average** (0.56 s shortest, 4.2 s longest).
- Each cut lands on the first word of a phrase, a few frames early.
- Each beat runs **wide → medium → close-up**.

**Camera**
- A new angle on every cut, never the same angle twice in a row; high and low angles alternate.
- On holds: a slow 5–10% push-in. On reveals: a ±15° orbit.
- Top-down shots for maps and impacts; handheld drift on close-ups.
- Foreground objects stay in frame for depth.
- On impact: 3 frames of camera shake.

**Overlays and effects**
- ゴゴゴ menace text, sweat drop, anger vein with steam, yellow "!" and "?" pops, comic starburst, red hit flash, dust, cracks.
- Target reticle on suspects, thought bubbles with portraits, typed text with a cursor, hologram wireframes.

**Captions**
- Lowercase, bold, yellow with a thick black outline, 1–3 words, accumulating within a phrase.
- The hook sits at mid-screen; after that, captions sit at ~67% of the frame height.

**Frame rate**
- The channel renders at 60 fps.
- For Blender, 30 fps halves the render time and still reads well; 60 fps matches the channel exactly.

## 4. What the new episode copies (and what it doesn't)

| Copy | Don't copy |
|---|---|
| The question title format and the "strength becomes the downfall" structure | Any sentence of their narration |
| Pace (~1.4 s per shot), the wide → medium → close cycle, camera rules | Their character models, textures or sets |
| Proportions and face style (ring eyes, half-lids, long neck) | Their music or sound |
| The overlay and effect vocabulary | Their thumbnails |

The episode built from this study is **"Could Shikamaru Catch Red John?"** (`02-script.md`).
- It reuses the channel's strongest villain.
- It puts him against a hero from the biggest anime audience (Naruto) that the channel hasn't used yet.
- It's a genius-vs-genius matchup, which fits both top formats.
