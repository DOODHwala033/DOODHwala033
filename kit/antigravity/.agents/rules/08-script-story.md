---
trigger: model_decision
description: "Apply when writing, polishing or splitting a narration script, planning beats/clips, or writing the storyboard's story spine and PDF cover (board meta)."
---

# Script and story structure

The user usually supplies a polished script plus a character sheet. **Keep their words exactly.** Split the script into
one sentence group per line in `public/lpsNN/script.txt`; each line becomes one story beat. Write a script only when asked.

## The retention arc (EP54–EP57)

curiosity → anticipation → false security → unexpected danger → payoff → debate.

| Line | Beat | EP57 example |
|---|---|---|
| L1 | **Hook:** the title question, word for word, with frame 0 already showing the threat | "Could Daredevil survive a monster that kills anyone who sees its face?" |
| L2–L4 | **Threat:** name it, three concrete facts, **one rule**, then escalate the rule | "Even a single photograph is enough." |
| L5 | **Plant:** the hero's one unique trait, which seems to beat the rule | "He's blind." |
| L6–L7 | **False security:** the hero acts on it while everyone else does the opposite | |
| L8 | **Turn:** "But there's one problem nobody considered." | |
| L9 | **Rule of three:** three sensory details | "The scraping claws. The trembling breath. The quiet sobbing." |
| L10–L12 | **Unexpected danger:** the trigger; the hero is overwhelmed | |
| L13 | **Hinge:** "But then" and about 0.95 s of silence | |
| L14 | **Payoff:** the threat does something unexpected; the hero wins without fighting | |
| L15–L17 | **Twist and loop:** the rule breaks from the other side; the last line is cut before its final word and loops to frame 0 | "...what happens when he faces" |

## Writing rules

- About 3 words per second: 180–220 words for 60–70 s. Present tense, concrete nouns the animator can draw, and specific
  numbers (eight feet, 23 days, 0 punches).
- One impossible rule per threat, planted early, exploited in the payoff, and broken in the twist.
- "But" starts every turn. There is no "imagine" and no question except the title (and the open loop).
- Each line names one picture. If a line can't be drawn, rewrite the picture, not the words.

## Board meta (the PDF cover): `blender/lps/epNN_board_meta.json`

| Field | Content |
|---|---|
| `title`, `code` | the title, and the code "EPNN · InkRush" |
| `logline` | 3–4 sentences |
| `format` | 9:16 Short · resolution · voice + speed + overrides · caption style · shot count and length · loop note |
| `clips` | `{ "1": ["HOOK", "#hex"], ... }`: one name and a **dark enough** colour per clip (white text sits on it) |
| `beats` | `{ "1": "HOOK: ...", ... }`: one per script line |
| `devices` | `[name, how it's used, with shot ids]`: frame-0 hook, the planted rule, false security, the silent hinge, an open loop, ... |
| `design` | `[label, description]`: the worn-wardrobe rule, each character, each set |
| `sfx_focus` | `{ shot: "sound" }` |
| `twitch` | `{ shot: "char sharp/calm" }` |

The cover lists the clip count automatically. A story spine of more than 13 lines switches to a compact table.
