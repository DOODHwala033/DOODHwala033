import "@fontsource/inter/800.css";
import { AbsoluteFill, Sequence } from "remotion";
import { CAPTION_STYLES } from "../Lps/captionStyles";
import { LpsEp53 } from "./Episode";

// Caption style reel: the same 6-second barrage moment (22.4–28.4 s) played once per caption style, labelled.
export const REEL_START = 672;
export const REEL_SEG = 180;
export const REEL_DURATION = REEL_SEG * CAPTION_STYLES.length;
export const LpsEp53CaptionReel: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
    {CAPTION_STYLES.map((cs, i) => (
      <Sequence key={cs.id} from={i * REEL_SEG} durationInFrames={REEL_SEG}>
        <Sequence from={-REEL_START}>
          <LpsEp53 audioFile="lps53/mix.mp3" captionStyle={cs.id} />
        </Sequence>
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: 30, bottom: 60, background: "rgba(0,0,0,0.78)", border: "4px solid #FFF", borderRadius: 18, padding: "12px 22px", fontFamily: "Inter", fontWeight: 800, color: "#FFF" }}>
            <div style={{ fontSize: 30, color: "#FFE45C" }}>{`OPTION ${i + 1} / ${CAPTION_STYLES.length}`}</div>
            <div style={{ fontSize: 50 }}>{cs.name}</div>
          </div>
        </AbsoluteFill>
      </Sequence>
    ))}
  </AbsoluteFill>
);
