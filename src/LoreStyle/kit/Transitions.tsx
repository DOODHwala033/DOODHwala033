import React, { useId } from "react";
import { AbsoluteFill, Easing, Sequence, interpolate, useCurrentFrame } from "remotion";

// v4 transition engine. Shots are laid end to end; a transition INTO shot i
// with duration d overlaps the boundary by d/2 on each side. During the
// overlap both shots render: the outgoing one with out(p), the incoming one
// (on top) with in(p), p: 0 -> 1.
//
// Types (all are motivated camera moves, not slideshow effects):
//  cut          hard cut (use for match cuts: frame the shots to line up)
//  whip         fast pan with directional motion blur in `dir`
//  zoom         zoom-through: push THROUGH a point of the outgoing shot
//  iris         circular mask reveal from a point
//  wipe         soft-edged mask sweep with a light edge
//  lightSweep   a light band crosses frame; the shot changes under its peak
//  depth        rack-focus dissolve: outgoing defocuses, incoming focuses
//  push         parallax push: incoming slides over, outgoing drifts slower
//  flash        white flash frame (camera flash / impact)

export type TransitionType = "cut" | "whip" | "zoom" | "iris" | "wipe" | "lightSweep" | "depth" | "push" | "flash";
export type Transition = { type: TransitionType; dur?: number; dir?: 1 | -1; at?: { x: number; y: number } };

export type ShotSpec = {
  name: string;
  dur: number;
  in?: Transition; // transition from the previous shot into this one
  render: () => React.ReactNode;
};

const DEFAULT_DUR: Record<TransitionType, number> = {
  cut: 0,
  whip: 12,
  zoom: 16,
  iris: 18,
  wipe: 16,
  lightSweep: 18,
  depth: 18,
  push: 16,
  flash: 8,
};

export const transitionDur = (t?: Transition) => (t ? (t.dur ?? DEFAULT_DUR[t.type]) : 0);

export const timelineLength = (shots: ShotSpec[]) => shots.reduce((a, s) => a + s.dur, 0);

