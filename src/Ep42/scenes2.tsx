import { useMemo } from "react";
import { Shape } from "three";
import { PrimeMinister } from "../InkMan/ep/cast";
import type { Pose } from "../InkMan/BaseCharacter";
import { alive, over } from "../InkMan/motion";
import { Glow } from "../WheelBattle2/fx";
import { Citizen, Gojo, POSE } from "./cast";
import {
  add,
  C,
  camLerp,
  clamp01,
  ease3,
  lerp,
  lerp3,
  Recolor,
  seg,
  sm,
  useScene,
} from "./common";
import {
  Brain,
  ContractScroll,
  Desk,
  eyeTex,
  Orb,
  PurpleSphere,
  Receipt,
  Threads,
} from "./elements";
import {
  CommentBubble,
  FlashFrame,
  GlassCrack,
  KeyCaption,
  Stamp42,
} from "./hud";
import {
  ballistic,
  flutter,
  rand,
  Root,
  shakeAt,
  springStep,
  V3,
} from "./physics";
import { GojoTails, hairLag, physPose } from "./rig";
import { LOOK, Stage42 } from "./stage";

const live = (ff: number, p: Pose) => over(alive(ff / 30), p);

// a grey crowd laid out on a loose grid
const CROWD: V3[] = Array.from({ length: 28 }, (_, i) => [
  ((i % 7) - 3) * 0.75 + (rand(i) - 0.5) * 0.3,
  0,
  2.2 + Math.floor(i / 7) * 0.8 + (rand(i + 3) - 0.5) * 0.3,
]);

