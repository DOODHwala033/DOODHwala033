# LPS-EP02 · "Could L Catch Red John Without Leaving His Chair?" · production plan

| Item | Status | File |
|---|---|---|
| Script (212 words, ~63 s, 3.37 words/s) | Done | `08-script-craft.md` §2 |
| Character sheet | Done (rendered) | `LpsSheetEp02` still → `out/lps_ep02_sheet.png` (`src/Lps/SheetEp02.tsx`) |
| Storyboard (44 shots, 1.43 s average) | Done | `blender/lps/ep02_storyboard_src.py` → `ep02_storyboard.json`, `10-ep02-storyboard.md`, `out/lps_ep02_storyboard.pdf` |
| Blender kit support (cast, poses, sets, anchors) | Done, statically checked | `blender/lps/lps_kit.py`, `lps_sets.py` |
| VO, timing, sound, render | Next | See §5 |

## 1. Story engine (one line)

L leaks a fake fingerprint on purpose. Red John's followers can't help without learning who he is, so his own secrecy forces him to delete the file himself, and the empty file was the trap.

## 2. Cast

| Character | Look (see sheet) | Role | Expressions used |
|---|---|---|---|
| **L** | Pale; shaggy black mop; round unblinking eyes with grey insomnia rings; white long-sleeve shirt, jeans, barefoot | Hero. **Never leaves his chair.** Always crouched with his feet on the seat. | l_stare (default), l_think (thumb to lip), l_eat, l_alert (E33), l_smile (E36) |
| **Red John** | Faceless black silhouette, flat cap, coat, paint bucket + brush | Villain (E02, E23–E29) | hidden_face |
| **The sheriff** | The same silhouette plus a lit gold badge | The reveal (E31–E32, E38, E41). Two white eyes pop open at E38. | hidden_face → frozen_shock |
| **Follower · cop** | Navy uniform, police cap, badge | Rule of three #1 (E20, E40–E41) | phone_smile, nervous |
| **Follower · lab tech** | Teal scrubs, white lab coat, glasses | Rule of three #2 (E07, E21) | phone_smile |
| **Follower · FBI** | Black suit, white shirt, navy tie | Rule of three #3 (E22) | default_bored |
| **Detectives A/B** | EP01 agents | Bullpen and briefing room | neutral, phone_smile, nervous |
| **Student** | Hoodie, messy hair | The "like you at 2 a.m." gag (E12). Copies L's crouch and bite. | l_stare |

**Visual tell for every follower:** a tiny red smiley as the phone wallpaper.

## 3. Sets

| Set | Shots | Lighting (calibrated rig, `07-camera-lighting.md`) | Key props |
|---|---|---|---|
| **L's room** (new) | E01, E09–E11, E16, E33–E36, E39, E42–E44 | Dark, frame mean L* ~30–35. Laptop glow as the key, blue monitor rim. | Swivel chair, low table, laptop, 6-monitor wall, sugar-cube towers, cake plate |
| CBI bullpen + briefing room | E03–E06, E08, E13–E15, E17–E20 | Neutral cool; L* ~45 | Case board, archive boxes with smiley stamps, evidence wall with red string, briefing screen, wall clock |
| Red John's dark room | E02, E23–E29 | Very dark; one red rim | Giant painted smiley, armchair, phone on a side table |
| **Lab** (new) | E07, E21 | Bright, cool white, L* ~60 | Bench, microscope, centrifuge |
| **Car interior** (new) | E22 | Night; a sodium streetlight sweeps through | Seat, dash |
| **Sheriff's office** (new) | E30–E32, E38, E40–E41 | Dark, monitor glow; red/blue police light through the blinds at E38 | Desk, monitor, digital clock, blinds, door |
| Student's room | E12 | Dark, phone glow, clock at 2:00 | Chair, cookies, phone |

## 4. 2D overlays (Remotion layer over the Blender plates)

