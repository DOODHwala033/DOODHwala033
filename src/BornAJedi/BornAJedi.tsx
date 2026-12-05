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

// v5 QC fix: each shot used to slide alone, leaving a black strip at the trailing edge (f70–73).
// Now the whip is one continuous push: the outgoing shot drags the incoming one in behind it
// (frozen on its first frame), and the incoming shot drags the outgoing one's last frame out.
const Whip: React.FC<{ children: React.ReactNode; dur: number; mode: "out" | "in"; neighbour: React.ReactNode }> = ({ children, dur, mode, neighbour }) => {
  const f = useCurrentFrame();
  const t =
    mode === "out"
      ? interpolate(f, [dur - WHIP_OUT, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) })
      : interpolate(f, [0, WHIP_IN], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  // half a frame-width per side, so where "out" ends (−W/2 | +W/2) is exactly where "in" starts
  const x = mode === "out" ? (-t * W) / 2 : (t * W) / 2;
  const blur = t > 0.01 ? `blur(${t * 40}px)` : undefined;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur, overflow: "hidden" }}>{children}</AbsoluteFill>
      {t > 0.01 && (
        <AbsoluteFill style={{ transform: `translateX(${mode === "out" ? x + W : x - W}px)`, filter: blur, overflow: "hidden" }}>{neighbour}</AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

// Robe sweep crossing the lens (cut hidden under it at f8).
// v5 QC fix: the old 2300 px slab eased through the frame and left 6 frames of flat empty blue,
// with a stray glowing arc line. Now it is a cloth band (folds, hem, cyan rim from the blade side)
// moving at constant whip speed: fully covers the frame for ~1 frame, reveals the new shot behind it.
const RobeSweep: React.FC = () => {
  const f = useCurrentFrame(); // 0..12, cut at 8
  const BAND = 2150;
  // accelerate in, decelerate out: full cover only on the cut frame (a human editor hides the cut, not 6 frames)
  const x =
    f <= 8
      ? interpolate(f, [0, 8], [-BAND - 120, -100], { ...clamp, easing: Easing.in(Easing.quad) })
      : interpolate(f, [8, 12], [-100, 2000], { ...clamp, easing: Easing.out(Easing.quad) });
  const folds = [260, 540, 880, 1180, 1460, 1760];
  return (
    <AbsoluteFill style={{ pointerEvents: "none", filter: "blur(9px)" }}>
      <Svg>
        <g transform={`translate(${x} 0)`}>
          <path d={`M 0 -100 Q -120 ${H / 2} 0 ${H + 100} L ${BAND} ${H + 100} Q ${BAND + 140} ${H / 2} ${BAND} -100 Z`} fill={PAL.slateShade} />
          {folds.map((fx, i) => (
            <path key={fx} d={`M ${fx} -100 Q ${fx + (i % 2 ? 90 : -70)} ${H / 2} ${fx + 30} ${H + 100}`} fill="none" stroke={i % 2 ? PAL.slate : "#141a2c"} strokeWidth={i % 2 ? 70 : 46} opacity={0.55} />
          ))}
          <path d={`M ${BAND - 60} -100 Q ${BAND + 80} ${H / 2} ${BAND - 60} ${H + 100}`} fill="none" stroke={PAL.taupe} strokeWidth={50} opacity={0.5} />
          <path d={`M ${BAND} -100 Q ${BAND + 140} ${H / 2} ${BAND} ${H + 100}`} fill="none" stroke="#5ee1ff" strokeWidth={8} opacity={0.45} />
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
      {/* v5 grade: measured against both references the clip was ~45 % less saturated (0.31 vs 0.47–0.60
          mean HSV S). One global grade node, like a colourist's final pass, instead of re-tinting every asset. */}
      <AbsoluteFill style={{ filter: "saturate(1.28) contrast(1.03)" }}>
      <Sequence from={SHOT1.from} durationInFrames={SHOT1.dur} name="01 Birth">
        <Whip dur={SHOT1.dur} mode="out" neighbour={<Freeze frame={0}><Shot2Trial /></Freeze>}>
          <Shot1Birth />
        </Whip>
      </Sequence>
      <Sequence from={SHOT2.from} durationInFrames={SHOT2.dur} name="02 Trial">
        <Whip dur={SHOT2.dur} mode="in" neighbour={<Freeze frame={SHOT1.dur - 1}><Shot1Birth /></Freeze>}>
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
      <Sequence from={SHOT3.from - 8} durationInFrames={12} name="robe sweep">
        <RobeSweep />
      </Sequence>
      </AbsoluteFill>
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