// ============================================================ SCENE 4 · UNLIMITED VOID
const GalaxyBehind: React.FC<{ t: number; z?: number; stretch?: number }> = ({
  t,
  z = -7,
  stretch = 1,
}) => (
  <group position={[0, 0, z]}>
    {Array.from({ length: 140 }, (_, i) => {
      const a = rand(i) * Math.PI * 2;
      const r = Math.pow(rand(i + 7), 0.6) * 5;
      return (
        <Glow
          key={i}
          position={[
            Math.cos(a + t * 0.05) * r,
            Math.sin(a + t * 0.05) * r * 0.8,
            -rand(i + 9) * 6 * stretch,
          ]}
          size={0.05 + rand(i + 2) * 0.12}
          color={i % 3 ? "#FFFFFF" : "#B9A2FF"}
          opacity={0.8}
        />
      );
    })}
    {Array.from({ length: 4 }, (_, arm) =>
      Array.from({ length: 26 }, (_, i) => {
        const u = i / 26;
        const a = u * Math.PI * 2.4 + (arm * Math.PI) / 2 + t * 0.15;
        const r = u * 2.4;
        return (
          <Glow
            key={`${arm}-${i}`}
            position={[Math.cos(a) * r, Math.sin(a) * r * 0.6, -1]}
            size={0.5 - u * 0.25}
            color={arm % 2 ? "#8A5CFF" : "#4AA8FF"}
            opacity={0.45}
          />
        );
      }),
    )}
    <Glow position={[0, 0, -1]} size={1.6} color="#FFE6FF" opacity={0.9} />
  </group>
);
const STREAMS = Array.from({ length: 48 }, (_, i) => ({
  a: rand(i) * Math.PI * 2,
  r: 0.2 + rand(i + 5) * 0.5,
  o: rand(i + 11),
}));
export const Scene4: React.FC = () => {
  const { f, t, h, len } = useScene(3);
  const u = h("unlimited") - 3;
  const fried = h("fried");
  const cit = h("citizen4") - 3;
  const dead = h("dead");
  const eye = useMemo(() => eyeTex(), []);
  const caps = (
    <>
      <KeyCaption
        text="UNLIMITED VOID"
        at={h("unlimited")}
        until={fried}
        gold="VOID"
      />
      <KeyCaption
        text="STILL COUNTS AS DAMAGE"
        at={fried}
        until={dead}
        gold="DAMAGE"
      />
      <KeyCaption text="LOOPHOLE DEAD" at={dead} until={len} gold="DEAD" />
    </>
  );
  if (f < cit) {
    // eye -> dolly-zoom (face holds size, cosmos stretches) -> through the pupil
    const W = 2 * 3.2 * Math.tan((40 * Math.PI) / 360);
    const dz = ease3(seg(f, u, u + 32));
    const d = lerp(3.2, 0.85, dz);
    const fovDZ = (2 * Math.atan(W / (2 * d)) * 180) / Math.PI;
    const thru = ease3(seg(f, u + 32, u + 54));
    const zc = lerp(d, -4.2, thru);
    const fov = lerp(fovDZ, 48, thru);
    const flood = f >= h("floods") ? 1 : 0;
    const sh = shakeAt(f, [h("floods")], 0.06, 14);
    const cam = C([sh[0], sh[1], zc], [0, 0, zc - 3], fov);
    const fry = seg(f, fried, fried + 10);
    return (
      <Stage42
        cam={cam}
        t={t}
        look={LOOK.cosmos}
        floor={false}
        scraps={false}
        fogNear={30}
        fogFar={80}
        overlay={
          <>
            <GlassCrack at={h("shatter")} />
            {caps}
          </>
        }
      >
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[4.4, 2.2]} />
          <meshBasicMaterial map={eye} transparent toneMapped={false} />
        </mesh>
        <GalaxyBehind t={t} stretch={1 + dz * 1.5} />
        {/* the brain floating in the void, data pouring in */}
        <group
          position={[0, -0.1, -7.2]}
          rotation={[0.2, t * 0.3, 0]}
          scale={[1.1, 1.1, 1.1]}
        >
          <Brain t={t} fry={fry} flow={thru + flood} />
        </group>
        {thru > 0
          ? STREAMS.map((s, i) => {
              const sp = 0.6 + flood * 1.6;
              const q = (t * sp + s.o) % 1;
              const p0: V3 = [
                Math.cos(s.a) * s.r * 2.5,
                Math.sin(s.a) * s.r * 2.5,
                -1.5,
              ];
              const p1: V3 = [
                Math.cos(s.a) * 0.6,
                -0.1 + Math.sin(s.a) * 0.5,
                -7.2,
              ];
              const p = lerp3(p0, p1, q);
              return (
                <Glow
                  key={i}
                  position={p}
                  size={0.08 + flood * 0.06}
                  color={i % 2 ? "#6AF0FF" : "#B07CFF"}
                  opacity={0.9 * Math.sin(q * Math.PI)}
                />
              );
            })
          : null}
        {/* fried neurons: sparks (gravity) + smoke puffs */}
        {fry > 0
          ? Array.from({ length: 30 }, (_, i) => {
              const born = fried + (i % 10) * 3;
              if (f < born) return null;
              const tt = (f - born) / 30;
              const p = ballistic(
                [
                  (rand(i) - 0.5) * 1.4,
                  0.4 + rand(i + 1) * 0.4,
                  -7.2 + (rand(i + 2) - 0.5),
                ],
                [
                  (rand(i + 3) - 0.5) * 3,
                  1.5 + rand(i + 4) * 2,
                  (rand(i + 5) - 0.5) * 2,
                ],
                tt,
                -6,
                0.5,
              );
              return i % 3 ? (
                <Glow
                  key={i}
                  position={p}
                  size={0.07}
                  color="#FFB040"
                  opacity={Math.max(0, 1 - tt * 1.6)}
                />
              ) : (
                <Glow
                  key={i}
                  position={[p[0] * 0.5, -0.1 + 0.5 + tt * 0.8, -7.2]}
                  size={0.4 + tt * 1.2}
                  color="#8A8090"
                  opacity={Math.max(0, 0.45 - tt * 0.35)}
                />
              );
            })
          : null}
      </Stage42>
    );
  }
  // snap-zoom OUT to one grey citizen in a crowd, a gold thread tightening
  const z = ease3(seg(f, cit, cit + 5));
  const target: V3 = CROWD[10];
  const cam = camLerp(
    C(add(target, [0.1, 1.3, 0.9]), add(target, [0, 1.15, 0]), 40),
    C(add(target, [0.4, 1.8, 4.8]), add(target, [0, 1.0, 0]), 42),
    z,
  );
  const tight = springStep(f, cit + 4, 1.6, 0.5);
  return (
    <Stage42
      cam={cam}
      t={t}
      look={LOOK.void}
      overlay={
        <>
          {caps}
          <Stamp42 text="FAILED" at={dead} rot={-16} y={760} size={200} />
        </>
      }
    >
      {CROWD.map((p, i) => (
        <group key={i} position={p}>
          <Citizen
            t={t}
            seed={i}
            c={i === 10 ? "#9AA0AA" : "#5E636C"}
            glow={i === 10 ? 0.15 * tight : 0}
          />
        </group>
      ))}
      <group position={add(target, [0, 1.0, 0])}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[lerp(0.9, 0.24, tight), 0.018, 8, 40]} />
          <meshBasicMaterial color="#FFC94A" toneMapped={false} />
        </mesh>
        <Glow
          position={[0, 0, 0]}
          size={0.8}
          color="#FFC94A"
          opacity={0.4 * tight}
        />
      </group>
      <Threads from={[0, 6, -2]} to={[add(target, [0, 1.0, 0])]} t={t} />
    </Stage42>
  );
};

