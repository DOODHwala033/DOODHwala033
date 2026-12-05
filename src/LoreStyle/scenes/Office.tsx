import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { Layer } from "../kit/Camera";
import { Bloom, Bokeh, LightPool, Particles } from "../kit/Atmosphere";
import { LensStreak } from "../kit/Cine";
import { CrowdLane, DeskWorker } from "../kit/Crowd";
import { Laptop } from "../kit/Devices";
import { Speckle } from "../kit/Texture";
import { snoise, windAt } from "../kit/Wind";
import { INK } from "../theme";

// v4 environments for the adult chapter. Every set keeps something moving
// in every depth plane: traffic and window lights far away, people in the
// mid-ground, reflections sliding on glass, foliage near camera.

const W = 1920;
const H = 1080;

// ------------------------------------------------------------- city pieces
const Skyline: React.FC<{ seed: string; base: number; minH: number; maxH: number; color: string; win: string; count?: number; x1?: number; litFrac?: number }> = ({
  seed,
  base,
  minH,
  maxH,
  color,
  win,
  count = 18,
  x1 = W,
  litFrac = 0.35,
}) => {
  const frame = useCurrentFrame();
  let x = -60;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < count && x < x1 + 60; i++) {
    const r = (k: string) => random(`${seed}${k}${i}`);
    const bw = 70 + r("w") * 120;
    const bh = minH + r("h") * (maxH - minH);
    const cols = Math.max(2, Math.floor(bw / 22));
    const rows = Math.floor(bh / 28);
    out.push(
      <g key={i}>
        <rect x={x} y={base - bh} width={bw} height={bh + 4} fill={color} />
        {r("ant") > 0.7 && <line x1={x + bw / 2} y1={base - bh} x2={x + bw / 2} y2={base - bh - 40} stroke={color} strokeWidth={4} />}
        {r("ant") > 0.7 && <circle cx={x + bw / 2} cy={base - bh - 40} r={4} fill="#ff4a4a" opacity={Math.floor((frame + i * 7) / 20) % 3 === 0 ? 1 : 0.15} />}
        {new Array(rows * cols).fill(0).map((_, k) => {
          const cx = k % cols;
          const cy = Math.floor(k / cols);
          const rr = random(`${seed}win${i}-${k}`);
          // windows switch on/off slowly: office life at night
          const on = rr < litFrac !== (random(`${seed}t${i}-${k}-${Math.floor((frame + rr * 300) / 300)}`) < 0.06);
          if (!on) return null;
          return <rect key={k} x={x + 8 + cx * ((bw - 12) / cols)} y={base - bh + 10 + cy * 28} width={(bw - 12) / cols - 6} height={14} fill={win} opacity={0.55 + rr * 0.45} />;
        })}
      </g>,
    );
    x += bw + 6 + r("g") * 20;
  }
  return <>{out}</>;
};

// light streaks of traffic on a road at y
const Traffic: React.FC<{ y: number; width?: number; scale?: number; count?: number; seed?: string }> = ({ y, width = W, scale = 1, count = 14, seed = "tr" }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={width} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <rect x={-50} y={y - 18 * scale} width={width + 100} height={36 * scale} fill="#0c0f1a" />
      {new Array(count).fill(0).map((_, i) => {
        const r = (k: string) => random(`${seed}${k}${i}`);
        const dir = i % 2 === 0 ? 1 : -1;
        const v = (6 + r("v") * 5) * scale;
        const span = width + 600;
        const x = ((((r("x") * span + dir * frame * v) % span) + span) % span) - 300;
        const lane = y + (dir === 1 ? 7 : -7) * scale;
        const col = dir === 1 ? "#fff4d8" : "#ff4a3a";
        const len = 90 * scale;
        return (
          <g key={i}>
            <rect x={dir === 1 ? x - len : x} y={lane - 2 * scale} width={len} height={4 * scale} rx={2} fill={col} opacity={0.35} />
            <circle cx={x} cy={lane} r={3.5 * scale} fill={col} />
            <circle cx={x} cy={lane} r={10 * scale} fill={col} opacity={0.25} />
          </g>
        );
      })}
    </svg>
  );
};

