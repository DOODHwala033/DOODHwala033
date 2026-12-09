// EP53 sets: a scorched Latverian battlefield (cracked earth, broken pillars, storm sky, Doom's castle, the hidden Time
// Platform), an Edo-era temple courtyard (torii, stone lanterns, raked gravel, mist), Latveria's throne hall (columns,
// crest banners, braziers, weapon racks), the RULE stage (wheel + clock) and the looped second (pale desert, frozen sky,
// giant clock). Every animation is a pure function of the frame; physics from src/Lps/physkit.ts.
import { useMemo } from "react";
import { AdditiveBlending, CanvasTexture, Quaternion, RepeatWrapping, SRGBColorSpace, Vector3 } from "three";
import type { Anchor, SetProps } from "../LpsEp03/sets";
import { burst, clamp01, kick, shockwave, smoke } from "../Lps/physkit";

type V3 = [number, number, number];
export const ANCHORS: Record<string, Anchor> = {
  "d.doom": { p: [0, 0, 2.2], yaw: 180 },
  "d.maho": { p: [0, 0, -1.8], yaw: 0 },
  "d.center": { p: [0, 1.4, 0.2], yaw: 0 },
  "d.side": { p: [0, 1.5, 0.2], yaw: 0 },
  "e.maho": { p: [0, 0, -0.6], yaw: 0 },
  "e.center": { p: [0, 1.6, 0.4], yaw: 0 },
  "e.m1": { p: [-1.5, 0, 1.1], yaw: 70 },
  "e.m2": { p: [1.6, 0, 0.7], yaw: -110 },
  "t.throne": { p: [0, 0.55, -2.1], yaw: 0 },
  "t.center": { p: [0, 1.5, -0.6], yaw: 0 },
  "t.rack": { p: [-2.0, 1.4, 0.0], yaw: 90 },
  "d.plat": { p: [0, 1.5, -1.8], yaw: 0 },
  "r.center": { p: [0, 1.6, 0], yaw: 0 },
  "r.wheel": { p: [-1.1, 1.7, 0], yaw: 0 },
  "r.clock": { p: [1.1, 1.7, 0], yaw: 0 },
  "l.maho": { p: [0, 0, 0], yaw: 0 },
  "l.center": { p: [0, 1.6, 0.4], yaw: 0 },
  "l.g1": { p: [-1.4, 0, -1.6], yaw: 20 },
  "l.g2": { p: [1.5, 0, -1.9], yaw: -25 },
};
export const ORDER = Array.from({ length: 42 }, (_, i) => `M${String(i + 1).padStart(2, "0")}`);
export const at = (shot: string, from: string) => ORDER.indexOf(shot) >= ORDER.indexOf(from);
// weapon hits (fraction of the shot) shared with the Episode for Mahoraga's recoil kicks
export const HITS: Record<string, number[]> = { M16: [0.22], M19: [0.15], M20: [0.12, 0.42, 0.72], M21: [0.15], M22: [0.08, 0.26, 0.44, 0.62, 0.8], M27: [0.1, 0.3, 0.5, 0.7] };
export const DROP_AT = 0.3; // M32: the platform opens at this fraction

// ---------------------------------------------------------------- primitives
const Bx: React.FC<{ p: V3; s: V3; c: string; r?: number; m?: number; e?: string; ei?: number; rot?: V3; o?: number }> = ({ p, s, c, r = 0.7, m = 0, e, ei = 0, rot = [0, 0, 0], o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} />
  </mesh>
);
const Cy: React.FC<{ p: V3; r: number; r2?: number; h: number; c: string; seg?: number; rough?: number; m?: number; rot?: V3; e?: string; ei?: number; o?: number }> = ({ p, r, r2, h, c, seg = 24, rough = 0.6, m = 0, rot = [0, 0, 0], e, ei = 0, o }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow>
    <cylinderGeometry args={[r, r2 ?? r, h, seg]} />
    <meshStandardMaterial color={c} roughness={rough} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={ei} transparent={o !== undefined} opacity={o ?? 1} depthWrite={o === undefined} />
  </mesh>
);
const Glow: React.FC<{ p: V3; r: number; c: string; o?: number; s?: V3 }> = ({ p, r, c, o = 1, s = [1, 1, 1] }) => (
  <mesh position={p} scale={s}>
    <sphereGeometry args={[r, 18, 12]} />
    <meshBasicMaterial color={c} transparent opacity={o} blending={AdditiveBlending} depthWrite={false} />
  </mesh>
);
const UP = new Vector3(0, 1, 0);
const Beam: React.FC<{ a: V3; b: V3; r: number; c: string; o?: number }> = ({ a, b, r, c, o = 1 }) => {
  const d = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const q = new Quaternion().setFromUnitVectors(UP, d.clone().normalize());
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  return (
    <group position={m} quaternion={q}>
      <mesh>
        <cylinderGeometry args={[r * 0.45, r * 0.45, d.length(), 10]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={o} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[r, r, d.length(), 12]} />
        <meshBasicMaterial color={c} transparent opacity={0.55 * o} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
    </group>
  );
};
const useTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep: [number, number] = [1, 1]) =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    draw(c.getContext("2d")!);
    const t = new CanvasTexture(c);
    t.colorSpace = SRGBColorSpace;
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(rep[0], rep[1]);
    t.anisotropy = 8;
    return t;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
