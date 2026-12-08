// LPS-EP06 sets: a night cartel warehouse (swinging lamps, racks, oil drums for cover, stacked cash, roller doors that
// slam down for the lockdown, muzzle flashes, sparks, smoke), Walter's superlab (stainless benches, glass reactors,
// glowing flasks) and Johan's room (moonlight, books, the picture book). Every animation is a pure function of the frame.
import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { Screen } from "../LpsEp02/sets";
import { ANCHORS as A5, SET_LIGHT as L5, SET_VIEWS as V5 } from "../LpsEp05/sets05";
import type { Anchor, SetProps } from "../LpsEp03/sets";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  ...A5,
  // the standoff: Walter (facing -X) holds a gun to Johan's head (Johan faces +X)
  "wh.walter": { p: [0.5, 0, 0.2], yaw: -90 },
  "wh.johan": { p: [-0.32, 0, 0.2], yaw: 90 },
  "wh.center": { p: [0.1, 1.45, 0.2], yaw: 0 },
  "wh.g1": { p: [1.7, 0, -1.1], yaw: -125 },
  "wh.g2": { p: [1.8, 0, 1.3], yaw: -55 },
  "wh.g3": { p: [-1.5, 0, -1.3], yaw: 50 },
  "wh.g4": { p: [-1.6, 0, 1.4], yaw: 130 },
  "wh.cover": { p: [2.75, 0, -0.1], yaw: -90 },
  "wh.drums": { p: [2.2, 0.5, -0.1], yaw: -90 },
  "wh.doors": { p: [0, 2, -7.5], yaw: 0 },
  "wh.rival1": { p: [-1.2, 0, -5.6], yaw: 0 },
  "wh.rival2": { p: [1.0, 0, -5.9], yaw: 0 },
  "wh.doorL": { p: [-2.2, 1.5, -7.5], yaw: 0 },
  "wh.coverM": { p: [1.7, 0.75, 0.05], yaw: -90 },
  "wh.rivalD1": { p: [-2.65, 0, -7.2], yaw: 0 },
  "wh.rivalD2": { p: [-1.75, 0, -7.5], yaw: 0 },
  "wh.lever": { p: [3.4, 1.3, -2.0], yaw: -90 },
  "wh.leverW": { p: [2.95, 0, -2.0], yaw: 90 },
  "wh.cash": { p: [-2.6, 1.0, -2.6], yaw: 0 },
  "wh.wide": { p: [0, 2.0, -1], yaw: 0 },
  // the whisper: Johan and one of Walter's men in the dark corner by the racks
  "wh.whisperJ": { p: [-3.3, 0, 2.3], yaw: 90 },
  "wh.whisperH": { p: [-2.78, 0, 2.3], yaw: -90 },
  "wh.whisperC": { p: [-3.05, 1.6, 2.3], yaw: 0 },
  // the superlab
  "lab6.walter": { p: [0, 0, 0], yaw: 0 },
  "lab6.flask": { p: [0, 1.15, 0.45], yaw: 0 },
  "lab6.center": { p: [0, 1.3, -0.5], yaw: 0 },
  // Johan's room
  "jroom.johan": { p: [0.2, 0, 0], yaw: -20 },
  "jroom.book": { p: [-0.55, 0.8, 0.45], yaw: 0 },
  "jroom.center": { p: [0, 1.3, 0], yaw: 0 },
};