// ------------------------------------------------------------- CITY NIGHT
// Establishing shot. `windowAt` is where the hero office window sits.
export const CityNight: React.FC<{ windowAt?: { x: number; y: number } }> = ({ windowAt = { x: 1010, y: 470 } }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Layer depth={6}>
        <AbsoluteFill style={{ background: "linear-gradient(#0a1030 0%, #1c2456 55%, #4a3a6a 82%, #7a4a62 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {new Array(60).fill(0).map((_, i) => (
            <circle key={i} cx={random(`s${i}`) * W} cy={random(`sy${i}`) * 500} r={1 + random(`sr${i}`) * 1.6} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i))} />
          ))}
          <circle cx={1580} cy={180} r={60} fill="#f6f0d4" opacity={0.95} />
          <circle cx={1580} cy={180} r={110} fill="#f6f0d4" opacity={0.12} />
          {/* plane crossing with blinking nav light */}
          <circle cx={(frame * 2.4) % (W + 200) - 100} cy={260 - frame * 0.15} r={3} fill={Math.floor(frame / 10) % 2 ? "#ff5a5a" : "#ffffff"} />
        </svg>
      </Layer>
      <Layer depth={4} blur={4}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Skyline seed="far" base={820} minH={160} maxH={420} color="#1a2048" win="#ffd99a" count={26} litFrac={0.25} />
        </svg>
        <AbsoluteFill style={{ background: "linear-gradient(transparent 55%, rgba(122,74,98,0.45) 80%, transparent 95%)" }} />
      </Layer>
      <Layer depth={2.4} blur={2}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Skyline seed="mid" base={900} minH={260} maxH={620} color="#121736" win="#ffe2a8" count={16} litFrac={0.3} />
        </svg>
      </Layer>
      <Layer depth={1}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* the hero tower: our office is the lit window */}
          <rect x={windowAt.x - 300} y={windowAt.y - 360} width={600} height={1100} fill="#0e1230" stroke={INK} strokeWidth={3} />
          {new Array(9).fill(0).map((_, r) =>
            new Array(5).fill(0).map((__, c) => {
              const wx = windowAt.x - 270 + c * 110;
              const wy = windowAt.y - 330 + r * 110;
              const hero = Math.abs(wx + 45 - windowAt.x) < 60 && Math.abs(wy + 40 - windowAt.y) < 60;
              const on = hero || random(`ht${r}${c}`) < 0.18;
              return (
                <g key={`${r}${c}`}>
                  <rect x={wx} y={wy} width={90} height={80} fill={hero ? "#ffd58a" : on ? "#c9a46a" : "#182046"} opacity={hero ? 1 : on ? 0.6 : 1} />
                  {hero && (
                    <g>
                      {/* tiny silhouette at a desk with a screen glow */}
                      <rect x={wx + 52} y={wy + 46} width={22} height={14} fill="#8fd0ff" />
                      <circle cx={wx + 36} cy={wy + 42 + Math.sin(frame * 0.6) * 0.8} r={7} fill="#2a2030" />
                      <rect x={wx + 28} y={wy + 50} width={18} height={22} rx={6} fill="#2a2030" />
                      <rect x={wx} y={wy + 66} width={90} height={14} fill="#3a2a2a" />
                    </g>
                  )}
                </g>
              );
            }),
          )}
        </svg>
        <Bloom x={windowAt.x} y={windowAt.y} radius={260} color="#ffd58a" strength={0.5} />
      </Layer>
      <Layer depth={0.8}>
        <Traffic y={1010} scale={1.3} count={16} />
      </Layer>
      <Particles color="#ffd9a0" count={18} seed="cityDust" rise={6} />
    </>
  );
};

