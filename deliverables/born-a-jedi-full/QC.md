# Born a Jedi: full film, QC report

**File:** `BornAJedi_Full.mp4`
- 1920×1080, 24 fps, 2088 frames (87.0 s)
- H.264 CRF 17 with AAC 192 kbps at 48 kHz
- Mix: −14.1 LUFS integrated, −1.0 dBFS peak

## How the cut is built

| Part | Frames | Source |
|---|---|---|
| Cold open | 0–239 | The approved 10 s clip (v5), reused frame for frame (video only) |
| Chapters 2–7 | 240–2087 | `BornAJediFull` composition, rendered with `--frames=240-2087` |
| Sound | 0–2087 | One mix for the whole film: narration + synthesised score + SFX |

The cold open was re-voiced along with the rest. One narrator then runs through the 10 s join, which keeps the voice from changing there.

## Link check: every hand-off is motivated (no cold cuts between chapters)

| Join | Frame | Link |
|---|---|---|
| 1 → 2A | 240 | Same shot continues: the camera tilts up the raised blade into the sky |
| 2A → 2B | 300 | Match on movement: the ship streak crosses left→right, and the ship lands left→right |
| 2D → 3A | 624 | Match cut: the kid's eye glint becomes the star on the holo-table |
| 3A → 3B | 696 | Red flood wipe (fully covers on the cut frame only) |
| 3B → 4A | 828 | Near blast: the fireball grows over the front; local flash peaks 1 f on the cut |
| 4A → 4B | 960 | Cut on action: the dark warrior's coil releases into the clash |
| 4C → 5A | 1236 | Eyelids close at 33 and open at 45 (shut for 2 f) |
| 5C → 6A | 1524 | Match on the sun: the sphere rises from the kid's palm, the camera tilts up to the temple sun, and it becomes the dawn sun |
| 6C → 7A | 1872 | Match on the rolling sphere: the sphere rolls out of 6C and into the nursery |
| 7A → 7B | 2004 | Frozen last frame under the title, then fade |

## Pass 1: automatic flags (`scripts/frame_qc.py`) on the first assembly

| Flag | Frames | Verdict | Action |
|---|---|---|---|
| WASHOUT | 300–304 | Cut into the bright Dustfall haze. That is the set's own sky, not a flash | Kept |
| EDGE_GAP | 637–642 | The pull-back in 3A reveals the dark war-room wall at the left | Kept (set, not a gap) |
| WASHOUT | 695–698 | The red flood wipe | Kept: it covers fully on one frame only |
| WASHOUT / POP / EDGE_GAP | 828–836 | The blast flash greyed the whole 4A frame for 4 f | **Fixed:** smaller radius, peak 0.85, gone by f+4 |
| BLANK | 972–1031 | The hilt insert was too dark to read | **Fixed:** floor lit, falloff and vignette eased, background sharper |
| EDGE_GAP | 2085–2087 | The final fade to black | Kept (intended end) |

## Pass 3: QC on the final file after the fixes

The flags left are WASHOUT 300–304 (the set's sky), EDGE_GAP 637–642 (the war-room wall), WASHOUT 695–698 (the red wipe), EDGE_GAP 828–833 (the Ashfall set's dark, vignetted left wall, and the flash is gone by f831) and EDGE_GAP 2085–2087 (the end fade). All are intended. BLANK, POP and the 4A washout are gone.

## Pass 2: every frame read by eye (stride-2 sheets plus full-size sheets at every flag)

| # | Where | Problem | Fix |
|---|---|---|---|
| 1 | 4B clash, f960–971 | The fighters were bunched. The Master stood inside your silhouette, and his green blade seemed to come out of the dark warrior's back. A smear left a green "flag" on f960 | Restaged: you hold back at the left, the Master steps past you, and the dark warrior is set wider. The Master's blade rises to meet the red one. The spark and local flash sit on the actual blade bind. Smear removed |
| 2 | 4B insert, f972–1031 | The Master's empty cloak read as a tent or cone | Redrawn as cloth slumping from a tall fold into a wide, low pile, with a folded hood, fold lines and a warm rim light |
| 3 | T5, f822–827 | The near blast was a symmetric star with a disc, which read as a cartoon sun | Lumpy layered fireball: smoke rim, flame body, hot core, flying debris; the shape re-randomises every 2 frames |
| 4 | 7A, f1972–2010 | At the end of the 3× dolly the eye glint grew into a large "X" over the baby's eye | Epilogue glint drawn at 0.42× and upright, so it stays a catch-light. The cold-open glint is unchanged |
| 5 | 5A, f1268–1330 | "YOUR APPRENTICE" was white type on a pale sky | Soft dark shade behind the label |

Checked and clean:
- **Body parts:** no floating heads or hands, and every limb stays attached to its sleeve.
- **Props:** every saber hilt sits in a hand, apart from the deliberate drop in 4B and the throw-and-catch in 6C. The sphere stays in contact with the palm on the hand-off in 5C.
- **Labels:** no label sits over a face; the AGE tags sit above the heads.
- **Fades:** the only fades are the intended ones (the 6B dissolve into light and the end fade).

## Continuity

| Element | Rule | How it holds |
|---|---|---|
| Blade colour | Blue = you, green = Master, red = dark | Holds in every shot. In 4C it drifts blue→violet→red and back on the choice |
| Ages | 0 → 30 → 33 → 45 → 82 | Each age is tagged once, on its first appearance. The costume changes (YOU_30/45/82) match the tags |
| Screen direction | You enter and face right through Ch2–5 | The dark warrior is always mirrored (faces left) |
| The sphere | Planted in the nursery (cold open) | Passed on in 5C, dropped in 6B, rolls out in 6C, comes to rest in the nursery in 7A (full circle) |

## Known limits

- **Voice:** the narration is local TTS (Kokoro `am_michael`). The ElevenLabs credits ran out and the Gemini key was refused. It is clear and consistent but flatter than a studio read.
- **Score and SFX:** synthesised in code (`scripts/score_full.py`), not generated. The clip's two ElevenLabs SFX (trial chime and ignition) are reused.
- **Rendering:** 1848 new frames render in about 16 min with 3 workers on software WebGL.
