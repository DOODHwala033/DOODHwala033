// LPS-EP01 v2 sets (Y up; a character at an anchor faces +Z at yaw 0). New: rooftop, studio,
// motel exterior (night / dawn), motel room. Reused from EP02: cbi, darkroom, student, street, car.
// The story's mechanic, the ink shadow, lives here as stylised floor shapes driven per shot.
import { CanvasTexture, SRGBColorSpace } from "three";
import { ANCHORS as A2, Screen, Smiley, SET_LIGHT as L2, SET_VIEWS as V2, type SetProps as SP2 } from "../LpsEp02/sets";

type V3 = [number, number, number];
export type Anchor = { p: V3; yaw: number };
export const ANCHORS: Record<string, Anchor> = {
  ...A2,
  "roof.lie": { p: [0, 0, 0.9], yaw: 0 },
  "roof.center": { p: [0, 0.1, 0], yaw: 0 },
  "roof.stand": { p: [1.2, 0, 0.4], yaw: 0 },
  "roof.pigeon": { p: [1.25, 0.12, 3.0], yaw: 0 },
  "studio.guest": { p: [0.75, 0, 0], yaw: -25 },
  "studio.host": { p: [-0.75, 0, 0], yaw: 25 },
  "motel.door7": { p: [0, 1.1, -3.0], yaw: 0 },
  "motel.lot": { p: [2.2, 0, 2.6], yaw: 200 },
  "room.bed_edge": { p: [-1.25, 0, -0.55], yaw: 35 },
  "room.wall_sit": { p: [-2.05, 0, -1.95], yaw: 40 },
  "room.doorway": { p: [0, 0, 2.15], yaw: 180 },
  "room.doorway_in": { p: [0.05, 0, 1.75], yaw: 180 },
  "room.step_in": { p: [0.1, 0, 1.35], yaw: 180 },
  "room.wall_paint": { p: [1.85, 0, 0.1], yaw: 90 },
  "room.floor_mid": { p: [-0.5, 0, 0.3], yaw: 0 },
  "room.bulb": { p: [0, 2.42, 2.0], yaw: 180 },
  "room.door_handle": { p: [0.36, 1.0, 2.36], yaw: 180 },
};

