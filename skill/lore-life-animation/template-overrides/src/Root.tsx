import React from "react";
import { Composition, Folder } from "remotion";
import { EPISODES } from "./episodes";
import { RigTest } from "./LoreStyle/dev/RigTest";
import { EpisodeSheet, EpisodeVideo, episodeDuration, FPS, sheetSize } from "./LoreStyle/episode/Episode";
import { LORE_DEMO_DURATION, LoreStyleDemo } from "./LoreStyle/LoreStyleDemo";
import { LORE_V4_DURATION, LoreStyleDemoV4 } from "./LoreStyle/LoreStyleDemoV4";

// Every episode in src/episodes/index.ts becomes "<id>" (video) and
// "<id>-sheet" (contact sheet: one numbered frame per shot).
export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Episodes">
      {EPISODES.map((ep) => (
        <React.Fragment key={ep.id}>
          <Composition id={ep.id} component={EpisodeVideo} durationInFrames={episodeDuration(ep)} fps={FPS} width={1920} height={1080} defaultProps={{ episode: ep }} />
          <Composition id={`${ep.id}-sheet`} component={EpisodeSheet} durationInFrames={episodeDuration(ep)} fps={FPS} {...sheetSize(ep)} defaultProps={{ episode: ep }} />
        </React.Fragment>
      ))}
    </Folder>
    <Folder name="Style-samplers">
      <Composition id="LoreStyleDemo" component={LoreStyleDemo} durationInFrames={LORE_DEMO_DURATION} fps={30} width={1920} height={1080} defaultProps={{ handle: "@yourchannel" }} />
      <Composition id="LoreStyleDemoV4" component={LoreStyleDemoV4} durationInFrames={LORE_V4_DURATION} fps={30} width={1920} height={1080} defaultProps={{ handle: "@yourchannel" }} />
      <Composition id="LoreRigTest" component={RigTest} durationInFrames={120} fps={30} width={1920} height={1080} />
    </Folder>
  </>
);
