import type { Cam } from "../InkMan/ep/stage";
import type { Pose } from "../InkMan/BaseCharacter";
import { gait, keys, over } from "../InkMan/motion";
import { Recolor } from "../Ep42/common";
import { rand, V3 } from "../Ep42/physics";
import { Zenitsu } from "../Ep46/cast";
import {
  BREATH_ON,
  clamp01,
  COLLAPSE,
  COVER,
  decay,
  DELETE,
  easeOut,
  EYES,
  FLASH,
  HEART_ON,
  ONE_BEAT,
  ramp,
  REFLECT_OFF,
  REFLECT_ON,
  RETURN,
  S,
  SHOES_ON,
  smooth,
  THRUST,
  TRAFFIC,
  WHISPER_ON,
  ZEN_OFF,
  ZEN_ON,
} from "./beats";
import { alivePov, Dot, drift, GOLD, HandPose, handKeys, lerpV, look, mirror, PovArms, Pulse, RingOnce, toCamHand, walkPov } from "./kit";
import { chat, crowdLook, Cup, Person, withDrink } from "./people";
import { LOUNGE_WIN_Z, LoungeSet, VoidSet } from "./sets";

export const POV_FOV = 62;

// ---------------------------------------------------------------- shared hand poses (camera space)
export const HOVER: HandPose = { at: [0.1, -0.22, -0.47], palm: [0.15, -1, 0.1], dir: [-0.05, 0.12, -1], curl: 0.32, thumb: 0.25 };
export const HOVER_LOW: HandPose = { ...HOVER, at: [0.11, -0.36, -0.4] };
export const PALMS_UP: HandPose = { at: [0.09, -0.16, -0.5], palm: [-0.35, 0.92, 0.15], dir: [-0.08, 0.25, -1], curl: 0.15, thumb: 0.05, spread: 0.2 };
export const COVER_EAR: HandPose = { at: [0.15, 0.03, -0.06], palm: [-1, 0.1, 0.2], dir: [-0.1, 1, 0.1], curl: 0.2, thumb: 0.1 };
export const GUARD: HandPose = { at: [0.1, -0.13, -0.44], palm: [-0.8, -0.1, -0.5], dir: [0, 1, -0.3], curl: 0.95, thumb: 0.8 };
const both = (h: HandPose, t: number, amp = 1) => ({ l: drift(mirror(h), t, 1.7, amp), r: drift(h, t, 0.3, amp) });

// ---------------------------------------------------------------- beat 1: THE GRANT
const ZEN_P: V3 = [0, 0, -3.3];
const zenPose = (f: number): Pose =>
  keys(f, [
    { f: ZEN_ON, pose: { ground: true, thighL: -0.2, thighR: 0.25, kneeL: 0.3, kneeR: 0.2, lean: 0.04, headPitch: -0.04, armR: { x: -0.25, z: 0.25, elbow: -0.9, curl: 0.3 }, armL: { x: -0.15, z: 0.2, elbow: -0.5, curl: 0.4 } } },
    { f: THRUST - 6, pose: { ground: true, thighL: -0.25, thighR: 0.3, kneeL: 0.4, kneeR: 0.25, lean: -0.06, spineTwist: 0.32, headPitch: -0.06, armR: { x: -0.7, z: 0.55, elbow: -2.0, curl: 0.05, wrist: -0.6 }, armL: { x: -0.35, z: 0.3, elbow: -0.9, curl: 0.5 } } },
    { f: THRUST + 3, pose: { ground: true, thighL: -0.5, thighR: 0.35, kneeL: 0.55, kneeR: 0.15, lean: 0.2, spineTwist: -0.28, headPitch: 0.02, armR: { x: -1.55, z: 0.05, elbow: -0.05, curl: 0.0, wrist: -1.0, fingers: [0, 0, 0, 0], thumb: 0 }, armL: { x: 0.3, z: 0.35, elbow: -0.6, curl: 0.6 } } },
    { f: FLASH, pose: { ground: true, thighL: -0.5, thighR: 0.35, kneeL: 0.55, kneeR: 0.15, lean: 0.22, spineTwist: -0.3, armR: { x: -1.58, z: 0.04, elbow: -0.02, curl: 0.0, wrist: -1.05, fingers: [0, 0, 0, 0], thumb: 0 }, armL: { x: 0.32, z: 0.38, elbow: -0.6, curl: 0.6 } } },
  ]);
