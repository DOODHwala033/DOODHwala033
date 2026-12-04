import { useMemo } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  Matrix4,
  PerspectiveCamera,
  Quaternion,
  SRGBColorSpace,
  Vector3,
} from "three";
import type { Cam } from "../InkMan/ep/stage";
import type { V3 } from "../Ep42/physics";

// EP47 kit: the camera IS the viewer. Everything here is either in camera
// space (the viewer's own forearms and hands) or a "sound made visible"
// marker in the world (golden pulse rings).

export const GOLD = "#FFC83A";
export const ADD = { transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false } as const;

// ---------------------------------------------------------------- camera
export const camBasis = (cam: Cam) => {
  const c = new PerspectiveCamera();
  c.position.set(...(cam.p as V3));
  c.up.set(0, 1, 0);
  c.lookAt(...(cam.t as V3));
  if (cam.roll) c.rotateZ(cam.roll);
  return { p: c.position.clone(), q: c.quaternion.clone() };
};
// rotate the look target around the eye (head turn): yaw +left, pitch +up
export const look = (p: V3, yaw: number, pitch: number, dist = 4): V3 => [
  p[0] - Math.sin(yaw) * Math.cos(pitch) * dist,
  p[1] + Math.sin(pitch) * dist,
  p[2] - Math.cos(yaw) * Math.cos(pitch) * dist,
];
// a living POV: breathing bob + tiny handheld drift (deterministic)
export const alivePov = (cam: Cam, t: number, amp = 1): Cam => ({
  ...cam,
  p: [
    cam.p[0] + Math.sin(t * 1.3) * 0.006 * amp,
    cam.p[1] + Math.sin(t * 1.9) * 0.008 * amp,
    cam.p[2] + Math.sin(t * 0.9 + 1) * 0.004 * amp,
  ],
  t: [
    cam.t[0] + Math.sin(t * 0.7 + 2) * 0.03 * amp,
    cam.t[1] + Math.sin(t * 1.1) * 0.025 * amp,
    cam.t[2],
  ],
  roll: (cam.roll ?? 0) + Math.sin(t * 0.6) * 0.008 * amp,
});
// walking bob (phase in steps)
export const walkPov = (cam: Cam, phase: number, amt = 1): Cam => ({
  ...cam,
  p: [cam.p[0] + Math.sin(phase * Math.PI) * 0.025 * amt, cam.p[1] + Math.abs(Math.sin(phase * Math.PI)) * 0.035 * amt - 0.02 * amt, cam.p[2]],
  t: [cam.t[0] + Math.sin(phase * Math.PI) * 0.05 * amt, cam.t[1] + Math.abs(Math.sin(phase * Math.PI)) * 0.03 * amt, cam.t[2]],
  roll: (cam.roll ?? 0) + Math.sin(phase * Math.PI) * 0.012 * amt,
});

// Children placed in camera space: x right, y up, -z forward.
export const CamSpace: React.FC<{ cam: Cam; children: React.ReactNode }> = ({ cam, children }) => {
  const b = camBasis(cam);
  return (
    <group position={b.p} quaternion={b.q}>
      {children}
    </group>
  );
};

// ---------------------------------------------------------------- the viewer's arms
// Two-bone IK in camera space. A hand pose says where the wrist is, where the
// fingers point and which way the palm faces; the elbow is solved.
export type HandPose = {
  at: V3; // wrist, camera space
  dir?: V3; // finger direction (default: along the forearm)
  palm: V3; // palm normal (out of the palm)
  curl?: number; // 0 open .. 1 fist
  fingers?: [number, number, number, number]; // index..pinky
  thumb?: number;
  spread?: number;
};
const UP = 0.3;
const FORE = 0.28;
const v = (a: V3) => new Vector3(a[0], a[1], a[2]);
const tmpM = new Matrix4();
const segQ = (a: Vector3, b: Vector3) =>
  new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).normalize());

const Limb: React.FC<{ a: Vector3; b: Vector3; r0: number; r1: number; color: string; flat?: boolean }> = ({ a, b, r0, r1, color, flat = true }) => {
  const len = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5);
  return (
    <group position={mid} quaternion={segQ(a, b)}>
      <mesh castShadow>
        <cylinderGeometry args={[r1, r0, len + 0.02, 9]} />
        <meshStandardMaterial color={color} roughness={0.8} flatShading={flat} />
      </mesh>
    </group>
  );
};

