# Story format (write or fix the script)

Every reference video is the same machine with a different life plugged in. Use it when the
user only has a topic, or to tighten their script. **Pace: 154 words/min**, so 1,500 words ≈ 10 min,
600 words ≈ 4 min and 150 words ≈ 1 min (a short or sampler).

Write in **second person, present tense** ("You're born in…", "You freeze."). It's a life
lived, not a wiki read. Write one sentence per visual beat, mostly 6–16 words. A sentence over
~20 words becomes two shots.

## The machine

### 0. Cold open (0:00–0:15, ~40 words)
> If you were born as **[NAME]**, you'd **[biggest feat]**. Then **[stranger feat]**. Then **[darkest feat]**.
> And **[ironic twist about how it ends / who betrays you]**.

Visual: three fast adult hero shots (one per feat), then a title card or a hard cut.

### Reset line (~0:13, ~20 words)
> But right now, you're a baby **[in PLACE]**. No **[iconic item]**, no **[iconic item]**, not even a **[iconic item]**.

Visual: chibi baby close-up, `AGE 0` tag, anger mark, and optionally a crying SFX.

### Prologue: [childhood title] (9–20 % of the runtime)
- The family in 3 quick facts (mom, dad, siblings): portraits, polaroids or a board.
- **Plant #1**: a small detail + "Remember that." / "Hold that thought."
- 2–3 childhood episodes, each ending on a snappy aside ("Cute, right?", "Not this year, kid.").
  Put a comedy beat every 20–30 s.
- The event that sets the course (a recruiter, a loss, a betrayal, a discovery).
- **Age skip**: "Years pass, and the [cute kid]? Gone." The visual switches from chibi to adult and the music swells.

### Chapters I–IX (one per major arc)
Name each one `I · [Place or Event]`. Per chapter:
1. A location stamp shot (where + when).
2. Who matters here: a label + arrow on each new person ("NAME / their role to you").
3. The turn: what goes wrong. Keep the action **implied**: silhouette, flash, newspaper, map or board.
4. One emotional line on a close shot.

Put the engagement beat (a "Who should be born next?" poll or a subscribe line) at ~40 % of the
runtime, at the end of a chapter. Pay off Plant #1 in the last two chapters.

### Close (~50 words)
> Not bad for **[the baby from the reset line]**. You **[loss]**, **[loss]**, and **[final act]**.
> So, tell me, would you still **[the defining choice]**?

Visual: the adult in their most iconic pose, then an `endCard` with the "Not bad for…" line and the question.

## Script file format for the tools
Plain text or markdown. `scripts/timing.py`:
- splits it into sentences
- ignores lines starting with `#` (headings) and anything inside `[square brackets]`

Use brackets for visual notes, e.g. `[desk, phone lights up]`. Put a chapter break on its own
line as `# Chapter I · The City` (it becomes a `chapter` shot suggestion).

```
# Cold open
If you were born as a startup founder, you'd write your first app at three a.m.
Then watch it break in front of a thousand people. [stage, screen glitch]
...
# Prologue · The Kid on the Hill
But right now, you're a baby. No laptop, no Wi-Fi, not even a name.
```

## Titles, description, thumbnail
- Titles: `What If You Were Born as [Name]?` · `Live [Name]'s Entire Life in [N] Minutes` · `[Name]'s Whole Life, But It's Yours`.
- Description: the hook (2–3 sentences), keywords, a question for comments, chapter timestamps, sources, and
  "All illustrations, animation and music are original." For characters owned by someone
  else, also add an unofficial fan-work line (see `originality.md`).
- Thumbnail: the chibi baby (left, light background, "AGE 0"), a slanted white divider, and the adult
  (right, dark, rim-lit) with a 2-word red hook. You can make it from two stills of the video.
