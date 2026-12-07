// LPS-EP05 sets: the Squid Game arenas, rebuilt in our own low-poly style.
//   rlgl       Red Light, Green Light field: painted-sky walls, sand, the tree, a crowd of players
//   playhall   the pastel playground hall (honeycomb) with the giant piggy bank of prize money
//   tug        two towers over a dark drop, the rope, the other team
//   alley      the dusk village alley (marbles)
//   creator    the creator's dark room: bed + monitor wall of every game
//   sticker    the viewer gag: a student peeling a sticker sheet
// Every animation is a pure function of the frame.
import { useMemo } from "react";
import { AdditiveBlending } from "three";
import { LOOKS } from "../Lps/design";
import { partWorld } from "../LpsEp02/fk";
import { poseOf } from "../LpsEp02/motion";
import { Screen } from "../LpsEp02/sets";
import { ANCHORS as A4, SET_LIGHT as L4, SET_VIEWS as V4 } from "../LpsEp04/sets04";
import type { Anchor, SetProps } from "../LpsEp03/sets";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  ...A4,
  "rlgl.jotaro": { p: [0, 0, 2.2], yaw: 180 },
  "rlgl.finish": { p: [0.4, 0, -15.2], yaw: 180 },
  "rlgl.sp": { p: [0.55, 0, 2.9], yaw: 180 },
  "rlgl.doll": { p: [0, 0, -20], yaw: 0 },
  "rlgl.guard1": { p: [-6, 0, -12], yaw: 90 },
  "rlgl.guard2": { p: [6, 0, -12], yaw: -90 },
  "rlgl.guard3": { p: [-6.8, 0, -9], yaw: 90 },
  "rlgl.center": { p: [0, 2.2, -11], yaw: 180 },
  "rlgl.crowd": { p: [0, 1.4, 2.5], yaw: 180 },
  "rlgl.wall": { p: [0, 5, -24], yaw: 0 },
  "hall.jotaro": { p: [0, 0, 0], yaw: 0 },
  "hall.sp": { p: [0.32, 0, -0.42], yaw: 0 },
  "hall.candy": { p: [0, 0.02, 0.52], yaw: 0 },
  "hall.piggy": { p: [0, 7.5, -8], yaw: 0 },
  "hall.center": { p: [0, 2.5, -3], yaw: 0 },
  "tug.jotaro": { p: [0, 0, 2.2], yaw: 180 },
  "tug.sp": { p: [0, 0, 1.4], yaw: 180 },
  "tug.gap": { p: [0, -1.5, 0], yaw: 180 },
  "tug.center": { p: [0, 1.2, 0], yaw: 0 },
  "alley.jotaro": { p: [-0.48, 0, 0], yaw: 90 },
  "alley.old": { p: [0.48, 0, 0], yaw: -90 },
  "alley.sp": { p: [-1.05, 0, -0.35], yaw: 90 },
  "alley.marbles": { p: [0, 0.03, 0], yaw: 0 },
  "alley.center": { p: [0, 0.9, 0], yaw: 0 },
  "alley.joseph": { p: [0, 0, 0], yaw: 0 },
  "creator.bed": { p: [0, 0, -1.2], yaw: 0 },
  "creator.jotaro": { p: [0, 0, 1.4], yaw: 180 },
  "creator.walk": { p: [0, 0, 3.2], yaw: 180 },
  "creator.sp": { p: [0.5, 0, 0.85], yaw: 200 },
  "creator.monitors": { p: [0, 1.9, -3.4], yaw: 0 },
  "creator.center": { p: [0, 1.2, -0.2], yaw: 0 },
};

