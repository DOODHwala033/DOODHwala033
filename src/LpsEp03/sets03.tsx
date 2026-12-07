// LPS-EP03 sets: Latveria castle (storm), Doom's lab/throne room with a monitor wall, the Infinite
// Void (Gojo's domain), a home living room for the "little brother answers the door" gag, plus the
// Infinity effects on the reused rooftop. Every animation is a pure function of the frame.
import { useMemo } from "react";
import { AdditiveBlending, BufferAttribute, BufferGeometry, DoubleSide } from "three";
import { LOOKS } from "../Lps/design";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { Screen } from "../LpsEp02/sets";
import { ANCHORS as A1, SET_LIGHT as L1, SET_VIEWS as V1, type Anchor, type SetProps } from "./sets";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  ...A1,
  // rooftop (Gojo's Infinity demo): Gojo faces +X, the thug faces -X
  "roof.gojo": { p: [-1.2, 0, 1.6], yaw: 90 },
  "roof.thug": { p: [-0.45, 0, 1.6], yaw: -90 },
  "roof.gap": { p: [-0.95, 1.5, 1.6], yaw: 90 }, // replaced below by the FK midpoint of fist and face
  // Latveria castle
  "castle.gate": { p: [0, 0, -4.2], yaw: 0 },
  "castle.gate_in": { p: [0, 0, -5.0], yaw: 0 },
  "castle.gojo": { p: [0.3, 0, -1.2], yaw: 180 },
  "castle.gojo_walk": { p: [0.3, 0, 0.4], yaw: 180 },
  "castle.center": { p: [0, 1.4, -2.7], yaw: 0 },
  "castle.keep": { p: [0, 4.2, -6.5], yaw: 0 },
  "castle.tower": { p: [4.5, 9.5, -6.5], yaw: 0 },
  // Doom's lab: throne faces +Z toward the monitor wall
  "lab.throne": { p: [0, 0, 0], yaw: 0 },
  "lab.stand": { p: [-0.45, 0, 0.9], yaw: 15 },
  "lab.bot": { p: [0.55, 0, 0.9], yaw: -15 },
  "lab.monitors": { p: [0, 1.7, 4.6], yaw: 180 },
  "lab.center": { p: [0, 1.2, 0.8], yaw: 0 },
  "lab.floor": { p: [0, 0, 0.9], yaw: 0 },
  // the Infinite Void
  "void.gojo": { p: [0, 0, 1.6], yaw: 180 },
  "void.bot": { p: [0, 0, -1.2], yaw: 0 },
  "void.center": { p: [0, 1.3, 0.2], yaw: 0 },
  "void.sky": { p: [0, 7, -8], yaw: 0 },
  // home
  "home.couch": { p: [1.3, 0, 0.1], yaw: -35 },
  "home.door_in": { p: [-1.4, 0, -1.35], yaw: 180 },
  "home.hall": { p: [-0.2, 0, -0.2], yaw: 220 },
  "home.door": { p: [-1.4, 1.0, -2.0], yaw: 0 },
  "home.center": { p: [0, 1.0, -0.6], yaw: 0 },
};

// the Infinity gap: where the thug's extended fist stops in front of Gojo's face (forward kinematics)
const FIST = partWorld(poseOf("punch_extend"), LOOKS.thug, ANCHORS["roof.thug"].p, ANCHORS["roof.thug"].yaw, "hand_r");
const FACE = partWorld(poseOf("pockets_lean"), LOOKS.gojo, ANCHORS["roof.gojo"].p, ANCHORS["roof.gojo"].yaw, "eyes");
ANCHORS["roof.gap"] = { p: [(FIST[0] + FACE[0]) / 2, (FIST[1] + FACE[1]) / 2, (FIST[2] + FACE[2]) / 2], yaw: 90 };
export const GAP_INFO = { fist: FIST, face: FACE };

const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string; ei?: number; rot?: V3; m?: number }> = ({ p, s, c, r = 0.7, e, ei = 0, rot = [0, 0, 0], m = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; rot?: V3; e?: string; ei?: number }> = ({ p, r, r2, h, c, seg = 20, rough = 0.6, rot = [0, 0, 0], e, ei = 0 }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; s?: V3 }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 16, 12]} />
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

