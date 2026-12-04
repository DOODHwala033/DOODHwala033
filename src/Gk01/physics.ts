// GK01 physics kit. Everything is a pure function of the frame: closed-form
// solutions where they exist, short fixed-step integrations from the event
// frame otherwise, so any frame renders identically on any worker.
export { kick, springStep, springTo, rand } from "../Ep42/physics";
import type { V3 } from "../Ep42/physics";
export type { V3 };

const FPS = 30;
const G = 9.8;
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------------------------------------------------------- sliding (Coulomb friction)
// An object pushed at frame `at` slides distance D and stops at T seconds.
// Constant friction deceleration -> d(t) = D (1 - (1 - t/T)^2). Returns
// progress 0..1 along the slide and the normalised speed (1 at launch).
export const slide = (f: number, at: number, T: number) => {
  if (f <= at) return { k: 0, v: 0, moving: false };
  const u = clamp01((f - at) / FPS / T);
  return { k: 1 - (1 - u) * (1 - u), v: 1 - u, moving: u < 1 };
};
// a finger-push: the hand carries the object for `carry` s (accelerating),
// then releases it into a friction slide. Progress 0..1 over the whole move.
export const pushSlide = (f: number, at: number, carry: number, T: number, split = 0.35) => {
  const t = (f - at) / FPS;
  if (t <= 0) return 0;
  if (t < carry) {
    const u = t / carry;
    return split * u * u;
  }
  return split + (1 - split) * slide(f, at + carry * FPS, T).k;
};

// ---------------------------------------------------------------- ballistic bounce
// Height of a chip launched upward at v0 (m/s) from the felt at frame `at`,
// bouncing with restitution e until it rests.
export const bounceY = (f: number, at: number, v0: number, e = 0.42) => {
  let t = (f - at) / FPS;
  if (t <= 0) return 0;
  let v = v0;
  for (let i = 0; i < 8 && v > 0.05; i++) {
    const flight = (2 * v) / G;
    if (t < flight) return v * t - 0.5 * G * t * t;
    t -= flight;
    v *= e;
  }
  return 0;
};
// spin/tumble that dies with the bounces
export const tumble = (f: number, at: number, rate: number, life = 0.8) => {
  const t = (f - at) / FPS;
  if (t <= 0) return 0;
  const tt = Math.min(t, life);
  return rate * (tt - (tt * tt) / (2 * life));
};

// ---------------------------------------------------------------- chips on edge
// A rolling chip (radius r): rolls along a path, slows under rolling
// friction, leans more as it slows, then falls into an Euler-disk wobble and
// lies flat. Returns position progress, spin about its axle, lean and the
// wobble precession angle.
export const rollingChip = (f: number, at: number, T: number, dist: number, r = 0.028) => {
  const s = slide(f, at, T);
  const spin = (s.k * dist) / r;
  const lean = 0.12 + (1 - s.v) * 0.35; // leans in as it slows (rad)
  const w = edgeWobble(f, at + T * FPS, 0.9, 0.12 + 0.35);
  const rolling = f < at + T * FPS;
  return { k: s.k, spin, tilt: rolling ? Math.PI / 2 - lean : w.tilt, phi: rolling ? 0 : w.phi, rolling, flat: w.flat };
};
// Euler's disk: a chip spinning down on its rim. The tilt from the felt falls
// from `tilt0` to 0 over T seconds while the precession speeds up
// (phi' ~ 1/sqrt(tilt)), then it slaps flat with a tiny rattle.
export const edgeWobble = (f: number, at: number, T: number, lean0 = 0.2) => {
  const t = (f - at) / FPS;
  const tilt0 = Math.PI / 2 - lean0;
  if (t <= 0) return { tilt: tilt0, phi: 0, flat: false, rattle: 0 };
  const u = clamp01(t / T);
  const tilt = tilt0 * Math.pow(1 - u, 1.6);
  // integrate precession in closed-ish form: phi' = w0 / sqrt(max(tilt, eps))
  let phi = 0;
  const steps = Math.ceil(Math.min(t, T) * 60);
  for (let i = 0; i < steps; i++) {
    const uu = (i + 0.5) / 60 / T;
    const ti = tilt0 * Math.pow(1 - Math.min(1, uu), 1.6);
    phi += (5 / Math.sqrt(Math.max(ti, 0.06))) / 60;
  }
  const after = t - T;
  const rattle = after > 0 ? Math.exp(-after * 9) * Math.sin(after * 60) * 0.06 : 0;
  return { tilt: Math.max(0, tilt) + Math.abs(rattle), phi, flat: u >= 1, rattle };
};

// ---------------------------------------------------------------- springs on props
// damped oscillation started at `at` with initial amplitude A
export const ring = (f: number, at: number, A: number, freq = 3, zeta = 0.18) => {
  if (f < at) return 0;
  const t = (f - at) / FPS;
  const w = 2 * Math.PI * freq;
  return A * Math.exp(-zeta * w * t) * Math.cos(w * Math.sqrt(1 - zeta * zeta) * t);
};
// jelly wobble of a bubble: two incommensurate modes, scaled by `amt`
export const jelly = (f: number, amt: number, seed = 0): [number, number] => {
  const t = f / FPS;
  return [
    1 + amt * (Math.sin(t * 7.3 + seed) * 0.6 + Math.sin(t * 11.9 + seed * 2) * 0.4),
    1 + amt * (Math.sin(t * 7.3 + seed + Math.PI) * 0.6 + Math.sin(t * 13.1 + seed * 3) * 0.4),
  ];
};

// ---------------------------------------------------------------- camera moves
// whip with a little overshoot and settle: 0 -> 1 in `len` frames, then a
// spring residual. Use as the blend between two framings.
export const whip = (f: number, at: number, len = 7, over = 0.06) => {
  if (f <= at) return 0;
  const u = (f - at) / len;
  if (u < 1) return 0.5 - 0.5 * Math.cos(Math.PI * u);
  const t = (f - at - len) / FPS;
  return 1 + over * Math.exp(-t * 7) * Math.sin(t * 22);
};
