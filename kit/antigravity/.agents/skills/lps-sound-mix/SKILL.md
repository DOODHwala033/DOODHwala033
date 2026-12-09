---
name: lps-sound-mix
description: Build the clean LPS sound mix - designed pedalboard one-shots on a word-synced cue sheet, voice clean chain and word gate, speech-band carve, -14.8 LUFS master, clarity and silence checks. Use for any SFX, mix, loudness, "background noise" or voice-clarity task.
---

# Sound mix

Rules: `.agents/rules/06-voice-sound.md`. Template: `scripts/lps57_audio.py`, cloned to `scripts/lpsNN_audio.py` by the
scaffolder. `PY=.venv/bin/python` (`.venv\Scripts\python` on Windows). ffmpeg must be on PATH.

## 1. Design the one-shots

At the top of `lpsNN_audio.py`, above the cue sheet, keep the library functions and write the episode's own sounds. Each
is a short numpy signal (≤ 0.7 s), shaped with pedalboard:

```python
def leather(g=1.0, d=0.35):
    return fx(creak(d, 0.6), PB.PitchShift(semitones=5), PB.HighpassFilter(cutoff_frequency_hz=400)) * g
```

`fx(x, *plugins)` runs the pedalboard chain. The building blocks are `noise`, `hp`, `env`, `tt`, `clink`, `creak`, and
`subhit`, `pop`, `swish`, `impact`, `pebbles`, `heartbeat`, `tinnitus`, `bass_hit`, `boots`, `whoosh` and more. Use
`HALL`, `ROOM` and `YARD` reverbs only on single hits, never as a bed.

## 2. The cue sheet

One line per event, grouped by clip, mirroring the storyboard `sfx` lists:

```python
pan(subhit(1.0, 0.6, 70), at("G07", 0.72))          # shot G07 at 72% of its length
pan(shutter(0.8), atf("G09", 6), 0.3)              # shot G09, frame 6, panned right
pan(claw(0.9), W("claws") - 0.1, 0.2)              # just before the word "claws"
pan(scream(0.75), [w["e"] for w in WORDS if w["w"] == "screams"][0] - 0.02, 0.0, maxlen=0.6)  # AFTER the word
```

- Footsteps go in loops (`for k in range(4): pan(boot(0.6), at("G19", 0.1 + k * 0.22))`), matching the gait in the picture.
- The hinge pause gets **no** sound.

## 3. Run and check

```bash
$PY scripts/lpsNN_audio.py out/lpsNN_mix.wav          # prints LUFS / true peak; writes _stems.npz, _voice_clean.wav
$PY scripts/lps_vo_clarity.py out/lpsNN_mix_stems.npz src/LpsEpNN public/lpsNN
ffmpeg -y -i out/lpsNN_mix.wav -b:a 192k public/lpsNN/mix.mp3      # the preview audio the composition plays
```

**Targets:**
- −14.8 LUFS integrated, true peak ≤ −1 dBTP;
- speech-band clarity ≥ 12 dB in every speech shot (aim for 18+);
- no shot listed under "< 12 dB".

**Silence check.** The RMS of the pauses must be about −120 dB. Measure the hinge gap from the word timings with
`ffmpeg -ss <start> -t <dur> -i out/lpsNN_mix.wav -af volumedetect -f null -`.

If a shot fails clarity, find the effect under the words: move it after the word, lower its gain, shorten `maxlen`, or
move its energy above 4 kHz or below 300 Hz.

## 4. Listen

Listen to the hook (frame 0 hit), the biggest moment, the hinge (dead silence) and the last word. There must be no hiss,
no tails and no hum between events.
