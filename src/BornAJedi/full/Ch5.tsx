import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bloom, Grain, Particles, Vignette } from "../../LoreStyle/kit/Atmosphere";
import { AgeTag, LabelArrow } from "../../LoreStyle/kit/Overlays";
import { snoise } from "../../LoreStyle/kit/Wind";
import { Expr, Humanoid, pose } from "../characters";
import { Cam, DepthDust, FloorShadow, KeyFalloff, Layer, Rolled, Svg, WindLines, clamp, handheld, ink, toScreen } from "../common";
import { APPRENTICE_KID, YOU_45 } from "./cast";
import { Column, Motes, Sphere, TEMPLE_SUN, TempleFloor, TempleSet } from "./sets";

// ============================================================================
// CHAPTER 5 · THE MASTER (age 45). SKYREACH temple: the trial set, now a morning lesson.
// ============================================================================
const RIM = "#fff2c4";

const Stone: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M ${-r} 0 Q ${-r} ${-r * 1.1} 0 ${-r} Q ${r * 1.1} ${-r * 0.9} ${r} 0 Q ${r * 0.8} ${r * 0.9} 0 ${r * 0.8} Q ${-r} ${r * 0.8} ${-r} 0 Z`} fill="#9aa0a3" {...ink} strokeWidth={4} />
    <path d={`M ${-r * 0.5} ${-r * 0.5} Q 0 ${-r * 0.8} ${r * 0.5} ${-r * 0.5}`} fill="none" stroke="#f4f1ea" strokeWidth={3.5} strokeLinecap="round" />
  </g>
);

const Birds: React.FC<{ f: number }> = ({ f }) => (
  <g stroke="#3a4a58" strokeWidth={3} fill="none" strokeLinecap="round">
    {[0, 1, 2].map((i) => {
      const x = -200 + ((f * 5 + i * 70) % 2400);
      const y = 220 + i * 26 + 8 * Math.sin(f / 6 + i);
      const w = 8 * Math.sin(f / 3 + i * 2);
      return <path key={i} d={`M ${x - 14} ${y - w} Q ${x - 6} ${y - 4} ${x} ${y} Q ${x + 6} ${y - 4} ${x + 14} ${y - w}`} />;
    })}
  </g>
);

// ---------------------------------------------------------------------------
// 5A · YEARS LATER (96 f): wide; you at 45 beside your apprentice (screen-right: the future side).
export const Shot5A: React.FC = () => {
  const f = useCurrentFrame();
  const hh = handheld(f, 2, 51);
  const push = interpolate(f, [0, 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const cam: Cam = { x: 40 * push + hh.x, y: hh.y, zoom: 1.03 + 0.06 * push, fx: 960, fy: 640 };
  const wind = 0.45 + 0.3 * snoise(f / 18, 52);
  const YX = 760, KX = 1180, GY = 960;
  const kidHead = toScreen(cam, KX, GY - 300 * 0.79);
  const youHead = toScreen(cam, YX, GY - 560);
  return (
    <AbsoluteFill style={{ background: "#cfd8dc" }}>
      <Rolled roll={hh.roll}>
        <TempleSet cam={cam} warm={0.6} />
        <Layer cam={cam} depth={6}>
          <Svg><Birds f={f} /></Svg>
        </Layer>
        <Layer cam={cam} depth={1}>
          <Svg>
            <TempleFloor />
            <FloorShadow x={YX} y={GY} skew={0.55} squash={-0.24} opacity={0.4} blur={5}>
              <Humanoid variant="knight" H={560} blink={0} breathe={0} wind={wind} armL={[100, -14]} armR={[80, -14]} rim="#000" costume={YOU_45} silhouette />
            </FloorShadow>
            <FloorShadow x={KX} y={GY} skew={0.55} squash={-0.24} opacity={0.4} blur={5}>
              <Humanoid variant="padawan" H={300} blink={0} breathe={0} wind={wind} armL={[100, -10]} armR={[80, -10]} rim="#000" costume={APPRENTICE_KID} silhouette />
            </FloorShadow>
            <g transform={`translate(${YX} ${GY})`}>
              <Humanoid variant="knight" H={560} blink={f > 30 && f < 34 ? 1 : 0} breathe={Math.sin(f / 12)} wind={wind} armL={[100, -14]} armR={[80, -14]} rim={RIM} light={1} costume={YOU_45} expr="smile" turn={0.6} look={0.8} lookY={0.4} headTilt={3} />
            </g>
            <g transform={`translate(${KX} ${GY})`}>
              <Humanoid variant="padawan" H={300} blink={f > 64 && f < 68 ? 1 : 0} breathe={Math.sin(f / 8)} wind={wind} armL={[100, -10]} armR={[80, -10]} rim={RIM} light={1} costume={APPRENTICE_KID} expr="smile" turn={-0.4} look={-0.7} lookY={-0.5} headTilt={-3} />
            </g>
            <Stone x={1390} y={GY - 10} r={26} />
          </Svg>
        </Layer>
        <Layer cam={cam} depth={0.55} blur={3}>
          <Svg>
            <Column x={120} top={-60} w={130} h={1100} />
            <Column x={1840} top={-60} w={130} h={1100} />
          </Svg>
        </Layer>
      </Rolled>
      <Particles color="#ffffff" count={18} seed="5acourt" rise={5} />
      <WindLines count={6} y0={200} y1={860} color="#ffffff" seed="5awind" speed={26} />
      <DepthDust color="#fff6e0" count={8} near seed="5anear" drift={[1.6, -0.3]} />
      <Bloom x={TEMPLE_SUN.x} y={TEMPLE_SUN.y} radius={820} color="#fff3d2" strength={0.5} />
      <KeyFalloff x={TEMPLE_SUN.x} y={TEMPLE_SUN.y} inner={520} outer={1700} color="40,46,60" strength={0.26} />
      <Vignette strength={0.32} />
      <Grain opacity={0.05} />
      <AgeTag text="AGE 45" x={youHead.x} y={youHead.y - 70} delay={10} />
      {/* a soft shade behind the label so white type reads on the pale sky */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 360px 70px at 1555px 362px, rgba(20,28,44,0.45), rgba(20,28,44,0) 100%)", opacity: interpolate(f, [30, 38], [0, 1], clamp) }} />
      <LabelArrow title="YOUR APPRENTICE" x={1290} y={360} targets={[{ x: kidHead.x + 20, y: kidHead.y - 140 }]} delay={30} size={54} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5B · THE STONE (60 f): medium on the kid. Strain, wobble... clack.
export const Shot5B: React.FC = () => {
  const f = useCurrentFrame();
  const hh = handheld(f, 2, 53);
  const cam: Cam = { x: hh.x, y: hh.y, zoom: 1, fx: 960, fy: 600 };
  const KX = 760, KY = 1230, KH = 900;
  const strain = interpolate(f, [4, 12], [0, 1], clamp);
  const wob = f >= 10 && f < 34 ? Math.sin(f * 2.4) * 6 * strain : 0;
  const rise = interpolate(f, [12, 30, 34], [0, 34, 40], clamp);
  const drop = interpolate(f, [34, 38], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bounce = f >= 38 && f < 46 ? Math.abs(Math.sin(((f - 38) / 8) * Math.PI)) * 14 * (1 - (f - 38) / 8) : 0;
  const SY = 1010;
  const sy = SY - rise * (1 - drop) - bounce;
  const deflate = interpolate(f, [40, 50], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const expr: Expr = f < 6 ? "focus" : f < 40 ? "effort" : "awe";
  return (
    <AbsoluteFill style={{ background: "#cfd8dc" }}>
      <TempleSet cam={{ x: 200, y: 80, zoom: 1.25, fx: 960, fy: 600 }} warm={0.6} />
      <Layer cam={cam} depth={1}>
        <Svg>
          <TempleFloor />
          <ellipse cx={1460} cy={SY + 18} rx={40 - rise * 0.3} ry={8} fill="#4a4538" opacity={0.35} style={{ filter: "blur(3px)" }} />
          <Stone x={1460 + wob} y={sy} r={34} rot={wob * 2} />
          {f >= 38 && f < 44 && <path d={`M 1410 ${SY + 6} l -26 -12 M 1510 ${SY + 6} l 26 -12 M 1460 ${SY - 46} l 0 -24`} stroke="#fff" strokeWidth={5} strokeLinecap="round" />}
          <g transform={`translate(${KX} ${KY})`}>
            <Humanoid
              variant="padawan"
              H={KH}
              blink={f > 50 && f < 54 ? 1 : 0}
              breathe={Math.sin(f / 4)}
              wind={0.4}
              armL={[110 + 10 * deflate, -14]}
              armR={[-8 + 70 * deflate + Math.sin(f * 2.4) * 2 * strain, -4 - 10 * deflate]}
              handR={deflate > 0.5 ? "relaxed" : "open"}
              rim={RIM}
              light={1}
              costume={APPRENTICE_KID}
              expr={expr}
              mouthOpen={0.6}
              turn={0.5}
              look={0.9}
              lean={6 * strain * (1 - deflate) - 4 * deflate}
              crouch={10 * strain + 16 * deflate}
              squash={0.04 * deflate}
              emote={{ kind: "sweat", t: (f - 18) / 22 }}
            />
          </g>
        </Svg>
      </Layer>
      <Bloom x={TEMPLE_SUN.x} y={TEMPLE_SUN.y} radius={700} color="#fff3d2" strength={0.4} />
      <KeyFalloff x={1100} y={500} inner={500} outer={1600} color="40,46,60" strength={0.25} />
      <Vignette strength={0.32} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 5C · THE GIFT (132 f): you kneel and hand over the wooden sphere from your crib.
// It rises off the kid's palm; tilt up with it to the sun (T7: match on the sun).
// where the sun sits on the last frame of 5C (cam at full tilt): 6A puts its dawn sun exactly there
export const SUN_MATCH = { x: 1502, y: 369 };
export const Shot5C: React.FC = () => {
  const f = useCurrentFrame();
  const tilt = interpolate(f, [104, 132], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const hh = handheld(f, 1.6, 55);
  const cam: Cam = { x: hh.x * (1 - tilt), y: hh.y - 420 * tilt, zoom: 1.12 - 0.1 * tilt, fx: 960, fy: 560 };
  const YX = 600, YY = 1120, YH = 860;
  const KX = 1260, KY = 1120, KH = 560;
  // you: kneel, left (viewer-right) hand opens with the sphere and reaches toward the kid
  const reach = interpolate(f, [0, 22, 46, 66], [0, 1, 1, 0.35], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const youArmR: [number, number] = [interpolate(reach, [0, 1], [70, -6]), interpolate(reach, [0, 1], [-60, 10])];
  const youArmL: [number, number] = [104, -10];
  const P = pose("knight", YH, { armL: youArmL, armR: f < 46 ? youArmR : [-6, 10], crouch: 120, lean: 8 });
  const youPalm = { x: YX + P.handR.x + 6, y: YY + P.handR.y - 40 };
  // kid: right (viewer-right) palm open, held out
  const kidArmR: [number, number] = [-150 + 0, 0];
  const kidArmL: [number, number] = [190, 10];
  const KP = pose("padawan", KH, { armL: kidArmL, armR: kidArmR });
  const kidPalm = { x: KX + KP.handL.x + 4, y: KY + KP.handL.y - 48 };
  // sphere: on your palm → floats across → settles on the kid's palm → rises (L17 "It rises." at f89)
  const pass = interpolate(f, [26, 42], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const rise = interpolate(f, [88, 132], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bob = Math.sin(f / 5) * 4 * (pass > 0 && pass < 1 ? 1 : 0);
  const sx = interpolate(pass, [0, 1], [youPalm.x, kidPalm.x]);
  const syBase = interpolate(pass, [0, 1], [youPalm.y, kidPalm.y]) - Math.sin(pass * Math.PI) * 90;
  const sy = syBase + bob - rise * 980;
  const glow = Math.max(interpolate(f, [26, 30, 40, 46], [0, 0.7, 0.7, 0], clamp), interpolate(f, [84, 96], [0, 1], clamp));
  const kidExpr: Expr = f < 46 ? "awe" : f < 84 ? "focus" : f < 96 ? "awe" : "smile";
  const youExpr: Expr = f < 92 ? "calm" : "smile";
  const kidLook = rise > 0.05 ? -1 : -0.2;
  return (
    <AbsoluteFill style={{ background: "#cfd8dc" }}>
      <Rolled roll={hh.roll * (1 - tilt)}>
        <TempleSet cam={cam} warm={0.7} />
        <Layer cam={cam} depth={1}>
          <Svg>
            <TempleFloor />
            <g transform={`translate(${YX} ${YY})`}>
              <Humanoid variant="knight" H={YH} blink={f > 60 && f < 64 ? 1 : 0} breathe={Math.sin(f / 12)} wind={0.4} armL={youArmL} armR={youArmR} handR="open" rim={RIM} light={1} costume={YOU_45} expr={youExpr} turn={0.7} look={0.8} lookY={rise > 0.1 ? -0.8 : 0.2} crouch={120} lean={8} />
            </g>
            <g transform={`translate(${KX} ${KY})`}>
              <Humanoid variant="padawan" H={KH} blink={f > 70 && f < 74 ? 1 : 0} breathe={Math.sin(f / 8)} wind={0.4} armL={kidArmL} armR={[96, -10]} handL="open" rim={RIM} light={1} costume={APPRENTICE_KID} expr={kidExpr} mouthOpen={0.8} turn={-0.4} look={kidLook} lookY={rise > 0.05 ? -1 : 0.2} />
            </g>
            <Sphere x={sx} y={sy} r={30} spin={f * 3 * (pass > 0 ? 1 : 0)} glow={glow} />
            <Motes x={sx} y={sy} r={58} t={f} o={glow} />
          </Svg>
        </Layer>
      </Rolled>
      <Particles color="#ffffff" count={16} seed="5ccourt" rise={5} />
      <DepthDust color="#fff6e0" count={8} near seed="5cnear" drift={[1.2, -0.6]} />
      <Bloom x={toScreen(cam, TEMPLE_SUN.x, TEMPLE_SUN.y, 6).x} y={toScreen(cam, TEMPLE_SUN.x, TEMPLE_SUN.y, 6).y} radius={820} color="#fff3d2" strength={0.5 + 0.2 * tilt} />
      <KeyFalloff x={1100} y={500} inner={520} outer={1700} color="40,46,60" strength={0.24 * (1 - tilt)} />
      <Vignette strength={0.32} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
