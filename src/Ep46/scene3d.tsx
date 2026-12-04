import { useMemo } from "react";
import { AdditiveBlending, ExtrudeGeometry, Shape } from "three";
import type { Arm, Pose } from "../InkMan/BaseCharacter";
import { alive, HAND, over } from "../InkMan/motion";
import { Recolor, C as Cm, camLerp, sm } from "../Ep42/common";
import { rand, V3 } from "../Ep42/physics";
import type { Cam } from "../InkMan/ep/stage";
import { Glow } from "../WheelBattle2/fx";
import { h, HEARTS, S, SHATTER, WHISPER } from "./beats";
import { You, Zenitsu } from "./cast";
import { Crawl, Grove, Ripple, VOLT } from "./stage";
import { FPS } from "./timing";

const ADD = { transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false } as const;
const A = (x: number, z: number, elbow: number, extra: Arm = {}): Arm => ({ x, z, elbow, ...extra });
const STONE = 0.13;
export const HEART_P: V3 = [0.78, 1.42, 0.25];

// a decaying "kick" (0 before, 1 at the hit, settles back with a wobble)
const kick = (f: number, at: number, hz = 2.2, z = 0.3) => {
  if (f < at) return 0;
  const t = (f - at) / FPS;
  return Math.exp(-z * 2 * Math.PI * hz * t) * Math.cos(2 * Math.PI * hz * Math.sqrt(1 - z * z) * t);
};
// how strongly he leans an ear toward the sound (smooth, lagged)
const listen = (f: number) => {
  let v = 0;
  for (const at of [...HEARTS, WHISPER, SHATTER]) {
    if (f < at) continue;
    const t = (f - at) / FPS;
    v = Math.max(v, (1 - Math.exp(-t * 6)) * Math.exp(-Math.max(0, t - 0.6) * 1.2));
  }
  return v;
};

// Zenitsu, listening. Eyes closed, still; only the head, breath, sleeves and
// hair move. The head tips toward each sound a beat after it lands.
export const zenPose = (f: number): Pose => {
  const t = f / FPS;
  const L = listen(f);
  const base = alive(t * 0.5, {});
  return over(base, {
    ground: true,
    hipShift: 0.01,
    thighL: -0.05,
    thighR: 0.05,
    kneeL: 0.08,
    kneeR: 0.08,
    lean: 0.02,
    headRoll: -0.08 - L * 0.22,
    headYaw: 0.05 + L * 0.3,
    headPitch: 0.06 + L * 0.06,
    shrug: 0.05,
    // left hand rests on the katana hilt; right hand loose
    armL: A(0.15, 0.32, -1.25, HAND.relaxed),
    armR: A(0.05, 0.18, -0.35, HAND.relaxed),
  });
};
const zenSway = (f: number): [number, number] => {
  const t = f / FPS;
  const d = listen(f) - listen(f - 3);
  return [Math.sin(t * 1.4) * 0.12 + d * 2, Math.sin(t * 1.1 + 1) * 0.1 - d * 3];
};

