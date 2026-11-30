import { useLayoutEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  Material,
  Mesh,
  Plane,
  Vector3,
} from "three";
import { DustBurst, Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "../Ep42/physics";

const ADD = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  toneMapped: false,
} as const;
const G = 9.8;

// ============================================================ SLASH (§3)
// (1) 1-frame white arc on the cut plane -> (2) 2-frame hold -> (3) the cut
// part slides along the plane, then falls with rotation, dust on landing.
export const SlashLine: React.FC<{
  f: number;
  at: number;
  len: number;
  pos: V3;
  rot: V3;
  color?: string;
  w?: number;
}> = ({ f, at, len, pos, rot, color = "#FFFFFF", w = 0.18 }) => {
  if (f < at || f > at + 3) return null;
  const o = f === at ? 1 : 0.35;
  return (
    <group position={pos} rotation={rot}>
      <mesh>
        <planeGeometry args={[len, w]} />
        <meshBasicMaterial color={color} opacity={o} {...ADD} side={2} />
      </mesh>
      <mesh>
        <planeGeometry args={[len * 1.02, w * 4]} />
        <meshBasicMaterial
          color="#FFD0D0"
          opacity={o * 0.35}
          {...ADD}
          side={2}
        />
      </mesh>
    </group>
  );
};
// trajectory of a severed top piece (y = centre of the piece)
export const severed = (
  f: number,
  at: number,
  pieceH: number,
  cutY: number,
  tilt = 0.32,
  slide = 1.0,
  dirX = 1,
) => {
  const t = (f - (at + 3)) / 30;
  if (t <= 0)
    return {
      x: 0,
      y: cutY + pieceH / 2,
      rz: 0,
      landed: false,
      landT: Infinity,
    };
  const a = G * Math.sin(tilt) * 0.85;
  const ts = Math.sqrt((2 * slide) / a);
  if (t < ts) {
    const s = 0.5 * a * t * t;
    return {
      x: dirX * s * Math.cos(tilt),
      y: cutY + pieceH / 2 - s * Math.sin(tilt),
      rz: 0,
      landed: false,
      landT: Infinity,
    };
  }
  const v = a * ts;
  const tt = t - ts;
  const x0 = dirX * slide * Math.cos(tilt);
  const y0 = cutY + pieceH / 2 - slide * Math.sin(tilt);
  const vy0 = -v * Math.sin(tilt);
  // fall time to the ground (centre at pieceH/2)
  const dy = y0 - pieceH / 2;
  const tl = (vy0 + Math.sqrt(vy0 * vy0 + 2 * G * dy)) / G;
  if (tt < tl)
    return {
      x: x0 + dirX * v * Math.cos(tilt) * tt,
      y: y0 + vy0 * tt - 0.5 * G * tt * tt,
      rz: -dirX * tt * 1.6,
      landed: false,
      landT: ts + tl,
    };
  // one heavy bounce then rest
  const tb = tt - tl;
  const bounce =
    Math.max(0, Math.sin(Math.min(Math.PI, tb * 9))) * 0.6 * Math.exp(-tb * 3);
  return {
    x: x0 + dirX * v * Math.cos(tilt) * tl * 1.05,
    y: pieceH / 2 + bounce,
    rz: -dirX * tl * 1.6,
    landed: true,
    landT: ts + tl,
  };
};
// a building cut by Dismantle: bottom stays, top third slides and falls
export const CutBuilding: React.FC<{
  pos: V3;
  size: V3;
  at: number;
  f: number;
  color?: string;
  glass?: boolean;
  cut?: number; // fraction of height where the plane cuts
  dirX?: 1 | -1;
}> = ({
  pos,
  size,
  at,
  f,
  color = "#BFD6E6",
  glass = true,
  cut = 0.66,
  dirX = 1,
}) => {
  const [w, h, d] = size;
  const cutY = h * cut;
  const topH = h - cutY;
  const s = severed(f, at, topH, cutY, 0.32, 1.0, dirX);
  const mat = glass ? (
    <meshPhysicalMaterial
      color={color}
      roughness={0.12}
      metalness={0.2}
      clearcoat={1}
      transparent
      opacity={0.92}
    />
  ) : (
    <meshStandardMaterial color={color} roughness={0.7} />
  );
  const landF = at + 3 + s.landT * 30;
  return (
    <group position={pos}>
      <mesh position={[0, cutY / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, cutY, d]} />
        {mat}
      </mesh>
      {/* window bands */}
      {Array.from({ length: Math.floor(h / 3.5) }, (_, i) =>
        i * 3.5 + 2 < cutY ? (
          <mesh key={i} position={[0, i * 3.5 + 2, d / 2 + 0.03]}>
            <planeGeometry args={[w * 0.92, 0.25]} />
            <meshStandardMaterial color="#7A93A8" />
          </mesh>
        ) : null,
      )}
      <group position={[s.x, s.y, 0]} rotation={[0, 0, s.rz]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[w, topH, d]} />
          {mat}
        </mesh>
      </group>
      <SlashLine
        f={f}
        at={at}
        len={w * 2.4}
        pos={[0, cutY, d / 2 + 0.2]}
        rot={[0, 0, 0.32 * dirX]}
      />
      {/* glass shards from the cut */}
      {f > at + 3
        ? Array.from({ length: 14 }, (_, i) => {
            const tt = (f - at - 3) / 30;
            if (tt > 2.2) return null;
            const x = (rand(i) - 0.5) * w;
            const y = Math.max(
              0.2,
              cutY + (rand(i + 3) - 0.3) * 4 * tt - 0.5 * G * tt * tt,
            );
            return (
              <mesh
                key={i}
                position={[
                  x + dirX * tt * (1 + rand(i + 5) * 3),
                  y,
                  d / 2 + rand(i + 7) * 2,
                ]}
                rotation={[tt * 7 + i, tt * 5, i]}
              >
                <planeGeometry args={[0.6, 0.4]} />
                <meshPhysicalMaterial
                  color="#DDF2FF"
                  roughness={0.05}
                  transparent
                  opacity={0.7}
                  side={2}
                />
              </mesh>
            );
          })
        : null}
      {Number.isFinite(landF) ? (
        <DustBurst
          position={[s.x, 0, 0]}
          f={f - landF}
          fps={30}
          size={Math.max(4, w * 0.5)}
          n={30}
        />
      ) : null}
    </group>
  );
};

