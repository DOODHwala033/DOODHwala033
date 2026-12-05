import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { Adult } from "./characters/Adult";
import { Chibi } from "./characters/Chibi";
import { Bloom, Bokeh, Grain, Particles, Vignette } from "./kit/Atmosphere";
import { Layer } from "./kit/Camera";
import { Cine, LensStreak } from "./kit/Cine";
import { Audience } from "./kit/Crowd";
import { CodeEditor, Dashboard, Laptop, LedWall, Phone, PhoneNotification } from "./kit/Devices";
import { GrassTuft } from "./kit/Grass";
import { LivingPhoto, MemoryGrade } from "./kit/LivingPhoto";
import { BlowingLeaves } from "./kit/Nature";
import { AgeTag, ChapterCard, LabelArrow, LocationStamp, Watermark } from "./kit/Overlays";
import { Speckle } from "./kit/Texture";
import { ShotSpec, Timeline, timelineLength } from "./kit/Transitions";
import { snoise } from "./kit/Wind";
import { CityNight, ForegroundLeaves, OfficeBack, OfficeDesk, StageBack, StageBeams } from "./scenes/Office";
import { DayHill } from "./scenes/Sets";
import { FONTS, INK } from "./theme";

// v4 sampler: "Chapter IV - The Night Shift". The adult chapter of the same
// life story, built to the v4 brief:
//  - real multi-plane camera (push, dolly, orbit, crane, tilt, handheld,
//    motion blur from camera speed) on every shot, no locked frames
//  - adult performer rig: saccades, blinks, breathing, weight shift, IK
//    gestures, blended expressions (focused -> confident, thinking -> idea
//    smile, confident -> warm laugh)
//  - background life in every plane: traffic, office windows switching,
//    coworkers typing, people walking, beams moving in haze, audience
//  - device mockups in 3D with glow/glare, live UI (typing, deploy, charts),
//    screen colour driving the light on the face
//  - a living photo that the camera pushes into and becomes the flashback
//  - motivated transitions (light sweep, zoom-through, whip, rack focus,
//    wipe, iris, parallax push)

const YOU = { skin: "light" as const, hair: "#3a2418", hairStyle: "swept" as const, outfit: "blazer" as const, jacket: "#2c3654", shirt: "#f1ede4", beard: "none" as const, seed: "you29" };

// ---------------------------------------------------------------- the memory
// Same scene inside the desk photo and full-screen in the flashback, so the
// push-in can cut seamlessly.
const KidsHill: React.FC = () => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Cine keys={[{ f: 0, x: -40, z: 0 }, { f: 260, x: 50, z: 120, ease: "linear" }]} handheld={0.25} motionBlur={0} overscan={1.12}>
      <DayHill crestY={640} />
      <Layer depth={1}>
        <Chibi x={760} y={700} age="kid" height={300} skin="brown" expression="happy" gesture="cheer" gestureAt={20} shirt="#3f9a5a" seed={1} />
        <Chibi x={930} y={665} age="kid" height={330} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles gesture="wave" gestureAt={6} seed={2} />
        <Chibi x={1110} y={700} age="kid" height={300} skin="dark" hair="#1a120e" shirt="#d0503c" expression="happy" motion="talk" talking look={-0.8} seed={3} />
      </Layer>
      <GrassTuft x={80} y={1100} scale={1.4} blur={6} seed="mt1" />
      <GrassTuft x={1860} y={1110} scale={1.7} blur={7} seed="mt2" />
      <BlowingLeaves count={10} y0={150} y1={800} seed="memLeaves" size={0.8} />
    </Cine>
    <MemoryGrade />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- end card
