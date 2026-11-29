import { useMemo } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  SRGBColorSpace,
  Shape,
  SphereGeometry,
  Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Glow } from "../WheelBattle2/fx";
import { rand, V3 } from "./physics";

const ADD = {
  transparent: true,
  depthWrite: false,
  blending: AdditiveBlending,
  toneMapped: false,
} as const;
const tex = (
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D) => void,
) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

// ============================================================ PRISON REALM
// Fleshy stitched cube with blinking eyes on every face. Faces hinge: top on
// its back edge, sides and front on their bottom edges. `open` per face in
// radians (0 = shut). Cube sits on the floor, centred at the origin.
export const CUBE = 2.2;
const T = 0.2;
type EyeSpec = { u: number; v: number; r: number };
const FACE_EYES: EyeSpec[][] = Array.from({ length: 6 }, (_, fi) =>
  Array.from({ length: 4 + (fi % 2) }, (_, i) => ({
    u: (rand(fi * 13 + i) - 0.5) * 1.5,
    v: (rand(fi * 17 + i + 3) - 0.5) * 1.5,
    r: 0.13 + rand(fi * 7 + i) * 0.07,
  })).filter((e, i, a) =>
    a.every((o, j) => j >= i || Math.hypot(o.u - e.u, o.v - e.v) > 0.48),
  ),
);
const fleshTex = () =>
  tex(512, 512, (g) => {
    const gr = g.createRadialGradient(256, 256, 40, 256, 256, 360);
    gr.addColorStop(0, "#F6C4BA");
    gr.addColorStop(1, "#D9958A");
    g.fillStyle = gr;
    g.fillRect(0, 0, 512, 512);
    // veins + mottling
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${150 + rand(i) * 60},${60 + rand(i + 1) * 30},${60 + rand(i + 2) * 30},0.18)`;
      g.beginPath();
      g.ellipse(
        rand(i + 3) * 512,
        rand(i + 4) * 512,
        10 + rand(i + 5) * 40,
        6 + rand(i + 6) * 20,
        rand(i + 7) * 3,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
    g.strokeStyle = "rgba(140,40,50,0.35)";
    g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      let x = rand(i + 50) * 512;
      let y = rand(i + 60) * 512;
      g.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (rand(i * 9 + k) - 0.5) * 120;
        y += (rand(i * 7 + k + 2) - 0.5) * 120;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    // stitches
    g.strokeStyle = "#4A1E22";
    g.lineWidth = 6;
    for (let s = 0; s < 3; s++) {
      const y0 = 90 + s * 160 + rand(s) * 40;
      g.beginPath();
      g.moveTo(40, y0);
      g.bezierCurveTo(180, y0 + 40, 330, y0 - 40, 470, y0 + 10);
      g.stroke();
      g.lineWidth = 4;
      for (let k = 0; k < 9; k++) {
        const x = 60 + k * 48;
        const y = y0 + Math.sin(k * 0.8 + s) * 14;
        g.beginPath();
        g.moveTo(x - 8, y - 14);
        g.lineTo(x + 8, y + 14);
        g.stroke();
      }
      g.lineWidth = 6;
    }
  });

export const CubeEye: React.FC<{
  r: number;
  blink?: number;
  look?: [number, number];
  glow?: number;
}> = ({ r, blink = 0, look = [0, 0], glow = 0 }) => (
  <group>
    <mesh scale={[1, 1, 0.75]}>
      <sphereGeometry args={[r, 20, 14]} />
      <meshPhysicalMaterial color="#F6F2EC" roughness={0.15} clearcoat={1} />
    </mesh>
    <group rotation={[-look[1] * 0.5, look[0] * 0.5, 0]}>
      <mesh position={[0, 0, r * 0.7]} rotation={[0, 0, 0]}>
        <circleGeometry args={[r * 0.52, 24]} />
        <meshStandardMaterial
          color="#2BA6C8"
          emissive="#2BA6C8"
          emissiveIntensity={0.15 + glow}
        />
      </mesh>
      <mesh position={[0, 0, r * 0.71]}>
        <circleGeometry args={[r * 0.26, 18]} />
        <meshBasicMaterial color="#05080C" />
      </mesh>
      <mesh position={[-r * 0.16, r * 0.18, r * 0.72]}>
        <circleGeometry args={[r * 0.09, 10]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
    {/* lids: hemispheres whose axes swing from back (open) to front (shut) */}
    <mesh rotation={[-0.55 + blink * 1.3, 0, 0]} scale={[1.07, 1.07, 0.82]}>
      <sphereGeometry
        args={[r * 1.02, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
      />
      <meshPhysicalMaterial color="#E39A90" roughness={0.6} side={DoubleSide} />
    </mesh>
    <mesh
      rotation={[Math.PI - (-0.75 + blink * 1.5), 0, 0]}
      scale={[1.07, 1.07, 0.82]}
    >
      <sphereGeometry
        args={[r * 1.02, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]}
      />
      <meshPhysicalMaterial color="#E39A90" roughness={0.6} side={DoubleSide} />
    </mesh>
  </group>
);

const CubeFace: React.FC<{
  fi: number;
  blink: (i: number) => number;
  look?: [number, number];
  map: CanvasTexture;
  bigEye?: number;
}> = ({ fi, blink, look, map, bigEye }) => {
  const geo = useMemo(() => new RoundedBoxGeometry(CUBE, CUBE, T, 3, 0.09), []);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={map}
          roughness={0.62}
          sheen={0.6}
          sheenColor="#FFD0C8"
          clearcoat={0.35}
          clearcoatRoughness={0.4}
        />
      </mesh>
      {FACE_EYES[fi].map((e, i) => (
        <group key={i} position={[e.u, e.v, T / 2 + e.r * 0.15]}>
          <CubeEye r={e.r} blink={blink(i)} look={look} />
        </group>
      ))}
      {bigEye !== undefined ? (
        <group position={[0, 0, T / 2]}>
          <CubeEye
            r={0.34}
            blink={1 - bigEye}
            look={[0, 0]}
            glow={bigEye * 0.6}
          />
        </group>
      ) : null}
    </group>
  );
};

export type CubeOpen = {
  top: number;
  left: number;
  right: number;
  front: number;
};
export const PrisonCube: React.FC<{
  open?: CubeOpen;
  blink?: (face: number, eye: number) => number;
  look?: [number, number];
  bigEye?: number;
  children?: React.ReactNode;
}> = ({
  open = { top: 0, left: 0, right: 0, front: 0 },
  blink = () => 0,
  look,
  bigEye,
  children,
}) => {
  const map = useMemo(() => fleshTex(), []);
  const h = CUBE / 2;
  return (
    <group>
      {/* bottom + back are fixed */}
      <group position={[0, T / 2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <CubeFace fi={0} blink={(i) => blink(0, i)} look={look} map={map} />
      </group>
      <group position={[0, h, -h + T / 2]} rotation={[0, Math.PI, 0]}>
        <CubeFace fi={1} blink={(i) => blink(1, i)} look={look} map={map} />
      </group>
      {/* top hinged on the back edge */}
      <group position={[0, CUBE, -h]} rotation={[-open.top, 0, 0]}>
        <group position={[0, -T / 2, h]} rotation={[-Math.PI / 2, 0, 0]}>
          <group rotation={[Math.PI, 0, 0]}>
            <CubeFace fi={2} blink={(i) => blink(2, i)} look={look} map={map} />
          </group>
        </group>
      </group>
      {/* sides hinged on their bottom edges */}
      {([-1, 1] as const).map((s) => (
        <group
          key={s}
          position={[s * h, 0, 0]}
          rotation={[0, 0, s * (s > 0 ? open.right : open.left)]}
        >
          <group
            position={[-s * (T / 2), h, 0]}
            rotation={[0, (s * Math.PI) / 2, 0]}
          >
            <CubeFace
              fi={s > 0 ? 3 : 4}
              blink={(i) => blink(s > 0 ? 3 : 4, i)}
              look={look}
              map={map}
            />
          </group>
        </group>
      ))}
      {/* front hinged on its bottom edge */}
      <group position={[0, 0, h]} rotation={[open.front, 0, 0]}>
        <group position={[0, h, -T / 2]}>
          <CubeFace
            fi={5}
            blink={(i) => blink(5, i)}
            look={look}
            map={map}
            bigEye={bigEye}
          />
        </group>
      </group>
      {children}
    </group>
  );
};
// slam profile: accelerating close (gravity-like) then a damped rebound.
// Returns the open angle given the frame and the impact frame.
export const slamAngle = (f: number, impact: number, open: number, dur = 7) => {
  if (f < impact - dur) return open;
  if (f < impact) {
    const k = (f - (impact - dur)) / dur;
    return open * (1 - k * k);
  }
  const t = (f - impact) / 30;
  return open * 0.09 * Math.abs(Math.sin(t * 20)) * Math.exp(-t * 9);
};

// ============================================================ SOUL KATANA
const bladeShape = (() => {
  const s = new Shape();
  s.moveTo(0, -0.018);
  s.quadraticCurveTo(0.55, -0.04, 1.02, 0.03);
  s.lineTo(1.08, 0.065);
  s.quadraticCurveTo(0.55, 0.02, 0, 0.018);
  s.closePath();
  return s;
})();
export const SoulKatana: React.FC<{ t: number; flame?: number }> = ({
  t,
  flame = 1,
}) => (
  <group>
    <mesh position={[0.02, 0, -0.004]} castShadow>
      <extrudeGeometry
        args={[
          bladeShape,
          {
            depth: 0.008,
            bevelEnabled: true,
            bevelThickness: 0.002,
            bevelSize: 0.003,
            bevelSegments: 1,
          },
        ]}
      />
      <meshPhysicalMaterial
        color="#E6EEF6"
        metalness={0.85}
        roughness={0.12}
        clearcoat={1}
        emissive="#7FC8FF"
        emissiveIntensity={0.25}
      />
    </mesh>
    {/* ornate gold guard */}
    <mesh rotation={[0, Math.PI / 2, 0]}>
      <torusGeometry args={[0.055, 0.014, 8, 20]} />
      <meshPhysicalMaterial color="#E0A82A" metalness={0.9} roughness={0.25} />
    </mesh>
    {[0, 1, 2, 3].map((i) => {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      return (
        <mesh key={i} position={[0, Math.cos(a) * 0.07, Math.sin(a) * 0.07]}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshPhysicalMaterial
            color="#F2C14E"
            metalness={0.9}
            roughness={0.2}
          />
        </mesh>
      );
    })}
    {/* wrapped handle */}
    <mesh position={[-0.13, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.02, 0.022, 0.24, 10]} />
      <meshPhysicalMaterial color="#DCE6F0" roughness={0.5} />
    </mesh>
    {Array.from({ length: 6 }, (_, i) => (
      <mesh
        key={i}
        position={[-0.03 - i * 0.04, 0, 0]}
        rotation={[0.6, 0, Math.PI / 2]}
      >
        <torusGeometry args={[0.022, 0.004, 4, 10]} />
        <meshStandardMaterial color="#3A6EA8" />
      </mesh>
    ))}
    {/* pale soul-blue flame along the blade */}
    {flame > 0
      ? Array.from({ length: 22 }, (_, i) => {
          const u = i / 21;
          const fl = Math.sin(t * 17 + i * 1.7) * 0.5 + 0.5;
          return (
            <Glow
              key={i}
              position={[
                0.06 + u * 1.0,
                0.05 + u * 0.03 + fl * 0.05 * (0.5 + u),
                0,
              ]}
              size={(0.09 + fl * 0.08) * (0.6 + u * 0.6)}
              color={i % 3 ? "#8FD8FF" : "#4AA8FF"}
              opacity={0.75 * flame}
            />
          );
        })
      : null}
  </group>
);

// ============================================================ HOLLOW PURPLE
export const Orb: React.FC<{
  color: string;
  core?: string;
  r: number;
  t: number;
  power?: number;
}> = ({ color, core = "#FFFFFF", r, t, power = 1 }) => (
  <group>
    <mesh>
      <sphereGeometry args={[r * 0.55, 24, 18]} />
      <meshBasicMaterial color={core} toneMapped={false} />
    </mesh>
    <mesh>
      <sphereGeometry args={[r, 24, 18]} />
      <meshBasicMaterial color={color} opacity={0.6} {...ADD} />
    </mesh>
    <Glow
      position={[0, 0, 0]}
      size={r * 6 * power}
      color={color}
      opacity={0.85}
    />
    {[0, 1].map((i) => (
      <mesh key={i} rotation={[t * (2.4 + i) + i, t * 1.7, i * 1.2]}>
        <torusGeometry args={[r * (1.35 + i * 0.25), r * 0.04, 6, 40]} />
        <meshBasicMaterial color={color} opacity={0.7} {...ADD} />
      </mesh>
    ))}
    <pointLight color={color} intensity={8 * power} distance={6} />
  </group>
);
const swirlTex = () =>
  tex(512, 512, (g) => {
    g.fillStyle = "#3A0F6E";
    g.fillRect(0, 0, 512, 512);
    for (let arm = 0; arm < 4; arm++) {
      g.strokeStyle =
        arm % 2 ? "rgba(220,170,255,0.9)" : "rgba(150,80,255,0.9)";
      g.lineWidth = 26;
      g.beginPath();
      for (let k = 0; k < 120; k++) {
        const a = (k / 120) * Math.PI * 3 + (arm * Math.PI) / 2;
        const rr = (k / 120) * 250;
        const x = 256 + Math.cos(a) * rr;
        const y = 256 + Math.sin(a) * rr;
        if (k) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }
  });
export const PurpleSphere: React.FC<{
  r: number;
  t: number;
  grey?: number;
}> = ({ r, t, grey = 0 }) => {
  const map = useMemo(() => swirlTex(), []);
  const col =
    grey > 0
      ? `#${[0x9a, 0x6c, 0xff]
          .map((c) =>
            Math.round(c + (0x80 - c) * grey)
              .toString(16)
              .padStart(2, "0"),
          )
          .join("")}`
      : "#9A6CFF";
  return (
    <group>
      <mesh rotation={[0.3, t * 2.2, t * 0.9]}>
        <sphereGeometry args={[r, 40, 28]} />
        <meshBasicMaterial
          map={map}
          color={grey > 0 ? "#B0A8C0" : "#FFFFFF"}
          toneMapped={false}
          transparent
          opacity={0.95}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[r * 1.12, 32, 24]} />
        <meshBasicMaterial color={col} opacity={0.35} {...ADD} />
      </mesh>
      <Glow position={[0, 0, 0]} size={r * 5} color={col} opacity={0.8} />
      {Array.from({ length: 30 }, (_, i) => {
        const u = (t * 0.6 + i / 30) % 1;
        const a = i * 2.39 + t * 3;
        const rr = r * (2.4 - u * 1.3);
        return (
          <Glow
            key={i}
            position={[
              Math.cos(a) * rr,
              Math.sin(a * 0.7) * rr * 0.6,
              Math.sin(a) * rr,
            ]}
            size={r * 0.18}
            color="#E6D0FF"
            opacity={u}
          />
        );
      })}
      <pointLight color={col} intensity={14} distance={10} />
    </group>
  );
};

// ============================================================ CONTRACT
const scrollTex = () =>
  tex(1024, 640, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, "#F6E3B0");
    gr.addColorStop(1, "#E9C984");
    g.fillStyle = gr;
    g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "rgba(150,100,30,0.5)";
    g.lineWidth = 8;
    g.strokeRect(30, 30, 964, 580);
    g.fillStyle = "rgba(110,70,20,0.75)";
    for (let i = 0; i < 11; i++)
      g.fillRect(90, 90 + i * 40, 560 + rand(i) * 200, 10);
    // signature
    g.strokeStyle = "#3A1A0A";
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(120, 560);
    for (let k = 0; k < 30; k++)
      g.lineTo(120 + k * 12, 560 + Math.sin(k * 1.3) * 18 - k * 0.6);
    g.stroke();
    // seal
    g.fillStyle = "#B0202A";
    g.beginPath();
    g.arc(820, 520, 52, 0, Math.PI * 2);
    g.fill();
  });
export const ContractScroll: React.FC<{
  t: number;
  glow?: number;
  ecg?: number;
}> = ({ t, glow = 1, ecg = 0 }) => {
  const map = useMemo(() => scrollTex(), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1.6, 1.0]} />
        <meshStandardMaterial
          map={map}
          roughness={0.8}
          emissive="#FFC24A"
          emissiveIntensity={0.18 * glow}
        />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.82, 0.06, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 1.04, 18]} />
            <meshStandardMaterial color="#EAD08E" roughness={0.7} />
          </mesh>
          {[-1, 1].map((e) => (
            <mesh
              key={e}
              position={[0, 0, e * 0.55]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.085, 0.085, 0.05, 14]} />
              <meshStandardMaterial
                color="#B8862A"
                metalness={0.6}
                roughness={0.35}
              />
            </mesh>
          ))}
        </group>
      ))}
      <Glow
        position={[0, 0.12, 0]}
        size={2.6 * glow}
        color="#FFC24A"
        opacity={0.55}
      />
      {/* light rays */}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh
          key={i}
          position={[0, 0.02, 0]}
          rotation={[-Math.PI / 2, 0, (i / 12) * Math.PI * 2 + t * 0.15]}
        >
          <planeGeometry args={[0.04, 3.2 + Math.sin(t * 2 + i) * 0.4]} />
          <meshBasicMaterial
            color="#FFD27A"
            opacity={0.12 * glow}
            {...ADD}
            side={2}
          />
        </mesh>
      ))}
      {/* ECG line etched on the edge (beats steadily) */}
      {ecg > 0 ? <Ecg t={t} k={ecg} /> : null}
    </group>
  );
};
const Ecg: React.FC<{ t: number; k: number }> = ({ t, k }) => {
  const pts = Array.from({ length: 60 }, (_, i) => {
    const x = -0.7 + (i / 59) * 1.4;
    const ph = ((i / 59) * 2 - t * 0.9) % 1;
    const p = ph < 0 ? ph + 1 : ph;
    const y = p > 0.45 && p < 0.5 ? 0.09 : p > 0.5 && p < 0.53 ? -0.05 : 0;
    return [x, 0.012, 0.42 - y] as V3;
  });
  return (
    <group>
      {pts.slice(1).map((p, i) => {
        const a = pts[i];
        const mid: V3 = [(a[0] + p[0]) / 2, 0.012, (a[2] + p[2]) / 2];
        const len = Math.hypot(p[0] - a[0], p[2] - a[2]);
        const ang = Math.atan2(p[2] - a[2], p[0] - a[0]);
        return (
          <mesh key={i} position={mid} rotation={[-Math.PI / 2, 0, -ang]}>
            <planeGeometry args={[len + 0.006, 0.022]} />
            <meshBasicMaterial color="#B0141E" transparent opacity={k} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// golden threads from a source to targets; pulses travel along them
export const Threads: React.FC<{
  from: V3;
  to: V3[];
  t: number;
  k?: number;
  pulse?: number;
  spark?: { target: number; u: number } | null;
  tight?: number;
}> = ({ from, to, t, k = 1, pulse = 0, spark = null }) => {
  const curves = useMemo(
    () =>
      to.map((p, i) => {
        const a = new Vector3(...from);
        const b = new Vector3(...p);
        const m = a.clone().lerp(b, 0.5);
        m.y += 0.6 + rand(i) * 0.6;
        return new CatmullRomCurve3([a, m, b]);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(from), JSON.stringify(to)],
  );
  return (
    <group>
      {curves.map((c, i) => (
        <group key={i}>
          <mesh>
            <tubeGeometry args={[c, 40, 0.008, 5, false]} />
            <meshBasicMaterial
              color="#FFC94A"
              opacity={(0.55 + pulse * 0.45) * k}
              {...ADD}
            />
          </mesh>
          {Array.from({ length: 3 }, (_, j) => {
            const u = (t * 0.35 + j / 3 + rand(i) * 0.5) % 1;
            if (u > k) return null;
            return (
              <Glow
                key={j}
                position={c.getPointAt(u).toArray() as V3}
                size={0.12 + pulse * 0.2}
                color="#FFD27A"
                opacity={0.9}
              />
            );
          })}
          {spark && spark.target === i && spark.u >= 0 && spark.u <= 1 ? (
            <group position={c.getPointAt(spark.u).toArray() as V3}>
              <Glow
                position={[0, 0, 0]}
                size={0.6}
                color="#FF6A3A"
                opacity={1}
              />
              <Glow
                position={[0, 0, 0]}
                size={0.25}
                color="#FFFFFF"
                opacity={1}
              />
            </group>
          ) : null}
        </group>
      ))}
    </group>
  );
};

// ============================================================ BRAIN
const brainGeo = (side: 1 | -1) => {
  const g = new SphereGeometry(1, 72, 54);
  const p = g.attributes.position as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const fold =
      0.05 * Math.sin(x * 14 + y * 9) * Math.sin(y * 12 - z * 8) +
      0.035 * Math.sin(z * 19 + x * 7) +
      0.02 * Math.sin(y * 31 + z * 23);
    const k = 1 + fold;
    p.setXYZ(i, x * k * 0.6 + side * 0.33, y * k * 0.72, z * k);
  }
  g.computeVertexNormals();
  return g;
};
export const Brain: React.FC<{ t: number; fry?: number; flow?: number }> = ({
  t,
  fry = 0,
  flow = 0,
}) => {
  const L = useMemo(() => brainGeo(-1), []);
  const R = useMemo(() => brainGeo(1), []);
  return (
    <group>
      {[L, R].map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshPhysicalMaterial
            color="#B9A2FF"
            emissive="#6A4CFF"
            emissiveIntensity={0.35 + flow * 0.4 + fry * 0.3}
            roughness={0.3}
            transparent
            opacity={0.55}
            clearcoat={1}
          />
        </mesh>
      ))}
      {/* neurons */}
      {Array.from({ length: 40 }, (_, i) => {
        const a = rand(i) * Math.PI * 2;
        const b = (rand(i + 50) - 0.5) * 2.4;
        const p: V3 = [
          Math.cos(a) * 0.75 * Math.cos(b * 0.5),
          Math.sin(b) * 0.55,
          Math.sin(a) * 0.8 * Math.cos(b * 0.5),
        ];
        const on =
          0.4 + 0.6 * Math.max(0, Math.sin(t * (6 + flow * 14) + i * 2.1));
        return (
          <Glow
            key={i}
            position={p}
            size={0.09 + on * 0.08 + fry * 0.1 * rand(i + 9)}
            color={fry > 0.3 && i % 4 === 0 ? "#FFB040" : "#7FF0FF"}
            opacity={on}
          />
        );
      })}
    </group>
  );
};

// ============================================================ VOID FLOOR + scraps
const inkTex = () =>
  tex(1024, 1024, (g) => {
    g.fillStyle = "#0C0B0F";
    g.fillRect(0, 0, 1024, 1024);
    for (let r = 0; r < 7; r++) {
      g.strokeStyle = `rgba(220,190,120,${0.05 + (r % 2) * 0.03})`;
      g.lineWidth = 3 + rand(r) * 6;
      g.beginPath();
      g.arc(
        512,
        512,
        90 + r * 62 + rand(r + 4) * 20,
        rand(r) * 6,
        rand(r) * 6 + 4.5 + rand(r + 8) * 1.5,
      );
      g.stroke();
    }
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(255,255,255,${rand(i) * 0.025})`;
      g.fillRect(rand(i + 1) * 1024, rand(i + 2) * 1024, 2, 2);
    }
  });
