import React from "react";
import { AbsoluteFill, Easing, interpolate, interpolateColors, random, useCurrentFrame } from "remotion";
import { Bloom, Grain, Vignette } from "../../LoreStyle/kit/Atmosphere";
import { AgeTag, LabelArrow, PlaceBadge } from "../../LoreStyle/kit/Overlays";
import { snoise } from "../../LoreStyle/kit/Wind";
import { Humanoid, Saber } from "../characters";
import { Cam, DepthDust, KeyFalloff, Layer, MistBands, Rolled, Spark, Svg, clamp, handheld, ink, settle, shake, toScreen } from "../common";
import { BLADE, DARK, MASTER } from "./cast";

// ============================================================================
// CHAPTER 4 · THE FALL (age 33). ASHFALL, burning ruins. Darkest chapter.
// Violence is implied (style bible): a clash flash, a blade switching off, a rolling hilt.
// ============================================================================

const Flame: React.FC<{ x: number; y: number; s: number; f: number; seed: number }> = ({ x, y, s, f, seed }) => {
  const k = (i: number) => 0.75 + 0.25 * Math.sin(f / 2.2 + seed + i * 1.7);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={-30} rx={90} ry={70} fill="#ff7a2a" opacity={0.35} style={{ filter: "blur(18px)" }} />
      <path d={`M -50 0 Q -60 ${-60 * k(0)} -20 ${-110 * k(1)} Q -10 ${-60 * k(2)} 0 ${-150 * k(3)} Q 18 ${-70 * k(4)} 30 ${-120 * k(5)} Q 64 ${-50 * k(6)} 50 0 Z`} fill="#ff8a2a" stroke="#3a1008" strokeWidth={3} />
      <path d={`M -26 0 Q -30 ${-40 * k(2)} -6 ${-70 * k(3)} Q 6 ${-40 * k(4)} 14 ${-80 * k(5)} Q 34 ${-36 * k(6)} 26 0 Z`} fill="#ffd36a" />
    </g>
  );
};

const Arch: React.FC<{ x: number; base: number; w: number; h: number; broken?: number }> = ({ x, base, w, h, broken = 0 }) => (
  <g>
    <path
      d={`M ${x - w / 2} ${base} L ${x - w / 2} ${base - h * 0.62} Q ${x - w / 2} ${base - h} ${x} ${base - h} L ${x + w * (0.1 - broken * 0.3)} ${base - h + 10} L ${x + w * 0.1} ${base - h * 0.8} L ${x + w / 2 - 40} ${base - h * 0.62 + broken * 120} L ${x + w / 2 - 40} ${base} L ${x + w / 2 - 110} ${base} L ${x + w / 2 - 110} ${base - h * 0.55} Q ${x} ${base - h * 0.85} ${x - w / 2 + 70} ${base - h * 0.55} L ${x - w / 2 + 70} ${base} Z`}
      fill="#2a1414"
      {...ink}
      strokeWidth={3}
    />
    <path d={`M ${x - w / 2} ${base} L ${x - w / 2} ${base - h * 0.62} Q ${x - w / 2} ${base - h} ${x} ${base - h}`} fill="none" stroke="#ff7a3a" strokeWidth={5} opacity={0.65} />
  </g>
);