// ---------------------------------------------------------------- neon heart
const heartShape = () => {
  const s = new Shape();
  s.moveTo(0, -0.9);
  s.bezierCurveTo(-0.2, -0.65, -1, -0.2, -1, 0.3);
  s.bezierCurveTo(-1, 0.8, -0.45, 1.0, 0, 0.55);
  s.bezierCurveTo(0.45, 1.0, 1, 0.8, 1, 0.3);
  s.bezierCurveTo(1, -0.2, 0.2, -0.65, 0, -0.9);
  const hole = new Shape();
  hole.moveTo(0, -0.62);
  hole.bezierCurveTo(-0.15, -0.45, -0.78, -0.1, -0.78, 0.28);
  hole.bezierCurveTo(-0.78, 0.62, -0.4, 0.76, 0, 0.34);
  hole.bezierCurveTo(0.4, 0.76, 0.78, 0.62, 0.78, 0.28);
  hole.bezierCurveTo(0.78, -0.1, 0.15, -0.45, 0, -0.62);
  s.holes.push(hole);
  return s;
};
const NeonHeart: React.FC<{ f: number }> = ({ f }) => {
  const geo = useMemo(() => new ExtrudeGeometry(heartShape(), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 }), []);
  if (f >= SHATTER) {
    // shards fly, spin and fall; fading over ~1.3 s
    const k = (f - SHATTER) / FPS;
    if (k > 1.4) return null;
    return (
      <group position={HEART_P}>
        {Array.from({ length: 18 }, (_, i) => {
          const a = rand(i * 7) * Math.PI * 2;
          const sp = 0.8 + rand(i * 3) * 1.6;
          const v: V3 = [Math.cos(a) * sp, Math.sin(a) * sp + 0.6, (rand(i * 5) - 0.3) * 1.4];
          const p: V3 = [v[0] * k, v[1] * k - 4.9 * k * k * 0.5, v[2] * k];
          const s = 0.05 + rand(i * 11) * 0.06;
          return (
            <mesh key={i} position={p} rotation={[k * (3 + i), k * (2 + i * 0.5), i]}>
              <tetrahedronGeometry args={[s, 0]} />
              <meshBasicMaterial color={i % 3 ? "#FF4A8A" : "#FFD0E0"} opacity={Math.max(0, 1 - k / 1.4)} {...ADD} />
            </mesh>
          );
        })}
        <Glow position={[0, 0, 0]} size={2.4 * Math.max(0, 1 - k * 2)} color="#FF6AA0" opacity={0.9} />
      </group>
    );
  }
  let s = 0.17;
  for (const at of HEARTS) s += Math.max(0, kick(f, at, 2.4, 0.35)) * 0.06;
  const on = Math.min(1, (f - S[2]) / 8);
  const flick = f >= WHISPER && f < WHISPER + 8 ? (Math.floor(f / 2) % 2 ? 0.4 : 1) : 1;
  return (
    <group position={HEART_P} rotation={[0, -0.35 + Math.sin(f * 0.03) * 0.1, Math.sin(f * 0.05) * 0.05]} scale={[s, s, s]}>
      <mesh geometry={geo} position={[0, 0, -0.06]}>
        <meshStandardMaterial color="#FF4A8A" emissive="#FF2A6A" emissiveIntensity={2.4 * on * flick} toneMapped={false} />
      </mesh>
      <Glow position={[0, 0, 0]} size={3.6} color="#FF4A8A" opacity={0.55 * on * flick} />
    </group>
  );
};

// ---------------------------------------------------------------- beat 3
export const bridgeCam = (f: number): Cam => {
  if (f < h("call") - 4) {
    const k = sm((f - S[2]) / (h("call") - 4 - S[2]));
    return camLerp(Cm([0.55, 1.05, 3.6], [0.25, 1.2, 0], 40), Cm([0.35, 1.3, 2.55], [0.3, 1.35, 0], 38), k);
  }
  const k = sm((f - h("call") + 4) / 24);
  return camLerp(Cm([0.25, 1.45, 1.35], [0.02, 1.45, 0], 34), Cm([0.16, 1.47, 1.12], [0.02, 1.46, 0], 33), k);
};
export const Bridge: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  const zp: V3 = [0, STONE, 0];
  const crawl = Math.max(f >= WHISPER ? Math.max(0, 1 - (f - WHISPER) / 25) : 0, f >= SHATTER ? Math.max(0, 1 - (f - SHATTER) / 30) : 0);
  return (
    <group>
      <Grove t={t} f={f} />
      <group position={zp} rotation={[0, 0.12, 0]}>
        <Zenitsu pose={zenPose(f)} sway={zenSway(f)} wind={t} />
      </group>
      <NeonHeart f={f} />
      {[...HEARTS, WHISPER, SHATTER].map((at, i) => (
        <Ripple key={i} p={[0, 0, 0]} k={(f - at) / 40} max={i === 3 ? 7 : 4.5} />
      ))}
      <Crawl f={f} p={[0, 0.13, 0]} on={crawl} />
      {/* a soft yellow rim behind him so the silhouette pops */}
      <Glow position={[0, 1.2, -0.6]} size={2.6} color={VOLT} opacity={0.18} />
    </group>
  );
};