export type SetProps = SP2 & { night?: boolean };
const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string; ei?: number; rot?: V3 }> = ({ p, s, c, r = 0.7, e, ei = 0, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; rot?: V3 }> = ({ p, r, r2, h, c, seg = 20, rough = 0.6, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} />
  </mesh>
);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

// ---------------------------------------------------------------- ink shadow (stylised, high contrast)
let INK: CanvasTexture | null = null;
const inkTex = () => {
  if (INK) return INK;
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 128, 512);
  g.fillStyle = "#000";
  // a long body strip with a head blob at the far end, soft edges
  g.filter = "blur(5px)";
  g.beginPath();
  g.moveTo(40, 500);
  g.quadraticCurveTo(64, 260, 46, 110);
  g.lineTo(82, 110);
  g.quadraticCurveTo(64, 260, 88, 500);
  g.closePath();
  g.fill();
  g.beginPath();
  g.ellipse(64, 70, 30, 40, 0, 0, Math.PI * 2);
  g.fill();
  INK = new CanvasTexture(c);
  INK.colorSpace = SRGBColorSpace;
  return INK;
};
/** A shadow lying on the floor from `from` toward `to`, `k` = 0..1 of the full length. */
export const InkShadow: React.FC<{ from: [number, number]; to: [number, number]; k: number; w?: number; o?: number; y?: number }> = ({ from, to, k, w = 0.55, o = 0.82, y = 0.012 }) => {
  if (k <= 0.01 || o <= 0.01) return null;
  const dx = to[0] - from[0];
  const dz = to[1] - from[1];
  const L = Math.hypot(dx, dz) * k;
  const ang = Math.atan2(dx, dz);
  const cx = from[0] + (dx / Math.hypot(dx, dz)) * (L / 2);
  const cz = from[1] + (dz / Math.hypot(dx, dz)) * (L / 2);
  return (
    <mesh position={[cx, y, cz]} rotation={[-Math.PI / 2, 0, -ang + Math.PI]}>
      <planeGeometry args={[w, L]} />
      <meshBasicMaterial map={inkTex()} transparent opacity={o} depthWrite={false} />
    </mesh>
  );
};
/** Contact flash where two shadows meet: a black ring + white spark, grows and fades. */
export const ContactFlash: React.FC<{ at: [number, number]; t: number }> = ({ at, t }) => {
  if (t < 0 || t > 1) return null;
  return (
    <group position={[at[0], 0.02, at[1]]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh>
        <ringGeometry args={[0.15 + t * 0.6, 0.22 + t * 0.62, 40]} />
        <meshBasicMaterial color="#000" transparent opacity={1 - t} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.12 * (1 - t), 24]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={1 - t} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- rooftop
const Cloud: React.FC<{ p: V3; s: number }> = ({ p, s }) => (
  <group position={p} scale={s}>
    {[[0, 0, 0, 1], [0.9, -0.1, 0.1, 0.75], [-0.9, -0.15, 0, 0.7], [0.3, 0.35, 0, 0.7]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 16, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={1} emissive="#DDE8F4" emissiveIntensity={0.35} />
      </mesh>
    ))}
  </group>
);
const Pigeon: React.FC<{ p: V3; hop: number; frozen: boolean; flyK: number; f: number }> = ({ p, hop, frozen, flyK, f }) => {
  const jit = frozen ? Math.sin(f * 2.7) * 0.004 : 0;
  return (
    <group position={[p[0] + jit, p[1] - 0.12 + hop + flyK * 2.5, p[2] - flyK * 1.5]} rotation={[0, Math.PI * 0.6, 0]} scale={1.5}>
      <mesh position={[0, 0.08, 0.1]} rotation={[0.5, 0, 0]} scale={[0.045, 0.012, 0.07]}>
        <sphereGeometry args={[1, 8, 6]} />
        <meshStandardMaterial color="#4A4D57" roughness={0.7} />
      </mesh>
      {[-1, 1].map((sg) => (
        <mesh key={`leg${sg}`} position={[sg * 0.02, 0.015, 0]}>
          <cylinderGeometry args={[0.005, 0.005, 0.04, 6]} />
          <meshStandardMaterial color="#D9826A" />
        </mesh>
      ))}
      <mesh position={[0, 0.125, -0.06]} scale={[0.04, 0.05, 0.04]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshStandardMaterial color="#6E8A86" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.09, 0]} scale={[0.06, 0.06, 0.1]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#8C8F99" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.15, -0.08]}>
        <sphereGeometry args={[0.035, 10, 8]} />
        <meshStandardMaterial color="#4A4D57" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.145, -0.115]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.009, 0.03, 6]} />
        <meshStandardMaterial color="#E0B050" />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.065, 0.1 + flyK * 0.03, 0]} rotation={[0, 0, s * (0.2 + flyK * Math.sin(f * 1.6) * 1.2)]} scale={[0.02, 0.05, 0.09]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshStandardMaterial color="#6E717C" />
        </mesh>
      ))}
    </group>
  );
};
const Rooftop: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const cloudOver = shot === "S15" ? ease((lf - len * 0.15) / (len * 0.35)) : 0;
  const sun = 1 - 0.75 * cloudOver;
  // ink shadow + pigeon state by shot
  const stand: [number, number] = [ANCHORS["roof.stand"].p[0], ANCHORS["roof.stand"].p[2]];
  const bird: [number, number] = [ANCHORS["roof.pigeon"].p[0], ANCHORS["roof.pigeon"].p[2]];
  let shadowK = 0;
  let shadowO = 0.85;
  if (shot === "S13") shadowK = ease((lf - 7) / Math.max(8, len - 9)) * 0.9;
  if (shot === "S14") shadowK = 0.9 + 0.1 * ease(lf / (len * 0.5));
  if (shot === "S15") {
    shadowK = 1;
    shadowO = 0.85 * (1 - cloudOver);
  }
  const hopT = shot === "S14" ? Math.min(lf, len * 0.5) / (len * 0.5) : 0;
  const hop = shot === "S14" ? Math.sin(Math.min(1, hopT) * Math.PI * 0.5) * 0.22 : 0;
  const frozen = shot === "S14" && lf >= len * 0.5;
  const flyK = shot === "S15" ? ease((lf - len * 0.4) / (len * 0.5)) : 0;
  return (
    <group>
      <Bx p={[0, -0.1, 0]} s={[14, 0.2, 14]} c="#C2BCB0" r={0.9} />
      {[[0, 7], [0, -7], [7, 0], [-7, 0]].map(([x, z], i) => (
        <Bx key={i} p={[x, 0.5, z]} s={x ? [0.2, 1, 14] : [14, 1, 0.2]} c="#ADA79C" r={0.9} />
      ))}
      <Cy p={[-4, 1.1, -4]} r={1.0} h={2.2} c="#7C8A96" seg={16} />
      {[0, 1, 2].map((i) => (
        <Bx key={i} p={[3.6 + i * 0.95, 0.4, -4.6]} s={[0.85, 0.8, 0.85]} c="#DAD8D0" r={0.5} />
      ))}
      <Bx p={[-2.5, 1.75, -2.5]} s={[5, 0.012, 0.012]} c="#333" />
      {["#E86A5A", "#F4F1EA", "#7AA6D6", "#F2C14E", "#F4F1EA"].map((c, i) => (
        <Bx key={i} p={[-4.5 + i, 1.45 + Math.sin(f / 9 + i) * 0.02, -2.5]} s={[0.55, 0.55, 0.02]} c={c} rot={[Math.sin(f / 11 + i) * 0.08, 0, 0]} />
      ))}
      {/* case files around the lying spot (persist in C2 and C6) */}
      {!shot.startsWith("D") && Array.from({ length: 9 }).map((_, i) => {
        const a = i * 0.75;
        return <Bx key={i} p={[Math.cos(a) * 1.0 + 0.1, 0.004, 0.0 + Math.sin(a) * 0.9]} s={[0.24, 0.006, 0.32]} c="#F3EEDF" r={0.8} rot={[0, a, 0]} />;
      })}
      {/* skyline */}
      {Array.from({ length: 16 }).map((_, i) => {
        const h = 8 + ((i * 37) % 11) * 2.4;
        return <Bx key={i} p={[-30 + i * 4, h / 2 - 10, -22 - (i % 3) * 3]} s={[3.3, h, 3.3]} c={["#9DB4CC", "#B9C7D6", "#8EA3BA"][i % 3]} r={0.8} />;
      })}
      {/* drifting clouds; one slides over the sun in S15 */}
      <Cloud p={[-6 + ((f * 0.01) % 12), 9, -18]} s={2.2} />
      <Cloud p={[8 - ((f * 0.008) % 14), 11, -24]} s={2.8} />
      <Cloud p={[2 + 6 * (1 - cloudOver), 7, -10]} s={2.0} />
      <Pigeon p={[bird[0], ANCHORS["roof.pigeon"].p[1], bird[1]]} hop={hop} frozen={frozen} flyK={flyK} f={f} />
      <InkShadow from={stand} to={[bird[0], bird[1] + 0.25]} k={shadowK} o={shadowO} w={0.6} />
      {shot === "S14" ? <ContactFlash at={bird} t={(lf - len * 0.5) / 10} /> : null}
      <directionalLight position={[3, 8, -6]} intensity={2.4 * sun} color="#FFF1D8" />
      <hemisphereLight args={["#CFE4FF", "#9C8E7A", 0.9 * (0.6 + 0.4 * sun)]} />
    </group>
  );
};

