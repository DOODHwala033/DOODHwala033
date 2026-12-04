import { AdditiveBlending, PerspectiveCamera, Vector3 } from "three";
import type { Cam } from "../InkMan/ep/stage";
import { rand, V3 } from "../Ep42/physics";
import { Glow } from "../WheelBattle2/fx";

const ADD = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  toneMapped: false,
} as const;

// The Thunder Bagua arc, in KAIDO's local frame (he faces +z, his right
// hand is on -x). The club head sweeps from up-and-behind his right
// shoulder, across the front (through Luffy's shoulder height), to his left.
// The plane is tipped 0.35 rad so the front of the arc dips ~0.55 m.
const SH: V3 = [-0.25, 1.85, 0];
const R = 1.62;
const A0 = Math.PI * 0.75;
const SWEEP = Math.PI;
const Arc: React.FC<{ a: number; b: number; r0: number; r1: number; color: string; o: number }> = ({ a, b, r0, r1, color, o }) =>
  b > a ? (
    <mesh>
      <ringGeometry args={[r0, r1, 48, 1, a, b - a]} />
      <meshBasicMaterial color={color} opacity={o} {...ADD} side={2} />
    </mesh>
  ) : null;
const arcPoint = (a: number, r = R): V3 => {
  // ring point (cos a, sin a, 0) rotated by x = -PI/2 + 0.35
  const th = -Math.PI / 2 + 0.35;
  const x = Math.cos(a) * r;
  const y = Math.sin(a) * r;
  return [SH[0] + x, SH[1] + y * Math.cos(th), SH[2] + y * Math.sin(th)];
};

// k: 0..1 across the 3 crossing frames (+1 frame at contact). White-violet.
export const SwingStreak: React.FC<{ p: V3; yaw: number; k: number; cyan?: boolean }> = ({ p, yaw, k, cyan = false }) => {
  if (k < 0) return null;
  const head = A0 + SWEEP * Math.min(1, k);
  const fade = k > 0.75 ? 1 - (k - 0.75) * 2.4 : 1;
  const core = cyan ? "#B8FAFF" : "#FFFFFF";
  const halo = cyan ? "#3AD8FF" : "#B088FF";
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group position={SH} rotation={[-Math.PI / 2 + 0.35, 0, 0]}>
        <Arc a={Math.max(A0, head - 1.5)} b={head} r0={R - 0.16} r1={R + 0.05} color={core} o={0.95 * fade} />
        <Arc a={Math.max(A0, head - 2.0)} b={head} r0={R - 0.42} r1={R + 0.16} color={halo} o={0.45 * fade} />
      </group>
      <Glow position={arcPoint(head)} size={1.4} color={core} opacity={0.7 * fade} />
    </group>
  );
};

// Beat 3: the path the ghost's club took, left drawn in the air.
export const DrawnArc: React.FC<{ p: V3; yaw: number; k: number; o: number }> = ({ p, yaw, k, o }) => {
  if (o <= 0 || k <= 0) return null;
  const b = A0 + SWEEP * Math.min(1, k);
  const dots = Array.from({ length: 10 }, (_, i) => A0 + (SWEEP * i) / 9).filter((a) => a <= b);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group position={SH} rotation={[-Math.PI / 2 + 0.35, 0, 0]}>
        <Arc a={A0} b={b} r0={R - 0.035} r1={R + 0.035} color="#7AF4FF" o={0.85 * o} />
        <Arc a={A0} b={b} r0={R - 0.14} r1={R + 0.12} color="#2AB8FF" o={0.22 * o} />
      </group>
      {dots.map((a, i) => (
        <Glow key={i} position={arcPoint(a)} size={0.22} color="#B8FAFF" opacity={0.8 * o} />
      ))}
      {/* arrowhead at the end of the path */}
      {k >= 1 ? <Glow position={arcPoint(A0 + SWEEP)} size={0.55} color="#7AF4FF" opacity={0.9 * o} /> : null}
    </group>
  );
};

