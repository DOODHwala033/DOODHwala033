import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { Recolor, camLerp, C as Cm, sm } from "../Ep42/common";
import { V3 } from "../Ep42/physics";
import { Cam } from "../InkMan/ep/stage";
import { Stage43 } from "../Ep43/world";
import { Kaido, KaidoGhost, Luffy } from "./cast";
import {
  C,
  clubAt,
  END,
  frozen,
  ghostPose,
  ghostRoot,
  ghostVis,
  GS,
  h,
  hatAt,
  kaidoPose,
  kaidoRoot,
  kaidoYaw,
  luffyFace,
  luffyPose,
  luffyRoot,
  luffyYaw,
  S,
  simFrame,
  slowmo,
  streakK,
  SW1,
  SWING_ATS,
  tornAt,
} from "./fight";
import { ClipBurst, DrawnArc, Emote, project, SwingStreak } from "./fx";
import { Chips, GapBar, KeeperInsert, Stamp, TopCaption, VoteCards } from "./hud";
import { LOOK45, Rooftop } from "./stage";
import { FPS } from "./timing";

export { DURATION as EP45_DURATION, FPS as EP45_FPS } from "./timing";
export const ep45Schema = z.object({ audioFile: z.string() });

const fwd = (yaw: number): V3 => [Math.sin(yaw), 0, Math.cos(yaw)];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// Luffy's left shoulder (the side facing Kaido's swing) in world space
const shoulderAt = (g: number): V3 => {
  const p = luffyRoot(g);
  const fd = fwd(luffyYaw(g));
  return add(add(p, fd, 0.08), [0, 1.3, 0.1]);
};

// ------------------------------------------------------------------ camera
const WIDE = Cm([0.1, 1.55, 6.6], [0.1, 1.9, -0.1], 44);
const PUSH = Cm([0.0, 1.45, 4.7], [0.0, 1.62, -0.05], 44);
const camAt = (f: number): Cam => {
  const g = simFrame(f);
  // S1 hook: static wide two-shot, slight push-in
  if (f < S[1]) return camLerp(WIDE, Cm([0.1, 1.5, 6.0], [0.1, 1.82, -0.1], 44), sm(f / S[1]));
  // S2 hinge: close on Luffy's eyes (his eyes move; his feet don't)
  if (f < S[2]) {
    const head = add(luffyRoot(g), [0, 1.36, 0]);
    const fd = fwd(luffyYaw(g));
    const side: V3 = [fd[2], 0, -fd[0]];
    const k = sm((f - S[1]) / (S[2] - S[1]));
    return Cm(add(add(add(head, fd, 1.25 - k * 0.15), side, -0.32), [0, 0.04, 0]), add(head, [0, 0.06, 0]), 32);
  }
  // S3 mechanic: medium two-shot, slow drift
  if (f < S[3]) {
    const k = (f - S[2]) / (S[3] - S[2]);
    const a = -0.12 + k * 0.24;
    return Cm([0.15 + Math.sin(a) * 5.4, 1.5, Math.cos(a) * 5.4], [0.15, 1.78, -0.1], 46);
  }
  // S4 analogy: wide, dimmed behind the insert disc
  if (f < S[4]) return Cm([0.1, 1.9, 6.8], [0.1, 1.7, -0.2], 46);
  // S5 escalation: wide stage, fast push-in on the swing
  if (f < S[5]) {
    const k = sm((f - (C - 22)) / 22);
    return camLerp(WIDE, PUSH, k);
  }
  // S6 counter: the same framing as the end of beat 5, slow replay
  if (f < S[6]) {
    const k = sm((f - S[5]) / (S[6] - S[5]));
    return camLerp(Cm([0.05, 1.5, 5.6], [0.05, 1.78, -0.1], 44), PUSH, k);
  }
  // S7 verdict: freeze on the contact frame, slow drift in
  if (f < S[7]) {
    const k = (f - S[6]) / (S[7] - S[6]);
    return Cm([-0.15 + k * 0.1, 1.45, 4.5 - k * 0.3], [-0.05, 1.6, -0.05], 42);
  }
  // S8 vote/loop: back to the frame-0 composition
  return WIDE;
};

