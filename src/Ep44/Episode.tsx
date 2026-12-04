import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { Cam } from "../InkMan/ep/stage";
import { camLerp, C, sm } from "../Ep42/common";
import { V3 } from "../Ep42/physics";
import { clothLag } from "../Ep43/kit";
import { Sukuna } from "../Ep43/cast";
import { Stage43 } from "../Ep43/world";
import { Todo } from "./cast";
import {
  BLOCKS,
  chargeAt,
  CONTACT,
  END,
  frozen,
  ghostsAt,
  h,
  lungeT,
  S,
  simFrame,
  SLASHES,
  stateAt,
  stepS,
  sukPose,
  sukTrack,
  SWAPS,
  todoLag,
  todoPose,
  yawS,
  yawT,
} from "./fight";
import { ChargeFx, Ghost, MarkerDot, SlashArc, SnapRing, Sparks, SwapPop } from "./fx";
import { ClaimChips, CupsInsert, Stamp, SwapCounter, TopCaption, VoteCards } from "./hud";
import { LOOK44, MarkerRock, ShibuyaSet } from "./stage";
import { FPS } from "./timing";

export { DURATION as EP44_DURATION, FPS as EP44_FPS } from "./timing";
export const ep44Schema = z.object({ audioFile: z.string() });

const fwd = (yaw: number): V3 => [Math.sin(yaw), 0, Math.cos(yaw)];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];

// world placement of each fighter at sim frame g
const todoAt = (g: number) => {
  const st = stateAt(g);
  const yaw = yawT(g);
  return { p: add(st.T, fwd(yaw), lungeT(g)), yaw };
};
const sukAt = (g: number) => {
  const st = stateAt(g);
  const yaw = yawS(g);
  return { p: add(st.S, fwd(yaw), stepS(g)), yaw };
};

// ------------------------------------------------------------------ camera
const camAt = (f: number): Cam => {
  const g = simFrame(f);
  const T = todoAt(g).p;
  const Sk = sukAt(g);
  // S1 hook: static wide two-shot, slight push-in
  if (f < S[1]) return camLerp(C([0.05, 1.6, 5.3], [0.05, 1.9, -0.1], 44), C([0.05, 1.6, 4.85], [0.05, 1.82, -0.1], 44), sm(f / S[1]));
  // S2 hinge: cut-in on Sukuna's eyes, then over his shoulder to find Todo
  if (f < S[2]) {
    const head = add(Sk.p, [0, 1.68, 0]);
    const fd = fwd(Sk.yaw);
    if (f < h("isnt") + 4) {
      const side: V3 = [fd[2], 0, -fd[0]];
      return C(add(add(head, fd, 1.0), side, -0.15), add(head, [0, -0.04, 0]), 34);
    }
    const p = add(add(Sk.p, fd, -1.5), [0.4, 1.75, 0.9]);
    return C(p, add(T, [0, 1.25, 0]), 46);
  }
  // S3 mechanic: medium two-shot with a slow orbit
  if (f < S[3]) {
    const k = (f - S[2]) / (S[3] - S[2]);
    const a = -0.25 + k * 0.5;
    return C([Math.sin(a) * 4.3, 1.5, Math.cos(a) * 4.3], [0.05, 1.62, -0.1], 46);
  }
  // S4 analogy: wide, high, calm (dimmed behind the insert)
  if (f < S[4]) return C([0, 2.0, 5.4], [0, 1.5, -0.3], 46);
  // S5 escalation: wide stage, micro push-in on each swing
  if (f < S[5]) {
    let push = 0;
    for (const sl of SLASHES) if (f >= sl.at - 4 && f < sl.at + 16) push = Math.max(push, Math.sin(((f - sl.at + 4) / 20) * Math.PI));
    const mx = (T[0] + Sk.p[0]) / 2;
    return C([mx * 0.6, 1.6, 5.3 - push * 0.4], [mx * 0.8, 1.85, -0.2], 44 - push * 3);
  }
  // S6 counter: slow push toward Sukuna
  if (f < S[6]) {
    const k = sm((f - S[5]) / (S[6] - S[5]));
    const tgt = add(Sk.p, [0, 1.35, 0]);
    return camLerp(C([0.1, 1.6, 5.3], [0.1, 1.85, -0.2], 44), C(add(tgt, [-0.3, 0.25, 4.3]), add(tgt, [0, 0.35, 0]), 44), k);
  }
  // S7 verdict: the freeze composition, slow drift
  if (f < S[7]) {
    const k = (f - S[6]) / (S[7] - S[6]);
    return C([0.35 - k * 0.3, 1.6, 4.95 - k * 0.2], [0.05, 1.82, -0.1], 44);
  }
  // S8 vote/loop: back to the frame-0 composition
  return C([0.05, 1.6, 5.3], [0.05, 1.9, -0.1], 44);
};

