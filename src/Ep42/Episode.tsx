import { Audio } from "@remotion/media";
import { AbsoluteFill, Sequence, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { LoopholeCounter } from "./hud";
import { Scene1, Scene2, Scene3 } from "./scenes1";
import { Scene4, Scene5, Scene6 } from "./scenes2";
import { Scene7, Scene8 } from "./scenes3";
import { CUTS, FPS, HITS } from "./timing";

export { DURATION as EP42_DURATION, FPS as EP42_FPS } from "./timing";
export const ep42Schema = z.object({ audioFile: z.string() });

const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];
const NAMES = [
  "1 The Snap",
  "2 Denji Method",
  "3 Target the Soul",
  "4 Unlimited Void",
  "5 Kill the PM",
  "6 Hollow Purple",
  "7 Verdict",
  "8 Vote",
];
const hit = (k: string) => Math.round(HITS[k] * FPS);

// the only persistent HUD: loophole counter, from the first dead loophole
const Counter: React.FC = () => {
  const f = useCurrentFrame();
  const marks = [hit("dead"), hit("nothing"), hit("bills")];
  const dead = marks.filter((m) => f >= m).length;
  if (dead === 0 || f >= CUTS[7]) return null;
  return <LoopholeCounter dead={dead} lastAt={marks[dead - 1]} />;
};

// EP42 · Gojo vs Makima: the 6 loopholes, ranked
export const Ep42: React.FC<z.infer<typeof ep42Schema>> = ({ audioFile }) => (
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
    <Counter />
    {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
  </AbsoluteFill>
);
