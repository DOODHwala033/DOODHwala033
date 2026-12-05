import React from "react";
import { AbsoluteFill, Sequence } from "remotion";
import { AdultBust } from "./characters/AdultBust";
import { Chibi } from "./characters/Chibi";
import { GodRays, Grain, Particles, Vignette } from "./kit/Atmosphere";
import { Camera, Layer } from "./kit/Camera";
import {
  AgeTag,
  AngerMark,
  ChapterCard,
  ImpactStar,
  LabelArrow,
  LocationStamp,
  MapRoute,
  Polaroid,
  SpeechBubble,
  Watermark,
} from "./kit/Overlays";
import { CribFront, DayHill, DuskDesert, NightBedroom } from "./scenes/Sets";
import { MOODS, UI } from "./theme";

// A 21-second sampler of the decoded "life story" format, with original
// characters. Each <Sequence> is one shot. Real videos use ~3.5 s shots;
// these are a bit longer so each technique is easy to see.

export const LORE_DEMO_SHOTS = [
  { name: "chapter", from: 0, dur: 75 },
  { name: "baby", from: 75, dur: 120 },
  { name: "kid", from: 195, dur: 105 },
  { name: "adult", from: 300, dur: 120 },
  { name: "map", from: 420, dur: 90 },
  { name: "board", from: 510, dur: 120 },
] as const;
export const LORE_DEMO_DURATION = 630;

const shot = (name: (typeof LORE_DEMO_SHOTS)[number]["name"]) =>
  LORE_DEMO_SHOTS.find((s) => s.name === name)!;

const Shot: React.FC<{ name: (typeof LORE_DEMO_SHOTS)[number]["name"]; children: React.ReactNode }> = ({
  name,
  children,
}) => {
  const s = shot(name);
  return (
    <Sequence from={s.from} durationInFrames={s.dur} name={name}>
      {children}
    </Sequence>
  );
};

export const LoreStyleDemo: React.FC<{ handle: string }> = ({ handle }) => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {/* 1. Chapter card */}
      <Shot name="chapter">
        <ChapterCard kicker="PROLOGUE" title="The Boy from Nowhere" emblem={handle.charAt(1).toUpperCase()} />
      </Shot>

      {/* 2. "But right now, you're a baby." Night bedroom, moon rim light */}
      <Shot name="baby">
        <Camera move={{ fromZoom: 1.0, toZoom: 1.08, fromX: -30, toX: 10 }}>
          <NightBedroom />
          <Layer depth={1}>
            <Chibi x={960} y={930} age="baby" height={520} expression="angry" rim={MOODS.night.rim} lightFrom="left" shirt="#8fb3e0" />
          </Layer>
          <CribFront />
          <Particles color={MOODS.night.particle} count={25} seed="night" rise={8} />
          <Vignette strength={MOODS.night.vignette} />
          <AgeTag text="AGE 0" x={960} y={300} delay={10} />
          <AngerMark x={1150} y={470} delay={30} />
          <LabelArrow title="YOU" subtitle="no name yet" x={330} y={380} targets={[{ x: 820, y: 560 }]} delay={45} />
        </Camera>
      </Shot>

      {/* 3. Childhood day, comedic beat with impact star */}
      <Shot name="kid">
        <Camera move={{ fromZoom: 1.02, toZoom: 1.06, fromX: 20, toX: -20 }}>
          <DayHill />
          <Layer depth={1}>
            <Chibi x={760} y={790} age="kid" height={360} skin="brown" expression="angry" shirt="#3f73c4" />
            <Chibi x={980} y={740} age="kid" height={400} expression="happy" hair="#8a4b25" shirt="#3f73c4" wave />
          </Layer>
          <ImpactStar x={1260} y={720} r={70} delay={40} />
          <Particles color="#ffffff" count={15} seed="day" />
          <Vignette strength={MOODS.day.vignette} />
          <LocationStamp parts={["Prologue", "The Hill", "Age 8"]} delay={5} />
        </Camera>
      </Shot>

      {/* 4. "Years pass, and the cute kid? Gone." Adult bust at dusk */}
      <Shot name="adult">
        <Camera move={{ fromZoom: 1.0, toZoom: 1.06, fromX: 15, toX: -15 }}>
          <DuskDesert blur={7} />
          <GodRays x={1050} y={560} color="#ffcf8a" />
          <Layer depth={1}>
            <AdultBust x={1130} y={880} scale={1.05} hat="#4d6b33" rim={MOODS.dusk.rim} lightFrom="right" talking seed="mentor" />
          </Layer>
          <Particles color={MOODS.dusk.particle} count={35} seed="dusk" />
          <Vignette strength={MOODS.dusk.vignette} />
          <LabelArrow title="THE MENTOR" subtitle="your first teacher" x={300} y={170} targets={[{ x: 980, y: 300 }]} delay={12} />
          <SpeechBubble text="Remember that." x={760} y={600} tailTo={{ x: 1010, y: 700 }} delay={70} />
        </Camera>
      </Shot>

      {/* 5. Map with dashed route */}
      <Shot name="map">
        <Camera move={{ fromZoom: 1.0, toZoom: 1.1, fromX: -40, toX: 40 }}>
          <Layer depth={1}>
            <MapRoute from={{ x: 520, y: 760, label: "HOME" }} to={{ x: 1460, y: 560, label: "THE FRONT" }} />
          </Layer>
          <Vignette strength={0.45} />
          <LocationStamp parts={["Chapter I", "Deployment"]} delay={5} />
        </Camera>
      </Shot>

      {/* 6. Corkboard of polaroids, one crossed out */}
      <Shot name="board">
        <Camera move={{ fromZoom: 1.04, toZoom: 1.0, fromX: 0, toX: 0 }}>
          <Layer depth={1}>
            <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, #b88a55 0%, #7a5530 80%)" }} />
            {[
              { x: 330, r: -6, c: "THE MENTOR", hat: "#4d6b33", skin: "tan" as const, crossed: false },
              { x: 810, r: 3, c: "THE BROTHER", hat: undefined, skin: "light" as const, crossed: false },
              { x: 1290, r: -2, c: "THE TRAITOR", hat: "#7a2a22", skin: "brown" as const, crossed: true },
            ].map((p, i) => (
              <Polaroid key={p.c} x={p.x} y={300 + (i % 2) * 40} rotate={p.r} caption={p.c} delay={i * 8} crossed={p.crossed}>
                <div style={{ position: "relative", width: "100%", height: "100%", background: "linear-gradient(#6c3f63, #e9a05b)" }}>
                  <AdultBust x={134} y={250} scale={0.55} hat={p.hat} skin={p.skin} rim={UI.paper} seed={p.c} />
                </div>
              </Polaroid>
            ))}
          </Layer>
          <Vignette strength={0.5} />
        </Camera>
      </Shot>

      <Grain opacity={0.05} />
      <Watermark handle={handle} />
    </AbsoluteFill>
  );
};
