import { useLayoutEffect, useMemo, useRef } from "react";
import { Group, Material, Mesh, Plane, Vector3 } from "three";
import type { Pose } from "../InkMan/BaseCharacter";
import { Civilian } from "../InkMan/ep/cast";
import { keys } from "../InkMan/motion";
import { DustBurst, Glow } from "../WheelBattle2/fx";
import { Gojo, POSE } from "../Ep42/cast";
import { add, C, camLerp, ease3, lerp, Recolor, seg, sm } from "../Ep42/common";
import { FlashFrame } from "../Ep42/hud";
import { Root, shakeAt, V3 } from "../Ep42/physics";
import { GojoTails, hairLag, physPose } from "../Ep42/rig";
import { Sukuna, SUKUNA_POSE } from "./cast";
import {
  BarrierDome,
  ClipBelow,
  CutBuilding,
  RedField,
  Seam,
  severed,
  ShockRing,
  SlashLine,
  VoidSphere,
} from "./fx";
import { OnScreen, Timer } from "./hud";
import { clothLag, Crowd, live, ShrineBig, SUKUNA_STEP, useScene } from "./kit";
import { City, LOOK, Plaza, Stage43 } from "./world";

export const NAVY = "#232A4A";

// ============================================================ SCENE 1 · THE HOOK
const SHRINE1: V3 = [45, 0, -80];
export const Scene1: React.FC = () => {
  const { f, t, h, len } = useScene(0);
  const sk = h("sukunas");
  const less = h("less");
  const save = h("save");
  // everything unnaturally still: no idle; the only motion is a slight head tilt
  const gPoseAt = (q: number): Pose =>
    keys(q, [
      { f: 0, pose: { ...POSE.pockets, ground: true } },
      { f: save, pose: { ...POSE.pockets, ground: true } },
      {
        f: save + 10,
        pose: {
          ...POSE.pockets,
          ground: true,
          headRoll: 0.09,
          headPitch: 0.03,
        },
      },
    ]);
  const g = physPose(f, gPoseAt);
  const whip = ease3(seg(f, sk - 1, sk + 6));
  const ecu = C([0, 1.63, 0.66], [0, 1.6, 0], 40);
  const toShrine = C([0.4, 1.8, 0.9], add(SHRINE1, [0, 16, 0]), 40);
  let cam = camLerp(ecu, toShrine, whip);
  const zoom = ease3(seg(f, less, less + 5));
  if (f >= less) cam = { ...cam, fov: lerp(40, 30, zoom) };
  // the Shrine slams into frame: accelerating drop, one heavy bounce, dust
  const landF = sk + 6;
  const dropK = seg(f, sk, landF);
  const sy =
    f < landF
      ? 70 * (1 - dropK * dropK)
      : 2.2 *
        Math.abs(Math.sin((f - landF) * 0.5)) *
        Math.exp(-(f - landF) * 0.35);
  const sh = shakeAt(f, [landF], 0.12, 9);
  const pulse = f >= h("domain1") ? Math.exp(-(f - h("domain1")) * 0.12) : 0;
  return (
    <Stage43
      cam={{ ...cam, p: add(cam.p as V3, sh) }}
      t={t}
      look={LOOK.day}
      filter={
        whip > 0.05 && whip < 0.95
          ? `blur(${Math.sin(whip * Math.PI) * 12}px)`
          : undefined
      }
      shadow={20}
      overlay={
        <>
          <Timer value={0.99 - 0.08 * (f / len)} />
          <OnScreen
            lines={[{ text: "LESS THAN 1 SECOND TO SAVE EVERYONE", at: less }]}
            y={1240}
          />
        </>
      }
    >
      <City />
      <Plaza />
      <group>
        <Gojo
          pose={g.pose}
          hair={hairLag(g.track)}
          uniform={NAVY}
          face={{ mouth: "line" }}
        />
      </group>
      <Glow
        position={[0, 1.7, -0.6]}
        size={2.4 * seg(f, save, save + 8)}
        color="#FFE2B0"
        opacity={0.6}
      />
      {f >= sk ? (
        <group position={[SHRINE1[0], sy, SHRINE1[2]]}>
          <ShrineBig t={t} pulse={pulse} />
        </group>
      ) : null}
      <DustBurst position={SHRINE1} f={f - landF} fps={30} size={14} n={30} />
    </Stage43>
  );
};