// ---------------------------------------------------------------- TV studio
const Studio: React.FC<SetProps> = ({ f }) => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[9, 0.1, 9]} c="#1D1F26" r={0.25} />
    <Bx p={[0, 1.8, -2.6]} s={[7, 3.4, 0.12]} c="#2B3A66" r={0.3} />
    <Screen p={[0, 1.9, -2.53]} w={6.4} h={3.0} glow={0.9} draw={(g, W, H) => {
      const grd = g.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, "#3A1E6E");
      grd.addColorStop(1, "#1E4A8E");
      g.fillStyle = grd;
      g.fillRect(0, 0, W, H);
      for (let i = 0; i < 9; i++) {
        g.fillStyle = `rgba(255,255,255,${0.05 + 0.04 * Math.sin(f / 10 + i)})`;
        g.fillRect((i * W) / 9, 0, 3, H);
      }
      g.fillStyle = "#E0252B";
      g.fillRect(24, 24, 120, 44);
      g.fillStyle = "#FFF";
      g.font = "800 30px Inter, sans-serif";
      g.fillText("LIVE", 44, 58);
      g.font = "800 40px Inter, sans-serif";
      g.fillText("WHO IS RED JOHN?", 24, H - 40);
    }} />
    {[-0.75, 0.75].map((x) => (
      <group key={x} position={[x, 0, 0]} rotation={[0, x > 0 ? (-25 * Math.PI) / 180 : (25 * Math.PI) / 180, 0]}>
        <Bx p={[0, 0.43, 0.02]} s={[0.6, 0.1, 0.56]} c="#E8E6DF" r={0.5} />
        <Bx p={[0, 0.78, -0.27]} s={[0.6, 0.62, 0.08]} c="#E8E6DF" r={0.5} />
        <Cy p={[0, 0.2, 0]} r={0.04} h={0.38} c="#9AA0AA" rough={0.3} />
      </group>
    ))}
    <Bx p={[0, 0.5, 0.9]} s={[1.1, 0.06, 0.5]} c="#C9CED6" r={0.3} />
    {[-2.4, 2.4].map((x) => (
      <group key={x} position={[x, 0, 2.2]}>
        <Cy p={[0, 1.0, 0]} r={0.025} h={2.0} c="#333" />
        <Bx p={[0, 2.05, 0]} s={[0.4, 0.3, 0.3]} c="#222" e="#FFF6E0" ei={0.8} />
      </group>
    ))}
    <pointLight position={[0, 2.6, 2.2]} intensity={6} distance={7} decay={1.3} color="#FFF3E0" />
    <pointLight position={[2.2, 2.2, -1.6]} intensity={4} distance={5} decay={1.4} color="#FF4FA3" />
  </group>
);