// ============================================================ SCENE 5 · KILL THE PRIME MINISTER
export const Scene5: React.FC = () => {
  const { f, t, h, len } = useScene(4);
  const ass = h("assassinate");
  const partner = h("partner");
  const red = h("redirects");
  const hb = h("heartbeat");
  const nothing = h("nothing");
  const knife = ease3(seg(f, ass, ass + 8));
  const dim = f >= ass && f < ass + 6 ? 0.2 : 0;
  const pmFade = 1 - sm(seg(f, ass + 10, ass + 34));
  const scroll: V3 = [0, 0.79, 0.15];
  const crowd = CROWD.slice(0, 14).map((p) => add(p, [0, 0, 0.6]));
  const heads = crowd.map((p) => add(p, [0, 1.36, 0]));
  // camera: top-down slow rotate -> drift along the threads -> ECG close-up
  const a = 0.2 + t * 0.12;
  const top = C(
    [Math.sin(a) * 0.5, 4.6, Math.cos(a) * 0.5 + 0.15],
    [0, 0.78, 0.15],
    46,
  );
  const along = C([0.6, 2.4, 4.4], [0, 0.9, 1.2], 44);
  const crowdCam = C([0.8, 2.0, 6.6], [0, 1.0, 2.6], 44);
  const ecg = C([0.12, 1.25, 1.05], [0.05, 0.8, 0.57], 38);
  let cam = top;
  if (f >= partner)
    cam = camLerp(top, along, ease3(seg(f, partner, partner + 26)));
  if (f >= red - 4)
    cam = camLerp(along, crowdCam, ease3(seg(f, red - 4, red + 18)));
  if (f >= hb - 6) cam = camLerp(crowdCam, ecg, ease3(seg(f, hb - 6, hb + 10)));
  if (f >= nothing - 12)
    cam = camLerp(ecg, top, ease3(seg(f, nothing - 12, nothing + 10)));
  const spark = f >= red ? { target: 5, u: clamp01((f - red) / 22) } : null;
  const hitCitizen = f >= red + 22;
  const pulse = f >= nothing ? Math.exp(-(f - nothing) * 0.15) : 0;
  return (
    <Stage42
      cam={cam}
      t={t}
      look={LOOK.desk}
      dim={dim}
      overlay={
        <>
          <KeyCaption
            text="HER CONTRACT PARTNER"
            at={partner}
            until={hb}
            gold="PARTNER"
          />
          <KeyCaption
            text="NOT HIS HEARTBEAT"
            at={hb}
            until={len}
            gold="HEARTBEAT"
          />
        </>
      }
    >
      <Desk />
      <group position={scroll}>
        <ContractScroll
          t={t}
          glow={1 + pulse * 1.5}
          ecg={f >= hb - 6 ? 1 : 0.6}
        />
      </group>
      {/* the PM: a suited silhouette signing (face never shown) */}
      {pmFade > 0.01 ? (
        <group position={[0, -0.36, -0.85]}>
          <Recolor color="#07070A" opacity={pmFade}>
            <PrimeMinister
              pose={live(f, {
                ...POSE.signing,
                armR: {
                  x: -1.2,
                  z: 0.1,
                  elbow: -0.9 + Math.sin(t * 6) * 0.08,
                  curl: 0.6,
                },
              })}
            />
          </Recolor>
        </group>
      ) : null}
      {/* knife-shadow sweep */}
      {knife > 0 && knife < 1 ? (
        <mesh
          position={[lerp(-1.6, 1.6, knife), 1.9, -0.6]}
          rotation={[-Math.PI / 2, 0, 0.6]}
        >
          <shapeGeometry args={[knifeShape]} />
          <meshBasicMaterial color="#000" transparent opacity={0.75} />
        </mesh>
      ) : null}
      <Threads
        from={add(scroll, [0, 0.05, 0])}
        to={heads}
        t={t}
        pulse={pulse}
        spark={spark}
      />
      {crowd.map((p, i) => (
        <group key={i} position={p}>
          <Citizen
            t={t}
            seed={i}
            c={i === 5 && hitCitizen ? "#B04A4A" : "#5E636C"}
            glow={i === 5 && hitCitizen ? 0.4 : 0.05 + pulse * 0.2}
          />
        </group>
      ))}
      <pointLight
        position={[0, 1.6, 0.2]}
        intensity={3}
        distance={4}
        color="#FFC24A"
      />
    </Stage42>
  );
};
const knifeShape = (() => {
  const s = new Shape();
  s.moveTo(0, 0);
  s.lineTo(1.1, 0.05);
  s.lineTo(1.25, 0.14);
  s.lineTo(0, 0.16);
  s.lineTo(-0.35, 0.16);
  s.lineTo(-0.35, 0.02);
  s.closePath();
  return s;
})();