const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string; ei?: number; rot?: V3 }> = ({ p, s, c, r = 0.7, e, ei = 0, rot = [0, 0, 0] }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} emissive={e ?? "#000"} emissiveIntensity={ei} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; rot?: V3 }> = ({ p, r, r2, h, c, seg = 16, rough = 0.7, rot = [0, 0, 0] }) => (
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
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------------------------------------------------------------- crowd extras (cheap low-poly players / opponents)
export const Extra: React.FC<{ p: V3; yaw?: number; c?: string; lean?: number; fall?: number; fear?: boolean }> = ({ p, yaw = 0, c = "#2E8B7A", lean = 0, fall = 0, fear }) => (
  <group position={[p[0], p[1] - fall * fall * 6, p[2] - fall * 3]} rotation={[lean - fall * 1.2, (yaw * Math.PI) / 180, fall * 0.8]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.09, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.065, 0.62, 4, 8]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, 1.12, 0]} scale={[1.25, 1, 0.8]} castShadow>
      <capsuleGeometry args={[0.15, 0.42, 4, 10]} />
      <meshStandardMaterial color={c} roughness={0.8} />
    </mesh>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.25, 1.1 + (fear ? 0.25 : 0), 0.02]} rotation={[fear ? -2.6 : 0, 0, s * (fear ? 0.3 : 0.08)]} castShadow>
        <capsuleGeometry args={[0.05, 0.5, 4, 8]} />
        <meshStandardMaterial color={c} roughness={0.8} />
      </mesh>
    ))}
    <Bx p={[0, 1.24, 0.13]} s={[0.13, 0.08, 0.01]} c="#F4F4F4" r={0.6} />
    <mesh position={[0, 1.66, 0]} castShadow>
      <sphereGeometry args={[0.13, 14, 10]} />
      <meshStandardMaterial color="#E2BC98" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.72, -0.01]} castShadow>
      <sphereGeometry args={[0.135, 14, 10, 0, Math.PI * 2, 0, 1.3]} />
      <meshStandardMaterial color="#1C1C1C" roughness={0.7} />
    </mesh>
  </group>
);