// ---------------------------------------------------------------- motel exterior (night rain / dawn)
const MotelExt: React.FC<SetProps> = ({ shot, lf, f }) => {
  const dawn = shot === "S32";
  const neonOn = dawn ? false : !(lf >= 8 && lf <= 10);
  return (
    <group>
      <Bx p={[0, -0.05, 0]} s={[26, 0.1, 18]} c={dawn ? "#5A5450" : "#2E3138"} r={0.2} />
      <Bx p={[0, 2.6, -4.6]} s={[22, 5.2, 3]} c={dawn ? "#D8B898" : "#B8A68C"} r={0.8} />
      {Array.from({ length: 9 }).map((_, i) => (
        <group key={i} position={[-9.6 + i * 2.4, 0, -3.08]}>
          <Bx p={[0, 1.05, 0]} s={[0.9, 2.1, 0.06]} c="#6E4A33" r={0.6} />
          <Bx p={[1.0, 1.4, 0]} s={[0.8, 0.8, 0.05]} c={i === 4 && !dawn && shot === "S19" && lf > 18 ? "#14141C" : "#FFE2A8"} e={i === 4 && !dawn && shot === "S19" && lf > 18 ? "#000" : "#FFD48A"} ei={dawn ? 0.2 : 0.8} />
        </group>
      ))}
      <Bx p={[0, 1.6, -3.04]} s={[0.4, 0.22, 0.02]} c="#F4F1EA" />
      <Bx p={[6.4, 4.6, -3.0]} s={[2.8, 0.75, 0.12]} c="#FF3D7F" e="#FF3D7F" ei={neonOn ? 5 : 0.3} />
      {[[-4.5, 1.5], [4.2, 0.8]].map(([x, z], i) => (
        <Bx key={i} p={[x, 0.6, z]} s={[1.9, 1.0, 4.2]} c={["#3C5A7A", "#7A2E2E"][i]} r={0.35} />
      ))}
      {!dawn
        ? Array.from({ length: 60 }).map((_, i) => {
            const x = ((i * 53) % 24) - 12;
            const z = ((i * 29) % 10) - 2;
            const y = 6 - (((f * 0.35 + i * 1.7) % 6) + 0);
            return <Bx key={i} p={[x, y, z]} s={[0.012, 0.35, 0.012]} c="#9FB4D8" e="#9FB4D8" ei={0.4} />;
          })
        : null}
      {dawn ? (
        <>
          <directionalLight position={[8, 1.6, 10]} intensity={3.2} color="#FF9A4D" />
          <hemisphereLight args={["#FFB880", "#5A4A40", 1.1]} />
          <mesh position={[9, 2.4, 14]}>
            <sphereGeometry args={[1.4, 20, 16]} />
            <meshBasicMaterial color="#FFD8A0" />
          </mesh>
        </>
      ) : (
        <>
          <pointLight position={[6.4, 4.0, -2]} intensity={neonOn ? 9 : 1} distance={10} decay={1.3} color="#FF3D7F" />
          <hemisphereLight args={["#6A7AB0", "#1A1C24", 0.8]} />
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------- motel room (one bulb; dawn through the door)
const SHOT_ORDER = ["S20", "S21", "S22", "S23", "S24", "S25", "S26", "S27", "S28", "S29", "S33", "S34", "S35", "S36", "S37"];
const after = (shot: string, ref: string) => SHOT_ORDER.indexOf(shot) >= SHOT_ORDER.indexOf(ref);
const MotelRoom: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const dawn = after(shot, "S33");
  const lampOn = shot === "S20" && lf < 4;
  const doorOpen =
    shot === "S22" ? 0.08 * ease(lf / len) : shot === "S23" ? 0.08 + 0.92 * ease(lf / 10) : shot === "S33" ? 0 : shot === "S34" ? ease(lf / 10) : after(shot, "S35") ? 1 : after(shot, "S24") && !dawn ? 0.35 : 0;
  const handle = shot === "S22" ? -0.6 * ease(lf / len) : shot === "S23" ? -0.6 * (1 - ease(lf / 6)) : 0;
  const swing = Math.sin((f / 60) * Math.PI * 2) * 0.1;
  const smiley = shot === "S28" ? clamp01(lf / (len * 0.9)) : after(shot, "S29") ? 1 : 0;
  // ink shadows by shot
  const bed: [number, number] = [ANCHORS["room.bed_edge"].p[0], ANCHORS["room.bed_edge"].p[2]];
  const wall: [number, number] = [ANCHORS["room.wall_sit"].p[0], ANCHORS["room.wall_sit"].p[2]];
  const step: [number, number] = [ANCHORS["room.step_in"].p[0], ANCHORS["room.step_in"].p[2]];
  const door: [number, number] = [ANCHORS["room.doorway_in"].p[0], ANCHORS["room.doorway_in"].p[2]];
  const meet: [number, number] = [(bed[0] + step[0]) / 2, (bed[1] + step[1]) / 2];
  const meet2: [number, number] = [wall[0] + (door[0] - wall[0]) * 0.22, wall[1] + (door[1] - wall[1]) * 0.22];
  const fCon = len * 0.62;
  return (
    <group>
      <Bx p={[0, -0.05, 0]} s={[5.2, 0.1, 5.2]} c="#6A5442" r={0.95} />
      <Bx p={[0, 1.35, -2.55]} s={[5.2, 2.7, 0.12]} c="#8C7F6A" />
      <Bx p={[-2.55, 1.35, 0]} s={[0.12, 2.7, 5.2]} c="#857865" />
      <Bx p={[2.55, 1.35, 0]} s={[0.12, 2.7, 5.2]} c="#8A7D68" />
      {/* front wall with the door opening */}
      <Bx p={[-1.55, 1.35, 2.55]} s={[2.1, 2.7, 0.12]} c="#8C7F6A" />
      <Bx p={[1.55, 1.35, 2.55]} s={[2.1, 2.7, 0.12]} c="#8C7F6A" />
      <Bx p={[0, 2.45, 2.55]} s={[1.0, 0.5, 0.12]} c="#8C7F6A" />
      {/* door on its hinge (left jamb) + handle */}
      <group position={[-0.47, 0, 2.5]} rotation={[0, doorOpen * 1.7, 0]}>
        <Bx p={[0.47, 1.05, 0]} s={[0.92, 2.1, 0.05]} c="#6E4A33" r={0.6} />
        <group position={[0.83, 1.0, -0.05]} rotation={[0, 0, handle]}>
          <Bx p={[-0.05, 0, 0]} s={[0.12, 0.025, 0.025]} c="#C9CED6" r={0.25} />
        </group>
      </group>
      {/* outside the door: rain at night, sunrise at dawn */}
      <Bx p={[0, 1.2, 3.4]} s={[1.0, 2.4, 0.05]} c={dawn ? "#FFD8A0" : "#1A2236"} e={dawn ? "#FFC880" : "#1A2236"} ei={dawn ? 2.2 : 0.3} />
      {/* bed, nightstand, lamp */}
      <Bx p={[-1.55, 0.28, -1.35]} s={[1.6, 0.5, 2.0]} c="#E8E1D0" r={0.85} />
      <Bx p={[-1.55, 0.6, -2.2]} s={[1.5, 0.25, 0.4]} c="#F4EFE2" r={0.9} />
      <Bx p={[-0.45, 0.3, -2.15]} s={[0.45, 0.6, 0.45]} c="#6E4A33" r={0.6} />
      <mesh position={[-0.45, 0.8, -2.15]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshStandardMaterial color="#F2E3C2" emissive="#FFD9A0" emissiveIntensity={lampOn ? 1.6 : 0} />
      </mesh>
      {lampOn ? <pointLight position={[-0.45, 0.95, -2.0]} intensity={4} distance={3.5} decay={1.4} color="#FFD9A0" /> : null}
      {/* the painted smiley (persists once painted) */}
      {smiley > 0 ? (
        <group position={[2.48, 1.45, 0.1]} rotation={[0, -Math.PI / 2, 0]} scale={[1, smiley, 1]}>
          <Smiley p={[0, (smiley - 1) * 0.5, 0]} size={1.1} />
        </group>
      ) : null}
      {/* the one bulb: pendulum, emissive bulb, light cone */}
      <group position={[0, 2.62, 2.0]} rotation={[swing, 0, swing * 0.4]}>
        <Bx p={[0, -0.09, 0]} s={[0.006, 0.18, 0.006]} c="#222" />
        <mesh position={[0, -0.21, 0]}>
          <sphereGeometry args={[0.045, 12, 10]} />
          <meshStandardMaterial color="#FFE1A8" emissive="#FFE1A8" emissiveIntensity={dawn ? 2 : 10} />
        </mesh>
        <mesh position={[0, -1.32, 0]}>
          <coneGeometry args={[1.2, 2.3, 28, 1, true]} />
          <meshBasicMaterial color="#FFE0A0" transparent opacity={dawn ? 0.02 : 0.07} depthWrite={false} />
        </mesh>
      </group>
      <pointLight position={[0, 2.38, 2.0]} intensity={dawn ? 1 : 9} distance={6} decay={1.3} color="#FFC07A" />
      {dawn ? (
        <>
          <directionalLight position={[0.3, 1.6, 7]} intensity={doorOpen * 4.5} color="#FFB070" />
          <pointLight position={[0, 1.3, 3.0]} intensity={2 + doorOpen * 10} distance={7} decay={1.2} color="#FFB070" />
        </>
      ) : null}
      {/* static shadows from the bulb (night) */}
      {!dawn && after(shot, "S23") && shot !== "S25" ? <InkShadow from={step} to={meet} k={1} o={0.7} /> : null}
      {!dawn && after(shot, "S20") ? <InkShadow from={bed} to={meet} k={after(shot, "S25") ? 1 : 0.45} o={0.65} /> : null}
      {shot === "S25" ? (
        <>
          <InkShadow from={step} to={meet} k={ease(lf / fCon)} o={0.85} />
          <ContactFlash at={meet} t={(lf - fCon) / 10} />
        </>
      ) : null}
      {/* dawn: Red John's long sunrise shadow reaches Shikamaru's */}
      {shot === "S34" ? <InkShadow from={door} to={meet2} k={doorOpen * 0.75} o={0.85} w={0.7} /> : null}
      {after(shot, "S35") ? <InkShadow from={door} to={meet2} k={shot === "S35" ? 0.75 + 0.25 * ease(lf / (len * 0.6)) : 1} o={0.85} w={0.7} /> : null}
      {dawn ? <InkShadow from={wall} to={meet2} k={1} o={0.7} /> : null}
      {shot === "S35" ? <ContactFlash at={meet2} t={(lf - len * 0.6) / 8} /> : null}
      <hemisphereLight args={[dawn ? "#FFD8B0" : "#7A6A5A", "#2A2220", dawn ? 0.9 : 0.5]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  ...(V2 as Record<string, React.FC<SetProps>>),
  rooftop: Rooftop, studio: Studio, motel_ext: MotelExt, motel_room: MotelRoom,
};
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  ...L2,
  rooftop: { k: 1.0, rim: "#9CC8FF", bg: "#8EC0EE" },
  studio: { k: 0.8, rim: "#FF4FA3", bg: "#151726" },
  motel_ext: { k: 0.55, rim: "#FF3D7F", bg: "#0E1424", fill: 0.6 },
  motel_room: { k: 0.55, rim: "#FFC07A", bg: "#1C1814", fill: 0.7 },
};
