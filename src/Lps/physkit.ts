// LPS physics kit (deterministic, frame-driven; no wall clock).
// Every simulation is integrated from the start of its shot (lf = 0) up to the current local
// frame, so any frame renders identically in any order on any render worker.
// Units: metres, seconds, radians; 30 fps.
export { springTo, kick, ballistic, rand } from "../Ep42/physics";

export type V3 = [number, number, number];
const FPS = 30;
const G = 9.81;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const clamp01 = (x: number) => clamp(x, 0, 1);
const hash = (x: number) => {
  const v = Math.sin(x * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// ---------------------------------------------------------------- cloth: cape chain
// A cape as n hinged panels hanging from the shoulders. Each panel is a damped pendulum whose
// rest angle comes from the air the body moves through (forward speed, fall speed, turning)
// plus gravity; lower panels have less stiffness, so motion whips down the chain.
// drive(ff) gives the body's motion at local frame ff: forward speed (m/s, + = moving forward),
// vertical speed (m/s, + = up), and torso lean (rad). Returns panel angles (rad, + = swung back).
export type CapeDrive = (ff: number) => { fwd: number; up: number; lean?: number };
export const capeChain = (lf: number, drive: CapeDrive, n = 4, seed = 0): number[] => {
  const sub = 3;
  const dt = 1 / (FPS * sub);
  const a = new Array(n).fill(0.05);
  const v = new Array(n).fill(0);
  const steps = Math.max(0, Math.floor(lf * sub));
  // settle the rest state at frame 0 so a cut doesn't start with a jerk
  const rest = (ff: number) => {
    const d = drive(ff);
    const wind = Math.max(0, d.fwd) * 0.32 + Math.max(0, -d.up) * 0.42 - Math.max(0, d.up) * 0.1;
    return clamp(0.05 + wind - (d.lean ?? 0) * 0.6, -0.4, 1.45);
  };
  const r0 = rest(0);
  for (let i = 0; i < n; i++) a[i] = r0 * (1 + i * 0.12);
  for (let s = 1; s <= steps; s++) {
    const ff = s / sub;
    const r = rest(ff);
    for (let i = 0; i < n; i++) {
      const target = (i === 0 ? r : a[i - 1]) + (i === 0 ? 0 : r * 0.12) + Math.sin((ff + seed * 13) * 0.21 + i) * 0.015;
      const w = 2 * Math.PI * (2.6 - i * 0.45);
      const z = 0.32 + i * 0.04;
      v[i] += (w * w * (target - a[i]) - 2 * z * w * v[i]) * dt;
      a[i] += v[i] * dt;
    }
  }
  return a.map((x) => clamp(x, -0.6, 1.6));
};

// ---------------------------------------------------------------- hair braid / pendulum
// A braid hanging from the back of the head: a damped pendulum driven by head yaw/roll speed.
export const braidSwing = (lf: number, headAngle: (ff: number) => number, freq = 1.6, zeta = 0.22): number => {
  const sub = 2;
  const dt = 1 / (FPS * sub);
  const w = 2 * Math.PI * freq;
  let x = 0;
  let v = 0;
  let prev = headAngle(0);
  const steps = Math.max(0, Math.floor(lf * sub));
  for (let s = 1; s <= steps; s++) {
    const h = headAngle(s / sub);
    const acc = (h - prev) / dt; // head angular velocity drives the braid the other way
    prev = h;
    v += (-w * w * x - 2 * zeta * w * v - acc * 6) * dt;
    x += v * dt;
  }
  return clamp(x, -0.8, 0.8);
};

// ---------------------------------------------------------------- bodies: topple (non-lethal takedowns)
// A person knocked off balance falls like an inverted pendulum pivoting on the feet:
// theta'' = (g / L_eff) * sin(theta), from a small push, until the body is flat; then a small
// rebound bounce. Returns the fall angle (0 upright .. PI/2 flat) at local frame lf.
export const topple = (lf: number, at: number, height = 1.8, push = 0.12): number => {
  if (lf <= at) return 0;
  const L = height * 0.62; // centre of mass of a rigid body pivoting at the feet ~ 2/3 L (thin rod)
  const sub = 4;
  const dt = 1 / (FPS * sub);
  let th = 0.02;
  let w = push * 6;
  let bounced = false;
  const steps = Math.floor((lf - at) * sub);
  for (let s = 0; s < steps; s++) {
    w += ((G / L) * Math.sin(th) * 0.75) * dt;
    th += w * dt;
    if (th >= Math.PI / 2) {
      th = Math.PI / 2;
      if (!bounced) {
        w = -w * 0.18; // body hits the floor, small rebound
        bounced = true;
      } else w = 0;
    }
  }
  return clamp(th, 0, Math.PI / 2);
};

// ---------------------------------------------------------------- projectiles with floor bounces
// Point mass with gravity, linear air drag k, floor at y = floorY, restitution e, floor friction mu.
export const bounceBody = (t: number, p0: V3, v0: V3, opts: { k?: number; e?: number; mu?: number; floorY?: number } = {}): V3 => {
  const { k = 0.25, e = 0.32, mu = 0.6, floorY = 0 } = opts;
  if (t <= 0) return p0;
  const dt = 1 / 120;
  let [x, y, z] = p0;
  let [vx, vy, vz] = v0;
  const steps = Math.floor(t / dt);
  for (let s = 0; s < steps; s++) {
    vy -= G * dt;
    vx -= vx * k * dt;
    vz -= vz * k * dt;
    vy -= vy * k * 0.3 * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    if (y < floorY) {
      y = floorY;
      if (Math.abs(vy) > 0.4) vy = -vy * e;
      else vy = 0;
      vx *= 1 - mu * 0.5;
      vz *= 1 - mu * 0.5;
    }
  }
  return [x, y, z];
};

// a burst of chunks (glass shards, wall debris, sparks): deterministic per seed
export type Chunk = { p: V3; rot: V3; s: number; life: number };
export const burst = (
  t: number,
  o: { seed: number; n: number; origin: V3; dir: V3; speed: number; spread: number; size: [number, number]; floorY?: number; e?: number; spin?: number },
): Chunk[] => {
  const out: Chunk[] = [];
  const [dx, dy, dz] = o.dir;
  for (let i = 0; i < o.n; i++) {
    const r1 = hash(o.seed * 100 + i);
    const r2 = hash(o.seed * 100 + i + 0.37);
    const r3 = hash(o.seed * 100 + i + 0.71);
    const sp = o.speed * (0.55 + 0.75 * r1);
    const v: V3 = [(dx + (r2 - 0.5) * o.spread) * sp, (dy + (r3 - 0.5) * o.spread) * sp, (dz + (hash(i * 7.1 + o.seed) - 0.5) * o.spread) * sp];
    const p = bounceBody(t, o.origin, v, { floorY: o.floorY ?? 0, e: o.e ?? 0.3 });
    const settle = Math.min(1, t / 1.2);
    const spin = (o.spin ?? 9) * (r1 - 0.5) * 2 * (1 - 0.7 * settle);
    out.push({ p, rot: [t * spin * 1.3, t * spin, t * spin * 0.7], s: o.size[0] + (o.size[1] - o.size[0]) * r3, life: t });
  }
  return out;
};

// ---------------------------------------------------------------- knockback (thrown by a blast)
// Body launched with speed v0 (m/s) along +dir, quadratic drag; lifts on a shallow arc, lands,
// slides with friction. Returns [travel along dir (m), height (m), tumble (rad)].
export const knockback = (t: number, v0: number, lift = 2.2, drag = 0.55): [number, number, number] => {
  if (t <= 0) return [0, 0, 0];
  const dt = 1 / 120;
  let x = 0;
  let y = 0;
  let vx = v0;
  let vy = lift;
  let landed = false;
  const steps = Math.floor(t / dt);
  for (let s = 0; s < steps; s++) {
    if (!landed) {
      vy -= G * dt;
      vx -= drag * vx * Math.abs(vx) * 0.05 * dt;
      y += vy * dt;
      if (y <= 0) {
        y = 0;
        landed = true;
      }
    } else vx -= Math.sign(vx) * Math.min(Math.abs(vx), 7 * dt); // sliding friction
    x += vx * dt;
  }
  return [x, y, Math.min(1.25, t * 3.2)];
};

// ---------------------------------------------------------------- smoke + frost
// Smoke puffs: each grows like a turbulent plume (r ~ sqrt t), rises slowly, thins out.
export type Puff = { p: V3; r: number; o: number };
export const smoke = (t: number, o: { seed: number; n: number; origin: V3; spread: number; rise?: number; r0?: number; life?: number }): Puff[] => {
  const out: Puff[] = [];
  const life = o.life ?? 3;
  for (let i = 0; i < o.n; i++) {
    const delay = hash(o.seed + i * 3.3) * 0.5;
    const tt = t - delay;
    if (tt <= 0) continue;
    const a = hash(o.seed * 3 + i) * Math.PI * 2;
    const d = o.spread * (0.3 + 0.7 * hash(i + o.seed * 7)) * (1 - Math.exp(-tt * 1.6));
    out.push({
      p: [o.origin[0] + Math.cos(a) * d, o.origin[1] + (o.rise ?? 0.25) * tt + hash(i * 1.7) * 0.4, o.origin[2] + Math.sin(a) * d],
      r: (o.r0 ?? 0.3) * (1 + 1.6 * Math.sqrt(tt)),
      o: clamp01(1.4 - tt / life) * clamp01(tt * 4),
    });
  }
  return out;
};
// Frost front spreading from a point at speed c, slowing as it cools (diffusion ~ sqrt t).
export const frostFront = (t: number, c = 0.35) => (t <= 0 ? 0 : c * Math.sqrt(t * 4));
// Expanding shockwave ring (sonic flash): radius and strength
export const shockwave = (t: number, speed = 6) => ({ r: t <= 0 ? 0 : speed * t, k: t <= 0 ? 0 : Math.exp(-t * 3.2) });
