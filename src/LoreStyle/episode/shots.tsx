import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Adult } from "../characters/Adult";
import type { ExprName, GestureName } from "../characters/Adult";
import { AdultBust, frameBust } from "../characters/AdultBust";
import { Chibi } from "../characters/Chibi";
import { Bloom, Bokeh, LightPool, Particles, Vignette } from "../kit/Atmosphere";
import { Layer } from "../kit/Camera";
import { Cine, LensStreak } from "../kit/Cine";
import { Audience } from "../kit/Crowd";
import { CodeEditor, Dashboard, Laptop, LedWall, Phone, PhoneNotification } from "../kit/Devices";
import { GrassTuft } from "../kit/Grass";
import { LivingPhoto, MemoryGrade } from "../kit/LivingPhoto";
import { BlowingLeaves, Mobile, Tumbleweed } from "../kit/Nature";
import { AgeTag, ChapterCard, MapRoute, NoteCard, Polaroid, RedString } from "../kit/Overlays";
import { PaperGrain, Speckle } from "../kit/Texture";
import { snoise } from "../kit/Wind";
import { CityNight, ForegroundLeaves, OfficeBack, OfficeDesk, StageBack, StageBeams } from "../scenes/Office";
import { CribFront, DayHill, DuskDesert, NightBedroom, ParkFrontGrass, ParkPath } from "../scenes/Sets";
import { FONTS, INK, Mood, MOODS } from "../theme";
import { buildCamera } from "./camera";
import type { AdultSpec, CameraPreset, CastMember, KidInShot, KidSpec, LookDir, SetName, Shot } from "./types";

// Shot library: one renderer per shot `kind`. Each returns the picture
// (inside its own <Cine> camera) plus `subject`, the screen position of the
// main character's head, used to aim labels and speech bubbles.

export type ShotCtx = {
  cast: Record<string, CastMember>;
  fps: number;
  dur: number; // nominal frames
  pre: number; // frames of transition pre-roll before the nominal start
  L: number; // content length in frames
  index: number;
  prev?: { shot: Shot; dur: number; pre: number };
};

export type Rendered = { node: React.ReactNode; subject: { x: number; y: number } };

const MOOD_NAMES: Mood[] = ["dusk", "night", "interior", "day", "fire", "scifi"];
const isMood = (s: string): s is Mood => (MOOD_NAMES as string[]).includes(s);

const kidSpec = (ctx: ShotCtx, who: string): KidSpec => {
  const c = ctx.cast[who];
  if (!c) throw new Error(`Episode: cast member "${who}" is not defined in cast`);
  if (c.type === "adult") return { type: "kid", skin: c.skin, hair: c.hair, shirt: c.jacket };
  return c;
};
const adultSpec = (ctx: ShotCtx, who: string): AdultSpec => {
  const c = ctx.cast[who];
  if (!c) throw new Error(`Episode: cast member "${who}" is not defined in cast`);
  if (c.type !== "adult") return { type: "adult", skin: c.skin, hair: c.hair, shirt: c.shirt };
  return c;
};
const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);

const toF = (ctx: ShotCtx, t: number) => Math.round(ctx.pre + t * ctx.fps);

const LOOK: Record<LookDir, { x: number; y: number; mode?: "hold" | "read" | "scan" }> = {
  camera: { x: 0, y: 0 },
  left: { x: -0.55, y: -0.05 },
  right: { x: 0.55, y: -0.05 },
  up: { x: -0.25, y: -0.6 },
  down: { x: 0.05, y: 0.45 },
  screen: { x: 0.1, y: 0.4, mode: "read" },
  audience: { x: -0.3, y: 0, mode: "scan" },
  away: { x: 0.7, y: 0.12 },
};

// ------------------------------------------------------------------ kids
const KidFigure: React.FC<{ ctx: ShotCtx; k: KidInShot; x: number; y: number; height: number; rim?: string | null; facing?: -1 | 0 | 1; speed?: number; wind?: number }> = ({
  ctx,
  k,
  x,
  y,
  height,
  rim,
  facing,
  speed,
  wind,
}) => {
  const s = kidSpec(ctx, k.who);
  return (
    <Chibi
      x={x}
      y={y}
      age={s.type === "baby" ? "baby" : "kid"}
      height={height}
      skin={s.skin}
      hair={s.hair}
      hairStyle={s.hairStyle}
      shirt={s.shirt}
      stripe={s.stripe}
      pants={s.pants}
      shoes={s.shoes}
      freckles={s.freckles}
      expression={k.expression ?? "happy"}
      motion={k.motion ?? (k.talking ? "talk" : "idle")}
      gesture={k.gesture ?? "none"}
      gestureAt={k.gestureAt !== undefined ? toF(ctx, k.gestureAt) : toF(ctx, 0.2)}
      talking={k.talking}
      look={k.look}
      rim={rim}
      facing={facing}
      speed={speed}
      wind={wind}
      seed={seedOf(k.who)}
    />
  );
};

