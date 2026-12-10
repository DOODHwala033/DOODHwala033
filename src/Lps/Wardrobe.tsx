// Worn wardrobe (rule since EP06: clothes are never painted on the body).
// Every garment is its own shell, sitting 0.8-2 cm off the body, with an inner lining you can see
// at the hems, a hem/cuff band, seams, buttons and pockets. Coat skirts are split into panels that
// pivot at the waist and swing with the legs, sleeves end above the wrist so the shirt cuff shows,
// trousers break over the shoe. The body underneath is drawn in the undershirt / sock colours.
import { useMemo } from "react";
import { BackSide, Color, FrontSide, Quaternion, Shape, Vector2, Vector3 } from "three";
import { FOREARM, NECK_BASE, HIP_Y, SHIN, SHOULDER_X, SHOULDER_Y, THIGH, UPPER_ARM, type Arm, type Leg, type Look, type Pose } from "./design";

type V3 = [number, number, number];
export type Wear = "coat" | "shirt" | "tactical" | "jacket" | "hazmat" | "batsuit" | "doomarmor" | "hakama" | "suit3" | "suit" | "tailcoat" | "tee" | "gown";

// tailored outer garments: jacket colour comes from look.coat, a shirt shows at the neck and cuffs
const JK = (w?: string): boolean => w === "coat" || w === "suit3" || w === "suit" || w === "tailcoat";

export const shade = (hex: string, f: number) => {
  const c = new Color(hex);
  if (f < 1) c.multiplyScalar(f);
  else c.lerp(new Color("#FFFFFF"), f - 1);
  return "#" + c.getHexString();
};

// colours of what is drawn UNDER the clothes (what peeks out at the gaps)
export const underColours = (look: Look) => {
  const w = look.wear;
  if (w === "doomarmor") return { torso: shade(look.sleeve, 0.7), arm: shade(look.sleeve, 0.7), leg: shade(look.pants, 0.7), pelvis: look.top2 };
  if (w === "hakama") return { torso: look.skin, arm: look.skin, leg: shade(look.pants, 0.7), pelvis: look.pants };
  if (w === "gown") return { torso: look.skin, arm: look.skin, leg: look.skin, pelvis: look.top };
  if (w === "batsuit") return { torso: shade(look.top, 0.85), arm: shade(look.top, 0.85), leg: shade(look.pants, 0.85), pelvis: look.pants };
  const shirt = JK(w) || w === "jacket" ? look.top2 : shade(look.top, 0.8);
  return { torso: shirt, arm: shirt, leg: "#1C1C20", pelvis: look.pants };
};

const Fab: React.FC<{ c: string; side?: "out" | "in" | "both"; rough?: number; metal?: number }> = ({ c, side = "out", rough = 0.82, metal = 0 }) => (
  <meshStandardMaterial color={c} roughness={metal ? Math.min(rough, 0.38) : rough} metalness={metal} side={side === "out" ? FrontSide : side === "in" ? BackSide : 2} />
);

