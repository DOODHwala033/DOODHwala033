import React from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, random, useCurrentFrame } from "remotion";
import { H, W, clamp } from "../common";
import { BornAJedi } from "../BornAJedi";
import { Shot3Jedi } from "../Shot3Jedi";
import { Shot2B, Shot2C, Shot2D } from "./Ch2";
import { Shot3A, Shot3B } from "./Ch3";
import { Shot4A, Shot4B, Shot4C } from "./Ch4";
import { Shot5A, Shot5B, Shot5C } from "./Ch5";
import { Shot6A, Shot6B, Shot6C, Shot7A, Shot7B } from "./Ch6";
import { T, FULL_FRAMES, ShotKey } from "./timing";

// "Born a Jedi": the complete video. Unofficial fan animation; original characters and places.
// 0–240 is the delivered 10 s clip, untouched. Everything after it follows STORYBOARD.md.

const S: React.FC<{ k: ShotKey; children: React.ReactNode; pre?: number }> = ({ k, children, pre = 0 }) => (
  <Sequence from={T[k][0] - pre} durationInFrames={T[k][1] - T[k][0] + pre} name={k}>
    {children}
  </Sequence>
);

// ---- linked transitions (PLAN.md §4). T1, T2, T3, T7 and T8 are match cuts inside the shots.

/** T4: the red half of the split galaxy floods across the frame (right → left), fully covering
 * only on the cut frame (v8 ClothWipe timing), with hologram scanlines so it reads as light. */
const RedFlood: React.FC = () => {
  const f = useCurrentFrame(); // 0..14, cut at 8
  const BAND = 2300;
  const x = f <= 8
    ? interpolate(f, [0, 8], [W + 40, -120], { ...clamp, easing: Easing.in(Easing.quad) })
    : interpolate(f, [8, 14], [-120, -BAND - 200], { ...clamp, easing: Easing.out(Easing.quad) });
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <g transform={`translate(${x} 0)`}>
          <path d={`M 0 -50 Q 90 ${H / 2} 0 ${H + 50} L ${BAND} ${H + 50} Q ${BAND + 120} ${H / 2} ${BAND} -50 Z`} fill="#b81e18" />
          {new Array(40).fill(0).map((_, i) => (
            <rect key={i} x={0} y={i * 28} width={BAND} height={6} fill="#ff6a50" opacity={0.25} />
          ))}
          <path d={`M 0 -50 Q 90 ${H / 2} 0 ${H + 50}`} fill="none" stroke="#ffd0c0" strokeWidth={14} style={{ filter: "drop-shadow(0 0 18px #ff4a3a)" }} />
          <path d={`M ${BAND} -50 Q ${BAND + 120} ${H / 2} ${BAND} ${H + 50}`} fill="none" stroke="#ff8a6a" strokeWidth={10} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** T5: a near blast at the front flares on the cut, then decays over the embers of Ashfall. */
const blob = (cx: number, cy: number, r: number, seed: string, n = 22, wob = 0.32) =>
  new Array(n)
    .fill(0)
    .map((_, k) => {
      const a = (k / n) * Math.PI * 2;
      const rr = r * (1 - wob / 2 + wob * random(`${seed}${k}`));
      return `${k ? "L" : "M"} ${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr * 0.82).toFixed(1)}`;
    })
    .join(" ") + " Z";

const BlastFlash: React.FC = () => {
  const f = useCurrentFrame(); // 0..12, cut at 6
  // local flash on the blast: rises with it, 1 f peak on the cut, gone 4 f later
  const o = interpolate(f, [0, 5, 6, 10], [0, 0.3, 0.85, 0], clamp);
  const r = interpolate(f, [0, 6], [120, 360], clamp);
  const g = interpolate(f, [0, 6], [0.15, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const X = 1320, Y = 560;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* the near blast (on the front, before the cut): a lumpy, layered fireball with debris, drawn
          like the clip's cel effects: smoke rim, flame body, hot core */}
      {f < 6 && (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <path d={blob(X, Y + 20 * g, 330 * g, `sm${f >> 1}`, 26, 0.38)} fill="#5a2418" stroke="#1e0a07" strokeWidth={5} opacity={0.9} />
          <path d={blob(X, Y, 270 * g, `fl${f >> 1}`, 24, 0.42)} fill="#ff7a2a" stroke="#3a1610" strokeWidth={5} />
          <path d={blob(X - 10, Y - 6, 180 * g, `ye${f >> 1}`, 20, 0.4)} fill="#ffc04a" />
          <path d={blob(X - 16, Y - 10, 90 * g, `wh${f >> 1}`, 16, 0.35)} fill="#fff4d0" />
          {new Array(9).fill(0).map((_, k) => {
            const a = random(`db${k}`) * Math.PI * 2;
            const d = (200 + 260 * random(`dd${k}`)) * g;
            return <rect key={k} x={X + Math.cos(a) * d} y={Y + Math.sin(a) * d * 0.8} width={14} height={9} fill="#1e0a07" transform={`rotate(${k * 40} ${X + Math.cos(a) * d} ${Y + Math.sin(a) * d * 0.8})`} />;
          })}
        </svg>
      )}
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          opacity: o,
          background: `radial-gradient(circle at ${X}px ${Y}px, rgba(255,250,230,0.9) 0px, rgba(255,190,110,0.45) ${r}px, rgba(255,120,40,0) ${r * 2}px)`,
        }}
      />
    </AbsoluteFill>
  );
};

