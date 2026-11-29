import type { Pose } from "../InkMan/BaseCharacter";
import { alive, HAND, keys, over } from "../InkMan/motion";
import { DustBurst, Glow } from "../WheelBattle2/fx";
import { Citizen, Denji, Gojo, Heart, Makima, POSE } from "./cast";
import {
  add,
  C,
  camLerp,
  ease3,
  lerp3,
  Recolor,
  seg,
  sm,
  useScene,
} from "./common";
import { CUBE, PrisonCube, slamAngle, SoulKatana, Threads } from "./elements";
import {
  DismantleGrid,
  FlashFrame,
  KeyCaption,
  SlamLines,
  Stamp42,
  Ticks,
  VerdictChips,
  WarmVignette,
} from "./hud";
import {
  ballistic,
  kick,
  rand,
  Root,
  shakeAt,
  springStep,
  springTo,
  V3,
} from "./physics";
import { GojoTails, hairLag, MakimaBraid, physPose } from "./rig";
import { LOOK, Stage42 } from "./stage";

const live = (ff: number, p: Pose) => over(alive(ff / 30), p);

// ============================================================ SCENE 1 · THE SNAP
// Gojo slams the Prison Realm shut: top, sides, front. Makima never flinches.
const MAK_IN: V3 = [0, CUBE * 0 + 0.2, 0.05];
const G_FLOAT: V3 = [-1.35, 0.95, 1.3];
const G_GROUND: V3 = [-1.25, 0, 1.8];
export const Scene1: React.FC = () => {
  const { f, t, h, len } = useScene(0);
  const snap = h("snaps");
  const imp = {
    top: snap + 3,
    left: snap + 6,
    right: snap + 9,
    front: snap + 13,
  };
  const open = {
    top: slamAngle(f, imp.top, 1.25),
    left: slamAngle(f, imp.left, 0.95),
    right: slamAngle(f, imp.right, 0.95),
    front: slamAngle(f, imp.front, 1.45),
  };
  const impacts = [imp.top, imp.left, imp.right, imp.front];
  // every eye blinks at each impact
  const blinkAll = impacts.reduce(
    (b, i) => Math.max(b, f >= i && f < i + 5 ? 1 - (f - i) / 5 : 0),
    0,
  );
  const blink = (fi: number, i: number) =>
    Math.max(
      blinkAll,
      Math.max(0, Math.sin((t + rand(fi * 9 + i) * 7) * 1.3) - 0.96) * 25,
    );
  // Gojo: floats beside the cube, thrusts the faces shut, lands, hands to pockets
  const land = snap + 34;
  const gPoseAt = (ff: number): Pose =>
    keys(ff, [
      {
        f: 0,
        pose: live(ff, {
          lean: 0.18,
          thighL: -0.25,
          kneeL: 0.45,
          thighR: 0.1,
          kneeR: 0.3,
          footL: -0.4,
          footR: -0.4,
          headPitch: 0.15,
          armR: { x: -1.6, z: 0.3, elbow: -0.5, ...HAND.open },
          armL: { x: 0.2, z: 0.25, elbow: -0.4, ...HAND.relaxed },
          ground: false,
        }),
      },
      {
        f: snap - 4,
        pose: live(ff, {
          lean: 0.05,
          headPitch: 0.05,
          thighL: -0.2,
          kneeL: 0.5,
          footL: -0.4,
          footR: -0.4,
          armR: { x: -2.3, z: 0.35, elbow: -0.9, ...HAND.open },
          armL: { x: 0.2, z: 0.25, elbow: -0.4 },
          ground: false,
        }),
      },
      {
        f: snap + 6,
        pose: live(ff, {
          ...POSE.slam,
          ground: false,
          footL: -0.3,
          footR: -0.3,
        }),
      },
      {
        f: snap + 20,
        pose: live(ff, { ...POSE.slam, ground: false, lean: 0.2 }),
      },
      {
        f: land,
        pose: live(ff, {
          ...POSE.pockets,
          kneeL: 0.65,
          kneeR: 0.6,
          thighL: -0.45,
          thighR: -0.3,
          lean: 0.2,
          ground: true,
        }),
      },
      { f: land + 10, pose: live(ff, POSE.pockets) },
    ]);
  const g = physPose(f, gPoseAt);
  const gy = (ff: number) =>
    Math.max(
      0,
      springTo(
        ff,
        (q) => (q < snap + 18 ? G_FLOAT[1] + Math.sin(q * 0.12) * 0.04 : 0),
        1.3,
        0.85,
      ),
    );
  const gRoot = (ff: number): Root => {
    const k = sm(seg(ff, snap + 14, land));
    const p = lerp3(G_FLOAT, G_GROUND, k);
    return { p: [p[0], gy(ff), p[2]], yaw: 0.85 - k * 0.35 };
  };
  const gr = gRoot(f);
  const mPoseAt = (ff: number) => live(ff, POSE.behind);
  const m = physPose(f, mPoseAt);
  // camera: ECU on the last open face (low, Gojo towering) -> whip-zoom out
  const ecu = C([-0.2, 1.2, 4.2], [-0.85, 2.15, 0.2], 52);
  const wide = C([1.2, 1.85, 8.0], [-0.5, 1.15, 0.3], 42);
  const wz = ease3(seg(f, snap, snap + 7));
  const fh = h("firsthand");
  const memory = f >= fh && f < fh + 4;
  const sh = shakeAt(f, impacts, 0.07, 8);
  const base = camLerp(ecu, wide, wz);
  const cam = {
    ...base,
    p: add(base.p as V3, [sh[0] + Math.sin(t * 0.6) * 0.03 * wz, sh[1], sh[2]]),
  };
  if (memory)
    return (
      <Stage42
        cam={C([0.2, 1.5, 0.9], [-0.05, 1.45, -0.5], 60)}
        t={t}
        look={{ ...LOOK.void, key: ["#FF5A4A", 0.6, [0, 2, 1]] }}
        scraps={false}
        grain={0.12}
      >
        <PrisonCube
          open={{ top: 0, left: 0, right: 0, front: 0 }}
          blink={() => 0}
        />
        <pointLight
          position={[0, 1.9, 0.4]}
          color="#FF6A5A"
          intensity={3}
          distance={4}
        />
        <group position={[0, 0.2, -0.3]}>
          <Gojo
            pose={live(f, { ...POSE.pockets, headPitch: 0.25 })}
            face={{ mouth: "line" }}
          />
        </group>
      </Stage42>
    );
  return (
    <Stage42
      cam={cam}
      t={t}
      look={LOOK.void}
      filter={
        wz > 0 && wz < 1 ? `blur(${Math.sin(wz * Math.PI) * 10}px)` : undefined
      }
      overlay={
        <>
          {impacts.map((i, k) => (
            <SlamLines key={k} at={i} cy={k === 3 ? 980 : 760} />
          ))}
          <FlashFrame at={imp.front} len={1} />
          <Ticks
            items={[
              { text: "NO BLOOD", at: h("blood") },
              { text: "NO INJURY", at: h("injury") },
              { text: "NO CITIZEN PAYS", at: h("citizen1") },
            ]}
            x={560}
            y={560}
          />
          <KeyCaption
            text="PRISON REALM"
            at={h("prison")}
            until={h("citizen1")}
            gold="PRISON"
          />
          <KeyCaption
            text="NO CITIZEN PAYS"
            at={h("citizen1")}
            until={h("cage")}
          />
          <KeyCaption text="THAT CAGE" at={h("cage")} until={len} gold="CAGE" />
        </>
      }
    >
      <PrisonCube open={open} blink={blink} look={[Math.sin(t) * 0.4, 0.2]} />
      <group position={MAK_IN}>
        <Makima pose={m.pose} face={{ blink: 0.9, mouth: "smile" }} />
      </group>
      <group position={gr.p} rotation={[0, gr.yaw, 0]}>
        <Gojo pose={g.pose} hair={hairLag(g.track)} />
      </group>
      <GojoTails f={f} track={g.track} root={gRoot} />
      {/* Infinity shimmer under the floating Gojo */}
      {gr.p[1] > 0.05 ? (
        <Glow
          position={[gr.p[0], gr.p[1] - 0.05, gr.p[2]]}
          size={1.2}
          color="#7FE8FF"
          opacity={0.35}
        />
      ) : null}
      <DustBurst
        position={[0, 0, CUBE / 2 + 0.2]}
        f={f - imp.front}
        fps={30}
        size={1.0}
      />
      <DustBurst
        position={[-CUBE / 2 - 0.2, 0, 0]}
        f={f - imp.left}
        fps={30}
        size={0.6}
      />
      <DustBurst
        position={[CUBE / 2 + 0.2, 0, 0]}
        f={f - imp.right}
        fps={30}
        size={0.6}
      />
      <DustBurst position={G_GROUND} f={f - land} fps={30} size={0.4} />
      {/* gold contract light kisses the cube once it is sealed */}
      <Glow
        position={[0, CUBE + 0.3, 0]}
        size={3.2 * sm(seg(f, imp.front, imp.front + 20))}
        color="#FFC94A"
        opacity={0.35}
      />
    </Stage42>
  );
};