const EndCard: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = "Not bad for a kid from the hill.".split(" ");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, #1c1830 0%, #07060c 75%)", alignItems: "center", justifyContent: "center" }}>
      <Particles color="#ffb070" count={36} seed="endEmbers" rise={30} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.35 }}>
        <Bokeh colors={["#5aa8ff", "#ffd59a"]} count={4} seed="endBokeh" />
      </div>
      <div style={{ display: "flex", gap: 22, fontFamily: FONTS.serif, fontWeight: 800, fontSize: 92, color: "#f5ead8", textShadow: "0 0 30px rgba(255,200,140,0.25)" }}>
        {words.map((w, i) => {
          const p = spring({ frame: frame - 8 - i * 4, fps, config: { damping: 18, stiffness: 120 } });
          return (
            <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, filter: `blur(${(1 - p) * 8}px)`, display: "inline-block" }}>
              {w}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          fontFamily: FONTS.label,
          fontWeight: 800,
          letterSpacing: 8,
          color: "#b98d58",
          fontSize: 30,
          opacity: interpolate(frame, [44, 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        SO, TELL ME…
      </div>
      <Watermark handle={handle} corner="br" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- shots
const shots = (handle: string): ShotSpec[] => [
  {
    name: "chapter",
    dur: 60,
    render: () => (
      <>
        <ChapterCard kicker="CHAPTER IV" title="The Night Shift" emblemColor="#7cc4ff" />
        <Particles color="#9fd0ff" count={26} seed="chEmbers" rise={34} />
      </>
    ),
  },
  {
    // crane down over the night city and push toward the one lit window
    name: "city",
    dur: 80,
    in: { type: "lightSweep" },
    render: () => (
      <>
        <Cine keys={[{ f: 0, y: -260, z: -40, tilt: 3 }, { f: 92, y: 0, x: 50, z: 520, tilt: 0 }]} handheld={0.1}>
          <CityNight windowAt={{ x: 1010, y: 470 }} />
        </Cine>
        <Vignette strength={0.6} />
        <LocationStamp parts={["Chapter IV", "The City", "Age 29"]} delay={14} />
      </>
    ),
  },
  {
    // through the window: multi-plane dolly across the office, leaves pass in front
    name: "officeWide",
    dur: 95,
    in: { type: "zoom", at: { x: 960, y: 436 } },
    render: () => (
      <>
        <Cine keys={[{ f: 0, x: -170, z: -40, orbit: -3 }, { f: 103, x: 130, z: 130, orbit: 3, ease: "inOut" }]} handheld={0.25} overscan={1.14}>
          <OfficeBack />
          <Layer depth={1}>
            <Adult {...YOU} x={960} y={470} scale={0.75} glasses gestures={[{ at: 0, g: "type" }]} expr={[{ at: 0, e: "focused" }]} look={[{ at: 0, x: 0, y: 0.35, mode: "read" }]} spill={{ color: "#7cc4ff", amount: 0.35 }} />
          </Layer>
          <OfficeDesk y={840} laptopX={960} />
          <ForegroundLeaves side="left" />
        </Cine>
        <Vignette strength={0.55} />
        <LabelArrow title="YOU" subtitle="age 29 · 3:07 a.m." x={240} y={190} targets={[{ x: 860, y: 300 }]} delay={24} size={78} />
        <Watermark handle={handle} corner="tr" />
      </>
    ),
  },
  {
    // close-up: reading the screen, the screen light on the face changes
    // colour when the tests pass, a small confident smile follows
    name: "faceClose",
    dur: 75,
    render: () => <FaceClose />,
  },
  {
    // the screen itself: laptop in perspective, code -> deploy -> live
    name: "screen",
    dur: 95,
    in: { type: "whip", dir: 1 },
    render: () => <ScreenShot />,
  },
  {
    // orbit + low angle: thinking, then the idea lands (expression transition)
    name: "thinking",
    dur: 90,
    in: { type: "depth" },
    render: () => (
      <>
        <Cine keys={[{ f: 0, orbit: 6, y: 70, z: 0, tilt: -3 }, { f: 98, orbit: -5, y: 40, z: 90, tilt: -2 }]} handheld={0.2} overscan={1.16}>
          <OfficeBack blurBack={9} walkers />
          <Layer depth={1}>
            <Adult
              {...YOU}
              x={1040}
              y={430}
              scale={1.12}
              gestures={[{ at: 0, g: "think" }, { at: 58, g: "open" }]}
              expr={[{ at: 0, e: "thinking" }, { at: 52, e: "bigSmile" }]}
              look={[{ at: 0, x: -0.55, y: -0.5 }, { at: 30, x: -0.3, y: -0.6 }, { at: 50, x: 0.05, y: 0 }]}
              lean={[{ at: 0, v: -0.6 }, { at: 54, v: 0.4 }]}
              rim="#ffcf8a"
              spill={{ color: "#7cc4ff", amount: 0.15 }}
            />
          </Layer>
        </Cine>
        <Vignette strength={0.5} />
      </>
    ),
  },
  {
    // desk insert: the phone lights up, the camera pushes into the living photo
    name: "desk",
    dur: 100,
    in: { type: "wipe", dir: 1 },
    render: () => <DeskShot />,
  },
  {
    // seamless continuation of the photo: the memory, full screen
    name: "flashback",
    dur: 85,
    render: () => (
      <>
        <Sequence from={-108} layout="none">
          <KidsHill />
        </Sequence>
        <AgeTag text="AGE 8" x={960} y={170} delay={10} />
      </>
    ),
  },
  {
    // crane down from high angle over the audience to the stage
    name: "stageWide",
    dur: 95,
    in: { type: "iris", at: { x: 960, y: 420 } },
    render: () => (
      <>
        <Cine keys={[{ f: 0, y: -200, tilt: 3, z: -80, orbit: 4 }, { f: 103, y: -30, tilt: 1, z: 70, orbit: -2 }]} handheld={0.15} overscan={1.15}>
          <StageBack screen={<Dashboard wide big start={0} title="Nimbus · Launch" />} />
          <Layer depth={1}>
            <Adult {...YOU} x={960} y={520} scale={0.42} gestures={[{ at: 0, g: "rest" }, { at: 14, g: "present" }, { at: 60, g: "explain" }]} expr={[{ at: 0, e: "confident" }]} look={[{ at: 0, x: 0, y: 0, mode: "scan" }]} talk={[[8, 100]]} rim="#9fc8ff" spill={{ color: "#5aa8ff", amount: 0.25 }} />
            <Podium x={960} y={700} />
          </Layer>
          <Layer depth={0.55} blur={2}>
            <Audience phones={0.3} clapAt={70} />
          </Layer>
        </Cine>
        <Vignette strength={0.6} />
        <LocationStamp parts={["Chapter IV", "Launch Day", "Age 31"]} delay={8} />
      </>
    ),
  },
  {
    // low angle, slow orbit: confident presenter, gestures on talk beats
    name: "presenterLow",
    dur: 85,
    render: () => (
      <>
        <Cine keys={[{ f: 0, orbit: 5, y: 90, z: 0, tilt: -3 }, { f: 85, orbit: -4, y: 60, z: 90, tilt: -2 }]} handheld={0.2} overscan={1.16}>
          <StageBack screen={<Dashboard wide big start={20} title="Nimbus · Launch" />} screenBlur={7} wallX={-120} wallY={40} wallW={1300} />
          <Layer depth={1}>
            <Adult
              {...YOU}
              x={1060}
              y={500}
              scale={1.2}
              gestures={[{ at: 0, g: "explain" }, { at: 46, g: "present" }]}
              expr={[{ at: 0, e: "confident" }, { at: 60, e: "smile" }]}
              look={[{ at: 0, x: -0.2, y: -0.15, mode: "scan" }]}
              talk={[[0, 70]]}
              rim="#c29bff"
              rimStrength={1}
              lightFrom="right"
              spill={{ color: "#5aa8ff", amount: 0.3 }}
            />
          </Layer>
        </Cine>
        <LensStreak x={420} y={70} color="#9fc8ff" width={1100} />
        <Vignette strength={0.5} />
      </>
    ),
  },
  {
    name: "screenInsert",
    dur: 75,
    in: { type: "push", dir: 1 },
    render: () => (
      <>
        <Cine keys={[{ f: 0, x: -50, z: 0 }, { f: 83, x: 50, z: 170 }]} handheld={0.2}>
          <Layer depth={1.6}>
            <AbsoluteFill style={{ background: "#05060c" }} />
            <LedWall x={150} y={40} width={1620}>
              <Dashboard wide big start={-30} title="Nimbus · Launch" />
            </LedWall>
            <StageBeams y={-60} strength={0.22} />
          </Layer>
          <Layer depth={0.6} blur={7}>
            <Audience rows={[{ y: 1120, scale: 1.6, count: 6 }]} phones={0.5} />
          </Layer>
        </Cine>
        <Vignette strength={0.5} />
      </>
    ),
  },
  {
    // handheld documentary feel: audience reacts
    name: "audience",
    dur: 60,
    in: { type: "whip", dir: -1 },
    render: () => (
      <>
        <Cine keys={[{ f: 0, x: 40, orbit: -3, z: 0 }, { f: 68, x: -40, orbit: 3, z: 60 }]} handheld={0.7} overscan={1.15}>
          <Layer depth={3}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 0%, #2a3a7a 0%, #0a0c1a 55%, #05060c 100%)" }} />
            <StageBeams y={-80} strength={0.3} />
          </Layer>
          <Layer depth={1}>
            <Audience rows={[{ y: 1150, scale: 2.1, count: 5 }, { y: 940, scale: 1.4, count: 7 }, { y: 800, scale: 0.95, count: 10 }]} phones={0.4} clapAt={6} rim="#9fc8ff" />
          </Layer>
        </Cine>
        <Vignette strength={0.55} />
      </>
    ),
  },
  {
    // close-up: confident -> warm laugh, eyes find the audience, small nods
    name: "presenterClose",
    dur: 75,
    render: () => (
      <>
        <Cine keys={[{ f: 0, z: 0, x: 20 }, { f: 75, z: 100, x: -10 }]} handheld={0.3} overscan={1.12}>
          <StageBack screen={<Dashboard wide big start={60} />} screenBlur={14} wallX={-300} wallY={-40} wallW={1500} />
          <Layer depth={1}>
            <Adult
              {...YOU}
              x={990}
              y={820}
              scale={2.05}
              expr={[{ at: 0, e: "confident" }, { at: 26, e: "bigSmile" }]}
              look={[{ at: 0, x: -0.4, y: 0, mode: "scan" }, { at: 30, x: 0, y: 0 }]}
              talk={[[0, 22]]}
              rim="#c29bff"
              rimStrength={1}
              lightFrom="right"
              spill={{ color: "#5aa8ff", amount: 0.25 }}
            />
          </Layer>
        </Cine>
        <Vignette strength={0.5} />
      </>
    ),
  },
  {
    name: "end",
    dur: 80,
    in: { type: "lightSweep" },
    render: () => <EndCard handle={handle} />,
  },
];

// ---------------------------------------------------------------- shot bodies
const FaceClose: React.FC = () => {
  const frame = useCurrentFrame();
  // screen content drives the light: blue while coding, green flash when tests pass
  const pass = interpolate(frame, [46, 52, 70], [0, 1, 0.35], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const amt = 0.32 + 0.1 * Math.abs(snoise(frame / 5, 2)) + pass * 0.25;
  const col = pass > 0.4 ? "#7affc8" : "#7cc4ff";
  return (
    <>
      <Cine keys={[{ f: 0, z: 0, x: -10 }, { f: 75, z: 120, x: 15 }]} handheld={0.5} overscan={1.12}>
        <OfficeBack blurBack={12} />
        <Layer depth={1}>
          <Adult
            {...YOU}
            x={900}
            y={830}
            scale={2}
            glasses
            reflection={col}
            gestures={[{ at: 0, g: "rest" }]}
            expr={[{ at: 0, e: "focused" }, { at: 50, e: "confident" }]}
            look={[{ at: 0, x: 0.1, y: 0.4, mode: "read" }, { at: 48, x: 0.15, y: 0.15 }]}
            spill={{ color: col, amount: amt }}
          />
        </Layer>
      </Cine>
      <AbsoluteFill style={{ background: `linear-gradient(0deg, ${col}33, transparent 50%)`, mixBlendMode: "screen", opacity: 0.5 + pass * 0.5 }} />
      <Vignette strength={0.6} />
    </>
  );
};

const ScreenShot: React.FC = () => {
  const frame = useCurrentFrame();
  const swap = interpolate(frame, [44, 54], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rotY = interpolate(frame, [0, 103], [-16, 8], { easing: Easing.inOut(Easing.cubic), extrapolateRight: "clamp" });
  return (
    <>
      <Cine keys={[{ f: 0, z: -20, orbit: -3 }, { f: 103, z: 150, orbit: 3 }]} handheld={0.2} overscan={1.12}>
        <OfficeBack blurBack={16} walkers={false} />
        <Layer depth={1}>
          <AbsoluteFill style={{ background: "linear-gradient(transparent 70%, rgba(0,0,0,0.6))" }} />
          <Laptop x={960} y={860} width={1180} rotY={rotY} rotX={14} glow={swap > 0.5 ? "#7affc8" : "#7cc4ff"}>
            <AbsoluteFill style={{ opacity: 1 - swap }}>
              <CodeEditor start={-6} cps={3.4} />
            </AbsoluteFill>
            <AbsoluteFill style={{ opacity: swap }}>
              <Dashboard start={46} cursor={[{ f: 0, x: 820, y: 640 }, { f: 18, x: 1295, y: 52 }, { f: 22, x: 1295, y: 52, click: true }, { f: 50, x: 1180, y: 300 }]} toastAt={28} />
            </AbsoluteFill>
          </Laptop>
        </Layer>
      </Cine>
      <Vignette strength={0.55} />
    </>
  );
};

const DeskShot: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const wake = spring({ frame: frame - 26, fps, config: { damping: 20, stiffness: 90 } });
  const glare = interpolate(frame, [70, 100], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // the photo sits at (1100, 430); push until its 560 px image fills 1920 px
  return (
    <>
      <Cine
        keys={[
          { f: 0, z: 0, x: -20, y: 10 },
          { f: 58, z: 230, x: 60, y: -30, ease: "out" },
          { f: 108, z: 1133, x: 140, y: -110, ease: "in" },
        ]}
        handheld={0.15}
        overscan={1.1}
      >
        <OfficeBack blurBack={16} walkers />
        <Layer depth={1}>
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <defs>
              <linearGradient id="deskTop2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#5e4030" />
                <stop offset="1" stopColor="#3e2a20" />
              </linearGradient>
            </defs>
            <rect x={-200} y={640} width={2400} height={600} fill="url(#deskTop2)" />
            <rect x={-200} y={640} width={2400} height={6} fill="#8a6448" />
            {new Array(10).fill(0).map((_, i) => (
              <path key={i} d={`M -200 ${670 + i * 42} q 500 ${(i % 3) * 8 - 8} 1000 0 t 1000 0 t 1000 0`} stroke="#2e1e16" strokeWidth={2.5} fill="none" opacity={0.4} />
            ))}
            {/* photo frame stand shadow */}
            <ellipse cx={1120} cy={652} rx={360} ry={22} fill="#000" opacity={0.35} />
            {/* sticky notes + pen */}
            <g transform="translate(300 880) rotate(-8)">
              <rect x={0} y={0} width={150} height={150} fill="#ffd95a" stroke={INK} strokeWidth={2} />
              <path d="M 20 40 h 100 M 20 70 h 80 M 20 100 h 90" stroke="#8a6a2a" strokeWidth={4} />
            </g>
            <g transform="translate(1500 900) rotate(18)">
              <rect x={0} y={0} width={260} height={14} rx={7} fill="#1c2236" stroke={INK} strokeWidth={2} />
            </g>
          </svg>
          <Speckle color="#1a100a" opacity={0.3} scale={0.6} seed={51} clip="M -200 640 L 2200 640 L 2200 1300 L -200 1300 Z" />
          <LivingPhoto x={1100} y={430} width={560} glareOpacity={glare}>
            <KidsHill />
          </LivingPhoto>
          <Phone x={560} y={800} height={420} rotX={58} rotate={-18} on={wake} glow="#9fd4ff">
            <PhoneNotification at={30} />
          </Phone>
          {/* steam from the mug at the left edge */}
          <svg width={1920} height={1080} style={{ position: "absolute" }}>
            <g transform="translate(90 760)">
              {[0, 1, 2].map((k) => {
                const t = ((frame + k * 22) % 66) / 66;
                const sx = Math.sin(t * 6 + k) * 14;
                return <path key={k} d={`M ${k * 14} -120 q ${sx} -40 ${-sx * 0.5} -80 t ${sx * 0.8} -60`} stroke="white" strokeWidth={8} fill="none" opacity={(1 - t) * 0.3} transform={`translate(0 ${-t * 50})`} strokeLinecap="round" />;
              })}
              <rect x={-60} y={-130} width={120} height={140} rx={16} fill="#e8e2d6" stroke={INK} strokeWidth={3} />
              <rect x={-60} y={-130} width={30} height={140} rx={10} fill="rgba(0,0,0,0.12)" />
            </g>
          </svg>
        </Layer>
      </Cine>
      <Bloom x={560} y={760} radius={260} color="#9fd4ff" strength={0.35 * wake} />
      <Vignette strength={0.55} />
    </>
  );
};

const Podium: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <svg width={1920} height={1080} style={{ position: "absolute", left: 0, top: 0 }}>
    <g transform={`translate(${x} ${y})`}>
      <path d="M -150 0 L 150 0 L 120 240 L -120 240 Z" fill="#141826" stroke={INK} strokeWidth={3} />
      <path d="M -160 -14 L 160 -14 L 150 6 L -150 6 Z" fill="#232a40" stroke={INK} strokeWidth={3} />
      <rect x={-60} y={80} width={120} height={30} rx={8} fill="#5aa8ff" opacity={0.85} />
      <path d="M -150 0 L -120 240 L -80 240 L -105 0 Z" fill="rgba(255,255,255,0.05)" />
    </g>
  </svg>
);

export const LORE_V4_SHOTS = shots("");
export const LORE_V4_DURATION = timelineLength(LORE_V4_SHOTS);

export const LoreStyleDemoV4: React.FC<{ handle: string }> = ({ handle }) => (
  <AbsoluteFill style={{ background: "black" }}>
    <Timeline shots={shots(handle)} />
    <Grain opacity={0.045} />
  </AbsoluteFill>
);
