# InkRush LPS Kit v2: make the same Shorts in Google Antigravity

This is a complete, runnable Remotion + Three.js project with everything learned building EP54–EP57: the shared
character, hand, physics, texture and lighting libraries, four finished episodes to copy from, the voice, storyboard PDF,
sound and QA tools, and the **agent instructions** (rules + skills) that make an AI agent follow the same workflow:

**script → voice → plan + premium storyboard PDF → scenes, hands and physics → clean sound mix → render → QA → deliver.**

Open `examples/` first: `EP57_final.mp4`, `EP57_storyboard_premium.pdf`, the model sheets, the hand sheet and the contact
sheet show the target quality.

## 1. Install (once)

You need:

| Tool | Version | Notes |
|---|---|---|
| Node.js | 20 or 22 | |
| Python | **3.12** | Kokoro doesn't support 3.13 yet |
| ffmpeg | any recent | on PATH |
| espeak-ng | any | Kokoro uses it for unknown words. macOS: `brew install espeak-ng`; Windows: the espeak-ng MSI from its GitHub releases; Linux: `apt install espeak-ng` |

```bash
# in the kit folder
npm install                      # also installs Playwright's Chromium (used to print the PDF)
python3.12 -m venv .venv
.venv/bin/pip install -r requirements.txt          # Windows: .venv\Scripts\pip install -r requirements.txt
npm run lint                     # must pass
npm run dev                      # Remotion Studio: open LpsEp57 and press play
```

The first Kokoro run downloads its model from Hugging Face (about 330 MB), and the first Whisper check downloads
whisper.cpp and a model.

## 2. Open it in Antigravity

1. **File → Open Folder →** this kit folder (the folder that contains `AGENTS.md`).
2. Antigravity loads the following automatically:
   - **`AGENTS.md`:** always-on project instructions (the workflow, the non-negotiable rules, where things are);
   - **`.agents/rules/`:** ten topic rules, loaded when relevant (Remotion, characters, hands, sets, camera, sound,
     captions, script, lessons, reference style);
   - **`.agents/skills/`:** seven skills; each is also a slash command:

     | Skill | What it does |
     |---|---|
     | `/lps-episode` | The whole pipeline, with gates (start here) |
     | `/lps-voiceover` | Voice, pronunciation, pauses, word check |
     | `/lps-storyboard-pdf` | Design, shot list, timing, model sheet, premium PDF |
     | `/lps-build-scenes` | Acting, hands, physics, set detail, lighting, overlays |
     | `/lps-sound-mix` | One-shot SFX, clean mix, loudness, clarity |
     | `/lps-render-qa` | Render, mux, QA, splice fixes, deliver |
     | `/lps-thumbnail` | Thumbnails |

   - `.agents/workflows/new-episode.md`: a legacy `/new-episode` entry for older Antigravity versions.

   If the skills don't show up, run `/skills reload`, or check Customizations → Skills. Older versions read `.agent/`
   (singular): copy the folder to that name.
3. Give the agent **terminal permission** for `npm`, `npx`, `node`, `python` and `ffmpeg` (or approve each command).

## 3. Make an episode

Fill in `docs/templates/episode_input_template.md` (or use your own script + character sheet, as before) and send it in
the agent chat:

> /lps-episode Build this one. Plan first: make the premium storyboard PDF and model sheet, then wait for my OK.
> Focus on background detail, clothes, textures, floors and walls, furniture, smooth hand and finger animation and
> holding physics.

The agent then works through the phases:

1. It scaffolds `src/LpsEpNN` (a clone of EP57) and pastes your script.
2. It makes the voice and checks it word for word.
3. It designs the sets and cast, writes the 40–45 shot list, renders stills, and builds the **premium PDF** and the
   **model sheet**. Then it stops for your approval.
4. After your OK, it animates every shot (acting, grips, finger rolls, trembling, holding physics, walks, debris), dresses
   and lights the sets, and fixes the framing.
5. It builds the clean sound mix (one-shots, no background noise, voice always clear).
6. It renders, runs QA, fixes bad shots by splicing, and gives you `out/lps_epNN_final.mp4` plus the PDF, sheet and
   contact sheet.

Say **"render directly"** to skip the approval stop. The agent still runs every check.

## 4. EP58 (Columbo vs Hannibal)

EP58 is rendered: `examples/EP58_final.mp4` (72.8 s, QA clean). Use it as the target for the next episode. The build stages were:
- **Done:** voice (checked word for word), cast (new evening-gown wardrobe, cigar, wine glass, invitation card), five
  dressed sets, a 47-shot storyboard, the premium PDF (`examples/EP58_storyboard_premium.pdf`), the model sheet, and a
  clean sound mix.
- **Next, in Antigravity:**
  > /lps-build-scenes polish EP58: more full-body motion in every shot, check every hand insert, then /lps-render-qa

The style reference is the Polystick video you chose.
- **Study and rules:** `docs/research/24-reference-polystick-study.md` and `.agents/rules/10-reference-style.md`.
- **Frames:** `reference/ep58_polystick/`. These are YouTube's storyboard preview frames (one per second) and the
  thumbnail; the video itself couldn't be downloaded in the build environment.
