import { AbsoluteFill, useCurrentFrame } from "remotion";
import type { Cam } from "../InkMan/ep/stage";
import { LOOKS } from "./cast";
import { Chibi } from "./chibi";
import { Card, Chair, Deck, Stack, SeatId, SEAT_DEG, seatPos, seatYaw, TABLE_Y, toWorld } from "./stage";
import { World } from "./world";

const IDS = Object.keys(SEAT_DEG) as SeatId[];
const EXPR: Record<string, object> = {
  saiki: { lid: 0.45, mouth: "flat" },
  nendo: { mouth: "grin", brow: 0.3 },
  bluff: { mouth: "smirk", lid: 0.3, browAng: 0.3 },
  scared: { mouth: "wobble", sweat: 1, tears: 0.6, browAng: -0.8, pupil: 0.6 },
  raise: { mouth: "shout", mouthOpen: 0.8, browAng: 1 },
  trapped: { mouth: "o", tears: 0.8, browAng: -0.6, pupil: 0.55 },
  call: { mouth: "flat" },
  slowplay: { mouth: "smirk" },
  check: { mouth: "frown" },
};
const VIEWS: Cam[] = [
  { p: [3.4, 2.9, 0.0], t: [-0.4, 0.2, 0], fov: 50 },
  { p: [0, 1.1, 0.55], t: [0, 0.75, -1.1], fov: 52 },
  { p: [-0.75, 0.92, 0.05], t: [-1.65, 0.8, 0], fov: 30 },
  { p: [0.42, 1.0, 0.45], t: [0.62, 0.86, 1.36], fov: 38 },
  { p: [3.0, 1.75, 0.35], t: [-1.4, 0.55, 0], fov: 40 },
];
export const Gk01Lab: React.FC = () => {
  const f = useCurrentFrame();
  const cam = VIEWS[Math.min(f, VIEWS.length - 1)];
  return (
    <AbsoluteFill>
      <World
        cam={cam}
        t={0}
        w={1080}
        h={1920}
        bg={
          <>
            {IDS.map((id) => (
              <group key={id}>
                <Chair p={seatPos(id, id === "saiki" ? 0.02 : 0)} yaw={seatYaw(id)} />
                <group position={seatPos(id, id === "nendo" ? 0.36 : 0)} rotation={[0, seatYaw(id), 0]}>
                  <Chibi look={LOOKS[id]} expr={EXPR[id]} pose={id === "nendo" ? { stand: 1, lean: 0 } : { lean: 0.12, handL: [-0.08, TABLE_Y + 0.02, 0.33], handR: [0.08, TABLE_Y + 0.02, 0.33] }} />
                </group>
                {id !== "nendo" ? (
                  <>
                    <Card p={toWorld(id, [-0.03, TABLE_Y + 0.003, 0.4])} rot={[0, seatYaw(id) + 0.1, 0]} />
                    <Card p={toWorld(id, [0.035, TABLE_Y + 0.005, 0.4])} rot={[0, seatYaw(id) - 0.08, 0]} />
                    <Stack p={toWorld(id, [0.17, TABLE_Y, 0.38])} n={9} col="red" seed={SEAT_DEG[id]} />
                  </>
                ) : null}
              </group>
            ))}
            <Deck p={[0.55, TABLE_Y, -0.2]} yaw={0.2} />
            {["Kd", "9c", "4h", "Js"].map((c, i) => (
              <Card key={c} code={c} up p={[-0.35 + i * 0.11, TABLE_Y + 0.002, 0.02]} />
            ))}
          </>
        }
      />
    </AbsoluteFill>
  );
};
