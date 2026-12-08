// Worn wardrobe (rule since EP06: clothes are never painted on the body).
// Every garment is its own shell, sitting 0.8-2 cm off the body, with an inner lining you can see
// at the hems, a hem/cuff band, seams, buttons and pockets. Coat skirts are split into panels that
// pivot at the waist and swing with the legs, sleeves end above the wrist so the shirt cuff shows,
// trousers break over the shoe. The body underneath is drawn in the undershirt / sock colours.
import { useMemo } from "react";
import { BackSide, Color, FrontSide, Vector2 } from "three";
import { FOREARM, NECK_BASE, HIP_Y, SHIN, SHOULDER_X, SHOULDER_Y, THIGH, UPPER_ARM, type Arm, type Leg, type Look, type Pose } from "./design";

type V3 = [number, number, number];
export type Wear = "coat" | "shirt" | "tactical" | "jacket" | "hazmat";

export const shade = (hex: string, f: number) => {
  const c = new Color(hex);
  if (f < 1) c.multiplyScalar(f);
  else c.lerp(new Color("#FFFFFF"), f - 1);
  return "#" + c.getHexString();
};

// colours of what is drawn UNDER the clothes (what peeks out at the gaps)
export const underColours = (look: Look) => {
  const w = look.wear;
  const shirt = w === "coat" || w === "jacket" ? look.top2 : shade(look.top, 0.8);
  return { torso: shirt, arm: shirt, leg: "#1C1C20", pelvis: look.pants };
};

const Fab: React.FC<{ c: string; side?: "out" | "in" | "both"; rough?: number }> = ({ c, side = "out", rough = 0.82 }) => (
  <meshStandardMaterial color={c} roughness={rough} metalness={0} side={side === "out" ? FrontSide : side === "in" ? BackSide : 2} />
);