// painted-sky wall texture (Red Light field + alley backdrop)
const skyWall = (dusk: boolean) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  const grd = g.createLinearGradient(0, 0, 0, H);
  if (dusk) {
    grd.addColorStop(0, "#F2A0A8");
    grd.addColorStop(1, "#FFD8A0");
  } else {
    grd.addColorStop(0, "#5FA8E8");
    grd.addColorStop(1, "#BFE0F8");
  }
  g.fillStyle = grd;
  g.fillRect(0, 0, W, H);
  g.fillStyle = dusk ? "rgba(255,240,230,0.8)" : "rgba(255,255,255,0.92)";
  for (let i = 0; i < 9; i++) {
    const x = rnd(i) * W;
    const y = H * (0.15 + rnd(i + 9) * 0.45);
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.ellipse(x + k * 26, y + (k % 2) * 8, 34, 20, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
};

// ---------------------------------------------------------------- Red Light, Green Light
const RLGL: React.FC<SetProps> = ({ shot }) => {
  const crowd = useMemo(
    () => Array.from({ length: 46 }, (_, i) => [(rnd(i) - 0.5) * 14, 0, 4.5 - rnd(i + 70) * 9 - (i % 5) * 0.6] as V3).filter((p) => Math.abs(p[0]) > 0.9 || p[2] > 3.4),
    [],
  );
  const after = ["J14", "J15", "J01"].includes(shot);
  return (
    <group>
      <Bx p={[0, -0.05, -8]} s={[40, 0.1, 40]} c="#C4A574" r={0.95} />
      {/* start + finish lines */}
      <Bx p={[0, 0.004, 4.6]} s={[30, 0.008, 0.18]} c="#F4F4F4" r={0.6} />
      <Bx p={[0, 0.004, -14.6]} s={[30, 0.008, 0.22]} c="#D7263D" r={0.6} />
      {/* painted sky walls */}
      <Screen p={[0, 6, -26]} w={40} h={12} glow={0.72} draw={skyWall(false)} />
      <Screen p={[-19, 6, -8]} rot={[0, Math.PI / 2, 0]} w={40} h={12} glow={0.72} draw={skyWall(false)} />
      <Screen p={[19, 6, -8]} rot={[0, -Math.PI / 2, 0]} w={40} h={12} glow={0.72} draw={skyWall(false)} />
      <Screen p={[0, 6, 10]} rot={[0, Math.PI, 0]} w={40} h={12} glow={0.72} draw={skyWall(false)} />
      {/* the dead tree behind the doll */}
      <group position={[1.2, 0, -23.5]}>
        <Cy p={[0, 2.6, 0]} r={0.35} r2={0.55} h={5.2} c="#6A4A30" />
        {[[-1, 4.8, 0.6], [1.2, 5.2, -0.6], [0.2, 5.8, 0.9], [-0.8, 3.8, -0.9]].map(([x, y, rz], i) => (
          <Cy key={i} p={[x * 0.8, y, 0]} r={0.08} r2={0.16} h={2.2} c="#6A4A30" rot={[0, 0, rz]} />
        ))}
      </group>
      {/* the crowd: frozen on red light (one player falling in J14) */}
      {crowd.map((p, i) => (
        <Extra key={i} p={p} yaw={180 + (rnd(i + 5) - 0.5) * 30} lean={(rnd(i + 9) - 0.5) * 0.15} fear={after && i % 4 === 0} />
      ))}
      {shot === "J08" ? (() => {
        const hp = partWorld(poseOf("sp_catch"), LOOKS.starplat, ANCHORS["rlgl.sp"].p, ANCHORS["rlgl.sp"].yaw, "hand_r");
        return (
          <group position={[hp[0], hp[1] + 0.15 + 0.02, hp[2] - 0.09]} rotation={[0, 0, Math.PI / 2]} scale={1.9}>
            <Cy p={[0, 0, 0]} r={0.012} h={0.045} c="#C8A050" rough={0.25} />
            <mesh position={[0, 0.032, 0]}>
              <coneGeometry args={[0.012, 0.02, 10]} />
              <meshStandardMaterial color="#B88A40" roughness={0.2} metalness={0.6} />
            </mesh>
          </group>
        );
      })() : null}
      <directionalLight position={[6, 14, 8]} intensity={1.3} color="#FFF4E0" castShadow />
      <hemisphereLight args={["#CFE6FF", "#B89A70", 0.6]} />
    </group>
  );
};

// ---------------------------------------------------------------- the pastel playground hall (honeycomb) + piggy bank
const drawCandy = (cut: number) => (g: CanvasRenderingContext2D, W: number, H: number) => {
  g.fillStyle = "#1A1A20";
  g.fillRect(0, 0, W, H);
  const cx = W / 2;
  const cy = H / 2;
  const R = W * 0.42;
  const grd = g.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, R);
  grd.addColorStop(0, "#E8B460");
  grd.addColorStop(1, "#B8782C");
  g.fillStyle = grd;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  // the umbrella stamp
  const um = (ctx: CanvasRenderingContext2D) => {
    ctx.beginPath();
    ctx.moveTo(cx - 120, cy - 10);
    ctx.quadraticCurveTo(cx, cy - 150, cx + 120, cy - 10);
    for (let k = 0; k < 4; k++) ctx.quadraticCurveTo(cx + 90 - k * 60, cy - 40, cx + 60 - k * 60, cy - 10);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy + 80);
    ctx.quadraticCurveTo(cx, cy + 115, cx - 30, cy + 105);
  };
  g.strokeStyle = "#8A5418";
  g.lineWidth = 9;
  um(g);
  g.stroke();
  if (cut > 0) {
    // the clean cut: a bright line traced along the stamp, then the piece lifts
    g.save();
    g.strokeStyle = "#FFFDF0";
    g.shadowColor = "#FFFFFF";
    g.shadowBlur = 14;
    g.lineWidth = 9;
    g.setLineDash([2000 * cut, 4000]);
    um(g);
    g.stroke();
    g.restore();
  }
};
const PlayHall: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const cut = shot === "J17" ? 0 : shot === "J18" ? ease(lf / (len * 0.4)) : shot === "J20" ? 1 : 0;
  return (
    <group>
      <Bx p={[0, -0.05, -4]} s={[30, 0.1, 30]} c="#DDB8C6" r={0.9} />
      {/* pastel blocks, slide, rails */}
      {[[-7, 1.5, -9, "#7ACCE8"], [7, 2.5, -10, "#F2C14E"], [-4, 3, -12, "#E8417A"], [4, 1, -6, "#9C8AE0"], [-8, 1, -3, "#F2A0B8"]].map(([x, y, z, c], i) => (
        <Bx key={i} p={[x as number, (y as number) / 2, z as number]} s={[3, y as number, 3]} c={c as string} r={0.8} />
      ))}
      <Bx p={[5, 2.2, -3]} s={[1.2, 0.1, 7]} c="#7ACCE8" rot={[0.5, 0, 0]} r={0.5} />
      <Bx p={[0, 7, -15]} s={[30, 14, 0.3]} c="#F6E6EC" r={0.9} />
      {/* the giant piggy bank of prize money, hanging from the ceiling */}
      <group position={ANCHORS["hall.piggy"].p}>
        <Cy p={[0, 3.5, 0]} r={0.03} h={7} c="#888" />
        <mesh scale={[1.4, 1.0, 1.0]}>
          <sphereGeometry args={[1.2, 32, 20]} />
          <meshStandardMaterial color="#E8F6FF" transparent opacity={0.35} roughness={0.05} metalness={0.1} depthWrite={false} />
        </mesh>
        {Array.from({ length: 40 }).map((_, i) => (
          <Bx key={i} p={[(rnd(i) - 0.5) * 2.4, -0.9 + rnd(i + 3) * 0.9, (rnd(i + 7) - 0.5) * 1.6]} s={[0.32, 0.02, 0.16]} c="#E6C27A" rot={[rnd(i + 2), rnd(i + 4) * 3, 0]} e="#E6C27A" ei={0.15} />
        ))}
        {[[-0.7, -1.2], [0.7, -1.2], [-0.7, 1.2], [0.7, 1.2]].map(([x, z], i) => (
          <Cy key={i} p={[x * 1.2, -1.25, z * 0.5]} r={0.12} h={0.4} c="#F2A0B8" />
        ))}
        <pointLight position={[0, 0, 1.6]} intensity={4} distance={5} color="#FFE6A0" />
      </group>
      {/* the candy tin on the floor in front of Jotaro */}
      <group position={ANCHORS["hall.candy"].p}>
        <Cy p={[0, 0, 0]} r={0.14} h={0.02} c="#C9CED6" rough={0.3} />
        <Screen key={`candy-${Math.floor(lf / 2)}-${shot}`} p={[0, 0.012, 0]} rot={[-Math.PI / 2, 0, 0]} w={0.24} h={0.24} glow={0.3} draw={drawCandy(cut)} />
      </group>
      {/* a sparkle of precision in J18 */}
      {shot === "J18"
        ? [0, 1, 2].map((i) => (
            <mesh key={i} position={[(rnd(i + f) - 0.5) * 0.14, 0.05, 0.52 + (rnd(i + f + 3) - 0.5) * 0.12]}>
              <sphereGeometry args={[0.008, 6, 4]} />
              <meshBasicMaterial color="#FFF4D0" toneMapped={false} />
            </mesh>
          ))
        : null}
      <directionalLight position={[3, 10, 6]} intensity={1.2} color="#FFF4F0" castShadow />
      <hemisphereLight args={["#FFE8F0", "#C8A0B0", 0.55]} />
    </group>
  );
};