// ============================================================ SHOCKWAVE
// ring front at constant speed, dust lifting as it passes
export const ShockRing: React.FC<{
  r: number;
  color?: string;
  h?: number;
  opacity?: number;
  dust?: boolean;
}> = ({ r, color = "#FF3A3A", h = 6, opacity = 1, dust = true }) => {
  if (r <= 0) return null;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}>
        <ringGeometry
          args={[Math.max(0, r - Math.max(1.2, r * 0.02)), r, 128]}
        />
        <meshBasicMaterial
          color={color}
          opacity={0.95 * opacity}
          {...ADD}
          side={2}
        />
      </mesh>
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[r, r, h, 128, 1, true]} />
        <meshBasicMaterial
          color={color}
          opacity={0.22 * opacity}
          {...ADD}
          side={2}
        />
      </mesh>
      {/* glyph marks inside the ring (the domain's red circle) */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * r * 0.93, 0.3, Math.sin(a) * r * 0.93]}
            rotation={[-Math.PI / 2, 0, -a]}
          >
            <ringGeometry args={[r * 0.015, r * 0.022, 6]} />
            <meshBasicMaterial
              color={color}
              opacity={0.8 * opacity}
              {...ADD}
              side={2}
            />
          </mesh>
        );
      })}
      {dust
        ? Array.from({ length: 64 }, (_, i) => {
            const a = (i / 64) * Math.PI * 2 + rand(i) * 0.1;
            return (
              <Glow
                key={i}
                position={[
                  Math.cos(a) * r,
                  1.5 + rand(i + 1) * 4,
                  Math.sin(a) * r,
                ]}
                size={4 + rand(i + 2) * 6}
                color="#E8C8B0"
                opacity={0.35 * opacity}
              />
            );
          })
        : null}
    </group>
  );
};

