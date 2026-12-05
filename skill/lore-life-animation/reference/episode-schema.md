# Episode schema (complete reference)

The source of truth is `template/src/LoreStyle/episode/types.ts`. `npx tsc --noEmit` catches every
mistake (unknown kind, misspelt field, wrong value). All times are **seconds**.

```ts
import { defineEpisode } from "../LoreStyle/episode/types";

export default defineEpisode({
  id: "MyEpisode",               // composition id: letters, digits, dashes; unique
  title: "What If You Were Born as …?",
  handle: "@yourchannel",        // moving watermark (optional)
  voiceover: "vo/my-episode.mp3",// file in public/ (optional), starts at 0 s
  music: { src: "music/bed.mp3", volume: 0.14 }, // optional, loops, fades out
  captions: false,               // true = burn each shot's `line` as a subtitle
  grain: 0.045,                  // film grain (optional)
  cast: { … },
  shots: [ … ],
});
```
Then add it to `src/episodes/index.ts`. Every episode gets two compositions: `<id>` (the video)
and `<id>-sheet` (the contact sheet).

## cast
```ts
cast: {
  you:      { type: "kid", skin: "light", hair: "#8a4b25", hairStyle: "spiky", shirt: "#3f73c4", freckles: true },
  baby2:    { type: "baby", skin: "brown", hair: "#1a120e", hairStyle: "cowlick" },
  youAdult: { type: "adult", skin: "light", hair: "#8a4b25", hairStyle: "swept", outfit: "blazer",
              jacket: "#2c3654", shirt: "#f1ede4", beard: "none", glasses: false },
}
```
- `kid` / `baby`: `skin` (light | tan | brown | dark), `hair` (hex), `hairStyle`
  (spiky | short | cowlick | bald | puffs), `shirt`, `stripe`, `pants`, `shoes`, `freckles`.
- `adult`: `skin`, `hair`, `hairStyle` (short | swept), `outfit` (blazer | hoodie), `jacket`, `shirt`,
  `eyes`, `beard` (none | stubble), `glasses`.
- A `baby` shot can use any kid cast member (they are drawn as a baby).

## Fields every shot has
| Field | Type | Meaning |
|-------|------|---------|
| `kind` | see below | which shot template |
| `seconds` | number | on-screen length (1.5–4.2; 2–3 typical) |
| `line` | string | the narration this shot covers (shown on the contact sheet; becomes a subtitle if `captions`) |
| `in` | transition | transition FROM the previous shot: `"cut"` (default), `"whip"`, `"zoom"`, `"iris"`, `"wipe"`, `"lightSweep"`, `"depth"`, `"push"`, `"flash"`, or `{ type, dir: 1/-1, at: [x,y], seconds }` |
| `camera` | preset or object | `"locked" "push" "pushFast" "pullBack" "dollyLeft" "dollyRight" "orbitLeft" "orbitRight" "craneDown" "craneUp" "lowAngle" "highAngle" "handheld"`, or `{ preset, strength: 0.5–2, handheld: 0–1, keys: [{t, x, y, z, orbit, tilt, roll, ease}] }` |
| `overlays` | array | see Overlays |
| `sfx` | array | `[{ src: "sfx/whoosh.mp3", t: 0, volume: 0.6 }]` (files in public/) |

Text cards (`chapter`, `title`, `endCard`, `bigNumber`) ignore `camera`.

## Shot kinds

### Text and structure
| kind | Fields | Picture |
|------|--------|---------|
| `chapter` | `kicker` ("Prologue", "Chapter I"), `title`, `emblemColor?` | Black card, glowing emblem, gothic title, embers |
| `title` | `text`, `sub?`, `mood?` | Words rise in one by one; small caps subtitle |
| `bigNumber` | `value`, `label?`, `prefix?`, `suffix?`, `mood?` | A number counts up, label underneath |
| `endCard` | `text` ("Not bad for…"), `question?` ("So, tell me…") | Closing card |

### Childhood
| kind | Fields | Picture |
|------|--------|---------|
| `baby` | `who`, `framing?` (wide \| close), `expression?`, `motion?`, `gesture?` | Night nursery. Wide: baby in crib reaching for a swinging mobile. Close: tantrum (default angry) |
| `kids` | `kids: KidInShot[]` (wide: 1–5, medium: 1–3), `set?` (hill \| desert), `framing?` (wide \| medium) | Bright hill (or dusk desert); wide = small group on the crest, medium = bigger kids on the slope |
| `kidsWalk` | `kids: KidInShot[]` (1–3) | Tracking shot along a park path (no foot skating) |