// ---------------------------------------------------------------- tug of war towers
const Tug: React.FC<SetProps> = ({ shot, lf, len }) => {
  const pull = shot === "J23" ? ease(lf / len) * 1.2 : shot === "J24" || shot === "J25" ? 1.2 + ease(lf / len) * 0.6 : 0;
  const fallK = shot === "J24" ? clamp01((lf - len * 0.3) / (len * 0.7)) : shot === "J25" ? 1 : 0;
  return (
    <group>
      {/* the two platforms and the drop between them */}
      <Bx p={[0, -0.25, 5]} s={[4, 0.5, 8]} c="#3A3F4A" r={0.8} />
      <Bx p={[0, -0.25, -5]} s={[4, 0.5, 8]} c="#3A3F4A" r={0.8} />
      {[-1.95, 1.95].map((x) =>
        [5, -5].map((z) => <Bx key={`${x}${z}`} p={[x, 0.5, z]} s={[0.06, 1, 8]} c="#C9CED6" r={0.4} />),
      )}
      <Bx p={[0, -30, 0]} s={[30, 0.2, 30]} c="#0A0A10" r={1} />
      {/* the rope with the red marker */}
      <group position={[0, 1.0, -pull]}>
        <Cy p={[0, 0, 0]} r={0.045} h={18} c="#C8A06A" rot={[Math.PI / 2, 0, 0]} rough={0.95} />
        <Bx p={[0, 0, 0]} s={[0.14, 0.4, 0.06]} c="#D7263D" />
      </group>
      {/* the other team (leaning back, then pulled off the edge) */}
      {Array.from({ length: 9 }).map((_, i) => {
        const z = -1.0 - i * 0.75 + pull;
        const my = clamp01(fallK * 2 - (i / 9) * 0.8);
        return <Extra key={i} p={[i % 2 ? 0.22 : -0.22, 0, z]} yaw={0} lean={-0.35} fall={z > -0.4 ? my : 0} />;
      })}
      {/* our team behind Jotaro */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Extra key={`o${i}`} p={[i % 2 ? 0.22 : -0.22, 0, 3.0 + i * 0.75]} yaw={180} lean={-0.3} />
      ))}
      <spotLight position={[0, 9, 0]} angle={0.7} penumbra={0.6} intensity={20} distance={25} color="#FFF4E0" castShadow />
      <hemisphereLight args={["#8A96C8", "#101018", 0.55]} />
    </group>
  );
};