// a fabric shell of revolution: outer cloth + darker lining, so every open edge reads as cloth thickness
const Shell: React.FC<{ prof: [number, number][]; c: string; p?: V3; rot?: V3; s?: V3; phi0?: number; phiLen?: number; lining?: string; metal?: number }> = ({ prof, c, p = [0, 0, 0], rot = [0, 0, 0], s = [1, 1, 1], phi0 = 0, phiLen = Math.PI * 2, lining, metal = 0 }) => {
  const pts = useMemo(() => prof.map(([r, y]) => new Vector2(r, y)), [prof]);
  const inner = useMemo(() => prof.map(([r, y]) => new Vector2(Math.max(0.001, r - 0.006), y)), [prof]);
  return (
    <group position={p} rotation={rot} scale={s}>
      <mesh castShadow receiveShadow>
        <latheGeometry args={[pts, 28, phi0, phiLen]} />
        <Fab c={c} side="out" metal={metal} />
      </mesh>
      <mesh>
        <latheGeometry args={[inner, 28, phi0, phiLen]} />
        <Fab c={lining ?? shade(c, 0.55)} side="in" />
      </mesh>
    </group>
  );
};
const Tube: React.FC<{ r: number; r2?: number; h: number; c: string; p?: V3; rot?: V3; lining?: string; s?: V3; metal?: number }> = ({ r, r2, h, c, p = [0, 0, 0], rot = [0, 0, 0], lining, s, metal }) => (
  <Shell prof={[[r2 ?? r, -h / 2], [r, h / 2]]} c={c} p={p} rot={rot} lining={lining} s={s} metal={metal} />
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
// EP60 refinement: the trapezius slope (neck base -> shoulder) that gives narrow, sloped shoulders
export const ShoulderSlope: React.FC<{ c: string; r?: number }> = ({ c, r = 0.046 }) => (
  <>
    {[-1, 1].map((s) => {
      const ax = s * 0.04, ay = SHOULDER_Y - HIP_Y + 0.07, bx = s * SHOULDER_X * 0.9, by = SHOULDER_Y - HIP_Y - 0.004;
      const L = Math.hypot(bx - ax, by - ay);
      return (
        <mesh key={s} position={[(ax + bx) / 2, (ay + by) / 2, -0.004]} rotation={[0, 0, Math.atan2(-(bx - ax), by - ay)]} scale={[1, 1, 0.85]} castShadow>
          <capsuleGeometry args={[r, L, 6, 14]} />
          <Fab c={c} />
        </mesh>
      );
    })}
  </>
);

export const TorsoWear: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  if (w === "doomarmor") return <DoomTorso look={look} />;
  if (w === "hakama") return <MuscleTorso look={look} />;
  if (w === "gown") return <GownBodice look={look} />;
  const c = JK(w) ? (look.coat ?? look.top) : look.top;
  const seam = shade(c, 0.78);
  const loose = w === "hazmat" ? 1.14 : w === "tee" ? 1.1 : w === "jacket" ? 1.07 : w === "tactical" ? 1.03 : w === "batsuit" ? 1.05 : 1.04;
  const open = JK(w);
  const gap = 0.36; // half-angle of the open front (radians)
  const upper = torsoProf(loose).filter(([, y]) => y >= 0.2);
  const lower = torsoProf(loose).filter(([, y]) => y <= 0.24);
  const shoulderPads = [-1, 1].map((s) => (
    <mesh key={s} position={[s * SHOULDER_X, SHY + (look.slim ? -0.002 : 0.016), 0]} scale={(w === "shirt" || w === "jacket" ? [1.04, 0.7, 1.0] : [1.12, 0.84, 1.06]).map((v, i) => (look.slim ? v * [0.86, 0.62, 0.9][i] : v)) as [number, number, number]} castShadow>
      <sphereGeometry args={[(w === "hazmat" ? 0.078 : w === "batsuit" || w === "tactical" ? 0.07 : 0.064), 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
      <Fab c={c} />
    </mesh>
  ));
  return (
    <group>
      {open ? (
        <>
          {/* open coat front above the button, closed below: the white shirt + tie show in the V */}
          <Shell prof={upper} c={c} s={[SX, 1, SZ]} phi0={gap} phiLen={Math.PI * 2 - gap * 2} />
          {w === "tailcoat" ? (
            // tailcoat: cut away square at the waist in front; only the sides + back continue down into the tails
            <Shell prof={lower} c={c} s={[SX, 1, SZ]} phi0={1.15} phiLen={Math.PI * 2 - 2.3} />
          ) : (
            <Shell prof={lower} c={c} s={[SX, 1, SZ]} />
          )}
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
          {w !== "tailcoat"
            ? [-1, 1].map((s) => (
                <Blk key={s} s={[0.085, 0.026, 0.01]} c={seam} p={[s * 0.115, 0.08, frontZ(0.08, loose) - 0.004]} rot={[0, s * 0.35, 0]} />
              ))
            : null}
          <Blk s={[0.06, 0.012, 0.008]} c={seam} p={[-0.1, 0.39, frontZ(0.39, loose) - 0.01]} rot={[0, -0.3, 0]} />
          {w === "suit3" || w === "tailcoat" ? (
            <>
              {/* the waistcoat: its own buttoned shell inside the open jacket, a shallower V */}
              <Shell prof={torsoProf(1.035).filter(([, y]) => y >= 0.02 && y <= 0.43)} c={look.vest ?? shade(c, 0.9)} s={[SX, 1, SZ]} phi0={0.2} phiLen={Math.PI * 2 - 0.4} lining={shade(look.vest ?? c, 0.6)} />
              {[0.13, 0.2, 0.27, 0.34].map((y) => (
                <Btn key={y} p={[0, y, frontZ(y, 1.035) + 0.003]} c="#2A2420" r={0.007} />
              ))}
              {[-1, 1].map((s2) => (
                <Blk key={s2} s={[0.05, 0.012, 0.008]} c={shade(look.vest ?? c, 0.7)} p={[s2 * 0.085, 0.24, frontZ(0.24, 1.035)]} rot={[0, s2 * 0.4, 0]} />
              ))}
            </>
          ) : null}
          {look.turtleneck ? (
            // a rolled turtleneck: the knit fills the V and folds over twice at the neck (ribbed rings)
            <group>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <Band key={i} r={0.05 + (i % 2) * 0.003 - i * 0.0012} t={0.014} c={shade(look.turtleneck ?? "#111", i % 2 ? 1.18 : 1)} p={[0, NECK - 0.02 + i * 0.02, 0]} s={[1.06, 1, 1]} />
              ))}
              <Blk s={[0.09, 0.14, 0.03]} c={look.turtleneck} p={[0, NECK - 0.1, 0.075]} rot={[-0.15, 0, 0]} />
            </group>
          ) : null}
          {w === "suit3" || (w === "suit" && !look.tie && !look.turtleneck) ? (
            // open-collar shirt: two collar points spread over the jacket lapels, no tie
            [-1, 1].map((s2) => (
              <Blk key={`c${s2}`} s={[0.05, 0.065, 0.008]} c={look.top2} p={[s2 * 0.045, NECK - 0.02, 0.08]} rot={[-0.45, s2 * 0.3, s2 * 0.95]} />
            ))
          ) : null}
          {look.bowtie ? (
            <group position={[0, NECK - 0.02, 0.085]}>
              {/* wing collar: a stiff white band with two small tips folded down, a real bow tie in front */}
              <Band r={0.052} t={0.022} c={look.top2} p={[0, 0.012, -0.075]} s={[1.08, 1, 1]} />
              {[-1, 1].map((s2) => (
                <Blk key={`w${s2}`} s={[0.022, 0.018, 0.006]} c={look.top2} p={[s2 * 0.022, -0.006, 0.004]} rot={[-0.3, 0, s2 * 0.6]} />
              ))}
              {[-1, 1].map((s2) => (
                <mesh key={`b${s2}`} position={[s2 * 0.026, -0.012, 0.012]} rotation={[0, 0, s2 * Math.PI / 2]} castShadow>
                  <coneGeometry args={[0.019, 0.04, 4]} />
                  <Fab c={look.bowtie ?? "#000"} rough={0.4} />
                </mesh>
              ))}
              <Blk s={[0.014, 0.016, 0.014]} c={look.bowtie} p={[0, -0.012, 0.016]} />
            </group>
          ) : null}
          {/* shirt + tie in the V (separate cloth, not paint) */}
          <group position={[0, 0, 0]}>
            {look.bowtie ? null : <Blk s={[0.07, 0.04, 0.02]} c={look.top2} p={[0, NECK - 0.005, 0.07]} rot={[-0.35, 0, 0]} />}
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
          {w === "tee" ? (
            <group>
              {/* crew neck: a ribbed band; soft folds where the loose cotton bunches at the waist + the back */}
              <Band r={0.056} t={0.014} c={shade(c, 0.92)} p={[0, NECK - 0.005, 0]} s={[1.12, 1, 1.05]} />
              {[0.09, 0.15, 0.22].map((y, i) => (
                <Band key={y} r={0.15 * loose} t={0.004} c={shade(c, 0.86)} p={[0.01 * (i - 1), y, 0]} s={[SX * 1.01, SZ * 1.08, 1]} arc={Math.PI * 0.55} rot={[Math.PI / 2 + 0.08 * (i - 1), 0, Math.PI * (0.2 + i * 0.25)]} />
              ))}
            </group>
          ) : null}
          {/* side seams */}
          {[-1, 1].map((s) => (
            <Blk key={s} s={[0.006, 0.3, 0.012]} c={seam} p={[s * 0.19 * loose, 0.17, 0]} />
          ))}
        </>
      )}
      {shoulderPads}
      {look.slim ? <ShoulderSlope c={c} r={0.05} /> : null}
      {look.stetho ? (
        <group>
          {/* stethoscope: tubing hung round the back of the neck, two drops down the chest, a steel chest piece */}
          <Band r={0.075} t={0.008} c={look.stetho} p={[0, NECK - 0.035, -0.005]} s={[1.1, 1, 1.15]} />
          {[-1, 1].map((s2) => (
            <mesh key={s2} position={[s2 * 0.07, 0.36, frontZ(0.36, loose) + 0.012]} rotation={[0.05, 0, s2 * 0.12]} castShadow>
              <cylinderGeometry args={[0.006, 0.006, 0.2, 8]} />
              <meshStandardMaterial color={look.stetho} roughness={0.4} />
            </mesh>
          ))}
          <mesh position={[0.075, 0.25, frontZ(0.25, loose) + 0.016]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.02, 0.02, 0.01, 16]} />
            <meshStandardMaterial color="#C8CCD0" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ) : null}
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
          {look.tie ? (
            <>
              {/* a real tie: knot at the collar, blade over the placket */}
              <Blk s={[0.03, 0.028, 0.02]} c={look.tie} p={[0, NECK - 0.03, 0.083]} rot={[-0.3, 0, 0]} />
              <mesh position={[0.002, 0.3, frontZ(0.3, loose) + 0.008]} rotation={[-0.06, 0, 0]} castShadow>
                <boxGeometry args={[0.036, 0.25, 0.008]} />
                <Fab c={look.tie} rough={0.45} />
              </mesh>
            </>
          ) : null}
          {/* the shirt tail bloused over the belt */}
          <Band r={0.124} t={0.008} c={shade(c, 0.92)} p={[0, 0.012, 0]} s={[SX * 1.04, SZ * 1.18, 1]} />
        </>
      ) : null}
      {w === "batsuit" ? <BatTorso look={look} loose={loose} /> : null}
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
  if (look.wear === "hakama" || look.wear === "doomarmor" || look.wear === "gown") return <PanelSkirt look={look} pose={pose} />;
  if (look.wear === "tailcoat") return <Tails look={look} pose={pose} />;
  if (look.wear === "tee") {
    // the untucked hem: one continuous loose band of cotton past the waistband, swinging a little with the hips
    const tl = Math.max(-0.2, Math.min(1.2, pose.legL.lift));
    const tr = Math.max(-0.2, Math.min(1.2, pose.legR.lift));
    const tilt = (Math.max(0, tl) + Math.max(0, tr)) * 0.12;
    return <Shell prof={[[0.13, 0.05], [0.145, -0.04], [0.152, -0.13]]} c={look.top} s={[SX * 1.08, 1, SZ * 1.38]} rot={[-tilt, 0, 0]} lining={shade(look.top, 0.8)} />;
  }
  if (look.wear !== "coat" && look.wear !== "hazmat" && look.wear !== "suit3" && look.wear !== "suit") return null;
  const c = JK(look.wear) ? (look.coat ?? look.top) : look.top;
  const len = look.wear === "coat" ? 0.56 : look.wear === "suit3" || look.wear === "suit" ? 0.2 : 0.16; // suit jacket: hip length; an untucked tee: just past the waistband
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