`KidInShot` = `{ who, expression?, gesture?, gestureAt?, motion?, talking?, look? }`
- expression: happy | grin | neutral | angry | shock | sad | ko
- gesture: none | wave | cheer | point | fist | hips | shrug (blends in at `gestureAt` seconds)
- motion: idle | walk | run | jump | tantrum | talk
- look: −1 (left) … 1 (right)

### Adult life
| kind | Fields | Picture |
|------|--------|---------|
| `adult` | `who`, `set`, `framing?` (wide \| medium \| close), `pos?` (left \| center \| right), `expr?`, `gestures?`, `look?`, `lean?`, `talk?`, `rim?`, `spill?` | The performer rig in a set. **Main workhorse** |
| `bust` | `set` (desert \| bedroom \| hill \| mood), `framing?` (medium \| close), `who?`, `talking?`, `hat?`, `nameTape?`, `beard?` (none \| stubble \| full), `skin?`, `hair?`, `jacket?`, `shirt?` | Older chest-up puppet (good for soldiers, mentors, side characters: beret, name tape, full beard) |
| `city` | `windowAt?: [x,y]` | Night skyline; crane down toward one lit window |
| `screen` | `device?` (laptop \| wall), `content?` (code \| dashboard \| codeThenDashboard), `title?` | 3D laptop with live code then a dashboard (cursor clicks Deploy, toast), or a stage LED wall |
| `phone` | `title?`, `body?` | Phone close-up waking with a notification |
| `desk` | `photo?: KidInShot[]`, `pushIntoPhoto?`, `notification?: {title, body}` | Night desk: framed living photo of the kids, phone lighting up, steaming mug. With `pushIntoPhoto` the camera flies into the photo |
| `memory` | `kids?`, `ageTag?` | Warm-graded flashback on the hill. Directly after a `desk` with `pushIntoPhoto` it continues the photo seamlessly (kids default to the photo's kids) |
| `stage` | `who`, `screenTitle?`, `clapAt?` | Wide launch stage from a high angle: presenter at a podium, LED wall, beams, audience with phones |
| `audience` | `clapAt?`, `phones?` (0–1) | Handheld audience reaction, clapping |
| `map` | `from {x,y,label}`, `to {x,y,label}`, `regions? [{x,y,label}]`, `legend?` | Parchment map; a route draws from → to (coordinates in the 1920×1080 frame) |
| `board` | `items: [{caption, who?, crossed?}]` (≤ 4), `note?` | Cork board with polaroids (drawn from the cast), red string, a red X on crossed ones |

**`adult` details**
- `set`:
  - a place: `office` | `stage` | `desert` | `hill` | `bedroom` | `city`
  - or a mood backdrop: `day` | `dusk` | `night` | `interior` | `fire` | `scifi`
- `framing`:
  - `wide`: in the office, a desk with a laptop and typing by default; elsewhere a medium-wide
  - `medium`: chest-up with gestures
  - `close`: face
- `expr`: one name, or keys `[{t, e}]`. Names: neutral | smile | bigSmile | thinking | focused | confident | surprised.
- `gestures`: one name, or `[{t, g}]`. Names: rest | type | present | explain | think | point | open | wave.
- `look`: one direction, or `[{t, dir}]`. Directions: camera | left | right | up | down | screen | audience | away.
- `talk`: `true` (whole shot) or `[[startSec, endSec], …]`.
- `lean`: −1 (back) … 1 (forward).
- `rim`, `spill`: override the light colours (hex). The defaults come from the set.

## Overlays
```ts
overlays: [
  { type: "label", title: "Sam", subtitle: "your first mentor", t: 0.6 },          // arrow aims at the subject
  { type: "label", title: "Birthmarks", at: [200, 260], to: [[700, 480], [820, 520]] },
  { type: "age", text: "Age 8" },                    // white pill, top centre (or at: [x,y])
  { type: "location", parts: ["Chapter I", "The City", "Age 29"] },
  { type: "bubble", text: "Remember that.", tail: "subject" },
  { type: "impact", at: [1240, 420], t: 0.5 },
  { type: "anger", t: 0.6 },                          // next to the subject's head
  { type: "caption", text: "3:07 a.m." },             // lower-third line
]
```
- `t` = the start time in seconds into the shot (defaults 0.3–0.5).
- Points are `[x, y]` in the 1920×1080 frame, or `"subject"` (the main character's head).
- `label.at` defaults to the side of the frame opposite the subject.

## Timing rules the engine applies
- Shot i starts at `round(sum of earlier seconds × 30)`, so it stays locked to the voiceover.
- Transitions are centred on the cut (half before, half after) and capped at 60 % of the shorter shot.
- A `memory` right after a `desk` with `pushIntoPhoto` always comes in on a straight cut (so it's seamless).
- The first shot never has a transition.
