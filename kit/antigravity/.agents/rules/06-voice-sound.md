---
trigger: model_decision
description: "Apply when generating the voiceover or building the sound mix: Kokoro voice, pronunciation overrides, pauses, word timings, SFX one-shots, pedalboard, mix and loudness targets."
---

# Voice and sound

## Voice (Kokoro, free, local)

- **Voice:** `am_michael`, speed 1.30–1.34. Generate with:

  ```
  .venv/bin/python scripts/kokoro_tts.py out/lpsNN_tts.txt out/lpsNN_vo --voice am_michael --speed 1.3
  ```

  This writes `out/lpsNN_vo.wav` plus a `Caption[]` JSON of word timings.
- **`out/lpsNN_tts.txt` is `script.txt` with pronunciation overrides:** `[Word](/IPA/)`. Required for names, acronyms and
  numbers. Examples are in `examples/voice/`:

  | Word | Override |
  |---|---|
  | SCP | `[SCP](/ˌɛssˌiːpˈiː/)` |
  | 096 | `[096](/zˈɪɹoʊ nˈaɪnti sˈɪks/)` |
  | Daredevil | `[Daredevil](/dˈɛɹdɛvəl/)` |
  | Murdock | `[Murdock](/mˈɜɹdɑk/)` |
  | innocent | `[innocent](/ˈɪnoʊsɛnt/)` |

  When replacing a word that also occurs inside a longer word (Daredevil and Daredevil's), use a lookbehind or replace the
  longest form first. Never let a replacement run twice.
- Then:
  1. `scripts/lps02_vo_tighten.py out/lpsNN_vo public/lpsNN` normalises the gaps between lines and writes
     `public/lpsNN/voice.wav` and `voiceover.json`.
  2. `scripts/lpsNN_vo_hinge.py public/lpsNN` adds the suspense pauses: about 0.45 s before a "But..." turn, 0.5 s after a
     reveal, and **0.95 s of silence at the hinge** ("But then..."). The script shifts every later word timing.
  3. **Verify word for word:** `WHISPER_MODEL=small.en node scripts/transcribe.mjs public/lpsNN/voice.wav`, diffed against
     `script.txt`. Re-generate any misheard word with a new override. Delete the whisper `voice.json` afterwards.
- The caption word count must equal the script word count, or `lps_timing.mjs` throws. If a number is spoken as several
  words, merge its tokens into one caption word.
- **ElevenLabs** (optional, paid): voice "Joe - Cool Presenter", model `eleven_v4`. Build captions from its Scribe word
  timings. Everything after that is the same.

## Sound design: clean one-shots, no background noise

- **No music bed, no ambience, no room tone, no drones, no rain, no crowd loops.** Between events the track is digital
  silence. The pauses must measure −120 dB.
- **Every effect is a one-shot** synced to a word (`W("claws")`) or a shot moment (`at("G12", 0.3)`, `atf("G09", 6)`). Each
  ends in a 30 ms fade to zero. `MAXLEN` is 0.7 s, so no tail rings on under the next line.
- **Designed with Spotify's `pedalboard`:** synthesise a base (noise, sine sweep, clicks), then shape it with Reverb,
  Distortion, Compressor, PitchShift, Bitcrush, Chorus, filters. `sfxlib.py` holds the primitives; each
  `scripts/lpsNN_audio.py` defines the episode's own one-shots above the cue sheet.
- **Cue sheet:** one `pan(sound(gain), time, pan)` per event, grouped by clip, mirroring the storyboard's `sfx` lists. Big
  moments (a scream, an impact) go **after** the word that names them (`word end − 0.02`), never on top of it.
- **Rule of three:** three related sounds for a three-beat line (claw, breath, sob), each panned differently.
- **The hinge pause is silent.** No sound under a deliberate pause; the silence is the effect.

## Mix chain (in the audio script; keep it)

1. **Voice:** highpass 85 Hz, light denoise, EQ (−2.5 dB at 280 Hz, +2.5 dB at 3.2 kHz, −2 dB at 7.5 kHz), compression,
   de-ess, limit. Then **hard-gate the voice to its word windows**, so the gaps are true zero.
2. **Effects:** duck −11 dB under speech, cap their peaks against the voice, low-pass at 12 kHz, and **carve
   300 Hz–4 kHz out of the effects while words are spoken** (they keep their lows and air; the words stay clear).
3. **Master:** −14.8 LUFS integrated, true peak ≤ −1 dBTP (4× oversampled limiter), and a floor gate at −70 dBFS.
4. **Checks:**
   - `scripts/lps_vo_clarity.py out/lpsNN_mix_stems.npz src/LpsEpNN public/lpsNN`: speech-band clarity **≥ 12 dB in
     every shot with speech** (EP57 reached a 20.5 dB minimum);
   - gap RMS −120 dB;
   - listen to the hinge and the loudest moment.
5. Export `public/lpsNN/mix.mp3` (the studio preview) and keep `out/lpsNN_mix.wav` for the final mux.
