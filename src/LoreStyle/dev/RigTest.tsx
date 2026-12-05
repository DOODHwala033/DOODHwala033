import React from "react";
import { AbsoluteFill } from "remotion";
import { Adult } from "../characters/Adult";

// Rig preview: the v4 adult in six gesture / expression combinations.
export const RigTest: React.FC = () => {
  const cells: { g: Parameters<typeof Adult>[0]["gestures"]; e: Parameters<typeof Adult>[0]["expr"]; label: string; glasses?: boolean }[] = [
    { g: [{ at: 0, g: "rest" }], e: [{ at: 0, e: "neutral" }], label: "rest / neutral" },
    { g: [{ at: 0, g: "type" }], e: [{ at: 0, e: "focused" }], label: "type / focused", glasses: true },
    { g: [{ at: 0, g: "think" }], e: [{ at: 0, e: "thinking" }], label: "think / thinking" },
    { g: [{ at: 0, g: "present" }], e: [{ at: 0, e: "confident" }], label: "present / confident" },
    { g: [{ at: 0, g: "explain" }], e: [{ at: 0, e: "smile" }], label: "explain / smile" },
    { g: [{ at: 0, g: "open" }], e: [{ at: 0, e: "bigSmile" }], label: "open / bigSmile" },
  ];
  return (
    <AbsoluteFill style={{ background: "#3a4a6a" }}>
      {cells.map((c, i) => {
        const cx = 320 + (i % 3) * 640;
        const cy = 140 + Math.floor(i / 3) * 540;
        return (
          <div key={i} style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, clipPath: `inset(${Math.floor(i / 3) * 540}px ${1920 - ((i % 3) + 1) * 640}px ${1080 - (Math.floor(i / 3) + 1) * 540}px ${(i % 3) * 640}px)` }}>
            <Adult x={cx} y={cy + 110} scale={0.55} gestures={c.g} expr={c.e} glasses={c.glasses} spill={c.glasses ? { color: "#8fd0ff", amount: 0.5 } : undefined} talk={i >= 3 ? [[0, 200]] : []} seed={`t${i}`} />
            <div style={{ position: "absolute", left: (i % 3) * 640 + 20, top: Math.floor(i / 3) * 540 + 16, color: "white", fontFamily: "sans-serif", fontSize: 26 }}>{c.label}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