const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; m?: number; e?: string; ei?: number; rot?: V3 }> = ({ p, s, c, r = 0.7, m = 0, e, ei = 0, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; m?: number; rot?: V3; open?: boolean; o?: number }> = ({ p, r, r2, h, c, seg = 18, rough = 0.6, m = 0, rot = [0, 0, 0], open, o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg, 1, open]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={m} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number }> = ({ p, r, c, o = 1 }) => (
  <mesh position={p}>
    <sphereGeometry args={[r, 14, 10]} />
    <meshBasicMaterial color={c} transparent opacity={o} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (k: number) => {
  const x = clamp01(k);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- story state (shot order)
const ORDER = Array.from({ length: 40 }, (_, i) => `K${String(i + 1).padStart(2, "0")}`);
const at = (shot: string, ref: string) => ORDER.indexOf(shot) >= ORDER.indexOf(ref);
// guns firing (muzzle flash positions per shot), smoke amount per shot
const FIRE: Record<string, V3[]> = {
  K16: [[-1.0, 1.45, -5.2], [1.2, 1.45, -5.5], [-0.5, 1.45, -5.0]],
  K29: [[1.45, 1.45, -0.85], [1.5, 1.45, 1.05], [-1.2, 1.45, -1.05], [-1.3, 1.45, 1.15]],
  K30: [[1.45, 1.45, -0.85], [-1.3, 1.45, 1.15]],
};
const SMOKE: Record<string, number> = { K29: 0.35, K30: 0.55, K31: 0.6, K32: 0.65, K33: 0.7, K34: 0.75, K35: 0.9, K36: 0.8, K37: 0.45, K38: 0.3, K39: 0.25, K40: 0.2 };

// ---------------------------------------------------------------- the warehouse
const Warehouse: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const doorsDown = shot === "K17" ? ease((lf - 4) / (len * 0.6)) : at(shot, "K18") ? 1 : 0;
  const smoke = (SMOKE[shot] ?? 0) * (shot === "K29" ? clamp01(lf / len) : 1);
  const puffs = useMemo(() => Array.from({ length: 26 }, (_, i) => [(rnd(i) - 0.5) * 6, 0.4 + rnd(i + 9) * 2.4, (rnd(i + 19) - 0.5) * 5] as V3), []);
  const fire = FIRE[shot] ?? [];
  return (
    <group>
      <Bx p={[0, -0.05, -1]} s={[16, 0.1, 18]} c="#4E525A" r={0.85} />
      {/* oil-stained floor patches + painted bay lines */}
      {[[-2, -2], [1.5, 2.5], [3, -4]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.003, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6 + i * 0.2, 24]} />
          <meshStandardMaterial color="#3A3D44" roughness={0.4} />
        </mesh>
      ))}
      {[-3, 3].map((x) => (
        <Bx key={x} p={[x, 0.004, -1]} s={[0.1, 0.006, 14]} c="#C9A43A" r={0.6} />
      ))}
      {/* corrugated walls */}
      <Bx p={[0, 3, -8]} s={[16, 6, 0.2]} c="#3A3F48" r={0.8} m={0.3} />
      <Bx p={[-8, 3, -1]} s={[0.2, 6, 18]} c="#353A44" r={0.8} m={0.3} />
      <Bx p={[8, 3, -1]} s={[0.2, 6, 18]} c="#353A44" r={0.8} m={0.3} />
      {Array.from({ length: 30 }).map((_, i) => (
        <Bx key={i} p={[-7.5 + i * 0.52, 3, -7.88]} s={[0.05, 6, 0.04]} c="#2E323A" r={0.7} m={0.3} />
      ))}
      {/* roller doors: open (rolled up) until the lockdown slams them down */}
      {[-2.2, 2.2].map((x) => (
        <group key={x}>
          <Bx p={[x, 3.4, -7.82]} s={[3.0, 0.4, 0.3]} c="#2A2E36" r={0.6} m={0.5} />
          <group position={[x, 3.2 - doorsDown * 1.6, -7.78]} scale={[1, Math.max(0.02, doorsDown), 1]}>
            <Bx p={[0, -1.6, 0]} s={[2.9, 3.2, 0.06]} c="#7A808A" r={0.5} m={0.6} />
          </group>
          {doorsDown < 1 ? <Bx p={[x, 1.6, -7.95]} s={[2.9, 3.2, 0.02]} c="#1A2A44" e="#3A5A8A" ei={1.1} /> : null}
        </group>
      ))}
      {/* steel columns + racks of crates */}
      {[-5, -1.8, 1.8, 5].map((x) =>
        [-5, 3].map((z) => <Bx key={`${x}${z}`} p={[x, 3, z]} s={[0.25, 6, 0.25]} c="#5A606A" r={0.5} m={0.6} />),
      )}
      {[-5.6, 5.6].map((x) =>
        [-4.5, -2.5, -0.5, 1.5].map((z, k) => (
          <group key={`${x}${z}`} position={[x, 0, z]}>
            {[0.05, 1.05, 2.05].map((y) => (
              <Bx key={y} p={[0, y, 0]} s={[1.2, 0.06, 1.8]} c="#C26A2A" r={0.6} m={0.3} />
            ))}
            {[0.4, 1.4].map((y, j) => (
              <Bx key={y} p={[0, y + 0.1, (j - 0.5) * 0.4]} s={[1.0, 0.6, 0.7]} c={["#8A6A44", "#6E5A3E", "#9A7A50"][(k + j) % 3]} r={0.85} />
            ))}
          </group>
        )),
      )}
      {/* the oil drums Walter dives behind */}
      {[[0, 0], [0.62, 0.2], [0.3, -0.55], [-0.1, 0.62]].map(([dx, dz], i) => (
        <group key={i} position={[2.15 + dx * 0.6, 0, -0.1 + dz]}>
          <Cy p={[0, 0.45, 0]} r={0.29} h={0.9} c={["#2A5A9A", "#9A2A2A", "#2A5A9A", "#3A3A3E"][i]} rough={0.5} m={0.4} />
          <Cy p={[0, 0.9, 0]} r={0.29} h={0.02} c="#C9CED6" rough={0.3} m={0.8} />
        </group>
      ))}
      {/* cash on a table */}
      <Bx p={[-2.6, 0.45, -2.6]} s={[1.4, 0.06, 0.8]} c="#6A5A44" r={0.7} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Bx key={i} p={[-3.1 + (i % 4) * 0.33, 0.53 + Math.floor(i / 4) * 0.08, -2.75 + (i % 2) * 0.25]} s={[0.28, 0.07, 0.14]} c="#6A9A5A" r={0.8} />
      ))}
      {/* the lockdown lever panel */}
      <Bx p={[3.5, 1.3, -2.0]} s={[0.1, 0.6, 0.4]} c="#C9A43A" r={0.5} m={0.4} />
      <Bx p={[3.43, 1.3 + (doorsDown > 0 ? -0.15 : 0.15), -2.0]} s={[0.06, 0.04, 0.04]} c="#D7263D" e="#D7263D" ei={doorsDown > 0 ? 1.2 : 0.2} />
      {/* hanging industrial lamps, swaying a little */}
      {[[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]].map(([x, z], i) => {
        const sw = Math.sin(f / 23 + i) * 0.04 * (at(shot, "K29") ? 3 : 1);
        return (
          <group key={i} position={[x, 4.4, z]} rotation={[sw, 0, sw * 0.6]}>
            <Cy p={[0, 0.6, 0]} r={0.01} h={1.2} c="#222" />
            <Cy p={[0, 0, 0]} r={0.08} r2={0.38} h={0.28} c="#3A4048" rough={0.4} m={0.6} open />
            <Glow p={[0, -0.08, 0]} r={0.09} c="#FFE6B0" o={0.9} />
            <pointLight position={[0, -0.3, 0]} intensity={7} distance={6.5} decay={1.4} color="#FFD9A0" />
          </group>
        );
      })}
      {/* skylight strips */}
      {[-2.5, 0, 2.5].map((x) => (
        <Bx key={x} p={[x, 5.95, -1]} s={[0.8, 0.05, 12]} c="#8FA8D8" e="#6A88C8" ei={0.8} />
      ))}
      {/* muzzle flashes + sparks */}
      {fire.map((p, i) => {
        const on = (lf + i * 2) % 5 < 2;
        return on ? (
          <group key={i}>
            <Glow p={p} r={0.12} c="#FFD27A" o={0.95} />
            <pointLight position={p} intensity={6} distance={3} color="#FFC060" />
          </group>
        ) : null;
      })}
      {fire.length
        ? Array.from({ length: 10 }).map((_, i) => {
            const t = ((lf * 0.13 + rnd(i)) % 1 + 1) % 1;
            const b: V3 = [2.0 + (rnd(i + 3) - 0.5) * 0.8, 0.9, -0.1 + (rnd(i + 5) - 0.5) * 1.0];
            return (
              <mesh key={`s${i}`} position={[b[0] + (rnd(i + 7) - 0.5) * t * 1.2, b[1] + t * 0.6 - t * t * 1.1, b[2] + (rnd(i + 8) - 0.5) * t * 1.2]}>
                <boxGeometry args={[0.012, 0.012, 0.05]} />
                <meshBasicMaterial color="#FFE6A0" toneMapped={false} transparent opacity={1 - t} />
              </mesh>
            );
          })
        : null}
      {/* smoke */}
      {smoke > 0
        ? puffs.map((p, i) => (
            <mesh key={`p${i}`} position={[p[0] + Math.sin(f / 40 + i) * 0.2, p[1] + ((f / 90 + rnd(i)) % 1) * 0.4, p[2]]} scale={0.5 + rnd(i + 2) * 0.9 + smoke * 0.6}>
              <sphereGeometry args={[0.6, 12, 10]} />
              <meshStandardMaterial color="#B8BCC4" transparent opacity={0.16 * smoke} depthWrite={false} roughness={1} />
            </mesh>
          ))
        : null}
      {/* the chemical charge in flight (K33, slow motion): from Walter's cover toward Johan */}
      {shot === "K33" ? (() => {
        const k = ease(lf / len) * 0.55;
        const p0: V3 = [2.6, 1.7, -0.1];
        const p1: V3 = [-0.2, 1.55, 0.2];
        const y = p0[1] + (p1[1] - p0[1]) * k + Math.sin(k * Math.PI) * 0.5;
        return (
          <group position={[p0[0] + (p1[0] - p0[0]) * k, y, p0[2] + (p1[2] - p0[2]) * k]} rotation={[lf * 0.05, lf * 0.08, 0]}>
            <mesh>
              <sphereGeometry args={[0.07, 18, 12]} />
              <meshStandardMaterial color="#5CFF7A" emissive="#2EE05A" emissiveIntensity={1.4} toneMapped={false} />
            </mesh>
            <Glow p={[0, 0, 0]} r={0.16} c="#5CFF7A" o={0.35} />
            <pointLight intensity={4} distance={3} color="#5CFF7A" />
          </group>
        );
      })() : null}
      {/* red alarm light once the doors are sealed */}
      {doorsDown >= 1 ? <pointLight position={[0, 4, -6]} intensity={6 + 3 * Math.sin(f / 4)} distance={12} color="#FF3030" /> : null}
      <hemisphereLight args={["#6A7898", "#2A2A30", 0.7]} />
      <directionalLight position={[3, 8, 4]} intensity={0.6} color="#AEC4F0" castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- Walter's superlab
