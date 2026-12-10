// LPS kit: every episode and still registered here. New episodes are added by
// `python3 scripts/lps_new_episode_v2.py NN "Title"` at the two @lps markers.
import { Composition, Folder, Still } from "remotion";
import { LpsTurntable, LPS_TT_FRAMES } from "./Lps/Turntable";
import { HandSheet, HAND_W, HAND_H } from "./Lps/HandSheet";
import { LpsThumbEp54 } from "./Lps/ThumbEp54";
import { LpsThumbEp56 } from "./Lps/ThumbEp56";
import { LpsSheetEp54, SHEET54_W, SHEET54_H } from "./Lps/SheetEp54";
import { LpsSheetEp55, SHEET55_W, SHEET55_H } from "./Lps/SheetEp55";
import { LpsSheetEp56, SHEET56_W, SHEET56_H } from "./Lps/SheetEp56";
import { LpsSheetEp57, SHEET57_W, SHEET57_H } from "./Lps/SheetEp57";
import { LpsSheetEp58, SHEET58_W, SHEET58_H } from "./Lps/SheetEp58";
import { LpsSheetEp59, SHEET59_W, SHEET59_H } from "./Lps/SheetEp59";
import { LpsSheetEp60, SHEET60_W, SHEET60_H } from "./Lps/SheetEp60";
import { LpsThumbEp58 } from "./Lps/ThumbEp58";
import { LpsThumbEp59 } from "./Lps/ThumbEp59";
import { LpsThumbEp60 } from "./Lps/ThumbEp60";
import { LpsEp54, LPS54_DURATION, LPS54_FPS, lps54Schema } from "./LpsEp54/Episode";
import { LpsEp55, LPS55_DURATION, LPS55_FPS, lps55Schema } from "./LpsEp55/Episode";
import { LpsEp56, LPS56_DURATION, LPS56_FPS, lps56Schema } from "./LpsEp56/Episode";
import { LpsEp57, LPS57_DURATION, LPS57_FPS, lps57Schema } from "./LpsEp57/Episode";
import { LpsEp58, LPS58_DURATION, LPS58_FPS, lps58Schema } from "./LpsEp58/Episode";
import { LpsEp59, LPS59_DURATION, LPS59_FPS, lps59Schema } from "./LpsEp59/Episode";
import { LpsEp60, LPS60_DURATION, LPS60_FPS, lps60Schema } from "./LpsEp60/Episode";
// @lps:imports

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Folder name="Episodes">
        {/* @lps:compositions */}
        <Composition id="LpsEp59" component={LpsEp59} durationInFrames={LPS59_DURATION} fps={LPS59_FPS} width={1080} height={1920} schema={lps59Schema} defaultProps={{ audioFile: "lps59/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp59" component={LpsSheetEp59} width={SHEET59_W} height={SHEET59_H} />
        <Composition id="LpsEp60" component={LpsEp60} durationInFrames={LPS60_DURATION} fps={LPS60_FPS} width={1080} height={1920} schema={lps60Schema} defaultProps={{ audioFile: "lps60/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp60" component={LpsSheetEp60} width={SHEET60_W} height={SHEET60_H} />
        <Composition id="LpsEp58" component={LpsEp58} durationInFrames={LPS58_DURATION} fps={LPS58_FPS} width={1080} height={1920} schema={lps58Schema} defaultProps={{ audioFile: "lps58/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp58" component={LpsSheetEp58} width={SHEET58_W} height={SHEET58_H} />
        <Composition id="LpsEp57" component={LpsEp57} durationInFrames={LPS57_DURATION} fps={LPS57_FPS} width={1080} height={1920} schema={lps57Schema} defaultProps={{ audioFile: "lps57/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp56" component={LpsEp56} durationInFrames={LPS56_DURATION} fps={LPS56_FPS} width={1080} height={1920} schema={lps56Schema} defaultProps={{ audioFile: "lps56/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp55" component={LpsEp55} durationInFrames={LPS55_DURATION} fps={LPS55_FPS} width={1080} height={1920} schema={lps55Schema} defaultProps={{ audioFile: "lps55/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp54" component={LpsEp54} durationInFrames={LPS54_DURATION} fps={LPS54_FPS} width={1080} height={1920} schema={lps54Schema} defaultProps={{ audioFile: "lps54/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp57" component={LpsSheetEp57} width={SHEET57_W} height={SHEET57_H} />
        <Still id="LpsSheetEp56" component={LpsSheetEp56} width={SHEET56_W} height={SHEET56_H} />
        <Still id="LpsSheetEp55" component={LpsSheetEp55} width={SHEET55_W} height={SHEET55_H} />
        <Still id="LpsSheetEp54" component={LpsSheetEp54} width={SHEET54_W} height={SHEET54_H} />
      </Folder>
      <Folder name="Kit">
        <Still id="HandSheet" component={HandSheet} width={HAND_W} height={HAND_H} />
        <Composition id="LpsTurntable" component={LpsTurntable} durationInFrames={LPS_TT_FRAMES} fps={30} width={1080} height={1920} />
        <Still id="LpsThumbEp59" component={LpsThumbEp59} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp59Wide" component={LpsThumbEp59} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp60" component={LpsThumbEp60} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp60Wide" component={LpsThumbEp60} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp58" component={LpsThumbEp58} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp58Wide" component={LpsThumbEp58} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp56" component={LpsThumbEp56} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp56Wide" component={LpsThumbEp56} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp54" component={LpsThumbEp54} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp54Wide" component={LpsThumbEp54} width={1280} height={720} defaultProps={{ wide: true }} />
      </Folder>
    </>
  );
};
