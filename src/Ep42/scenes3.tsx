import { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import type { Pose } from "../InkMan/BaseCharacter";
import { alive, over } from "../InkMan/motion";
import { Glow } from "../WheelBattle2/fx";
import { Gojo, POSE } from "./cast";
import { add, C, camLerp, lerp, seg, useScene } from "./common";
import { Card3D, cardTex, Orb, PrisonCube, PurpleSphere } from "./elements";
import { ABChip, FlashFrame, KeyCaption, VerdictBanner } from "./hud";
import { rand, Root, springStep, V3 } from "./physics";
import { GojoTails, hairLag, physPose } from "./rig";
import { LOOK, Stage42 } from "./stage";
import { HIT_ENDS, FPS, CUTS } from "./timing";

const live = (ff: number, p: Pose) => over(alive(ff / 30), p);

// ============================================================ SCENE 7 · THE VERDICT
const CUBE_P: V3 = [-0.95, 0, -0.4];
const CARDS_P: V3 = [0.8, 0.45, 0.1];
const CARD_DEFS = [
  ["DENJI", "LOVE IT TO DEATH", "#FF6F9C", "♥"],
  ["SOUL", "NEVER PROVEN", "#7FD0FF", "⚔"],
  ["VOID", "STILL DAMAGE", "#B07CFF", "◉"],
  ["PRIME MINISTER", "CHANGES NOTHING", "#FFC94A", "✒"],
  ["HOLLOW PURPLE", "BILLED ANYWAY", "#9A6CFF", "●"],
] as const;
export const Scene7: React.FC = () => {
  const { f, t, h, len } = useScene(6);
  const gam = h("gambles");
  const cont = h("containment");
  const blackAt = Math.round(HIT_ENDS.containment * FPS) - CUTS[6] + 6;
  const maps = useMemo(
    () => CARD_DEFS.map(([a, b, c, d]) => cardTex(a, b, c, d)),
    [],
  );
  const gPoseAt = (q: number) =>
    live(q, { ...POSE.pockets, headYaw: -0.55, headPitch: 0.12 });
  const g = physPose(f, gPoseAt);
  const gp: V3 = [0.05, 0, -1.5];
  const gRoot = (): Root => ({ p: gp, yaw: -0.35 });
  // static wide, slow push that stops dead on "containment?"
  const fp = Math.min(f, cont);
  const cam = camLerp(
    C([0, 1.55, 8.4], [0, 1.0, -0.4], 42),
    C([0, 1.45, 6.4], [-0.3, 1.0, -0.4], 42),
    fp / Math.max(1, cont),
  );
  const ring = springStep(f, h("clean"), 1.4, 0.55);
  const eyeOpen = springStep(f, cont, 2.2, 0.7);
  if (f >= blackAt) return <AbsoluteFill style={{ background: "#000" }} />;
  return (
    <Stage42
      cam={cam}
      t={t}
      look={LOOK.void}
      overlay={
        <>
          <VerdictBanner at={h("verdict")} />
          <KeyCaption
            text="ONLY CLEAN WIN"
            at={h("clean")}
            until={h("victory")}
            gold="CLEAN"
          />
          <KeyCaption
            text="VICTORY OR CONTAINMENT?"
            at={h("victory")}
            until={len}
            gold="CONTAINMENT?"
          />
        </>
      }
    >
      <group
        position={CUBE_P}
        scale={[0.62, 0.62, 0.62]}
        rotation={[0, 0.35, 0]}
      >
        <PrisonCube
          blink={(fi, i) =>
            fi === 5 && i === 0 ? (Math.sin(t * 0.9) > 0.92 ? 1 : 0) : 1
          }
          bigEye={eyeOpen}
        />
      </group>
      {/* gold ring closing around the cube */}
      {ring > 0 ? (
        <group position={add(CUBE_P, [0, 0.06, 0])}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[lerp(2.6, 1.15, ring), 0.03, 10, 64]} />
            <meshBasicMaterial color="#FFC94A" toneMapped={false} />
          </mesh>
          <Glow
            position={[0, 0.2, 0]}
            size={2.4}
            color="#FFC94A"
            opacity={0.25 * Math.min(1, ring)}
          />
        </group>
      ) : null}
      {/* five loophole cards fanned like a gambler's hand; burn in sequence */}
      <group position={CARDS_P} rotation={[0, -0.3, 0]} scale={[1.15, 1.15, 1.15]}>
        {maps.map((m, i) => {
          const a = (i - 2) * 0.26;
          const burn = seg(f, gam + i * 7, gam + i * 7 + 26);
          return (
            <group key={i} rotation={[0, 0, -a]}>
              <group position={[0, 0.75, i * 0.01]}>
                <Card3D map={m} t={t} burn={burn} w={0.62} h={0.92} />
                {/* smouldering edge before they ignite */}
                {burn === 0 ? (
                  <Glow
                    position={[0, -0.44, 0.02]}
                    size={0.2 + rand(i) * 0.1}
                    color="#FF7A2A"
                    opacity={0.25 + 0.15 * Math.sin(t * 5 + i)}
                  />
                ) : null}
              </group>
            </group>
          );
        })}
      </group>
      <group position={gp} rotation={[0, gRoot().yaw, 0]}>
        <Gojo pose={g.pose} hair={hairLag(g.track)} face={{ mouth: "line" }} />
      </group>
      <GojoTails f={f} track={g.track} root={gRoot} />
      <pointLight
        position={add(CUBE_P, [0, 1.5, 1.2])}
        intensity={eyeOpen * 4}
        distance={4}
        color="#5AD8FF"
      />
    </Stage42>
  );
};

