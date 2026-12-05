import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { AdultBust, frameBust } from "./characters/AdultBust";
import { Chibi } from "./characters/Chibi";
import { Bloom, ForegroundBlur, Grain, Particles, Vignette } from "./kit/Atmosphere";
import { Camera, Layer } from "./kit/Camera";
import { GRASS, GrassTuft } from "./kit/Grass";
import { BlowingLeaves, DustPuff, Mobile, Tumbleweed } from "./kit/Nature";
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
import { PaperGrain, Speckle } from "./kit/Texture";
import { snoise } from "./kit/Wind";
import { CribFront, DayHill, DuskDesert, NightBedroom, ParkFrontGrass, ParkPath } from "./scenes/Sets";
import { MOODS } from "./theme";

// v3 sampler. Same measured cutting rhythm as v2 (≈2.8 s average shot, 2
// shots per scene) plus a NEW tracking shot (kids walking along a park
// path). What changed in v3:
//  - every background moves: one shared wind field drives grass, trees,
//    shrubs, curtains, flags, dust, leaves, tumbleweeds;
//  - grass is real geometry (hundreds of tapered blades per shot);
//  - static texture on big surfaces + cast shadows / AO on every prop;
//  - Chibi rig v3: IK legs with planted feet, elbows/hands, walk / jump /
//    tantrum / talk cycles, gestures blended with springs, hair in the wind.

export const LORE_DEMO_SHOTS = [
  { name: "chapter", dur: 70 },
  { name: "babyWide", dur: 75 },
  { name: "babyClose", dur: 75 },
  { name: "kidsWalk", dur: 100 },
  { name: "kidsWide", dur: 80 },
  { name: "kidsAction", dur: 100 },
  { name: "adultMedium", dur: 90 },
  { name: "adultClose", dur: 70 },
  { name: "map", dur: 85 },
  { name: "board", dur: 95 },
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

// Hit -> ballistic tumble with flailing limbs -> dust puff where it lands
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
        shirt="#d0503c"
        expression={hit ? "ko" : "shock"}
        motion={hit ? "tantrum" : "idle"}
        rotate={p.rot}
        seed={3}
      />
      <DustPuff x={1560} y={1040} at={hitAt + 29} size={1.3} color="#e8dcb8" />
    </>
  );
};

const KidsAction: React.FC<{ handle: string }> = ({ handle }) => {
  const HIT = 22;
  const JUMP = 34;
  return (
    <Camera move={{ shake: 14, shakeAt: HIT }}>
      <DayHill crestY={760} />
      <Layer depth={1}>
        <Chibi x={560} y={940} age="kid" height={450} skin="brown" expression="angry" gesture="fist" gestureAt={4} shirt="#3f9a5a" seed={1} />
        {/* the winner: points, then jumps and cheers on the crest */}
        <Sequence durationInFrames={JUMP} layout="none">
          <Chibi x={900} y={800} age="kid" height={520} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles gesture="point" gestureAt={6} facing={1} seed={2} />
        </Sequence>
        <Sequence from={JUMP} layout="none">
          <Chibi x={900} y={800} age="kid" height={520} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles motion="jump" gesture="cheer" gestureAt={4} seed={0} />
          <DustPuff x={900} y={805} at={32} size={0.8} color="#f4efd8" count={7} />
        </Sequence>
        <TumblingKid hitAt={HIT} />
      </Layer>
      <Sequence from={HIT - 2} durationInFrames={14} layout="none">
        <ImpactStar x={1170} y={520} r={95} />
      </Sequence>
      <BlowingLeaves count={14} y0={150} y1={900} seed="actLeaves" />
      <GrassTuft x={90} y={1110} scale={1.6} blur={6} seed="ft1" />
      <GrassTuft x={1830} y={1120} scale={1.9} blur={7} seed="ft2" />
      <Bloom x={1650} y={80} radius={900} />
      <Vignette strength={MOODS.day.vignette} />
      <Watermark handle={handle} corner="br" />
    </Camera>
  );
};

