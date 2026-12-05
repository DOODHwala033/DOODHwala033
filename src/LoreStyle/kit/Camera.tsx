import React, { createContext, useContext } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

// The "2.5D" camera. Born in Lore shots are flat layers (sky, far, mid,
// character, foreground) moved at different speeds while the camera
// slowly pushes in. Background layers are blurred (fake depth of field),
// which is why the characters pop even with flat colours.

type Cam = { x: number; y: number; zoom: number };
const CamCtx = createContext<Cam>({ x: 0, y: 0, zoom: 1 });

export type CameraMove = {
  fromZoom?: number;
  toZoom?: number;
  fromX?: number; // px, positive = camera moves right (layers slide left)
  toX?: number;
  fromY?: number;
  toY?: number;
  shake?: number; // px, for impacts / explosions
};

// Defaults reproduce the most common move in the references:
// a 4-6% push-in with a little lateral drift over the whole shot.
export const Camera: React.FC<{ move?: CameraMove; children: React.ReactNode }> = ({
  move = {},
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const {
    fromZoom = 1,
    toZoom = 1.05,
    fromX = -20,
    toX = 20,
    fromY = 0,
    toY = 0,
    shake = 0,
  } = move;
  const p = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const sx = shake ? Math.sin(frame * 2.3) * shake * Math.max(0, 1 - frame / 12) : 0;
  const cam = {
    x: fromX + (toX - fromX) * p + sx,
    y: fromY + (toY - fromY) * p,
    zoom: fromZoom + (toZoom - fromZoom) * p,
  };
  return (
    <CamCtx.Provider value={cam}>
      <AbsoluteFill style={{ overflow: "hidden" }}>{children}</AbsoluteFill>
    </CamCtx.Provider>
  );
};

// depth: 0 = foreground glass (moves most), 1 = character plane, 3+ = far sky
// blur: px of depth-of-field blur. References: background 4-8 px, sky 10+.
export const Layer: React.FC<{
  depth: number;
  blur?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ depth, blur = 0, children, style }) => {
  const cam = useContext(CamCtx);
  const factor = 1 / (depth + 0.0001 + 0.5);
  const zoom = 1 + (cam.zoom - 1) * Math.min(1.5, factor * 1.5);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${-cam.x * factor}px, ${-cam.y * factor}px) scale(${zoom})`,
        transformOrigin: "50% 60%",
        filter: blur ? `blur(${blur}px)` : undefined,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};