const SuperLab: React.FC<SetProps> = ({ f }) => (
  <group>
    <Bx p={[0, -0.05, -1]} s={[12, 0.1, 12]} c="#C8CED6" r={0.35} />
    {Array.from({ length: 12 }).map((_, i) => (
      <Bx key={i} p={[-6 + i, 0.002, -1]} s={[0.01, 0.003, 12]} c="#A8AEB8" />
    ))}
    <Bx p={[0, 2.5, -5]} s={[12, 5, 0.2]} c="#B8C0CA" r={0.5} />
    {/* stainless benches with glassware */}
    {[-1.6, 1.6].map((x) => (
      <group key={x} position={[x, 0, -1.2]}>
        <Bx p={[0, 0.9, 0]} s={[1.6, 0.06, 0.8]} c="#D8DCE2" r={0.2} m={0.9} />
        {[-0.6, 0.6].map((dx) => (
          <Bx key={dx} p={[dx, 0.45, 0]} s={[0.05, 0.9, 0.7]} c="#C0C6CE" r={0.3} m={0.8} />
        ))}
        {[-0.5, 0, 0.5].map((dx, i) => (
          <group key={dx} position={[dx, 1.05, 0]}>
            <mesh>
              <sphereGeometry args={[0.1, 16, 12]} />
              <meshStandardMaterial color="#DDEFFF" transparent opacity={0.35} roughness={0.05} />
            </mesh>
            <mesh scale={0.85}>
              <sphereGeometry args={[0.1, 14, 10, 0, Math.PI * 2, Math.PI * 0.4, Math.PI * 0.6]} />
              <meshStandardMaterial color={["#4FC8FF", "#5CFF7A", "#4FC8FF"][i]} emissive={["#2A9AE0", "#2EE05A", "#2A9AE0"][i]} emissiveIntensity={0.9 + 0.2 * Math.sin(f / 9 + i)} toneMapped={false} />
            </mesh>
            <Cy p={[0, 0.14, 0]} r={0.02} h={0.1} c="#DDEFFF" o={0.4} />
          </group>
        ))}
      </group>
    ))}
    {/* glass reactors */}
    {[-3.2, 3.2].map((x) => (
      <group key={x} position={[x, 0, -3.2]}>
        <Cy p={[0, 1.2, 0]} r={0.45} h={2.0} c="#DDEFFF" rough={0.05} o={0.3} />
        <Cy p={[0, 0.8, 0]} r={0.42} h={1.0} c="#4FC8FF" rough={0.2} o={0.5} />
        <Cy p={[0, 2.3, 0]} r={0.12} h={0.4} c="#C0C6CE" rough={0.3} m={0.8} />
      </group>
    ))}
    {[[-4.5, -0.5], [4.5, 0.4]].map(([x, z], i) => (
      <Cy key={i} p={[x, 0.45, z]} r={0.3} h={0.9} c="#F2C230" rough={0.6} />
    ))}
    {[-3, 0, 3].map((x) => (
      <Bx key={x} p={[x, 4.9, -1]} s={[1.6, 0.06, 0.3]} c="#F4F8FF" e="#FFFFFF" ei={1.2} />
    ))}
    <pointLight position={[0, 1.3, 0.9]} intensity={3} distance={3} color="#5CFF7A" />
    <hemisphereLight args={["#F4F8FF", "#9AA4B0", 1.0]} />
  </group>
);