// ============================================================ SCENE 2 · THE RANGE
export const Scene2: React.FC = () => {
  const { f, t, h } = useScene(1);
  const closed = h("closed");
  const two = h("two2");
  const sure = h("surehit");
  const level = 26 * seg(f, 1, 13); // ground-up materialise in 12 frames
  // Sukuna on the steps: slow predatory head tilt, kimono settling
  const sPoseAt = (q: number) =>
    keys(q, [
      { f: 0, pose: live(q, { ...SUKUNA_POSE.stand, headRoll: 0 }) },
      {
        f: 40,
        pose: live(q, {
          ...SUKUNA_POSE.stand,
          headRoll: -0.22,
          headPitch: 0.16,
        }),
      },
    ]);
  const s = physPose(f, sPoseAt, { head: [0.9, 0.7] });
  const settle = Math.exp(-f / 30) * Math.cos(f * 0.35);
  const cl = clothLag(s.track, [0.9 * settle, 0.5 * settle]);
  // camera: street-level -> crane-up + pull-back -> rise with the ring edge
  const street = C([14, 2.2, 44], [0, 9, 0], 46);
  const aerial = C([70, 210, 230], [0, 0, 0], 48);
  const ringR = 200 * seg(f, two, two + 45);
  const ride = C(
    [ringR * 0.2 + 60, 230 + ringR * 0.9, 230 + ringR * 0.45],
    [0, 0, 0],
    50,
  );
  let cam = camLerp(street, aerial, ease3(seg(f, closed - 4, two - 2)));
  if (f >= two) cam = camLerp(aerial, ride, sm(seg(f, two, two + 50)));
  const dome =
    f >= closed ? Math.sin(Math.PI * seg(f, closed, closed + 22)) : 0;
  const lock = two + 45;
  return (
    <Stage43
      cam={cam}
      t={t}
      look={LOOK.domain}
      tint={0.4 + 0.4 * seg(f, two, lock)}
      shadow={f < closed ? 30 : 260}
      fogFar={1400}
      shake={f >= lock && f < lock + 8 ? 0.15 : 0}
      overlay={
        <>
          <OnScreen
            lines={[
              { text: "OPEN-BARRIER DOMAIN", at: closed },
              { text: "200-METER RADIUS", at: lock - 2, color: "#FF3B3B" },
            ]}
          />
          <FlashFrame at={lock} len={1} color="#FFD0D0" peak={0.35} />
        </>
      }
    >
      <City />
      <Plaza />
      <ClipBelow level={level}>
        <ShrineBig
          t={t}
          pulse={f >= sure ? Math.exp(-(f - sure) * 0.1) : 0.2}
        />
      </ClipBelow>
      {level >= 26 ? (
        <group position={SUKUNA_STEP}>
          <Sukuna pose={s.pose} cloth={cl.cloth} sash={cl.sash} />
        </group>
      ) : null}
      {/* pressure wave from the materialising Shrine: dust bends outward */}
      <DustBurst position={[0, 0, 0]} f={f - 8} fps={30} size={12} n={30} />
      {/* the barrier that is NOT there: an outline flashes and dissolves */}
      {dome > 0.01 ? (
        <mesh>
          <icosahedronGeometry args={[200, 3]} />
          <meshBasicMaterial
            color="#FFFFFF"
            wireframe
            transparent
            opacity={0.5 * dome}
          />
        </mesh>
      ) : null}
      {/* first slash arc across a rooftop */}
      <CutBuilding
        pos={[78, 0, 26]}
        size={[22, 44, 20]}
        at={sure}
        f={f}
        color="#D8E2EA"
        glass={false}
      />
      <ShockRing r={ringR} />
      {ringR > 0 ? (
        <Glow
          position={[0, 2, 0]}
          size={ringR * 0.6}
          color="#FF3A3A"
          opacity={0.18}
        />
      ) : null}
    </Stage43>
  );
};

