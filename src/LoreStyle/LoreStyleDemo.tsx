import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { AdultBust, frameBust } from "./characters/AdultBust";
import { Chibi } from "./characters/Chibi";
import { Bloom, ForegroundBlur, Grain, Particles, Vignette } from "./kit/Atmosphere";
import { Camera, Layer } from "./kit/Camera";
import {
  AgeTag,
  AngerMark,
  ChapterCard,
  ImpactStar,
  LabelArrow,
  LocationStamp,
  MapRoute,
  NoteCard,
  Polaroid,
  RedString,
  SpeechBubble,
  Watermark,
} from "./kit/Overlays";
import { ballistic, MotionLines } from "./kit/Physics";
import { CribFront, DayHill, DuskDesert, NightBedroom } from "./scenes/Sets";
import { MOODS } from "./theme";

// v2 sampler. Cutting follows the measured reference rhythm: average shot
// ≈2.7 s, and each scene is covered by 2 shots (wide/establishing, then
// closer), instead of one long 4 s shot per scene as in v1.

export const LORE_DEMO_SHOTS = [
  { name: "chapter", dur: 75 },
  { name: "babyWide", dur: 70 },
  { name: "babyClose", dur: 80 },
  { name: "kidsWide", dur: 75 },
  { name: "kidsAction", dur: 90 },
  { name: "adultMedium", dur: 90 },
  { name: "adultClose", dur: 70 },
  { name: "map", dur: 90 },
  { name: "board", dur: 100 },
] as const;
type ShotName = (typeof LORE_DEMO_SHOTS)[number]["name"];
const STARTS = LORE_DEMO_SHOTS.reduce<Record<string, number>>((acc, s, i, arr) => {
  acc[s.name] = i === 0 ? 0 : acc[arr[i - 1].name] + arr[i - 1].dur;
  return acc;
}, {});
export const LORE_DEMO_DURATION = LORE_DEMO_SHOTS.reduce((a, s) => a + s.dur, 0);

const Shot: React.FC<{ name: ShotName; children: React.ReactNode }> = ({ name, children }) => (
  <Sequence from={STARTS[name]} durationInFrames={LORE_DEMO_SHOTS.find((s) => s.name === name)!.dur} name={name}>
    {children}
  </Sequence>
);

const Teddy: React.FC = () => (
  <svg width={420} height={420} viewBox="-210 -210 420 420">
    <circle cx={-90} cy={-120} r={50} fill="#8a5a3a" />
    <circle cx={90} cy={-120} r={50} fill="#8a5a3a" />
    <circle cx={0} cy={-40} r={120} fill="#9a6a45" />
    <ellipse cx={0} cy={150} rx={150} ry={120} fill="#9a6a45" />
  </svg>
);

const TumblingKid: React.FC<{ hitAt: number }> = ({ hitAt }) => {
  const frame = useCurrentFrame();
  const hit = frame >= hitAt;
  const p = ballistic(frame, hitAt, { x0: 1240, y0: 770, vx: 11, vy: -26, spin: 13, g: 2.4, floor: 1040 });
  return (
    <>
      {hit && frame < hitAt + 22 && (
        <MotionLines x={p.x} y={p.y - 200} angle={Math.atan2(-26 + 2.4 * (frame - hitAt), 11) * (180 / Math.PI)} />
      )}
      <Chibi
        x={p.x}
        y={p.y}
        age="kid"
        height={470}
        skin="dark"
        hairStyle="short"
        hair="#1a120e"
        expression={hit ? "ko" : "shock"}
        rotate={p.rot}
        seed={3}
      />
    </>
  );
};

