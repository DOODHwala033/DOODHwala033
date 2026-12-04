import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import type { Cam } from "../InkMan/ep/stage";
import type { V3 } from "../Ep42/physics";
import { Stage43 } from "../Ep43/world";
import { Emote, project } from "../Ep45/fx";
import { FxDefs, Grain } from "../Ep46/hud";
import { CHIPS_LAND, CLAP, COLLAPSE, decay, FLASH, ONE_BEAT, PUNCH_HIT, ramp, RE_PUNCH, REFLECT_ON, S, sceneOf, smooth, STAMP } from "./beats";
import { EchoMath, EdgeWave, EffectTags, FightTags, Flash, Melody, OverloadTags, ReactionReadout, ToneChips, TopCaption, VoiceWave } from "./hud";
import { Effect, GLASS, Grant, grantCam, Loop, loopCam, loungeCam, Verdict, verdictCam } from "./scenes1";
import { Fight, FIGHT_DESAT, fightCam, Mind, mindCam, MIND_SWEAT, OPP_HEAD } from "./scenes2";
import { MathBeat, mathCam, Train, trainCam, WALL_LABEL } from "./scenes3";
import { LOOK47 } from "./sets";
import { FPS } from "./timing";

export { DURATION as EP47_DURATION, FPS as EP47_FPS } from "./timing";
export const ep47Schema = z.object({ audioFile: z.string() });

// whip-pan between beats: the head snaps away at the end of one beat and
// lands in the next (the POV arms whip with it). Beats 2->3 ... 6->7.
const WHIP = 0.75;
const whipYaw = (f: number, sc: number) => {
  let y = 0;
  if (sc >= 1 && sc <= 5) y += smooth(ramp(f, S[sc + 1] - 4, 4)) * WHIP;
  if (sc >= 2 && sc <= 6) y -= (1 - smooth(ramp(f, S[sc], 5))) * WHIP;
  return y;
};
const turn = (cam: Cam, yaw: number): Cam => {
  if (!yaw) return cam;
  const [px, , pz] = cam.p as V3;
  const dx = cam.t[0] - px;
  const dz = cam.t[2] - pz;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { ...cam, t: [px + dx * c + dz * s, cam.t[1], pz - dx * s + dz * c] };
};

const SCENES = [
  { cam: grantCam, Node: Grant, look: LOOK47.void, fog: [6, 24], shadow: 6, at: [0, 0, -2] as V3 },
  { cam: loungeCam, Node: Effect, look: LOOK47.lounge, fog: [9, 30], shadow: 7, at: [0, 0, -1] as V3 },
  { cam: fightCam, Node: Fight, look: LOOK47.roof, fog: [30, 140], shadow: 6, at: [0, 0, -1.5] as V3 },
  { cam: mindCam, Node: Mind, look: LOOK47.poker, fog: [5, 14], shadow: 3, at: [0, 0, -1.1] as V3 },
  { cam: mathCam, Node: MathBeat, look: LOOK47.corridor, fog: [10, 30], shadow: 6, at: [0, 0, -5] as V3 },
  { cam: trainCam, Node: Train, look: LOOK47.desk, fog: [5, 14], shadow: 2, at: [0, 0.75, -0.4] as V3 },
  { cam: verdictCam, Node: Verdict, look: LOOK47.lounge, fog: [9, 30], shadow: 6, at: [0, 0, 0] as V3 },
  { cam: loopCam, Node: Loop, look: LOOK47.void, fog: [6, 24], shadow: 6, at: [0, 0, -2] as V3 },
];

// ------------------------------------------------------------------ episode
// EP47 · What if you had Zenitsu's hearing? (power-grant POV)
export const Ep47: React.FC<z.infer<typeof ep47Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const sc = sceneOf(f);
  const def = SCENES[sc];
  const yaw = whipYaw(f, sc);
  const cam = turn(def.cam(f), yaw);
  const Node = def.Node;
  // impacts: rgb split
  let split = 0;
  for (const [at, amt, len] of [
    [FLASH, 22, 10],
    [PUNCH_HIT, 14, 6],
    [RE_PUNCH + 7, 8, 5],
    [CHIPS_LAND, 6, 4],
    [CLAP, 8, 5],
    [STAMP, 14, 8],
    [REFLECT_ON, 12, 8],
    [COLLAPSE, 14, 8],
    [ONE_BEAT, 6, 5],
    ...S.slice(2, 7).map((s) => [s, 8, 4]),
  ] as [number, number, number][])
    split = Math.max(split, amt * decay(f, at, len));
  const ripple = Math.max(40 * decay(f, FLASH, 14), 26 * decay(f, REFLECT_ON, 14), 30 * decay(f, COLLAPSE, 14));
  const blur = (Math.abs(yaw) / WHIP) * 34;
  const filters = [split > 0.5 ? "url(#rgb46)" : "", ripple > 1 ? "url(#rip46)" : "", blur > 0.5 ? "url(#whip47)" : ""].filter(Boolean).join(" ");
  const desat = sc === 2 ? FIGHT_DESAT(f) : 0;
  const sweat = MIND_SWEAT(f);
  const [hx, hy] = sc === 3 ? project(cam, OPP_HEAD) : [0, 0];
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <FxDefs split={split} ripple={ripple} seed={f % 50} />
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="whip47" x="-5%" y="0" width="110%" height="100%">
          <feGaussianBlur stdDeviation={`${blur.toFixed(1)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: filters || undefined }}>
        <Stage43
          cam={cam}
          t={t}
          look={def.look}
          fogNear={def.fog[0]}
          fogFar={def.fog[1]}
          shadow={def.shadow}
          shadowAt={def.at}
          filter={desat > 0 ? `saturate(${1 - desat}) contrast(1.06)` : undefined}
        >
          <Node f={f} cam={cam} />
        </Stage43>
        <EffectTags f={f} cam={cam} />
        <FightTags f={f} cam={cam} />
        {sc === 3 ? <VoiceWave f={f} cam={cam} head={OPP_HEAD} /> : null}
        {sc === 3 && sweat >= 0 ? <Emote x={hx + 70} y={hy - 30} kind="sweat" k={sweat} size={0.8} /> : null}
        {sc === 4 ? <EchoMath f={f} cam={cam} wall={WALL_LABEL} /> : null}
        {sc === 5 ? <Melody f={f} /> : null}
        {sc === 6 ? <OverloadTags f={f} cam={cam} one={[GLASS[0], GLASS[1] + 0.02, GLASS[2]]} /> : null}
        {sc === 7 ? <EdgeWave f={f} /> : null}
      </AbsoluteFill>
      <Grain seed={f % 97} o={0.05} />
      <ReactionReadout f={f} />
      <ToneChips f={f} />
      <Flash f={f} />
      <TopCaption />
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};
