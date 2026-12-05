import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Bloom, Grain, Vignette } from "../LoreStyle/kit/Atmosphere";
import { AgeTag, LabelArrow } from "../LoreStyle/kit/Overlays";
import { snoise } from "../LoreStyle/kit/Wind";
import { Humanoid, pose, Expr } from "./characters";
import { Cam, Rolled, DepthDust, FloorShadow, KeyFalloff, Layer, MistBands, PAL, Rain, Svg, clamp, handheld, ink, settle as settleCam, shake } from "./common";

// SHOT 03 · Jedi (0:07-0:10, 72 f). Twilight sanctuary overlook.
// 28 mm, low angle tilted up 20°; aggressive push-in (60 cm) + crane rise
// (25 cm). Ignition at 7.6 s (local f14), camera locks at 9.2 s (local f53),
// final 0.8 s hold while robe and glow settle. Storm clouds part to reveal
// a silver-amber horizon.
const IGNITE = 14;
const LOCK = 53;
const FIG = { x: 960, y: 1015, H: 760 };
// v2 coverage: low-angle wide with the ignition (0-1.42 s) → straight cut →
// chest-up insert in the blade's cyan key (bible: "closer detail / cyan face-light")
const CUT = 34;

const Monolith: React.FC<{ x: number; base: number; w: number; h: number; lit?: number }> = ({ x, base, w, h, lit = 0 }) => (
  <g>
    <path d={`M ${x - w / 2} ${base} L ${x - w / 2 + 6} ${base - h + 30} L ${x} ${base - h} L ${x + w / 2 - 4} ${base - h + 24} L ${x + w / 2} ${base} Z`} fill="#46546b" {...ink} strokeWidth={3} />
    <path d={`M ${x - w / 2} ${base} L ${x - w / 2 + 6} ${base - h + 30} L ${x - w * 0.1} ${base - h + 8} L ${x - w * 0.12} ${base} Z`} fill="#323d50" />
    <rect x={x - w * 0.18} y={base - h * 0.75} width={w * 0.36} height={h * 0.3} fill="none" stroke="#8ea2bd" strokeWidth={3} opacity={0.55} />
    <path d={`M ${x + w / 2 - 4} ${base - h + 24} L ${x + w / 2} ${base}`} stroke={PAL.blade} strokeWidth={4} opacity={0.15 + 0.6 * lit} />
  </g>
);

