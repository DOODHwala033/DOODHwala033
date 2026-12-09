# EP55 · "Could Batman Survive the Death Note?" · build plan

Focus for this episode: every scene is a fully furnished place. Floors, walls, ceilings, furniture and props carry
the feeling, with one warm accent per scene. Nothing on a character is painted on.

44 shots in nine clips, 59.9 s, 1080×1920, 30 fps. The cut-off ending loops to frame 0.

## Voiceover
- Script: `public/lps55/script.txt` (12 lines, 213 words) from `EP55_script_v5 + character sheet`.
- Kokoro `am_michael` at 1.34×, then `scripts/lps02_vo_tighten.py` and `scripts/lps55_vo_hinge.py`. The hinge
  pass adds:
  - 0.72 s of silence before "But Alfred chose his words." and 0.45 s after it;
  - short breaths before the second "No last name" and before "Batman lived";
  - the last word ("that") clipped at 55%, so the line is interrupted.
- Phoneme overrides keep the captions clean: `[Batman](/bˈætmæn/)` (Whisper heard "Batt-en" without it) and a
  stressed `this` in "the master of this house".
- Whisper check: word for word. The only differences are number formatting (23 for twenty-three).
- Captions are WORD POP (the channel style). Keyword colours:

  | Colour | Words |
  | --- | --- |
  | Cold blue | Batman, Bruce, Wayne, master |
  | Amber | Alfred, butler |
  | Red | Light |
  | Deep red | death, note, heart, kill, dies, midnight |
  | Yellow | numbers |
  | Violet | name, words, order, exactly |
  | Teal | phone |
  | Grey | empty, page |

## Surfaces (`src/Lps/textures.ts`, 8 new kinds)
Each kind draws a colour map plus a bump map from the same layout, so it has real relief under the light.

| Kind | Used for | Detail |
| --- | --- | --- |
| `parquet` | study, sickroom floors | herringbone oak blocks at 45°, tone variation, grain, dark joints, wax sheen |
| `panel` | study wainscot, ceilings | raised oak panels with bevels (light top/left, dark bottom/right), rails and stiles |
| `damask` | study (burgundy), sickroom (slate) | flocked medallion wallpaper with raised flock in the bump map |
| `rock` | the Batcave | strata, fractured blocks, cracks, wet streaks, mineral glints |
| `grate` | cave platform | steel bearing bars and cross rods over a black pit |
| `marble` | gala floor | clouding, veins, slab joints |
| `books` | every bookcase | shelved spines in leather and cloth colours, gilt bands, gaps, shelf boards |
| `brick` | fireplace | running bond, varied fired colours, soot gradient |

## Sets and moods (`src/LpsEp55/sets55.tsx`)