// --------------------------------------------------------------- the arena
const Arena: React.FC<{ f: number }> = ({ f }) => {
  const g = simFrame(f);
  const t = g / FPS;
  const st = stateAt(g);
  const T = todoAt(g);
  const Sk = sukAt(g);
  const tPose = todoPose(g);
  const sTrack = sukTrack(g);
  const sPose = sukPose(g);
  const { cloth, sash } = clothLag(sTrack);
  // the vibraslap ring on each snap
  let ringK = 99;
  for (const sw of SWAPS) if ((sw.a === "T" || sw.b === "T") && g >= sw.at && g - sw.at < ringK) ringK = g - sw.at;
  const s3 = f >= S[2] && f < S[3];
  return (
    <group>
      <ShibuyaSet t={t} markers={0} />
      {st.R.map((r, i) => (
        <MarkerRock key={i} p={r} t={t} seed={i + 1} on={0.8} />
      ))}
      <group position={T.p} rotation={[0, T.yaw, 0]}>
        <Todo pose={tPose} lag={todoLag(g)} ring={ringK < 6 ? 1 - ringK / 6 : 0} handFx={<SnapRing k={ringK} />} />
      </group>
      <group position={Sk.p} rotation={[0, Sk.yaw, 0]}>
        <Sukuna
          pose={sPose}
          cloth={cloth}
          sash={sash}
          face={{ lid: 0.3, look: f >= S[1] && f < S[2] ? [Math.sin(g * 0.22) * 3, 0] : [0, 0] }}
          handFx={<ChargeFx k={chargeAt(g)} f={g} />}
        />
      </group>
      {/* swap afterimages (2-frame ghosts; stacking in the burst; split when cut) */}
      {ghostsAt(g).map((gh, i) => {
        const k = (g - gh.at) / gh.life;
        const yaw = gh.e === "T" ? yawT(gh.at - 1) : yawS(gh.at - 1);
        const cutK = gh.cut !== null && g >= gh.cut ? (g - gh.cut) / (gh.life - (gh.cut - gh.at)) : null;
        const sl = SLASHES.find((s) => s.at === gh.cut);
        const from = sl ? sukAt(sl.at - 1).p : gh.p;
        const d = [gh.p[0] - from[0], gh.p[2] - from[2]];
        const l = Math.hypot(d[0], d[1]) || 1;
        return (
          <Ghost
            key={`${gh.at}${gh.e}${i}`}
            p={gh.p}
            yaw={yaw}
            k={cutK === null ? k : 0}
            cutK={cutK}
            cutDir={[d[0] / l, d[1] / l]}
            body={gh.e === "T" ? <Todo pose={todoPose(gh.at - 1)} /> : <Sukuna pose={sukPose(gh.at - 1)} />}
          />
        );
      })}
      {/* swap pops at both ends */}
      {SWAPS.filter((sw) => g >= sw.at && g - sw.at <= 6).map((sw, i) => {
        const before = stateAt(sw.at - 1);
        const pa = sw.a === "T" ? before.T : sw.a === "S" ? before.S : before.R[sw.a];
        const pb = sw.b === "T" ? before.T : sw.b === "S" ? before.S : before.R[sw.b];
        return (
          <group key={i}>
            <SwapPop p={pa} k={g - sw.at} />
            <SwapPop p={pb} k={g - sw.at} />
          </group>
        );
      })}
      {/* slashes: crescent travels to where Sukuna read Todo, then cuts */}
      {SLASHES.map((sl, i) => {
        if (g < sl.at - sl.travel || g > sl.at + 2) return null;
        const from = add(sukAt(sl.at - sl.travel).p, [0, 1.3, 0]);
        const aim = add(stateAt(sl.at - 2).T, [0, 1.12, 0]);
        return <SlashArc key={i} from={add(from, fwd(sukAt(sl.at - sl.travel).yaw), 0.35)} to={aim} f={g} at={sl.at} travel={sl.travel} />;
      })}
      {/* blocks: sparks where Todo's fist meets Sukuna's forearm */}
      {BLOCKS.map((b, i) => {
        if (g < b.at || g > b.at + 8) return null;
        const sp = sukAt(b.at);
        return <Sparks key={i} p={add(add(sp.p, fwd(sp.yaw), 0.36), [0, 1.48, 0])} k={g - b.at} seed={i + 3} />;
      })}
      {/* S3: cursed-energy dots ride over each fighter */}
      {s3 ? (
        <>
          <MarkerDot p={T.p} color="#B888FF" t={t} on={Math.min(1, (f - S[2]) / 8)} />
          <MarkerDot p={Sk.p} color="#FF6A6A" t={t} on={Math.min(1, (f - S[2]) / 8)} />
        </>
      ) : null}
    </group>
  );
};

// ------------------------------------------------------------------ episode
// EP44 · Can Todo outsmart Sukuna with 50 swaps a second?
export const Ep44: React.FC<z.infer<typeof ep44Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  // 2-frame screen shake on contact frames only
  const g = simFrame(f);
  let sx = 0;
  let sy = 0;
  for (const c of CONTACT) {
    if (g === c) [sx, sy] = [5, -4];
    if (g === c + 1) [sx, sy] = [-4, 3];
  }
  const dim = f >= S[3] - 4 && f < S[4] ? Math.min(1, (f - S[3] + 4) / 6, (S[4] - f) / 6) : 0;
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px)` }}>
        <Stage43
          cam={cam}
          t={t}
          look={LOOK44.dusk}
          fogNear={14}
          fogFar={70}
          shadow={6}
          shadowAt={[0, 0, -0.3]}
          filter={frozen(f) && f < S[7] ? "saturate(0.8) contrast(1.1)" : undefined}
          overlay={
            <>
              <AbsoluteFill style={{ background: "#000", opacity: dim * 0.7 }} />
              <CupsInsert />
              <SwapCounter />
              <ClaimChips />
              <TopCaption hideFrom={S[7]} />
              <Stamp />
              <VoteCards end={END} />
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