export const LoreStyleDemo: React.FC<{ handle: string }> = ({ handle }) => {
  const mentor = frameBust(1080, 1150);
  const mentorClose = frameBust(1080, 1120, 0.52, 0.17);
  const photo = frameBust(230, 134, 0.62, 0.12);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1. Chapter card */}
      <Shot name="chapter">
        <ChapterCard kicker="PROLOGUE" title="The Boy from Nowhere" />
      </Shot>

      {/* 2a. Wide: nursery at night, light shafts, blurred toy in front */}
      <Shot name="babyWide">
        <Camera>
          <NightBedroom />
          <Layer depth={1}>
            <Chibi x={960} y={900} age="baby" height={380} expression="angry" rim={MOODS.night.rim} shirt="#8fb3e0" />
          </Layer>
          <CribFront y={760} />
          <ForegroundBlur blur={14} style={{ left: -60, top: 720 }}>
            <Teddy />
          </ForegroundBlur>
          <Particles color={MOODS.night.particle} count={25} seed="night" rise={8} />
          <Vignette strength={MOODS.night.vignette} />
          <Watermark handle={handle} corner="tr" />
        </Camera>
      </Shot>

      {/* 2b. Close: the baby fills the frame (thumbnail framing) */}
      <Shot name="babyClose">
        <Camera move={{ static: true }}>
          <NightBedroom />
          <Layer depth={1}>
            <Chibi x={960} y={1260} age="baby" height={900} expression="angry" rim={MOODS.night.rim} shirt="#8fb3e0" />
          </Layer>
          <CribFront y={900} />
          <Vignette strength={MOODS.night.vignette} />
          <AgeTag text="AGE 0" x={960} y={220} delay={4} />
          <AngerMark x={1270} y={380} size={120} delay={18} />
          <LabelArrow title="YOU" subtitle="no name yet" x={200} y={300} targets={[{ x: 700, y: 470 }]} delay={30} size={80} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 3a. Wide: playground hill, sun bloom, location stamp, locked-off camera */}
      <Shot name="kidsWide">
        <Camera move={{ static: true }}>
          <DayHill crestY={640} />
          <Layer depth={1}>
            <Chibi x={760} y={700} age="kid" height={300} skin="brown" expression="angry" pose="fist" seed={1} />
            <Chibi x={930} y={665} age="kid" height={330} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles pose="wave" seed={2} />
            <Chibi x={1110} y={700} age="kid" height={300} skin="dark" hair="#1a120e" expression="neutral" seed={3} />
          </Layer>
          <Bloom x={1650} y={80} radius={900} />
          <Particles color="#ffffff" count={14} seed="day" />
          <Vignette strength={MOODS.day.vignette} />
          <LocationStamp parts={["Prologue", "The Hill", "Age 8"]} delay={3} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 3b. Medium: king of the hill. Hit at frame 22 -> impact star, shake,
              ballistic tumble with motion lines */}
      <Shot name="kidsAction">
        <Camera move={{ shake: 14, shakeAt: 22 }}>
          <DayHill crestY={760} />
          <Layer depth={1}>
            <Chibi x={560} y={940} age="kid" height={450} skin="brown" expression="angry" pose="fist" seed={1} />
            <Chibi x={900} y={800} age="kid" height={520} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles pose="point" seed={2} />
            <TumblingKid hitAt={22} />
          </Layer>
          <Sequence from={20} durationInFrames={14} layout="none">
            <ImpactStar x={1170} y={520} r={95} />
          </Sequence>
          <Bloom x={1650} y={80} radius={900} />
          <Vignette strength={MOODS.day.vignette} />
          <Watermark handle={handle} corner="br" />
        </Camera>
      </Shot>

      {/* 4a. Medium bust at dusk: measured framing (head top 33 %, head 36 % of height) */}
      <Shot name="adultMedium">
        <Camera>
          <DuskDesert blur={7} />
          <Layer depth={1}>
            <AdultBust {...mentor} hat="#4d6b33" rim={MOODS.dusk.rim} lightFrom="left" nameTape="HALE" seed="mentor" />
          </Layer>
          <Particles color={MOODS.dusk.particle} count={30} seed="dusk" />
          <Vignette strength={MOODS.dusk.vignette} />
          <LabelArrow title="HALE" subtitle="your first teacher" x={420} y={230} targets={[{ x: 990, y: 330 }]} delay={10} size={84} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 4b. Close-up while talking, short-tail bubble */}
      <Shot name="adultClose">
        <Camera>
          <DuskDesert blur={10} />
          <Layer depth={1}>
            <AdultBust {...mentorClose} hat="#4d6b33" rim={MOODS.dusk.rim} lightFrom="left" talking nameTape="HALE" seed="mentor" />
          </Layer>
          <Particles color={MOODS.dusk.particle} count={30} seed="dusk2" />
          <Vignette strength={MOODS.dusk.vignette} />
          <SpeechBubble text="Remember that." x={560} y={560} tailTo={{ x: 900, y: 650 }} delay={8} />
          <Watermark handle={handle} corner="tr" />
        </Camera>
      </Shot>

      {/* 5. Map */}
      <Shot name="map">
        <Camera>
          <Layer depth={1}>
            <MapRoute
              from={{ x: 470, y: 760, label: "HOME" }}
              to={{ x: 1390, y: 470, label: "THE FRONT" }}
              regions={[
                { x: 560, y: 360, label: "NORTHREACH" },
                { x: 900, y: 640, label: "THE VALE" },
                { x: 1380, y: 300, label: "EASTMARCH" },
                { x: 230, y: 130, label: "GREY SEA" },
              ]}
              legend="Deployment, 2004"
            />
          </Layer>
          <Vignette strength={0.55} />
          <LocationStamp parts={["Chapter I", "Deployment"]} delay={5} />
          <Watermark handle={handle} corner="br" />
        </Camera>
      </Shot>

      {/* 6. Evidence board: bigger, irregular photos, card, red string */}
      <Shot name="board">
        <Camera move={{ fromZoom: 1.03, toZoom: 1.0, fromX: 0, toX: 0 }}>
          <Layer depth={1}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, #d39a4e 0%, #a86a2c 55%, #5a3412 100%)" }} />
            <Polaroid x={220} y={140} rotate={-7} caption="HALE" size={1.25} delay={0}>
              <div style={{ position: "relative", width: "100%", height: "100%", background: "#5f7d74" }}>
                <AdultBust {...photo} hat="#4d6b33" seed="mentor" rim="#f2e6c8" patch={false} />
              </div>
            </Polaroid>
            <Polaroid x={800} y={330} rotate={3} caption="TOMMY" size={1.2} delay={6}>
              <div style={{ position: "relative", width: "100%", height: "100%", background: "#7d8a98" }}>
                <AdultBust {...photo} skin="light" hair="#6a4022" seed="brother" rim="#f2e6c8" beard="none" jacket="#3c4a63" shirt="#d8d2c2" patch={false} />
              </div>
            </Polaroid>
            <Polaroid x={1380} y={120} rotate={-3} caption="THE TRAITOR" size={1.25} delay={12} crossed>
              <div style={{ position: "relative", width: "100%", height: "100%", background: "#8a6a5a" }}>
                <AdultBust {...photo} skin="brown" hat="#7a2a22" seed="traitor" rim="#f2e6c8" beard="full" patch={false} expression="smirk" />
              </div>
            </Polaroid>
            <NoteCard x={1180} y={700} rotate={5} delay={18} />
            <RedString points={[[407, 128], [980, 316], [1567, 108]]} delay={30} />
          </Layer>
          <Vignette strength={0.7} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