// ---------------------------------------------------------------- rooftop add-ons: Infinity
// Concentric blue ripples where the attack stops, and rocks that keep halving their distance (Zeno).
export const InfinityRipple: React.FC<{ p: V3; k: number; f: number }> = ({ p, k, f }) => (
  <group position={p} rotation={[0, Math.PI / 2 - 0.8, 0]}>
    {[0, 1, 2, 3].map((i) => {
      const ph = ((f / 18 + i / 4) % 1 + 1) % 1;
      return (
        <mesh key={i} scale={0.02 + ph * 0.13}>
          <torusGeometry args={[1, 0.06, 8, 40]} />
          <meshBasicMaterial color="#8FE0FF" transparent opacity={k * (1 - ph) * 0.85} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      );
    })}
    <Glow p={[0, 0, 0]} r={0.025} c="#BFF0FF" o={0.4 * k} />
  </group>
);
const RoofInfinity: React.FC<SetProps> = (props) => {
  const { shot, lf, len, f } = props;
  const Roof = V1.rooftop;
  const g: V3 = [FIST[0] + (FACE[0] - FIST[0]) * 0.35, FIST[1] + (FACE[1] - FIST[1]) * 0.35, FIST[2] + (FACE[2] - FIST[2]) * 0.35];
  const stopK = shot === "D06" || shot === "D08" ? 1 : shot === "D05" ? clamp01((lf - len * 0.7) / 4) : 0;
  return (
    <group>
      <Roof {...props} />
      {stopK > 0 ? <InfinityRipple p={g} k={stopK} f={f} /> : null}
      {shot === "D07"
        ? [0, 1, 2, 3, 4].map((i) => {
            // each rock: gap halves every 9 frames, never reaching the shell around Gojo
            const gap0 = 1.6 + i * 0.35;
            const gap = 0.12 + gap0 * Math.pow(0.5, lf / 9);
            const y = 1.15 + rnd(i) * 0.7;
            const z = 1.6 + (rnd(i + 9) - 0.5) * 0.9;
            return (
              <mesh key={i} position={[-1.05 + gap, y, z]} rotation={[lf * 0.02 * Math.pow(0.5, lf / 9) + i, i, 0]} castShadow>
                <dodecahedronGeometry args={[0.07 + rnd(i + 3) * 0.05, 0]} />
                <meshStandardMaterial color="#8A847A" roughness={0.9} />
              </mesh>
            );
          })
        : null}
      {shot === "D07" ? (
        // the Infinity shell: a faint sphere around Gojo
        <mesh position={[-1.2, 1.2, 1.6]}>
          <sphereGeometry args={[0.95, 32, 20]} />
          <meshBasicMaterial color="#8FE0FF" transparent opacity={0.08 + 0.04 * Math.sin(f / 6)} toneMapped={false} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
        </mesh>
      ) : null}
    </group>
  );
};