// ---------------------------------------------------------------- Johan's room
const drawBook = (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#EDE2C8";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#2A2420";
  g.font = "italic 700 40px Georgia, serif";
  g.textAlign = "center";
  g.fillText("The Nameless", W / 2, 70);
  g.fillText("Monster", W / 2, 116);
  // a simple horned silhouette, children's-book style
  g.fillStyle = "#3A3030";
  g.beginPath();
  g.ellipse(W / 2, H * 0.62, 90, 110, 0, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.moveTo(W / 2 - 60, H * 0.45);
  g.lineTo(W / 2 - 90, H * 0.3);
  g.lineTo(W / 2 - 30, H * 0.42);
  g.moveTo(W / 2 + 60, H * 0.45);
  g.lineTo(W / 2 + 90, H * 0.3);
  g.lineTo(W / 2 + 30, H * 0.42);
  g.fill();
  g.fillStyle = "#F4E0A0";
  g.beginPath();
  g.arc(W / 2 - 30, H * 0.58, 9, 0, Math.PI * 2);
  g.arc(W / 2 + 30, H * 0.58, 9, 0, Math.PI * 2);
  g.fill();
};
const JohanRoom: React.FC<SetProps> = () => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[7, 0.1, 7]} c="#3A2E26" r={0.7} />
    <Bx p={[0, 2, -2.2]} s={[7, 4, 0.1]} c="#2A2E3A" r={0.9} />
    {/* bookshelves */}
    {[-2.2, 1.6].map((x) => (
      <group key={x} position={[x, 0, -2.05]}>
        <Bx p={[0, 1.2, 0]} s={[1.4, 2.4, 0.3]} c="#4A3626" r={0.7} />
        {[0.4, 0.95, 1.5, 2.05].map((y, r_) =>
          Array.from({ length: 9 }).map((_, i) => (
            <Bx key={`${y}${i}`} p={[-0.55 + i * 0.135, y + 0.13, 0.08]} s={[0.1, 0.32 - (i % 3) * 0.04, 0.18]} c={["#6A2A2A", "#2A4A6A", "#4A6A3A", "#8A7A50", "#3A3A44"][(i + r_) % 5]} r={0.8} />
          )),
        )}
      </group>
    ))}
    {/* tall window with cold moonlight */}
    <Bx p={[-0.3, 2.1, -2.14]} s={[1.1, 1.8, 0.02]} c="#2A3E6A" e="#4A6AA8" ei={0.9} />
    <Bx p={[-0.3, 2.1, -2.12]} s={[0.05, 1.8, 0.02]} c="#1A1A20" />
    <Bx p={[-0.3, 2.1, -2.12]} s={[1.1, 0.05, 0.02]} c="#1A1A20" />
    <spotLight position={[-0.3, 2.4, -1.6]} angle={0.6} penumbra={0.7} intensity={9} distance={7} color="#9FB8F0" castShadow />
    {/* desk, lamp and the picture book */}
    <Bx p={[-0.55, 0.75, 0.45]} s={[1.0, 0.05, 0.6]} c="#5A4030" r={0.6} />
    {[-1.0, -0.1].map((x) => (
      <Bx key={x} p={[x, 0.37, 0.45]} s={[0.05, 0.74, 0.55]} c="#4A3626" r={0.6} />
    ))}
    <Screen p={[-0.55, 0.781, 0.45]} rot={[-Math.PI / 2, 0, 0.15]} w={0.24} h={0.32} glow={0.35} draw={drawBook} />
    <Cy p={[-0.95, 0.95, 0.3]} r={0.012} h={0.36} c="#2A2A2A" />
    <Cy p={[-0.9, 1.12, 0.32]} r={0.05} r2={0.09} h={0.1} c="#2A2A2A" />
    <pointLight position={[-0.85, 1.0, 0.4]} intensity={2.4} distance={2.2} decay={1.5} color="#FFD49A" />
    <hemisphereLight args={["#5A6A90", "#1A1614", 0.5]} />
  </group>
);

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  ...V5,
  warehouse: Warehouse,
  superlab: SuperLab,
  jroom: JohanRoom,
};
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  ...L5,
  warehouse: { k: 0.6, rim: "#9FB8F0", bg: "#14171E", fill: 0.85 },
  superlab: { k: 0.9, rim: "#BFE6FF", bg: "#DDE4EC" },
  jroom: { k: 0.45, rim: "#9FB8F0", bg: "#101420", fill: 0.6 },
};