export const grantCam = (f: number): Cam => {
  const t = f / 30;
  const push = smooth(ramp(f, ZEN_ON, FLASH - ZEN_ON)) * 0.35;
  const jolt = decay(f, FLASH, 12) * 0.22;
  const sh = decay(f, FLASH, 14) * 0.03;
  const p: V3 = [Math.sin(f * 2.3) * sh, 1.6 + Math.cos(f * 3.1) * sh, -push + jolt];
  // after the flash: eyes open, the head drifts to take in the loud new world
  const k = ramp(f, EYES, 70);
  const yaw = Math.sin(k * Math.PI) * 0.22 - smooth(ramp(f, EYES + 40, 40)) * 0.05;
  const pitch = -0.04 + Math.sin(k * Math.PI) * 0.06;
  return alivePov({ p, t: look(p, yaw, pitch), fov: POV_FOV - push * 8 }, t);
};
export const grantHands = (f: number) => {
  const t = f / 30;
  const h = handKeys(f, [
    [0, HOVER],
    [8, HOVER],
    [32, PALMS_UP],
    [FLASH - 2, { ...PALMS_UP, at: [0.09, -0.13, -0.52], spread: 0.3, curl: 0.05 }],
    [FLASH + 6, { ...PALMS_UP, at: [0.13, -0.2, -0.44], curl: 0.5 }],
    [FLASH + 40, PALMS_UP],
  ]);
  return both(h, t, 1.2);
};
export const Grant: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const t = f / 30;
  const zenOn = f >= ZEN_ON && f < ZEN_OFF;
  const ign = easeOut(ramp(f, ZEN_ON, 8));
  const palm: V3 = [ZEN_P[0] - 0.22, 1.28, ZEN_P[2] + 0.75];
  const eye: V3 = [cam.p[0], cam.p[1] - 0.05, cam.p[2] - 0.35];
  const world = ramp(f, FLASH, 20);
  const hands = grantHands(f);
  return (
    <group>
      <VoidSet f={f} glow={world} />
      {zenOn ? (
        <group position={ZEN_P} scale={[ign, ign, ign]}>
          <Recolor color="#FFC23A">
            <Zenitsu pose={zenPose(f)} wind={t} sway={[Math.sin(t * 3) * 0.2, 0]} />
          </Recolor>
          <Dot p={[0, 1.2, -0.3]} size={3.6} color="#FFB020" o={0.55} />
          <Dot p={[0, 1.2, -0.4]} size={7} color="#FF8A1E" o={0.25} />
        </group>
      ) : null}
      {/* ignition burst */}
      <RingOnce p={[ZEN_P[0], 1.2, ZEN_P[2]]} k={ramp(f, ZEN_ON, 18)} size={4} o={0.9} />
      {/* the thrust: a train of golden sound-wave rings racing INTO the lens */}
      {[0, 3, 6, 9, 12].map((d, i) => {
        const k = ramp(f, THRUST + d - 2, FLASH - THRUST - 4);
        if (k <= 0 || k >= 1 || f >= FLASH) return null;
        const p = lerpV(palm, eye, easeOut(k * 0.9 + 0.1) * k + k * 0.0);
        return <RingOnce key={i} p={p} k={0.2 + k * 0.5} size={0.5 + k * 1.6} o={1} />;
      })}
      {f >= THRUST && f < FLASH ? <Dot p={palm} size={0.9} o={0.9} /> : null}
      {/* after the flash: every direction is suddenly loud */}
      {f >= FLASH
        ? Array.from({ length: 26 }, (_, i) => {
            const a = rand(i * 3) * Math.PI * 2;
            const r = 2.5 + rand(i * 7) * 6;
            const p: V3 = [Math.sin(a) * r, 0.4 + rand(i) * 3, -Math.abs(Math.cos(a)) * r - 1.5];
            return <Pulse key={i} p={p} f={f} on={FLASH + 4 + Math.floor(rand(i * 11) * 30)} period={18 + Math.floor(rand(i * 5) * 20)} size={0.5 + rand(i * 2) * 0.8} o={0.8} core={0.4} />;
          })
        : null}
      <PovArms cam={cam} l={hands.l} r={hands.r} />
      <pointLight position={[0, 1.4, -2.4]} intensity={zenOn ? 6 : 0} distance={4} color="#FFC23A" />
    </group>
  );
};