// ============================================================ SCENE 6 · HOLLOW PURPLE
// Makima's silhouette as voxels so it can dissolve left -> right
const VOXELS = (() => {
  const out: V3[] = [];
  const inside = (x: number, y: number) => {
    if (Math.hypot(x / 0.12, (y - 1.66) / 0.15) < 1) return true; // head
    if (Math.abs(x) < 0.05 && y > 1.45 && y < 1.55) return true; // neck
    if (y > 0.92 && y < 1.5 && Math.abs(x) < 0.19 - (1.5 - y) * 0.06)
      return true; // torso
    if (y > 0.9 && y < 1.48 && Math.abs(x) > 0.2 && Math.abs(x) < 0.27)
      return true; // arms
    if (y > 0.03 && y < 0.95 && Math.abs(x) > 0.02 && Math.abs(x) < 0.15)
      return true; // legs
    if (x > 0.12 && x < 0.2 && y > 0.75 && y < 1.5) return true; // braid over shoulder
    return false;
  };
  for (let y = 0.02; y < 1.84; y += 0.045)
    for (let x = -0.3; x < 0.3; x += 0.045)
      if (inside(x, y)) out.push([x, y, 0]);
  return out;
})();
const VoxelMakima: React.FC<{ f: number; front: number; startF: number }> = ({
  f,
  front,
  startF,
}) => (
  <group>
    {VOXELS.map((v, i) => {
      // when the dissolve front passes this voxel it becomes a particle
      const born = startF + ((v[0] + 0.3) / 0.6) * front;
      const tt = (f - born) / 30;
      if (tt <= 0)
        return (
          <mesh key={i} position={v}>
            <boxGeometry args={[0.044, 0.044, 0.06]} />
            <meshStandardMaterial
              color={
                v[0] > 0.12 && v[1] > 0.75 && v[1] < 1.5 ? "#F2907F" : "#1A1422"
              }
              emissive="#5A2AA8"
              emissiveIntensity={0.25}
            />
          </mesh>
        );
      if (tt > 1.4) return null;
      const p = ballistic(
        v,
        [
          1.4 + rand(i) * 1.2,
          0.6 + rand(i + 1) * 1.2,
          (rand(i + 2) - 0.5) * 1.2,
        ],
        tt,
        0.5,
        1.5,
      );
      const tur: V3 = [
        Math.sin(tt * 9 + i) * 0.05,
        Math.cos(tt * 7 + i) * 0.05,
        0,
      ];
      return (
        <Glow
          key={i}
          position={add(p, tur)}
          size={0.07 * (1 - tt / 1.6)}
          color={i % 3 ? "#B07CFF" : "#E6D0FF"}
          opacity={Math.max(0, 1 - tt / 1.4)}
        />
      );
    })}
  </group>
);
export const Scene6: React.FC = () => {
  const { f, t, h, len } = useScene(5);
  const hol = h("hollow");
  const er = h("erasure");
  const exc = h("except");
  const billsCut = h("contract6") - 3;
  const bills = h("bills");
  const caps = (
    <>
      <KeyCaption
        text="TOTAL ERASURE"
        at={er}
        until={billsCut}
        gold="ERASURE"
      />
      <KeyCaption
        text="THE CONTRACT BILLS"
        at={bills}
        until={len}
        gold="BILLS"
      />
    </>
  );
  // ---- 6a/6b: low-angle hero, orbs drift together, merge, grow toward camera
  if (f < er) {
    const gPoseAt = (q: number) =>
      q < 8
        ? live(q, POSE.pockets)
        : live(q, {
            ...POSE.twoFinger,
            headPitch: -0.12 + Math.sin(q * 0.1) * 0.02,
          });
    const g = physPose(f, gPoseAt);
    const gRoot = (): Root => ({ p: [0, 0, 0], yaw: 0 });
    const drift = ease3(seg(f, 10, hol + 14));
    const merged = f >= hol + 14;
    const grow = ease3(seg(f, hol + 14, er - 2));
    const cam = camLerp(
      C([0.3, 0.7, 3.6], [0, 1.55, 0], 46),
      C([0.15, 0.85, 2.6], [0, 1.65, 0], 46),
      seg(f, 0, er),
    );
    const sphereP = lerp3([-0.3, 2.0, 0.35], [cam.p[0] * 0.6, 1.5, 1.6], grow);
    return (
      <Stage42
        cam={cam}
        t={t}
        look={LOOK.blast}
        shake={grow * 0.08}
        overlay={
          <>
            <CommentBubble at={h("comment")} until={hol + 10} />
            {caps}
          </>
        }
      >
        <group>
          <Gojo pose={g.pose} hair={hairLag(g.track)} />
        </group>
        <GojoTails
          f={f}
          track={g.track}
          root={gRoot}
          wind={(q) => [Math.sin(q * 0.3) * 2, 0, 1.5 * seg(q, hol, er)]}
        />
        {!merged ? (
          <>
            <group
              position={lerp3([-0.85, 1.85, 0.3], [-0.3, 2.0, 0.35], drift)}
            >
              <Orb color="#FF3A4A" r={0.17} t={t} />
            </group>
            <group
              position={lerp3([0.6, 1.85, 0.3], [-0.3, 2.0, 0.35], drift)}
            >
              <Orb color="#3A7AFF" r={0.17} t={t + 1} />
            </group>
          </>
        ) : (
          <group position={sphereP}>
            <PurpleSphere r={lerp(0.22, 1.05, grow)} t={t} />
          </group>
        )}
        <FlashMark f={f} at={hol + 14} />
      </Stage42>
    );
  }
  // ---- detonation: Makima's silhouette dissolves left -> right; purple drains to grey
  if (f < billsCut) {
    const steps = [exc, exc + 9, exc + 18, h("fatal6")];
    const greyK = steps.filter((s) => f >= s).length / steps.length;
    return (
      <Stage42
        cam={C([0, 1.15, 3.4], [0, 1.0, 0], 42)}
        t={t}
        look={LOOK.blast}
        filter={`saturate(${1 - greyK * 0.92})`}
        overlay={
          <>
            <FlashFrame at={er} len={2} color="#F0E0FF" />
            {caps}
          </>
        }
      >
        <VoxelMakima f={f} front={44} startF={er + 9} />
        {Array.from({ length: 50 }, (_, i) => {
          const tt = (f - er) / 30;
          const p = ballistic(
            [0, 1.2, -0.5],
            [
              (rand(i) - 0.5) * 6,
              (rand(i + 1) - 0.3) * 4,
              (rand(i + 2) - 0.5) * 3,
            ],
            tt,
            -0.4,
            1.2,
          );
          return (
            <Glow
              key={i}
              position={p}
              size={0.12}
              color="#C9A0FF"
              opacity={Math.max(0, 0.8 - tt * 0.4)}
            />
          );
        })}
      </Stage42>
    );
  }
  // ---- the receipt prints out of the contract and drifts onto one citizen
  const pr = seg(f, billsCut + 2, bills + 6);
  const fall = Math.max(0, (f - (bills + 8)) / 30);
  const top: V3 = [0, 2.35, 0];
  const fl = flutter(add(top, [0, -0.6, 0.1]), fall, 1.3);
  const landed = fl.p[1] < 1.52;
  const rp: V3 =
    fall > 0 ? (landed ? [0.02, 1.5, 0.12] : fl.p) : add(top, [0, -0.02, 0.1]);
  return (
    <Stage42
      cam={camLerp(
        C([0.35, 2.3, 1.7], [0, 2.0, 0], 40),
        C([0.5, 1.9, 2.6], [0.05, 1.5, 0], 42),
        ease3(seg(f, bills + 8, bills + 50)),
      )}
      t={t}
      look={LOOK.void}
      filter="saturate(0.35)"
      overlay={caps}
    >
      <group position={top} rotation={[0.9, 0, 0]} scale={[0.6, 0.6, 0.6]}>
        <ContractScroll t={t} glow={0.6} />
      </group>
      <group
        position={rp}
        rotation={fall > 0 ? (landed ? [-1.2, 0, 0.3] : fl.rot) : [0, 0, 0]}
      >
        <Receipt len={fall > 0 ? 1 : pr} />
      </group>
      <group position={[0, 0, 0]}>
        <Citizen t={t} seed={3} c="#8A8F98" />
      </group>
      {[
        [-0.8, -0.5],
        [0.8, -0.6],
        [-1.3, -1.4],
        [1.2, -1.5],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Citizen t={t} seed={i + 5} c="#4E525A" />
        </group>
      ))}
    </Stage42>
  );
};
const FlashMark: React.FC<{ f: number; at: number }> = ({ f, at }) =>
  f >= at && f < at + 6 ? (
    <Glow
      position={[-0.3, 2.0, 0.4]}
      size={2.5 * (1 - (f - at) / 6)}
      color="#FFFFFF"
      opacity={1}
    />
  ) : null;