// ------------------------------------------------------------- OFFICE NIGHT
// Behind the hero: city window, back office with coworkers and walkers,
// glass partition with sliding reflections.
export const OfficeBack: React.FC<{ walkers?: boolean; blurBack?: number }> = ({ walkers = true, blurBack = 5 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Layer depth={4.2} blur={blurBack + 2}>
        <AbsoluteFill style={{ background: "linear-gradient(#0b1236, #1d2660 60%, #3a3466)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <Skyline seed="ofc" base={720} minH={180} maxH={520} color="#141a40" win="#ffd99a" count={22} litFrac={0.3} />
        </svg>
        <Traffic y={735} scale={0.6} count={18} seed="ofcTr" />
        {/* window mullions + slow sliding reflection on the glass */}
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={i * 400 - 40} y={0} width={26} height={H} fill="#0a0d1c" />
          ))}
          <rect x={-50} y={700} width={W + 100} height={40} fill="#0a0d1c" />
        </svg>
        <AbsoluteFill
          style={{
            background: `linear-gradient(115deg, transparent ${20 + snoise(frame / 120, 1) * 8}%, rgba(180,210,255,0.08) ${32 + snoise(frame / 120, 1) * 8}%, transparent ${44 + snoise(frame / 120, 1) * 8}%)`,
          }}
        />
      </Layer>
      <Layer depth={2.6} blur={blurBack}>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          <rect x={-200} y={760} width={W + 400} height={400} fill="#1a1824" />
          <rect x={-200} y={756} width={W + 400} height={6} fill="#2a2636" />
          {/* ceiling + pendant lights */}
          <rect x={-200} y={-20} width={W + 400} height={120} fill="#141220" />
          {[260, 760, 1260, 1760].map((lx, i) => (
            <g key={lx}>
              <line x1={lx} y1={100} x2={lx + Math.sin(frame / 40 + i) * 2} y2={200} stroke="#0a0a10" strokeWidth={3} />
              <path d={`M ${lx - 50} 230 L ${lx + 50} 230 L ${lx + 30} 196 L ${lx - 30} 196 Z`} fill="#2a2633" />
              <ellipse cx={lx} cy={232} rx={46} ry={8} fill="#ffe2a8" />
            </g>
          ))}
        </svg>
        {[260, 760, 1260, 1760].map((lx) => (
          <LightPool key={lx} x={lx} y={240} radius={260} color="#ffd59a" strength={0.35} />
        ))}
        <DeskWorker x={280} y={790} scale={0.9} seed="w1" />
        <DeskWorker x={1380} y={790} scale={0.9} seed="w2" screen="#b39aff" facing={-1} />
        <DeskWorker x={1720} y={800} scale={0.85} seed="w3" screen="#7affc8" />
        {walkers && <CrowdLane y={800} count={4} height={250} speed={1.3} seed="ofcLane" blur={0} />}
        {/* potted plants on the back wall */}
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[620, 1120].map((px, i) => (
            <g key={px} transform={`translate(${px} 790)`}>
              <rect x={-30} y={-60} width={60} height={60} rx={8} fill="#3a2f38" />
              {[-40, -15, 10, 35].map((a, k) => (
                <ellipse key={a} cx={a * 0.8 + Math.sin(frame / 50 + k + i) * 3} cy={-110 - (k % 2) * 30} rx={22} ry={52} fill={k % 2 ? "#2f6a4a" : "#3d7d58"} transform={`rotate(${a} ${a * 0.8} -80)`} />
              ))}
            </g>
          ))}
        </svg>
      </Layer>
      <Layer depth={1.7} blur={Math.max(1, blurBack - 3)}>
        {/* glass partition: frame + whiteboard + reflections that slide */}
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {[140, 1780].map((gx) => (
            <rect key={gx} x={gx} y={-20} width={14} height={H + 40} fill="#0d0f18" opacity={0.9} />
          ))}
          <rect x={1500} y={300} width={240} height={160} rx={6} fill="#e8eaf0" opacity={0.85} />
          <path d="M 1520 340 q 40 -20 80 0 t 80 0 M 1520 380 l 60 0 M 1600 420 l 30 -30 l 30 20 l 40 -50" stroke="#3a5aa8" strokeWidth={4} fill="none" />
        </svg>
        <AbsoluteFill
          style={{
            background: `linear-gradient(100deg, transparent ${10 + frame * 0.08}%, rgba(255,255,255,0.05) ${16 + frame * 0.08}%, transparent ${22 + frame * 0.08}%), linear-gradient(100deg, transparent ${50 + frame * 0.05}%, rgba(255,255,255,0.04) ${53 + frame * 0.05}%, transparent ${57 + frame * 0.05}%)`,
          }}
        />
      </Layer>
    </>
  );
};