// ---------------------------------------------------------------- beat 2: THE EFFECT (and beat 7's room)
type Guest = { p: V3; yaw: number; to: number; drink?: boolean; heart: number };
export const GUESTS: Guest[] = [
  { p: [-1.6, 0, -1.0], yaw: 0.7, to: 0.2, drink: true, heart: 26 },
  { p: [-0.75, 0, -1.7], yaw: -0.8, to: -0.1, heart: 23 },
  { p: [1.15, 0, -0.85], yaw: -0.55, to: -0.35, heart: 25 }, // whisper pair A
  { p: [1.65, 0, -1.3], yaw: -1.0, to: 0.45, drink: true, heart: 22 }, // whisper pair B
  { p: [0.3, 0, -2.9], yaw: 0.15, to: 0, drink: true, heart: 27 },
  { p: [-2.7, 0, -2.4], yaw: 0.85, to: 0, heart: 24 },
  { p: [2.9, 0, -2.7], yaw: -0.6, to: 0.1, drink: true, heart: 21 },
  { p: [-0.6, 0, -3.9], yaw: 0.1, to: 0.2, heart: 28 },
  { p: [3.5, 0, -0.9], yaw: -1.25, to: 0, heart: 25 },
  { p: [-1.45, 0, 0.35], yaw: 0.55, to: 0.25, heart: 24 }, // the breather (near left)
  { p: [1.1, 0, -3.7], yaw: -0.3, to: -0.2, heart: 23 },
  { p: [-3.7, 0, -0.5], yaw: 1.1, to: 0, drink: true, heart: 26 },
];
export const BREATHER = 9;
export const PAIR = [2, 3];
export const HEART_LABEL = 1;
const fwd = (yaw: number): V3 => [Math.sin(yaw), 0, Math.cos(yaw)];
export const chestOf = (g: Guest): V3 => {
  const d = fwd(g.yaw);
  return [g.p[0] + d[0] * 0.13, 1.3, g.p[2] + d[2] * 0.13];
};
export const mouthOf = (g: Guest): V3 => {
  const d = fwd(g.yaw + g.to * 0.6);
  return [g.p[0] + d[0] * 0.17, 1.6, g.p[2] + d[2] * 0.17];
};
// the walker crossing the room (the SHOES layer)
export const WALK_A = SHOES_ON - 30;
export const WALK_B = COVER + 30;
export const walkerAt = (f: number): V3 => {
  const k = ramp(f, WALK_A, WALK_B - WALK_A);
  return [-3.6 + k * 7.4, 0, -2.0 + Math.sin(k * Math.PI) * 0.3];
};
const STEP = 15; // frames per footstep
export const loungeCam = (f: number): Cam => {
  const t = f / 30;
  const a = S[1];
  const wk = smooth(ramp(f, a, 150));
  const z = 3.7 - wk * 2.5;
  const phase = (2.5 * wk) / 0.62;
  const yaw = (() => {
    const ks: [number, number][] = [
      [a, 0.0],
      [HEART_ON + 10, 0.0],
      [BREATH_ON - 4, 0.42],
      [BREATH_ON + 14, 0.42],
      [WHISPER_ON + 4, -0.42],
      [WHISPER_ON + 22, -0.4],
      [SHOES_ON + 6, 0.32],
      [SHOES_ON + 40, 0.05],
      [DELETE, 0.0],
      [TRAFFIC - 10, -0.05],
      [TRAFFIC + 12, 0.08],
      [COVER + 30, 0.0],
    ];
    for (let i = 0; i < ks.length - 1; i++) if (f < ks[i + 1][0]) return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * smooth((f - ks[i][0]) / (ks[i + 1][0] - ks[i][0]));
    return ks[ks.length - 1][1];
  })();
  const pitch = -0.05 + smooth(ramp(f, TRAFFIC - 10, 20)) * 0.06 - smooth(ramp(f, COVER - 4, 16)) * 0.13;
  // covering the ears: the head sinks, the world still doesn't get quieter
  const hunch = smooth(ramp(f, COVER - 4, 16)) * 0.08;
  const sh = f > COVER ? 0.006 + Math.sin(f * 0.37) * 0.003 : 0;
  const p: V3 = [Math.sin(f * 2.9) * sh, 1.62 - hunch, z];
  return walkPov(alivePov({ p, t: look(p, yaw, pitch), fov: POV_FOV }, t), phase, 1 - ramp(f, a + 140, 20));
};
export const loungeHands = (f: number) => {
  const t = f / 30;
  if (f < COVER - 8) return { l: null, r: null };
  const h = handKeys(f, [
    [COVER - 8, HOVER_LOW],
    [COVER + 2, { ...GUARD, at: [0.13, -0.1, -0.32], curl: 0.3 }],
    [COVER + 12, COVER_EAR],
  ]);
  const press = f > COVER + 12 ? Math.sin(f * 0.5) * 0.004 : 0;
  return both({ ...h, at: [h.at[0] - press, h.at[1], h.at[2]] }, t, 0.5);
};
// pulse intensity: on, deleted (dim), back and louder than before
export const loud = (f: number) => {
  const del = smooth(ramp(f, DELETE, 10)) * (1 - smooth(ramp(f, RETURN, 6)));
  const more = smooth(ramp(f, RETURN, 10)) * 0.35 + smooth(ramp(f, COVER - 20, 30)) * 0.4;
  return { o: 1 - del * 0.85 + more, del };
};