// a fabric shell of revolution: outer cloth + darker lining, so every open edge reads as cloth thickness
const Shell: React.FC<{ prof: [number, number][]; c: string; p?: V3; rot?: V3; s?: V3; phi0?: number; phiLen?: number; lining?: string }> = ({ prof, c, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], phi0 = 0, phiLen = Math.PI * 2, lining }) => {
  const pts = useMemo(() => prof.map(([r, y]) => new Vector2(r, y)), [prof]);
  const inner = useMemo(() => prof.map(([r, y]) => new Vector2(Math.max(0.001, r - 0.006), y)), [prof]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[pts, 28, phi0, phiLen]} />
        <Fab c={c} side="out" />
      </mesh>
      <mesh>
        <latheGeometry args={[inner, 28, phi0, phiLen]} />
        <Fab c={lining ?? shade(c, 0.55)} side="in" />
      </mesh>
    </group>
  );
};
const Tube: React.FC<{ r: number; r2?: number; h: number; c: string; p?: V3; rot?: V3; lining?: string; s?: V3 }> = ({ r, r2, h, c, p = [0, 0, 0], rot = [0, 0, 0], lining, s }) => (
  <Shell prof={[[r2 ?? r, -h / 2], [r, h / 2]]} c={c} p={p} rot={rot} lining={lining} s={s} />
);
const Band: React.FC<{ r: number; t: number; c: string; p?: V3; rot?: V3; s?: V3; arc?: number }> = ({ r, t, c, p = [0, 0, 0], rot = [Math.PI / 2, 0, 0], s = [1, 1, 1], arc = Math.PI * 2 }) => (
  <mesh position={p} rotation={rot} scale={s} castShadow>
    <torusGeometry args={[r, t, 8, 30, arc]} />
    <Fab c={c} rough={0.75} />
  </mesh>
);
const Blk: React.FC<{ s: V3; c: string; p?: V3; rot?: V3; rough?: number; metal?: number }> = ({ s, c, p = [0, 0, 0], rot = [0, 0, 0], rough = 0.8, metal = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={rough} metalness={metal} />
  </mesh>
);
const Btn: React.FC<{ p: V3; c: string; r?: number }> = ({ p, c, r = 0.009 }) => (
  <mesh position={p} rotation={[Math.PI / 2, 0, 0]}>
    <cylinderGeometry args={[r, r, 0.006, 12]} />
    <meshStandardMaterial color={c} roughness={0.35} metalness={0.2} />
  </mesh>
);

// torso profile (radius, height above the hips); scaled x 1.45 / z 0.76 like the chest block
const SX = 1.45;
const SZ = 0.76;
const NECK = NECK_BASE - HIP_Y; // 0.441
const SHY = SHOULDER_Y - HIP_Y; // 0.423
const torsoProf = (loose: number): [number, number][] => [
  [0.112 * loose, -0.03],
  [0.116 * loose, 0.1],
  [0.134 * loose, 0.22],
  [0.146 * loose, 0.33],
  [0.146 * loose, 0.42],
  [0.118 * loose, 0.48],
  [0.062, 0.505],
];
// front-surface depth of the torso shell at height y (for placing plackets/buttons/pockets)
const frontZ = (y: number, loose = 1) => {
  const p = torsoProf(loose);
  for (let i = 0; i < p.length - 1; i++) {
    const [r0, y0] = p[i];
    const [r1, y1] = p[i + 1];
    if (y >= y0 && y <= y1) return (r0 + ((y - y0) / (y1 - y0)) * (r1 - r0)) * SZ + 0.004;
  }
  return 0.1;
};

// ---------------------------------------------------------------- torso garments (inside the spine group)
export const TorsoWear: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  const c = w === "coat" ? (look.coat ?? look.top) : look.top;
  const seam = shade(c, 0.78);
  const loose = w === "hazmat" ? 1.14 : w === "jacket" ? 1.07 : w === "tactical" ? 1.03 : 1.04;
  const open = w === "coat";
  const gap = 0.36; // half-angle of the open front (radians)
  const upper = torsoProf(loose).filter(([, y]) => y >= 0.2);
  const lower = torsoProf(loose).filter(([, y]) => y <= 0.24);
  const shoulderPads = [-1, 1].map((s) => (
    <mesh key={s} position={[s * SHOULDER_X, SHY + 0.016, 0]} scale={[1.12, 0.84, 1.06]} castShadow>
      <sphereGeometry args={[0.07 * (w === "hazmat" ? 1.12 : 1), 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      <Fab c={c} />
    </mesh>
  ));
  return (
    <group>
      {open ? (
        <>
          {/* open coat front above the button, closed below: the white shirt + tie show in the V */}
          <Shell prof={upper} c={c} s={[SX, 1, SZ]} phi0={gap} phiLen={Math.PI * 2 - gap * 2} />
          <Shell prof={lower} c={c} s={[SX, 1, SZ]} />
          {/* lapels: folded-back cloth along the opening, wider at the chest */}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.052, 0.36, frontZ(0.36, loose) + 0.006]} rotation={[-0.12, s * 0.38, s * 0.3]}>
              <Blk s={[0.05, 0.25, 0.012]} c={c} />
              <Blk s={[0.012, 0.25, 0.016]} c={seam} p={[s * 0.026, 0, 0]} />
            </group>
          ))}
          {/* stand collar turned up at the back of the neck */}
          <Shell prof={[[0.064, NECK - 0.03], [0.072, NECK + 0.03], [0.084, NECK + 0.09]]} c={c} phi0={0.9} phiLen={Math.PI * 2 - 1.8} s={[1.15, 1, 1]} />
          <Btn p={[0, 0.215, frontZ(0.215, loose) + 0.004]} c="#121216" r={0.012} />
          {/* hip pocket flaps + chest welt */}
          {[-1, 1].map((s) => (
            <Blk key={s} s={[0.085, 0.026, 0.01]} c={seam} p={[s * 0.115, 0.08, frontZ(0.08, loose) - 0.004]} rot={[0, s * 0.35, 0]} />
          ))}
          <Blk s={[0.06, 0.012, 0.008]} c={seam} p={[-0.1, 0.39, frontZ(0.39, loose) - 0.01]} rot={[0, -0.3, 0]} />
          {/* shirt + tie in the V (separate cloth, not paint) */}
          <group position={[0, 0, 0]}>
            <Blk s={[0.07, 0.04, 0.02]} c={look.top2} p={[0, NECK - 0.005, 0.07]} rot={[-0.35, 0, 0]} />
            {look.tie ? (
              <>
                <Blk s={[0.03, 0.03, 0.02]} c={look.tie} p={[0, NECK - 0.03, 0.09]} />
                <mesh position={[0, 0.33, frontZ(0.33, 1) + 0.002]} rotation={[-0.08, 0, 0]} castShadow>
                  <boxGeometry args={[0.034, 0.2, 0.008]} />
                  <Fab c={look.tie} rough={0.45} />
                </mesh>
              </>
            ) : null}
          </group>
          {/* back vent seam */}
          <Blk s={[0.006, 0.42, 0.006]} c={seam} p={[0, 0.2, -frontZ(0.2, loose) + 0.002]} />
        </>
      ) : (
        <>
          <Shell prof={torsoProf(loose)} c={c} s={[SX, 1, SZ]} />
          {/* side seams */}
          {[-1, 1].map((s) => (
            <Blk key={s} s={[0.006, 0.44, 0.012]} c={seam} p={[s * 0.205 * loose, 0.22, 0]} />
          ))}
        </>
      )}
      {shoulderPads}
      {w === "shirt" ? (
        <>
          {/* button placket following the chest curve, buttons, two chest pockets with flaps */}
          {[0.06, 0.15, 0.24, 0.33, 0.42].map((y) => (
            <group key={y}>
              <Blk s={[0.026, 0.092, 0.006]} c={shade(c, 0.93)} p={[0.004, y, frontZ(y, loose)]} />
              <Btn p={[0.004, y, frontZ(y, loose) + 0.004]} c="#E8E0CC" />
            </group>
          ))}
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.088, 0.355, frontZ(0.355, loose)]} rotation={[0, s * 0.42, 0]}>
              <Blk s={[0.06, 0.07, 0.008]} c={shade(c, 0.96)} />
              <Blk s={[0.064, 0.024, 0.012]} c={seam} p={[0, 0.03, 0.004]} />
              <Btn p={[0, 0.025, 0.012]} c="#E8E0CC" r={0.006} />
            </group>
          ))}
          {/* collar points + band */}
          <Band r={0.05} t={0.012} c={c} p={[0, NECK + 0.005, 0]} s={[1.1, 1, 1]} />
          {[-1, 1].map((s) => (
            <Blk key={s} s={[0.045, 0.06, 0.008]} c={c} p={[s * 0.03, NECK - 0.012, 0.075]} rot={[-0.55, 0, s * 0.7]} />
          ))}
          {/* the shirt tail bloused over the belt */}
          <Band r={0.124} t={0.008} c={shade(c, 0.92)} p={[0, 0.012, 0]} s={[SX * 1.04, SZ * 1.18, 1]} />
        </>
      ) : null}
      {w === "tactical" ? (
        <>
          {/* plate carrier: a separate rigid vest, straps over the shoulders, three mag pouches */}
          <mesh position={[0, 0.31, 0]} scale={[SX * 1.08, 1, SZ * 1.22]} castShadow>
            <cylinderGeometry args={[0.15, 0.14, 0.27, 20, 1, false]} />
            <Fab c="#1B1F26" rough={0.9} />
          </mesh>
          {[-0.068, 0, 0.068].map((x) => (
            <group key={x} position={[x, 0.24, 0.135]}>
              <Blk s={[0.058, 0.085, 0.034]} c="#232831" />
              <Blk s={[0.06, 0.022, 0.038]} c="#2C323C" p={[0, 0.036, 0]} />
            </group>
          ))}
          {[-1, 1].map((s) => (
            <Blk key={s} s={[0.05, 0.012, 0.22]} c="#1B1F26" p={[s * 0.1, 0.46, 0]} rot={[0, 0, -s * 0.12]} />
          ))}
          <Blk s={[0.02, 0.2, 0.06]} c="#2A2F38" p={[0.215, 0.3, 0]} />
          <Band r={0.05} t={0.011} c={c} p={[0, NECK + 0.005, 0]} />
        </>
      ) : null}
      {w === "jacket" ? (
        <>
          {/* bomber: zip, ribbed waistband + collar */}
          {[0.04, 0.14, 0.24, 0.34, 0.44].map((y) => (
            <Blk key={y} s={[0.01, 0.1, 0.006]} c="#9A9AA2" p={[0, y, frontZ(y, loose) + 0.002]} rough={0.3} metal={0.6} />
          ))}
          <Band r={0.116} t={0.018} c={shade(c, 0.7)} p={[0, -0.02, 0]} s={[SX * 1.07, SZ * 1.2, 1]} />
          <Band r={0.055} t={0.016} c={shade(c, 0.7)} p={[0, NECK, 0]} s={[1.1, 1, 1]} />
        </>
      ) : null}
      {w === "hazmat" ? (
        <>
          {/* zip with a storm flap, sagging folds across the belly */}
          <Blk s={[0.03, 0.46, 0.008]} c={shade(c, 0.88)} p={[0.01, 0.24, frontZ(0.3, loose) + 0.004]} />
          {[0.1, 0.17].map((y) => (
            <Band key={y} r={0.13} t={0.006} c={shade(c, 0.86)} p={[0, y, 0.01]} s={[SX * 1.12, SZ * 1.22, 1]} arc={Math.PI} rot={[Math.PI / 2, 0, Math.PI]} />
          ))}
        </>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- coat skirt panels (hip group, follow the legs)
export const SkirtWear: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  if (look.wear !== "coat" && look.wear !== "hazmat") return null;
  const c = look.wear === "coat" ? (look.coat ?? look.top) : look.top;
  const len = look.wear === "coat" ? 0.56 : 0.16;
  const prof: [number, number][] = [
    [0.124, 0.02],
    [0.14, -len * 0.35],
    [0.165, -len * 0.75],
    [0.18, -len],
  ];
  const fl = Math.max(-0.2, Math.min(1.2, pose.legL.lift));
  const fr = Math.max(-0.2, Math.min(1.2, pose.legR.lift));
  const back = Math.max(0, -(fl + fr) / 2) + Math.max(0, (fl + fr) / 2) * 0.25;
  const s: V3 = [SX * 1.04, 1, SZ * 1.18];
  return (
    <group position={[0, 0, 0]}>
      {/* front panels swing with their own leg (cloth hangs, it is not glued to the thigh) */}
      <Shell prof={prof} c={c} s={s} rot={[-Math.max(0, fl) * 0.6, 0, 0]} phi0={0.3} phiLen={1.25} />
      <Shell prof={prof} c={c} s={s} rot={[-Math.max(0, fr) * 0.6, 0, 0]} phi0={Math.PI * 2 - 1.55} phiLen={1.25} />
      {/* back panel with a centre vent; drifts back when a leg strides */}
      <Shell prof={prof} c={c} s={s} rot={[back * 0.35, 0, 0]} phi0={1.6} phiLen={1.44} />
      <Shell prof={prof} c={c} s={s} rot={[back * 0.35, 0, 0]} phi0={3.24} phiLen={1.44} />
    </group>
  );
};

// ---------------------------------------------------------------- sleeves (inside the ArmChain groups)
export const UpperSleeve: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  const c = w === "coat" ? (look.coat ?? look.top) : look.top;
  const k = w === "hazmat" ? 1.22 : w === "jacket" ? 1.1 : 1;
  return <Tube r={0.058 * k} r2={0.056 * k} h={UPPER_ARM - 0.01} c={c} p={[0, -UPPER_ARM / 2 + 0.01, 0]} />;
};
export const ElbowSleeve: React.FC<{ look: Look; arm: Arm }> = ({ look, arm }) => {
  const w = look.wear;
  if (!w) return null;
  const c = w === "coat" ? (look.coat ?? look.top) : look.top;
  const k = w === "hazmat" ? 1.22 : w === "jacket" ? 1.1 : 1;
  const bend = Math.min(1, Math.max(0, arm.elbow / 1.6));
  return (
    <>
      <mesh scale={[1, 1 - 0.1 * bend, 1]} castShadow>
        <sphereGeometry args={[0.056 * k, 18, 12]} />
        <Fab c={c} />
      </mesh>
      {/* bunched folds in the crook of the elbow, deeper as it bends */}
      {[0.03, 0.06].map((y, i) => (
        <Band key={y} r={0.053 * k} t={0.0015 + 0.003 * bend} c={shade(c, 0.85)} p={[0, -y, 0.004]} rot={[Math.PI / 2 + 0.25 * (i ? -1 : 1), 0, 0]} />
      ))}
    </>
  );
};
export const ForeSleeve: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  const c = w === "coat" ? (look.coat ?? look.top) : look.top;
  const k = w === "hazmat" ? 1.22 : w === "jacket" ? 1.1 : 1;
  const h = FOREARM - 0.055;
  return (
    <>
      {/* ends 4 cm above the wrist and flares, so the shirt cuff / wrist shows under it */}
      <Tube r={0.055 * k} r2={0.062 * k} h={h} c={c} p={[0, -h / 2 - 0.005, 0]} />
      {w === "coat" || w === "shirt" ? <Band r={0.061 * k} t={0.006} c={shade(c, 0.78)} p={[0, -h + 0.012, 0]} /> : null}
      {w === "coat" ? <Tube r={0.046} h={0.03} c={look.top2} p={[0, -h - 0.018, 0]} /> : null}
      {w === "jacket" || w === "hazmat" ? <Band r={0.05 * k} t={0.014} c={w === "hazmat" ? "#2A2A2A" : shade(c, 0.7)} p={[0, -h - 0.006, 0]} /> : null}
      {w === "tactical" ? <Band r={0.058} t={0.01} c={shade(c, 0.75)} p={[0, -h + 0.01, 0]} /> : null}
    </>
  );
};