const hash = (x: number) => {
  const v = Math.sin(x * 91.17 + 7.3) * 43758.5453;
  return v - Math.floor(v);
};
const drawPuff = (g: CanvasRenderingContext2D) => {
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.45, "rgba(255,255,255,0.5)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
};
const Puffs: React.FC<{ puffs: { p: V3; r: number; o: number }[]; c: string; k?: number }> = ({ puffs, c, k = 0.5 }) => {
  const tex = useTex(128, 128, drawPuff);
  return (
    <>
      {puffs.map((d, i) => (
        <sprite key={i} position={d.p} scale={[d.r * 2.6, d.r * 2.6, 1]}>
          <spriteMaterial map={tex} color={c} transparent opacity={d.o * k} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
};
// a clock face texture (used by the RULE clock, the sky clock and the closed platform)
const drawClock = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#F2EEE2";
  g.beginPath();
  g.arc(256, 256, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = "#2A2620";
  g.lineWidth = 14;
  g.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const l = i % 5 ? 14 : 34;
    g.lineWidth = i % 5 ? 4 : 10;
    g.beginPath();
    g.moveTo(256 + Math.sin(a) * (230 - l), 256 - Math.cos(a) * (230 - l));
    g.lineTo(256 + Math.sin(a) * 230, 256 - Math.cos(a) * 230);
    g.stroke();
  }
};

// drifting particles (ash, embers, motes, sand): each one wraps inside a box as it travels, so any frame is valid
const Drift: React.FC<{ f: number; n: number; seed: number; box: [V3, V3]; vel: V3; r: number; c: string; o?: number; wob?: number; period?: number }> = ({ f, n, seed, box, vel, r, c, o = 0.8, wob = 0.3, period }) => {
  const [lo, hi] = box;
  const t = (period ? f % period : f) / 30;
  const wrap = (x: number, a: number, b: number) => a + ((((x - a) % (b - a)) + (b - a)) % (b - a));
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const h = (k: number) => hash(seed * 31 + i * 7 + k);
        const p: V3 = [
          wrap(lo[0] + h(1) * (hi[0] - lo[0]) + vel[0] * t + Math.sin(t * 1.3 + i) * wob, lo[0], hi[0]),
          wrap(lo[1] + h(2) * (hi[1] - lo[1]) + vel[1] * t + Math.sin(t * 0.9 + i * 2) * wob * 0.5, lo[1], hi[1]),
          wrap(lo[2] + h(3) * (hi[2] - lo[2]) + vel[2] * t, lo[2], hi[2]),
        ];
        return <Glow key={i} p={p} r={r * (0.6 + h(4) * 0.8)} c={c} o={o * (0.5 + 0.5 * h(5))} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------- the wheel (set copy, for the RULE stage)
const BigWheel: React.FC<{ p: V3; s: number; angle: number }> = ({ p, s, angle }) => (
  <group position={p} scale={[s, s, s]} rotation={[0, 0, angle]}>
    <mesh castShadow>
      <torusGeometry args={[0.2, 0.017, 10, 48]} />
      <meshStandardMaterial color="#D8C890" roughness={0.3} metalness={0.75} />
    </mesh>
    {Array.from({ length: 8 }).map((_, i) => (
      <group key={i} rotation={[0, 0, (i / 8) * Math.PI * 2]}>
        <Cy p={[0, 0.12, 0]} r={0.008} h={0.16} c="#D8C890" m={0.75} rough={0.3} />
        <Cy p={[0, 0.255, 0]} r={0.011} h={0.09} c="#D8C890" m={0.75} rough={0.3} />
        <mesh position={[0, 0.305, 0]}>
          <sphereGeometry args={[0.018, 12, 8]} />
          <meshStandardMaterial color="#D8C890" roughness={0.3} metalness={0.75} />
        </mesh>
      </group>
    ))}
    <Cy p={[0, 0, 0]} r={0.045} h={0.03} c="#D8C890" rot={[Math.PI / 2, 0, 0]} m={0.75} />
  </group>
);

// ---------------------------------------------------------------- DUEL: the Latverian battlefield
const drawCracks = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#4A4038";
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(${30 + hash(i) * 40},${26 + hash(i + 1) * 30},${22 + hash(i + 2) * 20},0.25)`;
    g.fillRect(hash(i + 3) * 512, hash(i + 4) * 512, 6 + hash(i + 5) * 18, 6 + hash(i + 6) * 18);
  }
  g.strokeStyle = "rgba(20,14,10,0.8)";
  g.lineWidth = 2.5;
  for (let k = 0; k < 26; k++) {
    let x = hash(k * 7) * 512;
    let y = hash(k * 11) * 512;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (hash(k * 31 + s) - 0.5) * 70;
      y += (hash(k * 17 + s) - 0.5) * 70;
      g.lineTo(x, y);
    }
    g.stroke();
  }
};
// right gauntlet + Mahoraga's chest (world), for beams
const HAND: V3 = [0.21, 1.47, 1.5];
const CHEST: V3 = [0, 1.78, -1.62];
const WEAPON: Record<string, string> = { M16: "#5CFF7A", M19: "#7FE3FF", M20: "#FFD27A", M21: "#C07AFF" };
const Duel: React.FC<SetProps> = ({ shot, lf, len, f }) => {
  const cracks = useTex(512, 512, drawCracks, [8, 8]);
  const clock = useTex(512, 512, drawClock);
  const t = lf / 30;
  const hits = HITS[shot] ?? [];
  const beamOn = (k: number, w = 9) => lf >= k * len && lf < k * len + w;
  const lightning = (Math.floor(f / 37) % 5 === 0 && f % 37 < 3) || (Math.floor(f / 53) % 4 === 1 && f % 53 < 2);
  const plat = at(shot, "M30") && !at(shot, "M33") ? 1 : shot === "M40" ? 2 : 0;
  const platK = shot === "M30" ? clamp01((t - 0.3) / 0.8) : 1;
  const dropT = shot === "M32" ? t - (len / 30) * DROP_AT : -1;
  const sparks = shot === "M27" ? hits.flatMap((k, i) => (t - (k * len) / 30 > 0 ? burst(t - (k * len) / 30, { seed: 60 + i, n: 14, origin: CHEST, dir: [0, 0.4, 1], speed: 5, spread: 2.2, size: [0.02, 0.04], e: 0.35 }) : [])) : [];
  const dust = shot === "M20" || shot === "M22" ? smoke(t, { seed: 8, n: 16, origin: [0, 0.1, -1.6], spread: 1.6, r0: 0.12, rise: 0.08, life: 2.5 }) : [];
  return (
    <group>
      <color attach="background" args={[lightning ? "#5A6280" : "#2A3040"]} />
      <fog attach="fog" args={["#3A4052", 12, 46]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial map={cracks} roughness={0.95} />
      </mesh>
      {/* broken stone pillars + boulders */}
      {[[-4.5, -3, 2.2], [5, -5, 3.0], [-6, 4, 1.4], [6.5, 3, 2.6], [-3, -9, 3.4], [3.6, -11, 1.8]].map(([x, z, h], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, hash(i) * 3, (hash(i + 2) - 0.5) * 0.12]}>
          <Cy p={[0, h / 2, 0]} r={0.38} h={h} c="#7A7064" rough={0.9} seg={10} />
          <Bx p={[0.1, h + 0.08, 0]} s={[0.9, 0.18, 0.9]} c="#6A6258" rot={[0, 0, 0.25]} r={0.9} />
        </group>
      ))}
      {[[-2.6, 0.5], [2.8, -0.4], [-1.8, -4.5], [3.2, 4.8]].map(([x, z], i) => (
        <mesh key={`b${i}`} position={[x, 0.2, z]} scale={[1.3, 0.6, 1]} castShadow>
          <dodecahedronGeometry args={[0.45, 0]} />
          <meshStandardMaterial color="#5E564C" roughness={0.95} />
        </mesh>
      ))}
      {/* Doom's castle on the hill (behind Doom, +z) */}
      <group position={[0, 0, 26]}>
        <mesh position={[0, -2, 0]} scale={[18, 6, 8]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#3A3830" roughness={1} />
        </mesh>
        {[[-4, 9], [-1.5, 13], [1.5, 11], [4.2, 8]].map(([x, h], i) => (
          <group key={i} position={[x, 3.5, 0]}>
            <Bx p={[0, h / 2, 0]} s={[1.6, h, 1.6]} c="#2E3238" r={0.9} />
            <mesh position={[0, h + 1.2, 0]}>
              <coneGeometry args={[1.25, 2.6, 4]} />
              <meshStandardMaterial color="#1E3A26" roughness={0.8} />
            </mesh>
            {[0.3, 0.55, 0.8].map((k) => (
              <Glow key={k} p={[0, h * k, -0.82]} r={0.12} c="#7CFF9A" o={0.7} />
            ))}
          </group>
        ))}
      </group>
      {/* storm clouds */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-20 + ((f * 0.02 + i * 13) % 40), 14 + i * 2, -30 + i * 4]}>
          <planeGeometry args={[22, 4]} />
          <meshBasicMaterial color={lightning ? "#9AA4C8" : "#4A5068"} transparent opacity={0.55} depthWrite={false} />
        </mesh>
      ))}
      {lightning ? <directionalLight position={[-8, 20, -10]} intensity={3} color="#C8D4FF" /> : null}
      {/* the Time Platform under Mahoraga: dormant plate → waking rings → light column → closed clock plate */}
      <group position={[0, 0.012, -1.8]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.35, 48]} />
          <meshStandardMaterial color={plat ? "#2A3A4A" : "#4A4038"} roughness={0.6} metalness={0.4} emissive="#3AA8FF" emissiveIntensity={plat === 1 ? 0.6 * platK : 0} />
        </mesh>
        {plat === 1
          ? [0.5, 0.85, 1.2].map((r, i) => (
              <mesh key={r} position={[0, 0.02 + platK * 0.05 * (i + 1), 0]} rotation={[-Math.PI / 2, 0, t * (i % 2 ? -1.5 : 1.2)]}>
                <ringGeometry args={[r - 0.05, r, 48, 1, 0, Math.PI * 1.6]} />
                <meshBasicMaterial color="#7FD8FF" transparent opacity={0.9 * platK} blending={AdditiveBlending} depthWrite={false} side={2} />
              </mesh>
            ))
          : null}
        {plat === 2 ? (
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.7, 48]} />
            <meshStandardMaterial map={clock} roughness={0.4} metalness={0.2} />
          </mesh>
        ) : null}
        {dropT > -0.2 && shot === "M32" ? (
          <mesh position={[0, 4, 0]}>
            <cylinderGeometry args={[1.15, 1.25, 8, 32, 1, true]} />
            <meshBasicMaterial color="#9FE6FF" transparent opacity={clamp01(1 - Math.max(0, dropT - 0.9) / 0.6) * 0.6} blending={AdditiveBlending} depthWrite={false} side={2} />
          </mesh>
        ) : null}
        {dropT > -0.2 && shot === "M32" ? <Glow p={[0, 0.3, 0]} r={1.4} c="#BFEFFF" o={clamp01(1 - Math.max(0, dropT - 0.9) / 0.6) * 0.6} s={[1, 0.25, 1]} /> : null}
        {plat === 1 ? <pointLight position={[0, 1.2, 0]} intensity={16 * platK} distance={7} color="#7FD8FF" /> : null}
      </group>
      {/* weapons: beam from the gauntlet to its chest, one per hit, coloured per weapon */}
      {hits.map((k, i) => {
        const col = shot === "M22" || shot === "M27" ? ["#5CFF7A", "#7FE3FF", "#FFD27A", "#C07AFF", "#FF6A4A"][i % 5] : WEAPON[shot];
        if (!beamOn(k)) return null;
        const end: V3 = shot === "M27" ? [CHEST[0], CHEST[1], CHEST[2] + 0.45] : CHEST;
        return (
          <group key={i}>
            {shot === "M20" ? (
              // sonic cannon: rings travelling down the line
              [0, 1, 2, 3].map((j) => {
                const u = ((lf - k * len) / 9 + j / 4) % 1;
                const p: V3 = [HAND[0] + (end[0] - HAND[0]) * u, HAND[1] + (end[1] - HAND[1]) * u, HAND[2] + (end[2] - HAND[2]) * u];
                return (
                  <mesh key={j} position={p} rotation={[0, 0, 0]}>
                    <torusGeometry args={[0.12 + u * 0.25, 0.015, 8, 32]} />
                    <meshBasicMaterial color={col} transparent opacity={0.85 * (1 - u * 0.5)} blending={AdditiveBlending} depthWrite={false} />
                  </mesh>
                );
              })
            ) : (
              <Beam a={HAND} b={end} r={shot === "M16" ? 0.08 : 0.05} c={col} o={1 - (lf - k * len) / 12} />
            )}
            <Glow p={end} r={0.35} c={col} o={0.7} />
            <Glow p={HAND} r={0.14} c={col} o={0.9} />
            <pointLight position={end} intensity={20} distance={6} color={col} />
            {shot === "M27" ? <Beam a={end} b={[end[0] + (hash(i) - 0.5) * 6, end[1] + 2 + hash(i + 1) * 2, end[2] + 3]} r={0.025} c={col} o={0.8} /> : null}
          </group>
        );
      })}
      {/* freeze: ice crystals growing on its left side */}
      {shot === "M19" && t > 0.2
        ? Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} position={[-0.35 + hash(i) * 0.25, 1.2 + hash(i + 1) * 0.9, -1.55 + hash(i + 2) * 0.2]} rotation={[hash(i) * 3, hash(i + 3) * 3, 0]} scale={clamp01((t - 0.2 - i * 0.03) / 0.3)}>
              <octahedronGeometry args={[0.07 + hash(i + 4) * 0.06, 0]} />
              <meshStandardMaterial color="#DDF6FF" emissive="#7FE3FF" emissiveIntensity={0.6} transparent opacity={0.85} />
            </mesh>
          ))
        : null}
      {/* scrambler: purple particles swarming its chest */}
      {shot === "M21" && t > 0.15
        ? Array.from({ length: 40 }).map((_, i) => {
            const a = hash(i) * Math.PI * 2 + t * (3 + hash(i + 1) * 4);
            const r = 0.25 + hash(i + 2) * 0.35;
            return <Glow key={i} p={[Math.cos(a) * r, 1.4 + hash(i + 3) * 0.8, -1.65 + Math.sin(a) * r * 0.6]} r={0.025} c="#D09AFF" o={0.9} />;
          })
        : null}
      {/* regeneration flash on the chest (death → regen) */}
      {(shot === "M22" || shot === "M25") && hits.length + 1 ? <Glow p={CHEST} r={0.4 + 0.1 * Math.sin(lf * 0.8)} c="#FFFFFF" o={0.25 + 0.2 * Math.abs(kick(lf % 10, 0, 3, 0.5))} /> : null}
      {sparks.map((d, i) => (
        <mesh key={`s${i}`} position={d.p}>
          <sphereGeometry args={[d.s, 6, 4]} />
          <meshBasicMaterial color="#FFE2A0" />
        </mesh>
      ))}
      <Puffs puffs={dust} c="#9A8A78" k={0.5} />
      {/* storm ash drifting on the wind across the battlefield */}
      <Drift f={f} n={70} seed={3} box={[[-8, 0.2, -8], [8, 6, 8]]} vel={[1.2, -0.25, 0.3]} r={0.018} c="#C8C0B0" o={0.55} />
      {/* scorch marks build up where the weapons hit (one per hit taken so far) */}
      {at(shot, "M16") && !at(shot, "M30")
        ? Array.from({ length: at(shot, "M27") ? 7 : at(shot, "M22") ? 5 : at(shot, "M19") ? 2 : 1 }).map((_, i) => (
            <mesh key={`sc${i}`} position={[(hash(i + 40) - 0.5) * 1.6, 0.006 + i * 0.0005, -1.2 + (hash(i + 41) - 0.5) * 0.9]} rotation={[-Math.PI / 2, 0, hash(i) * 3]}>
              <circleGeometry args={[0.25 + hash(i + 42) * 0.25, 20]} />
              <meshBasicMaterial color="#141210" transparent opacity={0.55} depthWrite={false} />
            </mesh>
          ))
        : null}
      {/* dust kicked up by its feet sliding back on each hit */}
      <Puffs puffs={hits.flatMap((k, i) => { const tt = t - (k * len) / 30; return tt > 0 ? smoke(tt, { seed: 90 + i, n: 6, origin: [0, 0.08, -1.6], spread: 0.7, r0: 0.1, rise: 0.15, life: 1.2 }) : []; })} c="#A89878" k={0.6} />
      <directionalLight position={[6, 14, 10]} intensity={1.0} color="#D8DCEA" castShadow />
      <hemisphereLight args={["#8A94B0", "#3A3028", 0.9]} />
    </group>
  );
};

// ---------------------------------------------------------------- EDO courtyard
const drawGravel = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#8A8478";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "rgba(60,56,50,0.5)";
  g.lineWidth = 3;
  for (let y = 8; y < 256; y += 16) {
    g.beginPath();
    for (let x = 0; x <= 256; x += 8) g.lineTo(x, y + Math.sin(x / 20) * 3);
    g.stroke();
  }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(255,255,255,${hash(i) * 0.12})`;
    g.fillRect(hash(i + 1) * 256, hash(i + 2) * 256, 2, 2);
  }
};
const Edo: React.FC<SetProps> = ({ shot, lf, f }) => {
  const gravel = useTex(256, 256, drawGravel, [6, 6]);
  const flick = (i: number) => 0.85 + 0.15 * Math.sin(f * 0.37 + i * 2.1) * Math.sin(f * 0.13 + i);
  const t = lf / 30;
  return (
    <group>
      <color attach="background" args={["#1A1E30"]} />
      <fog attach="fog" args={["#2A3048", 8, 30]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[40, 40]} />
        <meshStandardMaterial map={gravel} roughness={0.95} />
      </mesh>
      {/* stone path */}
      {Array.from({ length: 8 }).map((_, i) => (
        <Bx key={i} p={[0, 0.02, 3 - i * 1.1]} s={[1.1, 0.05, 0.9]} c="#6A665E" r={0.9} />
      ))}
      {/* temple front: raised wooden floor, pillars, sliding doors, curved roof */}
      <group position={[0, 0, -6]}>
        <Bx p={[0, 0.4, 0]} s={[10, 0.8, 3]} c="#4A3020" r={0.8} />
        {[-4.5, -2.25, 0, 2.25, 4.5].map((x) => (
          <Cy key={x} p={[x, 2.4, 1.3]} r={0.16} h={3.2} c="#6A2A1E" rough={0.7} />
        ))}
        {[-3.4, -1.1, 1.1, 3.4].map((x, i) => (
          <Bx key={i} p={[x, 2.2, 1.0]} s={[2.1, 2.6, 0.08]} c="#E8DCC0" e="#FFC880" ei={0.35 * flick(i)} r={0.9} />
        ))}
        <Bx p={[0, 4.15, 0.8]} s={[11.5, 0.3, 4]} c="#2A1E18" />
        <mesh position={[0, 5.0, 0.6]} rotation={[0, Math.PI / 4, 0]} scale={[8.5, 1.4, 3]}>
          <coneGeometry args={[1, 1, 4]} />
          <meshStandardMaterial color="#20262E" roughness={0.8} />
        </mesh>
      </group>
      {/* torii gate behind Mahoraga */}
      <group position={[0, 0, -3.6]}>
        {[-1.6, 1.6].map((x) => (
          <Cy key={x} p={[x, 2.2, 0]} r={0.14} r2={0.17} h={4.4} c="#B8301E" rough={0.6} />
        ))}
        <Bx p={[0, 4.45, 0]} s={[4.6, 0.25, 0.35]} c="#1A1414" rot={[0, 0, 0]} />
        <Bx p={[0, 4.2, 0]} s={[4.2, 0.22, 0.3]} c="#B8301E" />
        <Bx p={[0, 3.6, 0]} s={[3.6, 0.16, 0.22]} c="#B8301E" />
      </group>
      {/* stone lanterns (toro) with flickering fire */}
      {[[-2.6, 1.5], [2.6, 1.5], [-2.8, -2.2], [2.8, -2.2]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Bx p={[0, 0.15, 0]} s={[0.6, 0.3, 0.6]} c="#7A766C" r={0.9} />
          <Cy p={[0, 0.65, 0]} r={0.1} h={0.7} c="#7A766C" rough={0.9} />
          <Bx p={[0, 1.15, 0]} s={[0.55, 0.38, 0.55]} c="#8A867C" e="#FFB060" ei={0.6 * flick(i)} r={0.9} />
          <mesh position={[0, 1.5, 0]} rotation={[0, Math.PI / 4, 0]}>
            <coneGeometry args={[0.55, 0.3, 4]} />
            <meshStandardMaterial color="#6A665E" roughness={0.9} />
          </mesh>
          <pointLight position={[0, 1.15, 0]} intensity={5 * flick(i)} distance={5} color="#FFB060" />
        </group>
      ))}
      {/* moon + mist layers */}
      <Glow p={[6, 12, -30]} r={1.8} c="#F4EEDC" o={0.95} />
      {[0.4, 1.2].map((y, i) => (
        <mesh key={y} position={[0, y, -2 - i * 3]}>
          <planeGeometry args={[30, 1.2]} />
          <meshBasicMaterial color="#9AA4C8" transparent opacity={0.08} depthWrite={false} />
        </mesh>
      ))}
      {/* regeneration glow (M07) */}
      {shot === "M07" ? <Glow p={[0, 1.78, -0.42]} r={0.35} c="#FFFFFF" o={0.6 * clamp01((t - 0.35) / 0.3) * (1 - clamp01((t - 1.0) / 0.4))} /> : null}
      {shot === "M07" ? <pointLight position={[0, 1.8, 0]} intensity={8 * clamp01((t - 0.35) / 0.3)} distance={4} color="#FFFFFF" /> : null}
      {/* embers rising from the lanterns, drifting in the night air */}
      {[[-2.6, 1.5], [2.6, 1.5], [-2.8, -2.2], [2.8, -2.2]].map(([x, z], i) => (
        <Drift key={i} f={f} n={8} seed={10 + i} box={[[x - 0.3, 1.2, z - 0.3], [x + 0.3, 3.2, z + 0.3]]} vel={[0.05, 0.35, 0]} r={0.012} c="#FFB060" o={0.9} wob={0.15} />
      ))}
      <directionalLight position={[6, 12, -20]} intensity={0.7} color="#B8C4F0" castShadow />
      <hemisphereLight args={["#6A74A0", "#2A2420", 0.75]} />
    </group>
  );
};

// ---------------------------------------------------------------- THRONE hall
const drawFlag = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#1E5A2C";
  g.fillRect(0, 0, 128, 384);
  g.fillStyle = "#C9A43A";
  g.fillRect(8, 8, 112, 6);
  g.beginPath();
  g.arc(64, 120, 34, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1E5A2C";
  g.beginPath();
  g.arc(64, 120, 24, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#C9A43A";
  g.font = "bold 40px serif";
  g.textAlign = "center";
  g.fillText("D", 64, 134);
  g.beginPath();
  g.moveTo(0, 384);
  g.lineTo(64, 330);
  g.lineTo(128, 384);
  g.fillStyle = "#0E0E10";
  g.fill();
};
const drawTiles = (g: CanvasRenderingContext2D) => {
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      g.fillStyle = (i + j) % 2 ? "#5A5A60" : "#4A4A50";
      g.fillRect(i * 64, j * 64, 64, 64);
      g.strokeStyle = "#2A2A30";
      g.strokeRect(i * 64, j * 64, 64, 64);
    }
};
const WEAPON_COLS = ["#5CFF7A", "#7FE3FF", "#FFD27A", "#C07AFF", "#FF6A4A", "#7AA8FF"];
const Throne: React.FC<SetProps> = ({ f }) => {
  const flag = useTex(128, 384, drawFlag);
  const tiles = useTex(256, 256, drawTiles, [8, 8]);
  const fire = (i: number) => 0.8 + 0.2 * Math.sin(f * 0.41 + i * 1.7) * Math.sin(f * 0.17 + i);
  return (
    <group>
      <color attach="background" args={["#141618"]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} />
        <meshStandardMaterial map={tiles} roughness={0.35} metalness={0.2} />
      </mesh>
      {/* green carpet up to the dais */}
      <Bx p={[0, 0.01, 0.6]} s={[1.4, 0.02, 5.6]} c="#1E4A28" r={0.95} />
      {/* dais steps + throne */}
      {[0, 1, 2].map((i) => (
        <Bx key={i} p={[0, 0.09 + i * 0.18, -2.1 + 0.2 - i * 0.25]} s={[3.2 - i * 0.4, 0.18, 1.6 - i * 0.3]} c="#3E3E44" r={0.6} />
      ))}
      <group position={[0, 0.55, -2.35]}>
        <Bx p={[0, 0.25, 0.1]} s={[1.1, 0.5, 0.8]} c="#2A2C30" m={0.4} r={0.4} />
        <Bx p={[0, 1.4, -0.28]} s={[1.2, 2.4, 0.2]} c="#2A2C30" m={0.4} r={0.4} />
        <mesh position={[0, 2.75, -0.28]}>
          <coneGeometry args={[0.6, 0.7, 4]} />
          <meshStandardMaterial color="#2A2C30" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.9, -0.17]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.28, 0.28, 0.04, 32]} />
          <meshStandardMaterial color="#C9A43A" metalness={0.9} roughness={0.25} />
        </mesh>
        {[-1, 1].map((s) => (
          <Bx key={s} p={[s * 0.6, 0.65, 0.1]} s={[0.12, 0.3, 0.8]} c="#2A2C30" m={0.4} r={0.4} />
        ))}
      </group>
      {/* columns + banners */}
      {[-1, 1].flatMap((s) =>
        [-3.5, -1.2, 1.1, 3.4].map((z, i) => (
          <group key={`${s}${z}`} position={[s * 2.6, 0, z]}>
            <Cy p={[0, 3, 0]} r={0.32} h={6} c="#5A5A62" rough={0.6} seg={16} />
            <Bx p={[0, 0.15, 0]} s={[0.85, 0.3, 0.85]} c="#4A4A52" />
            {i % 2 ? (
              <mesh position={[-s * 0.34, 3.6, 0]} rotation={[0, (s * Math.PI) / 2, Math.sin(f * 0.05 + i) * 0.02]}>
                <planeGeometry args={[0.9, 2.7]} />
                <meshStandardMaterial map={flag} side={2} roughness={0.9} />
              </mesh>
            ) : null}
          </group>
        )),
      )}
      {/* braziers */}
      {[-1.6, 1.6].map((x, i) => (
        <group key={x} position={[x, 0, -1.0]}>
          <Cy p={[0, 0.5, 0]} r={0.06} h={1} c="#2A2A2E" m={0.6} />
          <Cy p={[0, 1.05, 0]} r={0.32} r2={0.18} h={0.2} c="#3A3A3E" m={0.6} />
          <Glow p={[0, 1.3, 0]} r={0.22 * fire(i)} c="#FF8A30" o={0.85} s={[1, 1.5, 1]} />
          <Glow p={[0, 1.45, 0]} r={0.12 * fire(i + 3)} c="#FFD070" o={0.9} s={[1, 1.6, 1]} />
          <pointLight position={[0, 1.4, 0]} intensity={10 * fire(i)} distance={7} color="#FF9A40" />
        </group>
      ))}
      {/* weapon racks along the left wall: every one different */}
      <group position={[-2.1, 0, 0.0]}>
        <Bx p={[-0.1, 1.5, 0]} s={[0.2, 3, 2.2]} c="#2A2420" />
        {[0.8, 1.5, 2.2].flatMap((y, r) =>
          Array.from({ length: 5 }).map((_, i) => {
            const z = -0.9 + i * 0.45;
            const kind = (i + r * 2) % 4;
            const col = WEAPON_COLS[(i + r) % WEAPON_COLS.length];
            return (
              <group key={`${y}${i}`} position={[0.15, y, z]} rotation={[0, 0, Math.PI / 2]}>
                {kind === 0 ? <Cy p={[0, 0, 0]} r={0.06} r2={0.09} h={0.45} c="#7A828E" m={0.8} rough={0.3} /> : null}
                {kind === 1 ? <Bx p={[0, 0, 0]} s={[0.14, 0.5, 0.14]} c="#5A626E" m={0.8} r={0.3} /> : null}
                {kind === 2 ? <Cy p={[0, 0, 0]} r={0.09} h={0.3} c="#8A929E" m={0.8} rough={0.3} seg={6} /> : null}
                {kind === 3 ? <Cy p={[0, 0, 0]} r={0.04} r2={0.12} h={0.5} c="#6A727E" m={0.8} rough={0.3} /> : null}
                <Glow p={[0, 0.27, 0]} r={0.05} c={col} o={0.9} />
              </group>
            );
          }),
        )}
        {[0.55, 1.25, 1.95].map((y) => <Bx key={y} p={[0.12, y, 0]} s={[0.25, 0.04, 2.2]} c="#3A2E24" />)}
      </group>
      <spotLight position={[0, 6, 1]} angle={0.5} penumbra={0.6} intensity={20} distance={12} color="#E8F0FF" castShadow />
      {/* dust motes hanging in the light over the carpet */}
      <Drift f={f} n={45} seed={21} box={[[-1.5, 0.4, -2.5], [1.5, 4.5, 2.5]]} vel={[0.04, -0.03, 0.02]} r={0.008} c="#FFF2D8" o={0.7} wob={0.08} />
      <hemisphereLight args={["#7A8090", "#201C18", 0.7]} />
    </group>
  );
};