export const Crowd: React.FC<{ f: number; dim?: number; whisper?: boolean }> = ({ f, dim = 0, whisper = true }) => {
  const t = f / 30;
  return (
    <>
      {GUESTS.map((g, i) => {
        let pose = chat(t, i, g.to, 1);
        if (g.drink) pose = withDrink(pose, t, i);
        if (whisper && PAIR.includes(i)) pose = over(pose, { lean: 0.16, headYaw: i === PAIR[0] ? -0.45 : 0.55, headPitch: 0.08, headRoll: i === PAIR[0] ? 0.12 : -0.12 });
        if (i === BREATHER) pose = over(pose, { breathe: (Math.sin(t * 2.2) + 1) / 2, shrug: (Math.sin(t * 2.2) + 1) * 0.12 });
        const talking = Math.sin(t * (5 + i) + i) > 0.1 && !PAIR.includes(i);
        const L = crowdLook(i);
        return (
          <group key={i}>
            <Person look={dim ? { ...L, skin: { ...L.skin } } : L} pose={pose} p={g.p} yaw={g.yaw} face={{ mouth: talking ? "open" : L.face?.mouth, blink: (t * 0.4 + i * 0.37) % 1 < 0.04 ? 1 : 0 }} handL={g.drink ? <Cup /> : undefined} />
          </group>
        );
      })}
    </>
  );
};
export const Walker: React.FC<{ f: number }> = ({ f }) => {
  if (f < WALK_A || f > WALK_B) return null;
  const p = walkerAt(f);
  const phase = (f - WALK_A) / (STEP * 2);
  return <Person look={crowdLook(13)} pose={gait(phase, 0)} p={p} yaw={Math.PI / 2 - 0.1} face={{ mouth: "line" }} />;
};