// ---------------------------------------------------------------- the dusk alley (marbles)
const Alley: React.FC<SetProps> = ({ shot, lf, len }) => {
  const give = shot === "J33" ? ease(lf / (len * 0.8)) : shot === "J34" || shot === "J35" ? 1 : 0;
  const colors = ["#5FB8E8", "#E8417A", "#F2C14E", "#7AE08A", "#C89AF0"];
  return (
    <group>
      <Bx p={[0, -0.05, 0]} s={[6, 0.1, 14]} c="#C8B89A" r={0.9} />
      {/* house fronts on both sides */}
      {[-1, 1].map((s) =>
        [0, 1, 2, 3].map((k) => (
          <group key={`${s}${k}`} position={[s * 2.6, 0, -4.5 + k * 3]}>
            <Bx p={[0, 1.6, 0]} s={[0.3, 3.2, 2.9]} c={["#F2D0C0", "#D8E8C8", "#F6E2B0", "#D0DCF0"][(k + (s > 0 ? 1 : 0)) % 4]} r={0.85} />
            <Bx p={[-s * 0.16, 1.0, 0.4]} s={[0.04, 1.8, 0.8]} c="#7A5A40" r={0.6} />
            <Bx p={[-s * 0.16, 2.2, -0.7]} s={[0.04, 0.6, 0.6]} c="#FFE2A8" e="#FFD48A" ei={0.5} />
          </group>
        )),
      )}
      <Screen p={[0, 4, -7]} w={8} h={6} glow={0.9} draw={skyWall(true)} />
      <group position={[1.9, 0, -2]}>
        <Cy p={[0, 1.4, 0]} r={0.04} h={2.8} c="#3A3A3A" />
        <mesh position={[0, 2.85, 0]}>
          <sphereGeometry args={[0.12, 12, 8]} />
          <meshBasicMaterial color="#FFE2A8" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 2.8, 0]} intensity={4} distance={6} color="#FFD49A" />
      </group>
      {/* marbles: Jotaro's ten slide across to the old man */}
      {Array.from({ length: 20 }).map((_, i) => {
        const mine = i < 10;
        const x0 = mine ? -0.2 - (i % 3) * 0.05 : 0.2 + (i % 3) * 0.05;
        const z0 = ((i % 10) - 4.5) * 0.035;
        const x = mine ? x0 + (0.42 + (i % 3) * 0.03) * give : x0;
        return (
          <mesh key={i} position={[x, 0.016, z0 + (mine ? Math.sin(i + give * 6) * 0.01 * give : 0)]}>
            <sphereGeometry args={[0.014, 12, 8]} />
            <meshStandardMaterial color={colors[i % 5]} roughness={0.05} metalness={0.1} transparent opacity={0.9} />
          </mesh>
        );
      })}
      <hemisphereLight args={["#FFD8C0", "#6A5040", 0.85]} />
      <directionalLight position={[-3, 6, 4]} intensity={1.1} color="#FFC8A0" castShadow />
    </group>
  );
};

