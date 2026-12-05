# Script → episode: the shot-planning rules

The goal is **one narration sentence → one shot of 1.5–4.2 s** whose picture shows what the line
says, in the style's grammar. Work through the script top to bottom with these rules.

## Step A: split and time
- Use `timing.json` from `scripts/timing.py`. Each entry is already one shot (`line`, `seconds`).
  Keep its `seconds`.
- Combine two very short lines (< 1.5 s each) into one shot. Split a line over 4.2 s into two shots
  of the same scene (e.g. wide then close).
- Chapter headings in the script (`# Chapter I · …`) become a `chapter` shot of 2–2.4 s. When there
  is a voiceover, the narrator usually says the chapter name: put the card on that line.

## Step B: choose the shot kind from what the line is about

| The line is about… | Shot kind | Notes |
|--------------------|-----------|-------|
| Hook facts in the cold open | `adult` (hero framings), `stage`, `city`, `screen`, `title` | Fast; vary sets; transitions allowed between hook facts |
| "You're a baby…" | `baby` close (angry or tantrum), then wide (happy) | `age: "AGE 0"`, `anger`, label "YOU" |
| Family / who's who | `board` (polaroids) or `kids` wide + `label`s | One label per new person |
| Childhood play, friends | `kids` (wide on the `hill`) | Gestures: wave, hips, cheer; one kid talking |
| Going somewhere, after school, growing up | `kidsWalk` | Tracking shot; 2 kids |
| Childhood comedy / mishap | `kids` medium + `impact` / `anger`, expressions shock/ko/grin | Use the `locked` camera for deadpan |
| Dusk, a mentor, a lesson | `bust` in the `desert`, or `adult` with `set: "dusk"` | `bubble: "Remember that."` for plants |
| "Years pass…" (age skip) | `chapter` → `adult` wide (`office`, `city`, …) | Music swell; label "YOU / age N" |
| Working, building, studying | `adult` office wide (typing) → `screen` → `adult` close (`focused`) | Screen spill on the face |
| Thinking, deciding | `adult` medium, gestures `think` → `open`, expr `thinking` → `bigSmile`, camera `orbit*` | `lean: -0.4` |
| Meeting someone new | `adult` medium (other cast member), `talk: true`, `label` | Put them at `pos` right or left |
| A message, news, a notification | `phone` or `desk` with `notification` | |
| Remembering the past | `desk` with `photo` + `pushIntoPhoto: true` → `memory` | Seamless; the memory comes in on a straight cut automatically |
| Stakes, money, numbers | `bigNumber` (`mood: scifi` or `fire`) | |
| A place, travel, an army route | `map` | from → to labels, 2–4 regions |
| Suspects, enemies, betrayal | `board` with `crossed: true` | Red string connects them |
| A big public moment | `stage` wide → `adult` stage medium → `audience` | `clapAt` |
| War, disaster, loss | `adult` with `set: "fire"`, `pushFast` or `handheld`; `impact`; `title` | Imply it, never animate a fight |
| Futures, tech, space | `adult` `set: "scifi"`, `screen` (wall), `bigNumber` | |
| A rhetorical question, a big statement | `title` (text card) | Keep under 10 words |
| The ending | `adult` iconic pose (`lowAngle`/`craneUp`) → `endCard` | "Not bad for… / So, tell me…" |

## Step C: framing, camera, transition

**Scene coverage**: each scene gets 2–4 shots, typically **wide → medium → close** or
**wide → insert (screen/phone/desk) → close**. Don't use the same framing twice in a row.

**Camera**: if you omit it, each shot kind has a sensible default (e.g. office wide → `dollyRight`,
office medium → `orbitLeft`, stage → `lowAngle`, city → `craneDown`, audience → `handheld`,
board → `pullBack`, kids wide → `locked`). Override by meaning (style bible §5). Don't use the same
camera on more than 2 shots in a row. Use `locked` for comedy timing.

**Transitions** (`in` on the shot that comes AFTER the transition):
- Inside a scene: none (a straight cut).
- New scene, place or time: one motivated transition (style bible §6), at most every ~3 shots.
- `chapter`, `title` and `endCard` shots: `lightSweep`, or `flash` for shock.
- After a fast `whip`, cut straight on the next shot (one whip, not two).
- `zoom` and `iris` can take `at: [x, y]`, the point the transition opens from (e.g. a window).

## Step D: performance (adult shots)
Time keys are in **seconds from the shot start**.
- `expr`: pick the line's emotion. Change it ONCE per shot at the turn of the line, e.g.
  `[{t:0,e:"thinking"},{t:1.7,e:"bigSmile"}]`. Choices: neutral, smile, bigSmile, thinking, focused, confident, surprised.
- `gestures`: talking → `explain` / `present` / `open` / `point`; working → `type`; pondering →
  `think`; greeting → `wave`; listening → `rest`.
- `look`: `camera` for a direct, confident address; `screen` while working; `up` while thinking;
  `away` for sadness or guilt; `audience` on stage; `left` / `right` toward another character.
- `talk: true` when this character is the one speaking the quote; leave it off during narration.
- `lean`: forward (0.4) = engaged or focused; back (−0.5) = thinking or relaxed.

## Step E: overlays
- **First time any person appears** → `{ type: "label", title: "NAME", subtitle: "their role to you" }`.
  It aims at the subject automatically.
- Age jumps → `{ type: "age", text: "Age 8" }`. New place → `{ type: "location", parts: ["Chapter I", "The City", "Age 29"] }`.
- Short spoken quotes (≤ 5 words) → `bubble`. Hits and comedy → `impact` / `anger`.
- At most 2 overlays per shot. Overlays start ~0.3–0.6 s into the shot (default), or set `t`.

## Step F: variety and rhythm check (do this pass every time)
1. Something visibly changes every 2–3 s (cut, transition, gesture, overlay or camera move).
2. No identical kind + framing + set on neighbouring shots.
3. Brightness arc: childhood bright, adult life darker, an emotional low at the darkest point.
4. Each chapter has: a location stamp, a label for each new person, and one close emotional shot.
5. Total seconds = voiceover length (± 0.3 s).

## Worked example (script line → shot)
```
"Then you meet Sam. Sam has done this before."
→ { kind: "adult", who: "mentor", set: "interior", framing: "medium", pos: "right",
    seconds: 3.0, in: "depth", talk: true,
    gestures: [{t:0,g:"explain"},{t:1.8,g:"point"}], expr: "confident",
    line: "Then you meet Sam. Sam has done this before.",
    overlays: [{ type: "label", title: "Sam", subtitle: "your first mentor", t: 0.6 }] }

"And one night, the idea finally lands."
→ { kind: "adult", who: "youAdult", set: "office", framing: "medium", pos: "left", seconds: 3.0,
    gestures: [{t:0,g:"think"},{t:1.9,g:"open"}], expr: [{t:0,e:"thinking"},{t:1.7,e:"bigSmile"}],
    look: [{t:0,dir:"up"},{t:1.6,dir:"camera"}], lean: -0.4, camera: "orbitRight",
    line: "And one night, the idea finally lands." }
```
See `examples/example-founder.ts` for a full 23-shot episode.