// ---------------------------------------------------------------- Latveria castle (storm)
const GATE_OPEN: Record<string, number> = {};
const lightning = (f: number, shot: string, lf: number) => {
  if (shot === "D21" && lf >= 2 && lf <= 6) return lf === 3 || lf === 5 ? 1 : 0.5;
  if (shot === "D11" && lf >= 3 && lf <= 6) return lf === 4 ? 1 : 0.4;
  return f % 83 < 2 ? 0.6 : 0;
};
const Castle: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const open = shot === "D20" ? ease((lf - 2) / (len * 0.45)) : GATE_OPEN[shot] ?? (["D21", "D22", "D23", "D41", "D42", "D43"].includes(shot) ? 1 : 0);
  const flash = lightning(f, shot, lf);
  const beam = shot === "D35" ? ease((lf - 3) / 8) : 0;
  const stone = "#8C9198";
  const stone2 = "#767B84";
  const rain = useMemo(() => Array.from({ length: 160 }, (_, i) => [(rnd(i) - 0.5) * 16, rnd(i + 50) * 12, (rnd(i + 90) - 0.5) * 12 - 1] as V3), []);
  return (
    <group>
      {/* plaza */}
      <Bx p={[0, -0.1, -1]} s={[30, 0.2, 24]} c="#646A72" r={0.9} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Bx key={i} p={[-6 + i * 1.1, 0.002, -1]} s={[0.03, 0.004, 14]} c="#555A61" r={0.9} />
      ))}
      {/* keep */}
      <Bx p={[0, 3.5, -6.5]} s={[8, 7, 3]} c={stone} r={0.85} />
      {Array.from({ length: 9 }).map((_, i) => (
        <Bx key={i} p={[-3.6 + i * 0.9, 7.25, -5.1]} s={[0.5, 0.5, 0.3]} c={stone} r={0.85} />
      ))}
      {/* gate arch + doors (swing outward) */}
      <Bx p={[0, 1.45, -4.98]} s={[2.1, 2.9, 0.06]} c="#1A1614" r={0.9} />
      <Bx p={[0, 3.05, -4.95]} s={[2.5, 0.3, 0.2]} c={stone2} r={0.85} />
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.95, 0, -4.92]} rotation={[0, s * open * 1.6, 0]}>
          <Bx p={[-s * 0.475, 1.4, 0]} s={[0.95, 2.8, 0.1]} c="#4A3222" r={0.8} />
          {[0.6, 1.4, 2.2].map((y) => (
            <Bx key={y} p={[-s * 0.475, y, 0.06]} s={[0.95, 0.06, 0.02]} c="#2A2420" r={0.5} m={0.6} />
          ))}
        </group>
      ))}
      {/* glow from inside the open gate */}
      {open > 0 ? <pointLight position={[0, 1.5, -5.4]} intensity={6 * open} distance={6} decay={1.4} color="#8CFF9E" /> : null}
      {/* banners */}
      {[-2.6, 2.6].map((x) => (
        <group key={x}>
          <Bx p={[x, 4.2, -4.95]} s={[1.0, 3.2, 0.03]} c="#2E6B3C" r={0.85} rot={[Math.sin(f / 13 + x) * 0.03, 0, 0]} />
          <Bx p={[x, 4.6, -4.92]} s={[0.4, 0.4, 0.02]} c="#C9A43A" r={0.4} rot={[0, 0, Math.PI / 4]} />
        </group>
      ))}
      {/* windows */}
      {[[-2.6, 6.3], [2.6, 6.3], [-1.2, 5.6], [1.2, 5.6]].map(([x, y], i) => (
        <Bx key={i} p={[x, y, -4.98]} s={[0.35, 0.6, 0.02]} c="#FFD48A" e="#FFB45A" ei={1.1} />
      ))}
      {/* towers */}
      {[-4.5, 4.5].map((x) => (
        <group key={x}>
          <Cy p={[x, 4.5, -6.5]} r={1.25} h={9} c={stone2} seg={14} rough={0.85} />
          <mesh position={[x, 10.2, -6.5]} castShadow>
            <coneGeometry args={[1.5, 2.6, 14]} />
            <meshStandardMaterial color="#244A30" roughness={0.8} />
          </mesh>
          <Bx p={[x, 6.5, -5.2]} s={[0.3, 0.55, 0.02]} c="#FFD48A" e="#FFB45A" ei={1.1} />
        </group>
      ))}
      {/* antenna on the right tower (the reports come home here) */}
      <Cy p={[4.5, 12.0, -6.5]} r={0.03} h={1.2} c="#30343A" />
      <Glow p={[4.5, 12.65, -6.5]} r={0.12} c="#FF3030" o={0.5 + 0.5 * beam + 0.3 * Math.sin(f / 4)} />
      {beam > 0 ? (
        <mesh position={[4.5, 12.65 + 20 * 0.5, -6.5]}>
          <cylinderGeometry args={[0.12 * beam, 0.12 * beam, 20, 12, 1, true]} />
          <meshBasicMaterial color="#FF4848" transparent opacity={0.85} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
        </mesh>
      ) : null}
      {/* mountains */}
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[-24 + i * 8, 4, -26 - (i % 2) * 4]}>
          <coneGeometry args={[7 + (i % 3) * 2, 14 + (i % 2) * 6, 6]} />
          <meshStandardMaterial color={["#3E4A58", "#4A5664", "#36414E"][i % 3]} roughness={1} />
        </mesh>
      ))}
      {/* rain */}
      {rain.map(([x, y0, z], i) => {
        const y = (((y0 - f * 0.45) % 12) + 12) % 12;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.008, 0.38, 0.008]} />
            <meshBasicMaterial color="#C8D4E4" transparent opacity={0.45} />
          </mesh>
        );
      })}
      <directionalLight position={[-4, 9, 6]} intensity={0.9 + 4 * flash} color="#DCE6FF" castShadow />
      <hemisphereLight args={["#8A9AB0", "#3A3A3E", 0.7 + 1.2 * flash]} />
      <pointLight position={[0, 3.2, -4.6]} intensity={3} distance={6} decay={1.5} color="#FFB45A" />
    </group>
  );
};