// ---------------------------------------------------------------- trousers (inside the LegChain groups)
export const ThighWear: React.FC<{ look: Look; sx: number }> = ({ look, sx }) => {
  const w = look.wear;
  if (!w) return null;
  const c = look.pants;
  const k = w === "hazmat" ? 1.18 : 1;
  return (
    <>
      <Tube r={0.08 * k} r2={0.074 * k} h={THIGH} c={c} p={[0, -THIGH / 2 + 0.01, 0]} />
      {/* pressed crease */}
      <Blk s={[0.006, THIGH - 0.04, 0.006]} c={shade(c, 1.1)} p={[0, -THIGH / 2, 0.077 * k]} />
      {w === "tactical" ? (
        <group position={[sx * 0.078, -THIGH * 0.55, 0]}>
          <Blk s={[0.024, 0.11, 0.09]} c={shade(c, 0.85)} />
          <Blk s={[0.028, 0.026, 0.094]} c={shade(c, 0.75)} p={[0, 0.045, 0]} />
        </group>
      ) : null}
    </>
  );
};
export const KneeWear: React.FC<{ look: Look; leg: Leg }> = ({ look, leg }) => {
  const w = look.wear;
  if (!w) return null;
  const k = w === "hazmat" ? 1.18 : 1;
  const bend = Math.min(1, Math.max(0, leg.knee / 1.6));
  return (
    <>
      <mesh castShadow>
        <sphereGeometry args={[0.073 * k, 18, 12]} />
        <Fab c={look.pants} />
      </mesh>
      <Band r={0.07 * k} t={0.002 + 0.003 * bend} c={shade(look.pants, 0.85)} p={[0, -0.03, -0.006]} rot={[Math.PI / 2 - 0.3, 0, 0]} />
    </>
  );
};
export const ShinWear: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  const c = look.pants;
  const k = w === "hazmat" ? 1.18 : 1;
  const h = SHIN - 0.015;
  return (
    <>
      <Tube r={0.07 * k} r2={0.076 * k} h={h} c={c} p={[0, -h / 2, 0]} />
      <Blk s={[0.006, h - 0.04, 0.006]} c={shade(c, 1.1)} p={[0, -h / 2, 0.073 * k]} />
      {/* hem: a turned-up band with a slight break over the shoe */}
      <Band r={0.075 * k} t={0.007} c={w === "hazmat" ? "#2A2A2A" : shade(c, 0.75)} p={[0, -h + 0.004, 0.004]} rot={[Math.PI / 2 + 0.12, 0, 0]} />
    </>
  );
};
export const WaistWear: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w || w === "hazmat" || w === "coat") return null;
  const belt = w === "tactical" ? "#15171B" : "#241A14";
  return (
    <group position={[0, 0.06, 0]}>
      <Band r={0.122} t={0.014} c={belt} s={[1.42, 1.0, 1]} rot={[Math.PI / 2, 0, 0]} />
      <Blk s={[0.05, 0.036, 0.014]} c="#B9B39E" p={[0, 0, 0.116 * 1.06 + 0.004]} rough={0.3} metal={0.7} />
      {[-0.11, 0.11, -0.16, 0.16].map((x) => (
        <Blk key={x} s={[0.012, 0.05, 0.01]} c={shade(look.pants, 0.85)} p={[x, 0, Math.sqrt(Math.max(0, 1 - (x / 0.17) ** 2)) * 0.12 + 0.006]} />
      ))}
    </group>
  );
};
