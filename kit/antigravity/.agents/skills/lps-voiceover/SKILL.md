---
name: lps-voiceover
description: Generate and verify the narration for an LPS episode (Kokoro am_michael with pronunciation overrides, gap tightening, suspense pauses, Whisper word-for-word check, word timings). Use for any voiceover, pronunciation or pause task.
---

# Voiceover

Python runs from the project venv. On macOS and Linux use `PY=.venv/bin/python`; on Windows use `.venv\Scripts\python`.
Rules: `.agents/rules/06-voice-sound.md`.

## Steps

1. **TTS text with overrides.** Copy `public/lpsNN/script.txt` to `out/lpsNN_tts.txt`, then add `[Word](/IPA/)` for every
   name, acronym, number and unusual word. Example files: `examples/voice/lps55_tts.txt`, `lps56_tts.txt`,
   `lps57_tts.txt`.
   - Replace the longest form first (Daredevil's before Daredevil). If you script the replacement, use a negative
     lookbehind or lookahead so a word is never wrapped twice.
   - Spell numbers the way they should be said: `[096](/zˈɪɹoʊ nˈaɪnti sˈɪks/)`, and "Eight feet".
2. **Generate:**
   ```bash
   mkdir -p out
   $PY scripts/kokoro_tts.py out/lpsNN_tts.txt out/lpsNN_vo --voice am_michael --speed 1.3
   ```
3. **Tighten** the gaps between lines. This writes `public/lpsNN/voice.wav` and `voiceover.json`:
   ```bash
   $PY scripts/lps02_vo_tighten.py out/lpsNN_vo public/lpsNN
   ```
4. **Suspense pauses.** Edit `scripts/lpsNN_vo_hinge.py`: the `targets` dict maps the first words after a pause (found
   with `find([...])`) to the gap in seconds. Typical values:

   | Where | Gap |
   |---|---|
   | after the hero reveal | 0.5 s |
   | before each "But..." turn | 0.45 s |
   | **the hinge**, before the payoff line | **0.95 s** |

   Then run it:
   ```bash
   $PY scripts/lpsNN_vo_hinge.py public/lpsNN
   ```
   Run the hinge script only once per fresh voice. It inserts silence each time it runs, so re-run from step 3 if you
   need to change it.
5. **Verify word for word:**
   ```bash
   WHISPER_MODEL=small.en node scripts/transcribe.mjs public/lpsNN/voice.wav     # writes public/lpsNN/voice.json
   # Windows PowerShell:  $env:WHISPER_MODEL="small.en"; node scripts/transcribe.mjs public/lpsNN/voice.wav
   ```
   Compare its words with `script.txt`, ignoring case and punctuation. Fix any misheard word with a better override,
   then go back to step 2. Delete `public/lpsNN/voice.json` afterwards: the timings come from Kokoro's
   `voiceover.json`, not Whisper.
6. **Word count:** `voiceover.json` must have exactly as many entries as `script.txt` has whitespace-separated words. If a
   number became several tokens, merge them into one entry (start of the first, end of the last).
7. **Listen** to the first line, the hinge and the last line. The last word must be whole, with the cut landing right
   after it.

## Optional: ElevenLabs

Voice "Joe - Cool Presenter" (`ExKxkRpZWnl4ImIPkTZL`), model `eleven_v4`, through the ElevenLabs connector or API. Verify
with Scribe and build `voiceover.json` (`[{text, startMs, endMs, timestampMs, confidence}]`) from its word timings. Then
continue from step 4.

Typical length: 60–70 s at 1.3×. If the voice is far longer, the script is too long. Tell the user rather than speeding
the voice past 1.34.
