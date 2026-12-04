import { AdditiveBlending } from "three";
import { COMMIT_IDS, dealt, DECK_P, EDGE_CHIP, POT, RIVER, ROLL_FROM, ROLL_TO, saikiCards, saikiChipZ, callLift } from "./anim";
import { ACES_SLIDE, BLINDS_GO, CHIP_ROLL, COMMIT, DOLLY, HIS_PUSH, POP_BLUFF, POT_SLIDE, ramp, S, smooth, STAMP, WOBBLE, WOBBLE_T } from "./beats";
import { BOARD } from "./cast";
import { bounceY, clamp01, edgeWobble, lerp, lerp3, pushSlide, rand, rollingChip, slide, tumble, type V3 } from "./physics";
import { Card, Chip, CHIP_H, CHIP_R, Deck, glowTex, SeatId, TABLE_Y as TY, toWorld } from "./stage";

// ============================================================ chips & cards on the felt
// S12: every chip on the table hops when the stamp lands (delay grows with
// distance from the impact; restitution bounces; a little tumble).
const hop = (f: number, p: V3, i: number): { y: number; rx: number; rz: number } => {
  if (f < STAMP || f >= S[12]) return { y: 0, rx: 0, rz: 0 };
  const d = Math.hypot(p[0] + 0.1, p[2]);
  const at = STAMP + d * 5;
  const v0 = Math.max(0.35, 1.15 - d * 0.42) * (0.8 + rand(i) * 0.4);
  const y = bounceY(f, at, v0, 0.38);
  const tm = tumble(f, at, (rand(i + 7) - 0.5) * 9, 0.6);
  const settle = f > at + 30 ? 0 : 1;
  return { y, rx: tm * settle * 0.6, rz: tm * 0.4 * settle };
};
const HopChip: React.FC<{ f: number; p: V3; col: string; i: number; spin?: number }> = ({ f, p, col, i, spin = 0 }) => {
  const hp = hop(f, p, i);
  return <Chip p={[p[0], p[1] + CHIP_H / 2 + hp.y, p[2]]} col={col} rot={[hp.rx, spin + rand(i + 3) * 6, hp.rz]} />;
};
const HopStack: React.FC<{ f: number; p: V3; n: number; col: string | string[]; seed: number }> = ({ f, p, n, col, seed }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const c = Array.isArray(col) ? col[i % col.length] : col;
      const q: V3 = [p[0] + (rand(seed + i) - 0.5) * 0.004, p[1] + i * CHIP_H, p[2] + (rand(seed + i + 50) - 0.5) * 0.004];
      return <HopChip key={i} f={f} p={q} col={c} i={seed * 31 + i} />;
    })}
  </>
);

// seat stacks (local) : [x, z, n, colour]
const STACKS: Partial<Record<SeatId, [number, number, number, string][]>> = {
  saiki: [
    [0.2, 0.36, 14, "black"],
    [0.28, 0.42, 12, "purple"],
    [0.13, 0.45, 10, "red"],
    [-0.13, 0.42, 9, "blue"],
  ],
  slowplay: [[0.18, 0.36, 9, "red"], [0.25, 0.42, 6, "blue"]],
  bluff: [[0.2, 0.36, 8, "purple"]],
  scared: [[0.18, 0.37, 7, "yellow"]],
  raise: [[0.2, 0.36, 10, "red"]],
  trapped: [[0.18, 0.37, 6, "blue"]],
  call: [[0.19, 0.37, 8, "green"]],
  check: [[0.18, 0.37, 7, "white"]],
};
// pot layout (offsets from POT)
const POT_ITEMS: [number, number, number, string][] = [
  [0, 0, 5, "red"],
  [0.06, 0.02, 4, "blue"],
  [-0.05, 0.04, 6, "black"],
  [0.02, -0.05, 3, "yellow"],
  [-0.08, -0.03, 4, "purple"],
];
const POT_DEST: V3 = toWorld("saiki", [-0.02, TY, 0.52]);
const potShift = (f: number): V3 => {
  const k = slide(f, POT_SLIDE, 0.75).k;
  return [(POT_DEST[0] - POT[0]) * k, 0, (POT_DEST[2] - POT[2]) * k];
};