const kidRow = (n: number, cx: number, spacing: number) => new Array(n).fill(0).map((_, i) => cx + (i - (n - 1) / 2) * spacing);

const HillKids: React.FC<{ ctx: ShotCtx; kids: KidInShot[] }> = ({ ctx, kids }) => {
  const xs = kidRow(kids.length, 935, kids.length > 3 ? 150 : 175);
  return (
    <>
      {kids.map((k, i) => {
        const mid = i === Math.floor((kids.length - 1) / 2) && kids.length % 2 === 1;
        return <KidFigure key={i} ctx={ctx} k={k} x={xs[i]} y={mid ? 665 : 700} height={mid ? 330 : 300} />;
      })}
    </>
  );
};

// the memory scene (inside a desk photo and as the full-screen flashback)
const MemoryScene: React.FC<{ ctx: ShotCtx; kids: KidInShot[] }> = ({ ctx, kids }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Cine keys={[{ f: 0, x: -40, z: 0 }, { f: 400, x: 80, z: 180, ease: "linear" }]} handheld={0.25} motionBlur={0} overscan={1.12}>
      <DayHill crestY={640} />
      <Layer depth={1}>
        <HillKids ctx={ctx} kids={kids} />
      </Layer>
      <GrassTuft x={80} y={1100} scale={1.4} blur={6} seed="mt1" />
      <GrassTuft x={1860} y={1110} scale={1.7} blur={7} seed="mt2" />
      <BlowingLeaves count={10} y0={150} y1={800} seed="memLeaves" size={0.8} />
    </Cine>
    <MemoryGrade />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ backdrops
const MoodBackdrop: React.FC<{ mood: Mood; blur?: number }> = ({ mood, blur = 0 }) => {
  const m = MOODS[mood];
  return (
    <>
      <Layer depth={3} blur={blur}>
        <AbsoluteFill style={{ background: `linear-gradient(${m.skyTop}, ${m.skyBottom})` }} />
        {mood === "night" || mood === "scifi" ? <Bokeh colors={[m.rim, m.particle]} count={8} seed={`bk${mood}`} /> : null}
        {mood === "interior" ? (
          <>
            <LightPool x={420} y={300} radius={420} color="#ffcf7a" strength={0.45} />
            <LightPool x={1550} y={380} radius={360} color="#ffb060" strength={0.35} />
          </>
        ) : null}
        {mood === "scifi" ? (
          <svg width={1920} height={1080} style={{ position: "absolute", opacity: 0.25 }}>
            {new Array(24).fill(0).map((_, i) => (
              <path key={i} d={`M ${i * 90} 0 V 1080`} stroke={m.rim} strokeWidth={1.5} />
            ))}
            {new Array(14).fill(0).map((_, i) => (
              <path key={`h${i}`} d={`M 0 ${i * 90} H 1920`} stroke={m.rim} strokeWidth={1.5} />
            ))}
          </svg>
        ) : null}
      </Layer>
      <Layer depth={1.8} blur={blur * 0.7}>
        <svg width={1920} height={1080} style={{ position: "absolute" }}>
          <path d="M -100 1080 L -100 820 Q 300 760 700 800 T 1500 780 T 2100 800 L 2100 1080 Z" fill={m.groundDark} opacity={0.85} />
        </svg>
      </Layer>
      <Particles color={m.particle} count={mood === "fire" ? 50 : 28} seed={`mp${mood}`} rise={mood === "fire" ? 60 : 16} />
    </>
  );
};

type AdultSetup = { back: React.ReactNode; front?: React.ReactNode; rim: string; spill?: { color: string; amount: number }; preset: CameraPreset; vignette: number };

const adultSet = (set: SetName | Mood, framing: "wide" | "medium" | "close", x: number, spill?: string): AdultSetup => {
  const blur = framing === "close" ? 12 : framing === "medium" ? 9 : 5;
  if (isMood(set)) {
    return { back: <MoodBackdrop mood={set} blur={blur * 0.8} />, rim: MOODS[set].rim, spill: spill ? { color: spill, amount: 0.25 } : undefined, preset: "push", vignette: MOODS[set].vignette };
  }
  switch (set) {
    case "office":
      return {
        back: <OfficeBack blurBack={blur} walkers={framing !== "close"} />,
        front: framing === "wide" ? (
          <>
            <OfficeDesk y={840} laptopX={x} />
            <ForegroundLeaves side={x > 960 ? "left" : "right"} />
          </>
        ) : undefined,
        rim: "#ffcf8a",
        spill: { color: spill ?? "#7cc4ff", amount: framing === "close" ? 0.35 : 0.25 },
        preset: framing === "wide" ? "dollyRight" : "orbitLeft",
        vignette: 0.55,
      };
    case "stage":
      return {
        back: <StageBack screen={<Dashboard wide big start={0} title="Launch" />} screenBlur={framing === "close" ? 14 : framing === "medium" ? 7 : 0} wallX={-200} wallY={20} wallW={1400} />,
        rim: "#c29bff",
        spill: { color: spill ?? "#5aa8ff", amount: 0.28 },
        preset: "lowAngle",
        vignette: 0.5,
      };
    case "desert":
      return {
        back: <DuskDesert blur={blur} />,
        front: (
          <Layer depth={1.2}>
            <Tumbleweed y={1000} startX={-200} size={80} speed={9} delay={10} />
          </Layer>
        ),
        rim: MOODS.dusk.rim,
        spill: spill ? { color: spill, amount: 0.2 } : undefined,
        preset: "push",
        vignette: MOODS.dusk.vignette,
      };
    case "hill":
      return { back: <DayHill crestY={760} />, rim: "#fff6d8", spill: spill ? { color: spill, amount: 0.2 } : undefined, preset: "push", vignette: MOODS.day.vignette };
    case "bedroom":
      return { back: <NightBedroom />, rim: MOODS.night.rim, spill: { color: spill ?? "#8fb4ff", amount: 0.15 }, preset: "push", vignette: MOODS.night.vignette };
    case "city":
      return { back: <CityNight />, rim: "#9fc8ff", spill: { color: spill ?? "#7cc4ff", amount: 0.2 }, preset: "push", vignette: 0.6 };
  }
};

// ------------------------------------------------------------------ text cards
const CountUp: React.FC<{ value: number; label?: string; prefix?: string; suffix?: string; mood: Mood }> = ({ value, label, prefix = "", suffix = "", mood }) => {
  const frame = useCurrentFrame();
  const m = MOODS[mood];
  const p = interpolate(frame, [6, 48], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const shown = Math.round(value * p).toLocaleString("en-US");
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, ${m.skyBottom}55 0%, ${m.skyTop} 70%)`, alignItems: "center", justifyContent: "center" }}>
      <Particles color={m.particle} count={30} seed="numP" rise={20} />
      <div style={{ fontFamily: FONTS.serif, fontWeight: 800, fontSize: 190, color: "#f5ead8", letterSpacing: 2, textShadow: "0 8px 0 rgba(0,0,0,0.35)" }}>
        {prefix}
        {shown}
        {suffix}
      </div>
      {label ? (
        <div style={{ marginTop: 10, fontFamily: FONTS.label, fontWeight: 900, fontSize: 44, letterSpacing: 10, color: m.rim, opacity: interpolate(frame, [30, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          {label.toUpperCase()}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const WordsIn: React.FC<{ text: string; sub?: string; mood: Mood; size?: number }> = ({ text, sub, mood, size = 92 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = MOODS[mood];
  const words = text.split(" ");
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, ${m.skyBottom}33 0%, #07060c 75%)`, alignItems: "center", justifyContent: "center", padding: 160 }}>
      <Particles color="#ffb070" count={36} seed="endEmbers" rise={30} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <Bokeh colors={[m.rim, "#ffd59a"]} count={4} seed="endBokeh" />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 22, fontFamily: FONTS.serif, fontWeight: 800, fontSize: size, color: "#f5ead8", textAlign: "center", textShadow: "0 0 30px rgba(255,200,140,0.25)" }}>
        {words.map((w, i) => {
          const p = spring({ frame: frame - 8 - i * 4, fps, config: { damping: 18, stiffness: 120 } });
          return (
            <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 8}px)`, display: "inline-block" }}>
              {w}
            </span>
          );
        })}
      </div>
      {sub ? (
        <div style={{ position: "absolute", top: 700, fontFamily: FONTS.label, fontWeight: 800, letterSpacing: 8, color: "#b98d58", fontSize: 30, opacity: interpolate(frame, [8 + words.length * 4 + 10, 8 + words.length * 4 + 26], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
          {sub.toUpperCase()}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ props
const Podium: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <g transform={`translate(${x} ${y})`}>
      <path d="M -150 0 L 150 0 L 120 240 L -120 240 Z" fill="#141826" stroke={INK} strokeWidth={3} />
      <path d="M -160 -14 L 160 -14 L 150 6 L -150 6 Z" fill="#232a40" stroke={INK} strokeWidth={3} />
      <rect x={-60} y={80} width={120} height={30} rx={8} fill="#5aa8ff" opacity={0.85} />
    </g>
  </svg>
);

const Mug: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <g transform={`translate(${x} ${y})`}>
        {[0, 1, 2].map((k) => {
          const t = ((frame + k * 22) % 66) / 66;
          const sx = Math.sin(t * 6 + k) * 14;
          return <path key={k} d={`M ${k * 14} -120 q ${sx} -40 ${-sx * 0.5} -80 t ${sx * 0.8} -60`} stroke="white" strokeWidth={8} fill="none" opacity={(1 - t) * 0.3} transform={`translate(0 ${-t * 50})`} strokeLinecap="round" />;
        })}
        <rect x={-60} y={-130} width={120} height={140} rx={16} fill="#e8e2d6" stroke={INK} strokeWidth={3} />
        <rect x={-60} y={-130} width={30} height={140} rx={10} fill="rgba(0,0,0,0.12)" />
      </g>
    </svg>
  );
};

const DeskTop: React.FC = () => (
  <>
    <svg width={1920} height={1080} style={{ position: "absolute" }}>
      <defs>
        <linearGradient id="epDeskTop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5e4030" />
          <stop offset="1" stopColor="#3e2a20" />
        </linearGradient>
      </defs>
      <rect x={-200} y={640} width={2400} height={600} fill="url(#epDeskTop)" />
      <rect x={-200} y={640} width={2400} height={6} fill="#8a6448" />
      {new Array(10).fill(0).map((_, i) => (
        <path key={i} d={`M -200 ${670 + i * 42} q 500 ${(i % 3) * 8 - 8} 1000 0 t 1000 0 t 1000 0`} stroke="#2e1e16" strokeWidth={2.5} fill="none" opacity={0.4} />
      ))}
      <ellipse cx={1120} cy={652} rx={360} ry={22} fill="#000" opacity={0.35} />
      <g transform="translate(300 880) rotate(-8)">
        <rect x={0} y={0} width={150} height={150} fill="#ffd95a" stroke={INK} strokeWidth={2} />
        <path d="M 20 40 h 100 M 20 70 h 80 M 20 100 h 90" stroke="#8a6a2a" strokeWidth={4} />
      </g>
      <g transform="translate(1500 900) rotate(18)">
        <rect x={0} y={0} width={260} height={14} rx={7} fill="#1c2236" stroke={INK} strokeWidth={2} />
      </g>
    </svg>
    <Speckle color="#1a100a" opacity={0.3} scale={0.6} seed={51} clip="M -200 640 L 2200 640 L 2200 1300 L -200 1300 Z" />
  </>
);

// ------------------------------------------------------------------ shots that need hooks
const ScreenBody: React.FC<{ ctx: ShotCtx; content: "code" | "dashboard" | "codeThenDashboard"; title?: string; device: "laptop" | "wall"; cam: ReturnType<typeof buildCamera> }> = ({ ctx, content, title, device, cam }) => {
  const frame = useCurrentFrame();
  const swapAt = ctx.pre + ctx.dur * 0.45;
  const swap = content === "codeThenDashboard" ? interpolate(frame, [swapAt, swapAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : content === "dashboard" ? 1 : 0;
  const dashStart = content === "dashboard" ? -10 : Math.round(swapAt);
  const ui = (
    <>
      <AbsoluteFill style={{ opacity: 1 - swap }}>
        <CodeEditor start={-6} cps={3.4} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: swap }}>
        <Dashboard start={dashStart} title={title} cursor={[{ f: 0, x: 820, y: 640 }, { f: 18, x: 1295, y: 52 }, { f: 22, x: 1295, y: 52, click: true }, { f: 50, x: 1180, y: 300 }]} toastAt={28} />
      </AbsoluteFill>
    </>
  );
  if (device === "wall") {
    return (
      <Cine keys={cam.keys} handheld={cam.handheld} overscan={cam.overscan}>
        <Layer depth={1.6}>
          <AbsoluteFill style={{ background: "#05060c" }} />
          <LedWall x={150} y={40} width={1620}>
            <Dashboard wide big start={-30} title={title} />
          </LedWall>
          <StageBeams y={-60} strength={0.22} />
        </Layer>
        <Layer depth={0.6} blur={7}>
          <Audience rows={[{ y: 1120, scale: 1.6, count: 6 }]} phones={0.5} />
        </Layer>
      </Cine>
    );
  }
  const rotY = interpolate(frame, [0, ctx.L], [-16, 8], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
  return (
    <Cine keys={cam.keys} handheld={cam.handheld} overscan={cam.overscan}>
      <OfficeBack blurBack={16} walkers={false} />
      <Layer depth={1}>
        <AbsoluteFill style={{ background: "linear-gradient(transparent 70%, rgba(0,0,0,0.6))" }} />
        <Laptop x={960} y={860} width={1180} rotY={rotY} rotX={14} glow={swap > 0.5 ? "#7affc8" : "#7cc4ff"}>
          {ui}
        </Laptop>
      </Layer>
    </Cine>
  );
};

const DeskBody: React.FC<{ ctx: ShotCtx; kids: KidInShot[]; push: boolean; notification?: { title: string; body: string } }> = ({ ctx, kids, push, notification }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const end = ctx.pre + ctx.dur; // the moment of the cut to the memory
  const wake = spring({ frame: frame - ctx.pre - 18, fps, config: { damping: 20, stiffness: 90 } });
  const glare = push ? interpolate(frame, [end - 30, end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const mid = Math.round(ctx.pre + ctx.dur * 0.55);
  // the photo sits at (1100, 430); z = P (1 - 560/1920) = 1133 makes its 560 px image fill the frame
  const keys = push
    ? [
        { f: 0, z: 0, x: -20, y: 10 },
        { f: mid, z: 230, x: 60, y: -30, ease: "out" as const },
        { f: end, z: 1133, x: 140, y: -110, ease: "in" as const },
      ]
    : [
        { f: 0, z: 0, x: -20, y: 10 },
        { f: ctx.L, z: 200, x: 60, y: -30 },
      ];
  return (
    <>
      <Cine keys={keys} handheld={0.15} overscan={1.1}>
        <OfficeBack blurBack={16} walkers />
        <Layer depth={1}>
          <DeskTop />
          {kids.length > 0 ? (
            <LivingPhoto x={1100} y={430} width={560} glareOpacity={glare}>
              <MemoryScene ctx={ctx} kids={kids} />
            </LivingPhoto>
          ) : null}
          {notification ? (
            <Phone x={560} y={800} height={420} rotX={58} rotate={-18} on={wake} glow="#9fd4ff">
              <PhoneNotification at={ctx.pre + 22} title={notification.title} body={notification.body} />
            </Phone>
          ) : null}
          <Mug x={90} y={760} />
        </Layer>
      </Cine>
      {notification ? <Bloom x={560} y={760} radius={260} color="#9fd4ff" strength={0.35 * wake} /> : null}
    </>
  );
};

const BoardBody: React.FC<{ ctx: ShotCtx; items: { caption: string; who?: string; crossed?: boolean }[]; note: boolean; cam: ReturnType<typeof buildCamera> }> = ({ ctx, items, note, cam }) => {
  const frame = useCurrentFrame();
  const flutter = (seed: number) => snoise(frame / 22, seed) * 1.3;
  const SLOTS = [
    { x: 220, y: 140, r: -7 },
    { x: 800, y: 330, r: 3 },
    { x: 1380, y: 120, r: -3 },
    { x: 420, y: 600, r: 5 },
  ];
  const photo = frameBust(230, 134, 0.62, 0.12);
  const BGS = ["#5f7d74", "#7d8a98", "#8a6a5a", "#6a6f8a"];
  const used = items.slice(0, 4);
  return (
    <Cine keys={cam.keys} handheld={cam.handheld} overscan={cam.overscan}>
      <Layer depth={1}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, #d39a4e 0%, #a86a2c 55%, #5a3412 100%)" }} />
        <Speckle color="#3a200a" opacity={0.55} scale={0.45} seed={31} />
        <Speckle color="#f0c27a" opacity={0.35} scale={0.38} seed={32} blend="screen" />
        {used.map((it, i) => {
          const s = SLOTS[i];
          const member = it.who ? ctx.cast[it.who] : undefined;
          return (
            <Polaroid key={i} x={s.x} y={s.y} rotate={s.r + flutter(i + 1)} caption={it.caption.toUpperCase()} size={1.22} delay={ctx.pre + i * 6} crossed={it.crossed}>
              <div style={{ position: "relative", width: "100%", height: "100%", background: BGS[i % BGS.length], overflow: "hidden" }}>
                {member && member.type !== "adult" ? (
                  <Chibi x={134} y={430} age="kid" height={420} skin={member.skin} hair={member.hair} hairStyle={member.hairStyle} shirt={member.shirt} freckles={member.freckles} expression="happy" seed={i} />
                ) : (
                  <AdultBust
                    {...photo}
                    skin={member?.skin ?? (["light", "tan", "brown", "dark"] as const)[i % 4]}
                    hair={member?.hair}
                    jacket={member && member.type === "adult" ? member.jacket : undefined}
                    shirt={member && member.type === "adult" ? member.shirt : undefined}
                    beard={member && member.type === "adult" ? (member.beard ?? "stubble") : "stubble"}
                    seed={`board${i}${it.caption}`}
                    rim="#f2e6c8"
                    patch={false}
                    expression={it.crossed ? "smirk" : "neutral"}
                  />
                )}
              </div>
            </Polaroid>
          );
        })}
        {note ? <NoteCard x={1180} y={700} rotate={5 + flutter(9) * 0.6} delay={ctx.pre + 18} /> : null}
        {used.length > 1 ? <RedString points={used.map((_, i) => [SLOTS[i].x + 185, SLOTS[i].y - 12] as [number, number])} delay={ctx.pre + 30} /> : null}
        <PaperGrain opacity={0.25} fibers={false} />
      </Layer>
    </Cine>
  );
};

// ------------------------------------------------------------------ dispatcher
const timeline = <T,>(ctx: ShotCtx, v: T | { t: number }[] | undefined, map: (x: never) => object, dflt: object[]) => {
  if (v === undefined) return dflt;
  if (Array.isArray(v)) return (v as ({ t: number } & Record<string, unknown>)[]).map((k) => ({ at: toF(ctx, k.t), ...map(k as never) }));
  return [{ at: 0, ...map(v as never) }];
};

export const renderShot = (shot: Shot, ctx: ShotCtx): Rendered => {
  const cam = (fallback: CameraPreset) => buildCamera(shot.camera, fallback, ctx.L, ctx.pre, ctx.fps);
  const CX = 960;
  switch (shot.kind) {
    case "chapter":
      return {
        node: (
          <>
            <ChapterCard kicker={shot.kicker.toUpperCase()} title={shot.title} emblemColor={shot.emblemColor} />
            <Particles color="#ffb070" count={28} seed={`ch${ctx.index}`} rise={36} />
          </>
        ),
        subject: { x: CX, y: 540 },
      };
    case "title":
      return { node: <WordsIn text={shot.text} sub={shot.sub} mood={shot.mood ?? "night"} />, subject: { x: CX, y: 540 } };
    case "endCard":
      return { node: <WordsIn text={shot.text} sub={shot.question} mood="night" />, subject: { x: CX, y: 540 } };
    case "bigNumber":
      return { node: <CountUp value={shot.value} label={shot.label} prefix={shot.prefix} suffix={shot.suffix} mood={shot.mood ?? "night"} />, subject: { x: CX, y: 540 } };

    case "baby": {
      const close = shot.framing === "close";
      const c = cam(close ? "locked" : "push");
      const k: KidInShot = { who: shot.who, expression: shot.expression ?? (close ? "angry" : "happy"), motion: shot.motion ?? (close ? "tantrum" : "idle"), gesture: shot.gesture ?? (close ? "none" : "cheer"), gestureAt: 0.4 };
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <NightBedroom />
              <Layer depth={1}>
                {!close ? <Mobile x={960} y={-30} length={380} /> : null}
                <KidFigure ctx={{ ...ctx, cast: { ...ctx.cast, [shot.who]: { ...kidSpec(ctx, shot.who), type: "baby" } } }} k={k} x={960} y={close ? 1260 : 900} height={close ? 900 : 380} rim={MOODS.night.rim} />
              </Layer>
              <CribFront y={close ? 900 : 760} />
            </Cine>
            <Vignette strength={MOODS.night.vignette} />
          </>
        ),
        subject: close ? { x: 960, y: 520 } : { x: 960, y: 640 },
      };
    }

    case "kids": {
      const medium = shot.framing === "medium";
      const c = cam(medium ? "push" : "locked");
      const desert = shot.set === "desert";
      const n = shot.kids.length;
      const xs = kidRow(n, 935, medium ? 340 : n > 3 ? 150 : 175);
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              {desert ? <DuskDesert blur={5} /> : <DayHill crestY={medium ? 760 : 640} />}
              <Layer depth={1}>
                {medium || desert ? (
                  shot.kids.map((k, i) => <KidFigure key={i} ctx={ctx} k={k} x={xs[i]} y={medium ? 940 : 960} height={medium ? 470 : 360} rim={desert ? MOODS.dusk.rim : undefined} />)
                ) : (
                  <HillKids ctx={ctx} kids={shot.kids} />
                )}
              </Layer>
              <GrassTuft x={80} y={1100} scale={1.4} blur={6} seed={`kt1${ctx.index}`} />
              <GrassTuft x={1860} y={1110} scale={1.7} blur={7} seed={`kt2${ctx.index}`} />
              <BlowingLeaves count={10} y0={150} y1={800} seed={`kl${ctx.index}`} size={0.8} />
            </Cine>
            {!desert ? <Bloom x={1650} y={80} radius={900} /> : <Particles color={MOODS.dusk.particle} count={26} seed={`kd${ctx.index}`} />}
            <Vignette strength={desert ? MOODS.dusk.vignette : MOODS.day.vignette} />
          </>
        ),
        subject: medium ? { x: xs[Math.floor((n - 1) / 2)], y: 600 } : { x: 935, y: 420 },
      };
    }

    case "kidsWalk": {
      const SPEED = 4.38; // ground speed that matches the walk cycle at height 380
      const xs = kidRow(shot.kids.length, 940, 300);
      return {
        node: (
          <>
            <AbsoluteFill style={{ overflow: "hidden" }}>
              <ParkPath speed={SPEED} groundY={880} />
              {shot.kids.map((k, i) => {
                const h = i % 2 === 0 ? 380 : 350;
                return <KidFigure key={i} ctx={ctx} k={{ ...k, motion: k.motion ?? "walk" }} x={xs[i]} y={i % 2 === 0 ? 892 : 898} height={h} facing={1} speed={SPEED / (4.62 * (h / 400))} wind={1.2} />;
              })}
              <ParkFrontGrass speed={SPEED} groundY={880} />
              <BlowingLeaves count={16} y0={200} y1={1000} seed={`wl${ctx.index}`} />
            </AbsoluteFill>
            <Vignette strength={MOODS.day.vignette} />
          </>
        ),
        subject: { x: xs[0], y: 600 },
      };
    }

    case "adult": {
      const framing = shot.framing ?? "medium";
      const pos = shot.pos ?? "center";
      const X = framing === "close" ? { left: 820, center: 960, right: 1100 }[pos] : { left: 700, center: 960, right: 1220 }[pos];
      const officeWide = framing === "wide" && shot.set === "office";
      const F = framing === "close" ? { y: 820, s: 2.0 } : framing === "medium" ? { y: 490, s: 1.15 } : officeWide ? { y: 470, s: 0.75 } : { y: 570, s: 0.8 };
      const setup = adultSet(shot.set, framing, X, shot.spill);
      const c = cam(setup.preset);
      const a = adultSpec(ctx, shot.who);
      const talk = shot.talk === true ? ([[toF(ctx, 0), ctx.pre + ctx.dur - 6]] as [number, number][]) : Array.isArray(shot.talk) ? shot.talk.map(([s, e]) => [toF(ctx, s), toF(ctx, e)] as [number, number]) : undefined;
      const defaultGesture: GestureName = officeWide ? "type" : talk ? "explain" : "rest";
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              {setup.back}
              <Layer depth={1}>
                <Adult
                  x={X}
                  y={F.y}
                  scale={F.s}
                  skin={a.skin}
                  hair={a.hair}
                  hairStyle={a.hairStyle}
                  outfit={a.outfit}
                  jacket={a.jacket}
                  shirt={a.shirt}
                  eyes={a.eyes}
                  beard={a.beard ?? "none"}
                  glasses={a.glasses}
                  reflection={setup.spill?.color}
                  rim={shot.rim ?? setup.rim}
                  lightFrom={pos === "right" ? "left" : "right"}
                  spill={setup.spill}
                  expr={timeline(ctx, shot.expr, (k: { e: ExprName }) => ({ e: k.e ?? k }), [{ at: 0, e: "neutral" }]) as { at: number; e: ExprName }[]}
                  gestures={timeline(ctx, shot.gestures, (k: { g: GestureName }) => ({ g: k.g ?? k }), [{ at: 0, g: defaultGesture }]) as { at: number; g: GestureName }[]}
                  look={
                    timeline(ctx, shot.look, (k: { dir: LookDir }) => LOOK[(k.dir ?? k) as LookDir], [officeWide ? { at: 0, ...LOOK.screen } : { at: 0, ...LOOK.camera }]) as { at: number; x: number; y: number }[]
                  }
                  lean={shot.lean !== undefined ? [{ at: 0, v: shot.lean }] : undefined}
                  talk={talk}
                  seed={shot.who}
                />
              </Layer>
              {setup.front}
            </Cine>
            {shot.set === "stage" ? <LensStreak x={420} y={70} color="#9fc8ff" width={1100} /> : null}
            <Vignette strength={setup.vignette} />
          </>
        ),
        // labels aim at the side of the head that faces the open frame, not the nose
        subject: { x: X + (X > 960 ? -1 : 1) * 105 * F.s, y: F.y - 200 * F.s },
      };
    }

    case "bust": {
      const close = shot.framing === "close";
      const f = close ? frameBust(1080, 1120, 0.52, 0.17) : frameBust(1080, 1150);
      const set = shot.set;
      const c = cam("push");
      const member = shot.who ? ctx.cast[shot.who] : undefined;
      const back = isMood(set) ? <MoodBackdrop mood={set} blur={8} /> : set === "desert" ? <DuskDesert blur={close ? 10 : 7} /> : set === "bedroom" ? <NightBedroom /> : <DayHill crestY={760} />;
      const rim = isMood(set) ? MOODS[set].rim : set === "desert" ? MOODS.dusk.rim : set === "bedroom" ? MOODS.night.rim : "#fff6d8";
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              {back}
              <Layer depth={1}>
                <AdultBust
                  {...f}
                  skin={shot.skin ?? member?.skin}
                  hair={shot.hair ?? member?.hair}
                  jacket={shot.jacket ?? (member?.type === "adult" ? member.jacket : undefined)}
                  shirt={shot.shirt ?? (member?.type === "adult" ? member.shirt : undefined)}
                  beard={shot.beard}
                  hat={shot.hat}
                  nameTape={shot.nameTape}
                  rim={rim}
                  talking={shot.talking}
                  seed={shot.who ?? "bust"}
                />
              </Layer>
            </Cine>
            <Particles color={isMood(set) ? MOODS[set].particle : MOODS.dusk.particle} count={26} seed={`bp${ctx.index}`} />
            <Vignette strength={0.55} />
          </>
        ),
        subject: { x: f.x, y: f.y - 150 * f.scale },
      };
    }

    case "city": {
      const c = cam("craneDown");
      const w = shot.windowAt ?? [1010, 470];
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <CityNight windowAt={{ x: w[0], y: w[1] }} />
            </Cine>
            <Vignette strength={0.6} />
          </>
        ),
        subject: { x: w[0], y: w[1] },
      };
    }

    case "screen": {
      const device = shot.device ?? "laptop";
      const c = cam(device === "wall" ? "push" : "orbitRight");
      return { node: <><ScreenBody ctx={ctx} content={shot.content ?? "codeThenDashboard"} title={shot.title} device={device} cam={c} /><Vignette strength={0.55} /></>, subject: { x: 960, y: 420 } };
    }

    case "phone": {
      const c = cam("push");
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <OfficeBack blurBack={18} walkers={false} />
              <Layer depth={1}>
                <Phone x={960} y={560} height={860} rotate={-5} rotY={-8} glow="#9fd4ff">
                  <PhoneNotification at={ctx.pre + 12} title={shot.title} body={shot.body} />
                </Phone>
              </Layer>
            </Cine>
            <Bloom x={960} y={560} radius={420} color="#9fd4ff" strength={0.3} />
            <Vignette strength={0.6} />
          </>
        ),
        subject: { x: 960, y: 300 },
      };
    }

    case "desk":
      return { node: <><DeskBody ctx={ctx} kids={shot.photo ?? []} push={!!shot.pushIntoPhoto && (shot.photo?.length ?? 0) > 0} notification={shot.notification} /><Vignette strength={0.55} /></>, subject: { x: 1100, y: 430 } };

    case "memory": {
      // continue the desk photo's own clock so the cut is invisible
      const prev = ctx.prev;
      const fromDesk = prev && prev.shot.kind === "desk" && prev.shot.pushIntoPhoto ? prev.shot : undefined;
      const kids = shot.kids ?? (fromDesk && fromDesk.kind === "desk" ? fromDesk.photo : undefined) ?? [];
      const offset = fromDesk && prev ? prev.pre + prev.dur - ctx.pre : 0;
      return {
        node: (
          <>
            <Sequence from={-offset} layout="none">
              <MemoryScene ctx={ctx} kids={kids} />
            </Sequence>
            {shot.ageTag ? <AgeTag text={shot.ageTag.toUpperCase()} x={960} y={170} delay={ctx.pre + 10} /> : null}
          </>
        ),
        subject: { x: 935, y: 420 },
      };
    }

    case "stage": {
      const c = cam("highAngle");
      const a = adultSpec(ctx, shot.who);
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <StageBack screen={<Dashboard wide big start={0} title={shot.screenTitle ?? "Launch"} />} />
              <Layer depth={1}>
                <Adult
                  x={960}
                  y={520}
                  scale={0.42}
                  skin={a.skin}
                  hair={a.hair}
                  hairStyle={a.hairStyle}
                  outfit={a.outfit}
                  jacket={a.jacket}
                  shirt={a.shirt}
                  beard={a.beard ?? "none"}
                  gestures={[{ at: 0, g: "rest" }, { at: toF(ctx, 0.4), g: "present" }, { at: toF(ctx, 2), g: "explain" }]}
                  expr={[{ at: 0, e: "confident" }]}
                  look={[{ at: 0, x: 0, y: 0, mode: "scan" }]}
                  talk={[[toF(ctx, 0.2), ctx.pre + ctx.dur]]}
                  rim="#9fc8ff"
                  spill={{ color: "#5aa8ff", amount: 0.25 }}
                  seed={shot.who}
                />
                <Podium x={960} y={700} />
              </Layer>
              <Layer depth={0.55} blur={2}>
                <Audience phones={0.3} clapAt={shot.clapAt !== undefined ? toF(ctx, shot.clapAt) : undefined} />
              </Layer>
            </Cine>
            <Vignette strength={0.6} />
          </>
        ),
        subject: { x: 960, y: 450 },
      };
    }

    case "audience": {
      const c = cam("handheld");
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <Layer depth={3}>
                <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, #2a3a7a 0%, #0a0c1a 55%, #05060c 100%)" }} />
                <StageBeams y={-80} strength={0.3} />
              </Layer>
              <Layer depth={1}>
                <Audience rows={[{ y: 1150, scale: 2.1, count: 5 }, { y: 940, scale: 1.4, count: 7 }, { y: 800, scale: 0.95, count: 10 }]} phones={shot.phones ?? 0.4} clapAt={toF(ctx, shot.clapAt ?? 0.2)} rim="#9fc8ff" />
              </Layer>
            </Cine>
            <Vignette strength={0.55} />
          </>
        ),
        subject: { x: 960, y: 600 },
      };
    }

    case "map": {
      const c = cam("push");
      return {
        node: (
          <>
            <Cine keys={c.keys} handheld={c.handheld} overscan={c.overscan}>
              <Layer depth={1}>
                <Sequence from={ctx.pre} layout="none">
                  <MapRoute from={shot.from} to={shot.to} regions={shot.regions} legend={shot.legend} />
                </Sequence>
                <PaperGrain opacity={0.3} />
              </Layer>
            </Cine>
            <Vignette strength={0.55} />
          </>
        ),
        subject: { x: shot.to.x, y: shot.to.y },
      };
    }

    case "board":
      return { node: <><BoardBody ctx={ctx} items={shot.items} note={shot.note ?? true} cam={cam("pullBack")} /><Vignette strength={0.7} /></>, subject: { x: 960, y: 400 } };
  }
};

