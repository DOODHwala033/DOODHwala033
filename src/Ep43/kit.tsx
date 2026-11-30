import { useCurrentFrame, useVideoConfig } from "remotion";
import type { Pose } from "../InkMan/BaseCharacter";
import { Civilian } from "../InkMan/ep/cast";
import { alive, over } from "../InkMan/motion";
import { ShrineBuilding } from "../EP41/Shrine";
import { Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "../Ep42/physics";
import { CUTS, FPS, HITS } from "./timing";

export const useScene = (index: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = CUTS[index];
  const len = CUTS[index + 1] - CUTS[index];
  const h = (key: string) => Math.round(HITS[key] * FPS) - start;
  return { f, t: f / fps, k: f / len, len, h, start };
};
export const live = (ff: number, p: Pose) => over(alive(ff / 30), p);
// "everything unnaturally still": a pose with no idle at all
export const still = (p: Pose): Pose => ({ ground: true, ...p });

// the Malevolent Shrine at city scale, with the red sure-hit glow pulse
export const SHRINE_S = 2.5;
export const ShrineBig: React.FC<{
  t: number;
  pulse?: number;
  pos?: V3;
  rotY?: number;
}> = ({ t, pulse = 0, pos = [0, 0, 0], rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <group scale={[SHRINE_S, SHRINE_S, SHRINE_S]}>
      <ShrineBuilding t={t} mouth={0.6} />
    </group>
    <pointLight
      position={[0, 14, 10]}
      color="#FF3A3A"
      intensity={40 + pulse * 140}
      distance={90}
    />
    <Glow
      position={[0, 12, 6]}
      size={30 + pulse * 18}
      color="#FF3A3A"
      opacity={0.18 + pulse * 0.35}
    />
  </group>
);
// Sukuna's place on the Shrine steps (world, with the Shrine at the origin)
export const SUKUNA_STEP: V3 = [0, 6.9, 6.2];

// a crowd of chibi civilians (6-10 unique bodies, muted colours); they are
// scale and stakes, never centre-frame
export const CROWD_N = 18;
export const crowdAt = (
  center: V3,
  n = CROWD_N,
  spread = 7,
): { p: V3; yaw: number; i: number }[] =>
  Array.from({ length: n }, (_, i) => ({
    p: [
      center[0] + (rand(i * 3 + 1) - 0.5) * spread * 2,
      0,
      center[2] + (rand(i * 3 + 2) - 0.5) * spread,
    ] as V3,
    yaw: (rand(i * 3 + 5) - 0.5) * 1.6,
    i,
  }));
export const Crowd: React.FC<{
  center: V3;
  t: number;
  n?: number;
  spread?: number;
  speed?: number; // 0 = frozen, 0.1 = time dilation, 1 = alive
  look?: (i: number) => number; // extra head yaw (panic turn)
  face?: (i: number) => object;
}> = ({ center, t, n = CROWD_N, spread = 7, speed = 1, look, face }) => (
  <group>
    {crowdAt(center, n, spread).map(({ p, yaw, i }) => (
      <group key={i} position={p} rotation={[0, yaw, 0]}>
        <Civilian
          i={i}
          pose={over(alive(t * speed + i * 1.7), {
            ground: true,
            headYaw: look ? look(i) : 0,
          })}
          face={face ? { lid: 0.18, mouth: "line", ...face(i) } : undefined}
        />
      </group>
    ))}
  </group>
);

// two-segment cloth lag from a simulated pose track: the skirt/sash tip
// follows the root 3 frames late; `wind` is a visible force (shockwave/warp)
export const clothLag = (
  track: Pose[],
  wind: [number, number] = [0, 0],
): { cloth: [number, number]; sash: [number, number] } => {
  const n = track.length;
  const a = track[n - 1];
  const b = track[Math.max(0, n - 7)];
  const dl = (a.lean ?? 0) - (b.lean ?? 0);
  const ds = (a.hipShift ?? 0) - (b.hipShift ?? 0);
  const dr = (a.hipRoll ?? 0) - (b.hipRoll ?? 0);
  const cloth: [number, number] = [
    -dl * 1.6 + wind[0] * 0.25,
    ds * 3 + dr * 1.2 + wind[1] * 0.25,
  ];
  return { cloth, sash: [cloth[0] * 1.8 + 0.05, cloth[1] * 1.8] };
};