// ---------------------------------------------------------------- Doom's lab / throne room
type MonMode = "off" | "feed_castle" | "rec" | "incoming" | "report" | "flood";
const MON: Record<string, MonMode> = {
  D09: "feed_castle", D10: "feed_castle", D12: "feed_castle", D15: "rec", D16: "rec", D17: "rec", D18: "feed_castle",
  D35: "incoming", D37: "incoming", D38: "report", D39: "flood", D40: "flood",
};
const drawMon = (mode: MonMode, lf: number, idx: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#0B120E";
  g.fillRect(0, 0, W, H);
  if (mode === "off") return;
  if (mode === "flood") {
    // infinite information: white-out with star dots and scrolling glyphs
    g.fillStyle = "#F4FBFF";
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 80; i++) {
      g.fillStyle = `rgba(60,110,200,${0.3 + rnd(i + idx) * 0.6})`;
      g.fillRect(((rnd(i) * W + lf * 9 * (1 + rnd(i + 5))) % W), rnd(i + 2) * H, 3, 3);
    }
    g.fillStyle = "rgba(30,60,120,0.55)";
    g.font = "700 22px monospace";
    for (let r = 0; r < 8; r++) g.fillText(Array.from({ length: 22 }, (_, k) => "01∞★"[Math.floor(rnd(r * 31 + k + lf) * 4)]).join(""), 10, ((r * 40 + lf * 14) % (H + 40)));
    return;
  }
  if (mode === "feed_castle" || mode === "rec") {
    // the Doombot's camera feed: castle courtyard, scan lines, REC dot
    const sky = g.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, "#26303C");
    sky.addColorStop(1, "#56606C");
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#4A5058";
    g.fillRect(0, H * 0.72, W, H * 0.28);
    g.fillStyle = "#6E747C";
    g.fillRect(W * 0.2, H * 0.3, W * 0.6, H * 0.45);
    g.fillRect(W * 0.12, H * 0.18, W * 0.12, H * 0.57);
    g.fillRect(W * 0.76, H * 0.18, W * 0.12, H * 0.57);
    for (let y = 0; y < H; y += 6) {
      g.fillStyle = "rgba(0,0,0,0.12)";
      g.fillRect(0, y, W, 2);
    }
    if (Math.floor(lf / 8) % 2 === 0) {
      g.fillStyle = "#FF2A2A";
      g.beginPath();
      g.arc(28, 28, 11, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#E8FFE8";
    g.font = "800 22px Inter, sans-serif";
    g.fillText(`DOOMBOT ${117 + idx} · LIVE`, 48, 36);
    return;
  }
  if (mode === "incoming") {
    g.fillStyle = "#103018";
    g.fillRect(0, 0, W, H);
    g.fillStyle = Math.floor(lf / 5) % 2 ? "#7CFF9A" : "#2E9A4A";
    g.font = "800 40px Inter, sans-serif";
    g.fillText("INCOMING", W / 2 - 100, H / 2 - 10);
    g.fillStyle = "#2E9A4A";
    g.fillRect(W * 0.15, H * 0.62, W * 0.7, 18);
    g.fillStyle = "#7CFF9A";
    g.fillRect(W * 0.15, H * 0.62, W * 0.7 * Math.min(1, lf / 30), 18);
    return;
  }
  // report: a file icon "INFINITE VOID.REC" with an OPEN button
  g.fillStyle = "#0E2416";
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#E8F2EA";
  g.fillRect(W * 0.36, H * 0.16, W * 0.28, H * 0.42);
  g.fillStyle = "#2E6B3C";
  g.font = "800 26px Inter, sans-serif";
  g.fillText("REPORT", W * 0.4, H * 0.42);
  g.fillStyle = "#7CFF9A";
  g.font = "800 24px Inter, sans-serif";
  g.fillText("INFINITE_VOID.REC", W * 0.24, H * 0.72);
  g.fillStyle = lf > 14 ? "#FFFFFF" : "#2E9A4A";
  g.fillRect(W * 0.38, H * 0.78, W * 0.24, H * 0.12);
  g.fillStyle = "#0E2416";
  g.fillText("OPEN", W * 0.44, H * 0.87);
};
const Lab: React.FC<SetProps> = ({ shot, lf, f }) => {
  const mode: MonMode = MON[shot] ?? "feed_castle";
  const flood = mode === "flood" ? (shot === "D39" ? ease(lf / 6) : 1) : 0;
  const orb = shot === "D10" ? ease((lf - 4) / 10) : 0;
  const oh = partWorld(poseOf("throne_point"), LOOKS.doom, [0, 0, 0], 0, "hand_r");
  const op: V3 = [oh[0], oh[1] + 0.14, oh[2] + 0.04];
  return (
    <group>
      <Bx p={[0, -0.05, 1.6]} s={[10, 0.1, 11]} c="#2E3836" r={0.85} />
      {/* rune circle on the floor */}
      <mesh position={[0, 0.004, 0.9]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.35, 1.42, 48]} />
        <meshStandardMaterial color="#3E8A50" emissive="#2E9A4A" emissiveIntensity={0.5 + 0.3 * Math.sin(f / 10)} />
      </mesh>
      {/* back wall + pillars + banners */}
      <Bx p={[0, 2.2, -1.4]} s={[9, 4.4, 0.2]} c="#46514E" r={0.9} />
      {[-3, -1.5, 1.5, 3].map((x) => (
        <Bx key={x} p={[x, 2.2, -1.2]} s={[0.4, 4.4, 0.4]} c="#3A4442" r={0.9} />
      ))}
      {[-2.25, 2.25].map((x) => (
        <group key={x}>
          <Bx p={[x, 2.6, -1.28]} s={[0.9, 2.6, 0.03]} c="#2E6B3C" r={0.85} />
          <Bx p={[x, 3.0, -1.26]} s={[0.36, 0.36, 0.02]} c="#C9A43A" r={0.4} rot={[0, 0, Math.PI / 4]} />
        </group>
      ))}
      {/* throne */}
      <group position={[0, 0, 0]}>
        <Bx p={[0, 0.22, 0]} s={[0.9, 0.44, 0.75]} c="#2A3230" r={0.6} />
        <Bx p={[0, 0.47, 0.02]} s={[0.72, 0.06, 0.6]} c="#2E6B3C" r={0.8} />
        <Bx p={[0, 1.35, -0.34]} s={[0.95, 2.3, 0.14]} c="#2A3230" r={0.6} />
        <Bx p={[0, 1.2, -0.26]} s={[0.66, 1.6, 0.03]} c="#2E6B3C" r={0.8} />
        <Bx p={[0, 2.55, -0.32]} s={[0.5, 0.25, 0.16]} c="#C9A43A" r={0.3} m={0.6} />
        {[-1, 1].map((s) => (
          <Bx key={s} p={[s * 0.42, 0.68, 0.02]} s={[0.1, 0.08, 0.7]} c="#C9A43A" r={0.3} m={0.6} />
        ))}
      </group>
      {/* torches */}
      {[-1.6, 1.6].map((x) => (
        <group key={x} position={[x, 0, -0.9]}>
          <Cy p={[0, 0.8, 0]} r={0.05} h={1.6} c="#2A2A2A" />
          <Glow p={[0, 1.72, 0]} r={0.09} c="#FFB050" o={0.8 + 0.2 * Math.sin(f / 3 + x)} s={[1, 1.5, 1]} />
          <pointLight position={[0, 1.8, 0.1]} intensity={2.6 + 0.4 * Math.sin(f / 3 + x)} distance={4.5} decay={1.5} color="#FFA048" />
        </group>
      ))}
      {/* monitor wall (faces the throne) */}
      <group position={[0, 0, 4.65]} rotation={[0, Math.PI, 0]}>
        <Bx p={[0, 1.7, -0.08]} s={[4.2, 2.5, 0.1]} c="#1A1E1E" r={0.4} />
        {[0, 1, 2].map((cx) =>
          [0, 1].map((cy) => {
            const i = cx + cy * 3;
            return (
              <Screen key={`${mode}-${i}`} p={[-1.35 + cx * 1.35, 1.12 + cy * 1.15, 0.0]} w={1.25} h={1.05} glow={1.0 + flood * 0.4} draw={drawMon(mode, lf + i * 3, i)} />
            );
          }),
        )}
      </group>
      <pointLight position={[0, 1.7, 3.8]} intensity={3 + 5 * flood} distance={8} decay={1.2} color={flood ? "#E8F6FF" : "#7CFF9A"} />
      {/* sorcery orb (D10) */}
      {orb > 0 ? (
        <>
          <Glow p={op} r={0.07 * orb} c="#5CFF7A" o={0.8} />
          <Glow p={op} r={0.14 * orb} c="#2EE05A" o={0.25} />
          <pointLight position={[op[0], op[1], op[2] + 0.1]} intensity={2 * orb} distance={3} decay={1.4} color="#5CFF7A" />
        </>
      ) : null}
      <hemisphereLight args={["#8FA59A", "#2A2422", 0.55]} />
    </group>
  );
};