// Desk in front of the hero (draw AFTER the character). Laptop seen from
// behind, lamp, mug with steam, little plant.
export const OfficeDesk: React.FC<{ y?: number; laptopX?: number; glow?: string; photo?: boolean }> = ({ y = 860, laptopX = 960, glow = "#7cc4ff", photo = true }) => {
  const frame = useCurrentFrame();
  return (
    <Layer depth={0.95}>
      <svg width={W} height={H} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="deskTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6b4a36" />
            <stop offset="1" stopColor="#4a3226" />
          </linearGradient>
        </defs>
        <path d={`M -100 ${y} L ${W + 100} ${y} L ${W + 100} ${H + 50} L -100 ${H + 50} Z`} fill="url(#deskTop)" />
        <rect x={-100} y={y} width={W + 200} height={8} fill="#8a6448" />
        {/* wood grain */}
        {new Array(9).fill(0).map((_, i) => (
          <path key={i} d={`M -100 ${y + 30 + i * 26} q 400 ${(i % 3) * 6 - 6} 800 0 t 800 0 t 800 0`} stroke="#3e2a20" strokeWidth={2} fill="none" opacity={0.35} />
        ))}
      </svg>
      <Speckle color="#2a1a12" opacity={0.3} scale={0.6} seed={41} clip={`M -100 ${y} L 2020 ${y} L 2020 1200 L -100 1200 Z`} />
      <Laptop x={laptopX} y={y + 40} width={560} rotX={8} back glow={glow} />
      <LightPool x={laptopX} y={y - 120} radius={420} color={glow} strength={0.28} />
      <svg width={W} height={H} style={{ position: "absolute" }}>
        {/* mug + steam (curling, rising, fading) */}
        <g transform={`translate(${laptopX + 420} ${y + 70})`}>
          {[0, 1, 2].map((k) => {
            const t = ((frame + k * 22) % 66) / 66;
            const sx = Math.sin(t * 6 + k) * 10 + windAt(frame, 1400) * 6 * t;
            return <path key={k} d={`M ${-10 + k * 10} -70 q ${sx} -30 ${-sx * 0.5} -60 t ${sx * 0.8} -50`} stroke="white" strokeWidth={6} fill="none" opacity={(1 - t) * 0.35} transform={`translate(0 ${-t * 40})`} strokeLinecap="round" />;
          })}
          <rect x={-40} y={-80} width={80} height={90} rx={12} fill="#e8e2d6" stroke={INK} strokeWidth={3} />
          <path d="M 40 -60 q 30 0 30 25 q 0 25 -30 25" stroke={INK} strokeWidth={10} fill="none" />
          <path d="M 40 -60 q 30 0 30 25 q 0 25 -30 25" stroke="#e8e2d6" strokeWidth={5} fill="none" />
          <rect x={-40} y={-80} width={20} height={90} rx={8} fill="rgba(0,0,0,0.12)" />
        </g>
        {/* desk lamp */}
        <g transform={`translate(${laptopX - 520} ${y + 30})`} stroke={INK} strokeWidth={3}>
          <ellipse cx={0} cy={0} rx={60} ry={14} fill="#2a2a34" />
          <path d="M 0 -6 L 40 -170 L -40 -260" stroke="#2a2a34" strokeWidth={10} fill="none" />
          <path d="M -90 -250 L 0 -290 L 10 -240 Z" fill="#c8a467" />
        </g>
        {photo && (
          <g transform={`translate(${laptopX - 360} ${y + 60}) rotate(-6)`}>
            <rect x={-60} y={-110} width={120} height={100} rx={4} fill="#3a2a22" stroke={INK} strokeWidth={3} />
            <rect x={-50} y={-100} width={100} height={80} fill="#2a2022" />
          </g>
        )}
      </svg>
      <LightPool x={laptopX - 560} y={y - 180} radius={300} color="#ffcf7a" strength={0.35} />
    </Layer>
  );
};

// Near-camera foliage for multi-plane dolly moves (very blurred, dark)
export const ForegroundLeaves: React.FC<{ side?: "left" | "right" | "both"; depth?: number }> = ({ side = "left", depth = 0.45 }) => {
  const frame = useCurrentFrame();
  const leaf = (x: number, y: number, a: number, s: number, k: number) => (
    <ellipse key={k} cx={x} cy={y} rx={60 * s} ry={170 * s} fill={k % 2 ? "#14261c" : "#1b3324"} transform={`rotate(${a + Math.sin(frame / 35 + k) * 3} ${x} ${y + 150 * s})`} />
  );
  const set = (ox: number, flip: number) =>
    [
      [ox + flip * 40, 900, flip * 20, 1.4],
      [ox + flip * 140, 1000, flip * 40, 1.2],
      [ox - flip * 30, 760, flip * -10, 1.1],
      [ox + flip * 200, 820, flip * 55, 1],
      [ox + flip * 90, 640, flip * 15, 0.9],
    ].map(([x, y, a, s], k) => leaf(x, y, a, s, k + (flip > 0 ? 0 : 10)));
  return (
    <Layer depth={depth} blur={12}>
      <svg width={W} height={H} style={{ position: "absolute", overflow: "visible" }}>
        {(side === "left" || side === "both") && set(40, 1)}
        {(side === "right" || side === "both") && set(1880, -1)}
      </svg>
    </Layer>
  );
};