// Contact: a hot white-violet burst on Luffy's shoulder + 3 debris chips
// (tile shards) and a few cloth scraps. Plain ballistic arcs.
export const ClipBurst: React.FC<{ p: V3; k: number }> = ({ p, k }) => {
  if (k < 0 || k > 34) return null;
  const t = k / 30;
  const flash = k < 4 ? [1, 0.7, 0.4, 0.15][Math.floor(k)] : 0;
  return (
    <group>
      {flash > 0 ? (
        <>
          <Glow position={p} size={1.6} color="#FFFFFF" opacity={flash} />
          <Glow position={p} size={2.6} color="#C8A8FF" opacity={flash * 0.6} />
        </>
      ) : null}
      {[0, 1, 2].map((i) => {
        const v: V3 = [-1.6 - rand(i * 5) * 1.4, 2.6 + rand(i * 7) * 1.6, (rand(i * 3) - 0.3) * 2.2];
        const y = 0.0 + v[1] * t - 4.9 * t * t;
        const q: V3 = [p[0] + v[0] * t, Math.max(0.04 - p[1], y) + p[1], p[2] + v[2] * t];
        const s = 0.07 + rand(i * 11) * 0.04;
        return (
          <mesh key={i} position={q} rotation={[k * 0.5 + i, k * 0.7, i]} castShadow>
            <dodecahedronGeometry args={[s, 0]} />
            <meshStandardMaterial color={i === 1 ? "#8A5A50" : "#7A7280"} flatShading />
          </mesh>
        );
      })}
      {[0, 1, 2, 3].map((i) => {
        const v: V3 = [-0.8 - rand(i * 13) * 0.8, 1.2 + rand(i * 17) * 0.8, (rand(i * 19) - 0.5) * 1.2];
        const q: V3 = [p[0] + v[0] * t, p[1] + v[1] * t - 2.2 * t * t, p[2] + v[2] * t];
        return (
          <mesh key={`c${i}`} position={q} rotation={[k * 0.3 + i, i * 2, k * 0.4]}>
            <planeGeometry args={[0.07, 0.05]} />
            <meshStandardMaterial color="#D8282C" side={2} transparent opacity={Math.max(0, 1 - t * 0.9)} />
          </mesh>
        );
      })}
    </group>
  );
};

// project a world point to 1080x1920 screen space for 2D emotes
const camObj = new PerspectiveCamera(40, 1080 / 1920, 0.1, 400);
const tmp = new Vector3();
export const project = (cam: Cam, w: V3): [number, number, boolean] => {
  camObj.fov = cam.fov;
  camObj.position.set(...(cam.p as V3));
  camObj.up.set(0, 1, 0);
  camObj.lookAt(...(cam.t as V3));
  if (cam.roll) camObj.rotateZ(cam.roll);
  camObj.updateProjectionMatrix();
  camObj.updateMatrixWorld();
  tmp.set(...w).project(camObj);
  return [(tmp.x * 0.5 + 0.5) * 1080, (1 - (tmp.y * 0.5 + 0.5)) * 1920, tmp.z < 1];
};

// Polystick-style comic emotes ("!", "?!", sweat drop), popping in.
export const Emote: React.FC<{ x: number; y: number; kind: "!" | "?!" | "sweat"; k: number; size?: number }> = ({ x, y, kind, k, size = 1 }) => {
  if (k < 0 || k > 1) return null;
  const s = (k < 0.15 ? k / 0.15 : 1) * (1 + Math.max(0, 0.15 - Math.abs(k - 0.15)) * 2) * size;
  const o = k > 0.85 ? (1 - k) / 0.15 : 1;
  if (kind === "sweat")
    return (
      <div style={{ position: "absolute", left: x, top: y + k * 26, transform: `translate(-50%,-50%) scale(${s})`, opacity: o }}>
        <svg width="56" height="80" viewBox="0 0 56 80">
          <path d="M28 4 C 38 26 52 40 52 54 A 24 24 0 0 1 4 54 C 4 40 18 26 28 4 Z" fill="#7AD4FF" stroke="#0B0B10" strokeWidth="5" />
          <ellipse cx="20" cy="52" rx="5" ry="9" fill="#FFFFFF" opacity="0.8" />
        </svg>
      </div>
    );
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%,-100%) scale(${s}) rotate(${kind === "!" ? 8 : -6}deg)`,
        opacity: o,
        fontFamily: "Anton",
        fontSize: 120,
        lineHeight: 1,
        color: kind === "!" ? "#FFE14A" : "#FF5A4A",
        WebkitTextStroke: "10px #0B0B10",
        paintOrder: "stroke fill",
        textShadow: "0 6px 0 rgba(0,0,0,0.35)",
      }}
    >
      {kind}
    </div>
  );
};