// ---------------------------------------------------------------- the Infinite Void
const STAR_N = 900;
const VOID_STARS = (() => {
  const a = new Float32Array(STAR_N * 3);
  for (let i = 0; i < STAR_N; i++) {
    const u = rnd(i) * 2 - 1;
    const th = rnd(i + 3000) * Math.PI * 2;
    const r = 14 + rnd(i + 6000) * 26;
    const s = Math.sqrt(1 - u * u);
    a[i * 3] = r * s * Math.cos(th);
    a[i * 3 + 1] = r * u * 0.8 + 3;
    a[i * 3 + 2] = r * s * Math.sin(th);
  }
  return a;
})();
const OPEN_K: Record<string, (lf: number, len: number) => number> = { D24: (lf, len) => ease(lf / (len * 0.6)) };
const STREAM: Record<string, { to: V3; k: number; up?: boolean }> = {
  D25: { to: [0, 1.72, -1.2], k: 1 },
  D26: { to: [0, 1.72, -1.2], k: 1 },
  D27: { to: [0, 1.8, -1.2], k: 1 },
  D29: { to: [0, 1.8, -1.2], k: 1 },
  D30: { to: [0, 1.8, -1.2], k: 1 },
  D31: { to: [0, 1.8, -1.2], k: 1 },
  D32: { to: [0, 1.8, -1.2], k: 1 },
  D33: { to: [0, 1.8, -1.2], k: 1 },
  D34: { to: [0, 1.8, -1.2], k: 0.6, up: true },
  D41: { to: [0, 1.8, -1.2], k: 0, up: true },
};
const Void: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const k = OPEN_K[shot]?.(lf, len) ?? 1;
  const geo = useMemo(() => {
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(VOID_STARS, 3));
    return g;
  }, []);
  const st = STREAM[shot];
  const beam = st?.up ? (shot === "D41" ? 1 - ease(lf / (len * 0.7)) : ease((lf - 4) / 10)) : 0;
  return (
    <group>
      <group scale={0.2 + 0.8 * k} rotation={[0, f * 0.0015, 0]}>
        <points geometry={geo}>
          <pointsMaterial color="#FFFFFF" size={0.18} sizeAttenuation transparent opacity={k} toneMapped={false} depthWrite={false} />
        </points>
        {/* galaxy rings behind */}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 4, -16]} rotation={[1.2, 0.2 * i, f * 0.002 * (i + 1)]}>
            <torusGeometry args={[5 + i * 2.6, 0.18 + i * 0.06, 8, 80]} />
            <meshBasicMaterial color={["#C8E8FF", "#9FC4FF", "#E8D8FF"][i]} transparent opacity={0.35 * k} toneMapped={false} blending={AdditiveBlending} depthWrite={false} />
          </mesh>
        ))}
        <Glow p={[0, 4, -16]} r={2.2} c="#FFFFFF" o={0.5 * k} />
      </group>
      {/* the floor that isn't: a glowing ring under each figure */}
      {[ANCHORS["void.gojo"].p, ANCHORS["void.bot"].p].map((p, i) => (
        <mesh key={i} position={[p[0], 0.005, p[2]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.36, 0.42, 40]} />
          <meshBasicMaterial color="#BFE6FF" transparent opacity={0.6 * k} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6, 48]} />
        <meshBasicMaterial color="#1A2246" transparent opacity={0.35 * k} depthWrite={false} />
      </mesh>
      {/* information streams: packets converging on the head from every direction */}
      {st && st.k > 0
        ? Array.from({ length: 70 }).map((_, i) => {
            const u = rnd(i + 11) * 2 - 1;
            const th = rnd(i + 21) * Math.PI * 2;
            const s = Math.sqrt(1 - u * u);
            const R = 7;
            const from: V3 = [st.to[0] + R * s * Math.cos(th), st.to[1] + R * u * 0.7 + 1.5, st.to[2] + R * s * Math.sin(th)];
            const ph = (((f + rnd(i + 31) * 40) / 40) % 1 + 1) % 1;
            const q = ph * ph;
            return (
              <mesh key={i} position={[from[0] + (st.to[0] - from[0]) * q, from[1] + (st.to[1] - from[1]) * q, from[2] + (st.to[2] - from[2]) * q]}>
                <boxGeometry args={[0.045, 0.045, 0.045]} />
                <meshBasicMaterial color={["#FFFFFF", "#8FE0FF", "#FFE45C"][i % 3]} toneMapped={false} transparent opacity={st.k * (0.3 + 0.7 * ph)} />
              </mesh>
            );
          })
        : null}
      {/* transmission beam: up from the Doombot's raised hand, packets riding it home */}
      {beam > 0 ? (
        <group position={[-0.22, 0, -1.2]}>
          <mesh position={[0, 2.55 + 15, 0]}>
            <cylinderGeometry args={[0.07 * beam, 0.1 * beam, 30, 12, 1, true]} />
            <meshBasicMaterial color="#FF4848" transparent opacity={0.85} toneMapped={false} blending={AdditiveBlending} depthWrite={false} side={DoubleSide} />
          </mesh>
          {Array.from({ length: 14 }).map((_, i) => {
            const y = 2.6 + ((f * 0.35 + i * 2.2) % 30);
            return (
              <mesh key={i} position={[0, y, 0]}>
                <boxGeometry args={[0.09, 0.09, 0.09]} />
                <meshBasicMaterial color="#FFE0E0" toneMapped={false} transparent opacity={beam} />
              </mesh>
            );
          })}
        </group>
      ) : null}
      <hemisphereLight args={["#DDEBFF", "#3A3A70", 1.0]} />
      <pointLight position={[0, 4, -6]} intensity={4} distance={20} decay={1} color="#CFE6FF" />
    </group>
  );
};