// ---------------------------------------------------------------- RULE stage
const Rule: React.FC<SetProps> = ({ shot, lf, len }) => {
  const clock = useTex(512, 512, drawClock);
  const t = lf / 30;
  // wheel clicks once in M13 after the "attack" arrives; the clock hand runs, and snaps back to 0 in M14
  const click = shot === "M13" ? clamp01(kick(lf, Math.round(len * 0.55), 2.2, 0.45) * 0.15 + (lf > len * 0.55 ? 1 : 0)) : shot === "M14" ? 1 : 0;
  const run = shot === "M12" ? t * 0.9 : shot === "M13" ? 1.4 + t * 0.9 : 3.4;
  const reset = shot === "M14" ? clamp01((t - 0.35) / 0.25) : 0;
  const hand = run * (1 - reset) * 1.0 + (shot === "M14" && reset >= 1 ? Math.sin((t - 0.6) * 18) * 0.05 * Math.exp(-(t - 0.6) * 5) : 0);
  const shotT = shot === "M13" ? clamp01((lf - len * 0.25) / (len * 0.3)) : 0;
  return (
    <group>
      <color attach="background" args={["#14161C"]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#20222A" roughness={0.3} metalness={0.4} />
      </mesh>
      <BigWheel p={[-1.1, 1.7, 0]} s={3.2} angle={(click * Math.PI) / 4} />
      <group position={[1.1, 1.7, 0]}>
        <mesh>
          <circleGeometry args={[0.85, 64]} />
          <meshStandardMaterial map={clock} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.02]} rotation={[0, 0, -hand]}>
          <boxGeometry args={[0.03, 0.75, 0.02]} />
          <meshStandardMaterial color="#B3171F" />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <cylinderGeometry args={[0.04, 0.04, 0.02, 16]} />
          <meshStandardMaterial color="#2A2620" />
        </mesh>
      </group>
      {/* the "attack" hitting the wheel in M13 */}
      {shot === "M13" && shotT > 0 && shotT < 1 ? <Glow p={[-1.1 + (1 - shotT) * -2.5, 1.7, 0.3]} r={0.12} c="#FF6A4A" o={0.9} /> : null}
      {shot === "M13" && lf > len * 0.55 && lf < len * 0.55 + 8 ? <Glow p={[-1.1, 1.7, 0.2]} r={0.6} c="#FFE2A0" o={0.5} /> : null}
      <spotLight position={[0, 5, 3]} angle={0.6} penumbra={0.6} intensity={30} distance={12} color="#FFFFFF" castShadow />
      <hemisphereLight args={["#8890A8", "#1A1A20", 0.8]} />
    </group>
  );
};

