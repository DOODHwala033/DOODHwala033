import { useLayoutEffect, useMemo, useRef } from "react";
import { AdditiveBlending, Group, Material, Mesh, Plane, Vector3 } from "three";
import { Recolor } from "../Ep42/common";
import { rand, V3 } from "../Ep42/physics";
import { Glow } from "../WheelBattle2/fx";

const ADD = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  toneMapped: false,
} as const;

// clip everything inside on one side of a WORLD plane (n·x + c > 0 is kept)
export const ClipPlane: React.FC<{ n: V3; c: number; children: React.ReactNode }> = ({ n, c, children }) => {
  const ref = useRef<Group>(null);
  const plane = useMemo(() => new Plane(new Vector3(), 0), []);
  plane.normal.set(...n).normalize();
  plane.constant = c;
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        const mats = (Array.isArray(m.material) ? m.material : [m.material]) as Material[];
        mats.forEach((mm) => {
          mm.clippingPlanes = [plane];
        });
      }
    });
  });
  return <group ref={ref}>{children}</group>;
};

// A swap afterimage: the body as it was on the snap frame, 30% pale violet,
// fading over its life. When a slash cuts it, it splits along the cut plane:
// the top half slides off along the slash, the bottom slumps, both dissolve.
export const Ghost: React.FC<{
  p: V3;
  yaw: number;
  k: number; // 0..1 through its life
  cutK?: number | null; // 0..1 after the cut, null = not cut
  cutDir?: [number, number];
  body: React.ReactNode;
}> = ({ p, yaw, k, cutK = null, cutDir = [1, 0], body }) => {
  const op = 0.3 * (1 - k);
  if (op <= 0.005) return null;
  const inner = (
    <group position={p} rotation={[0, yaw, 0]}>
      {body}
    </group>
  );
  if (cutK === null)
    return (
      <Recolor color="#C8B8FF" opacity={op} additive>
        {inner}
      </Recolor>
    );
  // cut plane through the chest, tilted along the slash
  const y0 = 1.12;
  const tilt = 0.28;
  const n: V3 = [-cutDir[0] * tilt, 1, -cutDir[1] * tilt];
  const slide = cutK * 0.45;
  const top: V3 = [cutDir[0] * slide, 0.05 + cutK * 0.18, cutDir[1] * slide];
  const bot: V3 = [0, -cutK * 0.25, 0];
  const c0 = (o: V3) => -(n[0] * (p[0] + o[0]) + n[1] * (y0 + o[1]) + n[2] * (p[2] + o[2])) / Math.hypot(...n);
  const o2 = 0.28 * (1 - cutK);
  return (
    <group>
      <group position={top}>
        <ClipPlane n={n} c={c0(top)}>
          <Recolor color="#E8E0FF" opacity={o2} additive>
            {inner}
          </Recolor>
        </ClipPlane>
      </group>
      <group position={bot}>
        <ClipPlane n={[-n[0], -n[1], -n[2]]} c={-c0(bot)}>
          <Recolor color="#C8B8FF" opacity={o2} additive>
            {inner}
          </Recolor>
        </ClipPlane>
      </group>
      {/* the cut line itself glows for a beat */}
      {cutK < 0.4 ? <Glow position={[p[0], y0, p[2]]} size={0.7 * (1 - cutK * 2)} color="#FFFFFF" opacity={0.45} /> : null}
      {/* dissolve motes */}
      {Array.from({ length: 14 }, (_, i) => {
        const a = rand(i * 7) * Math.PI * 2;
        const r = 0.15 + cutK * (0.3 + rand(i) * 0.5);
        return (
          <mesh key={i} position={[p[0] + Math.cos(a) * r, y0 - 0.5 + rand(i * 3) * 1.1 + cutK * 0.4, p[2] + Math.sin(a) * r * 0.6]}>
            <boxGeometry args={[0.03, 0.03, 0.03]} />
            <meshBasicMaterial color="#D8CCFF" opacity={0.8 * (1 - cutK)} {...ADD} />
          </mesh>
        );
      })}
    </group>
  );
};

// Sukuna's slash: a white crescent that travels from his hand to its target,
// then a 3-frame streak at the target (the cut). `k` = frames since start.
export const SlashArc: React.FC<{
  from: V3;
  to: V3;
  f: number;
  at: number;
  travel: number;
  frozenK?: boolean;
}> = ({ from, to, f, at, travel }) => {
  if (f < at - travel || f > at + 2) return null;
  const dx = to[0] - from[0];
  const dz = to[2] - from[2];
  const yaw = Math.atan2(dx, dz);
  if (f < at) {
    const k = (f - (at - travel)) / travel;
    const p: V3 = [from[0] + dx * k, from[1] + (to[1] - from[1]) * k, from[2] + dz * k];
    const r = 0.42 + k * 0.18;
    return (
      <group position={p} rotation={[0, yaw, 0]}>
        <group rotation={[0, 0, 0.32]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -r]}>
            <ringGeometry args={[r * 0.88, r, 40, 1, Math.PI * 0.08, Math.PI * 0.84]} />
            <meshBasicMaterial color="#FFFFFF" {...ADD} side={2} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -r]}>
            <ringGeometry args={[r * 0.7, r * 1.05, 40, 1, Math.PI * 0.05, Math.PI * 0.9]} />
            <meshBasicMaterial color="#FF9AA8" opacity={0.35} {...ADD} side={2} />
          </mesh>
          {/* speed trail behind the crescent */}
          <mesh position={[0, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[r * 1.6, 1.0]} />
            <meshBasicMaterial color="#FFD0D8" opacity={0.18} {...ADD} side={2} />
          </mesh>
        </group>
        <Glow position={[0, 0, 0]} size={1.3} color="#FFE0E8" opacity={0.5} />
      </group>
    );
  }
  // the cut: 3 frames, white, wide, through the target
  const o = [1, 0.6, 0.3][f - at];
  return (
    <group position={to} rotation={[0, yaw, 0]}>
      <group rotation={[0, 0, 0.32]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.55]}>
          <ringGeometry args={[0.62, 0.7, 48, 1, -Math.PI * 0.1, Math.PI * 1.2]} />
          <meshBasicMaterial color="#FFFFFF" opacity={o} {...ADD} side={2} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.55]}>
          <ringGeometry args={[0.5, 0.82, 48, 1, -Math.PI * 0.1, Math.PI * 1.2]} />
          <meshBasicMaterial color="#FFB0C0" opacity={o * 0.4} {...ADD} side={2} />
        </mesh>
      </group>
      <Glow position={[0, 0, 0]} size={2.2} color="#FFFFFF" opacity={o * 0.7} />
    </group>
  );
};