export const TableProps: React.FC<{ f: number; only?: "board" | "noBoard" | "saiki" | "noSaiki" }> = ({ f, only }) => {
  const showBoard = only !== "noBoard" && only !== "saiki";
  const showRest = only !== "board" && only !== "saiki";
  const showSaiki = only === "saiki" || only === undefined || only === "noBoard";
  const out: React.ReactNode[] = [];
  // ----- stacks
  (Object.keys(STACKS) as SeatId[]).forEach((id) => {
    if (id === "saiki" ? !showSaiki : !showRest) return;
    STACKS[id]!.forEach(([x, z, n, col], j) => {
      let nn = n;
      // S11: the two blinds leave Saiki's first stack; his push leaves the last
      if (id === "saiki" && j === 0 && f >= BLINDS_GO && f < S[12]) nn = n - 2;
      if (id === "saiki" && j === 3 && f >= HIS_PUSH && f < S[12]) nn = 4;
      if (id !== "saiki" && j === 0 && COMMIT_IDS.includes(id) && f >= COMMIT && f < S[12]) nn = n - 4;
      out.push(<HopStack key={`${id}${j}`} f={f} p={toWorld(id, [x, TY, z])} n={nn} col={col} seed={j * 97 + id.length * 13} />);
    });
  });
  if (showRest) {
    // ----- pot (+ everything committed into it), sliding to Saiki at the end
    const sh = potShift(f);
    POT_ITEMS.forEach(([dx, dz, n, col], j) => out.push(<HopStack key={`pot${j}`} f={f} p={[POT[0] + dx + sh[0], TY, POT[2] + dz + sh[2]]} n={n} col={col} seed={300 + j * 7} />));
    // blinds: two chips leave Saiki's stack first
    if (f >= BLINDS_GO && f < S[12]) {
      for (let i = 0; i < 2; i++) {
        const from = toWorld("saiki", [0.2, TY + (12 - i) * CHIP_H, 0.36]);
        const k = slide(f, BLINDS_GO + i * 3, 0.55).k;
        const to: V3 = [POT[0] + 0.1 + i * 0.035 + sh[0], TY + i * CHIP_H, POT[2] + 0.07 + sh[2]];
        const p = lerp3(from, to, k);
        out.push(<HopChip key={`bl${i}`} f={f} p={[p[0], lerp(from[1], to[1], Math.min(1, k * 2)), p[2]]} col="black" i={900 + i} />);
      }
    }
    // opponents commit (hands push 4-chip stacks into the pot)
    COMMIT_IDS.forEach((id, i) => {
      if (f < COMMIT + i * 5 - 8 || f >= S[12]) return;
      const from = toWorld(id, [0.15, TY, 0.42]);
      const k = pushSlide(f, COMMIT + i * 5, 0.25, 0.45, 0.45);
      const to: V3 = [POT[0] - 0.12 + i * 0.09 + sh[0], TY, POT[2] - 0.1 + sh[2]];
      out.push(<HopStack key={`cm${i}`} f={f} p={lerp3(from, to, k)} n={4} col={["red", "purple", "red"][i]} seed={700 + i * 5} />);
    });
    // his one deliberate push
    if (f >= HIS_PUSH - 2 && f < S[12]) {
      const from = toWorld("saiki", [-0.13, TY + 4 * CHIP_H, 0.42]);
      const k = pushSlide(f, HIS_PUSH, 0.25, 0.4, 0.5);
      const to: V3 = [POT[0] + 0.1 + sh[0], TY, POT[2] - 0.06 + sh[2]];
      const p = lerp3(from, to, k);
      out.push(<HopStack key="hp" f={f} p={[p[0], lerp(from[1], TY, Math.min(1, k * 3)), p[2]]} n={5} col="blue" seed={777} />);
    }
    // S1: one chip rolls to the pot (rolls, leans, Euler-wobbles flat)
    if (f >= CHIP_ROLL - 1) {
      const dist = Math.hypot(ROLL_TO[0] - ROLL_FROM[0], ROLL_TO[2] - ROLL_FROM[2]);
      const r = rollingChip(f, CHIP_ROLL, 1.25, dist);
      const p = lerp3(ROLL_FROM, ROLL_TO, r.k);
      const head = Math.atan2(ROLL_TO[0] - ROLL_FROM[0], ROLL_TO[2] - ROLL_FROM[2]);
      const y = TY + CHIP_R * Math.sin(r.tilt) + (CHIP_H / 2) * Math.cos(r.tilt);
      const sh2 = f >= POT_SLIDE ? potShift(f) : ([0, 0, 0] as V3);
      const hp = hop(f, p, 1234);
      out.push(
        <group key="roll" position={[p[0] + sh2[0], y + hp.y, p[2] + sh2[2]]} rotation={[0, head + r.phi, 0]}>
          <group rotation={[0, 0, r.tilt]}>
            <Chip p={[0, 0, 0]} col="red" rot={[0, r.spin, 0]} />
          </group>
        </group>,
      );
    }
    // S3: the bluffer's chip slides out
    if (f >= POP_BLUFF - 20) {
      const k = pushSlide(f, POP_BLUFF - 16, 0.25, 0.35, 0.5);
      const p = toWorld("bluff", [0.12, TY, lerp(0.37, 0.56, k)]);
      out.push(<HopChip key="bc" f={f} p={p} col="purple" i={4321} />);
    }
    // S6: the chip on its edge (Euler's disk), the only movement in the freeze
    if (f >= DOLLY && f < S[11] + 30) {
      const w = edgeWobble(f, WOBBLE, WOBBLE_T, 0.12);
      const y = TY + CHIP_R * Math.sin(w.tilt) + (CHIP_H / 2) * Math.cos(w.tilt);
      const hp = hop(f, EDGE_CHIP, 99);
      out.push(
        <group key="edge" position={[EDGE_CHIP[0], y + hp.y, EDGE_CHIP[2]]} rotation={[0, w.phi, 0]}>
          <group rotation={[0, 0, w.tilt]}>
            <Chip p={[0, 0, 0]} col="yellow" s={1.15} />
          </group>
        </group>,
      );
    }
  }
  if (showSaiki) {
    // S5: Saiki's single chip -> the betting line
    if (f >= S[4] && f < S[12]) {
      const z = f < S[5] ? saikiChipZ(f) : 0.7;
      const p = toWorld("saiki", [0.12, TY, z]);
      out.push(<HopChip key="sc" f={f} p={p} col="black" i={555} />);
    }
    // hole cards
    saikiCards(f).forEach((c, i) =>
      out.push(
        <group key={`shc${i}`} position={toWorld("saiki", c.p)} rotation={[0, Math.PI / 2 + c.yaw, 0]}>
          <Card p={[0, 0, 0]} rot={[c.pitch, 0, 0]} up={c.up} />
        </group>,
      ),
    );
  }
  if (showBoard) {
    // board: flop + turn face-up, the deck, the dealt river (face-down)
    BOARD.forEach((code, i) => out.push(<Card key={code} code={code} up p={[-0.4 + i * 0.12, TY + 0.0012, 0.0]} rot={[0, Math.PI / 2, 0]} grey={boardGrey(f)} />));
    const d = dealt(f);
    const deckGrey = boardGrey(f);
    out.push(<Deck key="deck" p={DECK_P} yaw={0.3} grey={deckGrey} />);
    if (d.on && f < S[12] + 1e6) {
      const yaw = lerp(0.3, Math.PI / 2, smooth(d.k));
      out.push(<Card key="river" p={f >= S[9] ? [RIVER[0], TY + 0.0015, RIVER[2]] : d.p} rot={[0, yaw, 0]} grey={deckGrey * 0.6} glow={riverGlow(f)} />);
    }
  }
  return <>{out}</>;
};
export const boardGrey = (f: number) => (f >= S[8] && f < S[9] ? smooth(ramp(f, S[8] + 20, 90)) : f >= S[9] ? 0.3 : 0);
export const riverGlow = (f: number) => (f >= S[8] && f < S[9] + 6 ? 0.35 + 0.35 * Math.sin(f * 0.22) : 0);