// ============================================================ SCENE 3 · THE SLAUGHTER RULE
// keep the part of the subtree on one side of a plane (for Cleave pieces)
const ClipSide: React.FC<{ n: V3; c: number; children: React.ReactNode }> = ({
  n,
  c,
  children,
}) => {
  const ref = useRef<Group>(null);
  const plane = useMemo(
    () => new Plane(new Vector3(...n).normalize(), c),
    [n, c],
  );
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh)
        (
          (Array.isArray(m.material) ? m.material : [m.material]) as Material[]
        ).forEach((mm) => (mm.clippingPlanes = [plane]));
    });
  });
  return <group ref={ref}>{children}</group>;
};
const HERO: V3 = [80, 0, 116];
const CE: V3 = [96, 0, 152];
const CROWD3: V3 = [116, 0, 154];
export const Scene3: React.FC = () => {
  const { f, t, h } = useScene(2);
  const dis = h("dismantle") + 2;
  const clv = h("cleave") + 3;
  const bld = h("buildings");
  const civ = h("civilians3");
  const not = h("nothing");
  // camera: track-slide left -> right, rack to the CE figure, two pulls, stop
  const track = (x: number) => C([x, 2.5, 159], [x + 8, 8.5, HERO[2]], 54);
  let cam = track(lerp(60, 82, seg(f, 0, clv)));
  if (f >= clv - 6)
    cam = camLerp(
      cam,
      C([88, 2.2, 158.5], add(CE, [0, 1.1, 0]), 40),
      ease3(seg(f, clv - 6, clv)),
    );
  if (f >= bld)
    cam = camLerp(
      cam,
      C([88, 2.5, 158.5], [HERO[0] + 2, 8, HERO[2]], 52),
      ease3(seg(f, bld, bld + 6)),
    );
  if (f >= civ)
    cam = camLerp(
      cam,
      C([108, 1.9, 159], add(CROWD3, [0, 1.1, 0]), 42),
      ease3(seg(f, civ, civ + 6)),
    );
  if (f >= not) cam = C([108, 1.9, 159], add(CROWD3, [0, 1.1, 0]), 42);
  // the cursed-energy figure: Cleave cuts CONTOUR along a diagonal
  const cut = f >= clv;
  const piece = severed(f, clv, 0.9, 0.95, 0.5, 0.35, 1);
  return (
    <Stage43
      cam={cam}
      t={t}
      look={LOOK.domain}
      tint={0.35}
      shadow={40}
      shadowAt={[92, 0, 140]}
      overlay={
        <OnScreen
          lines={[
            { text: "DISMANTLE: NO CURSED ENERGY", at: dis },
            { text: "CLEAVE: CURSED ENERGY", at: clv, color: "#B07CFF" },
          ]}
        />
      }
    >
      <City
        hide={(b) =>
          Math.abs(b.p[0] - HERO[0]) < 22 && Math.abs(b.p[2] - HERO[2]) < 22
        }
      />
      <CutBuilding
        pos={HERO}
        size={[12, 16, 12]}
        at={dis}
        f={f}
        color="#BFDCF2"
        glass={false}
      />
      {/* cursed-energy silhouette */}
      <group position={CE} rotation={[0, 0.3, 0]}>
        {!cut ? (
          <Recolor color="#9A4CFF" opacity={0.85}>
            <Civilian i={2} pose={live(f, { ground: true })} />
          </Recolor>
        ) : (
          <>
            <ClipSide n={[0.45, -1, 0]} c={0.95}>
              <Recolor color="#9A4CFF" opacity={0.85}>
                <Civilian i={2} pose={live(clv, { ground: true })} />
              </Recolor>
            </ClipSide>
            <group
              position={[piece.x, piece.y - 0.95 - 0.45, 0]}
              rotation={[0, 0, piece.rz]}
            >
              <ClipSide n={[-0.45, 1, 0]} c={-0.95}>
                <Recolor
                  color="#D4B0FF"
                  opacity={0.75 * Math.max(0, 1 - (f - clv) / 40)}
                  additive
                >
                  <Civilian i={2} pose={live(clv, { ground: true })} />
                </Recolor>
              </ClipSide>
            </group>
          </>
        )}
        {/* contour cut line traces the outline: 1 frame bright, 2 frame hold */}
        <SlashLine
          f={f}
          at={clv}
          len={1.6}
          pos={[0, 0.95, 0.25]}
          rot={[0, 0, -0.42]}
          w={0.05}
        />
        <Glow
          position={[0, 1.0, 0]}
          size={2.2}
          color="#B07CFF"
          opacity={cut ? 0.25 : 0.45}
        />
      </group>
      <Crowd
        center={CROWD3}
        t={t}
        speed={f >= not ? 0 : 0.15}
        n={12}
        spread={5}
        look={(i) => (f >= civ && f < civ + 3 && i % 3 === 0 ? 0.6 : 0)}
      />
    </Stage43>
  );
};

