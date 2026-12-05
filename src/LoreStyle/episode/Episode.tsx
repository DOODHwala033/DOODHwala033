import React from "react";
import { AbsoluteFill, Audio, Freeze, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Grain } from "../kit/Atmosphere";
import { AgeTag, AngerMark, ImpactStar, LabelArrow, LocationStamp, SpeechBubble, Watermark } from "../kit/Overlays";
import { ShotSpec, Timeline, Transition, transitionDur } from "../kit/Transitions";
import { FONTS } from "../theme";
import { renderShot, ShotCtx } from "./shots";
import type { Episode, Overlay, Point, Shot, TransitionSpec } from "./types";

// The episode engine: Episode (plain data) -> timeline of kit shots.
//
// Timing: shot i starts at round(sum of previous seconds * fps), so the
// picture stays locked to a voiceover however many shots there are.
// Transitions are centred on the cut, so they never shift the sync.

export const FPS = 30;

const toTransition = (t: TransitionSpec | undefined, fps: number): Transition | undefined => {
  if (!t || t === "cut") return undefined;
  if (typeof t === "string") return { type: t };
  if (t.type === "cut") return undefined;
  return { type: t.type, dir: t.dir, at: t.at ? { x: t.at[0], y: t.at[1] } : undefined, dur: t.seconds ? Math.round(t.seconds * fps) : undefined };
};

export type Planned = { shot: Shot; start: number; dur: number; pre: number; post: number; tin?: Transition };

export const planEpisode = (ep: Episode, fps = FPS): Planned[] => {
  let acc = 0;
  const starts = ep.shots.map((s) => {
    const a = Math.round(acc * fps);
    acc += s.seconds;
    return a;
  });
  const total = Math.round(acc * fps);
  const plan = ep.shots.map((shot, i) => {
    const start = starts[i];
    const dur = (i + 1 < starts.length ? starts[i + 1] : total) - start;
    // a memory that continues a desk push-in must be a straight cut
    const prev = ep.shots[i - 1];
    const forcedCut = shot.kind === "memory" && prev?.kind === "desk" && prev.pushIntoPhoto;
    let tin = forcedCut ? undefined : toTransition(shot.in, fps);
    if (tin && i > 0) {
      const prevDur = Math.round(ep.shots[i - 1].seconds * fps);
      const cap = Math.floor(Math.min(prevDur, dur) * 0.6);
      const d = transitionDur(tin);
      if (d > cap) tin = { ...tin, dur: Math.max(4, cap) };
    }
    if (i === 0) tin = undefined;
    return { shot, start, dur, pre: tin ? Math.floor(transitionDur(tin) / 2) : 0, post: 0, tin };
  });
  plan.forEach((p, i) => {
    const next = plan[i + 1];
    p.post = next?.tin ? Math.ceil(transitionDur(next.tin) / 2) : 0;
  });
  return plan;
};

export const episodeDuration = (ep: Episode, fps = FPS) => Math.max(1, Math.round(ep.shots.reduce((a, s) => a + s.seconds, 0) * fps));

// ------------------------------------------------------------------ overlays
const CORNERS = ["bl", "br", "tr"] as const;

const OverlayLayer: React.FC<{ overlays: Overlay[]; subject: { x: number; y: number }; pre: number; fps: number }> = ({ overlays, subject, pre, fps }) => {
  const pt = (p: Point | undefined, d: [number, number]): { x: number; y: number } => (p === undefined ? { x: d[0], y: d[1] } : p === "subject" ? subject : { x: p[0], y: p[1] });
  const at = (t: number | undefined, dflt: number) => Math.round(pre + (t ?? dflt) * fps);
  const labelSide = subject.x > 960 ? 220 : 1240;
  return (
    <>
      {overlays.map((o, i) => {
        switch (o.type) {
          case "label": {
            const pos = o.at ?? [labelSide, 190];
            const tos = o.to === undefined ? [subject] : Array.isArray(o.to) && typeof o.to[0] !== "number" ? (o.to as Point[]).map((p) => pt(p, [subject.x, subject.y])) : [pt(o.to as Point, [subject.x, subject.y])];
            return <LabelArrow key={i} title={o.title.toUpperCase()} subtitle={o.subtitle} x={pos[0]} y={pos[1]} targets={tos} delay={at(o.t, 0.5)} size={o.size ?? 80} />;
          }
          case "age":
            return <AgeTag key={i} text={o.text.toUpperCase()} x={o.at?.[0] ?? 960} y={o.at?.[1] ?? 170} delay={at(o.t, 0.3)} />;
          case "location":
            return <LocationStamp key={i} parts={o.parts} delay={at(o.t, 0.3)} />;
          case "bubble": {
            const tail = pt(o.tail, [subject.x, subject.y + 60]);
            const pos = o.at ?? [Math.max(320, Math.min(1600, tail.x + (tail.x > 960 ? -300 : 300))), Math.max(240, tail.y - 70)];
            return <SpeechBubble key={i} text={o.text} x={pos[0]} y={pos[1]} tailTo={tail} delay={at(o.t, 0.3)} size={o.size} />;
          }
          case "impact": {
            const p = pt(o.at, [subject.x + 200, subject.y]);
            return (
              <Sequence key={i} from={at(o.t, 0.5) - 2} durationInFrames={14} layout="none">
                <ImpactStar x={p.x} y={p.y} r={o.size ?? 95} />
              </Sequence>
            );
          }
          case "anger": {
            const p = pt(o.at, [subject.x + 220, subject.y - 120]);
            return <AngerMark key={i} x={p.x} y={p.y} size={o.size ?? 110} delay={at(o.t, 0.5)} />;
          }
          case "caption":
            return <Caption key={i} text={o.text} delay={at(o.t, 0)} />;
        }
        return null;
      })}
    </>
  );
};

