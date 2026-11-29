import { useCurrentFrame } from "remotion";
import { z } from "zod";
import type { Pose } from "../InkMan/BaseCharacter";
import { alive, keys, over } from "../InkMan/motion";
import { Citizen, Denji, Gojo, Heart, Makima, POSE } from "./cast";
import {
  Brain,
  cardTex,
  Card3D,
  ContractScroll,
  Orb,
  PrisonCube,
  PurpleSphere,
  SoulKatana,
  Threads,
} from "./elements";
import { Root } from "./physics";
import { GojoTails, hairLag, MakimaBraid, physPose } from "./rig";
import { LOOK, Stage42 } from "./stage";
import { useMemo } from "react";

export const ep42LabSchema = z.object({ view: z.string() });

export const Ep42Lab: React.FC<z.infer<typeof ep42LabSchema>> = ({ view }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  // Makima turns her head and shifts weight at frame 20 -> the braid swings
  const mPose = (ff: number): Pose =>
    keys(ff, [
      { f: 0, pose: over(alive(ff / 30), POSE.behind) },
      {
        f: 20,
        pose: over(alive(ff / 30), {
          ...POSE.behind,
          headYaw: 0.7,
          spineTwist: 0.35,
          hipShift: 0.05,
        }),
      },
      {
        f: 50,
        pose: over(alive(ff / 30), {
          ...POSE.behind,
          headYaw: -0.3,
          spineTwist: -0.2,
        }),
      },
    ]);
  const gPose = (ff: number): Pose =>
    keys(ff, [
      { f: 0, pose: over(alive(ff / 30), POSE.pockets) },
      { f: 25, pose: over(alive(ff / 30), POSE.twoFinger) },
    ]);
  const m = physPose(f, mPose);
  const g = physPose(f, gPose);
  const mRoot = (): Root => ({ p: [0, 0, 0], yaw: 0 });
  const gRoot = (): Root => ({ p: [-1.1, 0, 0], yaw: 0.2 });
  const cardA = useMemo(
    () => cardTex("PRISON REALM", "A", "#FFC94A", "⬛"),
    [],
  );
  if (view === "elements")
    return (
      <Stage42
        cam={{ p: [0, 1.6, 5.2], t: [0, 1.2, 0], fov: 46 }}
        t={t}
        look={LOOK.void}
      >
        <group position={[-0.9, 2.2, 0]}>
          <SoulKatana t={t} />
        </group>
        <group position={[0.6, 2.4, 0]}>
          <Orb color="#FF3A4A" r={0.16} t={t} />
        </group>
        <group position={[1.2, 2.4, 0]}>
          <Orb color="#3A7AFF" r={0.16} t={t} />
        </group>
        <group position={[0.8, 1.4, 0]}>
          <PurpleSphere r={0.32} t={t} />
        </group>
        <group position={[-0.8, 1.2, 0]} scale={[0.7, 0.7, 0.7]}>
          <Brain t={t} />
        </group>
        <group position={[0, 0.3, 1.2]} rotation={[0.5, 0, 0]}>
          <ContractScroll t={t} ecg={1} />
        </group>
        <Threads
          from={[0, 0.3, 1.2]}
          to={[
            [-1.5, 0, -1],
            [1.5, 0, -1],
          ]}
          t={t}
        />
        <group position={[1.4, 0.2, 1]}>
          <Card3D map={cardA} t={t} burn={0.35} />
        </group>
        <group position={[-1.5, 0, -0.5]}>
          <Citizen t={t} seed={1} />
        </group>
        <group position={[-0.2, 2.8, 0]}>
          <Heart s={0.12} />
        </group>
      </Stage42>
    );
  if (view === "cube")
    return (
      <Stage42
        cam={{ p: [2.6, 2.4, 5.4], t: [0, 1.1, 0], fov: 44 }}
        t={t}
        look={LOOK.void}
      >
        <PrisonCube
          open={{ top: 1.3, left: 0.0, right: 0.6, front: 0.9 }}
          blink={(fi, i) => ((fi + i) % 3 === 0 ? 0.9 : 0)}
        />
        <group position={[0, 0.2, 0]}>
          <Makima pose={over(alive(t), POSE.behind)} face={{ blink: 0.85 }} />
        </group>
      </Stage42>
    );
  const back = view === "back";
  return (
    <Stage42
      cam={{
        p: back ? [1.6, 1.6, -3.0] : [0, 1.3, 7.2],
        t: [0, 1.0, 0],
        fov: back ? 36 : 46,
      }}
      t={t}
      look={LOOK.void}
    >
      <group rotation={[0, mRoot().yaw, 0]}>
        <Makima pose={m.pose} />
      </group>
      <MakimaBraid f={f} track={m.track} root={mRoot} />
      <group position={[-1.1, 0, 0]} rotation={[0, gRoot().yaw, 0]}>
        <Gojo pose={g.pose} hair={hairLag(g.track)} />
      </group>
      <GojoTails f={f} track={g.track} root={gRoot} />
      <group position={[1.1, 0, 0]} rotation={[0, -0.2, 0]}>
        <Denji pose={over(alive(t), POSE.denji)} />
      </group>
    </Stage42>
  );
};