// ------------------------------------------------------------- STAGE
// Volumetric moving-head beams through haze
export const StageBeams: React.FC<{ count?: number; colors?: string[]; y?: number; strength?: number }> = ({ count = 6, colors = ["#7fb0ff", "#c29bff", "#ffffff"], y = -40, strength = 0.35 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen", pointerEvents: "none" }}>
      <defs>
        {colors.map((c, i) => (
          <linearGradient key={i} id={`beam${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={c} stopOpacity={0.9} />
            <stop offset="1" stopColor={c} stopOpacity={0} />
          </linearGradient>
        ))}
        <filter id="beamBlur">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>
      <g filter="url(#beamBlur)">
        {new Array(count).fill(0).map((_, i) => {
          const bx = ((i + 0.5) / count) * W;
          const ang = Math.sin(frame / (38 + i * 5) + i * 1.7) * 26 + (i % 2 ? 8 : -8);
          return (
            <g key={i} transform={`translate(${bx} ${y}) rotate(${ang})`}>
              <polygon points="-14,0 14,0 150,1250 -150,1250" fill={`url(#beam${i % colors.length})`} opacity={strength * (0.7 + 0.3 * Math.sin(frame / 9 + i))} />
            </g>
          );
        })}
      </g>
      {new Array(count).fill(0).map((_, i) => (
        <circle key={i} cx={((i + 0.5) / count) * W} cy={y + 10} r={12} fill="white" opacity={0.9} />
      ))}
    </svg>
  );
};

// Haze: large soft blobs drifting
export const Haze: React.FC<{ color?: string; opacity?: number }> = ({ color = "#6f80c0", opacity = 0.18 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {new Array(7).fill(0).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: ((random(`hz${i}`) * 2400 + frame * (0.4 + random(`hv${i}`) * 0.6)) % 2600) - 400,
            top: 200 + random(`hy${i}`) * 700,
            width: 700,
            height: 300,
            borderRadius: "50%",
            background: color,
            opacity: opacity * (0.6 + 0.4 * Math.sin(frame / 50 + i)),
            filter: "blur(70px)",
          }}
        />
      ))}
    </AbsoluteFill>
  );
};

export const StageBack: React.FC<{ screen: React.ReactNode; screenBlur?: number; wallX?: number; wallY?: number; wallW?: number }> = ({
  screen,
  screenBlur = 0,
  wallX = 360,
  wallY = 110,
  wallW = 1200,
}) => {
  const frame = useCurrentFrame();
  return (
    <>
      <Layer depth={3.4} blur={screenBlur + 3}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, #1b2148 0%, #0a0c1a 60%, #05060c 100%)" }} />
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* truss */}
          <rect x={-100} y={20} width={W + 200} height={30} fill="#15182a" />
          {new Array(40).fill(0).map((_, i) => (
            <line key={i} x1={i * 52 - 100} y1={20} x2={i * 52 - 74} y2={50} stroke="#262a40" strokeWidth={3} />
          ))}
        </svg>
        <StageBeams y={40} />
      </Layer>
      <Layer depth={2.2} blur={screenBlur}>
        <div style={{ position: "absolute", left: wallX, top: wallY, width: wallW, height: wallW * 0.5625 }}>
          <div style={{ position: "absolute", inset: -wallW * 0.06, background: "#5aa8ff", opacity: 0.18 + 0.03 * Math.sin(frame / 13), filter: `blur(${wallW * 0.07}px)` }} />
          <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#05070d", boxShadow: "0 0 0 8px #0b0d14" }}>
            <div style={{ width: 1920, height: 1080, transform: `scale(${wallW / 1920})`, transformOrigin: "0 0" }}>{screen}</div>
            <AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.25) 0 1px, transparent 1px 3px), repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 1px, transparent 1px 3px)" }} />
          </div>
        </div>
        <svg width={W} height={H} style={{ position: "absolute" }}>
          {/* stage platform with edge LEDs + glossy floor reflection of the wall */}
          <rect x={-100} y={800} width={W + 200} height={300} fill="#0b0d16" />
          <rect x={-100} y={800} width={W + 200} height={6} fill="#5aa8ff" opacity={0.8} />
          {new Array(24).fill(0).map((_, i) => (
            <circle key={i} cx={i * 85} cy={803} r={4} fill="#bfe0ff" opacity={0.5 + 0.5 * Math.sin(frame / 6 + i * 0.7)} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: wallX, top: 810, width: wallW, height: 160, background: "linear-gradient(rgba(90,168,255,0.28), transparent)", filter: "blur(12px)" }} />
      </Layer>
      <Haze />
    </>
  );
};

// Close-in bokeh for the stage / office close-ups
export const StageBokeh: React.FC = () => <Bokeh colors={["#5aa8ff", "#c29bff", "#ffd59a"]} count={14} seed="stageBokeh" />;

export const LensFlareAt: React.FC<{ x: number; y: number; color?: string }> = ({ x, y, color }) => <LensStreak x={x} y={y} color={color} />;
