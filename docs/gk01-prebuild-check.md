# GK01 Saiki × Poker: pre-build check of storyboard v3

This check was done before the build. The voiceover is locked and stays word for word.
Each item below says what the storyboard says, why it breaks, and what the build does about it.

## 1. Runtime
- The voiceover is 167 words in a ~62 s target, about 2.7 words per second (w/s).
- Some shot windows can't hold their line at a natural pace:
  - S10: 20 words in 5 s (4 w/s).
  - S12: 16 words in 4 s (4 w/s).
  - S13: 11 words in 2 s (5.5 w/s).
- **Fix:** shot boundaries follow the recorded voice lines instead of the fixed seconds. The order and the share of time per shot stay the same. Expected length is ~62–66 s.

## 2. HUD logic (the big one)
- **Seats and minds.** The table has 9 seats: Saiki, 7 others, and Nendo, who stands behind seat 9.
  - "Nine players. Eighteen hole cards." counts Saiki and his own 2 cards.
  - So MINDS READ 8/9 means everyone except Nendo, which works.
- **S1.** The opponent's thought bubble is read in S1 while the HUD shows 0/9 · 0/18.
  - **Fix:** the HUD fades in at 0/9 · 0/18 as the ripple leaves the opponent. It ticks to 1/9 · 2/18 when the ripple lands on Saiki.
- **S5–S9.** CARDS KNOWN 18/18 contradicts MINDS READ 8/9: nobody can know Nendo's 2 cards.
  - The voiceover makes the absolute claim in S5 ("every single one known"), and S7–S8 correct it.
  - **Fix:** CARDS KNOWN slams to 18/18 in S5, matching the overclaim in the voiceover. In S8 the minds counter strains 8→9→8 and the cards counter stutters too, landing at **16/18** on the lock click. In S9 it stays frozen and grey at 16/18.
  - The HUD now pays off the voiceover's absolute-then-correct design.
- **Counter ticks:**
  - S1: 1/9 · 2/18
  - S3, four reads: 5/9 · 10/18
  - S4, the last seat: 6/9 · 12/18
  - S5: the 7th player and Saiki's own hand land, giving 8/9, and CARDS slams to 18/18
  - S8: locks at 8/9 · 16/18

## 3. Element sheet: aces labelled BLUFF
- Holding two aces is not a bluff. The element sheet shows A♠ A♦ with BLUFF as a sample.
- **Fix:**
  - The S1 opponent holds A♠ A♦ with the word **SLOWPLAY**, matching his covered aces and small smirk.
  - The S3 bluffer holds 7♣ 2♦ with **BLUFF**.
  - The other intent words are **SCARED · RAISE · TRAPPED** for the four chibis, **CALL** for the S4 last seat, and **CHECK** for the silhouette player.

## 4. Hard cuts
- The camera law says there are only two hard cuts: S8's punch-in and S13's loop cut.
- S12 asks for a third: a cut to Saiki's close-up insert.
- **Fix:** keep the S12 insert cut, because the shot table is the more specific instruction.
- Everything else is continuous:
  - S8→S9 is one move. The camera drops off Saiki's face across the felt to the deck, and Saiki becomes the blurred silhouette behind it.
  - S5→S6 dollies back into the locked wide.

## 5. Loop seam
- S13 has Nendo sit down on the "S1 framing", but S1 frame 0 has no seated Nendo.
- **Fix:**
  - Nendo's seat (seat 9) is behind and to the side of the S1 camera, so it is out of S1's frame.
  - S13 holds the wide stage while he sits. In its last ~0.5 s the camera rises into S1's opening crane position.
  - The cut on "sat down—" lands on S1 frame 0 with matching framing, ambience and Saiki's deadpan.

## 6. Audio
- **Bed conflict.** "Bed wall-to-wall" and "+4 dB over the UNCHANGED bed" conflict with S6's "true silence".
  - **Fix:** the bed stays at one level everywhere except the 0.5 s of silence after the S6 line. Then the heartbeat plays alone, and the bed returns on S7's record scratch.
- **Bed track.** The "Yasseruto refined" bed is not in the repo, so the build uses the house InkRush bed synth (the same family as EP46/47).
- **Stereo.** The S2 thought murmurs are panned per bubble position.
- **Master:** −14.8 ±0.4 LUFS, true peak ≤ −0.9 dBTP.

## 7. Expression bible and gaze
- Saiki's eye shift in S2 and eye flick in S4 are gaze moves, not facial tells.
- The two tells stay exactly two: the blink in S8 and the eyebrow raise in S12. The antenna twitch is spring physics only.
- The glasses use a flat, non-specular green lens, so there is no glare and the eyes always read.

## 8. Canon and risk notes (no change, flagged only)
- These match canon:
  - The 200 m telepathy range.
  - That he can't switch it off.
  - That Nendo's mind is unreadable "because there's barely anything in it".
- In canon Saiki also has clairvoyance and precognition, so he could see the deck. The video stays inside telepathy as the voiceover frames it. Expect this nitpick in the comments; it is good for engagement.

## 9. Captions
- The storyboard lists none. The build uses the InkRush one-line top caption (white plus one orange punch word).
- Captions are hidden during S12 so the stamp and the eyebrow carry the frame ("frame stays clean").

## 10. Build kit
- **Physics** (`src/Gk01/physics.ts`, deterministic and integrated per frame):
  - Rolling chip: rolls, precesses, settles flat.
  - Edge-wobble chip: an Euler-disk-style wobble and fall.
  - Card slide with Coulomb friction: S9 deal and S10 folds.
  - Chip bounce with restitution (S12 stamp) and chip push/rake slides (S11).
  - Springs for the antenna twitch and bubble wobble, and the camera whip overshoot and settle.
- **Cast:** chibi rig (big head, painted expression face, glasses, antennae, hair types, gakuran or hoodie), Saiki, Nendo, and 7 players.
- **Stage:** oval felt table, 9 seats, one lamp cone, deck and chips, a near-black room lifted enough to read.
- **Elements:**
  - Three bubble states (un-peeked grey, peeked colour, Nendo white).
  - Psychic ripple and link lines.
  - Two HUD counters and a RANGE tag.
  - The GAMBLE KING stamp, a shockwave and gold dust.
  - BLINDS toll and 0 LOST tags, the question-mark glint on the river card, a desaturation pulse, and the vignette.