// cards the players hold / keep in front of them (seat-local)
export const SeatCards: React.FC<{ id: SeatId; f: number; handL?: V3 | null; handR?: V3 | null }> = ({ id, f, handL, handR }) => {
  if (id === "saiki") return null;
  const held = (id === "nendo" || id === "scared") && handL && handR && handL[1] > TY + 0.08;
  if (held && handL && handR) {
    const m = lerp3(handL, handR, 0.5);
    return (
      <>
        {[-1, 1].map((s) => (
          <Card key={s} p={[m[0] + s * 0.022, m[1] + 0.045, m[2] + 0.025]} rot={[-Math.PI / 2 + 0.12, 0, s * 0.18]} />
        ))}
      </>
    );
  }
  let z = 0.4;
  let pitch = 0;
  if (id === "slowplay") z = lerp(0.47, 0.38, smooth(ramp(f, ACES_SLIDE, 14)));
  if (id === "call") pitch = callLift(f) * 0.55;
  return (
    <>
      {[-1, 1].map((s) => {
        const a = pitch;
        const zc = z - (0.063 * (1 - Math.cos(a)));
        return <Card key={s} p={[s * 0.036, TY + 0.0012 + (s > 0 ? 0.0006 : 0) + 0.063 * Math.sin(a), zc]} rot={[a, s * -0.07, 0]} />;
      })}
    </>
  );
};