// ---------------------------------------------------------------- LOOP: the single second
const Loop: React.FC<SetProps> = ({ f }) => {
  const clock = useTex(512, 512, drawClock);
  const ph = (f % 30) / 30; // the looped second
  const ring = shockwave(ph * 1.0, 9);
  return (
    <group>
      <color attach="background" args={["#C9C2D8"]} />
      <fog attach="fog" args={["#D8D0E4", 14, 60]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#D8C8A8" roughness={1} />
      </mesh>
      {Array.from({ length: 10 }).map((_, i) => (
        <mesh key={i} position={[(hash(i) - 0.5) * 60, -0.6, -8 - hash(i + 1) * 40]} scale={[6 + hash(i + 2) * 8, 1.4 + hash(i + 3), 4]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#CDBC9A" roughness={1} />
        </mesh>
      ))}
      {/* the giant frozen clock in the sky: hands stuck at one second past */}
      <group position={[0, 11, -40]}>
        <mesh>
          <circleGeometry args={[12, 64]} />
          <meshStandardMaterial map={clock} transparent opacity={0.55} roughness={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.1]} rotation={[0, 0, -(Math.PI * 2) / 60 + Math.sin(ph * Math.PI * 2) * 0.03]}>
          <boxGeometry args={[0.3, 10, 0.1]} />
          <meshStandardMaterial color="#B3171F" transparent opacity={0.7} />
        </mesh>
      </group>
      {/* loop reset ripple: a ring of light sweeps out every second */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[Math.max(0.01, ring.r - 0.25), ring.r, 64]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={ring.k * 0.7} blending={AdditiveBlending} depthWrite={false} />
      </mesh>
      {/* sand blowing across the desert... and snapping back to where it was every second (the loop) */}
      <Drift f={f} n={60} seed={33} box={[[-7, 0.05, -6], [7, 1.2, 6]]} vel={[2.4, 0.05, 0]} r={0.012} c="#B89A68" o={0.85} wob={0.05} period={30} />
      <directionalLight position={[-5, 12, 8]} intensity={1.4} color="#FFF4E0" castShadow />
      <hemisphereLight args={["#E8E0F4", "#B8A888", 0.9]} />
    </group>
  );
};

export const SET_VIEWS: Record<string, React.FC<SetProps>> = { duel: Duel, edo: Edo, throne: Throne, rule: Rule, loop: Loop };
export const SET_LIGHT: Record<string, { k: number; rim: string; bg: string; fill?: number }> = {
  duel: { k: 0.9, rim: "#C8D4FF", bg: "#2A3040", fill: 0.85 },
  edo: { k: 0.75, rim: "#FFC880", bg: "#1A1E30", fill: 0.9 },
  throne: { k: 0.8, rim: "#FFB070", bg: "#141618", fill: 0.85 },
  rule: { k: 0.9, rim: "#FFFFFF", bg: "#14161C", fill: 0.7 },
  loop: { k: 1.0, rim: "#FFFFFF", bg: "#C9C2D8", fill: 0.6 },
};
export const SET_WIND: Record<string, number> = { duel: 1.6, edo: 0.3, throne: 0, rule: 0, loop: 0 };
