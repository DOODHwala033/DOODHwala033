import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { Color, Fog } from "three";
import { Cam, CamRig2 } from "../InkMan/ep/stage";
import { rand, V3 } from "./physics";
import { PaperScraps, VoidFloor } from "./elements";

// THE CONTRACT VOID: near-black world, paper/ink accents, gold contract light.
export type Look = {
  bg: string; // css background
  fog: string;
  hemi: [string, string, number];
  key: [string, number, V3];
  rim: [string, number, V3];
  fill: [string, number, V3];
  floor?: string;
};
export const LOOK: Record<string, Look> = {
  void: {
    bg: "radial-gradient(ellipse 80% 55% at 50% 42%, #1C1720 0%, #0A090C 70%, #050406 100%)",
    fog: "#08070A",
    hemi: ["#6A5A80", "#0A0808", 0.35],
    key: ["#FFD08A", 2.6, [-3, 7, 5]],
    rim: ["#5ADCF2", 2.2, [5, 4, -5]],
    fill: ["#8C7CA8", 0.35, [4, 2, 6]],
  },
  warm: {
    bg: "radial-gradient(ellipse 75% 55% at 50% 45%, #FFE3B8 0%, #E8A46A 60%, #8A4A2A 100%)",
    fog: "#C98A5A",
    hemi: ["#FFE8C8", "#7A4020", 1.0],
    key: ["#FFD9A8", 2.4, [-3, 6, 6]],
    rim: ["#FFB0C8", 1.4, [4, 4, -4]],
    fill: ["#FFF0E0", 0.6, [4, 2, 6]],
    floor: "#E8B888",
  },
  soul: {
    bg: "radial-gradient(ellipse 80% 55% at 50% 45%, #10202E 0%, #070A12 70%, #030407 100%)",
    fog: "#060910",
    hemi: ["#4A7AA8", "#05070A", 0.4],
    key: ["#CFE8FF", 2.0, [-3, 7, 5]],
    rim: ["#7FD0FF", 2.6, [5, 4, -5]],
    fill: ["#6A8CC8", 0.4, [4, 2, 6]],
  },
  cosmos: {
    bg: "radial-gradient(ellipse 80% 60% at 50% 45%, #2A1450 0%, #0E0626 60%, #04020C 100%)",
    fog: "#0A0418",
    hemi: ["#8A6AE0", "#0A0618", 0.6],
    key: ["#E6D6FF", 1.8, [-3, 6, 6]],
    rim: ["#6AF0FF", 2.0, [5, 3, -5]],
    fill: ["#B07CFF", 0.6, [4, 2, 6]],
  },
  desk: {
    bg: "radial-gradient(ellipse 70% 50% at 50% 50%, #17120C 0%, #070605 80%)",
    fog: "#060504",
    hemi: ["#5A4A30", "#050403", 0.3],
    key: ["#FFD27A", 2.2, [0, 9, 0.5]],
    rim: ["#C08A3A", 0.8, [4, 4, -4]],
    fill: ["#5A4A3A", 0.3, [4, 2, 6]],
  },
  blast: {
    bg: "radial-gradient(ellipse 80% 60% at 50% 50%, #3A1A6E 0%, #12062A 65%, #05020C 100%)",
    fog: "#0C0420",
    hemi: ["#A07CFF", "#0A0418", 0.55],
    key: ["#E6D6FF", 2.0, [-3, 7, 5]],
    rim: ["#FF5A6A", 1.8, [-5, 3, -4]],
    fill: ["#5A8CFF", 1.6, [5, 3, -4]],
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

// film grain: a few hundred sparse specks re-seeded every 2 frames
const Grain: React.FC<{ amount?: number }> = ({ amount = 0.06 }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const seed = Math.floor(f / 2);
  const dots = useMemo(
    () =>
      Array.from({ length: 260 }, (_, i) => ({
        x: rand(i * 3 + seed * 977) * width,
        y: rand(i * 5 + seed * 613) * height,
        r: 0.6 + rand(i + seed) * 1.4,
        w: rand(i * 7 + seed) > 0.5,
      })),
    [seed, width, height],
  );
  return (
    <svg
      width={width}
      height={height}
      style={{
        position: "absolute",
        inset: 0,
        opacity: amount * 6,
        pointerEvents: "none",
      }}
    >
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={d.r}
          fill={d.w ? "#fff" : "#000"}
          opacity={0.5}
        />
      ))}
    </svg>
  );
};

export const Stage42: React.FC<{
  cam: Cam;
  t: number;
  look?: Look;
  shake?: number;
  floor?: boolean;
  scraps?: boolean;
  fogNear?: number;
  fogFar?: number;
  filter?: string;
  grain?: number;
  vignette?: number;
  dim?: number; // 0..1 darken (light dip)
  children?: React.ReactNode;
  overlay?: React.ReactNode;
}> = ({
  cam,
  t,
  look = LOOK.void,
  shake = 0,
  floor = true,
  scraps = true,
  fogNear = 8,
  fogFar = 40,
  filter,
  grain = 0.05,
  vignette = 0.6,
  dim = 0,
  children,
  overlay,
}) => {
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter }}>
        <AbsoluteFill style={{ background: look.bg }} />
        <ThreeCanvas width={width} height={height} shadows>
          <FogSet color={look.fog} near={fogNear} far={fogFar} />
          <CamRig2 cam={cam} shake={shake} t={t} />
          <hemisphereLight
            args={[look.hemi[0], look.hemi[1], look.hemi[2] * (1 - dim)]}
          />
          <directionalLight
            position={look.key[2]}
            intensity={look.key[1] * (1 - dim)}
            color={look.key[0]}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0004}
            shadow-normalBias={0.03}
            shadow-camera-left={-6}
            shadow-camera-right={6}
            shadow-camera-top={6}
            shadow-camera-bottom={-6}
            shadow-camera-far={30}
          />
          <directionalLight
            position={look.rim[2]}
            intensity={look.rim[1] * (1 - dim)}
            color={look.rim[0]}
          />
          <directionalLight
            position={look.fill[2]}
            intensity={look.fill[1] * (1 - dim)}
            color={look.fill[0]}
          />
          {floor ? <VoidFloor tint={look.floor} /> : null}
          {scraps ? <PaperScraps t={t} /> : null}
          {children}
        </ThreeCanvas>
      </AbsoluteFill>
      {dim > 0 ? (
        <AbsoluteFill style={{ background: "#000", opacity: dim * 0.5 }} />
      ) : null}
      {overlay}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 52%, rgba(0,0,0,${vignette}) 100%)`,
          pointerEvents: "none",
        }}
      />
      {grain > 0 ? <Grain amount={grain} /> : null}
    </AbsoluteFill>
  );
};