const Caption: React.FC<{ text: string; delay?: number }> = ({ text, delay = 0 }) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame - delay, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 70, pointerEvents: "none" }}>
      <div
        style={{
          opacity: o,
          maxWidth: 1500,
          textAlign: "center",
          fontFamily: FONTS.label,
          fontWeight: 900,
          fontSize: 50,
          lineHeight: 1.2,
          color: "#fff",
          textShadow: "0 4px 0 rgba(20,12,8,0.9), 0 0 18px rgba(0,0,0,0.6)",
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ build
const buildShots = (ep: Episode, fps: number): ShotSpec[] => {
  const plan = planEpisode(ep, fps);
  return plan.map((p, i) => {
    const prev = plan[i - 1];
    const ctx: ShotCtx = {
      cast: ep.cast,
      fps,
      dur: p.dur,
      pre: p.pre,
      L: p.pre + p.dur + p.post,
      index: i,
      prev: prev ? { shot: prev.shot, dur: prev.dur, pre: prev.pre } : undefined,
    };
    const name = `${String(i + 1).padStart(2, "0")}-${p.shot.kind}`;
    return {
      name,
      dur: p.dur,
      in: p.tin,
      render: () => {
        const r = renderShot(p.shot, ctx);
        const textCard = p.shot.kind === "chapter" || p.shot.kind === "title" || p.shot.kind === "endCard" || p.shot.kind === "bigNumber";
        return (
          <>
            {r.node}
            <OverlayLayer overlays={p.shot.overlays ?? []} subject={r.subject} pre={p.pre} fps={fps} />
            {ep.captions && p.shot.line && !textCard ? <Caption text={p.shot.line} delay={p.pre} /> : null}
            {ep.handle && p.shot.kind !== "chapter" ? <Watermark handle={ep.handle} corner={CORNERS[i % 3]} /> : null}
          </>
        );
      },
    };
  });
};

const Sound: React.FC<{ ep: Episode; fps: number }> = ({ ep, fps }) => {
  const { durationInFrames } = useVideoConfig();
  const plan = planEpisode(ep, fps);
  const musicVol = ep.music?.volume ?? (ep.voiceover ? 0.14 : 0.35);
  return (
    <>
      {ep.voiceover ? <Audio src={staticFile(ep.voiceover)} /> : null}
      {ep.music ? (
        <Audio
          src={staticFile(ep.music.src)}
          loop
          volume={(f) => musicVol * interpolate(f, [0, 20, durationInFrames - 45, durationInFrames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        />
      ) : null}
      {plan.flatMap((p, i) =>
        (p.shot.sfx ?? []).map((s, j) => (
          <Sequence key={`${i}-${j}`} from={p.start + Math.round((s.t ?? 0) * fps)} layout="none">
            <Audio src={staticFile(s.src)} volume={s.volume ?? 0.6} />
          </Sequence>
        )),
      )}
    </>
  );
};

export const EpisodeVideo: React.FC<{ episode: Episode }> = ({ episode }) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Timeline shots={buildShots(episode, fps)} />
      <Grain opacity={episode.grain ?? 0.045} />
      <Sound ep={episode} fps={fps} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ contact sheet
// One still with the middle frame of every shot, numbered, for fast review:
//   npx remotion still src/index.ts <id>-sheet out/<id>-sheet.png
export const SHEET_COLS = 5;
export const sheetSize = (ep: Episode) => ({ width: SHEET_COLS * 384, height: Math.ceil(ep.shots.length / SHEET_COLS) * 246 });

export const EpisodeSheet: React.FC<{ episode: Episode }> = ({ episode }) => {
  const plan = planEpisode(episode, FPS);
  const shots = buildShots(episode, FPS);
  return (
    <AbsoluteFill style={{ background: "#111" }}>
      {plan.map((p, i) => {
        const col = i % SHEET_COLS;
        const row = Math.floor(i / SHEET_COLS);
        return (
          <div key={i} style={{ position: "absolute", left: col * 384, top: row * 246, width: 384, height: 246, overflow: "hidden" }}>
            <div style={{ position: "absolute", left: 0, top: 0, width: 1920, height: 1080, transform: "scale(0.2)", transformOrigin: "0 0", overflow: "hidden" }}>
              <Freeze frame={p.start + Math.floor(p.dur * 0.6)}>
                <Timeline shots={shots} />
              </Freeze>
            </div>
            <div style={{ position: "absolute", left: 0, top: 216, width: 384, height: 30, background: "#111", color: "#ddd", fontFamily: "monospace", fontSize: 15, padding: "6px 8px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {i + 1}. {p.shot.kind} · {(p.start / FPS).toFixed(1)}s · {p.shot.line ?? ""}
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
