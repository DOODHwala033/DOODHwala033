import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { Bloom, Grain, Vignette } from "../../LoreStyle/kit/Atmosphere";
import { AgeTag, PlaceBadge } from "../../LoreStyle/kit/Overlays";
import { snoise } from "../../LoreStyle/kit/Wind";
import { Humanoid } from "../characters";
import { Cam, DepthDust, KeyFalloff, Layer, Rolled, Svg, WindLines, clamp, handheld, ink, shake } from "../common";
import { KID_EYE } from "./Ch2";

// ============================================================================
// CHAPTER 3 · THE WAR (age 30)
// ============================================================================

// ---------------------------------------------------------------------------
// 3A · WAR ROOM (72 f). Opens on a single hologram star exactly where the kid's eye glint was
// (T3 match cut), pulls back to the whole galaxy, which cracks; the right half turns red.
const G = KID_EYE; // galaxy centre = the glint position
const CRACK = 30;
const STARS = new Array(280).fill(0).map((_, i) => {
  const arm = i % 3;
  const t = random(`gt${i}`);
  const r = 30 + t * 330;
  const a = arm * ((Math.PI * 2) / 3) + t * 4.2 + (random(`ga${i}`) - 0.5) * 0.6;
  return { r, a, s: 1.5 + random(`gs${i}`) * 3.2, tw: random(`gw${i}`) * 6 };
});