// tailcoat tails: two long tapering back panels split by a centre vent, knee-high; they lag behind the body and swing
// out with each stride (driven by the leg lifts) like a real hanging cloth
const Tails: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  const c = look.coat ?? look.top;
  const len = 0.5;
  const prof: [number, number][] = [
    [0.126, 0.02],
    [0.138, -len * 0.3],
    [0.15, -len * 0.7],
    [0.152, -len],
  ];
  const fl = Math.max(-0.2, Math.min(1.2, pose.legL.lift));
  const fr = Math.max(-0.2, Math.min(1.2, pose.legR.lift));
  const s: V3 = [SX * 1.04, 1, SZ * 1.2];
  const swing = (f: number) => Math.max(0, -f) * 0.5 + Math.max(0, f) * 0.18;
  return (
    <group>
      <Shell prof={prof} c={c} s={s} rot={[swing(fl) + 0.06, 0, 0]} phi0={2.3} phiLen={0.8} lining={shade(c, 0.55)} />
      <Shell prof={prof} c={c} s={s} rot={[swing(fr) + 0.06, 0, 0]} phi0={3.18} phiLen={0.8} lining={shade(c, 0.55)} />
      {/* two buttons at the waist seam above the vent */}
      {[-1, 1].map((sd) => <Btn key={sd} p={[sd * 0.035, 0.01, -0.13]} c="#0A0A0C" r={0.008} />)}
    </group>
  );
};

