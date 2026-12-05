import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bloom, Grain, Particles, Vignette } from "../LoreStyle/kit/Atmosphere";
import { AgeTag, PlaceBadge } from "../LoreStyle/kit/Overlays";
import { snoise } from "../LoreStyle/kit/Wind";
import { Humanoid, pose, Expr } from "./characters";
import { Cam, Rolled, DepthDust, FloorShadow, KeyFalloff, Layer, MistBands, Spark, Svg, WindLines, clamp, handheld, ink, shake } from "./common";

// SHOT 02 · Trial (0:03-0:07, 96 f). Cliffside temple courtyard.
// 35 mm anamorphic, eye level; curved-track orbit around the Padawan that
// accelerates to the 5.2 s accent (local f53: bolt deflected), stones
// levitate by the left hand, braid + hem in the wind. Robe sweep at 6.8 s.
const ACCENT = 53;
const FIG = { x: 880, y: 990, H: 700 }; // a third left: the remote owns the right third
// v2 coverage: wide orbit (0-1.83 s) → straight cut → medium on the deflection
const CUT = 44;

const Column: React.FC<{ x: number; top: number; w: number; h: number }> = ({ x, top, w, h }) => (
  <g>
    <rect x={x - w / 2} y={top + 40} width={w} height={h - 80} fill="#b3aa94" {...ink} strokeWidth={3} />
    <rect x={x - w / 2} y={top + 40} width={w * 0.3} height={h - 80} fill="#8f8775" opacity={0.8} />
    {[0.2, 0.4, 0.6, 0.8].map((k) => (
      <line key={k} x1={x - w / 2 + w * k} y1={top + 50} x2={x - w / 2 + w * k} y2={top + h - 50} stroke="#857d6c" strokeWidth={3} opacity={0.7} />
    ))}
    <rect x={x + w / 2 - 8} y={top + 40} width={5} height={h - 80} fill="#fff3cf" opacity={0.7} />
    <rect x={x - w / 2 - 18} y={top} width={w + 36} height={44} rx={4} fill="#d8cfb6" {...ink} strokeWidth={3} />
    <rect x={x - w / 2 - 24} y={top + h - 44} width={w + 48} height={44} rx={4} fill="#c9c0a6" {...ink} strokeWidth={3} />
  </g>
);

const ease2 = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });

export const Shot2Trial: React.FC = () => {
  const f = useCurrentFrame();
  // orbit accelerates into the accent, then eases out
  const close = f >= CUT;
  const ox = interpolate(f, [0, ACCENT, 96], [-260, 140, 260], {
    ...clamp,
    easing: Easing.inOut(Easing.quad),
  });
  const hcam = handheld(f, 3, 2);
  // v4: dutch roll ("rotation off frame"): the wide tilts against the orbit, the medium counter-rolls into the hit
  const roll = f < CUT
    ? interpolate(f, [0, CUT], [-4, 1.5], { ...clamp, easing: Easing.inOut(Easing.sin) })
    : interpolate(f, [CUT, ACCENT, 96], [3, 1.2, -1.5], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const sk = shake(f, ACCENT, 16, 10); // impact on the deflection
  const cam: Cam = close
    ? { x: 170 + ox * 0.3 + hcam.x + sk.x, y: -90 + hcam.y + sk.y, zoom: 1.4 + 0.07 * ease2(f, CUT, 96), fx: FIG.x, fy: 600 }
    : { x: ox + hcam.x, y: 0 + hcam.y, zoom: 1.04 + 0.05 * ease2(f, 0, CUT), fx: FIG.x, fy: 600 };
  const turn = interpolate(f, [0, 96], [14, -14], clamp); // perspective "orbit" on the character plane
  const wind = 0.55 + 0.45 * snoise(f / 18, 5);
  const blink = f >= 20 && f < 24 ? Math.sin(((f - 20) / 4) * Math.PI) : 0;
  const breathe = Math.sin((f / 24) * Math.PI * 2 * 0.4);

  // the pivot: blade swings to meet the bolt at the accent
  const swing = interpolate(f, [ACCENT - 8, ACCENT, ACCENT + 10], [0, 1, 0.7], {
    ...clamp,
    easing: Easing.out(Easing.back(1.6)),
  });
  // the blade swings OUT toward the remote to meet the bolt (not straight up)
  // v4 opening action: a full saber twirl in the hand (skill read), arm lifts through it
  const twirl = interpolate(f, [0, 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const twirlPrev = interpolate(f - 2, [0, 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const armR: [number, number] = [-24 + 6 * swing - 14 * Math.sin(Math.PI * twirl), -34 + 14 * swing + 10 * Math.sin(Math.PI * twirl)];
  const saberAngle = -52 + 22 * swing - 360 * (1 - twirl);
  const armL: [number, number] = [118 - 10 * swing, -22];
  // anticipation (crouch + coil away) → pivot (lean into the blade) → follow-through
  const coil = interpolate(f, [ACCENT - 9, ACCENT - 3, ACCENT, ACCENT + 6, ACCENT + 16], [0, 1, 0.2, -0.35, 0], clamp);
  const crouch = 22 * Math.max(0, coil) + 6;
  const lean = -5 * coil + 3 * swing;
  const weight = 6 * Math.sin((f / 24) * Math.PI * 0.8); // idle weight shift between hips

  // eyes lead, the head follows 3 f later, the body last (overlapping action)
  const coilLag = interpolate(f - 3, [ACCENT - 9, ACCENT - 3, ACCENT, ACCENT + 6, ACCENT + 16], [0, 1, 0.2, -0.35, 0], clamp);
  const headLag = -6 * coilLag + 2 * Math.sin(f / 20) + 3 * interpolate(f, [ACCENT - 14, ACCENT - 8], [0, 1], clamp);
  // squash on the coil, stretch on the snap (chibi bodies sell weight this way)
  const squash = 0.05 * Math.max(0, coil) - 0.035 * Math.max(0, swing - 0.6) * (f < ACCENT + 6 ? 1 : 0);
  // acting: calm → focus as the remote charges → effort shout on the hit → determined
  const expr: Expr = f < ACCENT - 16 ? "calm" : f < ACCENT - 2 ? "focus" : f < ACCENT + 9 ? "effort" : "determined";
  const mouthOpen = interpolate(f, [ACCENT - 2, ACCENT + 1, ACCENT + 9], [0.2, 1, 0.5], clamp);
  const look = interpolate(f, [ACCENT - 18, ACCENT - 12], [0.2, 0.9], clamp);
  const swingPrev = interpolate(f - 2, [ACCENT - 8, ACCENT, ACCENT + 10], [0, 1, 0.7], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const smear = f > ACCENT - 7 && f < ACCENT + 4 ? -52 + 22 * swingPrev : f > 0 && f < 17 ? -52 - 360 * (1 - twirlPrev) : null;

  // locate the blade so the bolt lands on it (same maths as the rig)
  const P = pose("padawan", FIG.H, { armL, armR, lean, shift: weight, crouch });
  const hb = P.blade(saberAngle, 250);
  const hit = { x: FIG.x + hb.x, y: FIG.y + hb.y };
  const handL = P.handL;

  // training remote (P03) hovers, glows, fires at ACCENT-5
  const remote = { x: 1420 + 18 * snoise(f / 30, 1), y: 430 + 14 * Math.sin(f / 9) };
  const charge = interpolate(f, [ACCENT - 14, ACCENT - 5], [0, 1], clamp) * (f < ACCENT - 4 ? 1 : 0);
  const boltT = interpolate(f, [ACCENT - 5, ACCENT], [0, 1], clamp);
  const boltOn = f >= ACCENT - 5 && f <= ACCENT;
  const deflectT = interpolate(f, [ACCENT, ACCENT + 9], [0, 1], clamp);
  const sparkT = (f - ACCENT) / 10;

  // FX02: three river stones rise and orbit the open left hand
  const stoneRise = interpolate(f, [4, 26], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const stones = [
    { r: 24, c: "#bdb6a7", ph: 0 },
    { r: 19, c: "#9aa0a3", ph: 2.1 },
    { r: 15, c: "#7d878e", ph: 4.2 },
  ];

  return (
    <AbsoluteFill style={{ background: "#cfd8dc" }}>
      <Rolled roll={roll + hcam.roll}>
      {/* BG: pale-gold sky, misty drop, temple spires */}
      <Layer cam={cam} depth={6} blur={2}>
        <Svg>
          <defs>
            <linearGradient id="s2sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#a9c0cf" />
              <stop offset="0.6" stopColor="#dfe3d8" />
              <stop offset="1" stopColor="#f2e6c6" />
            </linearGradient>
          </defs>
          <rect x={-600} y={-200} width={3120} height={1400} fill="url(#s2sky)" />
          <circle cx={1500} cy={330} r={90} fill="#fff6dc" opacity={0.9} />
        </Svg>
      </Layer>
      <Layer cam={cam} depth={4} blur={1.5}>
        <Svg>
          <path d="M -400 640 L -100 420 L 120 560 L 380 360 L 640 560 L 900 400 L 1160 580 L 1420 380 L 1700 560 L 1980 420 L 2300 600 L 2300 900 L -400 900 Z" fill="#91a7b8" />
          <path d="M 380 360 L 330 410 L 360 400 L 400 420 L 430 395 Z M 1420 380 L 1370 430 L 1410 420 L 1440 438 L 1470 420 Z M 900 400 L 860 440 L 900 432 L 940 445 Z" fill="#eef3f5" />
          {/* temple spires */}
          {[[1180, 360, 150], [1225, 320, 190], [1270, 380, 130]].map(([x, top, h], i) => (
            <path key={i} d={`M ${x - 16} ${top + h} L ${x - 12} ${top + 20} L ${x} ${top} L ${x + 12} ${top + 20} L ${x + 16} ${top + h} Z`} fill="#6f7f8c" />
          ))}
        </Svg>
      </Layer>
      <Layer cam={cam} depth={3.2} blur={1.5}>
        <Svg>
          <path d="M -400 700 L 0 520 L 260 640 L 560 500 L 860 650 L 1240 520 L 1560 660 L 1900 540 L 2300 680 L 2300 900 L -400 900 Z" fill="#7f95a6" />
        </Svg>
        <MistBands y0={600} y1={720} color="#f4f1e8" count={6} opacity={0.75} speed={2.4} seed="s2cloud" blur={16} />
      </Layer>
      {/* MG: balustrade + flagstone terrace with geometric inlay */}
      <Layer cam={cam} depth={1.5} blur={1}>
        <Svg>
          <rect x={-500} y={700} width={2920} height={20} fill="#d6ccb2" {...ink} strokeWidth={2} />
          {new Array(40).fill(0).map((_, i) => (
            <rect key={i} x={-480 + i * 74} y={720} width={30} height={46} rx={6} fill="#c3b99f" {...ink} strokeWidth={2} />
          ))}
          <rect x={-500} y={762} width={2920} height={18} fill="#b1a78e" {...ink} strokeWidth={2} />
          <rect x={-500} y={780} width={2920} height={400} fill="#b4ae9d" />
          {new Array(9).fill(0).map((_, i) => (
            <line key={`h${i}`} x1={-500} y1={780 + i * i * 6 + i * 14} x2={2420} y2={780 + i * i * 6 + i * 14} stroke="#8e8878" strokeWidth={2} />
          ))}
          {new Array(31).fill(0).map((_, i) => {
            const x = -540 + i * 100;
            return <line key={`v${i}`} x1={960 + (x - 960) * 0.35} y1={780} x2={960 + (x - 960) * 1.6} y2={1180} stroke="#8e8878" strokeWidth={2} />;
          })}
          <ellipse cx={960} cy={960} rx={430} ry={70} fill="none" stroke="#e2cf9c" strokeWidth={5} />
          <ellipse cx={960} cy={960} rx={300} ry={46} fill="none" stroke="#e2cf9c" strokeWidth={2.5} opacity={0.7} />
          {/* v4: extras in depth (newer reference stages background characters behind the lead):
              two apprentices spar on the far terrace, blades clashing on their own rhythm */}
          {[{ x: 1330, s: 1, ph: 0 }, { x: 1470, s: -1, ph: Math.PI }].map((e, i) => {
            const sw = Math.sin(f / 4.5 + e.ph);
            return (
              <g key={i} transform={`translate(${e.x} 880) scale(${e.s} 1)`}>
                <ellipse cx={0} cy={4} rx={34} ry={6} fill="#3a3528" opacity={0.35} />
                <Humanoid variant="padawan" H={190} blink={0} breathe={0} wind={wind} armL={[100, -10]} armR={[-30 + 22 * sw, -20 + 10 * sw]} saber={{ ignite: 1, angle: -40 + 30 * sw, length: 260 }} rim="#fff2c4" lean={3 * sw} crouch={4 + 3 * Math.abs(sw)} expr="focus" turn={0.6} light={e.s} />
              </g>
            );
          })}
        </Svg>
      </Layer>
      {/* character plane */}
      <AbsoluteFill style={{ perspective: 1600 }}>
        <Layer cam={cam} depth={1}>
          <AbsoluteFill style={{ transform: `rotateY(${turn}deg)`, transformOrigin: `${FIG.x}px 700px` }}>
            <Svg>
              <FloorShadow x={FIG.x} y={FIG.y} skew={0.55} squash={-0.24} opacity={0.45} blur={5}>
                <Humanoid variant="padawan" H={FIG.H} blink={0} breathe={0} wind={wind} armL={armL} armR={armR} saber={null} rim="#000" crouch={crouch} lean={lean} shift={weight} squash={squash} silhouette />
              </FloorShadow>
              <ellipse cx={FIG.x} cy={FIG.y + 4} rx={120} ry={16} fill="#3a3528" opacity={0.45} style={{ filter: "blur(4px)" }} />
              {/* stones */}
              {stones.map((s, i) => {
                const t = f / 24;
                const sx = FIG.x + handL.x - 110 + Math.cos(t * 1.6 + s.ph) * 75;
                const groundY = FIG.y - 8;
                const airY = FIG.y + handL.y - 60 + Math.sin(t * 2.2 + s.ph) * 34 - i * 18;
                const sy = groundY + (airY - groundY) * stoneRise;
                return (
                  <g key={i}>
                    <ellipse cx={sx} cy={FIG.y - 2} rx={s.r} ry={5} fill="#4a4538" opacity={0.22 * stoneRise} />
                    <path d={`M ${sx - s.r} ${sy} Q ${sx - s.r} ${sy - s.r * 1.1} ${sx} ${sy - s.r} Q ${sx + s.r * 1.1} ${sy - s.r * 0.9} ${sx + s.r} ${sy} Q ${sx + s.r * 0.8} ${sy + s.r * 0.9} ${sx} ${sy + s.r * 0.8} Q ${sx - s.r} ${sy + s.r * 0.8} ${sx - s.r} ${sy} Z`} fill={s.c} {...ink} strokeWidth={3.5} />
                    <path d={`M ${sx - s.r * 0.5} ${sy - s.r * 0.5} Q ${sx} ${sy - s.r * 0.8} ${sx + s.r * 0.5} ${sy - s.r * 0.5}`} fill="none" stroke="#f4f1ea" strokeWidth={3} strokeLinecap="round" />
                    {/* wind trails */}
                    <path d={`M ${sx - s.r - 50} ${sy + 4} Q ${sx - s.r - 20} ${sy - 6} ${sx - s.r - 4} ${sy}`} fill="none" stroke="#ffffff" strokeWidth={2.5} opacity={0.6 * stoneRise} strokeLinecap="round" />
                  </g>
                );
              })}
              <g transform={`translate(${FIG.x} ${FIG.y})`}>
                <Humanoid
                  variant="padawan"
                  H={FIG.H}
                  blink={blink}
                  breathe={breathe}
                  wind={wind}
                  armL={armL}
                  armR={armR}
                  saber={{ ignite: 1, angle: saberAngle, flicker: snoise(f / 2, 9), length: 330, smear }}
                  look={look}
                  lookY={-0.6}
                  expr={expr}
                  mouthOpen={mouthOpen}
                  squash={squash}
                  light={1}
                  emote={{ kind: "sweat", t: (f - ACCENT - 3) / 14 }}
                  rim="#fff2c4"
                  openLeftHand
                  crouch={crouch}
                  lean={lean}
                  shift={weight}
                  headTilt={headLag}
                />
              </g>
              {/* training remote */}
              <g transform={`translate(${remote.x} ${remote.y})`}>
                <circle r={44} fill="#8d969c" {...ink} strokeWidth={5} />
                <path d="M -44 -4 Q 0 -30 44 -4" fill="none" stroke="#1f1612" strokeWidth={4} />
                <path d="M -40 18 Q 0 0 40 18" fill="none" stroke="#1f1612" strokeWidth={4} />
                <circle cx={-6} cy={-6} r={15} fill="#4b5359" {...ink} strokeWidth={3} />
                <circle cx={-6} cy={-6} r={7} fill="#f0a23a" />
                <circle cx={-6} cy={-6} r={18 * charge} fill="#ffb54a" opacity={0.6 * charge} style={{ filter: "blur(6px)" }} />
                <ellipse cx={24} cy={4} rx={5} ry={8} fill="#2e3438" />
                <path d="M -28 -26 Q -14 -36 4 -36" fill="none" stroke="#e7eef2" strokeWidth={4} strokeLinecap="round" />
              </g>
              {/* bolt in, deflected bolt out */}
              {boltOn && (
                <line
                  x1={remote.x - 10 + (hit.x - remote.x) * Math.max(0, boltT - 0.35)}
                  y1={remote.y + (hit.y - remote.y) * Math.max(0, boltT - 0.35)}
                  x2={remote.x - 10 + (hit.x - remote.x) * boltT}
                  y2={remote.y + (hit.y - remote.y) * boltT}
                  stroke="#ffb347"
                  strokeWidth={9}
                  strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 10px #ff9a2a)" }}
                />
              )}
              {deflectT > 0 && deflectT < 1 && (
                <line
                  x1={hit.x + (deflectT - 0.25) * 900}
                  y1={hit.y - (deflectT - 0.25) * 520}
                  x2={hit.x + deflectT * 900}
                  y2={hit.y - deflectT * 520}
                  stroke="#ffb347"
                  strokeWidth={8}
                  strokeLinecap="round"
                  style={{ filter: "drop-shadow(0 0 10px #ff9a2a)" }}
                />
              )}
              <Spark x={hit.x} y={hit.y} t={sparkT} size={150} />
            </Svg>
          </AbsoluteFill>
        </Layer>
      </AbsoluteFill>
      {/* FG: fluted stone columns (strong parallax sells the orbit) */}
      <Layer cam={cam} depth={0.55} blur={3}>
        <Svg>
          <Column x={180} top={-60} w={130} h={1100} />
          <Column x={470} top={-40} w={110} h={1060} />
          <Column x={1790} top={-60} w={130} h={1100} />
        </Svg>
      </Layer>
      </Rolled>
      <Particles color="#ffffff" count={22} seed="court" rise={6} />
      {/* air: wind streaks + near, out-of-focus motes on a faster plane */}
      <WindLines count={close ? 7 : 10} y0={180} y1={880} color="#ffffff" seed="s2wind" speed={close ? 50 : 36} />
      <DepthDust color="#fff6e0" count={10} near seed="s2near" drift={[2.2, -0.3]} />
      <KeyFalloff x={1500} y={330} inner={500} outer={1700} color="40,46,60" strength={0.3} />
      <Bloom x={1500} y={330} radius={820} color="#fff3d2" strength={0.5} />
      {f >= ACCENT && f < ACCENT + 3 && <AbsoluteFill style={{ background: "#fff6dc", opacity: 0.35 * (1 - (f - ACCENT) / 3) }} />}
      <Vignette strength={0.32} />
      <Grain opacity={0.05} />
      <AgeTag text="AGE 14" x={1600} y={190} delay={close ? CUT + 3 : 8} />
      {!close && <PlaceBadge
        title="SKYREACH"
        subtitle="CLIFFSIDE TEMPLE · TRAINING"
        delay={10}
        accent="#f2cf7a"
        icon={
          <g stroke="#f2cf7a" strokeWidth={2.5} fill="none" strokeLinejoin="round">
            <path d="M -18 20 L -14 -6 L -10 -14 L -6 -6 L -2 20 Z" />
            <path d="M -2 20 L 2 -16 L 7 -24 L 12 -16 L 16 20 Z" fill="#f2cf7a33" />
            <path d="M -26 20 L 26 20" />
            <circle cx={18} cy={-18} r={5} fill="#f2cf7a" />
          </g>
        }
      />}
    </AbsoluteFill>
  );
};