export const Shot3A: React.FC = () => {
  const f = useCurrentFrame();
  const pull = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const hh = handheld(f, 1.5, 21);
  const cam: Cam = { x: hh.x * pull, y: hh.y * pull, zoom: interpolate(pull, [0, 1], [4.2, 1.02]) + 0.04 * interpolate(f, [22, 72], [0, 1], clamp), fx: G.x, fy: G.y };
  const split = interpolate(f, [CRACK + 2, CRACK + 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const crack = interpolate(f, [CRACK, CRACK + 4], [0, 1], clamp);
  const rot = f * 0.25;
  const sk = shake(f, CRACK, 6, 10);
  const blue = "#6fd3ff";
  const red = "#ff4a3a";
  const glowOn = interpolate(f, [0, 10], [1, 0.6], clamp);
  return (
    <AbsoluteFill style={{ background: "#070b16" }}>
      <Rolled roll={hh.roll}>
        {/* room: dark panelled walls with faint consoles */}
        <Layer cam={cam} depth={2.4} blur={1.5}>
          <Svg>
            <rect x={-800} y={-600} width={3520} height={2200} fill="#0b1122" />
            {new Array(12).fill(0).map((_, i) => (
              <rect key={i} x={-300 + i * 220} y={200} width={180} height={420} rx={10} fill="#111a30" {...ink} strokeWidth={3} />
            ))}
            {new Array(12).fill(0).map((_, i) => (
              <rect key={`c${i}`} x={-280 + i * 220} y={540} width={140} height={14} rx={4} fill={i % 3 ? "#1f6f8a" : "#8a3a2a"} opacity={0.6} />
            ))}
          </Svg>
        </Layer>
        <Layer cam={cam} depth={1}>
          <Svg>
            {/* round table + projector cone */}
            <ellipse cx={G.x} cy={900} rx={560} ry={110} fill="#1a2238" {...ink} strokeWidth={5} />
            <ellipse cx={G.x} cy={880} rx={520} ry={92} fill="#232d48" />
            <ellipse cx={G.x} cy={880} rx={520} ry={92} fill="none" stroke={blue} strokeWidth={3} opacity={0.5} />
            <path d={`M ${G.x - 40} 870 L ${G.x - 380} ${G.y} L ${G.x + 380} ${G.y} L ${G.x + 40} 870 Z`} fill={blue} opacity={0.07} />
            <ellipse cx={G.x} cy={872} rx={40} ry={10} fill="#bff0ff" />
            {/* the knight leans over the table, lit from below by the hologram */}
            <g transform="translate(560 1250)">
              <Humanoid variant="knight" H={980} blink={f > 50 && f < 54 ? 1 : 0} breathe={Math.sin(f / 10)} wind={0.15} armL={[96, -14]} armR={[30, 20]} rim={split > 0.3 ? "#ff8a7a" : "#7fd8ff"} light={1} lean={9} expr={f < CRACK + 2 ? "focus" : "determined"} turn={0.7} look={0.9} lookY={-0.3} headTilt={4} />
            </g>
            {/* table front lip covers the hips */}
            <path d={`M ${G.x - 600} 900 Q ${G.x} 1060 ${G.x + 600} 900 L ${G.x + 600} 1200 L ${G.x - 600} 1200 Z`} fill="#141b2e" {...ink} strokeWidth={5} />
            <path d={`M ${G.x - 600} 900 Q ${G.x} 1060 ${G.x + 600} 900`} fill="none" stroke={blue} strokeWidth={4} opacity={0.4} />
          </Svg>
        </Layer>
        {/* hologram galaxy (screen blend) */}
        <Layer cam={{ ...cam, x: cam.x + sk.x, y: cam.y + sk.y }} depth={1} style={{ mixBlendMode: "screen" }}>
          <Svg>
            <circle cx={G.x} cy={G.y} r={360} fill={blue} opacity={0.08} style={{ filter: "blur(30px)" }} />
            <g style={{ filter: "drop-shadow(0 0 6px #6fd3ff)" }}>
              {STARS.map((s, i) => {
                const a = s.a + (rot * Math.PI) / 180;
                const x0 = Math.cos(a) * s.r;
                const right = x0 > 0;
                const dx = (right ? 1 : -1) * 70 * split;
                const c = right ? interpolateColors(split, [0, 1], [blue, red]) : blue;
                return <circle key={i} cx={G.x + x0 + dx} cy={G.y + Math.sin(a) * s.r * 0.42} r={s.s * (0.7 + 0.3 * Math.sin(f / 4 + s.tw))} fill={c} />;
              })}
            </g>
            {/* the core star: same size and shape as the kid's eye glint on the first frame (T3 match cut) */}
            <g transform={`translate(${G.x} ${G.y}) scale(${(1.25 / cam.zoom) * (0.6 + 0.4 * glowOn)})`}>
              <circle r={42} fill="#bff0ff" opacity={0.5} style={{ filter: "blur(8px)" }} />
              <path d="M 0 -50 L 7 -7 L 50 0 L 7 7 L 0 50 L -7 7 L -50 0 L -7 -7 Z" fill="#effbff" />
            </g>
            {crack > 0 && (
              <path
                d={`M ${G.x} ${G.y - 200 * crack} L ${G.x + 14} ${G.y - 120 * crack} L ${G.x - 10} ${G.y - 40 * crack} L ${G.x + 12} ${G.y + 40 * crack} L ${G.x - 8} ${G.y + 120 * crack} L ${G.x + 6} ${G.y + 200 * crack}`}
                fill="none"
                stroke="#ffffff"
                strokeWidth={6}
                opacity={1 - split * 0.6}
                style={{ filter: "drop-shadow(0 0 12px #ff6a5a)" }}
              />
            )}
          </Svg>
        </Layer>
      </Rolled>
      <Bloom x={G.x} y={G.y} radius={700} color={split > 0.5 ? "#ff6a5a" : "#6fd3ff"} strength={0.35} />
      <KeyFalloff x={G.x - 200} y={G.y + 100} inner={300} outer={1200} color="4,6,14" strength={0.55} />
      <Vignette strength={0.55} />
      <Grain opacity={0.06} />
      {f > 24 && <AgeTag text="AGE 30" x={330} y={170} delay={26} />}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 3B · THE FRONT (132 f). Lateral tracking wide, left → right: you lead soldiers across a ridge.
const BLASTS = [
  { at: 10, x: 1500, y: 560, r: 120 },
  { at: 38, x: 520, y: 580, r: 150 },
  { at: 64, x: 1250, y: 540, r: 110 },
  { at: 92, x: 1800, y: 570, r: 160 },
  { at: 112, x: 800, y: 560, r: 120 },
];

const Trooper: React.FC<{ x: number; y: number; s: number; ph: number; f: number }> = ({ x, y, s, ph, f }) => {
  const run = Math.sin(f / 3.2 + ph);
  const bob = Math.abs(run) * 8;
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s})`}>
      {/* legs */}
      <path d={`M -6 -60 L ${-14 - 18 * run} 0`} stroke="#1b1312" strokeWidth={16} strokeLinecap="round" />
      <path d={`M 6 -60 L ${14 + 18 * run} 0`} stroke="#1b1312" strokeWidth={16} strokeLinecap="round" />
      {/* armoured torso + backpack */}
      <path d="M -24 -130 L 22 -130 L 18 -58 L -20 -58 Z" fill="#241a18" />
      <rect x={-38} y={-126} width={18} height={44} rx={5} fill="#241a18" />
      {/* helmet with a T-visor glint */}
      <path d="M -22 -134 Q -22 -170 0 -172 Q 22 -170 22 -134 L 16 -128 L -16 -128 Z" fill="#2c2220" />
      <path d="M -2 -156 L 18 -156 M 8 -156 L 8 -140" stroke="#ffb46a" strokeWidth={4} opacity={0.8} />
      {/* rifle held across */}
      <path d="M -10 -110 L 56 -124" stroke="#140e0d" strokeWidth={9} strokeLinecap="round" />
      <path d="M 22 -130 L 22 -58" stroke="#ff9a4a" strokeWidth={3} opacity={0.5} />
    </g>
  );
};

export const Shot3B: React.FC = () => {
  const f = useCurrentFrame();
  const track = interpolate(f, [0, 132], [0, 420]);
  const hh = handheld(f, 3, 23);
  const sk = BLASTS.reduce((a, b) => {
    const s = shake(f, b.at, 7, 9);
    return { x: a.x + s.x, y: a.y + s.y };
  }, { x: 0, y: 0 });
  const cam: Cam = { x: track + hh.x + sk.x, y: hh.y + sk.y, zoom: 1.05, fx: 960, fy: 600 };
  const roll = interpolate(f, [0, 132], [-3, -2]) + hh.roll;
  // the knight runs at camera speed (holds frame-centre-left), cloak streaming
  const kx = 820 + track * 1.0;
  const st = Math.sin(f / 3.4);
  const KH = 520;
  const wind = 1.15 + 0.25 * snoise(f / 6, 5);
  const fire = (b: (typeof BLASTS)[number]) => interpolate(f, [b.at, b.at + 16], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "#3a1a14" }}>
      <Rolled roll={roll}>
        <Layer cam={cam} depth={7} blur={1.5}>
          <Svg>
            <defs>
              <linearGradient id="frsky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2c1418" />
                <stop offset="0.5" stopColor="#9a3a24" />
                <stop offset="0.85" stopColor="#f08a3a" />
              </linearGradient>
            </defs>
            <rect x={-800} y={-500} width={4000} height={1900} fill="url(#frsky)" />
            {/* smoke columns */}
            {[200, 900, 1700, 2500].map((x, i) => (
              <path key={x} d={`M ${x} 640 C ${x - 60} 420, ${x + 80} 260, ${x + 20 + 30 * Math.sin(f / 30 + i)} -100 L ${x + 260} -100 C ${x + 200} 240, ${x + 140} 420, ${x + 120} 640 Z`} fill="#2a1612" opacity={0.55} />
            ))}
          </Svg>
        </Layer>
        <Layer cam={cam} depth={4} blur={1}>
          <Svg>
            {/* ruined skyline far away */}
            <path d="M -800 660 L -600 660 L -600 560 L -520 560 L -520 600 L -380 600 L -380 520 L -300 500 L -280 660 L 200 660 L 200 580 L 320 580 L 320 620 L 600 620 L 600 540 L 640 520 L 680 540 L 680 660 L 1300 660 L 1300 590 L 1420 590 L 1440 560 L 1500 600 L 1500 660 L 2100 660 L 2100 560 L 2200 560 L 2200 660 L 3200 660 L 3200 900 L -800 900 Z" fill="#3d1c16" {...ink} strokeWidth={2.5} />
            {BLASTS.map((b, i) => {
              const t = fire(b);
              if (t <= 0 || t >= 1) return null;
              const bx = b.x + track * 0.25;
              return (
                <g key={i}>
                  <circle cx={bx} cy={b.y} r={b.r * (0.3 + 0.9 * Easing.out(Easing.cubic)(t))} fill="#ffcf6a" opacity={(1 - t) * 0.6} style={{ filter: "blur(10px)" }} />
                  {/* hand-drawn fireball: spiky flame ring with an ink line, then a smoke puff */}
                  <path
                    d={new Array(14).fill(0).map((_, k) => {
                      const a = (k / 14) * Math.PI * 2;
                      const rr = b.r * (0.25 + 0.75 * Easing.out(Easing.cubic)(t)) * (k % 2 ? 0.62 : 1);
                      return `${k ? "L" : "M"} ${bx + Math.cos(a) * rr} ${b.y + Math.sin(a) * rr * 0.8}`;
                    }).join(" ") + " Z"}
                    fill="#ff9a3a"
                    stroke="#3a1610"
                    strokeWidth={3}
                    opacity={Math.max(0, 1 - t * 1.4)}
                  />
                  <circle cx={bx} cy={b.y} r={b.r * 0.5 * (0.3 + t)} fill="#fff4c8" opacity={Math.max(0, 1 - t * 2.5)} />
                  <circle cx={bx} cy={b.y - 60 * t} r={b.r * (0.5 + t)} fill="#3a2018" opacity={0.6 * t * (1 - t) * 3} />
                </g>
              );
            })}
          </Svg>
        </Layer>
        {/* rear rank of soldiers on the far slope */}
        <Layer cam={cam} depth={2} blur={0.6}>
          <Svg>
            <path d="M -800 760 Q 400 690 1400 730 Q 2200 760 3400 700 L 3400 1000 L -800 1000 Z" fill="#4a2018" {...ink} strokeWidth={2.5} />
            {new Array(9).fill(0).map((_, i) => (
              <Trooper key={i} x={-200 + i * 300 + track * 0.9 * 2 * 0.5} y={738 + (i % 2) * 10} s={0.55} ph={i * 1.3} f={f} />
            ))}
          </Svg>
        </Layer>
        {/* the ridge you charge across */}
        <Layer cam={cam} depth={1}>
          <Svg>
            <path d="M -800 880 Q 600 820 1600 860 Q 2600 900 3600 840 L 3600 1300 L -800 1300 Z" fill="#2e1410" {...ink} strokeWidth={4} />
            <path d="M -800 880 Q 600 820 1600 860 Q 2600 900 3600 840" fill="none" stroke="#ff8a3a" strokeWidth={5} opacity={0.6} />
            {[-0.9, -0.55, 0.45, 0.8].map((k, i) => (
              <Trooper key={i} x={kx + k * 520} y={872 - (i % 2) * 6} s={0.95} ph={i * 2.1} f={f} />
            ))}
            <g transform={`translate(${kx} ${878 - Math.abs(st) * 7})`}>
              <Humanoid variant="knight" H={KH} blink={0} breathe={0} wind={wind} armL={[140 + 10 * st, -30]} armR={[-30, -40]} saber={{ ignite: 1, angle: -78 + 4 * st, flicker: snoise(f / 1.6, 7), length: 380 }} rim="#ffb46a" light={1} lean={7} stride={st} expr="determined" turn={0.8} look={0.8} mouthOpen={0.7} />
            </g>
          </Svg>
        </Layer>
      </Rolled>
      <WindLines count={10} y0={300} y1={900} color="#ffcf9a" seed="3bwind" speed={-30} />
      <DepthDust color="#ffb46a" count={30} seed="3bembers" drift={[-1.4, -1.2]} glow />
      <DepthDust color="#ffcf8a" count={10} near seed="3bnear" drift={[-3, -1]} />
      <Bloom x={1300} y={600} radius={900} color="#ff9a4a" strength={0.35} />
      <KeyFalloff x={960} y={620} inner={420} outer={1400} color="30,8,6" strength={0.45} />
      <Vignette strength={0.5} />
      <Grain opacity={0.07} />
      <PlaceBadge
        title="VEYRA FRONT"
        subtitle="THE DIVIDE WAR · YEAR 2"
        delay={8}
        accent="#ff8a4a"
        icon={
          <g stroke="#ff8a4a" strokeWidth={2.5} fill="none" strokeLinejoin="round">
            <path d="M -22 18 L -22 -18 L 0 -8 L -22 2" fill="#ff8a4a33" />
            <path d="M -26 18 L 26 18" />
            <circle cx={14} cy={2} r={10} />
            <path d="M 14 -14 L 14 18 M -2 2 L 30 2" />
          </g>
        }
      />
    </AbsoluteFill>
  );
};