// ============================================================ SCENE 8 · THE VOTE
// two giant cards fly in and collide in the centre: springs + a contact
// constraint with restitution, so they bump and settle side by side
const simCards = (f: number, at: number) => {
  let xa = -3.2;
  let xb = 3.2;
  let va = 0;
  let vb = 0;
  const half = 0.5;
  const dt = 1 / 60;
  const w = 2 * Math.PI * 1.9;
  const z = 0.35;
  for (let i = 0; i < Math.max(0, (f - at) * 2); i++) {
    va += (w * w * (-0.56 - xa) - 2 * z * w * va) * dt;
    vb += (w * w * (0.56 - xb) - 2 * z * w * vb) * dt;
    xa += va * dt;
    xb += vb * dt;
    if (xb - xa < 2 * half) {
      const mid = (xa + xb) / 2;
      xa = mid - half;
      xb = mid + half;
      if (va > vb) {
        // equal masses, restitution e
        const e = 0.35;
        const vm = (va + vb) / 2;
        const dv = (va - vb) / 2;
        va = vm - e * dv;
        vb = vm + e * dv;
      }
    }
  }
  return f < at ? [-3.2, 3.2] : [xa, xb];
};
export const Scene8: React.FC = () => {
  const { f, t, h } = useScene(7);
  const at = Math.max(0, h("vote") - 2);
  const [xa, xb] = simCards(f, at);
  const mapA = useMemo(
    () => cardTex("PRISON REALM", "OPTION A", "#FFC94A", "▣"),
    [],
  );
  const mapB = useMemo(
    () => cardTex("HOLLOW PURPLE", "OPTION B", "#9A6CFF", "◍"),
    [],
  );
  const pa = h("prA");
  const pb = h("hpB");
  const pulse = (p: number) =>
    f >= p ? 1 + 0.1 * Math.exp(-(f - p) * 0.22) * Math.cos((f - p) * 0.7) : 1;
  // idle bob like a fighting-game select screen (matches the cube blink rhythm)
  const bob = (ph: number) => Math.sin(t * 2.2 + ph) * 0.03;
  return (
    <Stage42
      cam={C([0, 1.3, 5.3], [0, 1.2, 0], 42)}
      t={t}
      look={LOOK.void}
      floor={false}
      overlay={
        <>
          <FlashFrame at={pa} len={1} color="#FFC94A" peak={0.35} />
          <FlashFrame at={pb} len={1} color="#9A6CFF" peak={0.35} />
          <ABChip
            label="A"
            name="PRISON REALM"
            color="#FFC94A"
            x={300}
            at={pa}
            pulseAt={pa}
          />
          <ABChip
            label="B"
            name="HOLLOW PURPLE"
            color="#9A6CFF"
            x={780}
            at={pb}
            pulseAt={pb}
          />
          <KeyCaption text="VOTE A / B" at={h("vote")} until={pa} gold="A" />
        </>
      }
    >
      <group
        position={[xa, 1.25 + bob(0), 0]}
        rotation={[0, 0.12, (xa + 0.56) * -0.15]}
        scale={[pulse(pa), pulse(pa), 1]}
      >
        <Card3D map={mapA} t={t} w={0.98} h={1.45} glowColor="#FFC94A" />
        <group
          position={[0, 0.2, 0.25]}
          scale={[0.12, 0.12, 0.12]}
          rotation={[0.3, t * 0.8, 0]}
        >
          <PrisonCube />
        </group>
      </group>
      <group
        position={[xb, 1.25 + bob(Math.PI), 0]}
        rotation={[0, -0.12, (xb - 0.56) * -0.15]}
        scale={[pulse(pb), pulse(pb), 1]}
      >
        <Card3D map={mapB} t={t} w={0.98} h={1.45} glowColor="#9A6CFF" />
        <group position={[0, 0.35, 0.3]}>
          <PurpleSphere r={0.16} t={t} />
        </group>
        <group position={[-0.25, 0.35, 0.3]}>
          <Orb color="#FF3A4A" r={0.04} t={t} power={0.3} />
        </group>
      </group>
      {Array.from({ length: 24 }, (_, i) => {
        const u = (t * 0.25 + rand(i)) % 1;
        return (
          <Glow
            key={i}
            position={[(rand(i + 1) - 0.5) * 4, u * 3, -1.5]}
            size={0.06}
            color={i % 2 ? "#FFC94A" : "#9A6CFF"}
            opacity={Math.sin(u * Math.PI) * 0.8}
          />
        );
      })}
    </Stage42>
  );
};
