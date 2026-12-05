import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bloom, Grain, LightShafts, Particles, Vignette } from "../LoreStyle/kit/Atmosphere";
import { AgeTag, LabelArrow } from "../LoreStyle/kit/Overlays";
import { snoise } from "../LoreStyle/kit/Wind";
import { Baby, BABY_EYE } from "./characters";
import { Cam, FloorPool, FloorShadow, KeyFalloff, Layer, PAL, Rolled, Svg, clamp, ease, handheld, ink } from "./common";

// SHOT 01 · Birth (0:00-0:03, 72 f). Frontier homestead nursery.
// 50 mm, high angle 30° down, slow dolly push toward the cradle (35 cm),
// 2° roll settles at 2.5 s, ends on a golden eye highlight → whip-pan.
const CRADLE = { x: 900, y: 770 };
// v2 coverage: wide (0-1.8 s) → straight cut → close insert on the face
// (1.8-3.0 s), as the bible's "closer detail / eye-highlight cut" panel asks.
const CUT = 43;
const FACE = { x: 884, y: 646 };

const Pot: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 -70 L 22 -70 L 18 -58 Q 48 -40 44 -10 Q 40 6 0 8 Q -40 6 -44 -10 Q -48 -40 -18 -58 Z" fill={c} {...ink} strokeWidth={3} />
    <path d="M -44 -10 Q -40 6 0 8 Q -30 0 -34 -30 Q -36 -46 -18 -58 Q -48 -40 -44 -10 Z" fill="#000" opacity={0.18} />
    <path d="M -36 -34 Q 0 -26 36 -34" fill="none" stroke="#f0c79a" strokeWidth={3} opacity={0.6} />
  </g>
);