const BoardShot: React.FC<{ handle: string }> = ({ handle }) => {
  const frame = useCurrentFrame();
  const photo = frameBust(230, 134, 0.62, 0.12);
  // photos pinned at the top flutter a little in the room's draft
  const flutter = (seed: number) => snoise(frame / 22, seed) * 1.3;
  return (
    <Camera move={{ fromZoom: 1.03, toZoom: 1.0, fromX: 0, toX: 0 }}>
      <Layer depth={1}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, #d39a4e 0%, #a86a2c 55%, #5a3412 100%)" }} />
        {/* cork: dark pores + lighter granules */}
        <Speckle color="#3a200a" opacity={0.55} scale={0.45} seed={31} />
        <Speckle color="#f0c27a" opacity={0.35} scale={0.38} seed={32} blend="screen" />
        <Polaroid x={220} y={140} rotate={-7 + flutter(1)} caption="HALE" size={1.25} delay={0}>
          <div style={{ position: "relative", width: "100%", height: "100%", background: "#5f7d74" }}>
            <AdultBust {...photo} hat="#4d6b33" seed="mentor" rim="#f2e6c8" patch={false} />
          </div>
        </Polaroid>
        <Polaroid x={800} y={330} rotate={3 + flutter(2)} caption="TOMMY" size={1.2} delay={6}>
          <div style={{ position: "relative", width: "100%", height: "100%", background: "#7d8a98" }}>
            <AdultBust {...photo} skin="light" hair="#6a4022" seed="brother" rim="#f2e6c8" beard="none" jacket="#3c4a63" shirt="#d8d2c2" patch={false} />
          </div>
        </Polaroid>
        <Polaroid x={1380} y={120} rotate={-3 + flutter(3)} caption="THE TRAITOR" size={1.25} delay={12} crossed>
          <div style={{ position: "relative", width: "100%", height: "100%", background: "#8a6a5a" }}>
            <AdultBust {...photo} skin="brown" hat="#7a2a22" seed="traitor" rim="#f2e6c8" beard="full" patch={false} expression="smirk" />
          </div>
        </Polaroid>
        <NoteCard x={1180} y={700} rotate={5 + flutter(4) * 0.6} delay={18} />
        <RedString points={[[407, 128], [980, 316], [1567, 108]]} delay={30} />
        <PaperGrain opacity={0.25} fibers={false} />
      </Layer>
      <Vignette strength={0.7} />
      <Watermark handle={handle} corner="bl" />
    </Camera>
  );
};

// ground speed at the character plane, matched to the walk cycle:
// stride 30 * 2 / (26 f * 0.5 stance) = 4.62 model px/f * (380/400 scale)
const WALK_SPEED = 4.38;

