import React from "react";
import { AbsoluteFill } from "remotion";
import { Costume, Humanoid } from "../characters";
import { Svg } from "../common";

// Continuity bible (PLAN.md §3): one rig, costumes per character and age.
export const BLADE = { you: "#38BDF8", master: "#5fe36a", dark: "#ff3b3b" };

export const YOU_30: Costume = {};
export const YOU_45: Costume = { hair: "#4a3a32", beard: "#4a3a32", beardLength: 0.05, age: 0.35 };
export const YOU_82: Costume = { hair: "#ebe6dc", beard: "#f1ece2", beardLength: 1, age: 1, noCloak: true, outer: "#e9e0cc", outerShade: "#cbbfa6" };
export const MASTER: Costume = {
  skin: "#8a5a3e", skinShade: "#6a4230", hair: "#9b958e", beard: "#9b958e", beardLength: 0.45, age: 0.7,
  outer: "#a88a64", outerShade: "#8a6e4c", sleeve: "#6d4e36", sleeveShade: "#553b28", cloak: "#4e3626", cloakShade: "#3a271b",
  trouser: "#5a4636", trouserShade: "#46362a", taupe: "#7b6248", taupeShade: "#634e39",
};
export const DARK: Costume = {
  skin: "#7a5a4a", skinShade: "#5a4034", hair: "#120c10",
  outer: "#26222a", outerShade: "#17141a", sleeve: "#1c1920", sleeveShade: "#121015", wrap: "#2c2228", cloak: "#141116", cloakShade: "#0b090c",
  trouser: "#1a171d", trouserShade: "#100e12", taupe: "#3a2a30", taupeShade: "#2a1e23", umber: "#3a1418", umberShade: "#260c0f", brass: "#8a2a2a",
  hood: { color: "#161318", eyes: "#ff4a3a" },
};
export const APPRENTICE_KID: Costume = { skin: "#e2b08e", skinShade: "#c48c6a", hair: "#9a4a22", sand: "#cfc0a4", sandShade: "#b0a084" };
export const APPRENTICE_ADULT: Costume = {
  skin: "#e2b08e", skinShade: "#c48c6a", hair: "#9a4a22", outer: "#d9cfb9", outerShade: "#bdb196", cloak: "#3d4a3e", cloakShade: "#2c372d",
};
export const FARM_KID: Costume = { skin: "#b98260", skinShade: "#966247", hair: "#3a2416", sand: "#c99a6a", sandShade: "#a87c50", umber: "#6a4a30", braid: false };

const R = { rim: "#ffe0a0", blink: 0, breathe: 0, wind: 0.3 };

/** Turnaround-style cast sheet for checking every costume before the shots are built. */
export const CastSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#d8cdb8" }}>
    <Svg>
      <g transform="translate(150 1000)"><Humanoid variant="knight" H={600} {...R} armL={[100, -10]} armR={[80, -10]} costume={YOU_30} /></g>
      <g transform="translate(420 1000)"><Humanoid variant="knight" H={600} {...R} armL={[100, -10]} armR={[60, -30]} costume={YOU_45} expr="smile" /></g>
      <g transform="translate(700 1000)"><Humanoid variant="knight" H={600} {...R} armL={[60, 40]} armR={[120, -40]} costume={YOU_82} seated expr="calm" /></g>
      <g transform="translate(980 1000)"><Humanoid variant="knight" H={620} {...R} armL={[100, -10]} armR={[20, -50]} saber={{ ignite: 1, angle: -70, color: "#5fe36a" }} costume={MASTER} expr="focus" /></g>
      <g transform="translate(1260 1000)"><Humanoid variant="knight" H={640} {...R} rim="#ff5a4a" light={-1} armL={[100, -10]} armR={[30, -50]} saber={{ ignite: 1, angle: -110, color: "#ff3b3b" }} costume={DARK} /></g>
      <g transform="translate(1500 1000)"><Humanoid variant="padawan" H={330} {...R} armL={[100, -10]} armR={[80, -10]} costume={APPRENTICE_KID} expr="effort" /></g>
      <g transform="translate(1640 1000)"><Humanoid variant="padawan" H={300} {...R} armL={[100, -10]} armR={[80, -10]} costume={FARM_KID} expr="awe" /></g>
      <g transform="translate(1810 1000)"><Humanoid variant="knight" H={560} {...R} armL={[100, -10]} armR={[80, -10]} costume={APPRENTICE_ADULT} /></g>
    </Svg>
  </AbsoluteFill>
);