// ---------------------------------------------------------------- beat 6
export const EAR_W: V3 = [0.2, 1.63, 0.03];
export const TURN_PULL = h("brain6") - 4;
const ZX = -0.5;
const YX = 0.56;
export const turnCam = (f: number): Cam => {
  if (f < TURN_PULL) {
    const k = sm((f - S[5]) / (TURN_PULL - S[5]));
    return Cm([EAR_W[0] + 0.78 - k * 0.3, EAR_W[1] + 0.03, EAR_W[2] + 0.22 - k * 0.06], [EAR_W[0] - 0.02, EAR_W[1], EAR_W[2]], 30 - k * 4);
  }
  const k = sm((f - TURN_PULL) / 34);
  const near = Cm([ZX + 0.1, 1.62, 0.75], [ZX, 1.6, 0], 34);
  const wide = Cm([0.03, 1.32, 4.3], [0.03, 1.25, 0], 40);
  const c = camLerp(near, wide, k);
  // final sentence: slow push toward YOU
  if (f >= h("youre") - 6) {
    const kk = sm((f - h("youre") + 6) / 70);
    return camLerp(c, Cm([YX * 0.6, 1.5, 2.9], [YX * 0.8, 1.45, 0], 38), kk);
  }
  return c;
};
const BrainOrb: React.FC<{ p: V3; f: number; s?: number }> = ({ p, f, s = 1 }) => {
  const pulse = 1 + Math.max(0, kick(f, h("same"), 2, 0.3)) * 0.25 + Math.max(0, kick(f, h("hardware6"), 2, 0.3)) * 0.25;
  return (
    <group position={p} scale={[s * pulse, s * pulse, s * pulse]} rotation={[0, f * 0.02, 0]}>
      <mesh>
        <icosahedronGeometry args={[0.11, 1]} />
        <meshBasicMaterial color={VOLT} wireframe {...ADD} />
      </mesh>
      <mesh scale={[0.8, 0.7, 0.9]}>
        <icosahedronGeometry args={[0.11, 2]} />
        <meshBasicMaterial color="#FFB020" opacity={0.35} {...ADD} />
      </mesh>
      <Glow position={[0, 0, 0]} size={0.9} color={VOLT} opacity={0.7} />
    </group>
  );
};
// sound particles streaming in: his brain takes them; yours throws them away
const Stream: React.FC<{ to: V3; f: number; reject: boolean; from: number }> = ({ to, f, reject, from }) => {
  if (f < from) return null;
  return (
    <group>
      {Array.from({ length: 14 }, (_, i) => {
        const period = 34;
        const ph = (f - from + i * (period / 14)) % period;
        const k = ph / period;
        const side = i % 2 ? 1 : -1;
        const start: V3 = [to[0] + side * 1.6, to[1] + (rand(i) - 0.5) * 0.6, (rand(i * 3) - 0.5) * 0.8];
        let p: V3;
        let o = 1;
        if (!reject || k < 0.6) {
          const kk = reject ? k / 0.6 : k;
          p = [start[0] + (to[0] + side * (reject ? 0.2 : 0) - start[0]) * kk, start[1] + (to[1] - start[1]) * kk, start[2] + (to[2] - start[2]) * kk];
          o = reject ? 1 : 1 - Math.max(0, (k - 0.85) / 0.15);
        } else {
          const kk = (k - 0.6) / 0.4;
          p = [to[0] + side * (0.2 + kk * 0.9), to[1] - kk * 0.8 + (rand(i * 5) - 0.5) * kk, to[2] + (rand(i * 7) - 0.5) * kk];
          o = 1 - kk;
        }
        return <Glow key={i} position={p} size={0.12} color={reject && k >= 0.6 ? "#8A8AA0" : VOLT} opacity={o} />;
      })}
    </group>
  );
};
export const Turn: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS;
  if (f < TURN_PULL) {
    return (
      <group>
        <Grove t={t} f={f} />
        <group position={[0, STONE, 0]} rotation={[0, 0.12, 0]}>
          <Zenitsu pose={zenPose(f)} sway={zenSway(f)} wind={t} />
        </group>
      </group>
    );
  }
  const reject = f >= h("discards");
  return (
    <group>
      <Grove t={t} f={f} dim={0.6} />
      <group position={[ZX, STONE, 0]} rotation={[0, 0.25, 0]}>
        <Recolor color="#07070D">
          <Zenitsu pose={zenPose(f)} sway={zenSway(f)} wind={t} />
        </Recolor>
      </group>
      <group position={[YX, STONE, 0.05]} rotation={[0, -0.25, 0]}>
        <Recolor color="#07070D">
          <You pose={alive(t * 0.5, { ground: true, armL: A(0, 0.12, -0.2), armR: A(0, 0.12, -0.2) })} />
        </Recolor>
      </group>
      <BrainOrb p={[ZX + 0.02, 1.6, 0.0]} f={f} s={1.15} />
      <BrainOrb p={[YX, 1.72, 0.05]} f={f} />
      <Stream to={[ZX + 0.02, 1.6, 0]} f={f} reject={false} from={h("refuses") - 10} />
      <Stream to={[YX, 1.72, 0.05]} f={f} reject={reject} from={h("refuses") - 10} />
      {/* the same structure: a thin line joining the two brains on "same hardware" */}
      {f >= h("same") ? (
        <mesh position={[(ZX + YX) / 2, 1.66, 0.02]} rotation={[0, 0, Math.atan2(1.72 - 1.6, YX - ZX)]}>
          <planeGeometry args={[Math.hypot(YX - ZX, 0.12) * Math.min(1, (f - h("same")) / 10), 0.008]} />
          <meshBasicMaterial color={VOLT} opacity={0.7} {...ADD} side={2} />
        </mesh>
      ) : null}
    </group>
  );
};
