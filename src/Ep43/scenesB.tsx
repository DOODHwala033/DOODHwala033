import { AbsoluteFill } from "remotion";
import type { Pose } from "../InkMan/BaseCharacter";
import { Civilian } from "../InkMan/ep/cast";
import { alive, HAND, keys, over } from "../InkMan/motion";
import { DustBurst, Glow } from "../WheelBattle2/fx";
import { Gojo, POSE } from "../Ep42/cast";
import {
  add,
  C,
  camLerp,
  ease3,
  lerp,
  lerp3,
  Recolor,
  seg,
  sm,
} from "../Ep42/common";
import { FlashFrame, Stamp42 } from "../Ep42/hud";
import { rand, Root, springTo, V3 } from "../Ep42/physics";
import { GojoTails, hairLag, physPose } from "../Ep42/rig";
import { Curse, CURSE_LUNGE, Sukuna, SUKUNA_POSE } from "./cast";
import {
  BarrierDome,
  ShockRing,
  SlashLine,
  VoidSphere,
  WarpRing,
  warpIn,
  warpOut,
} from "./fx";
import { AreaCounter, HalfLabel, OnScreen, Timer, VoteCard } from "./hud";
import { clothLag, Crowd, live, ShrineBig, SUKUNA_STEP, useScene } from "./kit";
import { NAVY } from "./scenesA";
import { City, LOOK, Plaza, Stage43 } from "./world";