export type ArmLook = { sleeve: string; cuff: string; skin: string };
export const VIEWER: ArmLook = { sleeve: "#2F4C8C", cuff: "#22386A", skin: "#E9C2A2" };

const HandMesh: React.FC<{ side: 1 | -1; h: HandPose; along: Vector3; skin: string }> = ({ side, h, along, skin }) => {
  // basis: Y = finger direction, Z = palm normal, X = Y x Z
  const Y = (h.dir ? v(h.dir) : along).clone().normalize();
  let Z = v(h.palm).normalize();
  Z = Z.sub(Y.clone().multiplyScalar(Z.dot(Y))).normalize();
  const X = new Vector3().crossVectors(Y, Z);
  tmpM.makeBasis(X, Y, Z);
  const q = new Quaternion().setFromRotationMatrix(tmpM);
  const c = h.curl ?? 0.25;
  const fc = h.fingers ?? [c, c, c, c];
  const th = h.thumb ?? c;
  const sp = h.spread ?? 0.08;
  const FL = [0.052, 0.058, 0.054, 0.044];
  return (
    <group position={v(h.at)} quaternion={q} scale={[0.86, 0.86, 0.86]}>
      {/* palm */}
      <mesh position={[0, 0.045, 0]} castShadow>
        <boxGeometry args={[0.078, 0.095, 0.026]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.0, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.032, 0.04, 9]} />
        <meshStandardMaterial color={skin} roughness={0.6} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const x = side * [0.027, 0.009, -0.009, -0.027][i];
        const l = FL[i];
        const k = fc[i];
        return (
          <group key={i} position={[x, 0.09, 0]} rotation={[k * 1.3, 0, -side * (i - 1.5) * sp * 0.4]}>
            <mesh position={[0, l * 0.28, 0]} castShadow>
              <capsuleGeometry args={[0.0098, l * 0.5, 3, 8]} />
              <meshStandardMaterial color={skin} roughness={0.6} />
            </mesh>
            <group position={[0, l * 0.56, 0]} rotation={[k * 1.45, 0, 0]}>
              <mesh position={[0, l * 0.2, 0]} castShadow>
                <capsuleGeometry args={[0.009, l * 0.34, 3, 8]} />
                <meshStandardMaterial color={skin} roughness={0.6} />
              </mesh>
            </group>
          </group>
        );
      })}
      {/* thumb on the index side, swings across the palm as it curls */}
      <group position={[side * 0.04, 0.025, 0.01]} rotation={[0.35 + th * 0.6, 0, -side * (0.75 - th * 0.55)]}>
        <mesh position={[0, 0.02, 0]} castShadow>
          <capsuleGeometry args={[0.011, 0.026, 3, 8]} />
          <meshStandardMaterial color={skin} roughness={0.6} />
        </mesh>
        <group position={[0, 0.04, 0]} rotation={[th * 0.8, 0, 0]}>
          <mesh position={[0, 0.014, 0]} castShadow>
            <capsuleGeometry args={[0.0102, 0.016, 3, 8]} />
            <meshStandardMaterial color={skin} roughness={0.6} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// one arm: shoulder just below/behind the eye, elbow solved toward the pole
