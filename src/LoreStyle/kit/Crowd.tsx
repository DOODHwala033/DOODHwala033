import React from "react";
import { random, useCurrentFrame } from "remotion";
import { snoise } from "./Wind";

// Background people. Simplified silhouettes (no faces) so they read as
// "life in the distance" without competing with the hero. All motion is
// procedural and deterministic.

const TONES = ["#2a3248", "#3a2f45", "#24384a", "#3d3a48", "#2f2a38", "#40364a"];

// One walking figure, feet at (0,0), height 1 = 300 px
const Walker: React.FC<{ t: number; dir: 1 | -1; color: string; skin: string; h: number; bag?: boolean }> = ({ t, dir, color, skin, h, bag }) => {
  const ph = t * 0.42;
  const legA = Math.sin(ph) * 22;
  const bob = Math.abs(Math.cos(ph)) * 6;
  const armA = -Math.sin(ph) * 18;
  return (
    <g transform={`scale(${(dir * h) / 300} ${h / 300})`}>
      {/* legs */}
      {[1, -1].map((s) => (
        <g key={s} transform={`translate(0 ${-130 - bob}) rotate(${legA * s})`}>
          <rect x={-11} y={0} width={22} height={128} rx={10} fill={color} />
          <ellipse cx={8} cy={130} rx={18} ry={8} fill="#1a1a22" />
        </g>
      ))}
      {/* torso + arms */}
      <g transform={`translate(0 ${-bob})`}>
        {[1, -1].map((s) => (
          <g key={s} transform={`translate(0 -250) rotate(${armA * s})`}>
            <rect x={-9} y={0} width={18} height={105} rx={9} fill={color} opacity={s === 1 ? 1 : 0.8} />
          </g>
        ))}
        <rect x={-36} y={-262} width={72} height={140} rx={28} fill={color} />
        {bag && <rect x={-46} y={-250} width={24} height={70} rx={8} fill="#1d1d26" />}
        <circle cx={4} cy={-292} r={30} fill={skin} />
        <path d="M -28 -300 Q 4 -336 34 -298 Q 20 -312 4 -312 Q -14 -312 -28 -300 Z" fill="#1d1612" />
      </g>
    </g>
  );
};

// A lane of people walking across at a given depth (y = feet line)
export const CrowdLane: React.FC<{
  y: number;
  count?: number;
  height?: number; // px
  speed?: number; // px / frame
  seed?: string;
  blur?: number;
  opacity?: number;
  tint?: string; // multiply-ish overlay colour for depth haze
  width?: number;
}> = ({ y, count = 6, height = 160, speed = 1.4, seed = "lane", blur = 2, opacity = 1, tint, width = 1920 }) => {
  const frame = useCurrentFrame();
  const span = width + 400;
  return (
    <svg width={width} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: blur ? `blur(${blur}px)` : undefined, opacity, pointerEvents: "none" }}>
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const dir: 1 | -1 = r("d") > 0.5 ? 1 : -1;
        const v = speed * (0.75 + r("v") * 0.5);
        const x = ((((r("x") * span + dir * frame * v) % span) + span) % span) - 200;
        const h = height * (0.88 + r("h") * 0.24);
        return (
          <g key={i} transform={`translate(${x} ${y + (r("y") - 0.5) * height * 0.08})`}>
            <ellipse cx={0} cy={0} rx={h * 0.16} ry={h * 0.03} fill="#000" opacity={0.25} />
            <Walker t={frame * v * 0.35 + r("p") * 20} dir={dir} color={TONES[i % TONES.length]} skin={["#e0b48e", "#b07a52", "#7a4e33", "#f0c8a4"][i % 4]} h={h} bag={r("b") > 0.6} />
          </g>
        );
      })}
      {tint && <rect x={0} y={0} width={width} height={1080} fill={tint} opacity={0.35} style={{ mixBlendMode: "screen" }} />}
    </svg>
  );
};

