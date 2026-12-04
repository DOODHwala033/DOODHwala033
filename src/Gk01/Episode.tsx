import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { z } from "zod";
import { project } from "../Ep45/fx";
import { Grain } from "../Ep46/hud";
import { actorAt, bubbleAt, camAt, DECK_P, hudAt, RIVER } from "./anim";
import {
  BUBBLE1,
  DIE_PULSES,
  END,
  FLICK,
  GLINT,
  INSERT,
  LINES_ON,
  LINK1_LAND,
  PEEK,
  POP_BLUFF,
  POP_RAISE,
  POP_SCARED,
  POP_TRAPPED,
  QMARK,
  ramp,
  RANGE_TAG,
  RIPPLE1,
  S,
  BLINDS_GO,
  POT_SLIDE,
  smooth,
  STAMP,
  TICK8,
  ZERO_LOST,
  decay,
} from "./beats";
import { HANDS, LOOKS, PINK } from "./cast";
import { Chibi } from "./chibi";
import { Bubble, Counter, Link, Pill, Ripple, Stamp } from "./elements";
import { GoldDust, Glint, PotBloom, SeatCards, Shockwave, TableProps } from "./props";
import { Caption } from "./caption";
import type { V3 } from "./physics";
import { Chair, headOf, SeatId, SEAT_DEG, seatPos, seatYaw, TABLE_Y as TY, toWorld } from "./stage";
import { World } from "./world";

export { DURATION as GK01_DURATION, FPS as GK01_FPS } from "./timing";
export const gk01Schema = z.object({ audioFile: z.string() });
const IDS = Object.keys(SEAT_DEG) as SeatId[];

// one seat: chair + chibi + the cards in front of / in the hands of the player
const Seat: React.FC<{ id: SeatId; f: number }> = ({ id, f }) => {
  const a = actorAt(id, f);
  const yaw = seatYaw(id);
  return (
    <group>
      <Chair p={seatPos(id, a.chair)} yaw={yaw} />
      <group position={seatPos(id, a.out)} rotation={[0, yaw, 0]}>
        <Chibi look={LOOKS[id]} pose={a.pose} expr={a.expr} f={f} />
        {id === "nendo" ? <SeatCards id={id} f={f} handL={a.pose.handL} handR={a.pose.handR} /> : null}
      </group>
      {id !== "nendo" ? (
        <group position={seatPos(id)} rotation={[0, yaw, 0]}>
          <SeatCards id={id} f={f} handL={a.pose.handL} handR={a.pose.handR} />
        </group>
      ) : null}
    </group>
  );
};

// world anchor above each head for the thought bubble
const bubbleAnchor = (id: SeatId, f: number): { b: V3; head: V3 } => {
  const a = actorAt(id, f);
  const stand = a.pose.stand ?? 0;
  const hd = headOf(id, 0, a.out);
  const head: V3 = [hd[0], hd[1] + stand * 0.19 + 0.12, hd[2]];
  return { b: [head[0], head[1] + 0.36, head[2]], head };
};
const SAIKI_HEAD: V3 = headOf("saiki");