export const PovArm: React.FC<{ side: 1 | -1; h: HandPose; look?: ArmLook; pole?: V3 }> = ({ side, h, look: L = VIEWER, pole }) => {
  const S = new Vector3(side * 0.2, -0.27, 0.06);
  const T = v(h.at);
  const d = Math.min(UP + FORE - 0.002, Math.max(0.06, S.distanceTo(T)));
  const n = T.clone().sub(S).normalize();
  const P = v(pole ?? [side * 0.9, -1, 0.15]).normalize();
  const m = P.sub(n.clone().multiplyScalar(P.dot(n))).normalize();
  const ca = (UP * UP + d * d - FORE * FORE) / (2 * UP * d);
  const sa = Math.sqrt(Math.max(0, 1 - ca * ca));
  const E = S.clone().add(n.clone().multiplyScalar(UP * ca)).add(m.multiplyScalar(UP * sa));
  const W = S.clone().add(n.clone().multiplyScalar(d)); // reachable wrist
  const along = W.clone().sub(E).normalize();
  const cuffA = W.clone().sub(along.clone().multiplyScalar(0.07));
  return (
    <group>
      <Limb a={S} b={E} r0={0.062} r1={0.055} color={L.sleeve} />
      <mesh position={E}>
        <sphereGeometry args={[0.055, 9, 7]} />
        <meshStandardMaterial color={L.sleeve} roughness={0.8} flatShading />
      </mesh>
      <Limb a={E} b={cuffA} r0={0.053} r1={0.047} color={L.sleeve} />
      <Limb a={cuffA.clone().sub(along.clone().multiplyScalar(0.005))} b={cuffA.clone().add(along.clone().multiplyScalar(0.035))} r0={0.049} r1={0.049} color={L.cuff} />
      <Limb a={cuffA} b={W} r0={0.034} r1={0.031} color={L.skin} flat={false} />
      <HandMesh side={side} h={{ ...h, at: [W.x, W.y, W.z] }} along={along} skin={L.skin} />
    </group>
  );
};
export const PovArms: React.FC<{ cam: Cam; l?: HandPose | null; r?: HandPose | null; look?: ArmLook }> = ({ cam, l, r, look: L }) => (
  <CamSpace cam={cam}>
    {/* the viewer's own fill light, so the hands always read */}
    <pointLight position={[0, 0.3, 0.2]} intensity={0.8} distance={2} color="#FFF2E0" />
    {l ? <PovArm side={-1} h={l} look={L} /> : null}
    {r ? <PovArm side={1} h={r} look={L} /> : null}
  </CamSpace>
);

// a hand pose authored in WORLD space (resting on a table, a keyboard) -> camera space
export const toCamHand = (cam: Cam, w: HandPose): HandPose => {
  const b = camBasis(cam);
  const qi = b.q.clone().invert();
  const p = v(w.at).sub(b.p).applyQuaternion(qi);
  const pl = v(w.palm).applyQuaternion(qi);
  const d = w.dir ? v(w.dir).applyQuaternion(qi) : null;
  return { ...w, at: [p.x, p.y, p.z], palm: [pl.x, pl.y, pl.z], dir: d ? [d.x, d.y, d.z] : undefined };
};
// hand pose helpers (camera space)
export const lerpV = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const lerpHand = (a: HandPose, b: HandPose, k: number): HandPose => {
  const fa = a.fingers ?? [a.curl ?? 0.25, a.curl ?? 0.25, a.curl ?? 0.25, a.curl ?? 0.25];
  const fb = b.fingers ?? [b.curl ?? 0.25, b.curl ?? 0.25, b.curl ?? 0.25, b.curl ?? 0.25];
  const da = a.dir ?? null;
  const db = b.dir ?? null;
  return {
    at: lerpV(a.at, b.at, k),
    palm: lerpV(a.palm, b.palm, k),
    dir: da && db ? lerpV(da, db, k) : k < 0.5 ? (da ?? undefined) : (db ?? undefined),
    curl: (a.curl ?? 0.25) + ((b.curl ?? 0.25) - (a.curl ?? 0.25)) * k,
    fingers: fa.map((x, i) => x + (fb[i] - x) * k) as [number, number, number, number],
    thumb: (a.thumb ?? a.curl ?? 0.25) + ((b.thumb ?? b.curl ?? 0.25) - (a.thumb ?? a.curl ?? 0.25)) * k,
    spread: (a.spread ?? 0.08) + ((b.spread ?? 0.08) - (a.spread ?? 0.08)) * k,
  };
};
// keyframed hands: [frame, pose][], smootherstep between keys
export const handKeys = (f: number, ks: [number, HandPose][]): HandPose => {
  if (f <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) {
    const [fa, a] = ks[i];
    const [fb, b] = ks[i + 1];
    if (f < fb) {
      const x = (f - fa) / (fb - fa);
      return lerpHand(a, b, x * x * x * (x * (x * 6 - 15) + 10));
    }
  }
  return ks[ks.length - 1][1];
};
// mirror a right-hand pose to the left
export const mirror = (h: HandPose): HandPose => ({
  ...h,
  at: [-h.at[0], h.at[1], h.at[2]],
  palm: [-h.palm[0], h.palm[1], h.palm[2]],
  dir: h.dir ? [-h.dir[0], h.dir[1], h.dir[2]] : undefined,
});
// small idle drift on a hand (so held hands are never frozen)
export const drift = (h: HandPose, t: number, seed: number, amp = 1): HandPose => ({
  ...h,
  at: [
    h.at[0] + Math.sin(t * 1.1 + seed) * 0.004 * amp,
    h.at[1] + Math.sin(t * 1.6 + seed * 2) * 0.005 * amp,
    h.at[2] + Math.sin(t * 0.8 + seed * 3) * 0.003 * amp,
  ],
});