export const LoreStyleDemo: React.FC<{ handle: string }> = ({ handle }) => {
  const mentor = frameBust(1080, 1150);
  const mentorClose = frameBust(1080, 1120, 0.52, 0.17);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1. Chapter card with rising embers */}
      <Shot name="chapter">
        <ChapterCard kicker="PROLOGUE" title="The Boy from Nowhere" />
        <Particles color="#ffb070" count={30} seed="embers" rise={40} />
      </Shot>

      {/* 2a. Wide: nursery at night, curtains billowing, mobile swinging,
              baby reaching up for it */}
      <Shot name="babyWide">
        <Camera>
          <NightBedroom />
          <Layer depth={1}>
            <Mobile x={960} y={-30} length={380} />
            <Chibi x={960} y={900} age="baby" height={380} expression="happy" gesture="cheer" gestureAt={14} look={0.2} rim={MOODS.night.rim} shirt="#8fb3e0" />
          </Layer>
          <CribFront y={760} />
          <ForegroundBlur blur={14} style={{ left: -60, top: 720 }}>
            <Teddy />
          </ForegroundBlur>
          <Vignette strength={MOODS.night.vignette} />
          <Watermark handle={handle} corner="tr" />
        </Camera>
      </Shot>

      {/* 2b. Close: full tantrum (kicking legs, flailing arms, head shake) */}
      <Shot name="babyClose">
        <Camera move={{ static: true }}>
          <NightBedroom />
          <Layer depth={1}>
            <Chibi x={960} y={1260} age="baby" height={900} expression="angry" motion="tantrum" rim={MOODS.night.rim} shirt="#8fb3e0" />
          </Layer>
          <CribFront y={900} />
          <Vignette strength={MOODS.night.vignette} />
          <AgeTag text="AGE 0" x={960} y={220} delay={4} />
          <AngerMark x={1270} y={380} size={120} delay={18} />
          <LabelArrow title="YOU" subtitle="no name yet" x={200} y={300} targets={[{ x: 700, y: 470 }]} delay={30} size={80} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 3. NEW tracking shot: the set scrolls at exactly the walking speed so
             planted feet stick to the path; near grass overlaps the feet */}
      <Shot name="kidsWalk">
        <AbsoluteFill style={{ overflow: "hidden" }}>
          <ParkPath speed={WALK_SPEED} groundY={880} />
          <Chibi x={780} y={892} age="kid" height={380} skin="brown" expression="happy" motion="walk" facing={1} shirt="#3f9a5a" seed={1} wind={1.2} />
          <Chibi x={1110} y={898} age="kid" height={350} hairStyle="spiky" hair="#8a4b25" freckles expression="grin" motion="walk" facing={1} speed={1.083} talking look={-1} seed={2} wind={1.2} />
          <ParkFrontGrass speed={WALK_SPEED} groundY={880} />
          <BlowingLeaves count={16} y0={200} y1={1000} seed="walkLeaves" />
          <Vignette strength={MOODS.day.vignette} />
          <LocationStamp parts={["Prologue", "The Long Way Home", "Age 8"]} delay={6} />
          <Watermark handle={handle} corner="bl" />
        </AbsoluteFill>
      </Shot>

      {/* 4a. Wide: playground hill, grass waves, kids idle with weight shift,
              one waves, one has hands on hips, one talks */}
      <Shot name="kidsWide">
        <Camera move={{ static: true }}>
          <DayHill crestY={640} />
          <Layer depth={1}>
            <Chibi x={760} y={700} age="kid" height={300} skin="brown" expression="angry" gesture="hips" gestureAt={8} shirt="#3f9a5a" seed={1} />
            <Chibi x={930} y={665} age="kid" height={330} hairStyle="spiky" hair="#8a4b25" expression="grin" freckles gesture="wave" gestureAt={4} seed={2} />
            <Chibi x={1110} y={700} age="kid" height={300} skin="dark" hair="#1a120e" shirt="#d0503c" expression="neutral" motion="talk" talking look={-0.8} seed={3} />
          </Layer>
          <GrassTuft x={80} y={1100} scale={1.4} blur={6} seed="wt1" />
          <GrassTuft x={1860} y={1110} scale={1.7} blur={7} seed="wt2" palette={GRASS.day} />
          <BlowingLeaves count={10} y0={150} y1={800} seed="wideLeaves" size={0.8} />
          <Bloom x={1650} y={80} radius={900} />
          <Vignette strength={MOODS.day.vignette} />
          <LocationStamp parts={["Prologue", "The Hill", "Age 8"]} delay={3} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 4b. Medium: king of the hill */}
      <Shot name="kidsAction">
        <KidsAction handle={handle} />
      </Shot>

      {/* 5a. Medium bust at dusk: wind, dust, tumbleweed rolling past */}
      <Shot name="adultMedium">
        <Camera>
          <DuskDesert blur={7} />
          <Layer depth={1.2}>
            <Tumbleweed y={1000} startX={-200} size={80} speed={9} delay={10} />
          </Layer>
          <Layer depth={1}>
            <AdultBust {...mentor} hat="#4d6b33" rim={MOODS.dusk.rim} lightFrom="left" nameTape="HALE" seed="mentor" />
          </Layer>
          <Particles color={MOODS.dusk.particle} count={30} seed="dusk" />
          <Vignette strength={MOODS.dusk.vignette} />
          <LabelArrow title="HALE" subtitle="your first teacher" x={420} y={230} targets={[{ x: 990, y: 330 }]} delay={10} size={84} />
          <Watermark handle={handle} corner="bl" />
        </Camera>
      </Shot>

      {/* 5b. Close-up while talking */}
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

      {/* 6. Map on textured paper */}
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
            <PaperGrain opacity={0.3} />
          </Layer>
          <Vignette strength={0.55} />
          <LocationStamp parts={["Chapter I", "Deployment"]} delay={5} />
          <Watermark handle={handle} corner="br" />
        </Camera>
      </Shot>

      {/* 7. Evidence board on cork */}
      <Shot name="board">
        <BoardShot handle={handle} />
      </Shot>

      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