/** T6: you close your eyes (Ashfall) and open them twelve years later (Skyreach): eyelid wipe,
 * fully shut for 2 frames only. */
const Eyelids: React.FC = () => {
  const f = useCurrentFrame(); // 0..22, shut at 10–11
  const c = f <= 11 ? interpolate(f, [0, 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : interpolate(f, [11, 22], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const h = (H / 2 + 60) * c;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <path d={`M -20 -20 L ${W + 20} -20 L ${W + 20} ${h - 60} Q ${W / 2} ${h + 60} -20 ${h - 60} Z`} fill="#0b0605" />
        <path d={`M -20 ${H + 20} L ${W + 20} ${H + 20} L ${W + 20} ${H - h + 60} Q ${W / 2} ${H - h - 60} -20 ${H - h + 60} Z`} fill="#0b0605" />
      </svg>
    </AbsoluteFill>
  );
};

export const BornAJediFull: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {/* the clip carries its own grade node */}
    <Sequence from={0} durationInFrames={240} name="cold open (10 s clip)">
      <BornAJedi withAudio={false} />
    </Sequence>
    {/* one grade node for everything new (same values as the clip's) */}
    <AbsoluteFill style={{ filter: "saturate(1.28) contrast(1.03)" }}>
      {/* 2A: the clip's last shot keeps running (T1: tilt up the blade, ship streak) */}
      <S k="s2A">
        <Shot3Jedi offset={72} />
      </S>
      <S k="s2B"><Shot2B /></S>
      <S k="s2C"><Shot2C /></S>
      <S k="s2D"><Shot2D /></S>
      <S k="s3A"><Shot3A /></S>
      <S k="s3B"><Shot3B /></S>
      <S k="s4A"><Shot4A /></S>
      <S k="s4B"><Shot4B /></S>
      <S k="s4C"><Shot4C /></S>
      <S k="s5A"><Shot5A /></S>
      <S k="s5B"><Shot5B /></S>
      <S k="s5C"><Shot5C /></S>
      <S k="s6A"><Shot6A /></S>
      <S k="s6B"><Shot6B /></S>
      <S k="s6C"><Shot6C /></S>
      <S k="s7A"><Shot7A /></S>
      <S k="s7B"><Shot7B /></S>
      <Sequence from={T.s3B[0] - 8} durationInFrames={14} name="T4 red flood"><RedFlood /></Sequence>
      <Sequence from={T.s4A[0] - 6} durationInFrames={12} name="T5 blast flash"><BlastFlash /></Sequence>
      <Sequence from={T.s5A[0] - 10} durationInFrames={22} name="T6 eyelids"><Eyelids /></Sequence>
    </AbsoluteFill>
  </AbsoluteFill>
);

export const BORN_A_JEDI_FULL = { fps: 24, durationInFrames: FULL_FRAMES, width: 1920, height: 1080 };