export const Gk01: React.FC<z.infer<typeof gk01Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const { cam, blur, shake, whipBlur } = camAt(f);
  const sh = Math.min(S.length - 1, S.findIndex((s, i) => f >= s && (i === S.length - 1 || f < S[i + 1])));

  // ---------------------------------------------------------------- 3D
  const flick = f >= FLICK && f < FLICK + 5 ? [0.25, 0.1, 0.6, 0.2, 0.9][f - FLICK] : 1;
  const pool = sh === 4 ? smooth(ramp(f, TICK8 - 10, 20)) : sh === 5 ? 1 - smooth(ramp(f, S[6] - 20, 20)) : 0;
  const lamp = 1 - pool * 0.18 + decay(f, STAMP, 12) * 0.6;
  const dofFg = sh === 1 ? "saiki" : sh === 8 ? "board" : null;
  const seats = (filter: (id: SeatId) => boolean) => IDS.filter(filter).map((id) => <Seat key={id} id={id} f={f} />);
  const fx = (
    <>
      <Shockwave f={f} />
      <GoldDust f={f} />
      <PotBloom f={f} />
      {sh === 1 ? <Glint p={toWorld("saiki", [-0.16, 1.13, -0.02])} k={Math.sin(clampK((f - GLINT) / 10) * Math.PI)} size={0.16} color="#FFE6F2" /> : null}
      {f >= S[5] - 30 && f < S[7] ? <Glint p={[0.12, TY + 0.03, 0.46]} k={0.35 + 0.25 * Math.sin(f * 0.5)} size={0.07} color="#FFE8A0" /> : null}
      {pool > 0 ? <spotLight position={[-1.55, 2.0, 0]} target-position={[-1.7, 0.5, 0]} angle={0.32} penumbra={0.6} intensity={4.5 * pool} decay={0} color="#FFE6F0" /> : null}
    </>
  );
  let bg: React.ReactNode;
  let fg: React.ReactNode = null;
  if (dofFg === "saiki" && blur > 0.3) {
    fg = (
      <>
        {seats((id) => id === "saiki")}
        <TableProps f={f} only="saiki" />
      </>
    );
    bg = (
      <>
        {seats((id) => id !== "saiki")}
        <TableProps f={f} only="noSaiki" />
        {fx}
      </>
    );
  } else if (dofFg === "board" && blur > 0.3) {
    fg = <TableProps f={f} only="board" />;
    bg = (
      <>
        {seats(() => true)}
        <TableProps f={f} only="noBoard" />
        {fx}
      </>
    );
  } else {
    bg = (
      <>
        {seats(() => true)}
        <TableProps f={f} />
        {fx}
      </>
    );
  }
  const sat = sh === 8 ? 1 - 0.45 * smooth(ramp(f, S[8] + 20, 90)) * (0.85 + 0.15 * Math.sin(f * 0.12)) : 1;

  // ---------------------------------------------------------------- 2D anchored overlays
  const P = (w: V3) => project(cam, w);
  const [sx, sy] = P([SAIKI_HEAD[0], SAIKI_HEAD[1] + 0.05, SAIKI_HEAD[2]]);
  const bubbles: React.ReactNode[] = [];
  const links: React.ReactNode[] = [];
  const inInsert = f >= INSERT && f < S[12];
  const showBubbles = sh !== 7 && !inInsert;
  IDS.forEach((id) => {
    const bi = bubbleAt(id, f);
    if (!bi || !showBubbles) return;
    const { b, head } = bubbleAnchor(id, f);
    const [x0, y0, vis] = P(b);
    const [hx, hy, hvis] = P(head);
    if (!vis && !hvis) return;
    if (hx < -150 || hx > 1230 || hy > 2000) return;
    const dist = Math.hypot(b[0] - cam.p[0], b[1] - cam.p[1], b[2] - cam.p[2]);
    const size = Math.max(0.55, Math.min(1.6, 2.1 / dist)) * (1 + bi.out * 0.6);
    // keep every bubble on screen, below the HUD
    let y = Math.max(560 + 90 * size, y0);
    let x = Math.min(1080 - 130 * size, Math.max(130 * size, x0));
    if (hy - y < 150 * size) {
      x = Math.min(1080 - 130 * size, Math.max(130 * size, hx + (hx < 540 ? 1 : -1) * 270 * size));
      y = Math.max(560 + 90 * size, hy - 220 * size);
    }
    const hand = HANDS[id];
    const blurPx = sh === 1 ? 4 : sh === 4 && f < S[4] + 50 ? 0 : 0;
    bubbles.push(
      <div key={id} style={{ position: "absolute", inset: 0, filter: blurPx ? `blur(${blurPx}px)` : undefined, opacity: sh === 1 ? 0.55 + 0.45 * Math.abs(Math.sin(f * 0.4 + id.length)) : 1 }}>
        <Bubble x={x} y={y} hx={hx} hy={hy} state={bi.state} k={bi.k} f={f} cards={hand?.cards} word={hand?.word} col={hand?.col ?? PINK} size={size} pulse={bi.pulse} fill={bi.fill} seed={id.length} o={1 - bi.out} />
      </div>,
    );
    // short pink pulse bubble -> Saiki on each read (S3/S4), all lines at S5
    const popAt: Partial<Record<SeatId, number>> = { bluff: POP_BLUFF, scared: POP_SCARED, raise: POP_RAISE, trapped: POP_TRAPPED, call: PEEK };
    const at = popAt[id];
    if (at !== undefined && f >= at && f < at + 22) {
      const k = Math.min(1, (f - at) / 9);
      links.push(<Link key={`l${id}`} ax={x} ay={y} bx={sx} by={sy} k={k} f={f} o={1 - Math.max(0, (f - at - 12) / 10)} />);
    }
    if (sh === 4 && f >= LINES_ON && f < S[5] - 10 && id !== "nendo") {
      const k = Math.min(1, (f - LINES_ON) / 10);
      links.push(<Link key={`a${id}`} ax={x} ay={y} bx={sx} by={sy} k={k} f={f} width={3} amp={7} o={1 - Math.max(0, (f - (S[5] - 30)) / 20)} />);
    }
  });
  // S1: the psychic ripple, opponent -> Saiki
  if (sh === 0) {
    const { b } = bubbleAnchor("slowplay", f);
    const [x, y] = P(b);
    if (f >= RIPPLE1) links.push(<Link key="l1" ax={x} ay={y} bx={sx} by={sy} k={Math.min(1, (f - RIPPLE1) / (LINK1_LAND - RIPPLE1))} f={f} width={5} amp={14} o={1 - Math.max(0, (f - LINK1_LAND - 16) / 14)} />);
    links.push(<Ripple key="r1" x={x} y={y} k={(f - RIPPLE1) / 26} size={0.6} />);
    links.push(<Ripple key="r2" x={sx} y={sy} k={(f - LINK1_LAND) / 26} size={0.5} />);
    void BUBBLE1;
  }
  // S4: sharp white flash at the peek -> pink colour flood
  let peekFlash: React.ReactNode = null;
  if (sh === 3 && f >= PEEK && f < PEEK + 8) {
    const { b } = bubbleAnchor("call", f);
    const [x, y] = P(b);
    const k = (f - PEEK) / 8;
    peekFlash = (
      <div style={{ position: "absolute", left: x - 260, top: y - 260, width: 520, height: 520, borderRadius: "50%", background: `radial-gradient(circle, rgba(255,255,255,${1 - k}) 0%, rgba(255,140,200,${0.6 * (1 - k)}) 40%, rgba(255,111,181,0) 70%)` }} />
    );
  }
  // S9: pulses reach the deck's edge, and die
  if (sh === 8) {
    const [dx, dy] = P([DECK_P[0], TY + 0.04, DECK_P[2]]);
    for (let i = 0; i < 3; i++) {
      const at = DIE_PULSES + i * 16;
      if (f >= at && f < at + 24) links.push(<Link key={`d${i}`} ax={sx} ay={sy} bx={dx} by={dy} k={Math.min(1, (f - at) / 10)} dieAt={0.86} f={f} o={1 - Math.max(0, (f - at - 10) / 12)} />);
    }
  }
  // S9 phase b: question-mark reflection on the river card
  let qmark: React.ReactNode = null;
  if (sh === 8 && f >= QMARK) {
    const [qx, qy] = P([RIVER[0], TY + 0.003, RIVER[2]]);
    const k = smooth(ramp(f, QMARK, 14));
    qmark = (
      <div style={{ position: "absolute", left: qx, top: qy, transform: "translate(-50%,-55%) scaleY(0.62)", fontFamily: "Anton", fontSize: 260, color: `rgba(255,236,250,${0.42 * k * (0.8 + 0.2 * Math.sin(f * 0.3))})`, textShadow: `0 0 40px rgba(255,111,181,${0.6 * k})`, mixBlendMode: "screen" }}>?</div>
    );
  }
  // tags
  const tags: React.ReactNode[] = [];
  if (sh >= 0 && sh <= 1 && f >= RANGE_TAG) tags.push(<Pill key="rng" x={540} y={520} text="RANGE 200 m" col={PINK} k={Math.min(1, (f - RANGE_TAG) / 8) * (1 - smooth(ramp(f, S[2] - 10, 10)))} size={30} />);
  if (sh === 9 && f >= ZERO_LOST) {
    const [x, y] = P(toWorld("saiki", [0.0, TY + 0.05, 0.5]));
    tags.push(<Pill key="zl" x={x} y={y - 70} text="0 LOST" k={Math.min(1, (f - ZERO_LOST) / 7)} />);
  }
  if (sh === 10 && f >= BLINDS_GO + 4) {
    const [x, y] = P(toWorld("saiki", [0.2, TY + 0.15, 0.36]));
    tags.push(<Pill key="bl" x={x} y={y - 60} text="BLINDS −2" col="#FF4A4A" k={Math.min(1, (f - BLINDS_GO - 4) / 7) * (1 - smooth(ramp(f, POT_SLIDE + 10, 10)))} size={30} />);
  }

  // HUD
  const hud = hudAt(f);
  const vign = sh === 7 ? smooth(ramp(f, S[7] + 4, 20)) : sh === 8 ? 1 - smooth(ramp(f, S[8], 30)) : 0;
  const stampK = sh === 11 && f >= STAMP && f < INSERT ? (f - STAMP) / 30 : 0;
  const silence = sh === 5;

  return (
    <AbsoluteFill style={{ background: "#0C0810" }}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <filter id="whipGK" x="-5%" y="0" width="110%" height="100%">
            <feGaussianBlur stdDeviation={`${whipBlur} 0`} />
          </filter>
        </defs>
      </svg>
      <AbsoluteFill style={{ filter: whipBlur > 0.5 ? "url(#whipGK)" : undefined }}>
        <World cam={cam} t={t} shake={shake} w={1080} h={1920} lamp={lamp} flick={flick} blur={blur} bg={bg} fg={fg} filter={sat < 0.999 ? `saturate(${sat})` : undefined} fog={[7, 18]} />
        {links}
        {bubbles}
        {peekFlash}
        {qmark}
        {tags}
      </AbsoluteFill>
      {/* vignette tightens on the strain */}
      {vign > 0 ? <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) ${62 - vign * 26}%, rgba(0,0,0,${0.75 * vign}) 100%)` }} /> : null}
      <Stamp k={stampK} x={540} y={1000} />
      {stampK > 0 && f < STAMP + 4 ? <AbsoluteFill style={{ background: `rgba(255,230,160,${0.45 * (1 - (f - STAMP) / 4)})` }} /> : null}
      {/* HUD */}
      <Counter label="MINDS READ" sub="the 9th slot flickers" value={hud.mindsTxt} x={36} y={372} w={492} k={hud.k} slam={Math.max(hud.tickPulse * 0.5, hud.lockPulse)} stutter={hud.stutter} grey={hud.grey} f={f} />
      <Counter label="CARDS KNOWN" sub={hud.grey > 0.5 ? "frozen at the deck" : "hole cards"} value={hud.cardsTxt} x={552} y={372} w={492} k={hud.k} slam={Math.max(hud.slamCards, hud.tickPulse * 0.5)} stutter={hud.cardStutter} grey={hud.grey} f={f} />
      {!(sh === 11) && !silence ? <Caption f={f} /> : silence && f < S[6] - 20 ? <Caption f={f} /> : null}
      <Grain seed={(f % 6) + 1} o={0.05} />
      <Audio src={staticFile(audioFile)} />
      {f >= END ? null : null}
    </AbsoluteFill>
  );
};
const clampK = (k: number) => Math.min(1, Math.max(0, k));
