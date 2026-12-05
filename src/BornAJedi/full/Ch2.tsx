import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bloom, Grain, Vignette } from "../../LoreStyle/kit/Atmosphere";
import { PlaceBadge } from "../../LoreStyle/kit/Overlays";
import { snoise } from "../../LoreStyle/kit/Wind";
import { Costume, Expr, Humanoid, pose } from "../characters";
import { Cam, DepthDust, FloorShadow, KeyFalloff, Layer, Rolled, Spark, Svg, clamp, handheld, ink, shake, toScreen } from "../common";
import { FARM_KID } from "./cast";
import { DUSK, DesertSet, Hut, SandDrift, SandFloor, Vaporator } from "./sets";

// ============================================================================
// CHAPTER 2 · THE FIRST MISSION (age 25). Dusk on DUSTFALL, the homeworld.
// ============================================================================

const RIM = "#ffcf8a";
const MOTHER: Costume = { skin: "#b07a58", skinShade: "#8c5c40", hair: "#2e1c12", outer: "#c9906a", outerShade: "#a8744f", sleeve: "#b98058", sleeveShade: "#9a6643", trouser: "#7a5a44", trouserShade: "#62473a", wrap: "#6a4a30", noCloak: true, taupe: "#a8744f", taupeShade: "#8a5c3c" };

/** A docked courier ship (the same one that streaked across the sky in 2A). */
const Courier: React.FC<{ x: number; y: number; s: number; engine: number; gear: number }> = ({ x, y, s, engine, gear }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {engine > 0.02 && <ellipse cx={-230} cy={-60} rx={90 * engine} ry={40 * engine} fill="#7fd8ff" opacity={0.6 * engine} style={{ filter: "blur(16px)" }} />}
    {/* landing struts */}
    {[-110, 120].map((lx) => (
      <g key={lx}>
        <line x1={lx} y1={-40} x2={lx + 10} y2={-40 + 46 * gear} stroke="#2a2a33" strokeWidth={12} />
        <rect x={lx - 16} y={-40 + 46 * gear} width={52} height={10} rx={4} fill="#3a3a46" {...ink} strokeWidth={3} />
      </g>
    ))}
    <path d="M -240 -70 L 120 -96 Q 250 -80 280 -50 L 120 -16 L -240 -36 Z" fill="#5a6378" {...ink} strokeWidth={5} />
    <path d="M -240 -36 L 120 -16 L 280 -50 Q 260 -30 120 -4 L -230 -20 Z" fill="#3d4456" {...ink} strokeWidth={4} />
    <path d="M -130 -80 L -60 -150 L 20 -88 Z" fill="#4a5266" {...ink} strokeWidth={4} />
    <path d="M 130 -84 L 220 -72 L 230 -56 L 130 -60 Z" fill="#9fe6ff" {...ink} strokeWidth={3} />
    <path d="M -200 -64 L 90 -86" stroke="#c7cfdc" strokeWidth={5} opacity={0.6} />
    <rect x={-250} y={-74} width={26} height={44} rx={6} fill="#2a3040" {...ink} strokeWidth={3} />
    <circle cx={-252} cy={-52} r={12} fill={engine > 0.05 ? "#bff0ff" : "#3a4458"} />
  </g>
);

const walk = (f: number, period = 10) => Math.sin((f / period) * Math.PI);