// ---------------------------------------------------------------- sleeves (inside the ArmChain groups)
export const UpperSleeve: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w) return null;
  if (w === "hakama" || w === "gown") return null;
  if (look.shortSleeve) {
    // short sleeve: ends at mid upper-arm with a turned hem; the arm below is bare skin
    const h = UPPER_ARM * 0.5;
    return (
      <>
        <Tube r={0.06} r2={0.064} h={h} c={look.top} p={[0, -h / 2 + 0.01, 0]} />
        <Band r={0.064} t={0.006} c={shade(look.top, 0.78)} p={[0, -h + 0.012, 0]} />
      </>
    );
  }
  if (w === "doomarmor") return <DoomArmPiece look={look} part={"upper"} bend={0} />;
  const c = JK(w) ? (look.coat ?? look.top) : look.top;
  const k = w === "hazmat" ? 1.22 : w === "jacket" ? 1.1 : 1;
  return <Tube r={0.058 * k} r2={0.056 * k} h={UPPER_ARM - 0.01} c={c} p={[0, -UPPER_ARM / 2 + 0.01, 0]} />;
};
export const ElbowSleeve: React.FC<{ look: Look; arm: Arm }> = ({ look, arm }) => {
  const w = look.wear;
  if (!w) return null;
  if (w === "hakama" || w === "gown" || look.shortSleeve) return null;
  if (w === "doomarmor") return <DoomArmPiece look={look} part={"elbow"} bend={arm.elbow} />;
  const c = JK(w) ? (look.coat ?? look.top) : look.top;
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
export const ForeSleeve: React.FC<{ look: Look; sx?: number }> = ({ look, sx = 1 }) => {
  const w = look.wear;
  if (!w) return null;
  if (w === "hakama") return sx < 0 && look.bladeArm ? <BladeArm c={look.bladeArm} /> : null;
  if (w === "gown") return null;
  if (look.shortSleeve) return null;
  if (w === "doomarmor") return <DoomArmPiece look={look} part="fore" bend={0} />;
  const c = JK(w) ? (look.coat ?? look.top) : look.top;
  const k = w === "hazmat" ? 1.22 : w === "jacket" ? 1.1 : 1;
  const h = FOREARM - 0.055;
  return (
    <>
      {/* ends 4 cm above the wrist and flares, so the shirt cuff / wrist shows under it */}
      <Tube r={0.055 * k} r2={0.062 * k} h={h} c={c} p={[0, -h / 2 - 0.005, 0]} />
      {JK(w) || w === "shirt" ? <Band r={0.061 * k} t={0.006} c={shade(c, 0.78)} p={[0, -h + 0.012, 0]} /> : null}
      {JK(w) ? <Tube r={0.046} h={0.03} c={look.top2} p={[0, -h - 0.018, 0]} /> : null}
      {look.watch && sx < 0 ? (
        <group position={[0, -h - 0.045, 0]}>
          <Band r={0.042} t={0.01} c={look.watch} />
          <mesh position={[0, 0, 0.042]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.016, 0.016, 0.008, 20]} />
            <meshStandardMaterial color={look.watch} metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
      ) : null}
      {w === "jacket" || w === "hazmat" ? <Band r={0.05 * k} t={0.014} c={w === "hazmat" ? "#2A2A2A" : shade(c, 0.7)} p={[0, -h - 0.006, 0]} /> : null}
      {w === "tactical" ? <Band r={0.058} t={0.01} c={shade(c, 0.75)} p={[0, -h + 0.01, 0]} /> : null}
      {w === "batsuit" ? (
        <>
          {/* gauntlet: a rigid black shell over the sleeve, flared cuff, three scalloped fins on the outside */}
          <Tube r={0.06} r2={0.066} h={h * 0.62} c={look.glove ?? "#17181C"} p={[0, -h * 0.66, 0]} />
          <Band r={0.064} t={0.006} c={shade(look.glove ?? "#17181C", 1.15)} p={[0, -h * 0.35, 0]} />
          {(look.emblem === "dd" ? [] : [0, 1, 2]).map((i) => (
            <mesh key={i} position={[sx * 0.068, -h * 0.48 - i * 0.045, -0.01]} rotation={[0, 0, sx * -0.5]} castShadow>
              <coneGeometry args={[0.018, 0.06, 3]} />
              <meshStandardMaterial color={look.glove ?? "#17181C"} roughness={0.4} metalness={0.3} />
            </mesh>
          ))}
        </>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- trousers (inside the LegChain groups)
export const ThighWear: React.FC<{ look: Look; sx: number }> = ({ look, sx }) => {
  const w = look.wear;
  if (!w) return null;
  if (w === "hakama" || w === "gown") return null;
  if (w === "doomarmor") return <DoomLegPiece look={look} part="thigh" />;
  const c = look.pants;
  const k = w === "hazmat" ? 1.18 : w === "tee" ? 1.08 : 1; // L's jeans hang baggy
  return (
    <>
      <Tube r={0.08 * k} r2={0.074 * k} h={THIGH} c={c} p={[0, -THIGH / 2 + 0.01, 0]} />
      {w === "tee" ? (
        <>
          {/* denim: outer seam, a front pocket opening, faded knee */}
          <Blk s={[0.006, THIGH - 0.03, 0.008]} c={shade(c, 1.18)} p={[sx * 0.08 * k, -THIGH / 2, 0]} />
          <Blk s={[0.05, 0.006, 0.01]} c={shade(c, 0.75)} p={[sx * 0.045, -0.03, 0.07 * k]} rot={[0, 0, sx * 0.6]} />
        </>
      ) : null}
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
  if (w === "hakama" || w === "gown") return null;
  if (w === "doomarmor") return <DoomLegPiece look={look} part="knee" />;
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
  if (w === "hakama" || w === "gown") return null;
  if (w === "doomarmor") return <DoomLegPiece look={look} part="shin" />;
  const c = look.pants;
  const k = w === "hazmat" ? 1.18 : w === "tee" ? 1.07 : 1;
  const h = SHIN - 0.015;
  return (
    <>
      <Tube r={0.07 * k} r2={0.076 * k} h={h} c={c} p={[0, -h / 2, 0]} />
      <Blk s={[0.006, h - 0.04, 0.006]} c={shade(c, 1.1)} p={[0, -h / 2, 0.073 * k]} />
      {/* hem: a turned-up band with a slight break over the shoe */}
      {w === "batsuit" ? (
        <>
          {/* armoured boots to mid-shin with a turned cuff, the suit tucked in */}
          <Tube r={0.082} r2={0.079} h={h * 0.5} c={look.shoes} p={[0, -h * 0.75, 0]} />
          <Band r={0.083} t={0.009} c={shade(look.shoes, 1.25)} p={[0, -h * 0.5, 0]} />
          <Blk s={[0.05, 0.12, 0.012]} c={shade(look.pants, 0.8)} p={[0, -0.02, 0.078]} />
        </>
      ) : look.barefoot ? (
        // bare feet: the jeans are rolled up twice above the ankle (a thick turned cuff)
        <>
          <Band r={0.079 * k} t={0.016} c={shade(c, 1.12)} p={[0, -h + 0.03, 0]} />
          <Band r={0.081 * k} t={0.012} c={shade(c, 0.9)} p={[0, -h + 0.05, 0]} />
        </>
      ) : (
        <Band r={0.075 * k} t={0.007} c={w === "hazmat" ? "#2A2A2A" : shade(c, 0.75)} p={[0, -h + 0.004, 0.004]} rot={[Math.PI / 2 + 0.12, 0, 0]} />
      )}
    </>
  );
};
export const WaistWear: React.FC<{ look: Look }> = ({ look }) => {
  const w = look.wear;
  if (!w || w === "hazmat" || w === "coat" || w === "hakama" || w === "doomarmor" || w === "tee" || w === "gown") return null; // an untucked tee hides the waistband
  if (w === "batsuit") {
    const g = look.belt ?? "#C9A23A";
    return (
      <group position={[0, 0.06, 0]}>
        {/* utility belt: a gold band, oval buckle, seven capsule pouches round the hips */}
        <Band r={0.124} t={0.02} c={g} s={[1.42, 1.0, 1]} rot={[Math.PI / 2, 0, 0]} />
        <mesh position={[0, 0, 0.126]} rotation={[Math.PI / 2, 0, 0]} scale={[1.4, 1, 1]}>
          <cylinderGeometry args={[0.024, 0.024, 0.014, 20]} />
          <meshStandardMaterial color={shade(g, 1.2)} roughness={0.25} metalness={0.75} />
        </mesh>
        {[-2.4, -1.7, -1.05, 1.05, 1.7, 2.4, 3.14].map((a) => (
          <group key={a} position={[Math.sin(a) * 0.18, -0.005, Math.cos(a) * 0.128]} rotation={[0, a, 0]}>
            <Blk s={[0.04, 0.05, 0.026]} c={shade(g, 0.92)} rough={0.4} metal={0.4} />
            <Blk s={[0.042, 0.014, 0.028]} c={shade(g, 0.75)} p={[0, 0.022, 0.002]} rough={0.4} metal={0.4} />
          </group>
        ))}
      </group>
    );
  }
  const belt = w === "tactical" ? "#15171B" : "#241A14";
  const kit = (
    <>
      {look.beltBadge ? (
        // detective's shield clipped on the belt, front left
        <group position={[0.11, 0, 0.125]} rotation={[0, 0.5, 0]}>
          <Blk s={[0.04, 0.05, 0.006]} c="#2A1E14" rough={0.6} />
          <mesh position={[0, 0.004, 0.006]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.004, 7]} />
            <meshStandardMaterial color="#D8B44A" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ) : null}
      {look.holster ? (
        // hip holster on the right, pistol grip showing
        <group position={[-0.19, -0.05, 0.02]} rotation={[0, 0, 0.05]}>
          <Blk s={[0.04, 0.13, 0.07]} c="#1A1410" rough={0.55} />
          <Blk s={[0.035, 0.06, 0.035]} c="#202226" p={[0, 0.085, -0.012]} rot={[0.3, 0, 0]} rough={0.4} metal={0.4} />
          <Blk s={[0.044, 0.02, 0.074]} c="#2A1E14" p={[0, 0.055, 0]} />
        </group>
      ) : null}
    </>
  );
  return (
    <group position={[0, 0.06, 0]}>
      <Band r={0.122} t={0.014} c={belt} s={[1.42, 1.0, 1]} rot={[Math.PI / 2, 0, 0]} />
      <Blk s={[0.05, 0.036, 0.014]} c="#B9B39E" p={[0, 0, 0.116 * 1.06 + 0.004]} rough={0.3} metal={0.7} />
      {[-0.11, 0.11, -0.16, 0.16].map((x) => (
        <Blk key={x} s={[0.012, 0.05, 0.01]} c={shade(look.pants, 0.85)} p={[x, 0, Math.sqrt(Math.max(0, 1 - (x / 0.17) ** 2)) * 0.12 + 0.006]} />
      ))}
      {kit}
    </group>
  );
};

// ---------------------------------------------------------------- batsuit torso + physics cape
// the bat emblem as a flat shape (outline drawn once)
// a capital D outline (stem + bowl, hollow), for Daredevil's interlocked DD
const ddShape = (() => {
  const sh = new Shape();
  sh.moveTo(-0.5, -0.6);
  sh.lineTo(-0.05, -0.6);
  sh.absarc(-0.05, 0, 0.6, -Math.PI / 2, Math.PI / 2, false);
  sh.lineTo(-0.5, 0.6);
  sh.lineTo(-0.5, -0.6);
  const hole = new Shape();
  hole.moveTo(-0.3, -0.4);
  hole.lineTo(-0.05, -0.4);
  hole.absarc(-0.05, 0, 0.4, -Math.PI / 2, Math.PI / 2, false);
  hole.lineTo(-0.3, 0.4);
  hole.lineTo(-0.3, -0.4);
  sh.holes.push(hole);
  return sh;
})();
const batShape = (() => {
  const sh = new Shape();
  const pts: [number, number][] = [
    [0, 0.2], [0.06, 0.32], [0.1, 0.22], [0.36, 0.36], [0.62, 0.3], [0.9, 0.42], [1, 0.2], [0.86, 0.02], [0.7, 0.12], [0.6, -0.04],
    [0.46, 0.05], [0.3, -0.12], [0.16, -0.06], [0, -0.3],
  ];
  sh.moveTo(0, 0.2);
  for (const [x, y] of pts.slice(1)) sh.lineTo(x, y);
  for (const [x, y] of pts.slice(0, -1).reverse()) sh.lineTo(-x, y);
  return sh;
})();
export const BatTorso: React.FC<{ look: Look; loose: number }> = ({ look, loose }) => {
  const c = look.top;
  const plate = shade(c, 0.82);
  return (
    <group>
      {/* moulded chest armour: a second, harder shell over the suit */}
      <Shell prof={[[0.13 * loose, 0.26], [0.149 * loose, 0.33], [0.149 * loose, 0.42], [0.122 * loose, 0.47]]} c={plate} s={[SX * 1.04, 1, SZ * 1.08]} phi0={-1.5} phiLen={3.0} />
      {/* raised emblem on the plate: the bat, or two interlocked D's (Daredevil) */}
      {look.emblem === "dd" ? (
        [-0.022, 0.022].map((x, i) => (
          <mesh key={i} position={[x, 0.38 - i * 0.012, frontZ(0.37, loose) * 1.08 + 0.006]} scale={[0.05, 0.05, 1]} castShadow>
            <extrudeGeometry args={[ddShape, { depth: 0.006, bevelEnabled: false }]} />
            <meshStandardMaterial color={shade(c, 0.55)} roughness={0.35} metalness={0.2} />
          </mesh>
        ))
      ) : look.emblem === "spider" ? (
        // EP60 the spider: a black two-part body with four bent legs a side, flat on the chest plate
        <group position={[0, 0.375, frontZ(0.37, loose) * 1.08 + 0.004]}>
          <mesh position={[0, 0.012, 0]} scale={[0.011, 0.014, 0.004]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#0C0C0E" roughness={0.35} /></mesh>
          <mesh position={[0, -0.016, 0]} scale={[0.014, 0.022, 0.004]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#0C0C0E" roughness={0.35} /></mesh>
          {[-1, 1].flatMap((sd) =>
            [0.7, 0.25, -0.25, -0.7].map((a, i) => (
              <group key={`${sd}${i}`} position={[sd * 0.008, 0.004 - i * 0.006, 0]} rotation={[0, 0, sd * (Math.PI / 2 - a)]}>
                <Blk s={[0.0028, 0.028, 0.003]} c="#0C0C0E" p={[0, 0.014, 0]} />
                <group position={[0, 0.028, 0]} rotation={[0, 0, sd * (i < 2 ? -0.7 : 0.7)]}><Blk s={[0.0026, 0.024, 0.003]} c="#0C0C0E" p={[0, 0.012, 0]} /></group>
              </group>
            )),
          )}
        </group>
      ) : look.emblem === "none" ? null : (
        <mesh position={[0, 0.37, frontZ(0.37, loose) * 1.08 + 0.006]} scale={[0.09, 0.09, 1]} castShadow>
          <extrudeGeometry args={[batShape, { depth: 0.006, bevelEnabled: false }]} />
          <meshStandardMaterial color="#0C0C0E" roughness={0.35} metalness={0.2} />
        </mesh>
      )}
      {/* segmented abdominal armour */}
      {[0.12, 0.17, 0.22].map((y) => (
        <Band key={y} r={0.118 * loose} t={0.005} c={shade(c, 0.7)} p={[0, y, 0.01]} s={[SX * 1.02, SZ * 1.1, 1]} arc={Math.PI} rot={[Math.PI / 2, 0, Math.PI]} />
      ))}
      <Blk s={[0.006, 0.16, 0.006]} c={shade(c, 0.7)} p={[0, 0.17, frontZ(0.17, loose) + 0.002]} />
      {/* armoured collar the cape clips to */}
      <Shell prof={[[0.06, NECK - 0.03], [0.066, NECK + 0.04]]} c={plate} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.085, NECK - 0.02, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.01, 14]} />
          <meshStandardMaterial color="#6A6E78" roughness={0.3} metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
};

// cape: n hinged panels hanging from the collar, each turned by the physics angles in pose.cape
export const CapeWear: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  if ((look.wear !== "batsuit" && look.wear !== "doomarmor") || !look.cape) return null;
  const ang = pose.cape ?? [0.05, 0.06, 0.07, 0.08];
  const n = ang.length;
  const total = look.wear === "doomarmor" ? 1.32 : 1.22; // collar to the ankles
  const h = total / n;
  const c = look.cape;
  const lining = shade(c, 1.1);
  const seg = (i: number): React.ReactNode => {
    const r0 = 0.17 + i * 0.045;
    const r1 = 0.17 + (i + 1) * 0.045;
    const rel = ang[i] - (i ? ang[i - 1] : 0);
    return (
      <group rotation={[rel, 0, 0]}>
        <group position={[0, -h / 2, 0]}>
          <Shell prof={[[r1, -h / 2], [r0, h / 2 + 0.004]]} c={c} lining={lining} s={[1.3, 1, 0.8]} phi0={Math.PI / 2 - 0.15} phiLen={Math.PI + 0.3} />
        </group>
        <group position={[0, -h, 0]}>
          {i < n - 1 ? seg(i + 1) : look.wear === "doomarmor" ? (
            <Band r={r1} t={0.012} c={shade(c, 0.7)} p={[0, 0, 0]} s={[1.3, 0.8, 1]} arc={Math.PI + 0.3} rot={[Math.PI / 2, 0, Math.PI / 2 - 0.15 + Math.PI]} />
          ) : (
            // scalloped hem: points along the bottom edge
            [-1.05, -0.55, 0, 0.55, 1.05].map((a) => (
              <mesh key={a} position={[Math.sin(a + Math.PI) * r1 * 1.3, -0.03, Math.cos(a + Math.PI) * r1 * 0.8]} rotation={[Math.PI, 0, 0]}>
                <coneGeometry args={[0.04, 0.07, 3]} />
                <meshStandardMaterial color={c} roughness={0.85} side={2} />
              </mesh>
            ))
          )}
        </group>
      </group>
    );
  };
  return <group position={[0, NECK - 0.01, -0.02]}>{seg(0)}</group>;
};

// ---------------------------------------------------------------- Doctor Doom: armour under a belted wool tunic
const METAL = 0.85;
export const DoomTorso: React.FC<{ look: Look }> = ({ look }) => {
  const steel = look.sleeve;
  const g = look.top; // tunic green
  const gold = look.belt ?? "#C9A43A";
  return (
    <group>
      {/* the steel cuirass is its own shell under everything */}
      <Shell prof={torsoProf(1.03)} c={steel} s={[SX, 1, SZ]} metal={METAL} />
      {/* the tunic: heavy wool, V-neck showing the steel gorget, side-laced, longer at the back */}
      <Shell prof={torsoProf(1.085).filter(([, y]) => y <= 0.47)} c={g} s={[SX, 1, SZ]} lining={shade(g, 0.6)} />
      {[-1, 1].map((s) => (
        <Blk key={s} s={[0.012, 0.14, 0.01]} c={shade(g, 0.62)} p={[s * 0.035, 0.39, frontZ(0.39, 1.085) + 0.004]} rot={[0, 0, s * 0.35]} />
      ))}
      {/* side lacing */}
      {[-1, 1].flatMap((s) => [0.14, 0.2, 0.26, 0.32].map((y) => <Blk key={`${s}${y}`} s={[0.006, 0.006, 0.05]} c="#2A1E12" p={[s * 0.215, y, 0]} rot={[0, 0, s * 0.6]} />))}
      {/* steel gorget at the neck, two lames */}
      <Shell prof={[[0.062, NECK - 0.035], [0.074, NECK + 0.035]]} c={steel} metal={METAL} />
      <Band r={0.07} t={0.006} c={shade(steel, 1.15)} p={[0, NECK - 0.03, 0]} />
      {/* layered pauldrons: three steel lames each, rivets */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * SHOULDER_X * 1.02, SHY + 0.02, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[s * i * 0.012, -i * 0.03, 0]} scale={[1.2 - i * 0.05, 0.75, 1.08]} castShadow>
              <sphereGeometry args={[0.078 - i * 0.004, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={shade(steel, 1 - i * 0.06)} roughness={0.32} metalness={METAL} />
            </mesh>
          ))}
          <Btn p={[s * 0.03, 0.04, 0.05]} c={gold} r={0.007} />
        </group>
      ))}
      {/* the belt: thick leather with the round gold Latverian buckle */}
      <Band r={0.126} t={0.019} c="#3A2614" p={[0, 0.06, 0]} s={[SX * 1.0, SZ * 1.32, 1]} />
      <mesh position={[0, 0.06, 0.142]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.036, 0.036, 0.016, 28]} />
        <meshStandardMaterial color={gold} roughness={0.25} metalness={0.9} />
      </mesh>
      <mesh position={[0, 0.06, 0.151]}>
        <torusGeometry args={[0.024, 0.004, 8, 24]} />
        <meshStandardMaterial color={shade(gold, 0.7)} roughness={0.3} metalness={0.9} />
      </mesh>
    </group>
  );
};
export const DoomArmPiece: React.FC<{ look: Look; part: "upper" | "elbow" | "fore"; bend: number }> = ({ look, part, bend }) => {
  const steel = look.sleeve;
  if (part === "upper")
    return (
      <>
        <Tube r={0.058} r2={0.054} h={UPPER_ARM - 0.02} c={steel} p={[0, -UPPER_ARM / 2 + 0.01, 0]} metal={METAL} />
        {[0.08, 0.16].map((y) => <Band key={y} r={0.058} t={0.005} c={shade(steel, 0.7)} p={[0, -y, 0]} />)}
      </>
    );
  if (part === "elbow")
    return (
      <mesh scale={[1, 1 - 0.08 * Math.min(1, bend / 1.6), 1.1]} castShadow>
        <sphereGeometry args={[0.058, 18, 12]} />
        <meshStandardMaterial color={shade(steel, 1.08)} roughness={0.3} metalness={METAL} />
      </mesh>
    );
  const h = FOREARM - 0.04;
  return (
    <>
      {/* gauntlet: flared steel cuff, segmented, a dark leather glove under */}
      <Tube r={0.056} r2={0.07} h={h} c={steel} p={[0, -h / 2, 0]} metal={METAL} />
      {[0.35, 0.6, 0.85].map((k) => <Band key={k} r={0.058 + 0.012 * k} t={0.005} c={shade(steel, 0.68)} p={[0, -h * k, 0]} />)}
    </>
  );
};
export const DoomLegPiece: React.FC<{ look: Look; part: "thigh" | "knee" | "shin" }> = ({ look, part }) => {
  const steel = look.pants;
  if (part === "thigh") return <Tube r={0.08} r2={0.072} h={THIGH - 0.02} c={shade(steel, 0.9)} p={[0, -THIGH / 2 + 0.01, 0]} metal={METAL} />;
  if (part === "knee")
    return (
      <mesh position={[0, 0, 0.02]} scale={[1, 1, 1.15]} castShadow>
        <sphereGeometry args={[0.074, 18, 12]} />
        <meshStandardMaterial color={shade(steel, 1.1)} roughness={0.3} metalness={METAL} />
      </mesh>
    );
  const h = SHIN - 0.015;
  return (
    <>
      <Tube r={0.07} r2={0.074} h={h} c={steel} p={[0, -h / 2, 0]} metal={METAL} />
      <Blk s={[0.012, h - 0.05, 0.012]} c={shade(steel, 1.2)} p={[0, -h / 2, 0.072]} metal={0.9} rough={0.3} />
      <Tube r={0.085} r2={0.082} h={h * 0.4} c={look.shoes} p={[0, -h * 0.8, 0]} />
    </>
  );
};

