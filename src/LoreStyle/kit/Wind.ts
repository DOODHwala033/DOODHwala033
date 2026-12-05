// Shared wind field. Every moving natural element (grass, trees, hair,
// curtains, dust, leaves, cloth) samples the SAME function, so a gust visibly
// travels across the frame from left to right and everything reacts to it in
// order. This is one of the places v3 goes beyond the reference, whose
// backgrounds are mostly static.

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Smooth 1D value noise in [0, 1]
export const noise1 = (t: number, seed = 0) => {
  const i = Math.floor(t);
  const f = t - i;
  const u = f * f * (3 - 2 * f);
  return hash(i + seed * 57.3) * (1 - u) + hash(i + 1 + seed * 57.3) * u;
};

// Signed smooth noise in [-1, 1]
export const snoise = (t: number, seed = 0) => noise1(t, seed) * 2 - 1;

export type WindOpts = { strength?: number; speed?: number };

// Gust envelope: slow swells between calm (0.3) and strong (1.0)
export const gust = (frame: number, seed = 0) => 0.3 + 0.7 * noise1(frame / 50, seed + 11);

// Wind at a screen x (px). Mostly positive (blows to the right) with a
// travelling ripple; ≈0 .. 1.3. Gusts arrive later at larger x.
export const windAt = (frame: number, x: number, { strength = 1, speed = 1 }: WindOpts = {}) => {
  const t = frame * speed;
  const g = gust(t - x * 0.025);
  const ripple = Math.sin(t * 0.16 - x * 0.006) * 0.5 + Math.sin(t * 0.37 - x * 0.017 + 1.7) * 0.25;
  return strength * g * (0.7 + ripple * 0.55);
};

// Integral-like drift for things carried by the wind (leaves, dust): position
// advances faster during gusts, never goes backwards.
export const windDrift = (frame: number, baseSpeed: number, seed = 0) => {
  let x = 0;
  const step = 4;
  for (let f = 0; f < frame; f += step) x += baseSpeed * step * (0.5 + gust(f, seed));
  return x;
};