// Seated coworker at a desk with a glowing monitor: head bob, typing arms,
// occasional lean back + glance, monitor light flicker on the face.
export const DeskWorker: React.FC<{ x: number; y: number; scale?: number; seed?: string; screen?: string; facing?: 1 | -1 }> = ({
  x,
  y,
  scale = 1,
  seed = "dw",
  screen = "#8fd0ff",
  facing = 1,
}) => {
  const frame = useCurrentFrame();
  const n = random(seed) * 100;
  const lean = Math.max(0, snoise(frame / 60, n)) * 10;
  const type = Math.abs(Math.sin(frame * 0.9 + n)) * 4 * (lean < 3 ? 1 : 0);
  const flick = 0.7 + 0.3 * Math.abs(snoise(frame / 6, n + 3));
  const color = TONES[Math.floor(n) % TONES.length];
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <g transform={`translate(${x} ${y}) scale(${scale * facing} ${scale})`}>
        {/* chair back */}
        <rect x={-70} y={-170} width={60} height={150} rx={20} fill="#1b1d26" />
        {/* person */}
        <g transform={`rotate(${-lean * 0.6} -40 -20)`}>
          <rect x={-60} y={-190} width={90} height={150} rx={34} fill={color} />
          <circle cx={-10 + lean * 0.4} cy={-225 + type * 0.3} r={34} fill="#d8a882" />
          <path d={`M -44 ${-232} Q -10 -272 26 -236 Q 8 -250 -10 -250 Q -30 -250 -44 -232 Z`} fill="#211814" />
          <ellipse cx={14} cy={-222} rx={12} ry={18} fill={screen} opacity={0.25 * flick} />
          <rect x={10} y={-150 - type} width={80} height={20} rx={10} fill={color} />
        </g>
        {/* desk + monitor */}
        <rect x={-20} y={-80} width={230} height={16} fill="#3a3238" />
        <rect x={40} y={-64} width={12} height={64} fill="#2a242a" />
        <rect x={150} y={-64} width={12} height={64} fill="#2a242a" />
        <rect x={86} y={-180} width={130} height={86} rx={6} fill="#14161e" />
        <rect x={92} y={-174} width={118} height={74} rx={3} fill={screen} opacity={0.75 * flick} />
        {[0, 1, 2, 3].map((k) => (
          <rect key={k} x={100} y={-166 + k * 16} width={40 + ((k * 37 + Math.floor(frame / 8)) % 60)} height={6} rx={3} fill="white" opacity={0.5} />
        ))}
        <rect x={146} y={-94} width={12} height={16} fill="#14161e" />
        <ellipse cx={150} cy={-90} rx={120} ry={40} fill={screen} opacity={0.12 * flick} />
      </g>
    </svg>
  );
};

// Auditorium audience: rows of head-and-shoulder silhouettes. Heads bob and
// turn, some people hold up phones (glowing screens), some clap on cue.
export const Audience: React.FC<{
  rows?: { y: number; scale: number; count: number }[];
  phones?: number; // fraction holding phones
  clapAt?: number; // frame claps start
  rim?: string;
  seed?: string;
  blur?: number;
}> = ({ rows = [{ y: 1060, scale: 1.25, count: 7 }, { y: 960, scale: 0.9, count: 10 }, { y: 890, scale: 0.65, count: 14 }], phones = 0.25, clapAt, rim = "#7fb0ff", seed = "aud", blur = 0 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0, overflow: "visible", filter: blur ? `blur(${blur}px)` : undefined, pointerEvents: "none" }}>
      {[...rows].reverse().map((row, ri) => (
        <g key={ri}>
          {new Array(row.count).fill(0).map((_, i) => {
            const r = (k: string) => random(`${seed}${k}${ri}-${i}`);
            const x = ((i + 0.5 + (r("x") - 0.5) * 0.5) / row.count) * 2100 - 90;
            const s = row.scale * (0.9 + r("s") * 0.2);
            const bob = snoise(frame / (30 + r("b") * 30), ri * 10 + i) * 4;
            const turn = snoise(frame / 80, ri * 20 + i) * 8;
            const phone = r("ph") < phones;
            const clapping = clapAt !== undefined && frame >= clapAt && r("c") < 0.7;
            const clapT = clapping ? Math.abs(Math.sin((frame - clapAt!) * 0.9 + i)) : 0;
            return (
              <g key={i} transform={`translate(${x} ${row.y + bob}) scale(${s})`}>
                <path d="M -95 0 C -95 -70 -60 -100 0 -100 C 60 -100 95 -70 95 0 Z" fill="#0d0f18" />
                <g transform={`rotate(${turn} 0 -110)`}>
                  <ellipse cx={0} cy={-150} rx={46} ry={54} fill="#0d0f18" />
                  {/* rim light from the stage */}
                  <path d="M -30 -196 Q 0 -212 30 -196" stroke={rim} strokeWidth={5} fill="none" opacity={0.55} />
                </g>
                {phone && (
                  <g transform={`translate(${r("px") > 0.5 ? 40 : -40} -200) rotate(${(r("pr") - 0.5) * 14})`}>
                    <rect x={-8} y={0} width={18} height={70} rx={8} fill="#0d0f18" />
                    <rect x={-26} y={-60} width={52} height={92} rx={8} fill="#141824" />
                    <rect x={-22} y={-56} width={44} height={84} rx={6} fill="#bfe0ff" opacity={0.9} />
                    <rect x={-22} y={-56} width={44} height={84} rx={6} fill="#ffffff" opacity={0.35 * Math.abs(snoise(frame / 10, i))} />
                    <ellipse cx={0} cy={-10} rx={70} ry={70} fill="#bfe0ff" opacity={0.08} />
                  </g>
                )}
                {clapping &&
                  [-1, 1].map((sd) => (
                    <ellipse key={sd} cx={sd * (6 + clapT * 18)} cy={-210 - (1 - clapT) * 4} rx={16} ry={22} fill="#141824" />
                  ))}
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  );
};
