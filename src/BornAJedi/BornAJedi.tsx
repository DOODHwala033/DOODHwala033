import React from "react";
import { AbsoluteFill, Audio, Easing, Freeze, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Shot1Birth } from "./Shot1Birth";
import { Shot2Trial } from "./Shot2Trial";
import { Shot3Jedi } from "./Shot3Jedi";
import { H, PAL, SHOT1, SHOT2, SHOT3, SplitPanel, Svg, W, WhipStreaks, clamp } from "./common";

// "Born a Jedi": 10.0 s / 240 f @ 24 fps, three beats.
// Unofficial fan work. Original protagonist and designs; no logos.

// Whip-pan (bible: golden eye highlight → right-to-left whip at 3.0 s):
// shot 1 rushes out to the left with motion blur, shot 2 rushes in from the right.
const WHIP_OUT = 6;
const WHIP_IN = 6;

const Whip: React.FC<{ children: React.ReactNode; dur: number; mode: "out" | "in" }> = ({ children, dur, mode }) => {
  const f = useCurrentFrame();
  const t =
    mode === "out"
      ? interpolate(f, [dur - WHIP_OUT, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
      : interpolate(f, [0, WHIP_IN], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const x = mode === "out" ? -t * 900 : t * 900;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: t > 0.01 ? `blur(${t * 40}px)` : undefined }}>
      {children}
    </AbsoluteFill>
  );
};

// Motion-blurred robe sweep crossing the lens (6.8 s → 7.0 s cut → out)
const RobeSweep: React.FC = () => {
  const f = useCurrentFrame(); // 0..16, cut at 8
  const x = interpolate(f, [0, 8, 16], [-2600, -300, 2200], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", filter: "blur(18px)" }}>
      <Svg>
        <g transform={`translate(${x} 0)`}>
          <path d={`M 0 -100 L 2300 -100 Q 2500 ${H / 2} 2300 ${H + 100} L 0 ${H + 100} Z`} fill={PAL.slateShade} />
          <path d={`M 1700 -100 Q 1900 ${H / 2} 1700 ${H + 100}`} fill="none" stroke={PAL.taupe} strokeWidth={60} opacity={0.6} />
          <path d={`M 2200 -100 Q 2420 ${H / 2} 2200 ${H + 100}`} fill="none" stroke="#5ee1ff" strokeWidth={10} opacity={0.5} />
        </g>
      </Svg>
    </AbsoluteFill>
  );
};

// v4: diagonal split-screen (newer reference): 0.75 s before the cut the knight's
// world slides in on a slanted panel beside the teen: age 14 and age 25 share
// the frame for a beat, then the robe sweep wipes the teen away.
const SPLIT_IN = 18;
const SplitIn: React.FC = () => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.2)) });
  return (
    <SplitPanel t={t} top={1240} bottom={980} shift={470}>
      <Freeze frame={6}>
        <Shot3Jedi />
      </Freeze>
    </SplitPanel>
  );
};

export type BornAJediProps = { withAudio: boolean };

export const BornAJedi: React.FC<BornAJediProps> = ({ withAudio }) => {
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Sequence from={SHOT1.from} durationInFrames={SHOT1.dur} name="01 Birth">
        <Whip dur={SHOT1.dur} mode="out">
          <Shot1Birth />
        </Whip>
      </Sequence>
      <Sequence from={SHOT2.from} durationInFrames={SHOT2.dur} name="02 Trial">
        <Whip dur={SHOT2.dur} mode="in">
          <Shot2Trial />
        </Whip>
      </Sequence>
      <Sequence from={SHOT3.from} durationInFrames={SHOT3.dur} name="03 Jedi">
        <Shot3Jedi />
      </Sequence>
      <Sequence from={SHOT1.dur - WHIP_OUT} durationInFrames={WHIP_OUT + WHIP_IN} name="whip streaks">
        <WhipLayer />
      </Sequence>
      <Sequence from={SHOT3.from - SPLIT_IN} durationInFrames={SPLIT_IN} name="split-screen">
        <SplitIn />
      </Sequence>
      <Sequence from={SHOT3.from - 8} durationInFrames={16} name="robe sweep">
        <RobeSweep />
      </Sequence>
      {withAudio && (
        <>
          <Audio src={staticFile("born-a-jedi/music.mp3")} volume={0.32} />
          <Audio src={staticFile("born-a-jedi/vo.mp3")} volume={1} />
          <Sequence from={SHOT1.dur - 4} name="sfx whip+zap">
            <Audio src={staticFile("born-a-jedi/sfx-trial.mp3")} volume={0.55} />
          </Sequence>
          <Sequence from={SHOT3.from + 14 - 2} name="sfx ignition">
            <Audio src={staticFile("born-a-jedi/sfx-ignite.mp3")} volume={0.7} />
          </Sequence>
        </>
      )}
    </AbsoluteFill>
  );
};

const WhipLayer: React.FC = () => {
  const f = useCurrentFrame();
  return <WhipStreaks t={f / (WHIP_OUT + WHIP_IN)} />;
};

export const BORN_A_JEDI = { fps: 24, durationInFrames: 240, width: W, height: H };