// ============================================================ SCENE 5 · SHIBUYA (0.2 s)
const SHIB: V3 = [208, 0, 208];
const NEON = ["#FF4AC8", "#4AF0FF", "#FFD02A", "#7CFF6A", "#FF6A4A", "#B07CFF"];
const NeonSigns: React.FC<{ t: number }> = ({ t }) => (
  <group>
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const r = 24 + rand(i) * 6;
      const p: V3 = [
        SHIB[0] + Math.cos(a) * r,
        8 + rand(i + 3) * 16,
        SHIB[2] + Math.sin(a) * r,
      ];
      return (
        <group key={i} position={p} rotation={[0, -a - Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry
              args={[6 + rand(i + 5) * 6, 2.5 + rand(i + 7) * 3]}
            />
            <meshBasicMaterial
              color={NEON[i % NEON.length]}
              toneMapped={false}
              transparent
              opacity={0.85 + 0.15 * Math.sin(t * 4 + i)}
              side={2}
            />
          </mesh>
          <Glow
            position={[0, 0, 0.5]}
            size={9}
            color={NEON[i % NEON.length]}
            opacity={0.35}
          />
        </group>
      );
    })}
  </group>
);
export const Scene5: React.FC = () => {
  const { f, t, h } = useScene(4);
  const zero = h("zero");
  const frz = h("freeze");
  const lim = h("limiting");
  const nev = h("never5");
  const bloomEnd = zero + 4;
  const collapse = nev - 3;
  // time dilation: the world runs at 0.1x from the bloom; Gojo stays at 1x
  const tw = f < zero ? t : zero / 30 + (f - zero) / 300;
  const frozen3 = f >= frz && f < frz + 3;
  const fe = frozen3 ? frz : f;
  const voidR =
    f < zero
      ? 0
      : f < bloomEnd
        ? 34 * ((f - zero) / 4)
        : f < collapse
          ? 34
          : f < collapse + 2
            ? 34 * (1 - (f - collapse) / 2)
            : 0;
  // Gojo: hand sign, then at full speed turns his head through the frozen world
  const gPoseAt = (q: number): Pose =>
    keys(q, [
      { f: 0, pose: live(q, POSE.pockets) },
      { f: 10, pose: live(q, { ...POSE.twoFinger, headPitch: 0.05 }) },
      { f: zero + 20, pose: live(q, { ...POSE.twoFinger, headYaw: 0.6 }) },
      { f: lim, pose: live(q, { ...POSE.pockets, headYaw: -0.5 }) },
    ]);
  const g = physPose(fe, gPoseAt);
  const gRoot = (): Root => ({ p: SHIB, yaw: 0 });
  if (f >= nev) {
    // hard cut back to the present: static lock on one civilian face, held too long
    return (
      <Stage43
        cam={C([0.15, 1.5, 47], [0, 1.45, 44], 32)}
        t={t}
        look={LOOK.day}
        shadow={10}
        shadowAt={[0, 0, 44]}
        overlay={<FlashFrame at={nev} len={2} peak={0.4} />}
      >
        <City />
        <Plaza />
        <group position={[0, 0, 44]}>
          <Civilian
            i={4}
            pose={{ ground: true, headPitch: -0.04 }}
            face={{ lid: 0.1, eyeOpen: 1.15, mouth: "line" }}
          />
        </group>
      </Stage43>
    );
  }
  // camera: CU on the hand sign -> slow pull back through the frozen crowd ->
  // slow rack across three civilian faces
  const hand = C(
    add(SHIB, [0.05, 1.62, 1.8]),
    add(SHIB, [-0.2, 1.62, 0.2]),
    36,
  );
  const pull = C(add(SHIB, [3, 2.2, 14]), add(SHIB, [0, 1.6, 0]), 44);
  const faceCam = (i: number) => {
    const p = FACES[i];
    return C(add(p, [0.2, 1.52, 1.1]), add(p, [0, 1.48, 0]), 34);
  };
  let cam =
    f < zero
      ? camLerp(
          C(add(SHIB, [1.2, 2, 4]), add(SHIB, [0, 1.6, 0]), 40),
          hand,
          ease3(seg(f, 0, 12)),
        )
      : camLerp(hand, pull, sm(seg(f, zero + 2, lim)));
  if (f >= lim) {
    const k = seg(f, lim, nev - 2) * 2;
    cam =
      k < 1
        ? camLerp(faceCam(0), faceCam(1), sm(k))
        : camLerp(faceCam(1), faceCam(2), sm(k - 1));
  }
  // falling cup at 0.1x
  const cupT = Math.max(0, tw - (zero / 30 - 0.15));
  const cupY = Math.max(0.05, 1.3 - 0.5 * 9.8 * cupT * cupT);
  return (
    <Stage43
      cam={cam}
      t={tw}
      look={LOOK.neon}
      shadow={18}
      shadowAt={SHIB}
      fogNear={60}
      fogFar={600}
      overlay={
        <>
          <OnScreen
            lines={[
              {
                text: "OPTION 2 — 0.2-SECOND VOID",
                at: h("option2"),
                color: "#4AA8FF",
              },
              { text: "CIVILIAN-SAFETY PRECEDENT", at: lim, color: "#4AF0FF" },
            ]}
          />
          {f >= zero && f < zero + 3 ? (
            <FlashFrame at={zero} len={1} color="#C8D8FF" peak={0.5} />
          ) : null}
        </>
      }
    >
      <City />
      <NeonSigns t={tw} />
      <group position={SHIB}>
        <Gojo
          pose={g.pose}
          hair={hairLag(g.track)}
          uniform={NAVY}
          face={{ mouth: "line" }}
        />
      </group>
      <GojoTails f={fe} track={g.track} root={gRoot} />
      <group position={add(SHIB, [0, 1.6, 0])}>
        <VoidSphere r={voidR} t={t} opacity={0.75} />
      </group>
      {/* the frozen crowd (0.1x) */}
      <Crowd
        center={add(SHIB, [0, 0, 9])}
        t={tw}
        n={16}
        spread={7}
        speed={1}
        face={() => ({ lid: 0.05, eyeOpen: 1.1 })}
      />
      {FACES.map((p, i) => (
        <group key={i} position={p} rotation={[0, 0.1 * (i - 1), 0]}>
          <Civilian
            i={i + 6}
            pose={over(alive(tw + i), { ground: true })}
            face={{ lid: 0.05, eyeOpen: 1.12, mouth: "line" }}
          />
        </group>
      ))}
      {/* a cursed spirit locked mid-lunge */}
      <group position={add(SHIB, [-3.2, 0, 6])} rotation={[0, 0.6, 0]}>
        <Curse pose={over(alive(tw), CURSE_LUNGE)} />
      </group>
      {/* paper cup falling at 0.1x */}
      <group
        position={add(SHIB, [1.6, cupY, 4.5])}
        rotation={[cupT * 3, 0, cupT * 2]}
      >
        <mesh>
          <cylinderGeometry args={[0.05, 0.035, 0.12, 12]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
      </group>
      {/* information streams in slow ribbons into heads */}
      {f >= zero
        ? Array.from({ length: 36 }, (_, i) => {
            const target = add(SHIB, [
              (rand(i) - 0.5) * 14,
              1.5,
              4 + rand(i + 1) * 9,
            ]);
            const u = (tw * 1.5 + rand(i + 2)) % 1;
            const p = lerp3(add(SHIB, [0, 1.6, 0]), target, u);
            return (
              <Glow
                key={i}
                position={[p[0], p[1] + Math.sin(u * Math.PI) * 1.5, p[2]]}
                size={0.25}
                color={i % 2 ? "#9AB8FF" : "#FFFFFF"}
                opacity={Math.sin(u * Math.PI)}
              />
            );
          })
        : null}
    </Stage43>
  );
};
const FACES: V3[] = [
  add(SHIB, [-1.6, 0, 5]),
  add(SHIB, [0.2, 0, 5.6]),
  add(SHIB, [2.0, 0, 5.1]),
];

// ============================================================ SCENE 6 · OPTION 3: TELEPORT
const SPOTS: { p: V3; roof?: number }[] = [
  { p: [104, 0, 64] },
  { p: [134, 0, 0], roof: 18 },
  { p: [156, 0, 156] },
  { p: [52, 0, 120], roof: 14 },
  { p: [0, 0, 104] },
  { p: [-104, 0, 52] },
];
const Rooftop: React.FC<{ p: V3; h: number }> = ({ p, h }) => (
  <mesh position={[p[0], h / 2, p[2]]} castShadow receiveShadow>
    <boxGeometry args={[14, h, 14]} />
    <meshStandardMaterial color="#D8D2C6" roughness={0.8} />
  </mesh>
);
export const Scene6: React.FC = () => {
  const { f, t, h } = useScene(5);
  const opt = h("option3");
  const slow = h("slow");
  const inst = h("instant");
  const sq = h("square");
  const canon = h("canon");
  // six warps, each faster
  const W = [1.4, 1.2, 1.0, 0.8, 0.65, 0.5];
  const span = Math.max(60, slow - opt - 4);
  const tot = W.reduce((a, b) => a + b, 0);
  const segs: number[] = [opt];
  W.forEach((w) => segs.push(segs[segs.length - 1] + (w / tot) * span));
  const brake = slow + 2;
  const fm = Math.min(f, brake); // the montage freezes on the brake
  let wi = 0;
  while (wi < 5 && fm >= segs[wi + 1]) wi++;
  const s0 = segs[wi];
  const s1 = segs[wi + 1];
  const outAt = s1 - 6;
  const spot = SPOTS[wi];
  const ground = spot.roof ?? 0;
  const gP: V3 = [spot.p[0], ground, spot.p[2]];
  const cP: V3 = add(gP, [0.75, 0, 0.1]);
  const sIn = warpIn(fm, s0);
  const wo = warpOut(fm, outAt);
  const gPoseAt = (q: number): Pose =>
    keys(q, [
      {
        f: s0,
        pose: live(q, { ...POSE.pockets, kneeL: 0.35, kneeR: 0.3, lean: 0.15 }),
      },
      {
        f: s0 + 4,
        pose: live(q, {
          ...POSE.pockets,
          armR: { x: -0.7, z: 0.55, elbow: -0.35, ...HAND.open },
        }),
      },
    ]);
  const g = physPose(Math.max(0, fm - s0) + s0, gPoseAt);
  const gRoot = (): Root => ({ p: gP, yaw: 1.2 });
  // focus lags more with every warp (the camera can't keep up)
  const lag = 1 + wi * 0.6;
  const camTarget: V3 = [
    springTo(
      fm,
      (q) =>
        SPOTS[
          Math.min(
            5,
            Math.max(
              0,
              segs.findIndex((s, i) => q < (segs[i + 1] ?? Infinity) && q >= s),
            ),
          )
        ].p[0],
      3.5 / lag,
      0.8,
    ),
    ground + 1.3,
    gP[2],
  ];
  const montageCam = C(
    add(gP, [4.5, 2.2 + (spot.roof ? 1 : 0), 6]),
    [lerp(camTarget[0], gP[0], 0.4), ground + 1.2, gP[2]],
    40,
  );
  // after the brake: crane up to the top-down disc
  const crane = ease3(seg(f, brake + 6, inst + 4));
  const aerial = C([40, 470, 200], [0, 0, 10], 50);
  const cam = f < brake + 6 ? montageCam : camLerp(montageCam, aerial, crane);
  const sweep = seg(f, inst + 6, sq + 10);
  const ghosts = Array.from(
    { length: Math.min(6, wi + (fm >= outAt ? 1 : 0)) },
    (_, i) => i,
  );
  return (
    <Stage43
      cam={cam}
      t={t}
      look={crane > 0.5 ? LOOK.domain : LOOK.day}
      tint={crane * 0.6}
      shadow={crane > 0.5 ? 260 : 20}
      shadowAt={crane > 0.5 ? [0, 0, 0] : gP}
      fogFar={1400}
      filter={
        f >= brake && f < brake + 6 ? "saturate(0.6) contrast(1.15)" : undefined
      }
      overlay={
        <>
          <OnScreen
            lines={[
              {
                text: "OPTION 3 — EVACUATE (THEORY)",
                at: h("teleport"),
                color: "#7FE8FF",
              },
            ]}
          />
          <Stamp42
            text="THEORY"
            at={h("theory")}
            hollow
            color="#7FE8FF"
            rot={-12}
            wobbleFrom={h("theory") + 10}
            y={760}
            size={120}
          />
          <AreaCounter
            from={inst}
            spinAt={h("roughly")}
            lockAt={sq}
            unknownAt={canon}
          />
        </>
      }
    >
      <City />
      <Plaza />
      {SPOTS.filter((s) => s.roof).map((s, i) => (
        <Rooftop key={i} p={s.p} h={s.roof!} />
      ))}
      {f < brake + 30 ? (
        <>
          {!wo.gone ? (
            <group
              position={gP}
              rotation={[0, gRoot().yaw, 0]}
              scale={
                wo.gone
                  ? [0, 0, 0]
                  : [wo.s[0] * sIn, wo.s[1] * sIn, wo.s[2] * sIn]
              }
            >
              <Gojo
                pose={g.pose}
                hair={hairLag(g.track)}
                uniform={NAVY}
                face={{ mouth: "line" }}
              />
            </group>
          ) : null}
          {!wo.gone ? (
            <group
              position={cP}
              rotation={[0, -1.6, 0]}
              scale={[wo.s[0], wo.s[1], wo.s[2]]}
            >
              <Civilian
                i={wi + 2}
                pose={live(fm, { ground: true, headYaw: 0.4 })}
              />
            </group>
          ) : null}
          <group position={gP}>
            <WarpRing k={wo.ring} />
          </group>
          <DustBurst position={gP} f={fm - s0} fps={30} size={0.9} n={16} />
          {wo.gone ? null : (
            <GojoTails
              f={fm}
              track={g.track}
              root={gRoot}
              wind={(q) => (q >= outAt ? [0, -2, 0] : [0, 0, 0])}
            />
          )}
          {/* ghost afterimages left by previous warps (they accumulate) */}
          {ghosts.map((i) => (
            <group
              key={i}
              position={[SPOTS[i].p[0], SPOTS[i].roof ?? 0, SPOTS[i].p[2]]}
              rotation={[0, 1.2, 0]}
            >
              <Recolor
                color="#7FE8FF"
                opacity={0.25 * (0.6 + 0.4 * Math.sin(t * 6 + i))}
                additive
              >
                <Gojo pose={POSE.pockets} uniform={NAVY} />
              </Recolor>
            </group>
          ))}
        </>
      ) : null}
      {/* the disc: 200 m ring, grid sweep at constant speed, slash across it */}
      {crane > 0 ? (
        <>
          <ShockRing r={200} dust={false} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.2, 0]}>
            <circleGeometry args={[200, 64]} />
            <meshBasicMaterial
              color="#FF3A3A"
              transparent
              opacity={0.16}
              depthWrite={false}
            />
          </mesh>
          {sweep > 0 && sweep < 1 ? (
            <mesh
              position={[-200 + sweep * 400, 1, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[6, 400]} />
              <meshBasicMaterial
                color="#FFFFFF"
                transparent
                opacity={0.8}
                toneMapped={false}
              />
            </mesh>
          ) : null}
          <SlashLine
            f={f}
            at={inst}
            len={420}
            pos={[0, 2, 0]}
            rot={[-Math.PI / 2, 0, 0.35]}
            w={5}
          />
          {/* Gojo's warp ghosts blinking in one corner: covering almost nothing */}
          {Array.from({ length: 6 }, (_, i) => (
            <Glow
              key={i}
              position={[150 + (i % 3) * 7, 3, 110 + Math.floor(i / 3) * 7]}
              size={9}
              color="#7FE8FF"
              opacity={0.5 + 0.5 * Math.sin(t * 8 + i)}
            />
          ))}
        </>
      ) : null}
    </Stage43>
  );
};

