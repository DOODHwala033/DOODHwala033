import { DURATION, FPS, HITS, SCENE_STARTS } from "./timing";

// EP47 timeline. The camera IS the viewer for all of it.
export const h = (k: string) => Math.round(HITS[k] * FPS);
export const S = SCENE_STARTS.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS)));
export const END = DURATION;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
export const smooth = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
export const easeIn = (k: number) => Math.pow(clamp01(k), 3);
export const sceneOf = (f: number) => {
  let i = 0;
  for (let k = 0; k < S.length; k++) if (f >= S[k]) i = k;
  return i;
};
export const decay = (f: number, at: number, len: number) => (f >= at && f < at + len ? 1 - (f - at) / len : 0);

// ---------------------------------------------------------------- beat 1: the grant
export const SNAP_L = 3; // grant snap, hard LEFT
export const SNAP_R = 13; // grant snap, hard RIGHT
export const ZEN_ON = 16; // the golden silhouette ignites
export const THRUST = h("congrats") - 14; // he thrusts the wave at the lens
export const FLASH = h("congrats"); // the wave hits: white flash, deep impact
export const ZEN_OFF = FLASH + 2;
export const EYES = FLASH + 6; // eyes open on the new world
export const SEAM = END - 6; // loop seam: the opening snap fires LEFT again

// ---------------------------------------------------------------- beat 2: the effect
export const HEART_ON = h("heartbeats");
export const BREATH_ON = h("breathing");
export const WHISPER_ON = h("whispers");
export const SHOES_ON = h("conversations") + 6;
export const DELETE = h("delete");
export const RETURN = h("now2");
export const TRAFFIC = h("traffic");
export const COVER = h("noise");

// ---------------------------------------------------------------- beat 3: the fight
export const ATK_STOP = h("attacks") + 26;
export const INHALE = h("inhale");
export const FABRIC = h("fabric");
export const HEEL = h("heel");
export const DODGE = h("pivot") + 4; // the dodge starts BEFORE the punch
export const PUNCH = h("punch") + 2; // the punch launches
export const PUNCH_HIT = PUNCH + 7; // full extension (passes the lens)
export const READOUT = h("reaction");
export const TWO = h("two");
export const CLOCK = h("clock");
export const RE_INHALE = h("clock") + 6; // second attempt: you are already gone
export const RE_DODGE = h("starting") - 4;
export const RE_PUNCH = h("gun") + 2;
export const EARLY = h("earlier");

// ---------------------------------------------------------------- beat 4: the mind
export const PUSH = h("opponent") + 4;
export const CHIPS_LAND = PUSH + 22;
export const ALLIN = h("im");
export const TREMOR = h("tremor") + 2;
export const CIRCLE = TREMOR + 6;
export const PROOF = h("proof");
export const CALL = h("nobody");

// ---------------------------------------------------------------- beat 5: the math
export const CLAP = S[4] + 9;
export const HIT_WALL = CLAP + 42; // visual flight, slowed down
export const BACK = HIT_WALL + 40;
export const CALC = h("three");
export const STAMP = h("nine");

// ---------------------------------------------------------------- beat 6: the improvement
export const TAPS = [h("detect") - 2, h("cents") - 2, h("drilling") + 4];
export const LADDER = [50, 20, 5];
export const TONE_PERIOD = 18;
export const MELODY = h("comparisons");

// ---------------------------------------------------------------- beat 7: the verdict
export const REFLECT_ON = S[6] + 3;
export const REFLECT_OFF = REFLECT_ON + 30; // Zenitsu is on screen for one second
export const COLLAPSE = h("filtering");
export const ONE_BEAT = h("matters");

// ---------------------------------------------------------------- beat 8: the loop
export const EDGE_WAVE = h("never8");