// ---------------------------------------------------------------- Mahoraga: bare sculpted torso, pleated hakama, obi
export const MuscleTorso: React.FC<{ look: Look }> = ({ look }) => {
  const sk = look.skin;
  const deep = shade(sk, 0.86);
  const sash = look.top2;
  return (
    <group>
      {/* pectorals + abdominal blocks + obliques: raised skin forms, not paint */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.075, 0.37, frontZ(0.37, 1) - 0.02]} rotation={[0.15, s * 0.3, 0]} scale={[1.25, 0.8, 0.55]} castShadow>
          <sphereGeometry args={[0.07, 20, 14]} />
          <meshStandardMaterial color={sk} roughness={0.55} />
        </mesh>
      ))}
      {[0.27, 0.21, 0.15].flatMap((y) =>
        [-1, 1].map((s) => (
          <mesh key={`${y}${s}`} position={[s * 0.03, y, frontZ(y, 1) - 0.012]} scale={[1, 0.8, 0.45]} castShadow>
            <sphereGeometry args={[0.03, 14, 10]} />
            <meshStandardMaterial color={sk} roughness={0.55} />
          </mesh>
        )),
      )}
      <Blk s={[0.004, 0.17, 0.004]} c={deep} p={[0, 0.2, frontZ(0.2, 1) + 0.004]} />
      {[-1, 1].map((s) => (
        <Blk key={s} s={[0.004, 0.12, 0.004]} c={deep} p={[s * 0.11, 0.2, frontZ(0.2, 1) - 0.01]} rot={[0, 0, s * 0.35]} />
      ))}
      {/* obi: a wide pale sash wound twice, knot at the left hip */}
      <Band r={0.13} t={0.03} c={sash} p={[0, 0.05, 0]} s={[SX * 1.02, SZ * 1.3, 1]} />
      <Band r={0.132} t={0.008} c={shade(sash, 0.75)} p={[0, 0.085, 0]} s={[SX * 1.02, SZ * 1.3, 1]} />
      <mesh position={[0.17, 0.05, 0.07]} scale={[1, 0.8, 0.7]} castShadow>
        <sphereGeometry args={[0.035, 14, 10]} />
        <meshStandardMaterial color={sash} roughness={0.8} />
      </mesh>
    </group>
  );
};
// EP58 evening gown bodice: a fitted satin shell that stops at the bust (bare shoulders), a straight neckline band,
// two thin straps over the shoulders and a sash at the waist (look.top2)
export const GownBodice: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.top;
  const prof = torsoProf(1.015).filter(([, y]) => y <= 0.34);
  return (
    <group>
      <Shell prof={[...prof, [0.146 * 1.015, 0.37]]} c={c} s={[SX, 1, SZ]} />
      <Band r={0.146} t={0.008} c={shade(c, 0.8)} p={[0, 0.37, 0]} s={[SX * 1.02, SZ * 1.06, 1]} />
      {[-1, 1].map((sx) => (
        <Blk key={sx} s={[0.012, 0.13, 0.008]} c={shade(c, 0.85)} p={[sx * 0.1, 0.43, frontZ(0.4) - 0.01]} rot={[-0.35, 0, sx * 0.08]} rough={0.4} />
      ))}
      <Band r={0.118} t={0.016} c={look.top2} p={[0, 0.06, 0]} s={[SX * 1.0, SZ * 1.08, 1]} />
    </group>
  );
};