// --------------------------------------------------------------- the arena
const Arena: React.FC<{ f: number }> = ({ f }) => {
  const g = simFrame(f);
  const t = g / FPS;
  const lp = luffyRoot(g);
  const kp = kaidoRoot(g);
  const ky = kaidoYaw(g);
  const gv = ghostVis(f);
  const gg = g + gv.lead;
  const ghostOn = gv.on > 0;
  // beat 3: the ghost's preview arc stays drawn in the air afterwards
  const s3 = f >= S[2] && f < S[3];
  const arcK = s3 ? (f - (GS - 3)) / 4 : 0;
  const arcO = s3 ? Math.min(1, (S[3] - f) / 8) : 0;
  return (
    <group>
      <Rooftop t={t} f={f} flash={g >= C - 26 && g < C ? 0.15 : 0} />
      <group position={lp} rotation={[0, luffyYaw(g), 0]}>
        <Luffy pose={luffyPose(g)} face={luffyFace(g, f)} hat={hatAt(g)} torn={tornAt(g)} />
      </group>
      <group position={kp} rotation={[0, ky, 0]}>
        <Kaido pose={kaidoPose(g)} club={clubAt(g)} face={g >= C - 30 && g < C + 20 ? { mouth: "teeth", eyeOpen: 1.1 } : undefined} />
      </group>
      {/* future sight: Kaido's swing, 0.5 s early, 40% cyan */}
      {ghostOn ? (
        <Recolor color="#5AE8FF" opacity={gv.on} additive>
          <group position={ghostRoot(gg)} rotation={[0, kaidoYaw(gg), 0]}>
            <KaidoGhost pose={ghostPose(gg)} club={clubAt(gg, true)} />
          </group>
        </Recolor>
      ) : null}
      {ghostOn
        ? [...SWING_ATS, GS].map((at) => <SwingStreak key={`g${at}`} p={ghostRoot(gg)} yaw={kaidoYaw(gg)} k={streakK(gg, at)} cyan />)
        : null}
      {s3 ? <DrawnArc p={ghostRoot(GS)} yaw={kaidoYaw(GS)} k={arcK} o={arcO} /> : null}
      {/* the real swings: white-violet streak across 3 frames */}
      {SWING_ATS.map((at) => (
        <SwingStreak key={at} p={kp} yaw={ky} k={streakK(g, at)} />
      ))}
      <ClipBurst p={shoulderAt(C)} k={g - C} />
    </group>
  );
};

// ---------------------------------------------------------------- emotes
const Emotes: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const g = simFrame(f);
  if (f >= S[7] || (f >= S[3] && f < S[4])) return null;
  const head = add(luffyRoot(g), [0.0, 1.95, 0]);
  const [x, y, vis] = project(cam, head);
  if (!vis) return null;
  const items: React.ReactNode[] = [];
  const at = (a: number, len: number) => (f - a) / len;
  // he sees it coming: "!"
  items.push(<Emote key="e1" x={x + 60} y={y} kind="!" k={at(1, 22)} />);
  items.push(<Emote key="e5" x={x + 60} y={y} kind="!" k={at(C - 46, 20)} />);
  // the clip: "?!" then a sweat drop as he shakes it off
  if (f < S[5]) items.push(<Emote key="e6" x={x + 70} y={y} kind="?!" k={at(C + 2, 30)} />);
  if (f < S[5]) items.push(<Emote key="e7" x={x - 70} y={y + 60} kind="sweat" k={at(C + 30, 40)} />);
  // beat 2: sweat while his feet refuse to move
  if (f >= S[1] && f < S[2]) items.push(<Emote key="e2" x={x - 150} y={y + 330} kind="sweat" k={at(h("not2"), 40)} size={1.5} />);
  // hook: Luffy's dodge of the frame-0 swing
  items.push(<Emote key="e0" x={x - 70} y={y + 60} kind="sweat" k={at(SW1 + 14, 34)} />);
  return <>{items}</>;
};

// ------------------------------------------------------------------ episode
// EP45 · Can Luffy dodge an attack he sees 5 seconds early?
export const Ep45: React.FC<z.infer<typeof ep45Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  // contact frame: 1-frame white flash + a 3 px shake
  let sx = 0;
  let sy = 0;
  if (f === C) [sx, sy] = [3, -3];
  if (f === C + 1) [sx, sy] = [-3, 2];
  if (f === S[6]) [sx, sy] = [3, -2];
  const flash = f === C ? 0.85 : 0;
  const dim = f >= S[3] - 4 && f < S[4] ? Math.min(1, (f - S[3] + 4) / 6, (S[4] - f) / 6) : 0;
  const t = f / FPS;
  const replay = slowmo(f);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <Stage43
          cam={cam}
          t={t}
          look={LOOK45.night}
          fogNear={16}
          fogFar={80}
          shadow={6}
          shadowAt={[0, 0, -0.1]}
          filter={frozen(f) && f < S[7] ? "saturate(0.85) contrast(1.1)" : replay ? "saturate(0.9) hue-rotate(-6deg)" : undefined}
          overlay={
            <>
              <AbsoluteFill style={{ background: "#000", opacity: dim * 0.7 }} />
              <Emotes f={f} cam={cam} />
              {replay ? (
                <div style={{ position: "absolute", left: 40, bottom: 120, fontFamily: "Anton", fontSize: 52, color: "#FFFFFF", WebkitTextStroke: "7px #0B0B10", paintOrder: "stroke fill", opacity: Math.floor(f / 15) % 2 ? 1 : 0.6 }}>
                  ◀◀ REPLAY 0.25×
                </div>
              ) : null}
              <KeeperInsert />
              <Chips />
              <GapBar />
              <TopCaption hideFrom={S[7]} />
              <Stamp />
              <VoteCards end={END} />
              <AbsoluteFill style={{ background: "#FFFFFF", opacity: flash }} />
            </>
          }
        >
          <Arena f={f} />
        </Stage43>
      </AbsoluteFill>
      {audioFile ? <Audio src={staticFile(audioFile)} /> : null}
    </AbsoluteFill>
  );
};