// ============================================================ BARRIER DOME
// Hex-like geodesic shell. Cracks propagate 1 cell per frame from the impact;
// broken cells fall with gravity + rotation; intact cells keep glowing.
type Cell = { tri: V3[]; c: V3; ang: number };
const domeCells = (R: number, impact: V3) => {
  const g = new IcosahedronGeometry(R, 2).toNonIndexed();
  const p = g.attributes.position.array as ArrayLike<number>;
  const imp = new Vector3(...impact).normalize();
  const cells: Cell[] = [];
  for (let i = 0; i < p.length; i += 9) {
    const tri: V3[] = [
      [p[i], p[i + 1], p[i + 2]],
      [p[i + 3], p[i + 4], p[i + 5]],
      [p[i + 6], p[i + 7], p[i + 8]],
    ];
    const c: V3 = [
      (tri[0][0] + tri[1][0] + tri[2][0]) / 3,
      (tri[0][1] + tri[1][1] + tri[2][1]) / 3,
      (tri[0][2] + tri[1][2] + tri[2][2]) / 3,
    ];
    if (c[1] < -R * 0.02) continue;
    cells.push({ tri, c, ang: new Vector3(...c).normalize().angleTo(imp) });
  }
  return cells;
};
export const BarrierDome: React.FC<{
  R: number;
  f: number;
  impact?: V3;
  hitF?: number; // crack starts
  maxBreak?: number; // stop after this many hops (Scene 7: one hex)
  dieF?: number; // glow dies cell by cell from here
  color?: string;
}> = ({
  R,
  f,
  impact = [0.3, 0.6, 1],
  hitF = Infinity,
  maxBreak = 99,
  dieF = Infinity,
  color = "#6AD8FF",
}) => {
  const cells = useMemo(() => domeCells(R, impact), [R, impact]);
  const cellAng = 0.32;
  return (
    <group>
      {cells.map((cell, i) => {
        const hops = Math.round(cell.ang / cellAng);
        const breaks = hops <= maxBreak && f >= hitF + hops;
        const flash =
          f >= hitF + hops && f < hitF + hops + 3 && hops <= maxBreak + 1;
        const dieK =
          f >= dieF + i * 0.25 ? Math.max(0, 1 - (f - dieF - i * 0.25) / 6) : 1;
        let off: V3 = [0, 0, 0];
        let rot: V3 = [0, 0, 0];
        if (breaks) {
          const tt = (f - hitF - hops) / 30;
          const n = new Vector3(...cell.c).normalize();
          off = [n.x * 2 * tt, n.y * 2 * tt - 0.5 * G * tt * tt, n.z * 2 * tt];
          rot = [tt * (3 + rand(i) * 4), tt * (2 + rand(i + 1) * 3), 0];
          if (cell.c[1] + off[1] < 0.2) return null;
        }
        const geo = triGeo(cell.tri);
        const glow = (breaks ? 0.4 : 1) * dieK;
        if (glow <= 0.01) return null;
        return (
          <group
            key={i}
            position={[
              cell.c[0] + off[0],
              cell.c[1] + off[1],
              cell.c[2] + off[2],
            ]}
            rotation={rot}
          >
            <group position={[-cell.c[0], -cell.c[1], -cell.c[2]]}>
              <mesh geometry={geo.face}>
                <meshBasicMaterial
                  color={flash ? "#FFFFFF" : color}
                  opacity={(flash ? 0.9 : 0.22) * glow}
                  {...ADD}
                  side={2}
                />
              </mesh>
              <lineSegments geometry={geo.edges}>
                <lineBasicMaterial
                  color={flash ? "#FFFFFF" : color}
                  transparent
                  opacity={0.9 * glow}
                  toneMapped={false}
                />
              </lineSegments>
            </group>
          </group>
        );
      })}
    </group>
  );
};
const triCache = new Map<
  string,
  { face: BufferGeometry; edges: BufferGeometry }