export const Effect: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const L = loud(f);
  const hands = loungeHands(f);
  const steps: number[] = [];
  for (let s = SHOES_ON; s <= Math.min(f, WALK_B); s += STEP) steps.push(s);
  return (
    <group>
      <LoungeSet f={f} />
      <Crowd f={f} />
      <Walker f={f} />
      {/* every heartbeat in the room, lub-dub */}
      {GUESTS.map((g, i) => (
        <Pulse key={`h${i}`} p={chestOf(g)} f={f} on={HEART_ON + i * 2} period={g.heart} size={0.42} life={16} o={L.o * (i === HEART_LABEL ? 1 : 0.85)} double core={0.7} color={i === HEART_LABEL ? "#FF6A4A" : GOLD} />
      ))}
      {/* breath: slow rings from one mouth */}
      <Pulse p={mouthOf(GUESTS[BREATHER])} f={f} on={BREATH_ON} period={34} life={26} size={0.42} o={L.o} core={0.3} color="#9AE0FF" />
      {/* whispers: tiny alternating rings between the pair */}
      {PAIR.map((gi, k) => (
        <Pulse key={`w${gi}`} p={mouthOf(GUESTS[gi])} f={f} on={WHISPER_ON + k * 5} period={10} life={12} size={0.22} o={L.o} core={0.4} color="#E6A0FF" />
      ))}
      {/* shoes: a ring on the floor at every footstep */}
      {steps.map((s, i) => {
        const p = walkerAt(s);
        return <RingOnce key={`s${i}`} p={[p[0] + (i % 2 ? 0.08 : -0.08), 0.06, p[2]]} k={(f - s) / 20} size={0.7} o={L.o} color="#7AF0B0" />;
      })}
      {/* traffic outside the window */}
      {f >= TRAFFIC
        ? [-1.6, 0.6, 2.6].map((x, i) => <Pulse key={`t${i}`} p={[x, 1.0, LOUNGE_WIN_Z + 0.2]} f={f} on={TRAFFIC + i * 4} period={14 + i * 3} life={18} size={1.0} o={L.o} core={0.5} />)
        : null}
      {/* "they never stop": extra ambient layers stacking up */}
      {f >= RETURN
        ? Array.from({ length: 14 }, (_, i) => (
            <Pulse key={`x${i}`} p={[-4 + rand(i) * 8, 0.6 + rand(i * 3) * 2.6, -4.5 + rand(i * 5) * 4]} f={f} on={RETURN + Math.floor(rand(i * 9) * 40)} period={12 + Math.floor(rand(i * 2) * 16)} size={0.3 + rand(i * 4) * 0.5} life={14} o={clamp01(L.o - 0.6)} core={0.3} />
          ))
        : null}
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};