// ============================================================ SCENE 2 · THE DENJI METHOD
const HEARTS = Array.from({ length: 16 }, (_, i) => ({
  x: (rand(i) - 0.5) * 2.4,
  z: (rand(i + 5) - 0.5) * 1.2,
  t0: rand(i + 9) * 4,
  s: 0.06 + rand(i + 3) * 0.06,
}));
export const Scene2: React.FC = () => {
  const { f, t, h, len } = useScene(1);
  const bleeds = h("bleeds");
  const dCut = h("denji") - 3;
  const gCut = h("copy") - 3;
  const sixCut = h("six") - 3;
  const caps = (
    <>
      <KeyCaption
        text="EVERY LOOPHOLE BLEEDS"
        at={h("bleeds")}
        until={dCut}
        gold="BLEEDS"
      />
      <KeyCaption
        text="DEVOTION, NOT MALICE"
        at={h("devotion")}
        until={gCut}
        gold="DEVOTION,"
      />
      <KeyCaption
        text="SIX EYES, MEET ROMANCE"
        at={h("six")}
        until={len}
        gold="ROMANCE"
      />
    </>
  );
  // ---- 2a cold: a glossy heart balloon pops on "bleeds"
  if (f < dCut) {
    const popF = bleeds + 4;
    const popped = f >= popF;
    return (
      <Stage42
        cam={C([0, 1.7, 3.2], [0, 1.6, 0], 40)}
        t={t}
        look={LOOK.void}
        overlay={
          <>
            {caps}
            <FlashFrame at={popF} len={1} color="#FF8FB0" peak={0.5} />
          </>
        }
      >
        {!popped ? (
          <group
            position={[0, 1.6 + Math.sin(t * 2.2) * 0.04, 0]}
            rotation={[0, Math.sin(t * 1.4) * 0.3, Math.sin(t * 1.8) * 0.06]}
          >
            <Heart
              s={0.55 * (1 + kick(f, popF - 6, 6, 0.3) * 0.05)}
              color="#E8203A"
              pop={0}
            />
            <mesh position={[0, -0.45, 0]}>
              <cylinderGeometry args={[0.004, 0.004, 0.7, 4]} />
              <meshBasicMaterial color="#DDD" />
            </mesh>
          </group>
        ) : (
          Array.from({ length: 18 }, (_, i) => {
            const tt = (f - popF) / 30;
            const a = (i / 18) * Math.PI * 2;
            const p = ballistic(
              [0, 1.6, 0],
              [
                Math.cos(a) * 2.2,
                Math.sin(a) * 2.2 + 1.2,
                (rand(i) - 0.5) * 1.5,
              ],
              tt,
              -6,
              1.2,
            );
            return (
              <group key={i} position={p} rotation={[tt * 9 + i, tt * 7, 0]}>
                <mesh>
                  <tetrahedronGeometry args={[0.07 * (1 - tt * 0.3), 0]} />
                  <meshPhysicalMaterial
                    color="#E8203A"
                    roughness={0.3}
                    clearcoat={1}
                  />
                </mesh>
              </group>
            );
          })
        )}
      </Stage42>
    );
  }
  // ---- 2b warm flashback vignette: Denji, hearts rising, the cloche
  if (f < gCut) {
    const ff = f - dCut;
    const dPoseAt = (q: number) =>
      live(q, {
        ...POSE.denji,
        hipShift: Math.sin(q * 0.18) * 0.04,
        headRoll: 0.12 + Math.sin(q * 0.18) * 0.08,
        footL: Math.max(0, Math.sin(q * 0.18)) * 0.25,
        footR: Math.max(0, -Math.sin(q * 0.18)) * 0.25,
      });
    const d = physStatic(ff, dPoseAt);
    const lift = springStep(f, dCut + 14, 1.8, 0.45);
    const cam = camLerp(
      C([0.4, 1.4, 4.4], [0.2, 1.15, 0], 40),
      C([0.3, 1.45, 3.4], [0.2, 1.2, 0], 40),
      sm(ff / (gCut - dCut)),
    );
    return (
      <Stage42
        cam={cam}
        t={t}
        look={LOOK.warm}
        grain={0.12}
        vignette={0.3}
        overlay={
          <>
            <WarmVignette />
            {caps}
            <VerdictChips devotion={h("devotion")} malice={h("malice")} />
          </>
        }
      >
        <group position={[-0.25, 0, 0]} rotation={[0, 0.25, 0]}>
          <Denji pose={d} />
        </group>
        {HEARTS.map((hh, i) => {
          const u = ((t * 0.28 + hh.t0) % 3) / 3;
          return (
            <group
              key={i}
              position={[
                hh.x + Math.sin(t * 2 + i) * 0.08,
                0.6 + u * 2.6,
                hh.z - 0.4,
              ]}
              rotation={[0, Math.sin(t + i) * 0.6, Math.sin(t * 1.5 + i) * 0.2]}
            >
              <Heart s={hh.s * Math.sin(Math.PI * Math.min(1, u * 1.2))} />
            </group>
          );
        })}
        {/* side table + dinner plate + cloche lifting to reveal a tiny Makima silhouette */}
        <group position={[0.7, 0, 0.45]}>
          <mesh position={[0, 0.45, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.04, 24]} />
            <meshStandardMaterial color="#8A5A3A" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 0.44, 8]} />
            <meshStandardMaterial color="#5A3A22" />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <cylinderGeometry args={[0.26, 0.22, 0.02, 28]} />
            <meshPhysicalMaterial
              color="#FAFAF6"
              roughness={0.2}
              clearcoat={1}
            />
          </mesh>
          <group position={[0, 0.49, 0]} scale={[0.16, 0.16, 0.16]}>
            <Recolor color="#3A1A22">
              <Makima pose={live(f, POSE.behind)} />
            </Recolor>
          </group>
          {lift > 0.3
            ? [0, 1, 2].map((i) => (
                <group
                  key={i}
                  position={[
                    (i - 1) * 0.08,
                    0.85 + ((t * 0.4 + i * 0.33) % 1) * 0.4,
                    0,
                  ]}
                >
                  <Heart s={0.035} />
                </group>
              ))
            : null}
          <group
            position={[0.2 * lift, 0.5 + lift * 0.45, 0]}
            rotation={[0, 0, -lift * 0.8]}
          >
            <mesh castShadow>
              <sphereGeometry
                args={[0.24, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]}
              />
              <meshPhysicalMaterial
                color="#DDE2EA"
                metalness={0.2}
                roughness={0.25}
                clearcoat={1}
                side={2}
              />
            </mesh>
            <mesh position={[0, 0.26, 0]}>
              <sphereGeometry args={[0.03, 10, 8]} />
              <meshPhysicalMaterial
                color="#DDE2EA"
                metalness={0.2}
                roughness={0.2}
              />
            </mesh>
          </group>
        </group>
      </Stage42>
    );
  }
  // ---- 2c / 2d cold: Gojo, hearts for 3 frames, swat; then the bonk
  const ff = f - gCut;
  const heartsOn = f >= gCut + 6 && f < gCut + 9;
  const swatF = gCut + 16;
  const bonk = sixCut + 12;
  const gPoseAt = (q: number) => {
    const Q = q + gCut;
    return keys(Q, [
      { f: gCut, pose: live(Q, POSE.pockets) },
      { f: swatF - 4, pose: live(Q, POSE.pockets) },
      { f: swatF + 2, pose: live(Q, POSE.swat) },
      { f: swatF + 14, pose: live(Q, POSE.pockets) },
      { f: bonk - 1, pose: live(Q, POSE.pockets) },
      // the bonk: head snaps back, spring recoil does the rest
      {
        f: bonk + 2,
        pose: live(Q, {
          ...POSE.pockets,
          headPitch: -0.45,
          headRoll: 0.25,
          lean: -0.08,
          shrug: 0.5,
        }),
      },
      { f: bonk + 10, pose: live(Q, { ...POSE.pockets, headRoll: 0.08 }) },
    ]);
  };
  const g = physPose(ff, gPoseAt, { head: [2.6, 0.32] });
  const gRoot = (): Root => ({ p: [0, 0, 0], yaw: 0.15 });
  // incoming heart: ballistic arc onto the blindfold, then bounces off
  const hitP: V3 = [0.06, 1.78, 0.2];
  let heartP: V3 | null = null;
  let heartR = 0;
  if (f >= bonk - 14 && f < bonk) {
    const k = (f - (bonk - 14)) / 14;
    heartP = [
      lerp3([1.4, 2.3, 0.6], hitP, k)[0],
      hitP[1] + (1 - k) * 0.5 + Math.sin(k * Math.PI) * 0.25,
      lerp3([1.4, 2.3, 0.6], hitP, k)[2],
    ];
    heartR = k * 6;
  } else if (f >= bonk) {
    const tt = (f - bonk) / 30;
    heartP = ballistic(hitP, [0.9, 1.6, 0.6], tt, -9.8, 0.4);
    heartR = 6 + tt * 14;
    if (heartP[1] < 0.08) heartP = [heartP[0], 0.08, heartP[2]];
  }
  const swatHeart: V3 | null =
    f >= swatF
      ? ballistic(
          [-0.45, 1.6, 0.35],
          [-2.5, 1.2, 0.5],
          (f - swatF) / 30,
          -6,
          0.6,
        )
      : f >= gCut + 9
        ? [-0.45, 1.6, 0.35]
        : null;
  return (
    <Stage42
      cam={C([0.15, 1.6, 2.6], [0, 1.45, 0], 40)}
      t={t}
      look={LOOK.void}
      shake={f >= bonk && f < bonk + 4 ? 0.25 : 0}
      overlay={caps}
    >
      <group rotation={[0, gRoot().yaw, 0]}>
        <Gojo
          pose={g.pose}
          hair={hairLag(g.track)}
          face={f >= bonk && f < bonk + 20 ? { mouth: "o" } : undefined}
        />
      </group>
      <GojoTails f={ff} track={g.track} root={gRoot} />
      {heartsOn
        ? Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return (
              <group
                key={i}
                position={[Math.cos(a) * 0.55, 1.4 + Math.sin(a) * 0.5, 0.2]}
              >
                <Heart s={0.07} />
              </group>
            );
          })
        : null}
      {swatHeart ? (
        <group position={swatHeart} rotation={[0, 0, (f - swatF) * 0.4]}>
          <Heart s={0.07} />
        </group>
      ) : null}
      {heartP ? (
        <group position={heartP} rotation={[0, 0, heartR]}>
          <Heart s={0.08} />
        </group>
      ) : null}
      {f >= bonk && f < bonk + 6 ? (
        <Glow
          position={hitP}
          size={0.5}
          color="#FF8FB0"
          opacity={1 - (f - bonk) / 6}
        />
      ) : null}
    </Stage42>
  );
};
// physics pose without ropes (alias)
const physStatic = (f: number, poseAt: (ff: number) => Pose) =>
  physPose(f, poseAt).pose;