**Captions:** yellow (#FFE45C), lowercase, 1–3 words, at ~67% of the frame height. They follow the storyboard's caption field.

**Stickers:** "?" (E05, E25), ゴゴゴ (E02, E26), sparkles (E10), sweat drop (E18), red reticles (E08), red X marks (E28).

**Screen UIs:**
- The gothic "L" (E13, E15).
- The typed memo (E16).
- The fingerprint scan with "MATCH 00:00" (E17).
- The midnight countdown (E19).
- Message bubbles ×3 → "PRINT FOUND. MIDNIGHT." (E23).
- The password field and "EVIDENCE SYSTEM" (E31).
- The DELETE dialog (E32).
- The red alert ping (E33).
- The blank file (E34).
- The hook diagram (E35).
- The account card with the badge and a blacked-out name (E37).

**Thought bubbles:** shrugging followers (E25), the crime-scene flash cards (E27), crossed-out faces (E28).

## 5. Build order with checkpoints

1. **VO:**
   - ElevenLabs "Joe – Cool Presenter" (eleven_v4) reading `08-script-craft.md` §2. Delivery: even and deadpan at ~3.3 words/s; stress names, numbers and "But".
   - Verify the take word for word with Scribe, and build `public/lps02/voiceover.json` from its word timings.
   - Kokoro is the free fallback for a timing draft.
   - **Checkpoint:** 61–65 s, and every word matches the script.
2. **Re-time the storyboard:** set each shot's `t` from the word timings, with cuts ~3 frames before the first word of each phrase. Then regenerate the JSON, MD and PDF.
3. **Blender build:** run `lps_shots.build_all(".../ep02_storyboard.json")`, following the guide in `05-blender-mcp-guide.md`.
   - **Checkpoint:** in the turnaround of L, his crouch puts both feet on the seat top (anchor `lroom.chair` sits at seat height).
4. **Polish pass** (`05-blender-mcp-guide.md` §4):
   - L never blinks on screen, except once at E36.
   - The bite timing at E11 is reused at E12 and E42.
   - The followers' phone smiles share one beat: E06 = E07 = E14.
5. **Render plates** per shot (EEVEE, 1080×1920, 30 fps).
6. **Composite in Remotion:** plates + overlays + captions.
7. **Sound** (house `sfxlib`, as in `scripts/gk01_audio.py`):
   - Fan hum in L's room, office murmur.
   - Three identical phone buzzes for the followers.
   - Three send whooshes on a rhythm (E20–E22).
   - Digit flip and silence at 11:58.
   - Alert ping on "But".
   - Plate clink, with the music dropping out at E39.
   - Master −14.8 LUFS.
8. **Thumbnail:** L crouched on his chair holding the cake, a screen behind him showing a fingerprint with a red "?", Red John's silhouette reflected in the screen. ≤3 words: "WITHOUT LEAVING HIS CHAIR?" is too long, so use "NEVER STOOD UP".

## 6. Pacing notes

- All 44 shots run 0.8–1.7 s.
- The channel lets two shots run 3–4 s at the build-up. Here that's the 11:58 sequence: E30–E32 could become one 4 s shot (clock → over-the-shoulder → screen in a single push), and E26–E29 could become one slow orbit. Decide this after the VO, when the exact gaps are known.
- Cut rate: fast in L1–L6 (~45/min), slower in L7–L8 (the bind and the act), snapping back on "But".

## 7. Risks

| Risk | Mitigation |
|---|---|
| Same matchup as the channel's top video | A different title and a different trap (`08-script-craft.md` §2); the thumbnail shows the chair gimmick |
| Blender kit untested on a real Blender | First run follows the troubleshooting table in `05-blender-mcp-guide.md` §6. The Three.js models in `src/Lps/` are the visual reference, already rendered and checked. |
| The crouch pose clipping into the chair | Tune `crouch_*` hip drop and thigh/shin angles in the Step 2 calibration of the guide |
| Too many screen UIs | Design them once as a small UI kit (one font, one red, one white card) and reuse them |
