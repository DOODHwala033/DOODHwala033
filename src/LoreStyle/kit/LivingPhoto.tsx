import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { snoise } from "./Wind";

// A photo that is actually a live scene. `children` is a full 1920x1080
// scene (characters keep blinking and breathing, grass keeps moving, its own
// <Cine> keeps drifting for inner parallax). It is scaled into a framed print
// with paper/glass finish: warm film grade, vignette, grain, glass glare.
//
// Because the content is a real scene, a camera can push into the photo
// until it fills the frame and cut to the same scene full-screen with no
// visible seam (see the v4 demo's desk -> flashback transition).

export const MemoryGrade: React.FC<{ strength?: number }> = ({ strength = 1 }) => {
  const frame = useCurrentFrame();
  const leakX = 30 + snoise(frame / 60, 3) * 25;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#ffb070", mixBlendMode: "soft-light", opacity: 0.45 * strength }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${leakX}% 20%, rgba(255,170,90,${0.35 * strength}) 0%, transparent 45%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 55%, rgba(40,20,10,0.55) 100%)", opacity: strength }} />
    </AbsoluteFill>
  );
};

export const LivingPhoto: React.FC<{
  x: number; // centre
  y: number;
  width: number; // inner image width (16:9)
  border?: number;
  frameColor?: string;
  mat?: string;
  glareOpacity?: number;
  children: React.ReactNode;
}> = ({ x, y, width, border = 26, frameColor = "#3a2a22", mat = "#f2ebdc", glareOpacity = 1, children }) => {
  const frame = useCurrentFrame();
  const h = width * 0.5625;
  const sc = width / 1920;
  const glare = 20 + snoise(frame / 90, 7) * 10;
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y - h / 2, width, height: h }}>
      {/* frame + mat */}
      <div style={{ position: "absolute", inset: -border * 2, background: frameColor, borderRadius: 6, boxShadow: "0 30px 60px rgba(0,0,0,0.55), inset 0 0 0 3px rgba(255,255,255,0.08)" }} />
      <div style={{ position: "absolute", inset: -border, background: mat, boxShadow: "inset 0 2px 6px rgba(0,0,0,0.3)" }} />
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#000" }}>
        <div style={{ width: 1920, height: 1080, transform: `scale(${sc})`, transformOrigin: "0 0", position: "relative", overflow: "hidden" }}>{children}</div>
        {/* glass glare */}
        <AbsoluteFill style={{ background: `linear-gradient(120deg, transparent ${glare}%, rgba(255,255,255,0.16) ${glare + 8}%, transparent ${glare + 20}%)`, mixBlendMode: "screen", pointerEvents: "none", opacity: glareOpacity }} />
      </div>
    </div>
  );
};
