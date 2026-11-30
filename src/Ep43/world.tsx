import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import {
  CanvasTexture,
  Color,
  DirectionalLight,
  Fog,
  InstancedMesh,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
} from "three";
import { Cam, CamRig2 } from "../InkMan/ep/stage";
import { rand, V3 } from "../Ep42/physics";

// BRIGHT looks: the user asked for clear, well-lit frames. Even the domain
// and the Shibuya flashback stay readable (lifted shadows, strong key).
export type Look = {
  sky: string;
  fog: string;
  hemi: [string, string, number];
  key: [string, number, V3];
  fill: [string, number, V3];
  rim: [string, number, V3];
};
export const LOOK: Record<string, Look> = {
  day: {
    sky: "linear-gradient(#5DB2F0 0%, #A8D8F8 45%, #E8F6FF 70%, #F4F1EA 100%)",
    fog: "#DCEEFA",
    hemi: ["#EAF6FF", "#B9A78C", 1.25],
    key: ["#FFF3DE", 3.0, [60, 90, 70]],
    fill: ["#CFE4FF", 0.8, [-50, 30, 60]],
    rim: ["#FFE2B8", 0.9, [-40, 50, -80]],
  },
  // daylight with the domain's red pressure: warm, still bright
  domain: {
    sky: "linear-gradient(#E86A6A 0%, #F5A88A 40%, #FFE0C8 70%, #F6EDE4 100%)",
    fog: "#F6D2C2",
    hemi: ["#FFE6DC", "#B08070", 1.15],
    key: ["#FFE8D0", 2.8, [60, 90, 70]],
    fill: ["#FFB8A8", 0.7, [-50, 30, 60]],
    rim: ["#FF5A4A", 1.4, [-40, 50, -80]],
  },
  // Shibuya flashback: twilight blue + neon, but lifted so faces read
  neon: {
    sky: "linear-gradient(#2A3E8A 0%, #4E6CC8 45%, #9AB4F0 72%, #C8D6F6 100%)",
    fog: "#8CA0D8",
    hemi: ["#C8D6FF", "#4A3A6A", 1.15],
    key: ["#DCE6FF", 2.2, [50, 80, 60]],
    fill: ["#FF5AC8", 1.0, [-50, 20, 40]],
    rim: ["#4AF0FF", 1.6, [-40, 40, -80]],
  },
  // the clash: cosmic blue vs red, on a bright sky
  clash: {
    sky: "linear-gradient(#3A5ACC 0%, #8C9CF0 40%, #FFC8C0 70%, #FFE8DE 100%)",
    fog: "#E8D8F0",
    hemi: ["#EEE8FF", "#9A8A9A", 1.2],
    key: ["#FFFFFF", 2.6, [40, 80, 70]],
    fill: ["#6A9CFF", 1.0, [-60, 20, 40]],
    rim: ["#FF4A4A", 1.4, [60, 30, -60]],
  },
};

const FogSet: React.FC<{ color: string; near: number; far: number }> = ({
  color,
  near,
  far,
}) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new Fog(new Color(color), near, far);
  }, [scene, color, near, far]);
  return null;
};
const ClipOn: React.FC = () => {
  const gl = useThree((s) => s.gl);
  useLayoutEffect(() => {
    gl.localClippingEnabled = true;
  }, [gl]);
  return null;
};

// key light whose target follows the shot (shadow frustum centred on it)
const KeyLight: React.FC<
  React.ComponentProps<"directionalLight"> & { at: V3 }
> = ({ at, ...rest }) => {
  const ref = useRef<DirectionalLight>(null);
  useLayoutEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...at);
    l.target.updateMatrixWorld();
  });
  return <directionalLight ref={ref} {...rest} />;
};

export const Stage43: React.FC<{
  cam: Cam;
  t: number;
  look?: Look;
  shake?: number;
  fogNear?: number;
  fogFar?: number;
  shadow?: number; // half-size of the shadow frustum (m)
  shadowAt?: V3; // centre of the shadow frustum
  filter?: string;
  tint?: number; // 0..1 red domain wash on the sky
  w?: number;
  h?: number;
  children?: React.ReactNode;
  overlay?: React.ReactNode;
}> = ({
  cam,
  t,
  look = LOOK.day,
  shake = 0,
  fogNear = 120,
  fogFar = 900,
  shadow = 30,
  shadowAt = [0, 0, 0],
  filter,
  tint = 0,
  w,
  h,
  children,
  overlay,
}) => {
  const vc = useVideoConfig();
  const width = w ?? vc.width;
  const height = h ?? vc.height;
  const k = look.key;
  return (
    <AbsoluteFill style={{ width, height, overflow: "hidden" }}>
      <AbsoluteFill style={{ filter }}>
        <AbsoluteFill style={{ background: look.sky }} />
        {tint > 0 ? (
          <AbsoluteFill
            style={{
              background: "linear-gradient(#FF3030 0%, rgba(255,80,60,0) 70%)",
              opacity: tint * 0.5,
            }}
          />
        ) : null}
        <ThreeCanvas width={width} height={height} shadows>
          <ClipOn />
          <FogSet color={look.fog} near={fogNear} far={fogFar} />
          <CamRig2 cam={cam} shake={shake} t={t} />
          <hemisphereLight args={look.hemi} />
          <KeyLight
            at={shadowAt}
            position={[shadowAt[0] + k[2][0], k[2][1], shadowAt[2] + k[2][2]]}
            intensity={k[1]}
            color={k[0]}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.04}
            shadow-camera-left={-shadow}
            shadow-camera-right={shadow}
            shadow-camera-top={shadow}
            shadow-camera-bottom={-shadow}
            shadow-camera-near={1}
            shadow-camera-far={400}
          />
          <directionalLight
            position={look.fill[2]}
            intensity={look.fill[1]}
            color={look.fill[0]}
          />
          <directionalLight
            position={look.rim[2]}
            intensity={look.rim[1]}
            color={look.rim[0]}
          />
          {children}
        </ThreeCanvas>
      </AbsoluteFill>
      {overlay}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 62%, rgba(20,10,30,0.28) 100%)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- the city