// the hakama (or Doom's tunic skirt): split panels hinged at the waist, each swinging with its leg;
// hakama panels are long, wide and pleated; the obi tails hang from the knot and swing too
export const PanelSkirt: React.FC<{ look: Look; pose: Pose }> = ({ look, pose }) => {
  const hak = look.wear === "hakama";
  const gown = look.wear === "gown"; // evening gown: floor-length satin panels with soft folds
  const c = hak ? look.pants : look.top;
  const len = hak ? 0.98 : gown ? 0.9 : 0.46;
  const flare = hak ? 0.32 : gown ? 0.27 : 0.2;
  const gp = gown ? 0.16 : 0; // gown panel overlap (rad)
  const prof: [number, number][] = [
    [0.126, 0.03],
    [0.15, -len * 0.3],
    [flare * 0.85, -len * 0.7],
    [flare, -len],
  ];
  const fl = Math.max(-0.3, Math.min(1.3, pose.legL.lift));
  const fr = Math.max(-0.3, Math.min(1.3, pose.legR.lift));
  const back = Math.max(0, -(fl + fr) / 2) + Math.max(0, (fl + fr) / 2) * 0.25;
  const sc: V3 = [SX * 1.04, 1, SZ * 1.22];
  const lining = shade(c, 0.55);
  // pleats: dark fold lines lying on the cloth, running from the waist to the hem along the flare
  const pleats = (phi0: number, phiLen: number, rot: V3) =>
    hak || gown
      ? Array.from({ length: 5 }).map((_, i) => {
          const ph = phi0 + ((i + 0.5) * phiLen) / 5;
          const top = new Vector3(Math.sin(ph) * 0.13 * sc[0] * 1.02, 0.0, Math.cos(ph) * 0.13 * sc[2] * 1.02);
          const bot = new Vector3(Math.sin(ph) * flare * sc[0] * 1.02, -len, Math.cos(ph) * flare * sc[2] * 1.02);
          const d = bot.clone().sub(top);
          const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), d.clone().normalize());
          return (
            <group key={i} rotation={rot}>
              <mesh position={top.clone().add(bot).multiplyScalar(0.5)} quaternion={q}>
                <cylinderGeometry args={[0.003, 0.005, d.length(), 5]} />
                <meshStandardMaterial color={shade(c, 0.5)} roughness={0.9} />
              </mesh>
            </group>
          );
        })
      : null;
  // flutter: a shockwave or blast backwash flares the panels (front lifts, back kicks out), then the cloth settles
  const fk = pose.flutter ?? 0;
  const fL: V3 = [-Math.max(0, fl) * 0.55 + Math.min(0, fl) * 0.2 - fk * 0.35, 0, fk * 0.12];
  const fR: V3 = [-Math.max(0, fr) * 0.55 + Math.min(0, fr) * 0.2 - fk * 0.35, 0, -fk * 0.12];
  const bk: V3 = [back * 0.35 + fk * 0.45, 0, 0];
  return (
    <group>
      {/* a gown's panels overlap (one closed skirt); hakama/tunic panels keep their slits */}
      <Shell prof={prof} c={c} s={sc} rot={fL} phi0={0.12 - gp} phiLen={1.4 + gp * 2} lining={lining} />
      {pleats(0.12, 1.4, fL)}
      <Shell prof={prof} c={c} s={sc} rot={fR} phi0={Math.PI * 2 - 1.52 - gp} phiLen={1.4 + gp * 2} lining={lining} />
      {pleats(Math.PI * 2 - 1.52, 1.4, fR)}
      <Shell prof={prof} c={c} s={sc} rot={bk} phi0={1.55 - gp} phiLen={1.56 + gp * 2} lining={lining} />
      <Shell prof={prof} c={c} s={sc} rot={bk} phi0={3.17 - gp} phiLen={1.56 + gp * 2} lining={lining} />
      {hak || gown ? pleats(1.55, 3.12, bk) : null}
      {!hak ? <Band r={flare * 0.98} t={0.01} c={shade(c, 0.55)} p={[0, -len + 0.012, 0]} s={[sc[0], sc[2], 1]} /> : null}
      {hak && look.top2
        ? [-1, 1].map((s) => (
            // obi tails from the knot: swing with the near leg
            <group key={s} position={[0.17 + s * 0.012, 0.03, 0.07]} rotation={[-(s > 0 ? Math.max(0, fl) : Math.max(0, fr)) * 0.3 + 0.05, 0, 0.05 * s]}>
              <Blk s={[0.04, 0.34, 0.008]} c={look.top2} p={[0, -0.17, 0]} rough={0.85} />
            </group>
          ))
        : null}
    </group>
  );
};
export const BladeArm: React.FC<{ c: string }> = ({ c }) => (
  // the Sword of Extermination: a long single-edged blade growing from the back of the right forearm
  <group position={[-0.06, -FOREARM * 0.4, -0.01]} rotation={[0.05, 0, -0.06]}>
    <mesh position={[0, -0.32, 0]} castShadow>
      <boxGeometry args={[0.018, 0.78, 0.07]} />
      <meshStandardMaterial color={c} roughness={0.15} metalness={0.9} />
    </mesh>
    <mesh position={[0, -0.32, 0.038]}>
      <boxGeometry args={[0.006, 0.76, 0.01]} />
      <meshStandardMaterial color="#F4F6FA" roughness={0.05} metalness={1} />
    </mesh>
    <mesh position={[0, -0.73, 0.012]} rotation={[0, 0, Math.PI]}>
      <coneGeometry args={[0.04, 0.1, 3]} />
      <meshStandardMaterial color={c} roughness={0.15} metalness={0.9} />
    </mesh>
    <Tube r={0.05} r2={0.058} h={0.08} c="#C9B98A" p={[0, 0.03, 0.03]} metal={0.6} />
  </group>
);