export const VoidFloor: React.FC<{ tint?: string }> = ({
  tint = "#FFFFFF",
}) => {
  const map = useMemo(() => inkTex(), []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <meshPhysicalMaterial
        map={map}
        color={tint}
        roughness={0.35}
        clearcoat={0.6}
        clearcoatRoughness={0.25}
      />
    </mesh>
  );
};
// slow-drifting paper scraps (ink-world accents)
export const PaperScraps: React.FC<{
  t: number;
  n?: number;
  spread?: number;
  center?: V3;
}> = ({ t, n = 26, spread = 6, center = [0, 0, 0] }) => (
  <group position={center}>
    {Array.from({ length: n }, (_, i) => {
      const y = ((rand(i) * 4 + t * (0.05 + rand(i + 3) * 0.08)) % 4) + 0.3;
      return (
        <mesh
          key={i}
          position={[
            (rand(i + 1) - 0.5) * spread * 2,
            y,
            (rand(i + 2) - 0.5) * spread - 2,
          ]}
          rotation={[t * 0.4 + i, t * 0.3 + i * 2, i]}
        >
          <planeGeometry
            args={[0.12 + rand(i + 5) * 0.1, 0.08 + rand(i + 6) * 0.08]}
          />
          <meshStandardMaterial
            color={i % 4 ? "#E9DFC8" : "#FFD27A"}
            emissive={i % 4 ? "#000" : "#FFB040"}
            emissiveIntensity={0.4}
            side={2}
            roughness={0.8}
          />
        </mesh>
      );
    })}
  </group>
);