// ---------------------------------------------------------------------------
// 2B · DUSTFALL (84 f): lateral wide. The ship settles; the knight walks out left → right.
export const Shot2B: React.FC = () => {
  const f = useCurrentFrame();
  const hh = handheld(f, 2, 11);
  const cam: Cam = { x: interpolate(f, [0, 84], [-40, 120]) + hh.x, y: hh.y, zoom: 1.04, fx: 960, fy: 700 };
  // ship arrives from the left (it was moving left → right in 2A), brakes, settles
  const land = interpolate(f, [0, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shipX = interpolate(land, [0, 1], [-60, 560]);
  const shipY = interpolate(land, [0, 1], [430, 792]) + (f > 34 && f < 44 ? Math.sin((f - 34) * 1.2) * 4 * (1 - (f - 34) / 10) : 0);
  const gear = interpolate(f, [16, 30], [0, 1], clamp);
  const engine = interpolate(f, [0, 34, 52], [1, 0.8, 0], clamp);
  const puff = interpolate(f, [32, 60], [0, 1], clamp);
  // knight steps off the ramp and walks right
  const walking = true;
  const kx = interpolate(f, [0, 84], [-140, 820]);
  const st = walk(f + 3);
  const bob = walking ? Math.abs(st) * 5 : 0;
  const wind = 0.6 + 0.4 * snoise(f / 14, 2);
  const KH = 430;
  return (
    <AbsoluteFill style={{ background: DUSK.skyMid }}>
      <Rolled roll={hh.roll}>
        <DesertSet cam={cam} />
        <Layer cam={cam} depth={1.6} blur={0.6}>
          <Svg>
            <Hut x={1260} y={810} s={0.8} lit />
            <Vaporator x={1460} y={812} s={0.85} />
            <Hut x={1720} y={830} s={1.05} />
          </Svg>
        </Layer>
        <Layer cam={cam} depth={1}>
          <Svg>
            <SandFloor y={800} />
            {/* touchdown dust ring */}
            {puff > 0 && puff < 1 && (
              <ellipse cx={560} cy={798} rx={120 + 260 * puff} ry={30 + 40 * puff} fill="#f2c89a" opacity={0.55 * (1 - puff)} style={{ filter: "blur(10px)" }} />
            )}
            <ellipse cx={shipX} cy={798} rx={180} ry={16} fill="#5a3420" opacity={0.45 * land} style={{ filter: "blur(8px)" }} />
            <Courier x={shipX} y={shipY} s={0.6} engine={engine} gear={gear} />
            {walking && (
              <>
                <FloorShadow x={kx} y={808} skew={1.1} squash={0.2} opacity={0.4} blur={5}>
                  <Humanoid variant="knight" H={KH} blink={0} breathe={0} wind={wind} armL={[96 + 14 * st, -8]} armR={[84 - 14 * st, -10]} rim="#000" stride={st} silhouette />
                </FloorShadow>
                <g transform={`translate(${kx} ${808 - bob})`}>
                  <Humanoid variant="knight" H={KH} blink={f > 66 && f < 70 ? 1 : 0} breathe={0} wind={wind} armL={[96 + 14 * st, -8]} armR={[84 - 14 * st, -10]} rim={RIM} light={1} stride={st} turn={0.7} look={0.6} expr="calm" />
                </g>
              </>
            )}
          </Svg>
        </Layer>
      </Rolled>
      <SandDrift seed="2bdrift" />
      <DepthDust color="#ffe2b0" count={10} near seed="2bnear" drift={[1.6, -0.2]} />
      <Bloom x={1480} y={560} radius={700} color="#ffd9a0" strength={0.4} />
      <KeyFalloff x={1300} y={560} inner={500} outer={1600} color="40,16,30" strength={0.3} />
      <Vignette strength={0.4} />
      <Grain opacity={0.05} />
      <PlaceBadge
        title="DUSTFALL"
        subtitle="FRONTIER HOMESTEAD · HOME"
        delay={12}
        accent="#ffb36a"
        icon={
          <g stroke="#ffb36a" strokeWidth={2.5} fill="none" strokeLinejoin="round">
            <path d="M -24 18 L -24 4 Q -24 -14 -6 -14 Q 12 -14 12 4 L 12 18 Z" fill="#ffb36a33" />
            <path d="M 18 18 L 18 -20 M 12 -8 L 24 -8" />
            <path d="M -28 18 L 28 18" />
            <circle cx={18} cy={-24} r={3} fill="#ffb36a" />
          </g>
        }
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2C · RAIDERS (144 f): you don't strike first; you stand between them and the families.
const RAIDERS = [
  { x: 1480, y: 560, s: 1 },
  { x: 1620, y: 548, s: 0.92 },
  { x: 1760, y: 566, s: 1.05 },
];
const BOLTS = [44, 64, 84]; // fire frames (each flies 6 f, deflects back over 7 f)
const IGN = 28;
const PUNCH = 40; // straight cut wide → medium on the deflects

const Raider: React.FC<{ x: number; y: number; s: number; aim: number; glint: number; flee: number }> = ({ x, y, s, aim, glint, flee }) => (
  <g transform={`translate(${x + flee * 420} ${y}) scale(${(flee > 0.05 ? -1 : 1) * s} ${s})`}>
    {/* long coat silhouette, backlit by the low sun behind the ridge */}
    <path d="M -34 0 L -28 -96 Q -30 -130 0 -136 Q 30 -130 26 -96 L 40 0 Z" fill="#2a1a20" {...ink} strokeWidth={3} />
    <circle cx={0} cy={-156} r={24} fill="#2a1a20" {...ink} strokeWidth={3} />
    {/* wrapped head + goggles */}
    <path d="M -24 -160 Q 0 -186 24 -160" fill="none" stroke="#3e2a2e" strokeWidth={10} />
    <rect x={-20} y={-164} width={30} height={10} rx={5} fill="#3a2a2a" />
    <circle cx={-10} cy={-159} r={5 + 3 * glint} fill="#ffb14a" opacity={0.6 + 0.4 * glint} style={{ filter: "drop-shadow(0 0 6px #ff9a2a)" }} />
    <circle cx={6} cy={-159} r={5 + 3 * glint} fill="#ffb14a" opacity={0.6 + 0.4 * glint} />
    {/* blaster rifle */}
    <g transform={`translate(-10 -100) rotate(${180 + aim})`}>
      <rect x={0} y={-6} width={70} height={12} rx={3} fill="#1a1216" />
      <rect x={20} y={6} width={12} height={16} fill="#1a1216" />
    </g>
    <path d="M 26 -96 L 40 0" stroke="#ff9a5a" strokeWidth={3} opacity={0.6} />
  </g>
);

export const Shot2C: React.FC = () => {
  const f = useCurrentFrame();
  const close = f >= PUNCH;
  const hh = handheld(f, close ? 3 : 2, 12);
  const sk = BOLTS.reduce((a, b) => {
    const s = shake(f, b + 6, 12, 8);
    return { x: a.x + s.x, y: a.y + s.y };
  }, { x: 0, y: 0 });
  // knight steps in from the left, between the hut (families) and the ridge (raiders)
  const KX0 = 560;
  const KX1 = 900;
  const step = interpolate(f, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const kx = interpolate(step, [0, 1], [KX0, KX1]);
  const st = f < 22 ? walk(f, 7) * (1 - step * 0.6) : 0;
  const KY = 900;
  const KH = 560;
  const cam: Cam = close
    ? { x: kx - 760 + hh.x + sk.x, y: -120 + hh.y + sk.y, zoom: 1.55, fx: kx, fy: 600 }
    : { x: interpolate(f, [0, PUNCH], [-40, 20]) + hh.x, y: hh.y, zoom: 1.02, fx: 960, fy: 640 };
  const roll = close ? interpolate(f, [PUNCH, 144], [2, -1], clamp) + hh.roll : interpolate(f, [0, PUNCH], [-1.5, 0], clamp) + hh.roll;

  // blade: ignite, guard, three parries, then retract
  const ignite = interpolate(f, [IGN, IGN + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) }) * interpolate(f, [128, 134], [1, 0], clamp);
  const guard = -48;
  const parry = (b: number, a: number) => interpolate(f, [b + 1, b + 6, b + 12], [0, a, 0], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const swing = parry(BOLTS[0], -26) + parry(BOLTS[1], 22) + parry(BOLTS[2], -18);
  const draw = interpolate(f, [IGN - 6, IGN], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const saberAngle = interpolate(draw, [0, 1], [80, guard]) + swing;
  const armR: [number, number] = [interpolate(draw, [0, 1], [80, -10]) + swing * 0.4, interpolate(draw, [0, 1], [-6, -40])];
  const armL: [number, number] = f < IGN ? [96 + 12 * st, -8] : [150, -40];
  const crouch = f >= IGN ? 14 + 8 * Math.abs(swing) / 26 : 0;
  const lean = f >= IGN ? 4 + swing * 0.12 : 0;
  const P = pose("knight", KH, { armL, armR, lean, crouch });
  const tipOf = (dist: number) => { const b = P.blade(saberAngle, dist); return { x: kx + b.x, y: KY + b.y }; };
  const hit = tipOf(260);
  const wind = 0.6 + 0.4 * snoise(f / 12, 8);
  const expr: Expr = f < IGN ? "focus" : f < 112 ? "determined" : "calm";
  const flee = interpolate(f, [100, 128], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });

  // bolts: in from a raider's muzzle to the blade, then out to the ridge (lands in the dirt, no hits)
  const bolts = BOLTS.map((b, i) => {
    const r = RAIDERS[i];
    const from = { x: r.x - 60 * r.s, y: r.y - 100 * r.s };
    const tin = interpolate(f, [b, b + 6], [0, 1], clamp);
    const tout = interpolate(f, [b + 6, b + 13], [0, 1], clamp);
    const land = { x: r.x - 120 + i * 50, y: r.y + 10 };
    return { b, from, tin, tout, land, on: f >= b && f < b + 6, back: f >= b + 6 && f < b + 13, dust: interpolate(f, [b + 13, b + 30], [0, 1], clamp) };
  });
  const lit = ignite;
  const boltLine = (a: { x: number; y: number }, c: { x: number; y: number }, t: number, key: string) => (
    <line key={key} x1={a.x + (c.x - a.x) * Math.max(0, t - 0.3)} y1={a.y + (c.y - a.y) * Math.max(0, t - 0.3)} x2={a.x + (c.x - a.x) * t} y2={a.y + (c.y - a.y) * t} stroke="#ff5a4a" strokeWidth={9} strokeLinecap="round" style={{ filter: "drop-shadow(0 0 10px #ff3a2a)" }} />
  );
  return (
    <AbsoluteFill style={{ background: DUSK.skyMid }}>
      <Rolled roll={roll}>
        <DesertSet cam={cam} sunX={1640} sunY={500} />
        {/* the ridge the raiders hold */}
        <Layer cam={cam} depth={1.8} blur={0.5}>
          <Svg>
            <path d="M 1200 760 Q 1350 590 1500 568 Q 1650 548 1800 566 Q 1980 590 2400 640 L 2400 900 L 1200 900 Z" fill="#a5643f" {...ink} strokeWidth={3} />
            <path d="M 1500 568 Q 1650 548 1800 566" fill="none" stroke="#ffcf8a" strokeWidth={6} opacity={0.8} />
            {RAIDERS.map((r, i) => (
              <Raider key={i} x={r.x} y={r.y} s={r.s * 0.8} aim={i === 1 ? 14 : 20} glint={0.5 + 0.5 * Math.sin(f / 5 + i)} flee={flee} />
            ))}
            {bolts.map((b, i) => b.dust > 0 && b.dust < 1 && (
              <ellipse key={i} cx={b.land.x} cy={b.land.y - 6} rx={30 + 60 * b.dust} ry={14 + 16 * b.dust} fill="#f0c090" opacity={0.7 * (1 - b.dust)} style={{ filter: "blur(4px)" }} />
            ))}
            {flee > 0.1 && <ellipse cx={1700 + flee * 300} cy={580} rx={260} ry={40} fill="#f0c090" opacity={0.5 * Math.sin(flee * Math.PI)} style={{ filter: "blur(10px)" }} />}
          </Svg>
        </Layer>
        <Layer cam={cam} depth={1}>
          <Svg>
            <SandFloor y={790} />
            {/* the families' hut, screen-left: a mother shields her kid */}
            <Hut x={300} y={905} s={1.25} />
            <g transform="translate(420 905)">
              <Humanoid variant="knight" H={440} blink={0} breathe={Math.sin(f / 6)} wind={wind * 0.5} armL={[150, -60]} armR={[40, 40]} rim={RIM} light={1} crouch={70} lean={10} costume={MOTHER} expr="awe" turn={0.6} look={0.8} />
            </g>
            <g transform="translate(520 905)">
              <Humanoid variant="padawan" H={230} blink={f > 60 && f < 64 ? 1 : 0} breathe={0} wind={wind * 0.4} armL={[120, -30]} armR={[60, -20]} rim={RIM} light={1} costume={FARM_KID} expr="awe" turn={0.7} look={0.9} lookY={-0.2} crouch={10} />
            </g>
            {/* the knight */}
            <FloorShadow x={kx} y={KY} skew={1.3} squash={0.18} opacity={0.42} blur={5}>
              <Humanoid variant="knight" H={KH} blink={0} breathe={0} wind={wind} armL={armL} armR={armR} rim="#000" crouch={crouch} lean={lean} stride={st} silhouette />
            </FloorShadow>
            <ellipse cx={hit.x} cy={KY} rx={260} ry={40} fill="#38BDF8" opacity={0.25 * lit} style={{ filter: "blur(18px)" }} />
            <g transform={`translate(${kx} ${KY})`}>
              <Humanoid variant="knight" H={KH} blink={f > 116 && f < 120 ? 1 : 0} breathe={Math.sin(f / 9)} wind={wind} armL={armL} armR={armR} saber={{ ignite, angle: saberAngle, flicker: snoise(f / 1.7, 3), length: 380 }} rim={lit > 0.2 ? "#7fe0ff" : RIM} light={1} crouch={crouch} lean={lean} stride={st} expr={expr} turn={0.75} look={f > 120 ? -0.8 : 0.8} lookY={-0.2} headTilt={f > 120 ? -4 : 0} />
            </g>
            {bolts.map((b, i) => (
              <g key={i}>
                {b.on && boltLine(b.from, hit, b.tin, `in${i}`)}
                {b.back && boltLine(hit, b.land, b.tout, `out${i}`)}
                <Spark x={hit.x} y={hit.y} t={(f - b.b - 6) / 9} size={140} color="#ffb0a0" />
              </g>
            ))}
          </Svg>
        </Layer>
      </Rolled>
      <SandDrift seed="2cdrift" speed={22} />
      <DepthDust color="#ffe2b0" count={10} near seed="2cnear" drift={[1.8, -0.2]} />
      <Bloom x={toScreen(cam, hit.x, hit.y).x} y={toScreen(cam, hit.x, hit.y).y} radius={420} color="#38BDF8" strength={0.3 * lit} />
      <Bloom x={1640} y={500} radius={700} color="#ffd9a0" strength={0.35} />
      <KeyFalloff x={1300} y={560} inner={420} outer={1500} color="40,16,30" strength={0.32} />
      <Vignette strength={0.42} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 2D · THE KID (96 f): close on the kid peeking past your cloak. Eye glint → match cut (T3).
export const KID_EYE = { x: 1180, y: 470 };
const KID_H = 1500;
const KID_TURN = 0.15;
/** screen position of a chibi's viewer-right eye (same maths as ChibiHead), for H, turn and the "awe" brow raise. */
export const chibiEye = (H: number, turn: number, raise = 0.1) => {
  const R = 0.21 * H;
  const ft = turn * R * 0.17;
  return { x: R * 0.36 * (1 - turn * 0.28) + ft, y: -H + R + R * 0.12 - raise * R * 0.2 };
};

export const Shot2D: React.FC = () => {
  const f = useCurrentFrame();
  const e = chibiEye(KID_H, KID_TURN);
  const KX = KID_EYE.x - e.x;
  const KY = KID_EYE.y - e.y;
  // slow push on the eye, accelerating into the glint
  const push = interpolate(f, [0, 96], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const hh = handheld(f, 1.6, 14);
  const cam: Cam = { x: hh.x * (1 - push), y: hh.y * (1 - push), zoom: 1 + 0.32 * push, fx: KID_EYE.x, fy: KID_EYE.y };
  // the kid leans out from behind the cloak, eyes widen
  const peek = interpolate(f, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.3)) });
  const glint = interpolate(f, [60, 74, 96], [0, 1, 1.25], clamp);
  const blink = f >= 40 && f < 44 ? Math.sin(((f - 40) / 4) * Math.PI) : 0;
  const expr: Expr = f < 22 ? "calm" : "awe";
  const wind = 0.5 + 0.3 * snoise(f / 16, 4);
  return (
    <AbsoluteFill style={{ background: DUSK.skyMid }}>
      <DesertSet cam={{ x: 120, y: 60, zoom: 1.5, fx: 960, fy: 600 }} blur={4} />
      <Layer cam={cam} depth={1}>
        <Svg>
          <g transform={`translate(${KX - 140 * (1 - peek)} ${KY})`}>
            <Humanoid variant="padawan" H={KID_H} blink={blink} breathe={Math.sin(f / 10)} wind={wind} armL={[168, 36]} armR={[84, -8]} handL="open" rim={RIM} light={1} costume={FARM_KID} expr={expr} turn={KID_TURN} look={-0.2} lookY={-0.8} mouthOpen={0.5} headTilt={4 * (1 - peek)} />
          </g>
        </Svg>
      </Layer>
      {/* your cloak edge fills the left of frame (foreground, a touch soft), the kid holds on to it */}
      <Layer cam={cam} depth={0.7} blur={2}>
        <Svg>
          <path d={`M -200 -100 L ${520 + 20 * Math.sin(f / 12)} -100 Q ${600 + 30 * Math.sin(f / 10)} 500 ${560 + 20 * Math.sin(f / 9)} 1200 L -200 1200 Z`} fill="#334155" {...ink} strokeWidth={6} />
          <path d={`M 380 -100 Q 460 500 420 1200`} fill="none" stroke="#252f3f" strokeWidth={60} opacity={0.8} />
          <path d={`M ${520 + 20 * Math.sin(f / 12)} -100 Q ${600 + 30 * Math.sin(f / 10)} 500 ${560 + 20 * Math.sin(f / 9)} 1200`} fill="none" stroke={RIM} strokeWidth={8} opacity={0.6} />
        </Svg>
      </Layer>
      <Svg>
        {glint > 0 && (
          <g transform={`translate(${KID_EYE.x} ${KID_EYE.y}) scale(${glint})`} opacity={Math.min(1, glint)}>
            <circle r={42} fill="#ffe6a3" opacity={0.55} style={{ filter: "blur(8px)" }} />
            <path d="M 0 -50 L 7 -7 L 50 0 L 7 7 L 0 50 L -7 7 L -50 0 L -7 -7 Z" fill="#fff6d6" />
          </g>
        )}
      </Svg>
      <Bloom x={1500} y={300} radius={800} color="#ffd9a0" strength={0.35} />
      <KeyFalloff x={KID_EYE.x} y={KID_EYE.y} inner={360} outer={1300} color="40,16,30" strength={0.4} />
      <Vignette strength={0.45} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
