import type { Cam } from "../InkMan/ep/stage";
import type { V3 } from "../Ep42/physics";
import { BACK, CLAP, decay, easeOut, HIT_WALL, LADDER, MELODY, ramp, S, smooth, STAMP, TAPS, TONE_PERIOD } from "./beats";
import { ADD, alivePov, camBasis, Dot, drift, GOLD, HandPose, handKeys, lerpV, look, mirror, PovArms, RingOnce, toCamHand, useCanvasTex } from "./kit";
import { COVER_EAR, POV_FOV } from "./scenes1";
import { CorridorSet, DeskSet, SCREEN, WALL_Z } from "./sets";

// ================================================================ beat 5: THE MATH
const EYE: V3 = [0, 1.62, 0];
export const mathCam = (f: number): Cam => {
  const t = f / 30;
  const pitch = -0.14 + smooth(ramp(f, CLAP - 4, 16)) * 0.12;
  const zoom = smooth(ramp(f, STAMP - 6, 40));
  const sh = decay(f, CLAP, 8) * 0.008;
  const p: V3 = [Math.sin(f * 3.3) * sh, EYE[1], EYE[2]];
  return alivePov({ p, t: look(p, 0, pitch), fov: POV_FOV - zoom * 16 }, t, 0.6);
};
export const mathHands = (f: number) => {
  const t = f / 30;
  const apart: HandPose = { at: [0.17, -0.18, -0.48], palm: [-1, 0.05, -0.1], dir: [-0.1, 0.75, -1], curl: 0.08, thumb: 0.1, spread: 0.12 };
  const met: HandPose = { at: [0.036, -0.14, -0.52], palm: [-1, 0, 0], dir: [0, 0.8, -1], curl: 0.05, thumb: 0.05 };
  const after: HandPose = { at: [0.1, -0.22, -0.46], palm: [-0.7, -0.5, -0.2], dir: [0, 0.5, -1], curl: 0.3 };
  const h = handKeys(f, [
    [S[4] - 4, { ...apart, at: [0.18, -0.32, -0.42] }],
    [CLAP - 6, apart],
    [CLAP, met],
    [CLAP + 5, { ...met, at: [0.05, -0.145, -0.52] }],
    [CLAP + 30, after],
    [STAMP + 20, { ...after, at: [0.11, -0.32, -0.42] }],
  ]);
  return { l: drift(mirror(h), t, 1.7, 0.6), r: drift(h, t, 0.3, 0.6) };
};
// the pulse front: a glowing frame that hugs the corridor walls
const Front: React.FC<{ z: number; o: number }> = ({ z, o }) => {
  if (o <= 0) return null;
  const W = 2.3;
  const H = 2.7;
  const bars: [V3, V3][] = [
    [[0, 0.02, z], [W, 0.03, 0.03]],
    [[0, H + 0.03, z], [W, 0.03, 0.03]],
    [[-W / 2, H / 2, z], [0.03, H, 0.03]],
    [[W / 2, H / 2, z], [0.03, H, 0.03]],
  ];
  return (
    <group>
      {bars.map(([p, s], i) => (
        <mesh key={i} position={p}>
          <boxGeometry args={s} />
          <meshBasicMaterial color={GOLD} opacity={o} {...ADD} />
        </mesh>
      ))}
      <mesh position={[0, H / 2, z]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color={GOLD} opacity={o * 0.07} {...ADD} side={2} />
      </mesh>
      <pointLight position={[0, 1.4, z + 0.3]} intensity={6 * o} distance={3.5} color={GOLD} />
    </group>
  );
};
// sonar mapping: every edge the pulse has passed turns into golden wireframe
const Wire: React.FC<{ reach: number; wall: number }> = ({ reach, wall }) => {
  const W = 2.36;
  const H = 2.78;
  const L = Math.min(9.95, reach);
  const line = (p: V3, s: V3, o: number, k: string) => (
    <mesh key={k} position={p}>
      <boxGeometry args={s} />
      <meshBasicMaterial color={GOLD} opacity={o} {...ADD} />
    </mesh>
  );
  const out: React.ReactNode[] = [];
  if (L > 0.3) {
    for (const [x, y] of [
      [-W / 2, 0.01],
      [W / 2, 0.01],
      [-W / 2, H],
      [W / 2, H],
    ] as [number, number][])
      out.push(line([x, y, -L / 2 - 0.3], [0.018, 0.018, L], 0.75, `e${x}${y}`));
    for (let z = 1; z < L; z += 1) {
      out.push(line([0, 0.01, -z - 0.3], [W, 0.012, 0.012], 0.35, `f${z}`));
      out.push(line([-W / 2, H / 2, -z - 0.3], [0.012, H, 0.012], 0.3, `l${z}`));
      out.push(line([W / 2, H / 2, -z - 0.3], [0.012, H, 0.012], 0.3, `r${z}`));
    }
  }
  if (wall > 0) {
    const z = WALL_Z + 0.04;
    const o = wall;
    out.push(line([0, 0.02, z], [W, 0.03, 0.03], o, "w1"));
    out.push(line([0, H - 0.02, z], [W, 0.03, 0.03], o, "w2"));
    out.push(line([-W / 2 + 0.02, H / 2, z], [0.03, H, 0.03], o, "w3"));
    out.push(line([W / 2 - 0.02, H / 2, z], [0.03, H, 0.03], o, "w4"));
    // the door + exit sign, traced
    out.push(line([0, 2.0, z + 0.02], [0.94, 0.025, 0.025], o, "d1"));
    out.push(line([-0.47, 1.0, z + 0.02], [0.025, 2.0, 0.025], o, "d2"));
    out.push(line([0.47, 1.0, z + 0.02], [0.025, 2.0, 0.025], o, "d3"));
    out.push(line([0, 2.45, z + 0.03], [0.54, 0.2, 0.01], o * 0.25, "x1"));
    out.push(
      <mesh key="wf" position={[0, H / 2, z - 0.01]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial color={GOLD} opacity={o * 0.1} {...ADD} />
      </mesh>,
    );
  }
  return <group>{out}</group>;
};
export const MathBeat: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const hands = mathHands(f);
  const kOut = ramp(f, CLAP, HIT_WALL - CLAP);
  const kBack = ramp(f, HIT_WALL, BACK - HIT_WALL);
  const zOut = -0.5 - kOut * (9.95 - 0.5);
  const zBack = WALL_Z + kBack * 9.6;
  const wall = f >= HIT_WALL ? 0.4 + 0.6 * decay(f, HIT_WALL, 20) + (f >= STAMP ? 0.4 * decay(f, STAMP, 16) + 0.2 : 0) : 0;
  const b = camBasis(cam);
  const clapP: V3 = [b.p.x, b.p.y - 0.12, b.p.z - 0.42];
  return (
    <group>
      <CorridorSet lit={wall} />
      <Wire reach={f >= CLAP ? -zOut : 0} wall={Math.min(1, wall)} />
      <Front z={zOut} o={f >= CLAP && f < HIT_WALL ? 1 : 0} />
      <Front z={zBack} o={f >= HIT_WALL && f < BACK ? 0.45 * (1 - kBack * 0.6) : 0} />
      <RingOnce p={clapP} k={ramp(f, CLAP, 14)} size={0.9} o={1} />
      <RingOnce p={clapP} k={ramp(f, CLAP + 3, 18)} size={1.4} o={0.6} />
      {f >= BACK - 2 && f < BACK + 10 ? <Dot p={clapP} size={0.5 * (1 - ramp(f, BACK, 10))} o={0.9} /> : null}
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};
export const WALL_LABEL: V3 = [0, 1.55, WALL_Z];

// ================================================================ beat 6: THE IMPROVEMENT
const DEYE: V3 = [0, 1.25, 0.33];
const SCR_C: V3 = [SCREEN.p[0], SCREEN.p[1], SCREEN.p[2]];
const KEYS_C: V3 = [0.05, 0.79, -0.27];
export const trainCam = (f: number): Cam => {
  const t = f / 30;
  const lean = smooth(ramp(f, S[5], S[6] - S[5]));
  const p: V3 = [0, DEYE[1] - lean * 0.03, DEYE[2] - lean * 0.14];
  let glance = 0;
  for (const a of TAPS) glance = Math.max(glance, smooth(ramp(f, a - 8, 6)) * (1 - smooth(ramp(f, a + 6, 8))));
  const base = lerpV(SCR_C, [0, 0.98, -0.6], 0.55);
  const tt = lerpV(base, KEYS_C, glance * 0.45);
  return alivePov({ p, t: tt, fov: 58 }, t, 0.7);
};
export const trainHands = (f: number, cam: Cam) => {
  const t = f / 30;
  // typing pose authored on the keyboard (world space)
  const Y = 0.835;
  const keyR: HandPose = { at: [0.1, Y, -0.1], palm: [0, -1, -0.15], dir: [-0.05, -0.3, -1], fingers: [0.55, 0.5, 0.55, 0.6], thumb: 0.4 };
  const keyL: HandPose = { ...mirror(keyR), at: [-0.12, Y, -0.1] };
  let kr = keyR;
  for (const a of TAPS) {
    const k = f >= a - 3 && f < a + 5 ? Math.sin(((f - a + 3) / 8) * Math.PI) : 0;
    if (k > 0) kr = { ...keyR, at: [keyR.at[0], keyR.at[1] - k * 0.025, keyR.at[2]], fingers: [0.55 + k * 0.6, 0.5, 0.55, 0.6] };
  }
  const typeR = toCamHand(cam, { ...kr, at: [kr.at[0] + Math.sin(t * 1.7) * 0.004, kr.at[1], kr.at[2]] });
  const typeL = toCamHand(cam, { ...keyL, at: [keyL.at[0] + Math.sin(t * 1.3 + 1) * 0.004, keyL.at[1], keyL.at[2]] });
  // the headphones go on first: hands come down from the ears
  const r = handKeys(f, [
    [S[5] - 6, COVER_EAR],
    [S[5] + 4, COVER_EAR],
    [S[5] + 26, typeR],
  ]);
  const l = handKeys(f, [
    [S[5] - 6, mirror(COVER_EAR)],
    [S[5] + 6, mirror(COVER_EAR)],
    [S[5] + 30, typeL],
  ]);
  return { l: f >= S[5] + 30 ? typeL : l, r: f >= S[5] + 26 ? typeR : r };
};
// which tone is sounding (alternating L/R, one pair per question)
export const toneSide = (f: number): "L" | "R" | null => {
  if (f < S[5] + 30 || f >= MELODY) return null;
  for (const a of TAPS) if (f >= a - 2 && f < a + 14) return null;
  const k = Math.floor((f - S[5] - 30) / TONE_PERIOD);
  const inTone = (f - S[5] - 30) % TONE_PERIOD < TONE_PERIOD - 5;
  return inTone ? (k % 2 ? "R" : "L") : null;
};
export const centsAt = (f: number) => {
  let i = 0;
  for (const a of TAPS) if (f >= a + 4) i++;
  return { i, c: LADDER[Math.min(i, LADDER.length - 1)], done: i >= TAPS.length };
};
const Screen: React.FC<{ f: number }> = ({ f }) => {
  const { c: cv, g, t } = useCanvasTex(1024, 600);
  const side = toneSide(f);
  const { i, c, done } = centsAt(f);
  const last = TAPS.filter((a) => f >= a + 4).pop();
  const ok = last !== undefined && f < last + 22;
  g.clearRect(0, 0, 1024, 600);
  const grd = g.createLinearGradient(0, 0, 0, 600);
  grd.addColorStop(0, "#14204A");
  grd.addColorStop(1, "#0A1230");
  g.fillStyle = grd;
  g.fillRect(0, 0, 1024, 600);
  g.fillStyle = "rgba(255,255,255,0.55)";
  g.font = "800 30px Montserrat";
  g.textAlign = "left";
  g.fillText("EAR TRAINER · PITCH", 36, 52);
  g.textAlign = "right";
  g.fillText(`ROUND ${Math.min(i + 1, 3)}/3`, 988, 52);
  // the two tones
  (["L", "R"] as const).forEach((s, k) => {
    const x = k ? 640 : 64;
    const on = side === s;
    g.fillStyle = on ? "#FFC83A" : "rgba(255,255,255,0.08)";
    g.beginPath();
    g.roundRect(x, 90, 320, 150, 22);
    g.fill();
    g.fillStyle = on ? "#14204A" : "rgba(255,255,255,0.7)";
    g.textAlign = "center";
    g.font = "800 64px Montserrat";
    g.fillText(k ? "B" : "A", x + 160, 172);
    g.font = "800 26px Montserrat";
    g.fillText(k ? "RIGHT EAR ▶" : "◀ LEFT EAR", x + 160, 218);
    // waveform glyph
    g.strokeStyle = on ? "#14204A" : "rgba(255,255,255,0.35)";
    g.lineWidth = 4;
    g.beginPath();
    for (let u = 0; u <= 60; u++) {
      const xx = x + 40 + u * 4;
      const yy = 120 + Math.sin(u * (k ? 0.62 : 0.55) + f * 0.6) * (on ? 14 : 6);
      if (u === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  });
  g.fillStyle = "rgba(255,255,255,0.9)";
  g.textAlign = "center";
  g.font = "800 34px Montserrat";
  g.fillText(done ? "UNDER 5¢ — TRAINED" : "WHICH IS HIGHER?", 512, 300);
  // the cents ladder: 50¢ -> 20¢ -> 5¢
  LADDER.forEach((v, k) => {
    const x = 262 + k * 250;
    const cur = k === Math.min(i, 2);
    const passed = k < i;
    g.fillStyle = cur ? "#FFC83A" : passed ? "#3FD07A" : "rgba(255,255,255,0.18)";
    g.font = `800 ${cur ? 120 : 64}px Montserrat`;
    g.fillText(`${v}¢`, x, cur ? 450 : 430);
    if (k < 2) {
      g.fillStyle = "rgba(255,255,255,0.35)";
      g.font = "800 48px Montserrat";
      g.fillText("→", x + 125, 425);
    }
  });
  if (ok) {
    g.fillStyle = "#3FD07A";
    g.font = "800 44px Montserrat";
    g.fillText("✓ CORRECT", 512, 545);
  } else {
    g.fillStyle = "rgba(255,255,255,0.45)";
    g.font = "800 26px Montserrat";
    g.fillText("1 semitone = 100 cents", 512, 545);
  }
  void cv;
  t.needsUpdate = true;
  void c;
  return (
    <mesh position={[0, 0, 0.002]}>
      <planeGeometry args={[SCREEN.w, SCREEN.h]} />
      <meshBasicMaterial map={t} toneMapped={false} />
    </mesh>
  );
};
export const Train: React.FC<{ f: number; cam: Cam }> = ({ f, cam }) => {
  const hands = trainHands(f, cam);
  const side = toneSide(f);
  return (
    <group>
      <DeskSet screen={<Screen f={f} />} />
      {/* screen glow onto the desk + a pulse from the side that is sounding */}
      <pointLight position={[0, 1.15, -0.4]} intensity={1.5} distance={1.6} color="#7A9AFF" />
      {side ? <Dot p={[side === "L" ? -0.16 : 0.16, 1.21, SCREEN.p[2] + 0.02]} size={0.25} o={0.5} /> : null}
      {f >= MELODY
        ? [0, 1, 2, 3, 4].map((i) => (
            <RingOnce key={i} p={[-0.2 + i * 0.1, 1.1 + (i % 3) * 0.05 + easeOut(ramp(f, MELODY + i * 4, 30)) * 0.25, SCREEN.p[2] + 0.1]} k={ramp(f, MELODY + i * 4, 24)} size={0.18} o={0.9} />
          ))
        : null}
      <PovArms cam={cam} l={hands.l} r={hands.r} />
    </group>
  );
};
