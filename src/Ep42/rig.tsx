import { Vector3 } from "three";
import type { Pose } from "../InkMan/BaseCharacter";
import { Braid, GOJO_KNOT, MAKIMA_BRAID_ROOT, Ribbon } from "./cast";
import {
  bodyCollider,
  Feel,
  headMatrix,
  Root,
  rootMatrix,
  rope,
  springPoseTrack,
  trackAt,
  V3,
} from "./physics";

// A character driven by spring physics: returns the simulated pose for this
// frame plus the pose history (for ropes).
export const physPose = (
  f: number,
  poseAt: (ff: number) => Pose,
  feel?: Feel,
) => {
  const track = springPoseTrack(f, poseAt, feel);
  return { pose: track[track.length - 1], track };
};

const anchorFrom =
  (track: Pose[], root: (ff: number) => Root, local: V3) => (ff: number) => {
    const p = new Vector3(...local)
      .applyMatrix4(headMatrix(trackAt(track, ff)).head)
      .applyMatrix4(rootMatrix(root(ff)));
    return [p.x, p.y, p.z] as V3;
  };

// Makima's braid: 13 links (~0.95 m), gravity, drag, body collision
export const MakimaBraid: React.FC<{
  f: number;
  track: Pose[];
  root: (ff: number) => Root;
  wind?: (ff: number) => V3;
  opacity?: number;
}> = ({ f, track, root, wind, opacity }) => {
  const pts = rope({
    f,
    anchor: anchorFrom(track, root, MAKIMA_BRAID_ROOT),
    n: 13,
    seg: 0.072,
    drag: 0.975,
    stiff: 0.12,
    wind,
    dir: [0, -1, -0.15],
    collide: bodyCollider(root, (ff) => trackAt(track, ff), {
      torso: [0.21, 0.15],
      head: 0.17,
    }),
  });
  return <Braid pts={pts} opacity={opacity} />;
};

// Gojo's blindfold tails: two short ribbons from the knot
export const GojoTails: React.FC<{
  f: number;
  track: Pose[];
  root: (ff: number) => Root;
  wind?: (ff: number) => V3;
}> = ({ f, track, root, wind }) => (
  <>
    {[-1, 1].map((s) => (
      <Ribbon
        key={s}
        pts={rope({
          f,
          anchor: anchorFrom(track, root, [
            GOJO_KNOT[0] + s * 0.012,
            GOJO_KNOT[1],
            GOJO_KNOT[2],
          ]),
          n: 5,
          seg: 0.05,
          drag: 0.95,
          stiff: 0.25,
          wind,
          dir: [s * 0.3, -1, -0.4],
          collide: bodyCollider(root, (ff) => trackAt(track, ff), {
            torso: [0.2, 0.14],
            head: 0.15,
          }),
        })}
      />
    ))}
  </>
);

// Gojo's hair inertia: the hair lags the head's rotation slightly
export const hairLag = (track: Pose[]): [number, number] => {
  const n = track.length;
  if (n < 6) return [0, 0];
  const a = track[n - 1];
  const b = track[n - 5];
  return [
    -((a.headPitch ?? 0) - (b.headPitch ?? 0)) * 1.4 -
      ((a.lean ?? 0) - (b.lean ?? 0)) * 0.8,
    -((a.headRoll ?? 0) - (b.headRoll ?? 0)) * 1.4 -
      ((a.leanSide ?? 0) - (b.leanSide ?? 0)) * 0.8,
  ];
};
