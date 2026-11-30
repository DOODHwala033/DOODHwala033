import { useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { exchange, stance } from "./combat";
import { Gojo } from "../Ep42/cast";
import { alive } from "./motion";
import { Stage42 } from "../Ep42/stage";
import { LOOK } from "../Ep42/stage";

export const combatLabSchema = z.object({});
const BEATS = [
  { at: 20, attacker: "a" as const, dir: 1 as const, reach: 0.9, windup: 10 },
  { at: 42, attacker: "b" as const, mirror: true, dir: -1 as const, reach: 1, windup: 12, heavy: 1.3 },
  { at: 66, attacker: "a" as const, mirror: true, dir: 1 as const, reach: 1, windup: 11 },
];
export const CombatLab: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const baseA = { ...stance("r"), ...alive(t) };
  const baseB = { ...stance("l"), ...alive(t + 3) };
  const { a, b } = exchange(f, BEATS, baseA, baseB);
  return (
    <Stage42 cam={{ p: [0.9, 1.35, 4.3], t: [0, 1.05, 0], fov: 42 }} t={t} look={LOOK.void}>
      <group position={[-0.65, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <Gojo pose={a} uniform="#232A4A" />
      </group>
      <group position={[0.65, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <Gojo pose={b} uniform="#6B1E22" />
      </group>
    </Stage42>
  );
};