// ---------------------------------------------------------------- the creator's room
const GAME_ICONS = ["○", "△", "□", "☂", "⚬", "▦"];
const Creator: React.FC<SetProps> = ({ shot, f }) => (
  <group>
    <Bx p={[0, -0.05, 0]} s={[8, 0.1, 9]} c="#2A2C34" r={0.85} />
    <Bx p={[0, 2, -3.6]} s={[8, 4, 0.2]} c="#1C1E24" r={0.9} />
    {/* monitor wall: every game */}
    {Array.from({ length: 6 }).map((_, i) => (
      <Screen key={`${shot}-${i}`} p={[-2.2 + (i % 3) * 2.2, 1.3 + Math.floor(i / 3) * 1.3, -3.48]} w={2.0} h={1.15} glow={1.0} draw={(g, W, H) => {
        g.fillStyle = ["#3A6A9A", "#9A3A5A", "#3A8A6A", "#8A6A2A", "#5A3A8A", "#2A5A7A"][i];
        g.fillRect(0, 0, W, H);
        g.fillStyle = "rgba(255,255,255,0.9)";
        g.font = "800 120px Inter, sans-serif";
        g.textAlign = "center";
        g.fillText(GAME_ICONS[i], W / 2, H / 2 + 40);
        g.fillStyle = "#D7263D";
        if (Math.floor(f / 10) % 2 === 0) {
          g.beginPath();
          g.arc(28, 28, 10, 0, Math.PI * 2);
          g.fill();
        }
      }} />
    ))}
    {/* hospital bed + side table */}
    <group position={[0, 0, -1.2]}>
      <Bx p={[0, 0.45, -0.3]} s={[1.0, 0.18, 2.0]} c="#E8ECF0" r={0.7} />
      <Bx p={[0, 0.25, -0.3]} s={[1.05, 0.06, 2.05]} c="#9AA0AA" r={0.4} />
      <Bx p={[0, 0.85, -1.25]} s={[1.0, 0.7, 0.08]} c="#9AA0AA" r={0.4} />
    </group>
    <Bx p={[1.1, 0.4, -1.4]} s={[0.45, 0.8, 0.45]} c="#5A4A3A" r={0.7} />
    <pointLight position={[0, 2.2, -2.6]} intensity={5} distance={7} color="#9FC0FF" />
    <pointLight position={[0, 2.6, 2.4]} intensity={4} distance={7} color="#FFE6C8" />
    <hemisphereLight args={["#9AA2C0", "#34343C", 1.5]} />
  </group>
);

// ---------------------------------------------------------------- the viewer gag: peeling a sticker in one go
const StickerDesk: React.FC<SetProps> = (props) => {
  const Base = V4.student;
  const k = ease(props.lf / (props.len * 0.85));
  return (
    <group>
      <Base {...props} />
      <group position={[0, 0.752, 0.55]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.24, 0.17]} />
          <meshStandardMaterial color="#FBF8F0" roughness={0.6} />
        </mesh>
        {/* the sticker, peeling up from one corner in a single smooth motion */}
        <group position={[-0.05, 0.002, 0.03]} rotation={[-Math.PI / 2 + k * 1.2, 0, 0.2 * k]}>
          <mesh position={[0.0, 0.035, 0]}>
            <circleGeometry args={[0.04, 24]} />
            <meshStandardMaterial color="#F2C14E" roughness={0.4} side={2} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// time-stop shockwave: a grey-violet sphere expanding from Jotaro (drawn in the 3D scene)
export const TimeStopWave: React.FC<{ p: V3; k: number }> = ({ p, k }) =>
  k > 0 && k < 1 ? (
    <mesh position={p} scale={0.2 + k * 14}>
      <sphereGeometry args={[1, 32, 20]} />
      <meshBasicMaterial color="#B8A8FF" transparent opacity={0.35 * (1 - k)} toneMapped={false} blending={AdditiveBlending} depthWrite={false} side={2} />
    </mesh>
  ) : null;

export const SET_VIEWS: Record<string, React.FC<SetProps>> = {
  ...V4,
  rlgl: RLGL,
  playhall: PlayHall,
  tug: Tug,
  alley: Alley,
  creator: Creator,
  sticker: StickerDesk,
};
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  ...L4,
  rlgl: { k: 0.75, rim: "#FFFFFF", bg: "#7AB0DC" },
  playhall: { k: 0.75, rim: "#FFD0E0", bg: "#E8D0DA" },
  tug: { k: 0.75, rim: "#9FB4D8", bg: "radial-gradient(ellipse at 50% 30%, #3A4058 0%, #14141E 80%)", fill: 0.95 },
  alley: { k: 0.72, rim: "#FFB08A", bg: "#E0A898" },
  creator: { k: 0.85, rim: "#9FC0FF", bg: "#2A2E3A", fill: 1.3 },
  sticker: { k: 0.7, rim: "#9CC8FF", bg: "#1A1E2E", fill: 0.5 },
};