// ============================================================ DESK (top-down PM scene)
const woodTex = () =>
  tex(1024, 1024, (g) => {
    g.fillStyle = "#24170F";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 90; i++) {
      g.strokeStyle = `rgba(${70 + rand(i) * 30},${40 + rand(i + 1) * 20},${20},0.35)`;
      g.lineWidth = 1 + rand(i + 2) * 3;
      g.beginPath();
      const y0 = rand(i + 3) * 1024;
      g.moveTo(0, y0);
      for (let x = 0; x <= 1024; x += 64)
        g.lineTo(x, y0 + Math.sin(x * 0.01 + i) * 10);
      g.stroke();
    }
  });
export const Desk: React.FC = () => {
  const map = useMemo(() => woodTex(), []);
  return (
    <group>
      <mesh position={[0, 0.74, 0]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.08, 1.8]} />
        <meshPhysicalMaterial map={map} roughness={0.45} clearcoat={0.5} />
      </mesh>
    </group>
  );
};

// ============================================================ CARDS (verdict + vote)
export const cardTex = (
  title: string,
  sub: string,
  color: string,
  icon: string,
) =>
  tex(512, 768, (g) => {
    g.fillStyle = "#121116";
    g.fillRect(0, 0, 512, 768);
    g.strokeStyle = color;
    g.lineWidth = 18;
    g.strokeRect(18, 18, 476, 732);
    g.fillStyle = color;
    g.globalAlpha = 0.18;
    g.fillRect(36, 36, 440, 480);
    g.globalAlpha = 1;
    g.font = "200px serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(icon, 256, 280);
    g.fillStyle = "#FFFFFF";
    g.font = "bold 64px Anton, Impact, sans-serif";
    g.fillText(title, 256, 580);
    g.fillStyle = color;
    g.font = "bold 34px Montserrat, sans-serif";
    g.fillText(sub, 256, 650);
  });
