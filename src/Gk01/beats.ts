import { DURATION, FPS, HITS, HIT_ENDS, SCENE_STARTS } from "./timing";

// GK01 timeline: 13 shots on one locked stage. Shot starts come from the
// locked VO's line starts; every event below is keyed to a spoken word.
export const h = (k: string) => Math.round(HITS[k] * FPS);
export const he = (k: string) => Math.round(HIT_ENDS[k] * FPS);
export const S = SCENE_STARTS.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS)));
export const END = DURATION;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
export const smooth = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
export const smoother = (k: number) => {
  const x = clamp01(k);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
export const easeIn = (k: number) => Math.pow(clamp01(k), 3);
export const shotOf = (f: number) => {
  let i = 0;
  for (let k = 0; k < S.length; k++) if (f >= S[k]) i = k;
  return i;
};
export const decay = (f: number, at: number, len: number) => (f >= at && f < at + len ? 1 - (f - at) / len : 0);
export const pulseAt = (f: number, at: number, len = 8) => (f >= at && f < at + len ? Math.sin(((f - at) / len) * Math.PI) : 0);

// ---------------------------------------------------------------- S1 · the read
export const ACES_SLIDE = 6; // aces slide halfway out, fingers cover them
export const BUBBLE1 = 22; // the bubble appears anyway
export const CHIP_ROLL = 12; // one chip rolls to the pot
export const RIPPLE1 = h("hears") - 8; // pink ripple leaves the opponent
export const HUD_IN = h("hears") - 4;
export const LINK1_LAND = h("thought") + 4; // ...and lands on Saiki: 1/9 · 2/18
export const RANGE_TAG = h("two");
// ---------------------------------------------------------------- S2 · can't switch it off
export const EYE_SHIFT = h("switch") - 2;
export const TWITCH = h("now") + 6; // the one antenna twitch (prop physics)
export const CLINK = h("cannot") + 10;
export const GLINT = h("poker");
// ---------------------------------------------------------------- S3 · the table arc
export const POP_BLUFF = h("broadcasts") + 2;
export const POP_SCARED = h("hole") - 6;
export const POP_RAISE = h("raise") - 4;
export const POP_TRAPPED = h("fake") - 4;
// ---------------------------------------------------------------- S4 · the last seat
export const PEEK = S[3] + 24; // ~0.8 s in: corners lift, bubble snap-fills
// ---------------------------------------------------------------- S5 · nine players
export const SAIKI_PUSH = S[4] + 6; // one chip, one finger, stops on the line
export const TILT_UP = h("eighteen") + 18;
export const TICK7 = h("single") - 4;
export const TICK8 = h("single") + 8;
export const SLAM18 = h("known"); // CARDS KNOWN 18/18, heavy thud
export const LINES_ON = h("single") - 10;
export const DOLLY = h("moment") + 2;
export const SMIRK_DIES = h("moment") + 6;
// ---------------------------------------------------------------- S6 · the freeze
export const FLICK = S[5] + 12; // lamp flickers once
export const WOBBLE = S[5] + 8; // the chip on its edge
export const WOBBLE_T = 1.5;
export const SILENCE = he("stop") + 14; // after "...stop him" -> 0.5 s true silence
export const HEARTBEAT = S[6] - 18;
// ---------------------------------------------------------------- S7 · Nendo
export const WHIP = S[6]; // record-scratch whip right
export const NENDO_BUBBLE = h("nendo") - 2;
// ---------------------------------------------------------------- S8 · the strain
export const PUNCH = S[7]; // the punch-in (hard cut #1)
export const STRAIN = [S[7] + 12, S[7] + 20, S[7] + 34, S[7] + 42];
export const BLINK = h("guarded") + 4; // the one permitted blink
export const LOCK = h("barely"); // 8/9 · 16/18, dry click
// ---------------------------------------------------------------- S9 · the deck
export const DEAL = h("deck9") + 8; // card slides, slows, stops face-down
export const DEAL_T = 1.0;
export const DIE_PULSES = h("nobody");
export const PHASE_B = h("next") + 6; // river card LARGE
export const QMARK = h("river");
// ---------------------------------------------------------------- S10 · the folds
export const FOLD1 = S[9] + 22;
export const FOLD2 = h("folds") + 10;
export const FOLD3 = h("free") + 2;
export const ZERO_LOST = FOLD3 + 14;
// ---------------------------------------------------------------- S11 · the blinds
export const BLINDS_GO = h("forced") + 4;
export const COMMIT = h("blinds") + 4;
export const HIS_PUSH = h("everything11") + 8;
export const POT_SLIDE = h("declines") - 4;
// ---------------------------------------------------------------- S12 · verdict
export const BUBBLES_OUT = S[11] + 2;
export const STAMP = h("gamble") + 3;
export const INSERT = S[12] - 15; // cut to Saiki for the final 0.5 s
export const EYEBROW = INSERT + 3;
// ---------------------------------------------------------------- S13 · Nendo sits
export const PULL = S[12] + 4;
export const SIT = S[12] + 26;
export const SCOOT = S[12] + 52;
export const WHITE_BUBBLE = h("perfect") - 6;
export const GRIN = h("nendo13") - 4;
export const SEAM = END - 18; // camera glides into Shot 1's opening frame
