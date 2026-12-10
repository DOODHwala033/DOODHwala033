import { CombatLab, combatLabSchema } from "./InkMan/CombatLab";
import { Gk01Lab } from "./Gk01/Lab";
import { LpsSheet, SHEET_W as LPS_SHEET_W, SHEET_H as LPS_SHEET_H } from "./Lps/Sheet";
import { LpsTurntable, LPS_TT_FRAMES } from "./Lps/Turntable";
import { LpsSheetEp02, SHEET2_W, SHEET2_H } from "./Lps/SheetEp02";
import { LpsSheetEp03, SHEET3_W, SHEET3_H } from "./Lps/SheetEp03";
import { LpsThumbEp04 } from "./Lps/ThumbEp04";
import { LpsThumbEp53 } from "./Lps/ThumbEp53";
import { LpsThumbEp54 } from "./Lps/ThumbEp54";
import { LpsThumbEp56 } from "./Lps/ThumbEp56";
import { LpsThumbEp58 } from "./Lps/ThumbEp58";
import { LpsThumbEp59 } from "./Lps/ThumbEp59";
import { LpsThumbEp60 } from "./Lps/ThumbEp60";
import { LpsSheetEp05, SHEET5_W, SHEET5_H } from "./Lps/SheetEp05";
import { LpsSheetEp06, SHEET6_W, SHEET6_H } from "./Lps/SheetEp06";
import { LpsSheetEp07, SHEET7_W, SHEET7_H } from "./Lps/SheetEp07";
import { LpsSheetEp53, SHEET53_W, SHEET53_H } from "./Lps/SheetEp53";
import { LpsSheetEp54, SHEET54_W, SHEET54_H } from "./Lps/SheetEp54";
import { LpsSheetEp55, SHEET55_W, SHEET55_H } from "./Lps/SheetEp55";
import { HandSheet, HAND_W, HAND_H } from "./Lps/HandSheet";
import { LpsSheetEp56, SHEET56_W, SHEET56_H } from "./Lps/SheetEp56";
import { LpsSheetEp57, SHEET57_W, SHEET57_H } from "./Lps/SheetEp57";
import { LpsEp02, LPS02_DURATION, LPS02_FPS, lps02Schema } from "./LpsEp02/Episode";
import { LpsEp01, LPS01_DURATION, LPS01_FPS, lps01Schema } from "./LpsEp01/Episode";
import { LpsEp03, LPS03_DURATION, LPS03_FPS, lps03Schema } from "./LpsEp03/Episode";
import { LpsEp04, LPS04_DURATION, LPS04_FPS, lps04Schema } from "./LpsEp04/Episode";
import { LpsEp05, LPS05_DURATION, LPS05_FPS, lps05Schema } from "./LpsEp05/Episode";
import { LpsEp06, LPS06_DURATION, LPS06_FPS, lps06Schema } from "./LpsEp06/Episode";
import { LpsEp07, LPS07_DURATION, LPS07_FPS, lps07Schema } from "./LpsEp07/Episode";
import { LpsEp53, LPS53_DURATION, LPS53_FPS, lps53Schema } from "./LpsEp53/Episode";
import { LpsEp54, LPS54_DURATION, LPS54_FPS, lps54Schema } from "./LpsEp54/Episode";
import { LpsEp55, LPS55_DURATION, LPS55_FPS, lps55Schema } from "./LpsEp55/Episode";
import { LpsEp56, LPS56_DURATION, LPS56_FPS, lps56Schema } from "./LpsEp56/Episode";
import { LpsEp57, LPS57_DURATION, LPS57_FPS, lps57Schema } from "./LpsEp57/Episode";
import { LpsEp59, LPS59_DURATION, LPS59_FPS, lps59Schema } from "./LpsEp59/Episode";
import { LpsEp60, LPS60_DURATION, LPS60_FPS, lps60Schema } from "./LpsEp60/Episode";
import { LpsSheetEp59, SHEET59_W, SHEET59_H } from "./Lps/SheetEp59";
import { LpsSheetEp60, SHEET60_W, SHEET60_H } from "./Lps/SheetEp60";
import { LpsEp58, LPS58_DURATION, LPS58_FPS, lps58Schema } from "./LpsEp58/Episode";
import { LpsSheetEp58, SHEET58_W, SHEET58_H } from "./Lps/SheetEp58";
import { LpsEp53CaptionReel, REEL_DURATION } from "./LpsEp53/CaptionReel";
import { Gk01, GK01_DURATION, GK01_FPS, gk01Schema } from "./Gk01/Episode";
import { Ep43, EP43_DURATION, EP43_FPS, ep43Schema } from "./Ep43/Episode";
import { Ep44, EP44_DURATION, EP44_FPS, ep44Schema } from "./Ep44/Episode";
import { Ep45, EP45_DURATION, EP45_FPS, ep45Schema } from "./Ep45/Episode";
import { Ep46, EP46_DURATION, EP46_FPS, ep46Schema } from "./Ep46/Episode";
import { Ep47, EP47_DURATION, EP47_FPS, ep47Schema } from "./Ep47/Episode";
import { Ep42, EP42_DURATION, EP42_FPS, ep42Schema } from "./Ep42/Episode";
import { Ep42Lab, ep42LabSchema } from "./Ep42/Lab";
import {
  EP3_DURATION,
  EP3_FPS,
  ep3Schema,
  WheelBattleEp3,
} from "./WheelBattleEp3/Episode";
import { Ep3Lab, ep3LabSchema } from "./WheelBattleEp3/Lab";
import { Composition, Folder, Still } from "remotion";
import { AiTakeover, AI_TAKEOVER_DURATION } from "./AiTakeover/AiTakeover";
import { aiTakeoverDefaults, aiTakeoverSchema } from "./AiTakeover/schema";
import {
  ALCATRAZ_DURATION,
  ALCATRAZ_FPS,
  AlcatrazIntro,
} from "./AlcatrazIntro/AlcatrazIntro";
import {
  CharacterSheet,
  SHEET_H,
  SHEET_W,
} from "./AlcatrazIntro/CharacterSheet";
import { alcatrazDefaults, alcatrazSchema } from "./AlcatrazIntro/schema";
import { DeepDive, DEEP_DIVE_DURATION } from "./DeepDive/DeepDive";
import { deepDiveDefaults, deepDiveSchema } from "./DeepDive/schema";
import { HelloWorld } from "./HelloWorld";
import { EpTest, epTestSchema } from "./InkMan/ep/Test";
import { Lab, labSchema } from "./EP41/realistic/Lab";
import { WB2Lab, wb2LabSchema } from "./WheelBattle2/Lab";
import { StyleTest, styleSchema } from "./StyleTest/StyleTest";
import {
  WB3_DURATION,
  WB3_FPS,
  WheelBattle3,
  wb3Schema,
} from "./WheelBattle3/Episode";
import {
  WB2_DURATION,
  WB2_FPS,
  WheelBattle2,
  wb2Schema,
} from "./WheelBattle2/Episode";
import {
  EP41,
  EP41_DURATION,
  EP41_FPS,
  EP41_TAIL,
  ep41Schema,
} from "./EP41/Episode";
import {
  BLACK_TAIL,
  EpisodeGojoMakima,
  MAKIMA_DURATION,
  MAKIMA_FPS,
  makimaSchema,
} from "./InkMan/ep/EpisodeGojoMakima";
import {
  SAITAMA_DURATION,
  SAITAMA_FPS,
  SaitamaVsMoon,
  saitamaSchema,
} from "./InkMan/SaitamaVsMoon/SaitamaVsMoon";
import {
  GOJO_VS_SUN_DURATION,
  GOJO_VS_SUN_FPS,
  GojoVsSun,
} from "./InkMan/GojoVsSun/GojoVsSun";
import {
  InkManTurntable,
  InkManView,
  TURNTABLE_DURATION,
  TURNTABLE_FPS,
  turntableSchema,
  viewSchema,
} from "./InkMan/Turntable";
import {
  SUN_DURATION,
  SUN_FPS,
  SunEnvironment,
  SunView,
  sunViewSchema,
} from "./InkMan/SunEnvironment";
import { Motion3D, MOTION_3D_DURATION } from "./Motion3D/Motion3D";
import { motion3DDefaults, motion3DSchema } from "./Motion3D/schema";
import { Logo } from "./HelloWorld/Logo";
import { Title } from "./HelloWorld/Title";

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
        id="Motion3D"
        component={Motion3D}
        durationInFrames={MOTION_3D_DURATION}
        fps={30}
        width={1920}
        height={1080}
        schema={motion3DSchema}
        defaultProps={motion3DDefaults}
      />
      <Folder name="InkMan">
        <Composition
          id="InkManTurntable"
          component={InkManTurntable}
          durationInFrames={TURNTABLE_DURATION}
          fps={TURNTABLE_FPS}
          width={1080}
          height={1920}
          schema={turntableSchema}
          defaultProps={{ character: "base" as const }}
        />
        <Still
          id="InkManView"
          component={InkManView}
          width={1080}
          height={1920}
          schema={viewSchema}
          defaultProps={{ view: "front" as const, character: "base" as const }}
        />
        <Composition
          id="GojoVsSun"
          component={GojoVsSun}
          durationInFrames={GOJO_VS_SUN_DURATION}
          fps={GOJO_VS_SUN_FPS}
          width={1080}
          height={1920}
        />
        <Composition
          id="SaitamaVsMoon"
          component={SaitamaVsMoon}
          durationInFrames={SAITAMA_DURATION}
          fps={SAITAMA_FPS}
          width={1080}
          height={1920}
          schema={saitamaSchema}
          defaultProps={{
            voiceFile: "inkman/saitama-vs-moon/voiceover.mp3",
            captionsFile: "inkman/saitama-vs-moon/voiceover.json",
          }}
        />
        <Composition
          id="GojoVsMakima"
          component={EpisodeGojoMakima}
          durationInFrames={MAKIMA_DURATION + BLACK_TAIL}
          fps={MAKIMA_FPS}
          width={1080}
          height={1920}
          schema={makimaSchema}
          defaultProps={{
            voiceFile: "inkman/gojo-vs-makima/voice.mp3",
            captionsFile: "inkman/gojo-vs-makima/voiceover.json",
          }}
        />
        <Composition
          id="WheelBattleEp2"
          component={WheelBattle2}
          durationInFrames={WB2_DURATION}
          fps={WB2_FPS}
          width={1080}
          height={1920}
          schema={wb2Schema}
          defaultProps={{
            audioFile: "wb2/v2/voice.mp3",
            captionsFile: "wb2/v2/voiceover.json",
          }}
        />
        <Composition
          id="WheelBattlePart2"
          component={WheelBattle3}
          durationInFrames={WB3_DURATION}
          fps={WB3_FPS}
          width={1080}
          height={1920}
          schema={wb3Schema}
          defaultProps={{
            audioFile: "wb3/voice.mp3",
            captionsFile: "wb3/voiceover.json",
          }}
        />
        <Composition
          id="WheelBattleEp3"
          component={WheelBattleEp3}
          durationInFrames={EP3_DURATION}
          fps={EP3_FPS}
          width={1080}
          height={1920}
          schema={ep3Schema}
          defaultProps={{
            audioFile: "wbep3/bed.mp3",
            voiceFile: "",
            captionsFile: "wbep3/placeholder_captions.json",
          }}
        />
        <Composition
          id="CombatLab"
          component={CombatLab}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          schema={combatLabSchema}
          defaultProps={{}}
        />
        <Composition id="LpsTurntable" component={LpsTurntable} durationInFrames={LPS_TT_FRAMES} fps={30} width={1080} height={1920} />
        <Still id="LpsSheet" component={LpsSheet} width={LPS_SHEET_W} height={LPS_SHEET_H} />
        <Composition id="LpsEp03" component={LpsEp03} durationInFrames={LPS03_DURATION} fps={LPS03_FPS} width={1080} height={1920} schema={lps03Schema} defaultProps={{ audioFile: "lps03/mix.mp3" }} />
        <Composition id="LpsEp04" component={LpsEp04} durationInFrames={LPS04_DURATION} fps={LPS04_FPS} width={1080} height={1920} schema={lps04Schema} defaultProps={{ audioFile: "lps04/mix.mp3" }} />
        <Composition id="LpsEp05" component={LpsEp05} durationInFrames={LPS05_DURATION} fps={LPS05_FPS} width={1080} height={1920} schema={lps05Schema} defaultProps={{ audioFile: "lps05/mix.mp3" }} />
        <Composition id="LpsEp06" component={LpsEp06} durationInFrames={LPS06_DURATION} fps={LPS06_FPS} width={1080} height={1920} schema={lps06Schema} defaultProps={{ audioFile: "lps06/voice.mp3" }} />
        <Composition id="LpsEp07" component={LpsEp07} durationInFrames={LPS07_DURATION} fps={LPS07_FPS} width={1080} height={1920} schema={lps07Schema} defaultProps={{ audioFile: "lps07/voice.mp3" }} />
        <Composition id="LpsEp53" component={LpsEp53} durationInFrames={LPS53_DURATION} fps={LPS53_FPS} width={1080} height={1920} schema={lps53Schema} defaultProps={{ audioFile: "lps53/voice.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp58" component={LpsEp58} durationInFrames={LPS58_DURATION} fps={LPS58_FPS} width={1080} height={1920} schema={lps58Schema} defaultProps={{ audioFile: "lps58/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp58" component={LpsSheetEp58} width={SHEET58_W} height={SHEET58_H} />
        <Composition id="LpsEp59" component={LpsEp59} durationInFrames={LPS59_DURATION} fps={LPS59_FPS} width={1080} height={1920} schema={lps59Schema} defaultProps={{ audioFile: "lps59/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp59" component={LpsSheetEp59} width={SHEET59_W} height={SHEET59_H} />
        <Composition id="LpsEp60" component={LpsEp60} durationInFrames={LPS60_DURATION} fps={LPS60_FPS} width={1080} height={1920} schema={lps60Schema} defaultProps={{ audioFile: "lps60/mix.mp3", captionStyle: "pop" as const }} />
        <Still id="LpsSheetEp60" component={LpsSheetEp60} width={SHEET60_W} height={SHEET60_H} />
        <Composition id="LpsEp57" component={LpsEp57} durationInFrames={LPS57_DURATION} fps={LPS57_FPS} width={1080} height={1920} schema={lps57Schema} defaultProps={{ audioFile: "lps57/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp56" component={LpsEp56} durationInFrames={LPS56_DURATION} fps={LPS56_FPS} width={1080} height={1920} schema={lps56Schema} defaultProps={{ audioFile: "lps56/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp55" component={LpsEp55} durationInFrames={LPS55_DURATION} fps={LPS55_FPS} width={1080} height={1920} schema={lps55Schema} defaultProps={{ audioFile: "lps55/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp54" component={LpsEp54} durationInFrames={LPS54_DURATION} fps={LPS54_FPS} width={1080} height={1920} schema={lps54Schema} defaultProps={{ audioFile: "lps54/mix.mp3", captionStyle: "pop" as const }} />
        <Composition id="LpsEp53CaptionReel" component={LpsEp53CaptionReel} durationInFrames={REEL_DURATION} fps={30} width={1080} height={1920} />
        <Composition id="LpsEp01" component={LpsEp01} durationInFrames={LPS01_DURATION} fps={LPS01_FPS} width={1080} height={1920} schema={lps01Schema} defaultProps={{ audioFile: "lps01/mix.mp3" }} />
        <Composition id="LpsEp02" component={LpsEp02} durationInFrames={LPS02_DURATION} fps={LPS02_FPS} width={1080} height={1920} schema={lps02Schema} defaultProps={{ audioFile: "lps02/mix.mp3" }} />
        <Still id="LpsSheetEp02" component={LpsSheetEp02} width={SHEET2_W} height={SHEET2_H} />
        <Still id="LpsSheetEp03" component={LpsSheetEp03} width={SHEET3_W} height={SHEET3_H} />
        <Still id="LpsSheetEp05" component={LpsSheetEp05} width={SHEET5_W} height={SHEET5_H} />
        <Still id="LpsSheetEp06" component={LpsSheetEp06} width={SHEET6_W} height={SHEET6_H} />
        <Still id="LpsSheetEp07" component={LpsSheetEp07} width={SHEET7_W} height={SHEET7_H} />
        <Still id="LpsSheetEp53" component={LpsSheetEp53} width={SHEET53_W} height={SHEET53_H} />
        <Still id="LpsSheetEp54" component={LpsSheetEp54} width={SHEET54_W} height={SHEET54_H} />
        <Still id="LpsSheetEp55" component={LpsSheetEp55} width={SHEET55_W} height={SHEET55_H} />
        <Still id="HandSheet" component={HandSheet} width={HAND_W} height={HAND_H} />
        <Still id="LpsSheetEp56" component={LpsSheetEp56} width={SHEET56_W} height={SHEET56_H} />
        <Still id="LpsSheetEp57" component={LpsSheetEp57} width={SHEET57_W} height={SHEET57_H} />
        <Still id="LpsThumbEp04" component={LpsThumbEp04} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp04Wide" component={LpsThumbEp04} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp53" component={LpsThumbEp53} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp53Wide" component={LpsThumbEp53} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp54" component={LpsThumbEp54} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp54Wide" component={LpsThumbEp54} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp59" component={LpsThumbEp59} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp59Wide" component={LpsThumbEp59} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp60" component={LpsThumbEp60} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp60Wide" component={LpsThumbEp60} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp58" component={LpsThumbEp58} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp58Wide" component={LpsThumbEp58} width={1280} height={720} defaultProps={{ wide: true }} />
        <Still id="LpsThumbEp56" component={LpsThumbEp56} width={1080} height={1920} defaultProps={{ wide: false }} />
        <Still id="LpsThumbEp56Wide" component={LpsThumbEp56} width={1280} height={720} defaultProps={{ wide: true }} />
        <Composition id="Gk01Lab" component={Gk01Lab} durationInFrames={6} fps={30} width={1080} height={1920} />
        <Composition
          id="Gk01SaikiPoker"
          component={Gk01}
          durationInFrames={GK01_DURATION}
          fps={GK01_FPS}
          width={1080}
          height={1920}
          schema={gk01Schema}
          defaultProps={{ audioFile: "gk01/mix.mp3" }}
        />
        <Composition
          id="Ep47ZenitsuHearing"
          component={Ep47}
          durationInFrames={EP47_DURATION}
          fps={EP47_FPS}
          width={1080}
          height={1920}
          schema={ep47Schema}
          defaultProps={{ audioFile: "ep47/mix.mp3" }}
        />
        <Composition
          id="Ep46ZenitsuHears"
          component={Ep46}
          durationInFrames={EP46_DURATION}
          fps={EP46_FPS}
          width={1080}
          height={1920}
          schema={ep46Schema}
          defaultProps={{ audioFile: "ep46/mix.mp3" }}
        />
        <Composition
          id="Ep45LuffyVsKaido"
          component={Ep45}
          durationInFrames={EP45_DURATION}
          fps={EP45_FPS}
          width={1080}
          height={1920}
          schema={ep45Schema}
          defaultProps={{ audioFile: "ep45/mix.mp3" }}
        />
        <Composition
          id="Ep44TodoVsSukuna"
          component={Ep44}
          durationInFrames={EP44_DURATION}
          fps={EP44_FPS}
          width={1080}
          height={1920}
          schema={ep44Schema}
          defaultProps={{ audioFile: "ep44/mix.mp3" }}
        />
        <Composition
          id="Ep43GojoSaveEveryone"
          component={Ep43}
          durationInFrames={EP43_DURATION}
          fps={EP43_FPS}
          width={1080}
          height={1920}
          schema={ep43Schema}
          defaultProps={{ audioFile: "ep43/mix.mp3" }}
        />
        <Composition
          id="Ep42GojoVsMakima"
          component={Ep42}
          durationInFrames={EP42_DURATION}
          fps={EP42_FPS}
          width={1080}
          height={1920}
          schema={ep42Schema}
          defaultProps={{ audioFile: "ep42/mix.mp3" }}
        />
        <Composition
          id="Ep42Lab"
          component={Ep42Lab}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          schema={ep42LabSchema}
          defaultProps={{ view: "cast" }}
        />
        <Still
          id="Ep3Lab"
          component={Ep3Lab}
          width={1080}
          height={1920}
          schema={ep3LabSchema}
          defaultProps={{ view: "line" }}
        />
        <Still
          id="StyleTestYamcha"
          component={StyleTest}
          width={1080}
          height={1920}
          schema={styleSchema}
          defaultProps={{ view: "rage" }}
        />
        <Composition
          id="WB2Lab"
          component={WB2Lab}
          durationInFrames={90}
          fps={30}
          width={1080}
          height={1920}
          schema={wb2LabSchema}
          defaultProps={{ view: "lineup" }}
        />
        <Composition
          id="EP41SukunaShrine"
          component={EP41}
          durationInFrames={EP41_DURATION + EP41_TAIL}
          fps={EP41_FPS}
          width={1080}
          height={1920}
          schema={ep41Schema}
          defaultProps={{
            audioFile: "ep41/voice.mp3",
            captionsFile: "ep41/voiceover.json",
          }}
        />
        <Composition
          id="EP41Lab"
          component={Lab}
          durationInFrames={60}
          fps={30}
          width={1080}
          height={1920}
          schema={labSchema}
          defaultProps={{ view: "wide" }}
        />
        <Still
          id="EpTest"
          component={EpTest}
          width={1080}
          height={1920}
          schema={epTestSchema}
          defaultProps={{ view: "wide" as const }}
        />
        <Composition
          id="SunEnvironment"
          component={SunEnvironment}
          durationInFrames={SUN_DURATION}
          fps={SUN_FPS}
          width={1080}
          height={1920}
        />
        <Still
          id="SunView"
          component={SunView}
          width={1080}
          height={1920}
          schema={sunViewSchema}
          defaultProps={{ view: "horizon" as const }}
        />
      </Folder>
      <Composition
        id="AlcatrazIntro"
        component={AlcatrazIntro}
        durationInFrames={ALCATRAZ_DURATION}
        fps={ALCATRAZ_FPS}
        width={1080}
        height={1920}
        schema={alcatrazSchema}
        defaultProps={alcatrazDefaults}
      />
      <Still
        id="CharacterSheet"
        component={CharacterSheet}
        width={SHEET_W}
        height={SHEET_H}
      />
      <Composition
        id="DeepDive"
        component={DeepDive}
        durationInFrames={DEEP_DIVE_DURATION}
        fps={30}
        width={1080}
        height={1920}
        schema={deepDiveSchema}
        defaultProps={deepDiveDefaults}
      />
    </>
  );
};