// ---------------------------------------------------------------- sound made visible
let ringT: CanvasTexture | null = null;
export const ringTex = () => {
  if (ringT) return ringT;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(128, 128, 78, 128, 128, 126);
  grd.addColorStop(0, "rgba(255,255,255,0)");
  grd.addColorStop(0.5, "rgba(255,255,255,1)");
  grd.addColorStop(0.62, "rgba(255,255,255,0.65)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  ringT = new CanvasTexture(c);
  ringT.colorSpace = SRGBColorSpace;
  return ringT;
};
let dotT: CanvasTexture | null = null;
export const dotTex = () => {
  if (dotT) return dotT;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.6)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  dotT = new CanvasTexture(c);
  dotT.colorSpace = SRGBColorSpace;
  return dotT;
};
export const Dot: React.FC<{ p: V3; size: number; color?: string; o?: number }> = ({ p, size, color = GOLD, o = 1 }) =>
  o <= 0.001 ? null : (
    <sprite position={p} scale={[size, size, size]}>
      <spriteMaterial map={dotTex()} color={color} opacity={o} {...ADD} />
    </sprite>
  );
// one expanding ring (k 0..1)
export const RingOnce: React.FC<{ p: V3; k: number; size: number; color?: string; o?: number }> = ({ p, k, size, color = GOLD, o = 1 }) => {
  if (k <= 0 || k >= 1) return null;
  const s = size * (0.25 + k);
  const op = Math.pow(1 - k, 1.4) * o;
  return (
    <sprite position={p} scale={[s, s, s]}>
      <spriteMaterial map={ringTex()} color={color} opacity={op} {...ADD} />
    </sprite>
  );
};
// a sound source that keeps pulsing: rings every `period` frames from `on`
export const Pulse: React.FC<{
  p: V3;
  f: number;
  on: number;
  period: number;
  size: number;
  life?: number;
  color?: string;
  o?: number;
  core?: number;
  phase?: number;
  double?: boolean; // heartbeat "lub-dub"
}> = ({ p, f, on, period, size, life = 22, color = GOLD, o = 1, core = 0.5, phase = 0, double = false }) => {
  if (f < on || o <= 0) return null;
  const age = f - on;
  const out: React.ReactNode[] = [];
  const offs = double ? [0, 7] : [0];
  for (let n = Math.max(0, Math.floor((age - phase - life) / period)); n * period + phase <= age; n++) {
    for (const d of offs) {
      const a = age - (n * period + phase) - d;
      if (a >= 0 && a <= life) out.push(<RingOnce key={`${n}-${d}`} p={p} k={a / life} size={size * (d ? 0.8 : 1)} color={color} o={o} />);
    }
  }
  const beat = (() => {
    const a = (age - phase) % period;
    return a >= 0 && a < 8 ? 1 - a / 8 : 0;
  })();
  return (
    <>
      {out}
      {core > 0 ? <Dot p={p} size={size * 0.3 * (1 + beat * 0.6)} color={color} o={o * core * (0.55 + beat * 0.45)} /> : null}
    </>
  );
};

// text drawn on a canvas once (labels/signage inside the 3D world)
const textCache = new Map<string, CanvasTexture>();
export const textTex = (text: string, color = "#FFFFFF", bg = "rgba(0,0,0,0)", font = "800 96px Montserrat", w = 1024, h = 192) => {
  const key = [text, color, bg, font, w, h].join("|");
  const hit = textCache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.fillStyle = color;
  g.font = font;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, w / 2, h / 2);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  textCache.set(key, t);
  return t;
};
export const useCanvasTex = (w: number, h: number) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    return { c, g: c.getContext("2d")!, t };
  }, [w, h]);