// one card; burn 0..1 eats it from the bottom with a glowing edge + embers
export const Card3D: React.FC<{
  map: CanvasTexture;
  burn?: number;
  t: number;
  w?: number;
  h?: number;
  glowColor?: string;
}> = ({ map, burn = 0, t, w = 0.8, h = 1.2, glowColor }) => {
  const off = useMemo(() => {
    const c = map.clone();
    c.needsUpdate = true;
    return c;
  }, [map]);
  // burning eats the card from the bottom: show the top `vis` of it and park
  // a hot edge with embers at the cut line
  const vis = Math.max(0, 1 - burn);
  off.repeat.set(1, Math.max(0.001, vis));
  off.offset.set(0, 1 - vis);
  if (vis <= 0.001) return null;
  return (
    <group>
      <mesh position={[0, (h * (1 - vis)) / 2, 0]} castShadow>
        <planeGeometry args={[w, h * vis]} />
        <meshStandardMaterial
          map={off}
          side={2}
          roughness={0.6}
          emissive={glowColor ?? "#000"}
          emissiveIntensity={glowColor ? 0.2 : 0}
        />
      </mesh>
      {burn > 0 ? (
        <group position={[0, h / 2 - h * vis, 0.01]}>
          <mesh>
            <planeGeometry args={[w, 0.03]} />
            <meshBasicMaterial color="#FF8A2A" {...ADD} />
          </mesh>
          {Array.from({ length: 8 }, (_, i) => {
            const u = (t * 0.9 + i / 8) % 1;
            return (
              <Glow
                key={i}
                position={[(rand(i) - 0.5) * w, u * 0.5, 0.02]}
                size={0.06 + (1 - u) * 0.05}
                color="#FFB040"
                opacity={(1 - u) * 0.9}
              />
            );
          })}
        </group>
      ) : null}
    </group>
  );
};