// ============================================================ SCENE 3 · TARGET THE SOUL
const MK: V3 = [0, 0, 0];
const SOUL: V3 = [0.28, 0, -0.42];
export const Scene3: React.FC = () => {
  const { f, t, h, len } = useScene(2);
  const slash = h("target") + 4;
  const fans = h("fans") - 3;
  const byp = h("bypasses");
  const mPoseAt = (q: number) => live(q, POSE.behind);
  const m = physPose(f, mPoseAt);
  const mRoot = (): Root => ({ p: MK, yaw: 0 });
  // katana path: diagonal draw across the frame, fast, with ease-out
  const ka = ease3(seg(f, slash - 10, slash + 3));
  const kp = lerp3([-1.7, 2.6, 0.9], [1.5, 0.5, 0.5], ka);
  const trail = Array.from({ length: 10 }, (_, i) =>
    lerp3(
      [-1.7, 2.6, 0.9],
      [1.5, 0.5, 0.5],
      ease3(seg(f - i * 0.6, slash - 10, slash + 3)),
    ),
  );
  const soulOn = sm(seg(f, slash, slash + 10));
  const cut = f >= slash ? sm(seg(f, slash, slash + 5)) : 0;
  // camera: lateral track with the blade, then push THROUGH the body to the soul
  const track = C([-0.4 + ka * 1.0, 1.35, 3.8], [0.1 + kp[0] * 0.15, 1.2, 0], 42);
  const hold = C(
    [SOUL[0] + 0.05, 1.45, SOUL[2] + 1.6],
    [SOUL[0], 1.35, SOUL[2]],
    40,
  );
  const through = C(
    [SOUL[0] + 0.05, 1.42, SOUL[2] + 0.95],
    [SOUL[0], 1.35, SOUL[2] - 0.5],
    40,
  );
  let cam = track;
  if (f >= fans) cam = camLerp(track, hold, ease3(seg(f, fans, fans + 24)));
  if (f >= byp - 6) cam = camLerp(hold, through, sm(seg(f, byp - 6, byp + 30)));
  const wound: V3 = [SOUL[0], 1.25, SOUL[2] + 0.12];
  const reach = seg(f, byp, byp + 26);
  return (
    <Stage42
      cam={cam}
      t={t}
      look={LOOK.soul}
      overlay={
        <>
          <DismantleGrid at={h("yuji")} len={6} />
          <Stamp42
            text="THEORY"
            at={h("plausible")}
            hollow
            color="#7FD0FF"
            rot={-14}
            wobbleFrom={h("never")}
            y={720}
          />
          <KeyCaption
            text="TARGET THE SOUL"
            at={h("target")}
            until={h("never")}
            gold="SOUL"
          />
          <KeyCaption text="NEVER PROVEN" at={h("never")} until={len} />
        </>
      }
    >
      <group position={MK}>
        <Makima pose={m.pose} />
      </group>
      <MakimaBraid f={f} track={m.track} root={mRoot} />
      {/* the soul: same body, half a step behind, glowing */}
      {soulOn > 0 ? (
        <group position={SOUL}>
          <Recolor color="#7FD8FF" opacity={0.17 * soulOn} additive>
            <Makima pose={m.pose} />
          </Recolor>
          <Glow
            position={[0, 1.2, 0]}
            size={2.4}
            color="#5AC8FF"
            opacity={0.3 * soulOn}
          />
        </group>
      ) : null}
      {/* white cut-line through the soul layer only */}
      {cut > 0 ? (
        <mesh
          position={[SOUL[0], 1.25, SOUL[2] + 0.13]}
          rotation={[0, 0, -0.55]}
        >
          <planeGeometry args={[1.1 * cut, 0.025]} />
          <meshBasicMaterial
            color="#FFFFFF"
            toneMapped={false}
            transparent
            opacity={0.95}
          />
        </mesh>
      ) : null}
      <group position={kp} rotation={[0, 0, -0.62 + ka * 0.2]}>
        <SoulKatana t={t} flame={1} />
      </group>
      {ka > 0 && ka < 1
        ? trail.map((p, i) => (
            <Glow
              key={i}
              position={p}
              size={0.35 - i * 0.025}
              color="#8FD8FF"
              opacity={0.5 - i * 0.045}
            />
          ))
        : null}
      {/* golden contract threads reach for the wound... and pass through empty air */}
      {reach > 0 ? (
        <Threads
          from={[SOUL[0] - 2.2, 0.05, SOUL[2] + 1.5]}
          to={[
            add(wound, [0.9 * reach, 0.4 * reach, -0.6 * reach]),
            add(wound, [1.1 * reach, -0.2 * reach, -0.9 * reach]),
          ]}
          t={t}
          k={1}
        />
      ) : null}
      {Array.from({ length: 6 }, (_, i) => (
        <group key={i} position={[-2.4 + i * 0.9, 0, -3.2]}>
          <Citizen t={t} seed={i} c="#2A3040" />
        </group>
      ))}
      <Glow position={[0, 2.6, -2]} size={6} color="#3A6AA8" opacity={0.25} />
    </Stage42>
  );
};