>();
const triGeo = (tri: V3[]) => {
  const k = tri
    .flat()
    .map((v) => v.toFixed(3))
    .join(",");
  let g = triCache.get(k);
  if (!g) {
    // shrink slightly toward the centroid so the seams read as a grid
    const c = [0, 1, 2].map((a) => (tri[0][a] + tri[1][a] + tri[2][a]) / 3);
    const s = tri.map((p) => p.map((v, a) => c[a] + (v - c[a]) * 0.94));
    const face = new BufferGeometry();
    face.setAttribute("position", new Float32BufferAttribute(s.flat(), 3));
    const edges = new BufferGeometry();
    edges.setAttribute(
      "position",
      new Float32BufferAttribute(
        [...s[0], ...s[1], ...s[1], ...s[2], ...s[2], ...s[0]],
        3,
      ),
    );
    g = { face, edges };
    triCache.set(k, g);
  }
  return g;
};

// ============================================================ DOMAINS
export const VoidSphere: React.FC<{
  r: number;
  t: number;
  opacity?: number;
}> = ({ r, t, opacity = 1 }) => {
  if (r <= 0.01) return null;
  return (
    <group>
      <mesh>
        <sphereGeometry args={[r, 48, 32]} />
        <meshPhysicalMaterial
          color="#1A1060"
          emissive="#2A3AB0"
          emissiveIntensity={0.6}
          roughness={0.1}
          clearcoat={1}
          transparent
          opacity={0.82 * opacity}
        />
      </mesh>
      {/* starfield at three parallax depths, rotating slowly */}
      {[0.85, 0.6, 0.35].map((d, li) => (
        <group key={li} rotation={[0.3, t * (0.15 + li * 0.1), 0]}>
          {Array.from({ length: 40 }, (_, i) => {
            const a = rand(i + li * 50) * Math.PI * 2;
            const b = Math.acos(2 * rand(i + li * 50 + 7) - 1);
            return (
              <Glow
                key={i}
                position={[
                  Math.sin(b) * Math.cos(a) * r * d,
                  Math.cos(b) * r * d,
                  Math.sin(b) * Math.sin(a) * r * d,
                ]}
                size={r * (0.04 + rand(i) * 0.05)}
                color={i % 4 ? "#FFFFFF" : "#9AB8FF"}
                opacity={opacity}
              />
            );
          })}
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} rotation={[0.4 + i, t * (0.5 + i * 0.2), 0.2 * i]}>
          <torusGeometry args={[r * (0.55 + i * 0.12), r * 0.025, 6, 48]} />
          <meshBasicMaterial
            color={i % 2 ? "#B07CFF" : "#4AA8FF"}
            opacity={0.5 * opacity}
            {...ADD}
          />
        </mesh>
      ))}
      <Glow
        position={[0, 0, 0]}
        size={r * 3.2}
        color="#5A8CFF"
        opacity={0.5 * opacity}
      />
    </group>
  );
};
export const RedField: React.FC<{ r: number; t: number }> = ({ r, t }) => (
  <group>
    <mesh>
      <sphereGeometry args={[r, 48, 32]} />
      <meshPhysicalMaterial
        color="#B0141E"
        emissive="#FF2A2A"
        emissiveIntensity={0.5}
        roughness={0.3}
        transparent
        opacity={0.55}
      />
    </mesh>
    {[0, 1, 2, 3].map((i) => (
      <mesh
        key={i}
        rotation={[Math.PI / 2 + Math.sin(i) * 0.3, 0, t * (0.3 + i * 0.1) + i]}
      >
        <torusGeometry args={[r * (0.98 - i * 0.04), r * 0.012, 6, 64]} />
        <meshBasicMaterial color="#FF6A5A" opacity={0.7} {...ADD} />
      </mesh>
    ))}
    <Glow position={[0, 0, 0]} size={r * 3} color="#FF3A3A" opacity={0.45} />
  </group>
);
// white seam of light between the two domains + debris orbiting it for 3
// frames, then blasting outward
export const Seam: React.FC<{
  h: number;
  f: number;
  at: number;
  t: number;
}> = ({ h, f, at, t }) => {
  if (f < at) return null;
  const k = Math.min(1, (f - at) / 4);
  return (
    <group>
      <mesh>
        <planeGeometry args={[0.35 + Math.sin(t * 40) * 0.08, h * k]} />
        <meshBasicMaterial color="#FFFFFF" {...ADD} side={2} />
      </mesh>
      <Glow
        position={[0, 0, 0]}
        size={h * 0.9 * k}
        color="#FFFFFF"
        opacity={0.8}
      />
      {Array.from({ length: 26 }, (_, i) => {
        const tt = (f - at) / 30;
        const a0 = (i / 26) * Math.PI * 2;
        const rr = 1.5 + rand(i) * 3;
        const y = (rand(i + 1) - 0.5) * h * 0.8;
        let p: V3;
        if (f - at < 3) {
          const a = a0 + tt * 12;
          p = [Math.cos(a) * rr, y, Math.sin(a) * rr];
        } else {
          const tb = tt - 0.1;
          const a = a0 + 0.1 * 12;
          const v = 18 + rand(i + 2) * 14;
          p = [
            Math.cos(a) * (rr + v * tb),
            y + 4 * tb - 0.5 * G * tb * tb,
            Math.sin(a) * (rr + v * tb),
          ];
        }
        return (
          <mesh
            key={i}
            position={p}
            rotation={[tt * 6 + i, tt * 4, 0]}
            castShadow
          >
            <dodecahedronGeometry args={[0.3 + rand(i + 3) * 0.5, 0]} />
            <meshStandardMaterial color="#8A8070" roughness={0.9} flatShading />
          </mesh>
        );
      })}
    </group>
  );
};