const W = 1920;
const H = 1080;
const ease = Easing.inOut(Easing.cubic);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Wrapper that applies the in/out transition style to one shot
const TransitionFrame: React.FC<{
  tin?: Transition;
  tout?: Transition;
  inLen: number;
  outLen: number;
  total: number;
  children: React.ReactNode;
}> = ({ tin, tout, inLen, outLen, total, children }) => {
  const frame = useCurrentFrame();
  const id = useId().replace(/:/g, "");
  let style: React.CSSProperties = {};
  let blurX = 0;
  const blurY = 0;
  let plainBlur = 0;

  // incoming
  if (tin && inLen > 0 && frame < inLen) {
    const p = ease(Math.min(1, Math.max(0, frame / inLen)));
    const dir = tin.dir ?? 1;
    const at = tin.at ?? { x: W / 2, y: H / 2 };
    switch (tin.type) {
      case "whip":
        style.transform = `translateX(${dir * (1 - p) * W}px)`;
        blurX = Math.sin(Math.PI * p) * 60;
        break;
      case "zoom":
        style.transform = `scale(${0.6 + 0.4 * p})`;
        style.opacity = interpolate(frame / inLen, [0.35, 0.75], [0, 1], cl);
        plainBlur = (1 - p) * 18;
        break;
      case "iris":
        style.clipPath = `circle(${p * 125}% at ${at.x}px ${at.y}px)`;
        break;
      case "wipe": {
        const pos = -15 + p * 130;
        const m = `linear-gradient(${dir === 1 ? 100 : 280}deg, black ${pos - 12}%, transparent ${pos}%)`;
        style.maskImage = m;
        style.WebkitMaskImage = m;
        break;
      }
      case "lightSweep":
        style.opacity = interpolate(frame / inLen, [0.4, 0.6], [0, 1], cl);
        break;
      case "depth":
        style.opacity = interpolate(frame / inLen, [0.2, 0.8], [0, 1], cl);
        plainBlur = (1 - p) * 22;
        style.transform = `scale(${0.96 + 0.04 * p})`;
        break;
      case "push":
        style.transform = `translateX(${dir * (1 - p) * W}px)`;
        style.boxShadow = "-30px 0 60px rgba(0,0,0,0.5)";
        break;
      case "flash":
        style.opacity = frame / inLen > 0.5 ? 1 : 0;
        break;
      default:
        break;
    }
    style.transformOrigin = `${at.x}px ${at.y}px`;
  }

  // outgoing
  const outStart = total - outLen;
  if (tout && outLen > 0 && frame >= outStart) {
    const p = ease(Math.min(1, Math.max(0, (frame - outStart) / outLen)));
    const dir = tout.dir ?? 1;
    const at = tout.at ?? { x: W / 2, y: H / 2 };
    switch (tout.type) {
      case "whip":
        style = { ...style, transform: `translateX(${-dir * p * W}px)` };
        blurX = Math.sin(Math.PI * p) * 60;
        break;
      case "zoom":
        style = { ...style, transform: `scale(${1 + p * 2.6})`, transformOrigin: `${at.x}px ${at.y}px` };
        plainBlur = p * 14;
        break;
      case "iris":
      case "wipe":
        style = { ...style, transform: `scale(${1 + p * 0.06})`, filter: `brightness(${1 - p * 0.35})` };
        break;
      case "depth":
        plainBlur = p * 22;
        style = { ...style, transform: `scale(${1 + p * 0.05})` };
        break;
      case "push":
        style = { ...style, transform: `translateX(${-dir * p * W * 0.35}px)`, filter: `brightness(${1 - p * 0.4})` };
        break;
      default:
        break;
    }
  }

  const dirBlur = blurX > 0.5 || blurY > 0.5;
  const filters = [style.filter as string | undefined, dirBlur ? `url(#tb${id})` : undefined, plainBlur > 0.3 ? `blur(${plainBlur.toFixed(1)}px)` : undefined]
    .filter(Boolean)
    .join(" ");
  return (
    <AbsoluteFill style={{ ...style, filter: filters || undefined }}>
      {dirBlur && (
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <filter id={`tb${id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feGaussianBlur stdDeviation={`${blurX.toFixed(1)} ${blurY.toFixed(1)}`} />
          </filter>
        </svg>
      )}
      {children}
    </AbsoluteFill>
  );
};

// Overlays drawn on top of both shots during a transition
const TransitionOverlay: React.FC<{ t: Transition; len: number }> = ({ t, len }) => {
  const frame = useCurrentFrame();
  const p = Math.min(1, Math.max(0, frame / Math.max(1, len)));
  if (t.type === "lightSweep") {
    const x = -40 + p * 180; // % across
    return (
      <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
        <AbsoluteFill
          style={{
            background: `linear-gradient(105deg, transparent ${x - 30}%, rgba(255,214,150,0.35) ${x - 12}%, rgba(255,250,235,0.95) ${x}%, rgba(255,214,150,0.35) ${x + 12}%, transparent ${x + 30}%)`,
          }}
        />
        <AbsoluteFill style={{ background: "#fff6e0", opacity: Math.sin(Math.PI * p) * 0.1 }} />
      </AbsoluteFill>
    );
  }
  if (t.type === "flash") {
    return <AbsoluteFill style={{ background: "white", opacity: Math.sin(Math.PI * p) }} />;
  }
  if (t.type === "wipe") {
    const pos = -15 + ease(p) * 130;
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `linear-gradient(${(t.dir ?? 1) === 1 ? 100 : 280}deg, transparent ${pos - 8}%, rgba(200,230,255,0.7) ${pos - 4}%, transparent ${pos}%)`,
        }}
      />
    );
  }
  if (t.type === "zoom") {
    // light burst at the zoom centre
    const at = t.at ?? { x: W / 2, y: H / 2 };
    return (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          mixBlendMode: "screen",
          background: `radial-gradient(circle at ${at.x}px ${at.y}px, rgba(255,240,210,${Math.sin(Math.PI * p) * 0.7}) 0%, transparent 45%)`,
        }}
      />
    );
  }
  return null;
};

export const Timeline: React.FC<{ shots: ShotSpec[] }> = ({ shots }) => {
  let start = 0;
  const items = shots.map((s, i) => {
    const inLen = transitionDur(s.in);
    const next = shots[i + 1];
    const outLen = next ? transitionDur(next.in) : 0;
    const from = start - Math.floor(inLen / 2);
    const total = s.dur + Math.floor(inLen / 2) + Math.ceil(outLen / 2);
    const item = { s, from, total, inLen, outLen, next, boundary: start };
    start += s.dur;
    return item;
  });
  return (
    <>
      {items.map(({ s, from, total, inLen, outLen, next }) => (
        <Sequence key={s.name} from={from} durationInFrames={total} name={s.name}>
          <TransitionFrame tin={s.in} tout={next?.in} inLen={inLen} outLen={outLen} total={total}>
            {s.render()}
          </TransitionFrame>
        </Sequence>
      ))}
      {items.map(({ s, from, inLen }) =>
        s.in && inLen > 0 ? (
          <Sequence key={`t${s.name}`} from={from} durationInFrames={inLen} name={`→ ${s.name}`}>
            <TransitionOverlay t={s.in} len={inLen} />
          </Sequence>
        ) : null,
      )}
    </>
  );
};
