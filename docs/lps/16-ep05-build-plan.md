# LPS-EP05 · "Could Jotaro Kujo Win Squid Game?" · plan and build

This episode is #5 from the JoJo-style topic list. It is modelled on Polystick's two newest JoJo Shorts:

- **"Could DIO's Time Stop Rob Fort Knox?"** (`jYgO8DYCwrg`): an anime power against a real-world system.
- **"Could Jotaro Kujo Beat SCP 173?"** (`TnQEiiplOco`): an anime power against a rule-bound monster.

Its storytelling is from `blender/lps/ep05_board_meta.json`.

## Story spine (11 lines, 211 words, 62.9 s)

| Line | Beat | What happens |
| --- | --- | --- |
| L1 | Hook | Spoken over a cold open on the ending, as in the Fort Knox video. |
| L2 | Stakes | 456 players, 6 games, ₩45.6 billion. |
| L3 | Power | Star Platinum: precision A (catches a bullet between two fingers), and time stop. |
| L4–L6 | Three runs | Each game is broken in seconds. A viewer gag, "like you peeling a sticker off in one go", lands at about 45%. |
| L7 | Hinge | "But game four is marbles." It's 5 words, at 60% of the runtime. |
| L8–L10 | Choice and twist | A partner game where only one leaves. Jotaro gives away his marbles, and the old man turns out to be the creator. |
| L11 | Open loop | One last time stop; the line is cut off at "is…", followed by the To Be Continued arrow. |

## JoJo devices

| Device | Where |
| --- | --- |
| Cold open on the aftermath | J01; the last shot loops back to it |
| Stand stat card (manga canon) | When Star Platinum is introduced |
| ZA WARUDO burst | J09 and J37 |
| Time stop | A 3-frame colour invert, then a grey world with a shockwave sphere. The music bed dips by 14 dB while time is stopped. |
| ゴゴゴ "menacing" letters | On every threat |
| Sepia flashback | Grandpa Joseph |
| To Be Continued ⇦ | The arrow, over a sepia freeze, on the cut-off last line |

## Build

### Looks and poses

New looks in `src/Lps/design.ts`, with their parts in `Character.tsx` and `face.ts`:

- **Jotaro:** a cap fused into his hair (`jojoCap`), a gold chain, a high collar and a long coat.
- **Star Platinum:** a flowing mane (`flow` hair), a scarf, gold shoulder guards (`pauldrons`), a headband and a belt. He floats 15 cm above the ground, and the camera targets account for that.
- **The doll:** a bob haircut with buns (`bob` hair). She is 5.2 m tall.
- **Guards:** masks drawn by `drawSymbolMask`, in ○, △ and □ variants.
- **Others:** players, the old man (001), and Joseph, who appears in the sepia flashback.

New poses in `src/LpsEp02/motion.ts`:

| Pose | Used for |
| --- | --- |
| `cap_tip`, `jojo_point` | Jotaro |
| `sp_guard`, `sp_punch_l` / `sp_punch_r`, `sp_catch`, `sp_pull`, `sp_needle` | Star Platinum |
| `kneel_give`, `kneel_watch` | The marbles game |
| `at_ease` | Guards |
| `doll_stand` | The doll |
| `fall_back` | The tug-of-war fall |

### Sets

All five arenas are in `src/LpsEp05/sets05.tsx`:

- **`rlgl`:** a field with painted-sky walls, a sand floor, the tree, a crowd of 40+ low-poly extras, and the caught bullet.
- **`playhall`:** a pastel playground hall with the glass piggy bank full of prize money. The candy tin uses a canvas umbrella stamp, and the cut line glows as it's traced.
- **`tug`:** two towers over a dark drop, a rope that slides, and opponents falling.
- **`alley`:** a dusk village alley; ten marbles slide across.
- **`creator`:** a dark room with a bed and a monitor wall showing every game.
- **`sticker`:** the viewer gag at a desk.

### Storyboard and timing

- Source: `blender/lps/ep05_storyboard_src.py`.
- 40 shots in six linked clips, with a mean shot length of 1.58 s.
- The premium board is built by `blender/lps/storyboard_premium.py`. It puts a real rendered frame on every panel and adds a cover with the cast, the story spine and the clip timeline. Print it with `scripts/html2pdf.cjs … --css-page`.

### Sound

- `public/lps05/mix_overrides.json` sets the time-stop dips and trims the effects in J20 by 5 dB.
- The mix measures −14.9 LUFS.
- Voice clarity per shot: the speech band is at least 12.5 dB everywhere (median 20.6 dB).

## QA

The first round of stills on all 40 shots found seven problems, all fixed:

| Shots | Problem | Fix |
| --- | --- | --- |
| J01, J14 | The camera faced away from the doll | Turned the camera round |
| J08 | No bullet between the fingers | Added the bullet; the camera now allows for Star Platinum's float |
| J26 | Framed Jotaro's hand instead of the marbles | Retargeted the camera onto the marbles |
| J38 | Jotaro walked out of frame | Retargeted the camera onto Jotaro |
| J38 | The creator's room was too dark | Raised the room's light |
| J18 | The candy cut line was too faint | Made it brighter |
| J09 | The ZA WARUDO burst covered Star Platinum's face | Moved the burst up |

## Final render QA

Frame by frame, every flagged spike is deliberate: the two time-stop colour flashes (J10, J37) and the To Be Continued arrow (J40).

The first full render had frozen holds in J10, J14, J15 and J20. Each got a slow camera push or drift. One more appeared in J06 after the lighting change; I re-rendered just that shot with a push and spliced it in frame-accurately, so the video is still exactly 1,891 frames.

The first render was also too bright in the pastel arenas (L* 84–90) and too dark in the creator's room (L* 6–8). After rebalancing:

| Measure | EP05 | Channel |
| --- | --- | --- |
| Mean L* | 57.9 | 41 |
| Shadows (p5) | 19 | 12 |
| Highlights (p95) | 85 | 82 |

The brightness is deliberate: it's Squid Game's pastel daylight look. The creator's room is readable again under the grey time-stop filter.

Loudness is −14.9 LUFS.
