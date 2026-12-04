import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { AbsoluteFill } from "remotion";
import { Fog, Color } from "three";
import { CamRig2, type Cam } from "../InkMan/ep/stage";
import { Lamp, Room, Table } from "./stage";

const FogSet: React.FC<{ near: number; far: number }> = ({ near, far }) => {
  const scene = useThree((s) => s.scene);
  useLayoutEffect(() => {
    scene.fog = new Fog(new Color("#140C10"), near, far);
  }, [scene, near, far]);
  return null;
};

// Lights shared by every layer: the lamp cone is the key; a warm felt bounce
// and a cool back rim keep faces and silhouettes readable in the dark room.
const Lights: React.FC<{ lamp: number; flick: number; visual: boolean }> = ({ lamp, flick, visual }) => (
  <>
    <hemisphereLight args={["#C8B8D8", "#2E5A3A", 0.75 * lamp]} />
    <directionalLight position={[3, 3, 4]} intensity={0.55 * lamp} color="#FFD8B8" />
    <directionalLight position={[-3, 2.5, -4]} intensity={0.9 * lamp} color="#8AB8FF" />
    <directionalLight position={[0, 0.6, 3]} intensity={0.35 * lamp} color="#FFC8A0" />
    <Lamp k={lamp} flick={flick} visual={visual} />
  </>
);

// One canvas, or two for shallow depth of field: everything in `bg` renders
// blurred behind the sharp `fg` layer (same camera, same lights).
export const World: React.FC<{
  cam: Cam;
  t: number;
  shake?: number;
  w: number;
  h: number;
  lamp?: number;
  flick?: number;
  blur?: number;
  bg?: React.ReactNode;
  fg?: React.ReactNode;
  filter?: string;
  fog?: [number, number];
}> = ({ cam, t, shake = 0, w, h, lamp = 1, flick = 1, blur = 0, bg, fg, filter, fog = [6, 16] }) => {
  const layer = (children: React.ReactNode, withSet: boolean) => (
    <ThreeCanvas width={w} height={h} shadows gl={{ alpha: true }}>
      <FogSet near={fog[0]} far={fog[1]} />
      <CamRig2 cam={cam} shake={shake} t={t} />
      <Lights lamp={lamp} flick={flick} visual={withSet} />
      {withSet ? (
        <>
          <Room k={lamp * flick} />
          <Table />
        </>
      ) : null}
      {children}
    </ThreeCanvas>
  );
  return (
    <AbsoluteFill style={{ filter }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, #3A2420 0%, #1E1216 45%, #0C0810 100%)" }} />
      {blur > 0.3 ? (
        <>
          <AbsoluteFill style={{ filter: `blur(${blur}px)` }}>{layer(bg, true)}</AbsoluteFill>
          <AbsoluteFill>{layer(fg, false)}</AbsoluteFill>
        </>
      ) : (
        layer(
          <>
            {bg}
            {fg}
          </>,
          true,
        )
      )}
    </AbsoluteFill>
  );
};
