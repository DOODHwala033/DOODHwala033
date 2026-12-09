# EP54 · "Could Patrick Jane Catch Dexter Without His Lab?" · build plan

Focus for this episode: every scene gets its own place, texture and feeling. Floors, walls, ceilings and
props carry the mood, and nothing on a character is painted on. 42 shots in six clips, 63.5 s, 1080×1920, 30 fps.

## Voiceover
- Script: `public/lps54/script.txt` (13 lines, 211 words) from `EP54_script_v2.md`.
- Kokoro `am_michael` at 1.34×, tightened with `scripts/lps02_vo_tighten.py`. Hinge pause: 0.72 s before
  "But that detail had one listener", and 0.45 s after it. Whisper check passes word for word.
- Captions: WORD POP (channel style). Keyword colours: Jane blue, Dexter red, lab teal, blood red, numbers
  yellow, trap and smile amber, wrong red, eyes, vent and box purple.

## Surface kit (`src/Lps/textures.ts`, new)
`useSurface(kind, repeat, tint)` draws a colour canvas and a matching grayscale bump canvas, so every floor and
wall has real relief under the light:

| Kind | Used for | Detail |
| --- | --- | --- |
| `cinder` | interview walls | painted block, recessed mortar joints, chips |
| `lino` | interview floor | worn checker tiles, scuffs, seams |
| `terrazzo` | lab floor | stone chips in a resin base |
| `carpet` | bullpen floor | low-pile tile with a fleck pattern |
| `drywall` | bullpen, apartment | orange-peel texture |
| `wood` | apartment floor | planks with grain and joints |
| `subway` | apartment bathroom | bevelled tile with grout |
| `ceiling` | drop ceilings | acoustic tile with pin holes and a grid |
| `concrete` | apartment walkway | trowel marks, stains |
| `stucco` | exterior wall | rough render |

## Sets and moods (`src/LpsEp54/sets54.tsx`)
Every set is a `Room` with a textured floor, walls, ceiling and baseboards, plus its own key, rim and fill light.

| Set | Floor / walls | Elements | Light and mood |
| --- | --- | --- | --- |
| Interview room | lino / cinder | steel table, two-way mirror, wire-glass door, camera with a red LED, a ticking clock, conduit, ceiling vent, case folder, legal pad, tea, the donut box in D16–D17 | a cold fluorescent troffer that flickers, green-grey. Pressure; nowhere to look |
| Forensics lab | terrazzo / drywall | glass partition, blinds with sun stripes, benches, microscope, centrifuge, vial racks, light box, blood-spatter monitor, desk photo, frosted nameplate (DEXTER MORGAN), the vial drop with physics bounces in D05 | bright clinical teal. His territory, too clean |
| Homicide bullpen | carpet / drywall | windows with blinds and palms (dawn version for 6:02 AM), desks with live screens, the case board (the wrong-man version from D26), cabinets, cooler, coat rack, plants, Jane's leather couch and tea table, the phone that buzzes | warm Miami daylight. Busy, open, social |
| Dexter's apartment | wood / drywall, subway tile in the bath | neon window through blinds, the AC unit (hero prop) with its louvred grille, couch, coffee table, rug, floor lamp, ceiling fan, boat photo, kitchen, the bathroom rehearsal mirror. D33 cutaway: the grille hangs open, a wooden box of glass slides, a drop of blood on each | night neon, pink and blue. Private and controlled |
| Apartment door | concrete / stucco | porch light with moths, mat, rail, palm, neon spill; the door opens in D42 and the frame freezes | sodium-warm against night blue. Exposed |

Grades: the D31 flashback is desaturated and warm (`saturate 0.5, sepia 0.18`). D42 freezes at 60 %.

## Wardrobe (worn, `src/Lps/Wardrobe.tsx`)
- **Patrick Jane** (`wear: "suit3"`, new): open single-breasted jacket whose short skirt swings, a darker
  waistcoat shell with four buttons and pocket welts, and a cream open-collar shirt with points and cuffs showing.
  Honey-blond curls: cap shells, 110 small curls and a fringe. Pale blue eyes. Props: teacup and saucer.
- **Dexter Morgan** (`wear: "shirt"`, `shortSleeve`, new): slate-blue short-sleeve shirt with a real hem over bare
  forearms, and khakis. Props: donut box (carried flat, face clear) and a glass vial.
- **Detectives**: white shirts, dark ties, charcoal trousers. Belt kit (`beltBadge`, `holster`) is drawn as
  separate pieces.

## Acting and motion
- Bio kit on every body (Jane `FEEL_LIGHT`, Dexter `FEEL_HUMAN`): spring joints, head stabilisation,
  counter-balance and joint limits.
- Physics: the vial drop (`bounceBody`), Jane's turn and lean through springs, the D27 escort with a camera kick.
- Walks (D17, D27, D41): a gait phase-locked to the distance travelled, so feet never slide. Legs swing in
  antiphase, the swing knee folds, the arms counter-swing (unless carrying or cuffed), and the pelvis bobs twice
  per stride. All of it is smoothed by the bio kit's springs.
- Atmosphere, all driven by the frame number:
  - **Tea steam:** wisps rise by buoyancy, curl on convection, then spread and fade. It rises from the interview cup
    (and follows the cup down in D29) and from the bullpen tea set.
  - **Dust motes:** drift and glint in the lab sun stripes, the bullpen window light (lilac at dawn), the
    interview tube light and the apartment's neon beam.
- The phone in D23 rattles on the desk while it buzzes.
- The front door in D42 swings on a damped spring: it overshoots, rebounds and settles. It opens onto the dark
  flat, with the AC unit's green pilot light glowing deep inside.
- Twitch table: Dexter gets calm tilts while performing (D02, D13, D18, D35), then sharp twitches in D25 and D40.
  Jane stays calm (D11, D32). D38 is the eye flick to the vent.

## Sound (`scripts/lps54_audio.py`)
- No music bed, no ambience, no room tone. The voice is hard-gated to its word windows, so pauses are digital
  silence (the hinge measures −120 dB).
- Cues are designed one-shots processed through pedalboard, capped at 0.7 s:
  - **The rooms:** tube buzz, chair creaks, a leather couch.
  - **Glass and porcelain:** a vial clink and bounce, cup and saucer.
  - **Plotting and the arrest:** whispers panned L/R/C, a phone buzz, a cork pin, a marker squeak, cuff ratchet and lock.
  - **Reveals and transitions:** a card flip, a clock tick, tape flutter into the flashback.
  - **The vent:** the AC rattle, a heartbeat on the eyes.
  - **The open end:** concrete steps, keys, the door lock and creak, a tape stop on "was".
- While words are spoken, the 300 Hz–4 kHz band is carved out of the effects. Speech-band clarity is at least
  20.9 dB in every shot. Master: −14.8 LUFS, −1.9 dBTP.

## Deliverables
- `out/lps_ep54_storyboard_premium.pdf`: the premium board with rendered frames, camera, motion, background,
  SFX focus, expressions and the design page.
- `out/lps54_sheet.png`: the model sheet.
- `out/lps_ep54_animatic.mp4`: the board frames timed to the VO, with the final mix.
- Next: the full render (`npx remotion render LpsEp54 out/lps_ep54.mp4 --gl=swangle`), muxed with `out/lps54_mix.wav`.