// ============================================================ RECEIPT
const receiptTex = () =>
  tex(256, 640, (g) => {
    g.fillStyle = "#F7F4EC";
    g.fillRect(0, 0, 256, 640);
    g.fillStyle = "#1A1A1A";
    g.textAlign = "center";
    g.font = "bold 26px monospace";
    g.fillText("CONTRACT", 128, 60);
    g.fillText("INVOICE", 128, 92);
    g.font = "18px monospace";
    g.textAlign = "left";
    const rows = [
      "--------------------",
      "HOLLOW PURPLE",
      "TOTAL ERASURE   1",
      "FATAL DAMAGE    1",
      "--------------------",
      "REDIRECTED TO:",
      "CITIZEN #4,812",
      "",
      "AMOUNT DUE:",
      "ONE LIFE",
      "--------------------",
      "THANK YOU FOR",
      "YOUR LOOPHOLE",
    ];
    rows.forEach((r, i) => g.fillText(r, 22, 150 + i * 30));
    for (let x = 0; x < 256; x += 16) {
      g.beginPath();
      g.moveTo(x, 640);
      g.lineTo(x + 8, 628);
      g.lineTo(x + 16, 640);
      g.fillStyle = "#0B0A0D";
      g.fill();
    }
  });
export const Receipt: React.FC<{ len: number }> = ({ len }) => {
  const map = useMemo(() => receiptTex(), []);
  const m2 = useMemo(() => {
    const c = map.clone();
    c.needsUpdate = true;
    return c;
  }, [map]);
  const vis = Math.max(0.02, Math.min(1, len));
  m2.repeat.set(1, vis);
  m2.offset.set(0, 1 - vis);
  return (
    <mesh position={[0, -0.3 * vis, 0]} castShadow>
      <planeGeometry args={[0.24, 0.6 * vis]} />
      <meshStandardMaterial map={m2} side={2} roughness={0.9} />
    </mesh>
  );
};

