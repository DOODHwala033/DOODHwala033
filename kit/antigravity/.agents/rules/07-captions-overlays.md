---
trigger: model_decision
description: "Apply when working on captions, keyword colours, on-screen titles, stamps, labels, tags and other 2D overlays."
---

# Captions and overlays

## Captions: WORD POP is the channel style

- Render the captions with `<StyledCaption style={captionStyle} words={WORDS} f={f} fps={FPS} w={width} h={height}
  keywords={KEYWORDS} accent="#..." />`, outside the canvas, in `src/Lps/captionStyles.tsx`. The default is
  `DEFAULT_CAPTION_STYLE = "pop"`: white caps with three words per chunk, and the word being spoken pops in a coloured box.
- **`KEYWORDS`** (per episode, lowercase word → colour): the hero's names in the hero colour, the threat's in the threat
  colour, plus one colour each for the episode's themes (seeing, hearing). Numbers are yellow `#FFE45C`. Include the
  possessive forms ("daredevil's").
- The other styles (`classic`, `cinema`, `comic`, `hud`, `karaoke`, `impact`) can be picked per render with the
  `captionStyle` prop. Don't change the default unless the user asks.
- Captions sit in the lower-middle third. Never cover a face or a key prop: move the overlay or reframe instead.

## Overlays (`src/LpsEpNN/overlays.tsx`)

- `Overlays({ shot, lf, len, w, h })` is a switch on the shot id. Every overlay is a pure function of `lf`.
- **Kit pieces** (copy them from EP57 or EP56):

  | Piece | What it does |
  |---|---|
  | `popK(lf, at)` | an overshoot scale-in |
  | `Stamp` | a rotated bordered stamp: "0 PUNCHES", "LEVEL 4" |
  | `Label` | a white sticker card |
  | `Tag` | a number + text tag: "SCP-096 · EUCLID" |
  | `Slam` | a giant word that slams in and settles: "BLIND." |
  | Ruler | the 8 FT height ruler |
  | Black cut | full black for N frames |
  | Static bars | noise in the senses world |

- **Frame-0 title:** "HERO vs THREAT" in the two characters' colours, Montserrat/Inter 800 with a thick black stroke.
  It sits on the first shot for about 1.5 s.
- Overlays emphasise one fact per beat (a number, a rule, a verdict). There are about 6–8 in the whole episode; not every
  shot gets one.
- Finish with a soft vignette: a radial gradient from 60% transparent to 0.25 black at the edges.