// ============================================================ 3D effects
// S12: gold shockwave across the felt + gold dust
export const Shockwave: React.FC<{ f: number }> = ({ f }) => {
  const k = (f - STAMP) / 20;
  if (k <= 0 || k >= 1) return null;
  const r = 0.15 + k * 2.4;
  return (
    <mesh position={[-0.1, TY + 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r * 0.62, 1]}>
      <ringGeometry args={[0.86, 1, 96]} />
      <meshBasicMaterial color="#FFD25A" transparent opacity={(1 - k) * 0.85} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};
export const GoldDust: React.FC<{ f: number }> = ({ f }) => {
  const t = (f - STAMP) / 30;
  if (t <= 0 || t > 2.2 || f >= S[12]) return null;
  return (
    <>
      {Array.from({ length: 70 }, (_, i) => {
        const a = rand(i) * Math.PI * 2;
        const sp = 0.6 + rand(i + 1) * 1.6;
        const vy = 0.8 + rand(i + 2) * 1.6;
        const drag = 1 - Math.exp(-t * 2.2);
        const x = -0.1 + (Math.cos(a) * sp * drag) / 2.2;
        const z = (Math.sin(a) * sp * drag * 0.62) / 2.2;
        const y = TY + 0.05 + Math.max(0, (vy * drag) / 2.2 - 0.35 * t * t);
        const o = clamp01(1 - t / 2.2) * (0.6 + 0.4 * Math.sin(f * 0.6 + i));
        const s = 0.025 + rand(i + 4) * 0.03;
        return (
          <sprite key={i} position={[x, y, z]} scale={[s, s, s]}>
            <spriteMaterial map={glowTex()} color="#FFD25A" opacity={o} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
          </sprite>
        );
      })}
    </>
  );
};
export const Glint: React.FC<{ p: V3; k: number; size?: number; color?: string }> = ({ p, k, size = 0.12, color = "#FFFFFF" }) =>
  k <= 0 ? null : (
    <sprite position={p} scale={[size * k, size * k, size * k]}>
      <spriteMaterial map={glowTex()} color={color} opacity={k} transparent depthWrite={false} blending={AdditiveBlending} toneMapped={false} />
    </sprite>
  );
// warm light bloom on the pot (S11)
export const PotBloom: React.FC<{ f: number }> = ({ f }) => {
  if (f < S[10] || f >= S[11]) return null;
  const k = smooth(ramp(f, POT_SLIDE - 30, 20));
  const sh = potShift(f);
  return <Glint p={[POT[0] + sh[0], TY + 0.06, POT[2] + sh[2]]} k={k * 0.9} size={0.55} color="#FFC870" />;
};
