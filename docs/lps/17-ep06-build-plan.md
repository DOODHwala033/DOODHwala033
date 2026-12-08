# LPS-EP06 · "Could Johan Liebert Outsmart Walter White?" · build notes

63.3 s · 40 shots (K01–K40) in six clips · 1080×1920 · 30 fps · composition `LpsEp06`.

## Pipeline

1. `public/lps06/script.txt`, then Kokoro VO (`am_michael`, speed 1.325), then tighten + hook lift. The VO is 63.16 s, checked with Whisper.
2. `blender/lps/ep06_storyboard_src.py`, then `ep06_storyboard.json` + `docs/lps/ep06-storyboard.md`, then `node scripts/lps_timing.mjs public/lps06 blender/lps/ep06_storyboard.json src/LpsEp06`.
3. Scene: `src/LpsEp06/Episode.tsx`, `sets06.tsx` (warehouse, superlab, Johan's room) and `overlays.tsx` (LEVERAGE meter and stamps).
4. Storyboard PDF: `blender/lps/storyboard_premium.py` with `ep06_board_meta.json`.
5. Sound: `~/.venvs/cbx/bin/python scripts/lps06_audio.py out/lps06_mix.wav` (needs scipy). Clarity check: `scripts/lps_vo_clarity.py`.
6. Render: `npx remotion render LpsEp06 ... --gl=swangle`, then re-mux with `out/lps06_mix.wav`.

## Sound rules (this episode: strictly no background noise)

- No music bed, no ambience, no room tone, and no continuous drones, rain or crowd.
- The voice is cleaned (EQ, denoise, de-ess, compression) and then hard-gated to its own word windows, so pauses are digital zero.
- Every effect is a one-shot synced to a word, with a 30 ms fade to exact zero. A final gate zeroes anything below -70 dBFS.
- Effects are ducked by 11 dB under words and hit at full level in the gaps. The effects bus is low-passed at 12 kHz.
- Limiting runs on 4× oversampled audio. Master: -14.8 LUFS, true peak -1.9 dBTP.
- Speech band is at least 12 dB above the effects everywhere except K29 (the "gunfire erupts" peak, 10.9 dB, on purpose).

## Acting

- **Worn wardrobe:** clothes are separate garments, not painted on (`src/Lps/Wardrobe.tsx`, `look.wear`).
- **Head twitches:** set per shot and character in the `TWITCH` table. The amount varies with how intense the beat is.
  - Walter and the guards: sharp 3-frame jerks that decay. Each jerk makes one lid squint, snaps the brows down and shrinks the pupils. Their eyes dart, holding each point for about 9 frames.
  - Johan: a locked stare. His pupils slowly tighten, and his head tilts slowly with one micro-twitch.
