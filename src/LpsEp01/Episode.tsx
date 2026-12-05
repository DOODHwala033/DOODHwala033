import "@fontsource/montserrat/800.css";
import "@fontsource/inter/800.css";
import { ThreeCanvas } from "@remotion/three";
import { Audio } from "@remotion/media";
import { AbsoluteFill, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { z } from "zod";
import { CamRig2 } from "../InkMan/ep/stage";
import { LpsCharacter, type Prop } from "../Lps/Character";
import { LOOKS, type Expr, type Look, type Pose } from "../Lps/design";
import { LpsLights } from "../Lps/Lights";
import { blinkLid, ease, samplePose, sampleExpr, withLife, type Key } from "../LpsEp02/motion";
import { partWorld } from "../LpsEp02/fk";
import { makeScreens } from "../LpsEp02/screens";
import { Overlays } from "./overlays";
import { ANCHORS, SET_LIGHT, SET_VIEWS } from "./sets";
import { SHOTS, type Shot } from "./storyboard";
import { END, FPS, SHOT_FRAMES, WORDS } from "./timing";

export const LPS01_DURATION = END;
export const LPS01_FPS = FPS;
export const lps01Schema = z.object({ audioFile: z.string() });

// ---------------------------------------------------------------- cast looks
const LOOK: Record<string, Look> = {
  ...LOOKS,
  agentA: { ...LOOKS.fbi, id: "fbi", top: "#EDEFF2", top2: "#EDEFF2", sleeve: "#EDEFF2", pants: "#2B3240", tie: "#1E2A44", skin: "#E9C29C", hair: "#2B211B" },
  agentB: { ...LOOKS.fbi, id: "fbi", top: "#6A6F78", top2: "#E8E8E4", sleeve: "#6A6F78", pants: "#6A6F78", tie: "#7A1F2B", skin: "#C99A78" },
  student: { ...LOOKS.student, hairStyle: "short" },
  anchor: { ...LOOKS.fbi, id: "fbi", top: "#6E1F2E", top2: "#F2E6E0", sleeve: "#6E1F2E", pants: "#2A2A2A", tie: undefined, hair: "#5A3A22", brow: "#5A3A22", skin: "#F0CDB0", height: 1.7 },
} as Record<string, Look>;

// ---------------------------------------------------------------- per-shot fixes (authoring layer over the storyboard)
const SET_OVERRIDE: Record<string, string> = {};
const CAM_FIX: Record<string, Partial<Shot["cam"]>> = {
  S08: { target: "agentA.chest" },
  S09: { target: "shika.hips" },
  S11: { dist: 2.0, lens: 35, el: 14 },
  S21: { dist: 0.9, lens: 35 },
  S22: { dist: 1.7, lens: 50, el: 6, az: 12 },
  S28: { az: 140, el: 8, dist: 2.6 },
  S31: { az: 155, el: 5, dist: 2.7 },
  S34: { target: "redjohn.chest", az: 0, el: -4, dist: 3.3 },
  S38: { target: "redjohn.chest", az: 15, el: 18, dist: 6.5, move: { push: 0.06 } },
};
// walking direction fixes (the arrested pair walk away from the building, toward the cars)
const YAW_FIX: Record<string, number> = { S38: 0 };
const KEY_FIX: Record<string, Record<string, Key[]>> = {};
// seated characters face the way their seat faces (the set layout wins over storyboard yaws)
const SEATS = new Set(["darkroom.chair", "student.chair", "car.driver", "cbi.desk2", "cbi.desk5", "studio.guest", "studio.host", "room.bed_edge", "room.wall_sit"]);
let CUR_SHOT = "";
const yawOf = (c: { at: string; yaw: number }) => (YAW_FIX[CUR_SHOT] ?? (SEATS.has(c.at) ? (ANCHORS[c.at]?.yaw ?? c.yaw) : c.yaw));
const isLying = (pose: string) => pose.startsWith("lie_");
// extra cast the storyboard implies but doesn't list
const EXTRA_CAST: Record<string, Shot["cast"]> = {
  S38: [{ c: "cop", at: "office.lot_b", yaw: 180, keys: [[0, "walk_a", "neutral"]] }],
};
// screens of the reused EP02 sets: map our shots to the EP02 shot whose screen state we need
const SCREEN_AS: Record<string, string> = { S05: "E05", S30: "E24", S18: "E17" };
const propsFor = (shot: string, c: string, lf: number, len: number, pose: string): { L?: Prop; R?: Prop } => {
  if (c === "redjohn" && (shot === "S02" || shot === "S31")) return { L: "bucket", R: "brush" };
  if (c === "redjohn" && shot === "S30" && lf > len * 0.45) return { R: "phone" };
  if (c === "follower" && shot === "S28") return { R: "brush" };
  if (pose === "sit_desk_phone" || pose === "phone_type") return { R: "phone" };
  return {};
};

// shot-specific acting on top of the keyed poses (all pure functions of the local frame)
type Act = { pose?: Partial<Pose>; expr?: Partial<Expr>; move?: number };
const act = (shot: string, c: string, lf: number, len: number, base: Pose): Act => {
  const tapL = Math.max(0, Math.sin((lf / 6) * Math.PI)) * 0.06;
  const tapR = Math.max(0, -Math.sin((lf / 6) * Math.PI)) * 0.06;
  const typing = (): Partial<Pose> => ({
    armL: { ...base.armL, elbow: base.armL.elbow + tapL, wrist: -tapL * 2 },
    armR: { ...base.armR, elbow: base.armR.elbow + tapR, wrist: -tapR * 2 },
  });
  if (c === "shika") {
    if (shot === "S01") return { expr: { gaze: lf < 14 ? [-0.4, 0] : [0, 0] } };
    if (shot === "S10") return { expr: { gaze: [0.5 * Math.sin(lf / 20), -0.2] } };
    if (shot === "S27") return { pose: { armR: { ...base.armR, thumb: (base.armR.thumb ?? 0) + (lf > 6 && lf < 16 ? 0.7 * Math.sin(((lf - 6) / 10) * Math.PI) : 0) } } };
  }
  if (c === "redjohn") {
    if (shot === "S02") return { pose: { headYaw: 0.28 * ease((lf - 6) / 22) } };
    if (shot === "S18") return { pose: { armL: { ...base.armL, curl: 0.6 + 0.4 * ease(lf / 14) }, armR: { ...base.armR, curl: 0.6 + 0.4 * ease((lf - 3) / 14) } } };
    if (shot === "S32") return { move: (lf / 16) * 0.55 - 0.6 };
  }
  if (c === "follower") {
    if (shot === "S23") return { move: Math.min(lf, len) / 18 * 0.3 - 0.4 };
    if (shot === "S24") return { pose: { headYaw: Math.sin(lf / 8) * 0.35 } };
    if (shot === "S26") return { pose: lf % 6 === 0 ? { armR: { ...base.armR, wrist: 0.06 } } : {} };
    if (shot === "S29") return { pose: { armR: { ...base.armR, wrist: Math.sin(lf * 1.9) * 0.05 } } };
  }
  if ((c === "agentA" || c === "agentB") && (shot === "S03" || shot === "S06")) return { pose: typing() };
  if (c === "agentA" && shot === "S07") return { pose: { armR: { ...base.armR, wrist: Math.sin(lf * 1.9) * 0.05 } } };
  if (shot === "S38") return { move: (lf / 16) * 0.45 - 0.6 };
  return {};
};

// ---------------------------------------------------------------- camera + targets
const rotY = (v: [number, number, number], yawDeg: number): [number, number, number] => {
  const a = (yawDeg * Math.PI) / 180;
  return [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
};
const fovOf = (lens: number) => (2 * Math.atan(36 / (2 * lens)) * 180) / Math.PI;

const camFor = (s: Shot, lf: number, len: number) => {
  const cam = { ...s.cam, ...(CAM_FIX[s.id] ?? {}) };
  const [who, part] = cam.target.split(".");
  let T: [number, number, number];
  let yaw: number;
  const castMember = s.cast.find((c) => c.c === who);
  if (castMember && LOOK[who]) {
    const a = ANCHORS[castMember.at];
    // aim at the real body part, sampled at the middle of the shot (stable framing)
    const keys = (KEY_FIX[s.id]?.[who] ?? castMember.keys) as Key[];
    const mid = samplePose(keys, len * 0.5, len / (s.dur * FPS));
    const pose0 = keys[0][1];
    if (isLying(pose0)) {
      // FK upright at the origin, then lay the body on its back (head toward -Z), then yaw + anchor
      const q = partWorld(mid, LOOK[who], [0, 0, 0], 0, part);
      const lyingP: [number, number, number] = [q[0], q[2] + 0.13, -q[1]];
      const r = rotY(lyingP, yawOf(castMember));
      T = [a.p[0] + r[0], r[1], a.p[2] + r[2]];
    } else {
      T = partWorld(mid, LOOK[who], a.p, yawOf(castMember), part);
    }
    yaw = yawOf(castMember);
  } else {
    const a = ANCHORS[cam.target] ?? { p: [0, 1, 0] as [number, number, number], yaw: 0 };
    T = a.p;
    yaw = a.yaw;
  }
  const k = ease(lf / Math.max(1, len - 1));
  const mv = cam.move;
  const az = cam.az + (mv.orbit ?? 0) * k;
  const dist = cam.dist * (1 - (mv.push ?? 0) * k);
  const el = (Math.min(cam.el, 89) * Math.PI) / 180;
  const dir = rotY([0, 0, 1], yaw + az);
  const p: [number, number, number] = [T[0] + dir[0] * dist * Math.cos(el), T[1] + dist * Math.sin(el) + (mv.crane ?? 0) * k, T[2] + dir[2] * dist * Math.cos(el)];
  const panK = Math.tan(((mv.pan ?? 0) * Math.PI * k) / 180) * dist;
  const right = rotY([1, 0, 0], yaw + az);
  const t: [number, number, number] = [T[0] + right[0] * panK, T[1], T[2] + right[2] * panK];
  // top-down: nudge so lookAt never degenerates
  if (cam.el >= 80) p[2] += 0.001;
  return { p, t, fov: fovOf(cam.lens) };
};

// ---------------------------------------------------------------- captions (yellow, lowercase, accumulate 1-3 words)
type Chunk = { words: { w: string; s: number }[]; from: number; to: number; hook: boolean };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Chunk | null = null;
  WORDS.forEach((w, i) => {
    const prev = WORDS[i - 1];
    const brk = !cur || cur.words.length >= 3 || /[,.:?!]$/.test(prev?.w ?? "") || w.s - (prev?.e ?? 0) > 0.25;
    if (brk) {
      cur = { words: [], from: Math.round(w.s * FPS) - 1, to: 0, hook: i < 8 };
      out.push(cur);
    }
    cur!.words.push({ w: w.w.replace(/[,.:]+$/, "").toLowerCase(), s: w.s });
  });
  out.forEach((c, i) => (c.to = i + 1 < out.length ? out[i + 1].from : Math.round((WORDS[WORDS.length - 1].e + 0.4) * FPS)));
  return out;
})();
const Caption: React.FC<{ f: number; h: number }> = ({ f, h }) => {
  const ci = CHUNKS.findIndex((x) => f >= x.from && f < x.to);
  if (ci < 0) return null;
  const t = f / FPS;
  let c = CHUNKS[ci];
  let shown = c.words.filter((w) => w.s <= t + 0.02);
  // no blank frame between chunks: hold the previous chunk until the next word lands
  if (!shown.length && ci > 0) {
    c = CHUNKS[ci - 1];
    shown = c.words;
  }
  if (!shown.length) return null;
  const pop = Math.min(1, (f - Math.round(shown[shown.length - 1].s * FPS) + 1) / 4);
  return (
    <div style={{ position: "absolute", left: 30, right: 30, top: (c.hook ? 0.47 : 0.65) * h, textAlign: "center" }}>
      <span
        style={{
          fontFamily: "Montserrat", fontWeight: 800, fontSize: 88, lineHeight: 1.05, color: "#FFE45C",
          WebkitTextStroke: "13px #000", paintOrder: "stroke fill", textShadow: "0 6px 16px rgba(0,0,0,0.45)",
          display: "inline-block", transform: `scale(${0.9 + 0.1 * pop})`,
        }}
      >
        {shown.map((w) => w.w).join(" ")}
      </span>
    </div>
  );
};