// ---------------------------------------------------------------- beat 7: THE VERDICT
export const GLASS: V3 = [0, 1.0, 0.45];
const VCAM_P: V3 = [0, 1.66, 1.18];
export const verdictCam = (f: number): Cam => {
  const t = f / 30;
  const down = look(VCAM_P, 0, -0.8);
  const up = look(VCAM_P, 0.04, -0.06);
  const k = smooth(ramp(f, REFLECT_OFF + 10, 22)) * (1 - smooth(ramp(f, COLLAPSE - 2, 18)));
  const tt = lerpV(down, up, k);
  const sh = decay(f, REFLECT_ON, 10) * 0.012;
  const p: V3 = [VCAM_P[0] + Math.sin(f * 3) * sh, VCAM_P[1], VCAM_P[2]];
  return alivePov({ p, t: tt, fov: POV_FOV - 4 + k * 4 }, t, 0.6);
};
export const verdictHands = (f: number, cam: Cam) => {
  const t = f / 30;
  // planted on the glass (world space): they stay put while the head tilts
  const rest: HandPose = { at: [0.14, GLASS[1] + 0.035, GLASS[2] + 0.28], palm: [0, -1, 0.05], dir: [-0.18, 0, -1], curl: 0.12, thumb: 0.1, spread: 0.14 };
  const r = toCamHand(cam, { ...rest, at: [rest.at[0] + Math.sin(t * 1.2) * 0.003, rest.at[1], rest.at[2]] });
  const l = toCamHand(cam, mirror(rest));
  return { l, r };
};
// the room collapses: every pulse source slides into the one heartbeat
const collapseTo = (p: V3, f: number): V3 => lerpV(p, GLASS, smooth(ramp(f, COLLAPSE, 14)));
export const Verdict: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const t = f / 30;
  const hands = verdictHands(f, cam);
  const reflect = f >= REFLECT_ON && f < REFLECT_OFF;
  const rIn = ramp(f, REFLECT_ON, 4) * (1 - ramp(f, REFLECT_OFF - 5, 5));
  const gone = f >= COLLAPSE + 14;
  const overO = 1.25 * (1 - ramp(f, COLLAPSE, 14));
  return (
    <group>
      <LoungeSet f={f} />
      <group>
        <Crowd f={f} whisper={false} />
      </group>
      {/* dark glass high table: the reflective surface */}
      <group position={[GLASS[0], 0, GLASS[2]]}>
        <mesh position={[0, GLASS[1] - 0.02, 0]}>
          <boxGeometry args={[1.0, 0.04, 0.8]} />
          <meshPhysicalMaterial color="#05060A" roughness={0.05} clearcoat={1} clearcoatRoughness={0.05} metalness={0.3} transparent opacity={reflect ? 0.42 + (1 - rIn) * 0.5 : 0.95} />
        </mesh>
        {/* the well under the glass the reflection lives in */}
        {[
          [0, 0.49, -0.39, 1.0, 0.98, 0.02],
          [0, 0.49, 0.39, 1.0, 0.98, 0.02],
          [-0.49, 0.49, 0, 0.02, 0.98, 0.8],
          [0.49, 0.49, 0, 0.02, 0.98, 0.8],
          [0, 0.003, 0, 0.98, 0.004, 0.78],
        ].map(([x, y, z, w, hh, d], i) => (
          <mesh key={i} position={[x, y, z]}>
            <boxGeometry args={[w, hh, d]} />
            <meshStandardMaterial color="#08080C" roughness={0.9} />
          </mesh>
        ))}
      </group>
      {/* ZENITSU in the reflection: one second, listening, eyes closed */}
      {reflect ? (
        <group position={[GLASS[0], -0.86, GLASS[2] + 0.06]}>
          <group scale={[0.9, 0.9, 0.9]}>
            <Zenitsu pose={{ lean: -0.36, headPitch: -1.12, headRoll: Math.sin(t * 2) * 0.05, breathe: 0.5, armL: { z: 0.1 }, armR: { z: 0.1 } }} wind={t} sway={[Math.sin(t * 2) * 0.3, 0]} />
          </group>
          <pointLight position={[0, 1.75, 0.15]} intensity={7 * rIn} distance={1.6} color="#FFE2A0" />
          <Dot p={[0, 1.35, -0.2]} size={1.2} color="#FFC23A" o={0.35 * rIn} />
        </group>
      ) : null}
      {/* ripples on the glass as he appears and leaves */}
      <RingOnce p={[GLASS[0], GLASS[1] + 0.01, GLASS[2]]} k={ramp(f, REFLECT_ON, 16)} size={1.2} o={0.6} />
      <RingOnce p={[GLASS[0], GLASS[1] + 0.01, GLASS[2]]} k={ramp(f, REFLECT_OFF - 4, 16)} size={1.0} o={0.5} />
      {/* the overload: every layer at once, then collapsing into the glass */}
      {!gone
        ? GUESTS.map((g, i) => (
            <Pulse key={`h${i}`} p={collapseTo(chestOf(g), f)} f={f} on={S[6] - 40 + i} period={g.heart} size={0.42} life={16} o={overO} double core={0.7} />
          ))
        : null}
      {!gone
        ? Array.from({ length: 22 }, (_, i) => (
            <Pulse key={`x${i}`} p={collapseTo([-4 + rand(i) * 8, 0.6 + rand(i * 3) * 2.6, -4.5 + rand(i * 5) * 4], f)} f={f} on={S[6] - 60 + Math.floor(rand(i * 9) * 40)} period={11 + Math.floor(rand(i * 2) * 14)} size={0.3 + rand(i * 4) * 0.6} life={14} o={overO} core={0.3} color={i % 3 ? GOLD : "#9AE0FF"} />
          ))
        : null}
      {/* ONE clear heartbeat */}
      {f >= ONE_BEAT - 2 ? <Pulse p={[GLASS[0], GLASS[1] + 0.02, GLASS[2]]} f={f} on={ONE_BEAT - 2} period={28} life={20} size={0.9} double core={1} color="#FF6A4A" /> : null}
      {f >= COLLAPSE ? <Dot p={[GLASS[0], GLASS[1] + 0.03, GLASS[2]]} size={0.6 * (1 - ramp(f, COLLAPSE + 14, 10)) + 0.15} color="#FFFFFF" o={0.9} /> : null}
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};

// ---------------------------------------------------------------- beat 8: QUESTION + LOOP
export const loopCam = (f: number): Cam => {
  const t = f / 30;
  const p: V3 = [0, 1.6, 0];
  return alivePov({ p, t: look(p, 0, -0.04), fov: POV_FOV }, t, 0.8);
};
export const loopHands = (f: number) => {
  const t = f / 30;
  const h = handKeys(f, [
    [S[7], { ...HOVER, at: [0.11, -0.27, -0.44] }],
    [S[7] + 40, HOVER],
  ]);
  return both(h, t, 1);
};
export const Loop: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const hands = loopHands(f);
  return (
    <group>
      <VoidSet f={f} glow={0} />
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};