// ============================================================ SCENE 7 · THE VERDICT
const DOME7: V3 = [0, 0, 140];
const wallZ = (f: number, fire: number, miss: number, freezeAt: number) => {
  const z0 = 10;
  const z1 = DOME7[2] - 8;
  const moving = Math.max(1, miss - fire - 4);
  const fm = f < freezeAt ? f : f < freezeAt + 4 ? freezeAt : f - 4;
  return z0 + (z1 - z0) * Math.min(1.06, Math.max(0, (fm - fire) / moving));
};
export const SlashWall: React.FC<{ z: number; f: number; x?: number }> = ({
  z,
  f,
  x = 0,
}) => (
  <group position={[x, 0, z]}>
    {[2.5, 6, 9.5, 13, 16.5].map((y, i) => (
      <group key={i} position={[0, y, 0]}>
        <mesh>
          <planeGeometry args={[34, 0.35]} />
          <meshBasicMaterial
            color="#FFFFFF"
            toneMapped={false}
            transparent
            opacity={0.95}
            side={2}
          />
        </mesh>
        <mesh>
          <planeGeometry args={[36, 1.6]} />
          <meshBasicMaterial
            color="#FF5A5A"
            toneMapped={false}
            transparent
            opacity={0.35 + 0.1 * Math.sin(f + i)}
            side={2}
          />
        </mesh>
      </group>
    ))}
    <Glow position={[0, 9, 0]} size={26} color="#FF4A4A" opacity={0.25} />
  </group>
);
export const Scene7: React.FC = () => {
  const { f, h, len } = useScene(6);
  const ver = h("verdict");
  const under = h("under");
  const fire = h("first7");
  const dl = h("deadline");
  const miss = h("miss");
  const civ = h("civilians7");
  const frozen = f >= dl && f < dl + 4;
  const fe = frozen ? dl : f >= dl + 4 ? f - 4 : f;
  const z = wallZ(f, fire, miss, dl);
  const hitF = miss + 2;
  const timerV = f < under ? 0.9 : f < dl ? 0.9 * (1 - seg(f, under, dl)) : 0;
  const gRoot = (): Root => ({ p: DOME7, yaw: Math.PI - 0.5 });
  const g = physPose(fe, (q) => live(q, { ...POSE.pockets, headPitch: 0.03 }));
  // Sukuna: fingers flex once, 6 frames before the wall fires
  const sPoseAt = (q: number) =>
    keys(q, [
      { f: 0, pose: live(q, SUKUNA_POSE.stand) },
      { f: fire - 10, pose: live(q, SUKUNA_POSE.flex) },
      {
        f: fire - 6,
        pose: live(q, {
          ...SUKUNA_POSE.flex,
          armR: { ...SUKUNA_POSE.flex.armR, curl: 1, fingers: [1, 1, 1, 1] },
        }),
      },
      { f: fire, pose: live(q, SUKUNA_POSE.flex) },
    ]);
  const s = physPose(fe, sPoseAt);
  const cl = clothLag(s.track);
  let cam = C(add(DOME7, [2.2, 1.7, -2.2]), add(DOME7, [0, 1.6, 0]), 34); // Gojo three-quarter
  if (f >= fire - 12 && f < fire)
    cam = C(
      add(SUKUNA_STEP, [1.2, 1.8, 2.6]),
      add(SUKUNA_STEP, [0.1, 1.55, 0]),
      36,
    );
  if (f >= fire) cam = C(add(DOME7, [5, 3, 16]), [0, 9, z * 0.5 + 40], 46);
  if (f >= civ)
    cam = camLerp(
      cam,
      C(add(DOME7, [3, 2.2, 13]), add(DOME7, [0, 1.2, 4]), 40),
      sm(seg(f, civ, civ + 8)),
    );
  if (f >= len - 2) return <AbsoluteFill style={{ background: "#000" }} />;
  return (
    <Stage43
      cam={cam}
      t={fe / 30}
      look={LOOK.domain}
      tint={0.45}
      shadow={f >= fire ? 80 : 14}
      shadowAt={f >= fire && f < fire + 999 ? [0, 0, 80] : DOME7}
      filter={frozen ? "contrast(1.15) saturate(0.85)" : undefined}
      overlay={
        <>
          <Timer value={timerV} frozen={f >= dl} />
          <OnScreen
            lines={[
              {
                text: "VERDICT: WIN UNDER 1 SECOND",
                at: ver,
                color: "#FFD02A",
              },
              { text: "FIRST SLASH WAVE = DEADLINE", at: dl },
            ]}
          />
          <FlashFrame at={ver} len={1} color="#FFFFFF" peak={0.25} />
        </>
      }
    >
      <City />
      <Plaza />
      <ShrineBig
        t={fe / 30}
        pulse={f >= fire ? Math.exp(-(f - fire) * 0.15) : 0.25}
      />
      <group position={SUKUNA_STEP}>
        <Sukuna pose={s.pose} cloth={cl.cloth} sash={cl.sash} />
      </group>
      <group position={DOME7}>
        <BarrierDome
          R={8}
          f={fe}
          impact={[0, 0.25, -1]}
          hitF={hitF}
          maxBreak={0}
        />
      </group>
      <group position={DOME7} rotation={[0, gRoot().yaw, 0]}>
        <Gojo
          pose={g.pose}
          hair={hairLag(g.track)}
          uniform={NAVY}
          face={{ mouth: "line" }}
        />
      </group>
      <GojoTails f={fe} track={g.track} root={gRoot} />
      <Crowd
        center={add(DOME7, [0, 0, 4.5])}
        t={fe / 30}
        n={12}
        spread={4}
        speed={frozen ? 0 : 0.6}
        look={(i) => (f >= hitF && f < hitF + 3 ? (i % 2 ? 0.6 : -0.6) : 0)}
      />
      {f >= fire && z < DOME7[2] - 7.5 ? <SlashWall z={z} f={fe} /> : null}
      {f >= fire ? (
        <DustBurst
          position={[0, 0, z]}
          f={(fe - fire) % 20}
          fps={30}
          size={6}
          n={20}
        />
      ) : null}
    </Stage43>
  );
};