| Set | Floor / walls / ceiling | Furniture and elements | Light and feeling |
| --- | --- | --- | --- |
| Wayne Manor study | parquet / oak wainscot to 1.15 m + dado rail under burgundy damask / panelled coffered ceiling with beams | brick firebox in a marble surround with a live fire, fender and tools; mantel with carriage clock, candlesticks, a framed photo, a portrait above; two floor-to-ceiling bookcases; two chesterfield wingbacks on a Persian rug with fringe; a tea table with cup and saucer (steam); the phone table with the antique cradle telephone (rotary dial, cradle, coiled cord); a grandfather clock with a swinging pendulum and moving hands; brass sconces; a crystal chandelier; two tall windows with rain running down over the Gotham skyline, mullions, velvet drapes with tie-backs, lightning | the fire is the warm accent, cold moonlight through the windows. Home, old, safe. It goes cold when Alfred dies (sconces and fire drop, moonlight rises, grade desaturates) |
| Batcave | rock drum and dome / steel-grate platform with rails | the curved monitor wall (a big centre screen showing Alfred's room in amber with a DAY counter, data feeds), the console with three backlit keyboards and cables, stalactites, a waterfall with rising mist, bats circling, glinting drips, a spotlight on the notebook (E01/E44) | cold blue; the warm accent is Alfred's feed on the monitors. Powerless |
| Light's room | oak boards / cream walls / plain ceiling | desk with drawers, the lamp (warm accent), the open Death Note with live handwriting and a slim pen, books, a pencil cup, a chip bag, his phone with a live call screen, desk chair, a bed with blue sheets, a bookcase, the night window with curtains, a TV on its stand showing Bruce Wayne on the news | the warm lamp cone against a blue TV glow. Calm, precise |
| Sickroom | parquet / slate damask / panel ceiling | four-poster bed (turned posts, canopy rails, tied curtains, headboard, linen, quilt, pillows), IV stand on castors with a falling drip, a heart monitor trolley with a live ECG, a bedside table and lamp, a water glass, his folded gloves, a grey-dawn window with sheers, three doctors | grey dawn, a dim warm lamp. Money that cannot help |
| Gala | marble / – | fluted columns with gilt capitals, three crystal chandeliers, warm bokeh, camera flashes | warm and public. The face |
| Void | black / – | a lacquered pedestal, the notebook under a hard spotlight (visible cone, dust), the man on strings backlit cold with a red heart | abstract; the rule |

## Wardrobe (worn, `src/Lps/Wardrobe.tsx`)
- **Alfred, new `tailcoat` wear type:**
  - a black tailcoat cut away square at the waist;
  - long tails as two panels split by a vent, which lag and swing with each stride, plus two waist buttons;
  - a charcoal waistcoat shell with four buttons and welts;
  - a wing collar with a real bow tie;
  - white gloves.
- **Alfred's head:**
  - new `slick` hair: a close cap combed back with a front lift and comb grooves;
  - a thin silver moustache drawn on the face;
  - eye bags.
- **Bruce, new `suit` wear type:** an open black jacket and white shirt with the collar points out, no tie, a
  silver watch on the left wrist, and slicked-back hair.
- **Light, `suit`:** a tan blazer, white shirt and a loose red tie (with a tie, the shirt-and-tie V shows).
- **Doctors, `coat`:** white coats over coloured shirts, a stethoscope worn round the neck (tubing, drops, a
  steel chest piece) and glasses. There are three variants.
- **Batman:** the EP07 batsuit with the cowl shell, gauntlets and the cape chain.
- **New props:**
  - Alfred's silver tray: body-mounted and level, carrying a teapot, cup and saucer, milk jug and sugar bowl;
  - a china teapot;
  - the landline handset with its coiled cord;
  - a champagne flute.

## Acting and motion
- Bio kit on every body: Alfred `FEEL_LIGHT`, Batman `FEEL_HEAVY`, Light and Bruce `FEEL_HUMAN`.
- Physics:
  - Batman's cape chain;
  - Alfred's walk-in, using the distance-locked gait;
  - the tea stream, a spreading spill and bouncing droplets;
  - Bakelite shards bursting and bouncing (`burst`);
  - the puppet's pendulum sway, then its gravity drop when the strings release;
  - the grandfather clock's pendulum;
  - the dropped handset swinging on its cord as a damped pendulum;
  - the IV drip;
  - fire flicker, rain, mist, motes and bats.
- Alfred dies across Batman's arms: his body is reclined about the hips and laid crosswise, his head rolls back,
  and his eyes close on a faint smile.
- Twitch table:
  - Alfred and Light stay composed (calm tilts);
  - Batman's rage leaks in E27 and his grief in E40;
  - Light flinches in E35 when he realises it isn't enough.

## Sound (`scripts/lps55_audio.py`)
- No music, beds or room tone. Pauses are digital silence; the hinge measures −120 dB.
- Cues are designed one-shots capped at 0.7 s:
  - **Manor:** thunder (filtered, short), a fire crackle burst, a china clink, clock ticks, the grandfather
    clock's chime.
  - **The note:** pen scratches, the card flip, stamps.
  - **The threat:** a string creak, heartbeats, a flatline tick, the body drop.
  - **Gala and sickroom:** camera shutters, the tea pour and splash, monitor beeps.
  - **The call:** the Bakelite smash, an old double-gong phone bell (pitched bright, so it sits above the
    voice), the handset lift and clatter.
  - **The ending:** breaths, a paper turn, cave drips, a tape stop on the cut "that—".
- Speech-band clarity is at least 12.4 dB in every shot, with the 300 Hz–4 kHz band carved out of the effects
  under words. Master: −14.8 LUFS, −1.9 dBTP.

## Deliverables
- `out/lps_ep55_storyboard_premium.pdf`: 44 rendered frames with camera, motion, background, SFX focus,
  expressions and the design page.
- `out/lps55_sheet.png`: the model sheet (Batman, Alfred front and back, Bruce, Light, a doctor).
- `out/lps_ep55_animatic.mp4`: the board frames timed to the VO, with the final mix.
- Next: the full render (`npx remotion render LpsEp55 out/lps_ep55.mp4 --gl=swangle`), muxed with `out/lps55_mix.wav`.
