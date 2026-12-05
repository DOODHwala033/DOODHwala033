import React from "react";
import { Composition, Folder } from "remotion";
import { AiTakeover, AI_TAKEOVER_DURATION } from "./AiTakeover/AiTakeover";
import { aiTakeoverDefaults, aiTakeoverSchema } from "./AiTakeover/schema";
import { HelloWorld } from "./HelloWorld";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";
import { LORE_DEMO_DURATION, LoreStyleDemo } from "./LoreStyle/LoreStyleDemo";
import { RigTest } from "./LoreStyle/dev/RigTest";
import { LORE_V4_DURATION, LoreStyleDemoV4 } from "./LoreStyle/LoreStyleDemoV4";
import { EpisodeSheet, EpisodeVideo, episodeDuration, FPS, sheetSize } from "./LoreStyle/episode/Episode";
import { EPISODES } from "./episodes";

// Each <Composition> is an entry in the sidebar!

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Elements">
        <Composition
          id="Logo"
          component={Logo}
          durationInFrames={150}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            logoColor1: "#91EAE4",
            logoColor2: "#86A8E7",
          }}
        />
        <Composition
          id="Title"
          component={Title}
          durationInFrames={115}
          fps={30}
          width={1920}
          height={1080}
          defaultProps={{
            titleText: "Welcome to Remotion",
            titleColor: "#000000",
          }}
        />
      </Folder>
      <Composition
        // You can take the "id" to render a video:
        // bunx remotion render HelloWorld
        id="HelloWorld"
        component={HelloWorld}
        durationInFrames={150}
        fps={30}
        width={1920}
        height={1080}
        // You can override these props for each render:
        // https://www.remotion.dev/docs/parametrized-rendering
        defaultProps={{
          titleText: "Welcome to Remotion",
          titleColor: "#000000",
        }}
      />
      <Composition
        id="AiTakeover"
        component={AiTakeover}
        durationInFrames={AI_TAKEOVER_DURATION}
        fps={30}
        width={1080}
        height={1920}
        schema={aiTakeoverSchema}
        defaultProps={aiTakeoverDefaults}
      />
      <Composition
        id="LoreStyleDemo"
        component={LoreStyleDemo}
        durationInFrames={LORE_DEMO_DURATION}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@yourchannel" }}
      />
      <Composition
        id="LoreStyleDemoV4"
        component={LoreStyleDemoV4}
        durationInFrames={LORE_V4_DURATION}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{ handle: "@yourchannel" }}
      />
      <Composition id="LoreRigTest" component={RigTest} durationInFrames={120} fps={30} width={1920} height={1080} />
      <Folder name="Episodes">
        {EPISODES.map((ep) => (
          <React.Fragment key={ep.id}>
            <Composition id={ep.id} component={EpisodeVideo} durationInFrames={episodeDuration(ep)} fps={FPS} width={1920} height={1080} defaultProps={{ episode: ep }} />
            <Composition id={`${ep.id}-sheet`} component={EpisodeSheet} durationInFrames={episodeDuration(ep)} fps={FPS} {...sheetSize(ep)} defaultProps={{ episode: ep }} />
          </React.Fragment>
        ))}
      </Folder>
    </>
  );
};