// Grid of blocks (40 m) separated by 12 m streets; the Shrine plaza at the
// origin stays open. Buildings are one InstancedMesh (cheap to render).
export const BLOCK = 40;
export const STREET = 12;
export const PITCH = BLOCK + STREET;
const groundTex = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const s = 512 / PITCH;
  g.fillStyle = "#6E727A";
  g.fillRect(0, 0, 512, 512);
  // block (sidewalk + plaza)
  g.fillStyle = "#D8D3C8";
  g.fillRect(STREET * s, STREET * s, BLOCK * s, BLOCK * s);
  g.fillStyle = "#C4BEB2";
  g.fillRect(
    (STREET + 2.5) * s,
    (STREET + 2.5) * s,
    (BLOCK - 5) * s,
    (BLOCK - 5) * s,
  );
  // lane dashes
  g.fillStyle = "#F4F1E8";
  for (let i = 0; i < 12; i++) {
    g.fillRect((STREET / 2 - 0.15) * s, (STREET + i * 4) * s, 0.3 * s, 2 * s);
    g.fillRect((STREET + i * 4) * s, (STREET / 2 - 0.15) * s, 2 * s, 0.3 * s);
  }
  // zebra crossings at the intersection edges
  for (let i = 0; i < 6; i++) {
    g.fillRect((1 + i * 1.8) * s, (STREET - 3) * s, 1 * s, 2.6 * s);
    g.fillRect((STREET - 3) * s, (1 + i * 1.8) * s, 2.6 * s, 1 * s);
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 8;
  return t;
};
const windowTex = () => {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 256, 512);
  for (let y = 10; y < 512; y += 24)
    for (let x = 10; x < 256; x += 30) {
      g.fillStyle = rand(x * 7 + y) > 0.8 ? "#FFF1C8" : "#8FA6BC";
      g.fillRect(x, y, 18, 14);
    }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  return t;
};
const PALETTE = [
  "#EDE7DC",
  "#D8E0E8",
  "#B6CCDE",
  "#EBD8BE",
  "#DCE2E8",
  "#C6D4CC",
  "#F2E2D2",
  "#CAD6E6",
];
export type Bldg = { p: V3; s: V3; c: string };
export const BUILDINGS: Bldg[] = (() => {
  const out: Bldg[] = [];
  for (let i = -7; i <= 7; i++)
    for (let j = -7; j <= 7; j++) {
      const cx = i * PITCH + PITCH / 2;
      const cz = j * PITCH + PITCH / 2;
      if (Math.hypot(cx, cz) < 50) continue; // the Shrine plaza
      const n = 1 + Math.floor(rand(i * 31 + j) * 4);
      for (let k = 0; k < n; k++) {
        const fw = n === 1 ? BLOCK - 8 : (BLOCK - 10) / 2;
        const ox = n === 1 ? 0 : ((k % 2) - 0.5) * (fw + 4);
        const oz = n <= 2 ? 0 : (Math.floor(k / 2) - 0.5) * (fw + 4);
        const hgt =
          10 +
          Math.pow(rand(i * 13 + j * 7 + k), 1.6) *
            55 *
            (Math.hypot(cx, cz) < 220 ? 0.8 : 1);
        out.push({
          p: [cx + ox, hgt / 2, cz + oz],
          s: [
            fw * (0.8 + rand(k + i) * 0.2),
            hgt,
            (n <= 2 ? BLOCK - 8 : fw) * (0.8 + rand(k + j) * 0.2),
          ],
          c: PALETTE[Math.floor(rand(i * 5 + j * 3 + k) * PALETTE.length)],
        });
      }
    }
  return out;
})();
export const City: React.FC<{ hide?: (b: Bldg, i: number) => boolean }> = ({
  hide,
}) => {
  const ref = useRef<InstancedMesh>(null);
  const ground = useMemo(() => groundTex(), []);
  const win = useMemo(() => windowTex(), []);
  const list = useMemo(() => BUILDINGS.filter((b, i) => !hide?.(b, i)), [hide]);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new Object3D();
    list.forEach((b, i) => {
      d.position.set(...b.p);
      d.scale.set(...b.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, new Color(b.c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [list]);
  const groundSized = useMemo(() => {
    const t = ground.clone();
    t.needsUpdate = true;
    t.repeat.set(1600 / PITCH, 1600 / PITCH);
    return t;
  }, [ground]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1600, 1600]} />
        <meshStandardMaterial map={groundSized} roughness={0.9} />
      </mesh>
      <instancedMesh
        ref={ref}
        args={[undefined, undefined, list.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={win} roughness={0.65} />
      </instancedMesh>
    </group>
  );
};

// the Shrine plaza paving (stone circle around the origin)
export const Plaza: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
    <circleGeometry args={[46, 48]} />
    <meshStandardMaterial color="#CFC6B4" roughness={0.9} />
  </mesh>
);

// glitchy flicker helper for HUD/neon
export const useFlicker = (rate = 0.5) => {
  const f = useCurrentFrame();
  return rand(Math.floor(f * rate) * 17.3) > 0.15 ? 1 : 0.55;
};
