# EP58 · "Could Columbo Catch Hannibal Without Ever Meeting Him?" · build plan

47 shots in twelve clips, 72.8 s, 1080×1920, 30 fps. Open loop: "Which makes you wonder..." cuts back into the frame-0
face-off.

**Story rule:** two worlds. Hannibal's world is warm candlelight and elegance; Columbo's is flat grey daylight and rain.
The little grey man never enters the warm world: he questions guests on their porches, writes from his desk, and stands
outside in the rain.

**Style reference:** Polystick (Low Poly Stick), "Could Patrick Jane Catch Jeff the Killer?". The study is in
`24-reference-polystick-study.md`. What EP58 copies:
- the split-screen face-off on frame 0;
- busy, colourful sets with floor clutter;
- background people in the rooms;
- lifted shadows;
- sepia memories;
- full-body acting.

## Voiceover
- Script: `public/lps58/script.txt` (35 lines, 217 words, the user's words exactly).
- Voice: Kokoro `am_michael` at 1.34×. Gaps tightened to 0.2 s (0.38 s before "But") with the new optional arguments
  of `lps02_vo_tighten.py`.
- Pauses (`scripts/lps58_vo_hinge.py`):
  - 0.45 s at the turn;
  - 0.6 s after "Why?";
  - 0.5 s before "Hannibal waited" and 0.6 s before "The candles burned lower";
  - **1.0 s before "The chair stayed empty."** (the script's preserved pause);
  - 0.5 s after it, before "Instead, a letter arrived";
  - 0.45 s before the contradiction, 0.55 s before "But Columbo wasn't there", 0.5 s before the open loop.
- Overrides:

  | Word | Override |
  |---|---|
  | Columbo | `/kəlˈʌmboʊ/` |
  | Hannibal | `/hˈænɪbəl/` |
  | Lecter | `/lˈɛktɚ/` |
  | could | `/kˈʊd/` (Kokoro reduced "he could use" to "he'd use") |

- Whisper check: word for word ("guests'" and "guest's" sound the same).
- WORD POP keyword colours:

  | Colour | Words |
  |---|---|
  | Raincoat gold | Columbo |
  | Wine red | Hannibal |
  | Orange | food words |
  | Green | guests |
  | Paper blue | letters, questions |
  | Grey | chair, empty |
  | Violet | reading |
  | Police blue | police, judge, bars, rain |
  | Yellow | one, two, why |

## Sets (`src/LpsEp58/sets58.tsx`)

| Set | Floor / walls | Elements | Light and feeling |
|---|---|---|---|
| Dining (Hannibal's world) | herringbone parquet / burgundy damask over oak wainscot, coffered ceiling | the long table with white cloth and runner, ten settings (gold charger, the dish, crystal, silver cutlery, napkin), cloches, rose petals, three candelabras that **burn down** across H30–H33, the lit crystal chandelier, the fire, a portrait, the sideboard with decanters, the double door, the grandfather clock (the minutes creep), the writing desk (green lamp, inkwell, the invitation with a wax seal, the reply stack that grows), rain windows; from H28 **only two places set** and the candelabras step aside to clear the aisle to the empty chair; police red and blue from H42 | warm candlelight; calm luxury, then dread |
| Street (Columbo's world) | wet asphalt with puddles and rain rings, kerb, sidewalk with wet leaves | Hannibal's cream townhouse with warm windows, lanterns and steps; red-brick neighbours with awnings; lamp post, blue mailbox, red hydrant, newspaper box, bin, bare tree; Columbo's old convertible; 260 falling rain streaks; mist; two police cars with flashing bars from H42 | flat grey overcast; small, ordinary |
| Porch (different guests, different nights) | lawn with autumn leaves, concrete path | clapboard house that changes colour per guest (white with blue door at night, blue with red door by day, yellow with green door at night), porch deck, columns, balusters, steps, porch light, shutters, flower boxes, rocking chair, potted plants, doormat, picket fence and gate, mailbox, maple; a starry purple night sky (the reference's night palette) | the reference's suburban look |
| Office (squad room) | lino / green-grey walls, tile ceiling with fluorescent fixtures | Columbo's steel desk (typewriter, letters, the ashtray with a smoking cigar, coffee with steam, green lamp, folders), **the corkboard** (four guest photos, statements, red string; the letters pinned up at H40 with the contradiction ringed in red), blinds over rain, filing cabinets, coat rack with a raincoat, water cooler, clock, two more desks, papers on the floor | flat office light |
| Cell (the visiting room) | concrete / cinder block | the glass partition with counter, posts and handsets; Hannibal's bolted steel chair; a door with wire glass; **one empty visitor chair**; fluorescent tubes (one flickers), floor scuffs | harsh flat light |

## Cast (worn wardrobe)
- **Columbo** (1.68 m): hunched, messy dark hair, the gentle squint (left lid 0.32, right 0.5).
  - Wardrobe: the beige raincoat (`coat` wear, panels swing with the legs) over a wrinkled brown-grey suit, white shirt
    and loosened tie.
  - The cigar (new prop) between index and middle finger: `pen` grip, smouldering tip, ash cap.
- **Hannibal** (1.80 m): slicked hair, maroon eyes, a charcoal `suit3` three-piece with waistcoat, burgundy silk tie and
  gold watch. Hands steepled (`explain` grips). `FEEL_HEAVY` springs make him deliberate.
- **Guests** (six): a tailcoat with a white waistcoat and bow tie; a navy suit with glasses; and two evening gowns.
  - The gown is a **new `gown` wear**: fitted bodice to the bust, thin straps, a gold sash, floor-length overlapping
    satin panels with soft folds; arms bare. One gown is emerald with a blond bob, the other wine red with a braid.
  - Two more guests are variants: a dark-haired man with glasses, and a woman in violet with a ponytail.
- **Others:** five police officers (cop variants) and two pedestrians.

## Animation and hands
- **Guests laugh:** shoulder bounces on each guest's own phase. Glasses rise for toasts. A guest chews with her eyes
  closing.
- **Hannibal:**
  - plates with tiny exact wrist moves;
  - watches with his eyes travelling guest to guest while the head barely follows;
  - nods slowly while listening;
  - pours in an arc;
  - lowers the note;
  - presses the wax seal;
  - squares the cutlery;
  - writes in small pen loops, and **the pen stops dead** at the contradiction (with a sharp head twitch);
  - turns his head to the door through a spring when the police arrive.
- **Columbo:**
  - the cigar rolls in his fingers;
  - fingertips rub his brow when he thinks;
  - walks past the townhouse without looking (gait at 1.15 m/s, coat panels swinging);
  - types with two fingers pecking in turn;
  - a finger rises for "just one more thing";
  - reads the board;
  - **turns from the board to camera through a spring** (175°) with the letter;
  - relights the cigar in the rain.
- **Police:** step in through the door and stop. Pedestrians hurry through the rain.
- **The split screen:** frame 0 renders two `SceneView` panes, the street on top and the dining room below.
- **Sepia memories:** H22–H24 use a CSS sepia grade. H23 and H24 **repeat the camera angle of H07** (the clue).

## Sound
`scripts/lps58_audio.py` contains EP58 cues:
- the rain;
- glass clinks, porcelain, cutlery;
- a match strike, footsteps in puddles, the doorbell, the door;
- paper, the wax seal, the typewriter, the pen;
- the clock ticks during the wait;
- **dead silence before the empty chair**;
- a siren and boots;
- a fluorescent tick.

The rules are unchanged: one-shots only, nothing under the words, −14.8 LUFS.