// ---------------------------------------------------------------- home (the gag)
const Home: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const doorK = shot === "D14" ? ease((lf - len * 0.25) / (len * 0.45)) : 0;
  return (
    <group>
      <Bx p={[0, -0.05, -0.4]} s={[7, 0.1, 6]} c="#B08A60" r={0.8} />
      {Array.from({ length: 10 }).map((_, i) => (
        <Bx key={i} p={[-3.5 + i * 0.7, 0.001, -0.4]} s={[0.015, 0.003, 6]} c="#94724C" />
      ))}
      <Bx p={[0, 1.4, -2.1]} s={[7, 2.8, 0.12]} c="#EFE6D6" r={0.9} />
      <Bx p={[-3.4, 1.4, -0.4]} s={[0.12, 2.8, 6]} c="#E6DCC8" r={0.9} />
      {/* door: frame, bright outside, swinging leaf */}
      <Bx p={[-1.4, 1.05, -2.06]} s={[1.0, 2.15, 0.02]} c="#FFF6DC" e="#FFF0C8" ei={0.9 * doorK} />
      <group position={[-1.88, 0, -1.98]} rotation={[0, doorK * 1.3, 0]}>
        <Bx p={[0.47, 1.05, 0]} s={[0.94, 2.1, 0.06]} c="#7A4E2E" r={0.6} />
        <Cy p={[0.85, 1.0, 0.06]} r={0.025} h={0.04} c="#D9B54A" rot={[Math.PI / 2, 0, 0]} />
      </group>
      {doorK > 0 ? <pointLight position={[-1.4, 1.2, -1.6]} intensity={5 * doorK} distance={4} decay={1.4} color="#FFF3D6" /> : null}
      {/* couch facing the TV */}
      <group position={[1.3, 0, 0.1]} rotation={[0, (-35 * Math.PI) / 180, 0]}>
        <Bx p={[0, 0.22, 0.05]} s={[1.6, 0.44, 0.8]} c="#5A7A9A" r={0.9} />
        <Bx p={[0, 0.62, -0.32]} s={[1.6, 0.6, 0.18]} c="#4E6E8E" r={0.9} />
        {[-1, 1].map((s) => (
          <Bx key={s} p={[s * 0.78, 0.45, 0.05]} s={[0.16, 0.42, 0.8]} c="#4E6E8E" r={0.9} />
        ))}
      </group>
      {/* TV glow, lamp, frames, rug */}
      <Bx p={[2.6, 0.9, 2.0]} s={[1.0, 0.6, 0.06]} c="#111" e="#6AA8FF" ei={0.6 + 0.2 * Math.sin(f / 5)} rot={[0, -2.2, 0]} />
      <Cy p={[2.4, 0.75, -1.6]} r={0.03} h={1.5} c="#333" />
      <Cy p={[2.4, 1.55, -1.6]} r={0.12} r2={0.2} h={0.25} c="#F4E6C8" e="#FFE2A0" ei={0.8} />
      <pointLight position={[2.4, 1.5, -1.4]} intensity={2.5} distance={4} decay={1.5} color="#FFDDA0" />
      {[0.2, 1.2].map((x, i) => (
        <Bx key={i} p={[x, 1.7, -2.03]} s={[0.5, 0.38, 0.03]} c={["#E86A5A", "#7AA6D6"][i]} r={0.6} />
      ))}
      <mesh position={[0.4, 0.004, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.1, 32]} />
        <meshStandardMaterial color="#C9765A" roughness={0.95} />
      </mesh>
      <hemisphereLight args={["#FFF4E0", "#8A6A50", 0.8]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  ...V1,
  rooftop: RoofInfinity,
  castle: Castle,
  lab: Lab,
  void: Void,
  home: Home,
};
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  ...L1,
  castle: { k: 0.75, rim: "#9FB4D8", bg: "linear-gradient(180deg, #1E2632 0%, #3E4A5A 55%, #6A7482 100%)", fill: 0.55 },
  lab: { k: 0.55, rim: "#7CFF9A", bg: "#141A18", fill: 0.6 },
  void: { k: 0.7, rim: "#BFE6FF", bg: "radial-gradient(ellipse at 50% 32%, #F4FAFF 0%, #9DB8F0 18%, #3A3E8A 45%, #0E0C26 80%)", fill: 0.5 },
  home: { k: 0.95, rim: "#FFD9A0", bg: "#E9DFCC" },
};
