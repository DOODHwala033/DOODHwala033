import { defineEpisode } from "../LoreStyle/episode/types";
import full from "./sw-opening";

// 5 s cut of the Anakin cold open: three beats, same cast.
// "Win a race at nine. Burn on a lava planet. Saved by your son."
export default defineEpisode({
  id: "SwOpening5s",
  title: "What If You Were Born as Anakin Skywalker? (5 s cut)",
  handle: "@yourchannel",
  cast: full.cast,
  shots: [
    { kind: "kids", set: "desert", framing: "medium", kids: [{ who: "anakinKid", expression: "grin", motion: "jump", gesture: "cheer" }], seconds: 1.8, camera: "pushFast",
      line: "Win a race at nine.", overlays: [{ type: "age", text: "Age 9" }, { type: "impact", at: [1250, 420], t: 0.5 }] },
    { kind: "adult", who: "anakin", set: "fire", framing: "close", expr: [{ t: 0, e: "focused" }, { t: 0.9, e: "surprised" }], look: "away", camera: "pushFast", seconds: 1.7, in: "flash",
      line: "Burn on a lava planet." },
    { kind: "adult", who: "luke", set: "dusk", framing: "medium", pos: "left", expr: [{ t: 0, e: "neutral" }, { t: 0.5, e: "confident" }], look: "camera", camera: "lowAngle", seconds: 1.5, in: "lightSweep",
      line: "Saved by your son.", overlays: [{ type: "label", title: "Luke", subtitle: "your son", t: 0.2 }] },
  ],
});