// ============================================================ SCENE 8 · THE VOTE
export const Scene8: React.FC = () => {
  const { f, t, h } = useScene(7);
  const a = h("a8");
  const b = h("b8");
  const vote = h("vote");
  const dimAll = f >= vote ? 0.8 : 1;
  const topB = (f >= a ? 1.1 : 1) * dimAll;
  const botB = (f >= b ? 1.1 : 1) * dimAll;
  const g = physPose(f, (q) => live(q, POSE.pockets));
  const gRoot = (): Root => ({ p: [0, 0, 44], yaw: 0 });
  return (
    <AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1080,
          height: 960,
          overflow: "hidden",
        }}
      >
        <Stage43
          cam={C([0.4, 1.7, 49.5], [0, 1.5, 44], 40)}
          t={t}
          look={LOOK.day}
          w={1080}
          h={960}
          shadow={12}
          shadowAt={[0, 0, 44]}
          filter={`brightness(${topB})`}
        >
          <City />
          <Plaza />
          <group position={gRoot().p}>
            <Gojo
              pose={g.pose}
              hair={hairLag(g.track)}
              uniform={NAVY}
              face={{ mouth: "smirk" }}
            />
          </group>
          <GojoTails f={f} track={g.track} root={gRoot} />
          <Crowd center={[0, 0, 40]} t={t} n={12} spread={5} speed={1} />
        </Stage43>
      </div>
      <div
        style={{
          position: "absolute",
          top: 960,
          left: 0,
          width: 1080,
          height: 960,
          overflow: "hidden",
        }}
      >
        <Stage43
          cam={C([6, 2.2, 112], [0, 7, 92], 46)}
          t={0}
          look={LOOK.domain}
          tint={0.6}
          w={1080}
          h={960}
          shadow={40}
          shadowAt={[0, 0, 90]}
          filter={`brightness(${botB})`}
        >
          <City />
          <SlashWall z={92} f={0} />
          <Crowd center={[0, 0, 104]} t={2} n={10} spread={5} speed={0} />
          {Array.from({ length: 24 }, (_, i) => {
            const u = (t * 0.15 + rand(i)) % 1;
            return (
              <Glow
                key={i}
                position={[
                  (rand(i + 1) - 0.5) * 30,
                  0.5 + u * 6,
                  92 + (rand(i + 2) - 0.5) * 20,
                ]}
                size={1.4}
                color="#E8C8B0"
                opacity={0.35 * Math.sin(u * Math.PI)}
              />
            );
          })}
        </Stage43>
      </div>
      <div
        style={{
          position: "absolute",
          top: 956,
          left: 0,
          right: 0,
          height: 8,
          background: "#FFFFFF",
        }}
      />
      <HalfLabel
        letter="A"
        text="GOJO SAVES EVERYONE"
        color="#2A7BFF"
        top={560}
        at={a}
      />
      <HalfLabel
        letter="B"
        text="FIRST WAVE TOO FAST"
        color="#E8262E"
        top={1720}
        at={b}
      />
      <VoteCard at={vote} />
    </AbsoluteFill>
  );
};
