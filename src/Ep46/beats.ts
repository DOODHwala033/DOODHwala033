import { DURATION, FPS, HIT_ENDS, HITS, SCENE_STARTS } from "./timing";

// EP46 timeline helpers. The stage is the VIEWER'S OWN HEAD: frame 0 is
// black; the snap fires hard LEFT inside the hook line; then ~2 s of true
// silence; the loop seam fires the SAME snap hard RIGHT.
export const h = (k: string) => Math.round(HITS[k] * FPS);
export const he = (k: string) => Math.round(HIT_ENDS[k] * FPS);
export const S = SCENE_STARTS.map((s, i) => (i === 0 ? 0 : Math.round(s * FPS)));
export const END = DURATION;
export const SNAP = h("zero") - 6; // the hard-LEFT snap, inside the line (in the breath after "snap")
export const SIL0 = h("now") + 10; // the silence begins (VO ends ~3.5 s)
export const SEAM = END - 5; // the hard-RIGHT snap on the loop seam
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ramp = (f: number, a: number, len: number) => clamp01((f - a) / len);
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp01(k), 3);
export const easeInOut = (k: number) => {
  const x = clamp01(k);
  return x * x * (3 - 2 * x);
};
export const sceneOf = (f: number) => {
  let i = 0;
  for (let k = 0; k < S.length; k++) if (f >= S[k]) i = k;
  return i;
};

// ---------------------------------------------------------------- beat 4
// One wave from a source: reaches the near ear first, the far ear a hair later.
export const MECH = (() => {
  const wave = h("wave");
  return {
    emit: wave - 8,
    lArr: wave,
    rArr: wave + 12,
    conv: wave + 12 + 14,
  };
})();
// after "direction-finder": it never shuts off — repeating cycles, alternating sides
export const MECH_REPEAT = (() => {
  const out: { emit: number; near: "L" | "R"; nArr: number; fArr: number }[] = [];
  for (let e = h("finder") - 4, i = 0; e < S[4] - 24; e += 26, i++) {
    const near = i % 2 ? "R" : "L";
    out.push({ emit: e, near, nArr: e + 6, fArr: e + 13 });
  }
  return out;
})();

// ---------------------------------------------------------------- beat 5
// ticking that accelerates then STOPS DEAD on "danger lives"
export const TICK_A = S[4] + 12;
export const TICK_B = h("lives");
export const tickSpeed = (f: number) => {
  if (f < TICK_A || f >= TICK_B) return 0;
  const k = (f - TICK_A) / (TICK_B - TICK_A);
  return 0.12 + 0.75 * k * k; // ticks per frame
};
// cumulative tick count at frame f (and the list of tick frames, for the SFX)
export const TICKS: number[] = (() => {
  const out: number[] = [];
  let acc = 0;
  for (let f = TICK_A; f < TICK_B; f++) {
    const before = Math.floor(acc);
    acc += tickSpeed(f);
    if (Math.floor(acc) > before) out.push(f);
  }
  return out;
})();
export const tickCount = (f: number) => TICKS.filter((t) => t <= f).length;

// ---------------------------------------------------------------- beat 3
export const HEARTS = [h("racing"), h("pulses")];
export const WHISPER = h("pitch");
export const SHATTER = h("lie");

// L/R ear chip events
export const CHIP_EVENTS: { side: "L" | "R"; at: number }[] = [
  { side: "L", at: SNAP },
  { side: "L", at: MECH.lArr },
  { side: "R", at: MECH.rArr },
  ...MECH_REPEAT.flatMap((c) => [
    { side: c.near, at: c.nArr },
    { side: (c.near === "L" ? "R" : "L") as "L" | "R", at: c.fArr },
  ]),
  { side: "R", at: SEAM },
];
