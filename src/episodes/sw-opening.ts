import { defineEpisode } from "../LoreStyle/episode/types";

// 10 s cold open: "What If You Were Born as Anakin Skywalker?" (unofficial fan work, original designs)
export default defineEpisode({
  id: "SwOpening",
  title: "What If You Were Born as Anakin Skywalker? (cold open)",
  handle: "@yourchannel",
  cast: {
    anakinKid: { type: "kid", skin: "light", hair: "#c89a52", hairStyle: "short", shirt: "#d9c7a0", stripe: "#b89c6a", pants: "#8a6a48", shoes: "#c9b48a" },
    anakin: { type: "adult", skin: "light", hair: "#7a5230", hairStyle: "swept", outfit: "hoodie", jacket: "#2e2420", shirt: "#5a4632", eyes: "#4a6a8a", beard: "none" },
    luke: { type: "adult", skin: "light", hair: "#d8b56a", hairStyle: "short", outfit: "hoodie", jacket: "#d9cfb8", shirt: "#bfb49a", eyes: "#4a6a8a", beard: "none" },
  },
  shots: [
    { kind: "kids", set: "desert", kids: [{ who: "anakinKid", expression: "grin", gesture: "point", look: 0.6 }], seconds: 1.9, camera: "pushFast",
      line: "As Anakin Skywalker,", overlays: [{ type: "age", text: "Age 9" }] },
    { kind: "kids", set: "desert", framing: "medium", kids: [{ who: "anakinKid", expression: "grin", motion: "jump", gesture: "cheer" }], seconds: 2.0, in: "whip",
      line: "you'd win a deadly race at nine.", overlays: [{ type: "impact", at: [1250, 420], t: 0.3 }] },
    { kind: "adult", who: "anakin", set: "interior", framing: "close", pos: "left", expr: [{ t: 0, e: "neutral" }, { t: 0.5, e: "smile" }], look: "right", seconds: 1.5, in: "lightSweep",
      line: "Marry in secret." },
    { kind: "adult", who: "anakin", set: "fire", framing: "close", expr: [{ t: 0, e: "focused" }, { t: 1.0, e: "surprised" }], look: "away", camera: "pushFast", seconds: 1.9, in: "flash",
      line: "Burn on a lava planet." },
    { kind: "adult", who: "anakin", set: "night", framing: "medium", pos: "right", expr: "thinking", look: "down", camera: "push", seconds: 1.4, in: "depth",
      line: "And the one who saves you?" },
    { kind: "adult", who: "luke", set: "dusk", framing: "medium", pos: "left", expr: [{ t: 0, e: "neutral" }, { t: 0.6, e: "confident" }], look: "camera", camera: "lowAngle", seconds: 1.3,
      line: "Your son.", overlays: [{ type: "label", title: "Luke", subtitle: "your son", t: 0.2 }] },
  ],
});