// v9 (full video): `epilogue` replays this nursery for the close (7A): no reach and no lift; the wooden
// sphere rolls in from the left and stops where it lay at the birth, and the camera dollies in
// one continuous move onto a new baby's eye glint. Without the prop, nothing changes.
export const EPILOGUE_LEN = 132;
export const Shot1Birth: React.FC<{ epilogue?: boolean }> = ({ epilogue = false }) => {
  const f = useCurrentFrame();
  const ep = epilogue;
  const close = !ep && f >= CUT;
  const hh = handheld(f, 2.5, 1);
  // wide: high-angle dolly push (35 cm ≈ +14 %), 2° roll settling
  const p = ease(f, 0, CUT, 0, 1, Easing.out(Easing.sin));
  // close: slow push on the eyes, accelerating into the whip (speed ramp)
  const q = ease(f, CUT, 72, 0, 1, Easing.in(Easing.quad));
  const dolly = ep ? ease(f, 52, EPILOGUE_LEN, 0, 1, Easing.inOut(Easing.cubic)) : 0;
  const cam: Cam = ep
    ? { x: (FACE.x - 960) * dolly + hh.x * (1 - dolly), y: (FACE.y - 560) * dolly + hh.y * (1 - dolly), zoom: 1 + 0.06 * ease(f, 0, 52) + 1.94 * dolly, fx: FACE.x, fy: FACE.y }
    : close
    ? { x: FACE.x - 960 + 60 * q + hh.x, y: FACE.y - 560 + hh.y, zoom: 3.1 + 0.35 * q, fx: FACE.x, fy: FACE.y }
    : { x: hh.x, y: -30 * p + hh.y, zoom: 1 + 0.14 * p, fx: CRADLE.x, fy: CRADLE.y - 120 };
  const roll = ep ? hh.roll * (1 - dolly) : close ? hh.roll : interpolate(f, [0, CUT], [2, 0.3], { ...clamp, easing: Easing.out(Easing.cubic) }) + hh.roll;
  const bgBlur = ep ? 1 + 2 * dolly : close ? 3 : 1; // rack focus: background softens further in the insert
  const breathe = Math.sin((f / 24) * Math.PI * 2 * 0.55);
  const blink = f >= 30 && f < 34 ? Math.sin(((f - 30) / 4) * Math.PI) : 0;
  const glint = ep ? interpolate(f, [100, 112, 132], [0, 1.1, 0.95], clamp) : interpolate(f, [56, 64, 72], [0, 1.1, 0.9], clamp);
  // v4 action: the newborn reaches, and the wooden sphere lifts off the floor, hovers, then drops and bounces
  const reach = ep ? 0 : interpolate(f, [4, 14, 34, 42], [0, 1, 1, 0.35], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // v5 QC fix: the sphere used to rise 190 px and stop ~330 px short of the hand, then fall back to the
  // floor, so the reach and the toy never connected. Now it is pulled up INTO the open hand's reach,
  // hovers a palm-width away, then drops onto the linen beside the baby (not back on the floor) and bounces.
  const lift = ep ? 0 : interpolate(f, [12, 18, 31, 34], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) }); // glow / motes
  const pull = ep ? 0 : interpolate(f, [12, 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const fall = ep ? 0 : interpolate(f, [31, 36], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  // epilogue: the sphere rolls in from off-screen left and comes to rest on its birth spot
  const rollIn = ep ? ease(f, 0, 50, 0, 1, Easing.out(Easing.cubic)) : 1;
  const epX = ep ? -1500 * (1 - rollIn) : 0;
  const bounce = ep ? 0 : f >= 36 && f < 46 ? Math.abs(Math.sin(((f - 36) / 10) * Math.PI * 2)) * 14 * (1 - (f - 36) / 10) : 0;
  const HOVER = { x: -260, y: -320 };
  const LAND = { x: -230, y: -190 };
  const sphereX = interpolate(fall, [0, 1], [HOVER.x * pull, LAND.x]) + epX;
  const sphereY = interpolate(fall, [0, 1], [HOVER.y * pull + Math.sin(f / 2.2) * 5 * lift, LAND.y]) - bounce;
  const landed = !ep && f >= 36;
  const sphereSpin = ep ? (epX / (2 * Math.PI * 46)) * 360 : f * 4 * lift + (f > 36 ? (f - 36) * 9 : 0);
  const sunPulse = 1 + 0.02 * snoise(f / 30, 3);

  return (
    <AbsoluteFill style={{ background: "#7a4a2a" }}>
      <Rolled roll={roll}>
        {/* BG: arched window, desert mesas, moisture-vaporator spires */}
        <Layer cam={cam} depth={3} blur={3 * bgBlur}>
          <Svg>
            <defs>
              <linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f2b877" />
                <stop offset="1" stopColor="#f9dcaa" />
              </linearGradient>
            </defs>
            <rect x={1180} y={130} width={420} height={640} fill="url(#s1sky)" />
            <circle cx={1400} cy={300} r={78 * sunPulse} fill="#fff1c8" />
            <path d="M 1180 600 L 1260 520 L 1330 540 L 1400 470 L 1480 530 L 1600 500 L 1600 770 L 1180 770 Z" fill="#d9925d" />
            <path d="M 1180 650 L 1300 610 L 1440 640 L 1600 600 L 1600 770 L 1180 770 Z" fill="#c47c4b" />
            {[1270, 1520].map((x) => (
              <g key={x} stroke="#8a5534" strokeWidth={4}>
                <line x1={x} y1={640} x2={x} y2={500} />
                <line x1={x - 16} y1={530} x2={x + 16} y2={530} />
              </g>
            ))}
          </Svg>
        </Layer>
        {/* MG: plastered sandstone wall, timber shelf, clay vessels */}
        <Layer cam={cam} depth={2} blur={2 * bgBlur}>
          <Svg>
            <defs>
              <linearGradient id="s1wall" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#7c4a2b" />
                <stop offset="0.55" stopColor="#b77a4a" />
                <stop offset="1" stopColor="#9a6236" />
              </linearGradient>
              <mask id="s1win">
                <rect width={1920} height={1080} fill="#fff" />
                <path d="M 1180 770 L 1180 330 Q 1180 130 1390 130 Q 1600 130 1600 330 L 1600 770 Z" fill="#000" />
              </mask>
            </defs>
            <rect width={1920} height={1080} fill="url(#s1wall)" mask="url(#s1win)" />
            {/* window frame */}
            <path d="M 1150 790 L 1150 330 Q 1150 100 1390 100 Q 1630 100 1630 330 L 1630 790" fill="none" stroke="#5e3620" strokeWidth={34} />
            <path d="M 1180 770 L 1180 330 Q 1180 130 1390 130 Q 1600 130 1600 330 L 1600 770" fill="none" stroke="#e8b27a" strokeWidth={6} opacity={0.7} />
            <rect x={1130} y={770} width={520} height={30} rx={6} fill="#e9c08c" stroke="#5e3620" strokeWidth={2} />
            {/* recessed niche + shelf */}
            <rect x={150} y={330} width={640} height={270} rx={18} fill="#4f2c18" />
            <rect x={120} y={590} width={700} height={22} rx={5} fill="#d9a46a" stroke="#5e3620" strokeWidth={2} />
            <Pot x={260} y={590} s={0.9} c="#b86e46" />
            <Pot x={420} y={590} s={1.3} c="#c27a4f" />
            <Pot x={580} y={590} s={0.85} c="#a8633e" />
            {/* floor */}
            <rect x={0} y={800} width={1920} height={280} fill="#8b5532" />
            <rect x={0} y={800} width={1920} height={18} fill="#5e3620" opacity={0.5} />
          </Svg>
        </Layer>
        {/* FX01: golden window beam + dust */}
        <Layer cam={cam} depth={1.6}>
          <LightShafts x={1180} y={200} width={360} angle={140} length={1400} color="#ffe2a8" strength={0.3} beams={3} />
          <Particles color="#ffe2b0" count={46} seed="nursery" rise={10} />
        </Layer>
        {/* FG: woven reed cradle + wooden training sphere + newborn */}
        <Layer cam={cam} depth={1}>
          <Svg>
            {/* window patch on the floor, then the cradle's shadow thrown left, away from the key */}
            <FloorPool cx={CRADLE.x + 120} cy={CRADLE.y + 150} rx={620} ry={110} color="#ffcf8a" opacity={0.35} />
            <FloorShadow x={CRADLE.x + 40} y={CRADLE.y + 150} skew={1.4} squash={0.22} opacity={0.4} blur={10}>
              <ellipse cx={0} cy={-120} rx={400} ry={150} fill="#000" />
            </FloorShadow>
            {/* tight contact shadow */}
            <ellipse cx={CRADLE.x} cy={CRADLE.y + 150} rx={420} ry={34} fill="#2a1408" opacity={0.55} style={{ filter: "blur(8px)" }} />
            {/* basket back rim */}
            <ellipse cx={CRADLE.x} cy={CRADLE.y - 60} rx={410} ry={130} fill="#8a5a30" {...ink} strokeWidth={5} />
            <ellipse cx={CRADLE.x} cy={CRADLE.y - 52} rx={372} ry={108} fill={PAL.cream} {...ink} strokeWidth={3.5} />
            <path d={`M ${CRADLE.x - 330} ${CRADLE.y - 40} Q ${CRADLE.x - 150} ${CRADLE.y - 110} ${CRADLE.x - 20} ${CRADLE.y - 60} Q ${CRADLE.x + 140} ${CRADLE.y - 120} ${CRADLE.x + 320} ${CRADLE.y - 50}`} fill="none" stroke="#dcd0bd" strokeWidth={4} />
          </Svg>
          {/* baby lies in the linen, tilted */}
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform={`translate(${CRADLE.x - 10} ${CRADLE.y - 120}) rotate(-62) scale(0.95)`}>
              {/* epilogue: the dolly ends at 3x, so the glint is drawn smaller and upright to stay a catch-light, not an X over the eye */}
              {ep ? (
                <Baby breathe={breathe} blink={f >= 70 && f < 74 ? Math.sin(((f - 70) / 4) * Math.PI) : 0} glint={0} look={interpolate(f, [20, 46, 90, 100], [-0.6, 0.8, 0.8, 0.6], clamp)} smile={interpolate(f, [50, 60], [0, 1], clamp)} reach={0} />
              ) : (
                <Baby breathe={breathe} blink={blink} glint={0} look={interpolate(f, [4, 12, 46, 58], [-0.5, 0.8, 0.8, 0.7], clamp)} mouth={interpolate(f, [16, 20, 30, 34], [0, 1, 1, 0], clamp)} smile={interpolate(f, [34, 38], [0, 1], clamp)} reach={reach} wiggle={Math.sin(f / 2.6) * interpolate(f, [16, 20, 30, 34], [0, 1, 1, 0], clamp)} />
              )}
            </g>
          </svg>
          <Svg>
            {/* basket front wall (woven) */}
            <path d={`M ${CRADLE.x - 410} ${CRADLE.y - 60} Q ${CRADLE.x - 400} ${CRADLE.y + 150} ${CRADLE.x} ${CRADLE.y + 160} Q ${CRADLE.x + 400} ${CRADLE.y + 150} ${CRADLE.x + 410} ${CRADLE.y - 60} Q ${CRADLE.x} ${CRADLE.y + 40} ${CRADLE.x - 410} ${CRADLE.y - 60} Z`} fill="#9a6a3a" {...ink} strokeWidth={5} />
            {new Array(17).fill(0).map((_, i) => {
              const x = CRADLE.x - 360 + i * 45;
              return <path key={i} d={`M ${x} ${CRADLE.y - 4 + Math.abs(i - 8) * -4} Q ${x + (i - 8) * 3} ${CRADLE.y + 80} ${x + (i - 8) * 6} ${CRADLE.y + 140 - Math.abs(i - 8) * 6}`} fill="none" stroke="#6e4422" strokeWidth={3} opacity={0.75} />;
            })}
            {[0, 1, 2].map((k) => (
              <path key={k} d={`M ${CRADLE.x - 395 + k * 20} ${CRADLE.y + k * 45} Q ${CRADLE.x} ${CRADLE.y + 90 + k * 30} ${CRADLE.x + 395 - k * 20} ${CRADLE.y + k * 45}`} fill="none" stroke="#c48d55" strokeWidth={4} opacity={0.65} />
            ))}
            <path d={`M ${CRADLE.x - 410} ${CRADLE.y - 60} Q ${CRADLE.x} ${CRADLE.y + 40} ${CRADLE.x + 410} ${CRADLE.y - 60}`} fill="none" stroke="#e7b77d" strokeWidth={4} opacity={0.7} />
            {/* P02 wooden training sphere */}
            <ellipse cx={CRADLE.x + 470 + (ep ? epX : sphereX * 0.15)} cy={CRADLE.y + 152} rx={46 - 20 * pull} ry={9 - 4 * pull} fill="#2a1408" opacity={0.5 * (1 - pull)} style={{ filter: "blur(3px)" }} />
            {landed && <ellipse cx={CRADLE.x + 470 + LAND.x + 6} cy={CRADLE.y + 110 + LAND.y + 40} rx={40 - bounce} ry={8} fill="#7a5a3a" opacity={0.45} style={{ filter: "blur(3px)" }} />}
            {lift > 0.02 && <circle cx={CRADLE.x + 470 + sphereX} cy={CRADLE.y + 110 + sphereY} r={80} fill="#ffe2a0" opacity={0.35 * lift} style={{ filter: "blur(14px)" }} />}
            {lift > 0.02 && [0, 1, 2].map((k) => {
              const a = (f * 7 + k * 120) * (Math.PI / 180);
              return <circle key={k} cx={CRADLE.x + 470 + sphereX + Math.cos(a) * 70} cy={CRADLE.y + 110 + sphereY + Math.sin(a) * 18} r={4} fill="#fff1c8" opacity={lift} />;
            })}
            <g transform={`translate(${CRADLE.x + 470 + sphereX} ${CRADLE.y + 110 + sphereY}) rotate(${sphereSpin}) scale(${1 + (f >= 36 && f < 39 ? 0.12 : 0)} ${1 - (f >= 36 && f < 39 ? 0.12 : 0)})`}>
              <circle r={46} fill="#b0703c" {...ink} strokeWidth={5} />
              <path d="M -44 -8 Q 0 10 44 -8 M 0 -46 Q -14 0 0 46 M -30 -34 Q 10 -14 36 -30" fill="none" stroke="#6b3e1c" strokeWidth={3.5} />
              <path d="M -30 -20 Q -20 -36 0 -40" fill="none" stroke="#f0c08a" strokeWidth={5} strokeLinecap="round" />
            </g>
          </Svg>
          {/* eye glint sits above the basket so it reads on the out-point */}
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
            <g transform={`translate(${CRADLE.x - 10} ${CRADLE.y - 120}) rotate(-62) scale(0.95)`}>
              {/* epilogue: the dolly ends at 3x, so the glint is drawn smaller and upright to stay a catch-light, not an X over the eye */}
              <g transform="translate(0 0)">{glint > 0 && <BabyGlint g={ep ? glint * 0.42 : glint} upright={ep ? 62 : 0} />}</g>
            </g>
          </svg>
        </Layer>
        <Bloom x={1400} y={300} radius={760} color="#ffe7b5" strength={0.55} />
      </Rolled>
      {/* one motivated key (the window): corners fall off into warm shadow */}
      <KeyFalloff x={close ? 1100 : 1050} y={close ? 420 : 520} inner={close ? 420 : 380} outer={close ? 1250 : 1350} color="40,18,8" strength={0.6} />
      <Vignette strength={0.5} />
      <Grain opacity={0.05} />
      {/* lore UI: age tag + label/arrow for the new character */}
      {!close && !ep && <LabelArrow title="YOU" subtitle="a frontier newborn" x={180} y={760} targets={[{ x: 760, y: 700 }]} delay={8} size={70} />}
      {close && <AgeTag text="AGE 0" x={400} y={200} delay={CUT + 3} />}
    </AbsoluteFill>
  );
};

const BabyGlint: React.FC<{ g: number; upright?: number }> = ({ g, upright = 0 }) => (
  <g transform={`translate(${BABY_EYE.x} ${BABY_EYE.y}) rotate(${upright}) scale(${g})`} opacity={Math.min(1, g)}>
    <circle r={40} fill="#ffe6a3" opacity={0.55} style={{ filter: "blur(8px)" }} />
    <path d="M 0 -46 L 7 -7 L 46 0 L 7 7 L 0 46 L -7 7 L -46 0 L -7 -7 Z" fill="#fff6d6" />
  </g>
);
