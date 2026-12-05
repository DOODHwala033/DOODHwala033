import React from "react";

// "Physics" in cut-out animation is faked with three tricks. The reference
// uses all three (tools like After Effects + Duik "Bounce"/"Inertia",
// Moho "Smart Bones + physics" or Cartoon Animator "spring bones" do the same
// maths). Everything here is deterministic, so Remotion can render any frame
// on its own.

// 1. Follow-through / overlap: a part (hair, ponytail, arm, scarf, antenna)
//    chases its driver with a damped spring, so it lags and then overshoots.
//    Simulated from frame 0 to `frame` each time (cheap for shots < 600 f).
export const follow = (
  frame: number,
  target: (f: number) => number,
  { stiffness = 0.16, damping = 0.74 }: { stiffness?: number; damping?: number } = {},
) => {
  let x = target(0);
  let v = 0;
  for (let f = 1; f <= frame; f++) {
    v = v * damping + (target(f) - x) * stiffness;
    x += v;
  }
  return x;
};

// Lag of a child part relative to its driver: plug into a rotation.
export const overlap = (
  frame: number,
  driver: (f: number) => number,
  gain = 1.6,
  opts?: { stiffness?: number; damping?: number },
) => (follow(frame, driver, opts) - driver(frame)) * gain;

// 2. Squash and stretch on landings / pops: returns [scaleX, scaleY].
//    Volume is preserved (sx * sy ≈ 1).
export const squash = (frame: number, at: number, amount = 0.18): [number, number] => {
  const t = frame - at;
  if (t < 0 || t > 14) return [1, 1];
  const k = amount * Math.exp(-t / 4) * Math.cos(t * 0.9);
  return [1 + k, 1 / (1 + k)];
};

// 3. Ballistic arcs: thrown objects / knocked-over characters. Gravity in
//    px/frame² (≈ 2.2 feels right at 30 fps for a character-sized body).
export const ballistic = (
  frame: number,
  start: number,
  { x0, y0, vx, vy, spin = 0, g = 2.2, floor = Infinity }: {
    x0: number;
    y0: number;
    vx: number;
    vy: number;
    spin?: number;
    g?: number;
    floor?: number;
  },
) => {
  const t = Math.max(0, frame - start);
  let y = y0 + vy * t + 0.5 * g * t * t;
  let x = x0 + vx * t;
  let rot = spin * t;
  if (y > floor) {
    // freeze on landing
    const tl = (-vy + Math.sqrt(vy * vy + 2 * g * (floor - y0))) / g;
    y = floor;
    x = x0 + vx * tl;
    rot = spin * tl;
  }
  return { x, y, rot };
};

// Idle "alive" loop shared by every puppet: breathing, sway, blinks.
export const idle = (frame: number, seed = 0) => ({
  breathe: 1 + 0.015 * Math.sin((frame + seed * 13) / 14), // ~3 s period
  sway: Math.sin((frame + seed * 7) / 40) * 1.2, // degrees
  blink: (frame + seed * 37) % 105 < 4 ? 0.1 : 1, // every ~3.5 s, 4 frames
});

// Speed lines trailing a fast object (comic motion cue)
export const MotionLines: React.FC<{
  x: number;
  y: number;
  angle: number; // direction of travel, degrees
  length?: number;
  opacity?: number;
}> = ({ x, y, angle, length = 120, opacity = 0.8 }) => {
  const a = ((angle + 180) * Math.PI) / 180;
  const nx = -Math.sin(a);
  const ny = Math.cos(a);
  return (
    <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {[-36, -12, 12, 36].map((off, i) => (
        <line
          key={off}
          x1={x + nx * off + Math.cos(a) * 40}
          y1={y + ny * off + Math.sin(a) * 40}
          x2={x + nx * off + Math.cos(a) * (40 + length * (i % 2 ? 0.7 : 1))}
          y2={y + ny * off + Math.sin(a) * (40 + length * (i % 2 ? 0.7 : 1))}
          stroke="white"
          strokeWidth={6}
          strokeLinecap="round"
          opacity={opacity}
        />
      ))}
    </svg>
  );
};