// ============================================================ SCENE 4 · OPTION 1: WIN THE CLASH
const DOME_C: V3 = [104, 0, 40];
export const Scene4: React.FC = () => {
  const { f, t, h } = useScene(3);
  const clash = h("clash");
  const imm = h("immediately");
  const sht = h("shatters");
  const van = h("vanishes");
  if (f < sht) {
    const k = seg(f, 0, clash);
    const vx = lerp(-48, -29, ease3(k));
    const rx = lerp(48, 29, ease3(k));
    const cam = camLerp(
      C([0, 2.5, 96], [0, 24, 0], 50),
      C([0, 3, 66], [0, 26, 0], 50),
      seg(f, 0, sht),
    );
    const pulses = [clash, imm, imm + 12].filter((p) => f >= p);
    return (
      <Stage43
        cam={cam}
        t={t}
        look={LOOK.clash}
        shadow={60}
        fogFar={1200}
        shake={f >= clash ? 0.4 * Math.exp(-(f - clash) / 4) : 0}
        overlay={
          <>
            <OnScreen
              lines={[
                {
                  text: "OPTION 1 — WIN THE CLASH",
                  at: h("option1"),
                  color: "#4AA8FF",
                },
              ]}
            />
            {f >= imm && f < imm + 30 ? <Timer value={0.9} flash /> : null}
            <FlashFrame at={clash} len={1} />
          </>
        }
      >
        <City />
        <Plaza />
        <group position={[vx, 26, 0]}>
          <VoidSphere r={29} t={t} />
        </group>
        <group position={[rx, 26, 0]}>
          <RedField r={29} t={t} />
        </group>
        <group position={[0, 26, 2]}>
          <Seam h={80} f={f} at={clash} t={t} />
        </group>
        {pulses.map((p, i) => (
          <ShockRing
            key={i}
            r={Math.min(160, (f - p) * 4)}
            color="#FFFFFF"
            h={10}
            opacity={Math.max(0, 1 - (f - p) / 40)}
            dust={false}
          />
        ))}
      </Stage43>
    );
  }
  // hard cut: close-up of Gojo's dome cracking hex by hex, then dying
  const crackShake = f >= sht && f < sht + 8 ? 0.6 * (1 - (f - sht) / 8) : 0;
  const cam = camLerp(
    C(add(DOME_C, [6, 4, 15]), add(DOME_C, [2, 6, 0]), 42),
    C(add(DOME_C, [2.5, 2.4, 6]), add(DOME_C, [-1, 1.4, -4]), 40),
    sm(seg(f, van - 4, van + 26)),
  );
  const gRoot = (): Root => ({ p: add(DOME_C, [0, 0, 1.5]), yaw: 0.2 });
  const g = physPose(f - sht, (q) =>
    live(q, { ...POSE.pockets, headPitch: -0.25 }),
  );
  return (
    <Stage43
      cam={cam}
      t={t}
      look={LOOK.clash}
      shake={crackShake}
      shadow={20}
      shadowAt={DOME_C}
      overlay={
        <OnScreen
          lines={[
            { text: "OPTION 1 — WIN THE CLASH", at: -100, color: "#4AA8FF" },
            { text: "FAILURE: BARRIER SHATTERS", at: sht },
          ]}
        />
      }
    >
      <City />
      <group position={DOME_C}>
        <BarrierDome
          R={9}
          f={f}
          impact={[0.5, 0.5, 0.7]}
          hitF={sht}
          dieF={van}
        />
      </group>
      <group position={gRoot().p} rotation={[0, gRoot().yaw, 0]}>
        <Gojo
          pose={g.pose}
          hair={hairLag(g.track)}
          uniform={NAVY}
          face={{ mouth: "line" }}
        />
      </group>
      <GojoTails
        f={f - sht}
        track={g.track}
        root={gRoot}
        wind={(q) => (q < 12 ? [3, 0, -4] : [0, 0, 0])}
      />
      <Crowd
        center={add(DOME_C, [0, 0, -3])}
        t={t}
        n={10}
        spread={4}
        speed={0.5}
        look={(i) => (f >= sht && f < sht + 3 ? (i % 2 ? 0.7 : -0.7) : 0)}
      />
      <Glow
        position={add(DOME_C, [4, 7, 5])}
        size={3 * Math.exp(-Math.max(0, f - sht) / 6)}
        color="#FFFFFF"
        opacity={1}
      />
    </Stage43>
  );
};
