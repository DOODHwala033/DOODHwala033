import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { z } from "zod";
import { Karaoke } from "./hud";
import { Scene1, Scene2, Scene3, Scene4 } from "./scenesA";
import { Scene5, Scene6, Scene7, Scene8 } from "./scenesB";
import { CUTS } from "./timing";

export { DURATION as EP43_DURATION, FPS as EP43_FPS } from "./timing";
export const ep43Schema = z.object({ audioFile: z.string() });

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];
const NAMES = [
  "1 Hook",
  "2 Range",
  "3 Slaughter Rule",
  "4 Option 1 Clash",
  "5 Option 2 Shibuya",
  "6 Option 3 Teleport",
  "7 Verdict",
  "8 Vote",
];

// EP43 · Can Gojo save everyone from Sukuna's domain?
export const Ep43: React.FC<z.infer<typeof ep43Schema>> = ({ audioFile }) => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    {SCENES.map((S, i) => (
      <Sequence
        key={i}
        from={CUTS[i]}
        durationInFrames={CUTS[i + 1] - CUTS[i]}
        name={NAMES[i]}
      >
        <S />
      </Sequence>
    ))}
    {/* burned-in karaoke captions (hidden on the vote split, whose labels speak) */}
    <Karaoke offset={0} hideFrom={CUTS[7]} hideTo={CUTS[8]} />
    {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
  </AbsoluteFill>
);
