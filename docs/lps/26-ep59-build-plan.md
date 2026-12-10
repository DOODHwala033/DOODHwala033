# EP59 · "Could Light Win Without Losing His Humanity?" · build plan (The Cost of Being a Hero #1)

44 shots in six clips, 71.5 s, 1080×1920, 30 fps. The grade darkens beat by beat, from clean school daylight to dusk,
night, violet candlelight, and finally the near-black, desaturated warehouse. The video cuts to black on the name.

**Style reference:** Polystick, used the same way as in EP58:
- the frame-0 split-screen face-off: the sunlit schoolboy over the fallen god on his knees;
- busy, colourful sets: the plaza crowd looking up at the KIRA screen, the twelve-photo board;
- lifted shadows.

Board metrics: L* 43.0, p5 11.4, p95 74.5, saturation 0.34 (the reference is 34.7 / 12.1 / 67.5 / 0.31).

## Voiceover
- Script: `public/lps59/script.txt` (31 lines, 194 words, read exactly). Voice: Kokoro `am_michael` at 1.3×, tightened
  with `200 380`.
- Pauses (`scripts/lps59_vo_hinge.py`):

  | Where | Pause |
  |---|---|
  | after the opening contradiction | 0.5 s |
  | around "Kira." | 0.4 s and 0.45 s |
  | before "Light refuses" | 0.4 s |
  | **after "Remember that."** (the open loop) | **0.85 s** |
  | before each "Gone." | 0.45 s |
  | before "And then comes Misa" | 0.5 s |
  | between "Not once." and "Twice." | 0.5 s |
  | **before "He lets her pay instead"** | **0.75 s** |
  | before "And when his" | 0.45 s |
  | before "Ryuk opens" | 0.5 s |
  | **before "The name is Light Yagami"** (the verdict) | **0.9 s** |

- Overrides:

  | Word | Override |
  |---|---|
  | Yagami | `/jɑːɡˈɑːmi/` (the schwa version read as "Yigami") |
  | Kira | `/kˈiɹə/` |
  | Ryuk | `/ɹjˈuːk/` |
  | Misa | `/mˈiːsə/` |
  | FBI | `/ˌɛfbˌiːˈaɪ/` |

- Whisper check: word for word.

## Sets (`src/LpsEp59/sets59.tsx`)

| Set | What's in it | Grade |
|---|---|---|
| Light's room | **DAY**: the window's sky with drifting clouds, a sun shaft with dust, birds. **DUSK**: a sunset window, Ryuk's corner of shadow, the apple on the desk. **NIGHT**: only the lamp; the TV goes to static. Always: the desk, the notebook with live handwriting (one name, then a page full, then names one at a time), textbooks, bed, bookcase, poster, school bag | day, then dusk, then night |
| City plaza | cobbles with petals, pigeons, a stone tower with the giant KIRA screen (red glow), brick shopfronts with awnings, trees, benches, planters, lamps, strollers, a crowd of ten looking up | sunny |
| Task force | the cork board with twelve FBI photos crossed out in red one by one, desks with live monitors, files, blinds over the night windows | flat office light |
| Studio | skyline backdrop, curved desk with a blue stripe, LIVE light, cameras on tripods, studio lights; the challenger collapses and the picture goes to static | blue |
| Misa's room | violet damask, black parquet, a round moon window with black lace, candelabras, vanity with a round mirror and perfume, silver crosses, a bed with a plush bear, dark petals | violet candlelight |
| Warehouse | 12 m concrete hall, steel-plate walls, columns, tall dark windows, crates, one diagonal shaft of cold light with dust and a pool on the floor; Ryuk's notebook at the edge of the light | near black |

## Cast (worn wardrobe)
- **Light** (`light55`): tan school blazer, white shirt, red tie. In the dark-suit variant (`lightk`) the tie is loosened.
- **Ryuk** (EP04 look): 2.2 m, spiky hair, yellow eyes, stitched grin, wings, the apple.
- **Misa:**
  - NEW: `pigtails` hairstyle (crown, bangs, two long tied tails) and a black `gown` with a dark-red sash;
  - her variant `misared` adds the NEW `eyeGlow`: an additive red glow over each eye.
- **Others:** the agent, the TV anchor, ten plaza people (look variants).

## Animation and hands
- **Writing:** wrist loops at a different speed per beat: slow in the sun, fast for "Then hundreds", deliberate for "one
  name at a time".
- **Light's acting:**
  - his smile turns wrong;
  - his eyes slide to the shadow before his head follows;
  - his head snaps away for "refuses";
  - his chin lifts for "too valuable";
  - his head turns slowly to the static TV;
  - he turns away from Misa;
  - on his knees, his reaching fingers tremble and grasp at nothing, and sobs hitch in his shoulders.
- **Ryuk:** unfolds out of the shadow and leans in, tilts his head over the apple, opens the notebook.
- **Misa:** bounces on her toes, signs with the pen, smiles through the red glow.
- **The anchor:** jabs a finger at the camera, then slumps through the springs.
- **Plaza:** strollers walk, people laugh, and the crowd's heads tilt up one by one.

## Sound
`scripts/lps59_audio.py`:
- **The pen-touch motif:** the same designed nib tick at I02, I06, I42 and I44.
- One-shots: birdsong, page flips, the town bell, a low hit on "Kira", wings, the apple crunch, a chair creak, marker
  squeaks, the studio hum, the static burst, heartbeats, a rising tone, breath.
- Silence after "Remember that." and before the verdict (−240 dB).
- Master: −14.8 LUFS. Speech-band clarity: minimum 13.2 dB.