- **Side-by-side sheet:** `examples/EP58_vs_reference.png`, with brightness, shadows, highlights, saturation and
  colourfulness measured under each frame.
- **For true frame-by-frame comparison:** put the reference MP4 in `reference/` and follow the study doc.

### EP59 (Light: "Could Light Win Without Losing His Humanity?"): rendered
- **Final:** `examples/EP59_final.mp4` (71.5 s, contact sheet `examples/EP59_contact_sheet.png`).
- **Built:**
  - the voice, checked word for word;
  - the cast: new Misa with pigtails, a gown and glowing red Shinigami eyes; Light's dark-suit variant;
  - six dressed sets, progressively darker: the sunlit room, the KIRA plaza, the task-force board, the TV studio,
    Misa's room, the warehouse;
  - the 44-shot storyboard with a split-screen frame 0;
  - the premium PDF (`examples/EP59_storyboard_premium.pdf`) and the model sheet;
  - the clean sound mix;
  - thumbnails (`examples/EP59_thumbnail*.png`).

### EP60 (Spider-Man: "Spider-Man's Deal With the Devil"): ready to render
- **Done:**
  - the voice (Kokoro 1.2x, slower for a tragedy), checked word for word, with grief pauses: a hard silence on
    "Erased." and 1.0 s before "So they make the deal";
  - the cast: Peter (plain clothes + the suit with a spider emblem, mask in hand), Mary Jane (new `long` hair), Aunt May
    (new `bun` hair + `cannula`), Mephisto (new `highCollar`, goatee, glowing eyes in the dark corner);
  - props: the wedding `ring` (pinched or resting in a palm: `ringpalm`) and the `spidermask`;
  - six sets on a colour script: the night rooftop, the black void, the sunset wedding, the hospital room (night / cold
    morning; the one warm lamp dies with the deal), the corridor (a door slams), the golden kitchen;
  - the 49-shot storyboard: split frame 0, the ring as the recurring object, the empty-hand bookend;
  - the premium PDF (`examples/EP60_storyboard_premium.pdf`) and the model sheet;
  - the clean mix: the felt-piano motif as one-shot notes (whole once, then fragments, never resolved after the deal);
  - thumbnails (`examples/EP60_thumbnail*.png`).
- **Next:**
  > /lps-render-qa EP60 (optionally /lps-build-scenes first for an extra animation polish)

## 5. Render settings

- **A desktop with a GPU:** `npx remotion render LpsEpNN out/lps_epNN_video.mp4 --muted`.
- **No GPU** (a cloud VM or CI): add `--gl=swangle`. A full render takes about 25 minutes on 4 CPU cores.
- **Stills** use `REMOTION_GL` (default `angle`) and optionally `REMOTION_BROWSER` (a Chrome path).

## 6. What's inside

| Path | Contents |
|---|---|
| `AGENTS.md`, `.agents/` | The agent's instructions: rules, skills, workflow |
| `docs/STYLE-BIBLE.md` | The look and sound with numbers (format, light, motion, camera, captions, sound, planning deliverables) |
| `docs/CODE-MAP.md` | API reference: episode anatomy, storyboard record, types, every library function, every script |
| `docs/templates/` | The episode input template, an example board meta |
| `docs/lps/` | Worked build plans + generated storyboards for EP54–EP57 |
| `docs/research/` | Frame study, camera and lighting measurements, script craft |
| `src/Lps/` | Shared library: characters, wardrobe, faces, hands, bio kit, physics kit, textures, lights, captions, sheets, thumbnails |
| `src/LpsEp54…57/` | Four finished episodes (EP57 is the template) |
| `src/LpsEp58/` | EP58 Columbo vs Hannibal (rendered: `examples/EP58_final.mp4`) |
| `src/LpsEp59/` | EP59 Light (rendered: `examples/EP59_final.mp4`) |
| `src/LpsEp60/` | EP60 Spider-Man's deal (planned + mixed, ready to render) |
| `reference/` | The style reference frames (Polystick) |
| `src/LpsEp02`, `src/LpsEp03`, `src/InkMan`, `src/Ep42` | Shared motion, FK, set types, the camera rig and the physics core the episodes import |
| `scripts/` | Voice, timing, stills, PDF, mix (one per episode), QA, scaffolder |
| `blender/lps/` | Storyboard sources (pure Python data; Blender is not needed) and the premium PDF builder |
| `public/lps54…57/` | Scripts, word timings, mixes |
| `examples/` | The final EP57 video, premium PDFs (EP54, EP55, EP57), model sheets, hand sheet, thumbnails, contact sheet, voice override files |

## 7. Tips

- Keep EP57 untouched as the reference. Every new episode is a clone you rewrite.
- When something looks wrong, ask the agent to check `.agents/rules/09-lessons-pitfalls.md`. Most problems have already
  happened once and have a known fix.
- To change the caption style for one render, use `--props='{"audioFile":"lpsNN/mix.mp3","captionStyle":"cinema"}'`.
  The channel default is `pop`.
