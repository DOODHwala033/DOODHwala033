# LPS-EP07 · "Could Batman Outsmart Makima?" · build notes

61.4 s · 41 shots (B01–B41) in six clips · 1080×1920 · 30 fps · composition `LpsEp07`.

## Script

The user's script was 247 words (about 78 s at the channel pace). It was tightened to 217 words, keeping every setup and payoff:

- both rules;
- "can't kill" the guards and Makima;
- the kneel fake-out, with pauses after "Kneel." and before "But he isn't kneeling.";
- superiority cracking, which breaks her control;
- the collar that freezes her without killing her.

Kokoro `am_michael` at speed 1.34, then tighten, then the two pauses opened to 0.62 s. "Could" and the final "So" are each lifted 12–14 dB. Verified with Whisper.

## Kits

- `src/Lps/biokit.ts` (`bioPose`):
  - spring-mass joints per body group (FEEL_HEAVY for armoured Batman, FEEL_LIGHT for Makima);
  - head stabilisation;
  - counter-balance;
  - anatomical joint limits.
- `src/Lps/physkit.ts`:
  - cape chain driven by body speed and set wind;
  - braid pendulum;
  - inverted-pendulum topple for the takedowns;
  - blast knockback;
  - debris, glass shards and rifles with floor bounces;
  - soft smoke;
  - frost front;
  - shockwave.

## Wardrobe (worn, never painted)

- **Batsuit:** armour plate with a raised emblem, segmented abs, collar clips, utility belt with pouches, finned gauntlets, boots, and a hinged physics cape with a scalloped hem.
- **Cowl:** a separate 3D shell, ears and white lenses that narrow and slant with the expression.
- **Makima:** white shirt with placket, pockets, collar and a real tie; auburn hair with fringe and side locks; a physics braid; ringed gold eyes; the stasis collar.
- **SWAT:** plate carriers, helmets and rifles.
- **Citizens:** jackets, shirts and coats.

## Sets (`src/LpsEp07/sets07.tsx`)

- **Vault:** deposit-box walls, a hinged 3 m round door, cage lamps, and a reinforced wall that tears open.
- **Lobby:** marble, columns, teller counters, chandeliers, and a skylight that shatters.
- **Gotham street:** SWAT van with a light bar, a stopped car, a dead traffic light, gothic facades, mist and lamps.
- **Gargoyle rooftop:** dark skyline and moon.
- **Control void:** chains and red threads.

## Sound

`~/.venvs/cbx/bin/python scripts/lps07_audio.py out/lps07_mix.wav`

- No beds, no ambience, no room tone. The VO is word-gated, so pauses are digital zero.
- Every effect is a one-shot synced to a word.
- Master: -14.8 LUFS, -1.9 dBTP. Speech band is at least 12.4 dB above the effects in every shot.