// block contact: radial spark streaks + a hot flash
export const Sparks: React.FC<{ p: V3; k: number; seed: number }> = ({ p, k, seed }) => {
  if (k < 0 || k > 8) return null;
  const u = k / 8;
  return (
    <group position={p}>
      <Glow position={[0, 0, 0]} size={(1 - u) * 1.6 + 0.2} color="#FFE8A0" opacity={1 - u} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = rand(seed * 31 + i) * Math.PI * 2;
        const e = (rand(seed * 17 + i) - 0.3) * 1.2;
        const d = 0.08 + u * (0.35 + rand(i + seed) * 0.4);
        const dir: V3 = [Math.cos(a) * Math.cos(e), Math.sin(e) - u * u * 0.4, Math.sin(a) * Math.cos(e)];
        return (
          <mesh key={i} position={[dir[0] * d, dir[1] * d, dir[2] * d]} rotation={[0, -a, e]}>
            <boxGeometry args={[0.09 * (1 - u) + 0.02, 0.012, 0.012]} />
            <meshBasicMaterial color={i % 3 ? "#FFD060" : "#FFFFFF"} opacity={1 - u} {...ADD} />
          </mesh>
        );
      })}
    </group>
  );
};

// the swap itself: a violet pop at both ends (2 frames) + a ground ring
export const SwapPop: React.FC<{ p: V3; k: number }> = ({ p, k }) => {
  if (k < 0 || k > 6) return null;
  const u = k / 6;
  return (
    <group position={p}>
      <Glow position={[0, 1.0, 0]} size={k < 2 ? 1.3 : 1.3 * (1 - u)} color="#B080FF" opacity={k < 2 ? 0.55 : 0.3 * (1 - u)} />
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2 + u * 0.7, 0.26 + u * 0.75, 40]} />
        <meshBasicMaterial color="#C8A0FF" opacity={0.9 * (1 - u)} {...ADD} side={2} />
      </mesh>
      {k < 2 ? (
        <mesh position={[0, 1.0, 0]}>
          <cylinderGeometry args={[0.26, 0.3, 2.0, 20, 1, true]} />
          <meshBasicMaterial color="#C8A8FF" opacity={0.14} {...ADD} side={2} />
        </mesh>
      ) : null}
    </group>
  );
};

// cursed-energy marker dot that floats over a fighter (S3)
export const MarkerDot: React.FC<{ p: V3; color: string; t: number; on: number }> = ({ p, color, t, on }) =>
  on <= 0 ? null : (
    <group position={[p[0], 2.25 + Math.sin(t * 6) * 0.03, p[2]]}>
      <mesh>
        <sphereGeometry args={[0.07 * on, 16, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <Glow position={[0, 0, 0]} size={0.7 * on} color={color} opacity={0.8} />
    </group>
  );

// Sukuna's charging slash, held in the hand: a crescent that grows + trembles
export const ChargeFx: React.FC<{ k: number; f: number }> = ({ k, f }) =>
  k <= 0 ? null : (
    <group position={[0, -0.08, 0.02]}>
      <Glow position={[0, 0, 0]} size={0.4 + k * 1.4 + Math.sin(f * 1.7) * 0.08 * k} color="#FF8090" opacity={0.5 + k * 0.4} />
      <Glow position={[0, 0, 0]} size={0.2 + k * 0.5} color="#FFFFFF" opacity={0.9} />
      <mesh rotation={[0, (f * 0.35) % (Math.PI * 2), 0.3]}>
        <ringGeometry args={[0.1 + k * 0.12, 0.12 + k * 0.15, 32, 1, 0, Math.PI * (0.6 + k * 0.6)]} />
        <meshBasicMaterial color="#FFFFFF" opacity={0.6 + k * 0.4} {...ADD} side={2} />
      </mesh>
    </group>
  );

// the vibraslap ring: a small shock ring at the right hand on each snap
export const SnapRing: React.FC<{ k: number }> = ({ k }) =>
  k < 0 || k > 5 ? null : (
    <group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.05 + k * 0.06, 0.07 + k * 0.065, 32]} />
        <meshBasicMaterial color="#FFE8B0" opacity={1 - k / 5} {...ADD} side={2} />
      </mesh>
      <Glow position={[0, 0, 0]} size={0.5 * (1 - k / 5)} color="#FFF0C8" opacity={0.8} />
    </group>
  );
