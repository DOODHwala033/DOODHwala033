import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { Stage43 } from "../Ep43/world";
import { project } from "../Ep45/fx";
import { h, S, SHATTER, SNAP } from "./beats";
import { HookReveal, LoopBeat, Mechanism, NumberBeat } from "./diagrams";
import { EarChips, FxDefs, Grain, GLOW, TopCaption } from "./hud";
import { Bridge, bridgeCam, EAR_W, HEART_P, Turn, turnCam, TURN_PULL } from "./scene3d";
import { LOOK46, VOLT } from "./stage";
import { FPS } from "./timing";

export { DURATION as EP46_DURATION, FPS as EP46_FPS } from "./timing";
export const ep46Schema = z.object({ audioFile: z.string() });

const decay = (f: number, at: number, len: number) => (f >= at && f < at + len ? 1 - (f - at) / len : 0);

// cracked glass over the frame where the neon heart shatters
const Cracks: React.FC<{ f: number; x: number; y: number }> = ({ f, x, y }) => {
  if (f < SHATTER || f > SHATTER + 48) return null;
  const grow = Math.min(1, (f - SHATTER + 1) / 3);
  const o = f > SHATTER + 22 ? 1 - (f - SHATTER - 22) / 26 : 1;
  const rays = Array.from({ length: 13 }, (_, i) => {
    const a0 = (i / 13) * Math.PI * 2 + (i % 2) * 0.2;
    let px = x;
    let py = y;
    const pts = [`${px},${py}`];
    const len = (500 + ((i * 97) % 600)) * grow;
    for (let s = 1; s <= 6; s++) {
      const a = a0 + Math.sin(i * 3.1 + s * 1.7) * 0.25;
      px = x + Math.cos(a) * (len * s) / 6;
      py = y + Math.sin(a) * (len * s) / 6;
      pts.push(`${px},${py}`);
    }
    return pts.join(" ");
  });
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: o }}>
      {rays.map((p, i) => (
        <polyline key={i} points={p} fill="none" stroke="#FFFFFF" strokeWidth={i % 3 ? 2 : 3.5} opacity={0.85} />
      ))}
      {[90, 190, 320].map((r, i) => (
        <circle key={i} cx={x} cy={y} r={r * grow} fill="none" stroke="#FFFFFF" strokeWidth={1.5} strokeDasharray={`${40 + i * 20} ${30 + i * 15}`} opacity={0.6} />
      ))}
      <circle cx={x} cy={y} r={40} fill="rgba(255,255,255,0.35)" />
    </svg>
  );
};

// beat 6: Zenitsu's ear dissolves into a plain human ear (line art)
const EarDissolve: React.FC<{ f: number }> = ({ f }) => {
  const a = h("evolve");
  if (f < a || f >= TURN_PULL + 10) return null;
  const k = Math.min(1, (f - a) / 20);
  const out = f >= TURN_PULL ? (f - TURN_PULL) / 10 : 0;
  const thr = 1 - k;
  const draw = Math.min(1, Math.max(0, (f - a - 4) / 22));
  return (
    <div style={{ position: "absolute", inset: 0, opacity: 1 - out }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <filter id="dis46">
          <feTurbulence type="fractalNoise" baseFrequency="0.011" numOctaves={3} seed={7} />
          <feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  14 0 0 0 ${-14 * thr + 3 * k - 4 + 8 * k}`} />
        </filter>
        <rect width="1080" height="1920" fill="#000" filter="url(#dis46)" />
      </svg>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, filter: GLOW }}>
        <g transform="translate(560 1040) scale(7.5)">
          <path
            d="M -14 -44 C 22 -54 44 -24 38 8 C 34 28 14 32 12 52 C 10 66 -4 70 -14 62 M -2 -22 C 12 -26 20 -12 12 2 C 8 10 2 10 2 18"
            fill="none"
            stroke={VOLT}
            strokeWidth={1.2}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
        </g>
      </svg>
    </div>
  );
};

// ------------------------------------------------------------------ episode
// EP46 · Zenitsu hears what your lazy brain ignores
export const Ep46: React.FC<z.infer<typeof ep46Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const in3dA = f >= S[2] && f < S[3];
  const in3dB = f >= S[5] && f < S[6];
  // impacts: rgb split + shake
  let split = 0;
  for (const [at, amt, len] of [
    [SNAP, 14, 6],
    [h("eight"), 18, 8],
    [h("eight2"), 10, 6],
    [SHATTER, 16, 8],
    [h("lives"), 8, 4],
    ...S.slice(1).map((s) => [s, 10, 3]),
  ] as [number, number, number][])
    split = Math.max(split, amt * decay(f, at, len));
  const ripple = 70 * decay(f, SHATTER, 16);
  let sx = 0;
  let sy = 0;
  const shk = Math.max(decay(f, SNAP, 6) * 10, decay(f, h("eight"), 8) * 16, decay(f, SHATTER, 8) * 12);
  if (shk > 0) [sx, sy] = [Math.sin(f * 2.7) * shk, Math.cos(f * 3.3) * shk];
  const filters = [split > 0.5 ? "url(#rgb46)" : "", ripple > 1 ? "url(#rip46)" : ""].filter(Boolean).join(" ");
  const cam = in3dA ? bridgeCam(f) : turnCam(f);
  const [hx, hy] = in3dA ? project(cam, HEART_P) : [0, 0];
  void EAR_W;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FxDefs split={split} ripple={ripple} seed={f % 50} />
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)`, filter: filters || undefined }}>
        {in3dA || in3dB ? (
          <Stage43 cam={cam} t={t} look={LOOK46.grove} fogNear={10} fogFar={60} shadow={4} shadowAt={[0, 0, 0]}>
            {in3dA ? <Bridge f={f} /> : <Turn f={f} />}
          </Stage43>
        ) : null}
        {in3dA ? <Cracks f={f} x={hx} y={hy} /> : null}
        {in3dB ? <EarDissolve f={f} /> : null}
        <HookReveal />
        <Mechanism />
        <NumberBeat />
        <LoopBeat />
      </AbsoluteFill>
      <Grain seed={f % 97} o={in3dA || in3dB ? 0.05 : 0.08} />
      <EarChips />
      <TopCaption />
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};