// v9 (full video): `offset` lets the full cut keep running this shot past its 72 f (shot 2A):
// the camera tilts up along the raised blade to the clearing sky, and a starship's engine
// streak crosses it (T1: match on light). Nothing changes for f < 72, so the clip stays identical.
export const EXT_END = 132;
export const Shot3Jedi: React.FC<{ offset?: number }> = ({ offset = 0 }) => {
  const f = useCurrentFrame() + offset;
  const ext = f > 72;
  const tilt = interpolate(f, [74, 120], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const close = f >= CUT;
  const hcam = handheld(f, f < LOCK ? 3 : 1.2, 3);
  const sk = shake(f, IGNITE, 9, 8);
  const st = settleCam(f, LOCK, 1);
  // wide: aggressive push (60 cm) + crane rise (25 cm); insert: continues the
  // push, LOCKS at 9.2 s with a small overshoot-and-settle, then holds
  const pw = interpolate(f, [0, CUT], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const pc = interpolate(f, [CUT, LOCK], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const cam: Cam = close
    ? { x: 150 + hcam.x, y: -150 - 40 * pc + hcam.y + st * 10 - (ext ? 420 * tilt : 0), zoom: 2.0 + 0.22 * pc + st * 0.02 - (ext ? 0.45 * tilt : 0), fx: FIG.x, fy: 420 }
    : { x: hcam.x + sk.x, y: 40 - 90 * pw + hcam.y + sk.y, zoom: 1 + 0.16 * pw, fx: FIG.x, fy: 360 };

  const raise = interpolate(f, [0, IGNITE - 1], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ignite = interpolate(f, [IGNITE, IGNITE + 6], [0, 1], { ...clamp, easing: Easing.out(Easing.exp) });
  const lit = ignite;
  const armR: [number, number] = [interpolate(raise, [0, 1], [74, -8]), interpolate(raise, [0, 1], [8, -34])];
  const saberAngle = interpolate(raise, [0, 1], [70, -62]);
  const armL: [number, number] = [102, -6];
  // anticipation: dip + lean back before the raise, then rise into the ignition
  const dip = interpolate(f, [0, 6, IGNITE, IGNITE + 6], [0, 1, -0.3, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const crouch = 16 * Math.max(0, dip);
  const lean = -3 * dip + 1.5 * lit;
  // gusts settle into the final hold
  const settle = interpolate(f, [LOCK, 72], [1, 0.45], clamp);
  // v4: the ignition throws a gust through the cloak (the blade "pushes" the air)
  const gust = interpolate(f, [IGNITE, IGNITE + 3, IGNITE + 18], [0, 1, 0], clamp);
  const wind = (0.55 + 0.45 * snoise(f / 16, 21)) * settle + 0.9 * gust;
  const blink = f >= 40 && f < 44 ? Math.sin(((f - 40) / 4) * Math.PI) : 0;
  const breathe = Math.sin((f / 24) * Math.PI * 2 * 0.35);
  const part = interpolate(f, [4, 72], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) + (ext ? 0.7 * interpolate(f, [72, EXT_END], [0, 1], clamp) : 0);
  // 2A: the ship's engine streak (screen space), crossing left → right
  const shipT = interpolate(f, [98, EXT_END + 2], [0, 1], clamp);

  // where the blade is, for glow + reflection
  const P = pose("knight", FIG.H, { armL, armR, lean, crouch });
  const bm = P.blade(saberAngle, 230);
  const bladeMid = { x: FIG.x + bm.x, y: FIG.y + bm.y };
  // acting: calm → focus on the dip → awe as the blade lights the face → determined at the lock
  const expr: Expr = f < 5 ? "calm" : f < IGNITE ? "focus" : f < LOCK - 6 ? "awe" : "determined";
  const raisePrev = interpolate(f - 2, [0, IGNITE - 1], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const smear = f > 2 && f < IGNITE ? interpolate(raisePrev, [0, 1], [70, -62]) : null;
  // the head follows the hand 3 f late; a tiny settle on the lock
  const headLag = interpolate(f - 3, [0, IGNITE, IGNITE + 10], [3, -4, 0], clamp) + 1.2 * Math.sin(f / 14);
  // v4: dutch roll: the wide leans with the push, the insert rights itself and settles on the lock
  const roll = !close
    ? interpolate(f, [0, CUT], [-3, -1.2], { ...clamp, easing: Easing.inOut(Easing.sin) })
    : interpolate(f, [CUT, LOCK], [1.6, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) + st * 0.6;
  const turn = interpolate(f, [IGNITE - 2, IGNITE + 8], [-0.3, 0.4], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // v5 QC fix: a full-frame 0.4 screen wash for 8 f greyed the whole shot (read as fog / a bad grade).
  // Now: a 1-frame peak, 5-frame decay, centred on the blade so the face and robe get the light, not the sky.
  const flash = interpolate(f, [IGNITE, IGNITE + 1, IGNITE + 5], [0, 1, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const hum = 0.9 + 0.1 * snoise(f / 1.5, 4);

  return (
    <AbsoluteFill style={{ background: "#141a2c" }}>
      <Rolled roll={roll + hcam.roll}>
      {/* BG: indigo storm sky with a silver-amber break */}
      <Layer cam={cam} depth={6} blur={3}>
        <Svg>
          <defs>
            <linearGradient id="s3sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#141a30" />
              <stop offset="0.55" stopColor="#2c3756" />
              <stop offset="0.78" stopColor="#5c6a86" />
              <stop offset="1" stopColor="#384560" />
            </linearGradient>
            <radialGradient id="s3break" cx="0.62" cy="0.62" r="0.4">
              <stop offset="0" stopColor="#f2d8a4" stopOpacity="1" />
              <stop offset="0.45" stopColor="#c8b8a0" stopOpacity="0.6" />
              <stop offset="1" stopColor="#c8b8a0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x={-600} y={-300} width={3120} height={1500} fill="url(#s3sky)" />
          <rect x={-600} y={-300} width={3120} height={1500} fill="url(#s3break)" opacity={0.25 + 0.75 * part} />
        </Svg>
      </Layer>
      {/* storm clouds part */}
      <Layer cam={cam} depth={5} blur={4}>
        <Svg>
          <g transform={`translate(${-420 * part} ${-40 * part})`}>
            <path d="M -400 -100 L 1500 -100 L 1500 260 Q 1380 340 1240 300 Q 1120 400 960 330 Q 820 420 660 340 Q 480 410 320 330 Q 120 400 -400 320 Z" fill="#232b44" />
            <path d="M -400 200 Q 300 330 900 290 Q 1200 280 1400 230" fill="none" stroke="#6f7c99" strokeWidth={10} opacity={0.4} />
          </g>
          <g transform={`translate(${460 * part} ${-30 * part})`}>
            <path d="M 900 -100 L 2400 -100 L 2400 360 Q 2100 420 1900 360 Q 1740 440 1560 370 Q 1400 450 1240 380 Q 1080 420 900 330 Z" fill="#1d2439" />
            <path d="M 1000 330 Q 1500 420 2300 340" fill="none" stroke="#7d8aa6" strokeWidth={10} opacity={0.35} />
          </g>
        </Svg>
      </Layer>
      {/* canyon valley */}
      <Layer cam={cam} depth={4} blur={2.5}>
        <Svg>
          <path d="M -500 700 L -200 480 L 80 600 L 360 440 L 640 600 L 960 470 L 1260 610 L 1540 450 L 1820 600 L 2100 470 L 2400 640 L 2400 1000 L -500 1000 Z" fill="#4a5a76" />
          <path d="M 360 440 L 300 500 L 380 480 Z M 960 470 L 900 530 L 980 512 Z M 1540 450 L 1480 510 L 1560 494 Z" fill="#9aa9c2" opacity={0.6} />
        </Svg>
        <MistBands y0={600} y1={700} color="#8a98b4" count={5} opacity={0.4} speed={1.2} seed="s3valley" blur={18} />
      </Layer>
      <Layer cam={cam} depth={2.6} blur={1.5}>
        <Svg>
          <path d="M -500 760 L 0 600 L 420 700 L 900 620 L 1380 710 L 1900 610 L 2400 740 L 2400 1000 L -500 1000 Z" fill="#3a475f" />
        </Svg>
      </Layer>
      {/* MG: carved monoliths + wet basalt terrace with grid + reflections */}
      <Layer cam={cam} depth={1.5} blur={1.5}>
        <Svg>
          <rect x={-500} y={790} width={2920} height={500} fill="#2a3346" />
          {new Array(8).fill(0).map((_, i) => (
            <line key={`h${i}`} x1={-500} y1={790 + i * i * 7 + i * 12} x2={2420} y2={790 + i * i * 7 + i * 12} stroke="#46556f" strokeWidth={2} />
          ))}
          {new Array(31).fill(0).map((_, i) => {
            const x = -540 + i * 100;
            return <line key={`v${i}`} x1={960 + (x - 960) * 0.3} y1={790} x2={960 + (x - 960) * 1.8} y2={1290} stroke="#46556f" strokeWidth={2} />;
          })}
          {/* FX06: cyan bounce on wet stone */}
          <ellipse cx={bladeMid.x} cy={1000} rx={420} ry={90} fill={PAL.blade} opacity={0.22 * lit * hum} style={{ filter: "blur(30px)" }} />
          <rect x={bladeMid.x - 10} y={830} width={20} height={300} fill="#bfefff" opacity={0.5 * lit * hum} style={{ filter: "blur(6px)" }} />
          {new Array(10).fill(0).map((_, i) => (
            <rect key={`sp${i}`} x={bladeMid.x - 120 + ((i * 53) % 240)} y={860 + i * 26} width={40 + (i % 3) * 20} height={3} fill="#cdf3ff" opacity={0.55 * lit} />
          ))}
          <Monolith x={250} base={900} w={150} h={420} lit={lit * 0.4} />
          <Monolith x={500} base={850} w={90} h={250} lit={lit * 0.6} />
          <Monolith x={1460} base={850} w={90} h={230} lit={lit * 0.7} />
          <Monolith x={1700} base={905} w={150} h={440} lit={lit * 0.5} />
        </Svg>
      </Layer>
      {/* hero */}
      <Layer cam={cam} depth={1}>
        <Svg>
          <ellipse cx={FIG.x} cy={FIG.y + 4} rx={200} ry={26} fill="#0b0f1a" opacity={0.5} style={{ filter: "blur(6px)" }} />
          {/* the blade becomes the key: cast shadow thrown left across the wet stone */}
          <FloorShadow x={FIG.x} y={FIG.y} skew={1.6} squash={0.16} opacity={0.5 * lit} blur={6}>
            <Humanoid variant="knight" H={FIG.H} blink={0} breathe={0} wind={wind} armL={armL} armR={armR} saber={null} rim="#000" crouch={crouch} lean={lean} silhouette />
          </FloorShadow>
          {/* figure reflection on the wet basalt */}
          <g transform={`translate(${FIG.x} ${FIG.y + 6}) scale(1 -0.35)`} opacity={0.18} style={{ filter: "blur(3px)" }}>
            <Humanoid variant="knight" H={FIG.H} blink={0} breathe={breathe} wind={wind} armL={armL} armR={armR} saber={{ ignite, angle: saberAngle, length: 400 }} rim="#5ee1ff" />
          </g>
          <g transform={`translate(${FIG.x} ${FIG.y})`}>
            <Humanoid
              variant="knight"
              H={FIG.H}
              blink={blink}
              breathe={breathe}
              wind={wind}
              armL={armL}
              armR={armR}
              saber={{ ignite, angle: saberAngle, flicker: snoise(f / 1.7, 2), length: 400, smear }}
              expr={expr}
              light={1}
              look={ext ? interpolate(f, [74, 84], [0.55, 0.15], clamp) : interpolate(f, [IGNITE - 2, IGNITE + 6], [0, 0.55], clamp)}
              lookY={ext ? interpolate(f, [74, 84], [-0.5, -1], clamp) : interpolate(f, [IGNITE - 2, IGNITE + 6], [0.2, -0.5], clamp)}
              rim={lit > 0.1 ? "#5ee1ff" : "#9fb0d0"}
              crouch={crouch}
              lean={lean}
              headTilt={headLag - (ext ? 5 * interpolate(f, [76, 90], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 0)}
              turn={turn}
            />
          </g>
          {/* v4: rain splash rings at the feet, cyan once the blade is lit */}
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const life = ((f + k * 7) % 18) / 18;
            const sx = FIG.x - 230 + ((k * 97) % 460);
            const sy = FIG.y + 6 + ((k * 31) % 30);
            return <ellipse key={k} cx={sx} cy={sy} rx={8 + life * 34} ry={2 + life * 7} fill="none" stroke={lit > 0.2 ? "#9fe6ff" : "#a9b8d6"} strokeWidth={2.5} opacity={0.55 * (1 - life)} />;
          })}
        </Svg>
      </Layer>
      </Rolled>
      {/* cyan key: blade lights the face and robe (screen blend) */}
      <Bloom x={bladeMid.x} y={bladeMid.y} radius={620} color={PAL.blade} strength={0.42 * lit * hum} />
      <Bloom x={1200} y={560} radius={900} color="#f2d8a4" strength={0.18 + 0.2 * part} />
      {/* FX04: fine rain + low mist */}
      <Rain count={150} opacity={0.4} />
      {/* near plane: big out-of-focus rain glints catching the cyan */}
      <DepthDust color={lit > 0.2 ? "#9fe6ff" : "#a9b8d6"} count={12} near seed="s3near" drift={[-0.6, 3.2]} />
      <KeyFalloff x={lit > 0.2 ? bladeMid.x : 1200} y={lit > 0.2 ? bladeMid.y : 560} inner={lit > 0.2 ? 260 : 400} outer={1300} color="8,10,24" strength={0.35 + 0.25 * lit} />
      <MistBands y0={920} y1={1060} color="#7f8eab" count={5} opacity={0.35} speed={1.6} seed="s3mist" blur={20} />
      {flash > 0 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${bladeMid.x}px ${bladeMid.y}px, rgba(222,248,255,0.9) 0px, rgba(150,225,255,0.35) 320px, rgba(150,225,255,0) 820px)`,
            opacity: flash,
            mixBlendMode: "screen",
          }}
        />
      )}
      <Vignette strength={0.5} />
      <Grain opacity={0.06} />
      {!close && <AgeTag text="AGE 25" x={1590} y={200} delay={IGNITE + 4} />}
      {close && (
        <AbsoluteFill style={{ opacity: ext ? interpolate(f, [72, 78], [1, 0], clamp) : 1 }}>
          <LabelArrow title="YOU" subtitle="Jedi Knight" x={150} y={420} targets={[{ x: 640, y: 380 }]} delay={CUT + 4} size={72} />
        </AbsoluteFill>
      )}
      {shipT > 0 && <ShipStreak t={shipT} />}
    </AbsoluteFill>
  );
};

/** 2A: a small courier ship crossing the clearing sky, engine streak trailing (screen space). */
export const ShipStreak: React.FC<{ t: number; y0?: number; y1?: number }> = ({ t, y0 = 300, y1 = 210 }) => {
  const x = interpolate(t, [0, 1], [-260, 2200], { easing: Easing.in(Easing.sin) });
  const y = interpolate(t, [0, 1], [y0, y1]);
  const len = 520 + 700 * t;
  return (
    <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
      <line x1={x - len} y1={y + len * 0.04} x2={x - 40} y2={y} stroke="#7fd8ff" strokeWidth={26} strokeLinecap="round" opacity={0.25} style={{ filter: "blur(10px)" }} />
      <line x1={x - len * 0.7} y1={y + len * 0.028} x2={x - 40} y2={y} stroke="#dff6ff" strokeWidth={6} strokeLinecap="round" opacity={0.9} />
      <g transform={`translate(${x} ${y}) rotate(-2) scale(1.7)`}>
        <path d="M -60 -10 L 30 -16 L 70 0 L 30 14 L -60 10 Z" fill="#2a3246" {...ink} strokeWidth={4} />
        <path d="M -30 -14 L -10 -38 L 10 -14 Z M -30 12 L -10 34 L 10 12 Z" fill="#3a4560" {...ink} strokeWidth={3.5} />
        <path d="M 20 -8 L 46 -4 L 46 2 L 20 4 Z" fill="#9fe6ff" opacity={0.85} />
        <circle cx={-62} cy={0} r={12} fill="#bff0ff" style={{ filter: "drop-shadow(0 0 10px #7fd8ff)" }} />
      </g>
    </svg>
  );
};