// ---------------------------------------------------------------- composition
export const LpsEp01: React.FC<z.infer<typeof lps01Schema>> = ({ audioFile }) => {
  const f = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const s = SHOTS.find((x) => f >= SHOT_FRAMES[x.id][0] && f < SHOT_FRAMES[x.id][1]) ?? SHOTS[SHOTS.length - 1];
  CUR_SHOT = s.id;
  const [f0, f1] = SHOT_FRAMES[s.id];
  const lf = f - f0;
  const len = f1 - f0;
  const scale = len / (s.dur * FPS);
  const setId = SET_OVERRIDE[s.id] ?? s.set;
  const SetView = SET_VIEWS[setId];
  const light0 = SET_LIGHT[setId];
  // per-shot grades: dawn sky on the motel exterior, sky gradient on the roof
  const light =
    s.id === "S32"
      ? { ...light0, k: 0.95, bg: "linear-gradient(180deg, #FF8A4A 0%, #FFC890 55%, #F6E0B8 100%)", fill: 0.3 }
      : setId === "rooftop"
        ? { ...light0, bg: "linear-gradient(180deg, #5E9EE0 0%, #A8CFF2 55%, #DDEBF8 100%)" }
        : s.id === "S39"
          ? { ...light0, k: 1.4, fill: 2.2, rim: "#FF5A6A", bg: "#4A5A7A" }
        : setId === "motel_room" && ["S33", "S34", "S35", "S36", "S37"].includes(s.id)
          ? { ...light0, k: 0.8, rim: "#FFB070", fill: 0.6 }
          : light0;
  const cam = camFor(s, lf, len);
  const screens = makeScreens(SCREEN_AS[s.id] ?? s.id, lf, len);
  const sepia = s.id === "S31";
  return (
    <AbsoluteFill style={{ background: light.bg, filter: sepia ? "sepia(0.85) contrast(1.05) brightness(1.05)" : undefined }}>
      <ThreeCanvas width={width} height={height} shadows gl={{ alpha: true }}>
        <CamRig2 cam={cam} shake={0} t={0} />
        <LpsLights k={light.k} rim={light.rim} />
        {/* shadow fill for the dark sets: lifts blacks to the reference's p5 (~L* 12) */}
        {light.fill ? <ambientLight intensity={light.fill} color="#B8C4E0" /> : null}
        <SetView f={f} shot={s.id} lf={lf} len={len} screens={screens} />
        {[...s.cast, ...(EXTRA_CAST[s.id] ?? [])].map((c, i) => {
          const look = LOOK[c.c];
          if (!look) return null;
          const keys = (KEY_FIX[s.id]?.[c.c] ?? c.keys) as Key[];
          let pose = samplePose(keys, lf, scale);
          const a = act(s.id, c.c, lf, len, pose);
          pose = { ...pose, ...(a.pose ?? {}) };
          const isL = c.c === "lawl";
          pose = withLife(pose, f, i + c.c.length, isL || c.c === "redjohn" || (s.id === "S26" && c.c === "follower") || isLying(keys[0][1]));
          let expr: Expr = { ...sampleExpr(keys, lf, scale), ...(a.expr ?? {}) };
          if (!isL && !look.silhouette) {
            const b = blinkLid(f, i * 3 + c.c.length);
            expr = { ...expr, lidL: Math.max(expr.lidL ?? 0, b), lidR: Math.max(expr.lidR ?? 0, b) };
          }
          const an = ANCHORS[c.at] ?? { p: [0, 0, 0], yaw: 0 };
          const cy = yawOf(c);
          const fwd = rotY([0, 0, a.move ?? 0], cy);
          const curPose = keys.filter(([k]) => k * scale <= lf).pop()?.[1] ?? keys[0][1];
          const lying = isLying(keys[0][1]);
          return (
            <group key={c.c} position={[an.p[0] + fwd[0], 0, an.p[2] + fwd[2]]} rotation={[0, (cy * Math.PI) / 180, 0]}>
              <group position={[0, lying ? 0.13 : 0, 0]} rotation={[lying ? -Math.PI / 2 : 0, 0, 0]}>
                <LpsCharacter look={look} pose={pose} expr={expr} masked={keys.some(([, , e]) => e === "masked")} props={propsFor(s.id, c.c, lf, len, curPose)} />
              </group>
            </group>
          );
        })}
      </ThreeCanvas>
      <Overlays shot={s.id} lf={lf} len={len} w={width} h={height} />
      <Caption f={f} h={height} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.22) 100%)", pointerEvents: "none" }} />
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};