export const AshfallSet: React.FC<{ cam: Cam; blur?: number }> = ({ cam, blur = 0 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Layer cam={cam} depth={6} blur={1.5 + blur}>
        <Svg>
          <defs>
            <linearGradient id="ashsky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0d0607" />
              <stop offset="0.6" stopColor="#3a1010" />
              <stop offset="0.85" stopColor="#8a2a14" />
            </linearGradient>
          </defs>
          <rect x={-800} y={-600} width={3520} height={2200} fill="url(#ashsky)" />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M ${-200 + i * 900} 700 C ${-260 + i * 900} 400, ${-100 + i * 900} 200, ${-160 + i * 900 + 40 * Math.sin(f / 40 + i)} -200 L ${180 + i * 900} -200 C ${120 + i * 900} 200, ${100 + i * 900} 400, ${140 + i * 900} 700 Z`} fill="#1a0a0a" opacity={0.6} />
          ))}
        </Svg>
      </Layer>
      <Layer cam={cam} depth={3.5} blur={1.2 + blur}>
        <Svg>
          <path d="M -800 760 L -800 620 L -620 620 L -600 520 L -560 620 L -300 620 L -300 560 L -200 560 L -180 640 L 260 640 L 280 540 L 340 540 L 360 640 L 900 640 L 900 600 L 1040 600 L 1060 660 L 1600 660 L 1620 560 L 1700 560 L 1720 640 L 2200 640 L 2200 580 L 2400 580 L 2400 760 Z" fill="#1f0e0e" {...ink} strokeWidth={2.5} />
          <Flame x={300} y={640} s={0.55} f={f} seed={1} />
          <Flame x={1640} y={660} s={0.6} f={f} seed={3} />
        </Svg>
        <MistBands y0={560} y1={700} color="#5a1c14" count={5} opacity={0.5} speed={1.2} seed="ashsmoke" blur={18} />
      </Layer>
      <Layer cam={cam} depth={2} blur={0.8 + blur}>
        <Svg>
          <Arch x={180} base={820} w={420} h={560} />
          <Arch x={1780} base={830} w={460} h={600} broken={1} />
          <Flame x={60} y={820} s={0.9} f={f} seed={5} />
          <Flame x={1930} y={830} s={1} f={f} seed={7} />
        </Svg>
      </Layer>
    </>
  );
};

export const AshFloor: React.FC = () => (
  <g>
    <rect x={-800} y={800} width={3520} height={700} fill="#2a1a18" />
    {new Array(10).fill(0).map((_, i) => {
      const x = -600 + random(`ashc${i}`) * 3000;
      const y = 830 + random(`ashy${i}`) * 300;
      return <path key={i} d={`M ${x} ${y} l 60 18 l 40 -12 l 70 24`} fill="none" stroke="#120a0a" strokeWidth={3} />;
    })}
    <ellipse cx={960} cy={860} rx={900} ry={60} fill="#ff6a2a" opacity={0.12} style={{ filter: "blur(20px)" }} />
  </g>
);

const headPos = (x: number, y: number, H: number) => ({ x, y: y - H + H / 12.8 });

// ---------------------------------------------------------------------------
// 4A · ASHFALL (132 f): wide, slight low angle; Master + you (left) face the dark warrior (right).
const MX = 400, YX = 820, DX = 1440, GY = 940;
const MH = 600, YH = 580, DH = 640;

export const Shot4A: React.FC = () => {
  const f = useCurrentFrame();
  const hh = handheld(f, 2, 31);
  const push = interpolate(f, [0, 132], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const cam: Cam = { x: hh.x, y: 30 - 30 * push + hh.y, zoom: 1.0 + 0.08 * push, fx: 980, fy: 560 };
  const wind = 0.6 + 0.4 * snoise(f / 12, 41);
  // the dark warrior coils at the end (anticipation for 4B's clash)
  const coil = interpolate(f, [104, 132], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const breathe = (k: number) => Math.sin(f / 9 + k);
  const mHead = toScreen(cam, ...(Object.values(headPos(MX, GY, MH)) as [number, number]));
  const dHead = toScreen(cam, ...(Object.values(headPos(DX, GY - 14 * coil, DH)) as [number, number]));
  return (
    <AbsoluteFill style={{ background: "#0d0607" }}>
      <Rolled roll={hh.roll}>
        <AshfallSet cam={cam} />
        <Layer cam={cam} depth={1}>
          <Svg>
            <AshFloor />
            {/* contact shadows (fires are behind: shadows fall toward camera) */}
            {[MX, YX, DX].map((x) => <ellipse key={x} cx={x} cy={GY + 4} rx={110} ry={16} fill="#080404" opacity={0.6} style={{ filter: "blur(5px)" }} />)}
            <g transform={`translate(${MX} ${GY})`}>
              <Humanoid variant="knight" H={MH} blink={f > 60 && f < 64 ? 1 : 0} breathe={breathe(0)} wind={wind} armL={[120, -30]} armR={[-34, -40]} saber={{ ignite: 1, angle: -66, flicker: snoise(f / 1.7, 1), length: 380, color: BLADE.master }} rim="#ff8a5a" light={1} crouch={14} lean={4} costume={MASTER} expr="focus" turn={0.7} look={0.8} />
            </g>
            <g transform={`translate(${YX} ${GY})`}>
              <Humanoid variant="knight" H={YH} blink={f > 90 && f < 94 ? 1 : 0} breathe={breathe(1)} wind={wind} armL={[130, -40]} armR={[-6, -40]} saber={{ ignite: 1, angle: -42, flicker: snoise(f / 1.7, 2), length: 370 }} rim="#ff8a5a" light={1} crouch={20} lean={5} expr="determined" turn={0.75} look={0.9} />
            </g>
            {/* dark warrior: mirrored so the blade hand and the face point left at you */}
            <g transform={`translate(${DX} ${GY}) scale(-1 1)`}>
              <Humanoid variant="knight" H={DH} blink={0} breathe={breathe(2) * 0.5} wind={wind * 1.2} armL={[110, -20]} armR={[-20 - 20 * coil, -36]} saber={{ ignite: 1, angle: -58 + 20 * coil, flicker: snoise(f / 1.4, 3), length: 400, color: BLADE.dark }} rim="#ff3a2a" light={1} crouch={10 + 24 * coil} lean={4 + 6 * coil} costume={DARK} expr="focus" turn={0.7} />
            </g>
          </Svg>
        </Layer>
      </Rolled>
      <DepthDust color="#ff8a3a" count={34} seed="4aembers" drift={[0.3, -1.6]} glow />
      <DepthDust color="#ffb46a" count={10} near seed="4anear" drift={[0.6, -2.4]} />
      <Bloom x={toScreen(cam, DX - 120, GY - 520).x} y={toScreen(cam, DX - 120, GY - 520).y} radius={420} color="#ff3b3b" strength={0.35} />
      <Bloom x={toScreen(cam, MX + 160, GY - 520).x} y={toScreen(cam, MX + 160, GY - 520).y} radius={380} color="#5fe36a" strength={0.22} />
      <KeyFalloff x={960} y={560} inner={360} outer={1300} color="10,2,2" strength={0.55} />
      <Vignette strength={0.6} />
      <Grain opacity={0.07} />
      <PlaceBadge
        title="ASHFALL"
        subtitle="BURNING RUINS · YEAR 5"
        delay={6}
        accent="#ff5a3a"
        icon={
          <g stroke="#ff5a3a" strokeWidth={2.5} fill="none" strokeLinejoin="round">
            <path d="M -22 18 L -22 -6 Q -22 -20 -8 -20 Q 6 -20 6 -6 L 6 18" />
            <path d="M 14 18 Q 6 4 16 -8 Q 18 2 24 -2 Q 30 10 22 18 Z" fill="#ff5a3a55" />
            <path d="M -28 18 L 28 18" />
          </g>
        }
      />
      <AgeTag text="AGE 33" x={toScreen(cam, YX, GY - YH - 70).x} y={toScreen(cam, YX, GY - YH - 70).y} delay={26} />
      <LabelArrow title="YOUR MASTER" x={110} y={150} targets={[{ x: mHead.x - 30, y: mHead.y - 50 }]} delay={40} size={54} />
      <LabelArrow title="DARK WARRIOR ?" x={1090} y={120} targets={[{ x: dHead.x + 40, y: dHead.y - 70 }]} delay={70} size={54} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4B · THE FALL (72 f): a 12 f clash in the wide, then a low insert: the green blade switches off,
// the hilt hits the stone and rolls; behind it, the Master's empty cloak settles. No body, no wound.
const CLASH_CUT = 12;
// clash staging: you hang back on the left; the Master steps past you into the dark warrior
const CL = { you: 330, master: 680, dark: 1400, cross: [1100, 340] as [number, number] };

export const Shot4B: React.FC = () => {
  const f = useCurrentFrame();
  if (f < CLASH_CUT) {
    const sk = shake(f, 2, 18, 10);
    const cam: Cam = { x: sk.x, y: sk.y, zoom: 1.12, fx: 980, fy: 560 };
    const wind = 1;
    const lunge = interpolate(f, [0, 3], [0.7, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    const cross = toScreen(cam, ...CL.cross);
    return (
      <AbsoluteFill style={{ background: "#0d0607" }}>
        <Rolled roll={2.5}>
          <AshfallSet cam={cam} />
          <Layer cam={cam} depth={1}>
            <Svg>
              <AshFloor />
              {[CL.you, CL.master + 80 * lunge, CL.dark - 30 * lunge].map((x, i) => <ellipse key={i} cx={x} cy={GY + 4} rx={110} ry={16} fill="#080404" opacity={0.6} style={{ filter: "blur(5px)" }} />)}
              <g transform={`translate(${CL.you} ${GY})`}>
                <Humanoid variant="knight" H={YH} blink={0} breathe={0} wind={wind} armL={[120, -50]} armR={[-6, -40]} saber={{ ignite: 1, angle: -24, length: 370 }} rim="#ff8a5a" light={1} crouch={26} lean={-4} expr="effort" mouthOpen={0.6} turn={0.75} look={0.9} />
              </g>
              <g transform={`translate(${CL.master + 80 * lunge} ${GY})`}>
                <Humanoid variant="knight" H={MH} blink={0} breathe={0} wind={wind} armL={[150, -30]} armR={[-40, -10]} saber={{ ignite: 1, angle: -62, length: 380, color: BLADE.master }} rim="#ff8a5a" light={1} crouch={30} lean={12} costume={MASTER} expr="effort" turn={0.8} />
              </g>
              <g transform={`translate(${CL.dark - 30 * lunge} ${GY}) scale(-1 1)`}>
                <Humanoid variant="knight" H={DH} blink={0} breathe={0} wind={wind * 1.3} armL={[110, -20]} armR={[-40, -14]} saber={{ ignite: 1, angle: -40, length: 400, color: BLADE.dark }} rim="#ff3a2a" light={1} crouch={34} lean={10} costume={DARK} expr="focus" turn={0.7} />
              </g>
            </Svg>
          </Layer>
        </Rolled>
        <Svg>
          <Spark x={cross.x} y={cross.y} t={(f - 1) / 10} size={260} color="#fff0c0" />
        </Svg>
        {/* local clash flash on the crossing blades: 1 f peak, 4 f decay */}
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${cross.x}px ${cross.y}px, rgba(255,246,220,0.95) 0px, rgba(255,200,150,0.3) 260px, rgba(0,0,0,0) 640px)`, opacity: interpolate(f, [1, 2, 6], [0, 1, 0], clamp), mixBlendMode: "screen" }} />
        <DepthDust color="#ff8a3a" count={34} seed="4aembers" drift={[0.3, -1.6]} glow />
        <KeyFalloff x={cross.x} y={cross.y} inner={300} outer={1200} color="10,2,2" strength={0.5} />
        <Vignette strength={0.6} />
        <Grain opacity={0.07} />
      </AbsoluteFill>
    );
  }
  // ---- the insert: low on the stone floor
  const g = f - CLASH_CUT; // 0..60
  const off = interpolate(g, [0, 4], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const fall = interpolate(g, [0, 8], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bounce = g >= 8 && g < 16 ? Math.abs(Math.sin(((g - 8) / 8) * Math.PI)) * 40 * (1 - (g - 8) / 8) : 0;
  const roll = interpolate(g, [8, 52], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const FLOOR = 860;
  const hx = interpolate(roll, [0, 1], [760, 1180]);
  const hy = interpolate(fall, [0, 1], [180, FLOOR - 16]) - bounce;
  const spin = interpolate(fall, [0, 1], [-70, 8]) + roll * 520;
  const cloak = interpolate(g, [4, 30], [0.25, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const glow = interpolate(g, [8, 56], [1, 0], clamp);
  const hh = handheld(f, 1.2, 33);
  const cam: Cam = { x: hh.x + (hx - 960) * 0.25, y: hh.y, zoom: 1.0, fx: 960, fy: 760 };
  return (
    <AbsoluteFill style={{ background: "#0d0607" }}>
      <AshfallSet cam={{ ...cam, y: cam.y + 160, zoom: 1.3 }} blur={2.5} />
      {/* the Master's empty cloak slumping to a heap behind (out of focus): a wide, low pile of cloth
          with a hood lump and folds, not a cone */}
      <Layer cam={cam} depth={1.6} blur={3}>
        <Svg>
          {(() => {
            const h = interpolate(cloak, [0.25, 1], [300, 96]); // pile height
            const w = interpolate(cloak, [0.25, 1], [150, 230]); // half width
            const cx = 640, b0 = FLOOR - 8;
            const lump = 34 * (1 - cloak);
            return (
              <g>
                <ellipse cx={cx} cy={b0 + 6} rx={w + 30} ry={16} fill="#060303" opacity={0.55} style={{ filter: "blur(4px)" }} />
                <path
                  d={`M ${cx - w - 30} ${b0} C ${cx - w} ${b0 - h * 0.45}, ${cx - w * 0.55} ${b0 - h * 0.8}, ${cx - w * 0.25} ${b0 - h * 0.78}
                      C ${cx - w * 0.1} ${b0 - h - lump}, ${cx + w * 0.18} ${b0 - h - lump}, ${cx + w * 0.3} ${b0 - h * 0.82}
                      C ${cx + w * 0.6} ${b0 - h * 0.7}, ${cx + w * 0.85} ${b0 - h * 0.4}, ${cx + w + 40} ${b0} Z`}
                  fill={MASTER.cloak}
                  {...ink}
                  strokeWidth={5}
                />
                {/* folds */}
                <path d={`M ${cx - w * 0.6} ${b0 - 4} Q ${cx - w * 0.45} ${b0 - h * 0.5} ${cx - w * 0.2} ${b0 - h * 0.72}`} fill="none" stroke={MASTER.cloakShade} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
                <path d={`M ${cx + w * 0.1} ${b0 - 4} Q ${cx + w * 0.2} ${b0 - h * 0.45} ${cx + w * 0.05} ${b0 - h * 0.85}`} fill="none" stroke={MASTER.cloakShade} strokeWidth={10} strokeLinecap="round" opacity={0.9} />
                <path d={`M ${cx + w * 0.55} ${b0 - 4} Q ${cx + w * 0.5} ${b0 - h * 0.35} ${cx + w * 0.35} ${b0 - h * 0.6}`} fill="none" stroke={MASTER.cloakShade} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
                {/* the hood, folded over at the top of the pile */}
                <path d={`M ${cx - w * 0.2} ${b0 - h * 0.8} Q ${cx + w * 0.05} ${b0 - h - lump - 18} ${cx + w * 0.32} ${b0 - h * 0.8} Q ${cx + w * 0.06} ${b0 - h * 0.62} ${cx - w * 0.2} ${b0 - h * 0.8} Z`} fill={MASTER.cloakShade} {...ink} strokeWidth={4} />
                {/* warm rim from the fires on the right */}
                <path d={`M ${cx + w * 0.3} ${b0 - h * 0.82} C ${cx + w * 0.6} ${b0 - h * 0.7}, ${cx + w * 0.85} ${b0 - h * 0.4}, ${cx + w + 40} ${b0}`} fill="none" stroke="#ff8a5a" strokeWidth={4} opacity={0.8} />
              </g>
            );
          })()}
        </Svg>
      </Layer>
      <Layer cam={cam} depth={1}>
        <Svg>
          <rect x={-600} y={FLOOR} width={3120} height={400} fill="#3e2620" />
          <ellipse cx={960} cy={FLOOR + 40} rx={900} ry={120} fill="#ff7a40" opacity={0.12} style={{ filter: "blur(30px)" }} />
          <path d={`M -600 ${FLOOR} L 2520 ${FLOOR}`} stroke="#120a0a" strokeWidth={4} />
          {new Array(8).fill(0).map((_, i) => (
            <path key={i} d={`M ${-200 + i * 330} ${FLOOR + 10 + (i % 3) * 30} l 90 22 l 60 -16 l 110 30`} fill="none" stroke="#120a0a" strokeWidth={3} />
          ))}
          <ellipse cx={hx} cy={FLOOR + 6} rx={120} ry={18} fill="#5fe36a" opacity={0.3 * glow} style={{ filter: "blur(12px)" }} />
          <ellipse cx={hx} cy={FLOOR + 2} rx={60 - bounce * 0.6} ry={9} fill="#060303" opacity={0.6 * fall} style={{ filter: "blur(3px)" }} />
          <Saber x={hx} y={hy} angle={spin} ignite={off} length={380} scale={2.2} color={BLADE.master} />
          {g >= 8 && g < 20 && <ellipse cx={760} cy={FLOOR - 6} rx={40 + (g - 8) * 10} ry={10 + (g - 8)} fill="#7a5a4a" opacity={0.5 * (1 - (g - 8) / 12)} style={{ filter: "blur(4px)" }} />}
        </Svg>
      </Layer>
      <DepthDust color="#ff8a3a" count={24} seed="4bembers" drift={[0.2, -1.2]} glow />
      <DepthDust color="#ffb46a" count={8} near seed="4bnear" drift={[0.4, -2]} />
      <KeyFalloff x={hx - cam.x * 0.3} y={FLOOR - 40} inner={420} outer={1500} color="8,2,2" strength={0.35} />
      <Vignette strength={0.5} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 4C · THE PULL (204 f): close on you. Red creeps in from the edges and into the blade; the roll
// creeps with the anger. The choice: eyes close, the red drains, the blade burns steady cyan.
const CHOICE = 150; // eyes close
export const Shot4C: React.FC = () => {
  const f = useCurrentFrame();
  const anger = interpolate(f, [8, 110, CHOICE, CHOICE + 26], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const push = interpolate(f, [0, CHOICE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const hh = handheld(f, 1.6 + 1.6 * anger, 35);
  const st = settle(f, CHOICE + 26, 1);
  const cam: Cam = { x: hh.x, y: hh.y - 30 * push + st * 6, zoom: 1.0 + 0.14 * push, fx: 900, fy: 420 };
  const roll = 4 * anger + st * 0.4 + hh.roll;
  const flick = snoise(f / 1.3, 5);
  const corrupt = Math.min(1, anger * (0.75 + 0.35 * flick));
  const color = interpolateColors(corrupt, [0, 0.55, 1], ["#38BDF8", "#b44aff", "#ff3b3b"]);
  const eyesClosed = interpolate(f, [CHOICE, CHOICE + 4], [0, 1], clamp);
  const blinkEarly = f >= 60 && f < 64 ? Math.sin(((f - 60) / 4) * Math.PI) : 0;
  const breathe = Math.sin(f / (anger > 0.5 ? 5 : 11));
  const KX = 860, KY = 2380, KH = 2250;
  // the dark warrior backs off into the smoke after the choice
  const leave = interpolate(f, [CHOICE + 6, 200], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const expr = f < 40 ? "focus" : f < CHOICE ? "determined" : "calm";
  return (
    <AbsoluteFill style={{ background: "#0d0607" }}>
      <Rolled roll={roll}>
        <AshfallSet cam={{ x: -80 + hh.x * 0.3, y: 120, zoom: 1.35, fx: 960, fy: 540 }} blur={5} />
        <Layer cam={{ ...cam, zoom: 1 }} depth={2.2} blur={4}>
          <Svg>
            <g transform={`translate(${1540 + 260 * leave} 900) scale(-1 1)`} opacity={1 - leave}>
              <Humanoid variant="knight" H={560} blink={0} breathe={0} wind={0.9} armL={[110, -20]} armR={[60, -10]} saber={{ ignite: 1 - leave * 0.8, angle: 60, length: 400, color: BLADE.dark }} rim="#ff3a2a" light={1} costume={DARK} turn={0.7} />
            </g>
          </Svg>
        </Layer>
        <Layer cam={cam} depth={1}>
          <Svg>
            <g transform={`translate(${KX} ${KY})`}>
              <Humanoid
                variant="knight"
                H={KH}
                blink={Math.max(blinkEarly, eyesClosed)}
                breathe={breathe}
                wind={0.5 + 0.4 * snoise(f / 10, 6)}
                armL={[110, -16]}
                armR={[64, -138]}
                saber={{ ignite: 1, angle: -84 + 2 * flick * anger, flicker: flick * (0.4 + anger), length: 420, color }}
                rim={interpolateColors(anger, [0, 1], ["#7fd8ff", "#ff5a4a"])}
                light={1}
                expr={expr}
                turn={0.35}
                look={0.25}
                lookY={0.1}
                headTilt={-2 * anger + (eyesClosed > 0.5 ? 3 : 0)}
              />
            </g>
          </Svg>
        </Layer>
      </Rolled>
      <DepthDust color="#ff8a3a" count={26} seed="4cembers" drift={[0.2, -1.4]} glow />
      <DepthDust color="#ffb46a" count={8} near seed="4cnear" drift={[0.4, -2.2]} />
      <Bloom x={1240} y={360} radius={560} color={color} strength={0.35} />
      {/* the pull: red creeps in from the frame edges, never over the face */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 52% 45%, rgba(0,0,0,0) ${62 - 26 * anger}%, rgba(170,10,10,${0.7 * anger}) 100%)`, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 52% 45%, rgba(0,0,0,0) ${70 - 24 * anger}%, rgba(255,40,30,${0.35 * anger}) 100%)`, mixBlendMode: "screen" }} />
      <KeyFalloff x={1000} y={420} inner={380} outer={1300} color="8,2,2" strength={0.5} />
      <Vignette strength={0.55} />
      <Grain opacity={0.07} />
    </AbsoluteFill>
  );
};
