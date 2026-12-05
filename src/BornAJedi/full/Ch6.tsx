import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, random, useCurrentFrame } from "remotion";
import { Bloom, Grain, Vignette } from "../../LoreStyle/kit/Atmosphere";
import { AgeTag } from "../../LoreStyle/kit/Overlays";
import { FONTS } from "../../LoreStyle/theme";
import { snoise } from "../../LoreStyle/kit/Wind";
import { Humanoid, Saber, pose } from "../characters";
import { Cam, DepthDust, KeyFalloff, Layer, Rolled, Svg, clamp, handheld, ink, toScreen } from "../common";
import { EPILOGUE_LEN, Shot1Birth } from "../Shot1Birth";
import { APPRENTICE_ADULT, YOU_82 } from "./cast";
import { SUN_MATCH } from "./Ch5";
import { Motes, OverlookDawn, OverlookTerrace, Sphere } from "./sets";

// ============================================================================
// CHAPTER 6 · THE LAST DAY (age 82): the overlook where you became a Jedi, at dawn.
// CHAPTER 7 · CLOSE: the sphere rolls back into the nursery.
// ============================================================================
const RIM = "#ffd59a";
const SEAT = { x: 900, y: 905, H: 520 };
const ORB = { x: 1120, y: 760 };
const APP = { x: 1330, y: 868, H: 470 };
const wideCam = (f: number): Cam => {
  const d = interpolate(f, [0, 96], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return { x: 50 * d, y: 0, zoom: 1 + 0.05 * d, fx: SUN_MATCH.x, fy: SUN_MATCH.y };
};

const LightMotes: React.FC<{ x: number; y: number; w: number; h: number; t: number; o: number; seed: string; n?: number }> = ({ x, y, w, h, t, o, seed, n = 40 }) => (
  <g opacity={o} style={{ mixBlendMode: "screen" }}>
    {new Array(n).fill(0).map((_, i) => {
      const life = (t * (0.6 + random(`${seed}v${i}`) * 0.8) + random(`${seed}p${i}`)) % 1;
      const px = x + (random(`${seed}x${i}`) - 0.5) * w + Math.sin(t * 6 + i) * 10;
      const py = y - life * h;
      return <circle key={i} cx={px} cy={py} r={3 + random(`${seed}r${i}`) * 6} fill="#fff4d0" opacity={Math.sin(life * Math.PI)} style={{ filter: "drop-shadow(0 0 6px #ffe2a0)" }} />;
    })}
  </g>
);

const SeatedYou: React.FC<{ f: number; blink: number; expr?: "calm" | "smile"; opacity?: number; glow?: number }> = ({ f, blink, expr = "calm", opacity = 1, glow = 0 }) => (
  <g transform={`translate(${SEAT.x} ${SEAT.y})`} opacity={opacity} style={{ filter: glow > 0.01 ? `brightness(${1 + glow * 1.4}) saturate(${1 - glow * 0.5})` : undefined }}>
    <Humanoid variant="knight" H={SEAT.H} blink={blink} breathe={Math.sin(f / 14)} wind={0.35 + 0.2 * snoise(f / 20, 61)} armL={[118, -22]} armR={[62, 22]} rim={RIM} light={1} costume={YOU_82} seated expr={expr} turn={0.6} look={0.7} lookY={-0.1} />
  </g>
);

/** The empty robe left on the stone when you become one with the Force. */
const RobeHeap: React.FC<{ o: number }> = ({ o }) => (
  <g transform={`translate(${SEAT.x} ${SEAT.y})`} opacity={o}>
    <path d="M -150 -2 Q -160 -60 -90 -70 Q -40 -110 20 -84 Q 90 -96 140 -50 Q 168 -20 150 -2 Q 0 12 -150 -2 Z" fill={YOU_82.outer} {...ink} strokeWidth={5} />
    <path d="M -110 -10 Q -60 -56 0 -44 Q 60 -60 110 -14" fill="none" stroke={YOU_82.outerShade} strokeWidth={18} opacity={0.8} strokeLinecap="round" />
    <path d="M -70 -40 Q -20 -70 30 -62" fill="none" stroke="#1f1612" strokeWidth={3} opacity={0.6} strokeLinecap="round" />
    <rect x={-60} y={-30} width={110} height={18} rx={5} fill="#5C4033" {...ink} strokeWidth={3} />
  </g>
);

// ---------------------------------------------------------------------------
// 6A · DAWN (96 f): opens with the dawn sun exactly where the temple sun ended (T7).
export const Shot6A: React.FC = () => {
  const f = useCurrentFrame();
  const cam = wideCam(f);
  const bob = Math.sin(f / 10) * 8;
  const youHead = toScreen(cam, SEAT.x, SEAT.y - 0.085 * SEAT.H - 0.53 * SEAT.H);
  return (
    <AbsoluteFill style={{ background: "#f6c27e" }}>
      <OverlookDawn cam={cam} sunX={SUN_MATCH.x} sunY={SUN_MATCH.y} />
      <Layer cam={cam} depth={1}>
        <Svg>
          <OverlookTerrace />
          <ellipse cx={SEAT.x} cy={SEAT.y + 2} rx={150} ry={18} fill="#2a2030" opacity={0.45} style={{ filter: "blur(5px)" }} />
          <ellipse cx={APP.x} cy={APP.y + 2} rx={70} ry={12} fill="#2a2030" opacity={0.4} style={{ filter: "blur(5px)" }} />
          <g transform={`translate(${APP.x} ${APP.y})`}>
            <Humanoid variant="knight" H={APP.H} blink={f > 50 && f < 54 ? 1 : 0} breathe={Math.sin(f / 11)} wind={0.4} armL={[96, -6]} armR={[84, -6]} rim={RIM} light={1} costume={APPRENTICE_ADULT} expr="calm" turn={-0.5} look={-0.7} />
          </g>
          <SeatedYou f={f} blink={f > 30 && f < 34 ? 1 : 0} />
          <Sphere x={ORB.x} y={ORB.y + bob} r={30} spin={f * 1.5} glow={0.7} />
          <Motes x={ORB.x} y={ORB.y + bob} r={56} t={f} o={0.8} />
        </Svg>
      </Layer>
      <DepthDust color="#fff0c8" count={20} seed="6adust" drift={[0.3, -0.4]} />
      <Bloom x={toScreen(cam, SUN_MATCH.x, SUN_MATCH.y, 6).x} y={toScreen(cam, SUN_MATCH.x, SUN_MATCH.y, 6).y} radius={820} color="#fff0c8" strength={0.6} />
      <KeyFalloff x={1300} y={480} inner={500} outer={1600} color="40,20,40" strength={0.28} />
      <Vignette strength={0.36} />
      <Grain opacity={0.05} />
      <AgeTag text="AGE 82" x={youHead.x - 20} y={youHead.y - 90} delay={12} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6B · LET GO (168 f): close on the old face, eyes close, the figure dissolves into light;
// cut to the locked-off medium: the empty robe, the hilt on the stone, the sphere drops and rolls.
const CLOSE_END = 96;
export const Shot6B: React.FC = () => {
  const f = useCurrentFrame();
  const eyes = interpolate(f, [36, 42], [0, 1], clamp);
  const fade = interpolate(f, [58, 124], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  if (f < CLOSE_END) {
    const push = interpolate(f, [0, CLOSE_END], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
    const cam: Cam = { x: 0, y: -10 * push, zoom: 1 + 0.08 * push, fx: 900, fy: 420 };
    return (
      <AbsoluteFill style={{ background: "#f6c27e" }}>
        <OverlookDawn cam={{ x: -260, y: 260, zoom: 1.5, fx: 960, fy: 540 }} sunX={SUN_MATCH.x} sunY={SUN_MATCH.y} />
        <Layer cam={cam} depth={1}>
          <Svg>
            <g transform="translate(860 2380)" opacity={1 - 0.6 * fade} style={{ filter: `brightness(${1 + fade * 1.2}) saturate(${1 - fade * 0.4})` }}>
              <Humanoid variant="knight" H={2250} blink={eyes} breathe={Math.sin(f / 16)} wind={0.3} armL={[104, -10]} armR={[76, -10]} rim={RIM} light={1} costume={YOU_82} expr={f < 20 ? "calm" : "smile"} mouthOpen={0.2} turn={0.4} look={0.4} lookY={-0.2} headTilt={eyes * 3} />
            </g>
            <LightMotes x={900} y={1100} w={900} h={1100} t={f / 60} o={fade} seed="6bclose" n={50} />
          </Svg>
        </Layer>
        <Bloom x={1300} y={300} radius={900} color="#fff0c8" strength={0.5 + 0.3 * fade} />
        <Vignette strength={0.36} />
        <Grain opacity={0.05} />
      </AbsoluteFill>
    );
  }
  // ---- locked-off medium (the only still camera in the film)
  const cam = wideCam(96);
  const drop = interpolate(f, [124, 130], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bounce = f >= 130 && f < 140 ? Math.abs(Math.sin(((f - 130) / 10) * Math.PI)) * 22 * (1 - (f - 130) / 10) : 0;
  const rollT = interpolate(f, [132, 168], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const GROUND = 878;
  const sx = ORB.x + 90 * rollT;
  const sy = interpolate(drop, [0, 1], [ORB.y + Math.sin(f / 10) * 8 * (1 - drop), GROUND]) - bounce;
  const orbGlow = interpolate(f, [110, 126], [0.7, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "#f6c27e" }}>
      <OverlookDawn cam={cam} sunX={SUN_MATCH.x} sunY={SUN_MATCH.y} />
      <Layer cam={cam} depth={1}>
        <Svg>
          <OverlookTerrace />
          <ellipse cx={APP.x} cy={APP.y + 2} rx={70} ry={12} fill="#2a2030" opacity={0.4} style={{ filter: "blur(5px)" }} />
          <g transform={`translate(${APP.x} ${APP.y})`}>
            <Humanoid variant="knight" H={APP.H} blink={0} breathe={Math.sin(f / 11)} wind={0.4} armL={[96, -6]} armR={[84, -6]} rim={RIM} light={1} costume={APPRENTICE_ADULT} expr="awe" turn={-0.5} look={-0.7} lookY={0.2} />
          </g>
          <ellipse cx={SEAT.x} cy={SEAT.y + 2} rx={150} ry={18} fill="#2a2030" opacity={0.45 * (0.5 + 0.5 * fade)} style={{ filter: "blur(5px)" }} />
          <RobeHeap o={interpolate(fade, [0.6, 1], [0, 1], clamp)} />
          <Saber x={SEAT.x - 20} y={SEAT.y + 6} angle={-8} ignite={0} scale={0.72} />
          <SeatedYou f={f} blink={1} expr="smile" opacity={1 - fade} glow={0.6 + 0.4 * fade} />
          <LightMotes x={SEAT.x} y={SEAT.y} w={300} h={700} t={f / 60} o={Math.max(0, 1 - fade * 0.6) * interpolate(f, [96, 160], [1, 0], clamp)} seed="6bmed" n={36} />
          <ellipse cx={sx} cy={GROUND + 28} rx={30 - bounce * 0.5} ry={6} fill="#2a2030" opacity={0.5 * drop} style={{ filter: "blur(3px)" }} />
          <Sphere x={sx} y={sy} r={30} spin={f * 1.5 * (1 - drop) + rollT * 170} glow={orbGlow} />
          <Motes x={sx} y={sy} r={56} t={f} o={orbGlow} />
        </Svg>
      </Layer>
      <DepthDust color="#fff0c8" count={20} seed="6adust" drift={[0.3, -0.4]} />
      <Bloom x={toScreen(cam, SUN_MATCH.x, SUN_MATCH.y, 6).x} y={toScreen(cam, SUN_MATCH.x, SUN_MATCH.y, 6).y} radius={820} color="#fff0c8" strength={0.6} />
      <KeyFalloff x={1300} y={480} inner={500} outer={1600} color="40,20,40" strength={0.28} />
      <Vignette strength={0.36} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 6C · THE SABER (84 f): low angle. Your hilt rises into your apprentice's open hand (the same
// Force pull you did as a baby), then the ignition mirrors yours: same raise, same angle.
// The sphere rolls out of frame right (T8).
const IGN = 36;
export const Shot6C: React.FC = () => {
  const f = useCurrentFrame();
  const AX = 900, AY = 1060, AH = 860;
  const push = interpolate(f, [0, 84], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const hh = handheld(f, 2, 63);
  const cam: Cam = { x: hh.x, y: -60 * push + hh.y, zoom: 1.04 + 0.12 * push, fx: AX, fy: 520 };
  const raise = interpolate(f, [18, IGN - 1], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const armR: [number, number] = [interpolate(raise, [0, 1], [40, -8]), interpolate(raise, [0, 1], [-10, -34])];
  const saberAngle = interpolate(raise, [0, 1], [10, -62]);
  const P = pose("knight", AH, { armL: [102, -6], armR });
  // the hilt: lies on the stone, lifts and flies into the open palm (f4–16)
  const pullT = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const caught = f >= 16;
  const ground = { x: 1260, y: 1052 };
  const P0 = pose("knight", AH, { armL: [102, -6], armR: [40, -10] });
  const palm0 = { x: AX + P0.handR.x, y: AY + P0.handR.y };
  const hx = interpolate(pullT, [0, 1], [ground.x, palm0.x]);
  const hy = interpolate(pullT, [0, 1], [ground.y, palm0.y]) - Math.sin(pullT * Math.PI) * 80;
  const ignite = interpolate(f, [IGN, IGN + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const flash = interpolate(f, [IGN, IGN + 1, IGN + 5], [0, 1, 0], clamp);
  const bm = P.blade(saberAngle, 230);
  const bladeMid = toScreen(cam, AX + bm.x, AY + bm.y);
  // the sphere, foreground, starts to roll right and leaves frame
  const roll = interpolate(f, [44, 84], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const sx = interpolate(roll, [0, 1], [560, 2120]);
  return (
    <AbsoluteFill style={{ background: "#f6c27e" }}>
      <Rolled roll={interpolate(f, [0, 84], [-2, 0], clamp) + hh.roll}>
        <OverlookDawn cam={{ ...cam, y: cam.y + 120 }} sunX={SUN_MATCH.x} sunY={SUN_MATCH.y} />
        <Layer cam={cam} depth={1}>
          <Svg>
            <rect x={-600} y={1040} width={3120} height={400} fill="#5d5568" />
            <path d="M -600 1040 L 2520 1040" stroke="#7a7085" strokeWidth={3} />
            <ellipse cx={AX} cy={AY + 2} rx={140} ry={18} fill="#2a2030" opacity={0.45} style={{ filter: "blur(5px)" }} />
            <g transform={`translate(${AX} ${AY})`}>
              <Humanoid variant="knight" H={AH} blink={f > 60 && f < 64 ? 1 : 0} breathe={Math.sin(f / 10)} wind={0.45 + 0.6 * interpolate(f, [IGN, IGN + 3, IGN + 18], [0, 1, 0], clamp)} armL={[102, -6]} armR={armR} handR={caught ? "grip" : "open"} saber={caught ? { ignite, angle: saberAngle, flicker: snoise(f / 1.7, 64), length: 400 } : null} rim={ignite > 0.2 ? "#5ee1ff" : RIM} light={1} costume={APPRENTICE_ADULT} expr={f < IGN ? "focus" : "determined"} turn={0.3} look={f < 16 ? 0.7 : 0.4} lookY={f < 16 ? 0.6 : -0.4} />
            </g>
            {!caught && (
              <g>
                <Saber x={hx} y={hy} angle={interpolate(pullT, [0, 1], [-6, saberAngle + 0])} ignite={0} scale={AH / 720} />
                {pullT > 0 && <circle cx={hx} cy={hy} r={60} fill="#ffe2a0" opacity={0.35 * Math.sin(pullT * Math.PI)} style={{ filter: "blur(12px)" }} />}
              </g>
            )}
          </Svg>
        </Layer>
        <Layer cam={cam} depth={0.7}>
          <Svg>
            <ellipse cx={sx} cy={1022} rx={34} ry={7} fill="#2a2030" opacity={0.5} style={{ filter: "blur(3px)" }} />
            <Sphere x={sx} y={990} r={36} spin={(sx - 560) / (2 * Math.PI * 36) * 360} />
          </Svg>
        </Layer>
      </Rolled>
      <DepthDust color="#fff0c8" count={18} seed="6cdust" drift={[0.3, -0.4]} />
      <Bloom x={bladeMid.x} y={bladeMid.y} radius={560} color="#38BDF8" strength={0.38 * ignite} />
      <Bloom x={1400} y={300} radius={820} color="#fff0c8" strength={0.5} />
      {flash > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at ${bladeMid.x}px ${bladeMid.y}px, rgba(222,248,255,0.9) 0px, rgba(150,225,255,0.35) 300px, rgba(150,225,255,0) 780px)`, opacity: flash, mixBlendMode: "screen" }} />}
      <Vignette strength={0.36} />
      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------
// 7A · FULL CIRCLE (132 f): the nursery again; the sphere rolls in and stops where it lay at your birth.
export const Shot7A: React.FC = () => <Shot1Birth epilogue />;

// 7B · END CARD (84 f): the last nursery frame darkens under the title, then fades out (0.8 s).
export const Shot7B: React.FC = () => {
  const f = useCurrentFrame();
  const dim = interpolate(f, [0, 14], [0, 0.6], clamp);
  const pop = interpolate(f, [6, 18], [0.86, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  const tIn = interpolate(f, [6, 14], [0, 1], clamp);
  const out = interpolate(f, [64, 84], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: out }}>
        <Freeze frame={EPILOGUE_LEN - 1}>
          <Shot1Birth epilogue />
        </Freeze>
        <AbsoluteFill style={{ background: `rgba(14,8,4,${dim})` }} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", opacity: tIn, transform: `scale(${pop})` }}>
          <div style={{ fontFamily: FONTS.chapter, fontSize: 168, color: "#fff2d6", letterSpacing: 6, textShadow: "0 6px 0 #1f1612, 0 0 40px rgba(255,214,140,0.55)", lineHeight: 1 }}>BORN A JEDI</div>
          <div style={{ width: 520, height: 4, background: "#f2cf7a", margin: "26px 0 18px", boxShadow: "0 0 14px #f2cf7a" }} />
          <div style={{ fontFamily: FONTS.label, fontWeight: 800, fontSize: 34, letterSpacing: 8, color: "#f2cf7a" }}>AN UNOFFICIAL FAN ANIMATION</div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