// ============================================================ TELEPORT WARP
// 6-frame implosion (body stretches 8% toward the ring axis, ring collapses
// to a point) -> reappear with a 2-frame overshoot (4% over-scale) -> settle.
export const warpOut = (
  f: number,
  at: number,
): { s: V3; ring: number; gone: boolean } => {
  if (f < at) return { s: [1, 1, 1], ring: 0, gone: false };
  const k = (f - at) / 6;
  if (k >= 1) return { s: [1, 1, 1], ring: 0, gone: true };
  return {
    s: [1 - 0.5 * k * k, 1 + 0.08 * Math.sin(k * Math.PI), 1 - 0.5 * k * k],
    ring: 1 - k,
    gone: false,
  };
};
export const warpIn = (f: number, at: number): number => {
  if (f < at) return 0;
  const d = f - at;
  if (d < 2) return 1.04 * (0.6 + 0.4 * (d / 2));
  return 1 + 0.04 * Math.exp(-(d - 2) * 0.45) * Math.cos((d - 2) * 0.9);
};
export const WarpRing: React.FC<{ k: number; r?: number }> = ({
  k,
  r = 0.75,
}) =>
  k > 0 ? (
    <group position={[0, 1.0, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={[k, k, k]}>
        <torusGeometry args={[r, 0.05, 8, 40]} />
        <meshBasicMaterial color="#7FE8FF" {...ADD} />
      </mesh>
      <Glow
        position={[0, 0, 0]}
        size={2.2 * k + 0.3}
        color="#7FE8FF"
        opacity={0.8}
      />
    </group>
  ) : null;

// ============================================================ MATERIALISE
// ground-up build: clip everything above `level` (world y)
export const ClipBelow: React.FC<{
  level: number;
  children: React.ReactNode;
}> = ({ level, children }) => {
  const ref = useRef<Group>(null);
  const plane = useMemo(() => new Plane(new Vector3(0, -1, 0), 0), []);
  plane.constant = level;
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      const m = o as Mesh;
      if (m.isMesh) {
        const mats = (
          Array.isArray(m.material) ? m.material : [m.material]
        ) as Material[];
        mats.forEach((mm) => {
          mm.clippingPlanes = [plane];
        });
      }
    });
  });
  return <group ref={ref}>{children}</group>;
};