// ============================================================ giant ringed eye (Scene 4)
export const eyeTex = () =>
  tex(2048, 1024, (g) => {
    g.fillStyle = "#3C2A52";
    g.fillRect(0, 0, 2048, 1024);
    // skin with soft shading
    const sk = g.createRadialGradient(1024, 512, 100, 1024, 512, 1100);
    sk.addColorStop(0, "#F3DCD0");
    sk.addColorStop(1, "#B898B8");
    g.fillStyle = sk;
    g.fillRect(0, 0, 2048, 1024);
    // almond eye
    g.save();
    g.beginPath();
    g.moveTo(240, 520);
    g.bezierCurveTo(600, 120, 1450, 120, 1810, 520);
    g.bezierCurveTo(1450, 900, 600, 900, 240, 520);
    g.closePath();
    g.fillStyle = "#FBF6EF";
    g.fill();
    g.clip();
    // iris: amber concentric rings
    for (let r = 400; r > 150; r -= 34) {
      g.beginPath();
      g.arc(1024, 520, r, 0, Math.PI * 2);
      g.fillStyle = (r / 34) % 2 < 1 ? "#E8922A" : "#C46A12";
      g.fill();
      g.strokeStyle = "#5A3008";
      g.lineWidth = 5;
      g.stroke();
    }
    // pupil left transparent (the galaxy shows through)
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(1024, 520, 150, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = "source-over";
    g.restore();
    // lid line + lashes
    g.strokeStyle = "#1A1015";
    g.lineWidth = 34;
    g.beginPath();
    g.moveTo(220, 520);
    g.bezierCurveTo(600, 110, 1450, 110, 1830, 500);
    g.stroke();
    for (let i = 0; i < 9; i++) {
      const x = 1450 + i * 50;
      g.lineWidth = 16;
      g.beginPath();
      g.moveTo(x, 210 + i * 30);
      g.lineTo(x + 90, 120 + i * 26);
      g.stroke();
    }
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(260, 540);
    g.bezierCurveTo(600, 880, 1450, 880, 1790, 540);
    g.stroke();
  });
