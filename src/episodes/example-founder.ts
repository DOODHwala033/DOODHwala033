import { defineEpisode } from "../LoreStyle/episode/types";

// Example episode: an ORIGINAL life story told in the decoded format
// (cold open -> reset line -> childhood -> age skip -> adult chapters ->
// "Not bad for..." close). Every shot kind of the engine appears at least
// once, so this file doubles as a reference for writing new episodes.

export default defineEpisode({
  id: "ExampleFounder",
  title: "What If You Were Born as a Startup Founder?",
  handle: "@yourchannel",
  captions: false,
  // voiceover: "vo/example-founder.mp3",   // put the file in public/vo/
  // music: { src: "music/night-drive.mp3", volume: 0.14 },
  cast: {
    you: { type: "kid", skin: "light", hair: "#8a4b25", hairStyle: "spiky", shirt: "#3f73c4", freckles: true },
    maya: { type: "kid", skin: "brown", hair: "#1a120e", hairStyle: "puffs", shirt: "#3f9a5a" },
    leo: { type: "kid", skin: "dark", hair: "#1a120e", hairStyle: "short", shirt: "#d0503c" },
    youAdult: { type: "adult", skin: "light", hair: "#6a3a1e", hairStyle: "swept", outfit: "blazer", jacket: "#2c3654", shirt: "#f1ede4", beard: "none" },
    mentor: { type: "adult", skin: "tan", hair: "#2b1d16", hairStyle: "short", outfit: "hoodie", jacket: "#56603a", shirt: "#d8d2c2", beard: "stubble" },
  },
  shots: [
    // ---- cold open (three escalating facts, then the twist)
    { kind: "city", seconds: 2.8, line: "If you were born as a founder, you'd write your first app at three a.m.", camera: "craneDown" },
    { kind: "screen", seconds: 2.6, in: "whip", content: "codeThenDashboard", title: "Nimbus · Overview", line: "Then watch it break in front of a thousand people." },
    { kind: "stage", who: "youAdult", seconds: 2.8, in: "lightSweep", screenTitle: "Nimbus · Launch", clapAt: 1.8, line: "Then sell it for more money than your town has ever seen." },
    { kind: "title", seconds: 2.6, in: "flash", text: "And the person who taught you everything?", sub: "they'll be your biggest rival" },

    // ---- reset line
    { kind: "chapter", seconds: 2.2, in: "lightSweep", kicker: "Prologue", title: "The Kid on the Hill" },
    {
      kind: "baby",
      who: "you",
      framing: "close",
      seconds: 2.8,
      line: "But right now, you're a baby. No laptop, no Wi-Fi, not even a name.",
      overlays: [
        { type: "age", text: "Age 0" },
        { type: "anger", t: 0.6 },
        { type: "label", title: "You", subtitle: "no name yet", at: [200, 300], t: 1.0 },
      ],
    },

    // ---- childhood
    {
      kind: "kids",
      kids: [
        { who: "maya", expression: "happy", gesture: "hips" },
        { who: "you", expression: "grin", gesture: "wave" },
        { who: "leo", expression: "neutral", talking: true, look: -0.8 },
      ],
      seconds: 2.8,
      in: "wipe",
      line: "Your best friends are Maya and Leo. They think you're weird.",
      overlays: [{ type: "location", parts: ["Prologue", "The Hill", "Age 8"] }],
    },
    {
      kind: "kidsWalk",
      kids: [{ who: "you", talking: true }, { who: "maya" }],
      seconds: 3,
      in: "push",
      line: "Every day after school you pitch them a new invention.",
    },
    {
      kind: "kids",
      framing: "medium",
      kids: [
        { who: "leo", expression: "shock", gesture: "shrug" },
        { who: "you", expression: "grin", motion: "jump", gesture: "cheer" },
      ],
      seconds: 2.6,
      line: "A lemonade robot. It explodes. Cute, right? Hold that thought.",
      overlays: [{ type: "impact", at: [1240, 420], t: 0.5 }],
    },

    // ---- age skip
    { kind: "chapter", seconds: 2.2, in: "lightSweep", kicker: "Chapter I", title: "The Night Shift" },
    {
      kind: "adult",
      who: "youAdult",
      set: "office",
      framing: "wide",
      seconds: 3.2,
      in: { type: "zoom", at: [960, 436] },
      line: "Years pass, and the cute kid? Gone.",
      overlays: [{ type: "label", title: "You", subtitle: "age 29 · 3:07 a.m.", t: 0.8 }],
    },
    {
      kind: "adult",
      who: "youAdult",
      set: "office",
      framing: "close",
      seconds: 2.6,
      expr: [{ t: 0, e: "focused" }, { t: 1.6, e: "confident" }],
      look: [{ t: 0, dir: "screen" }, { t: 1.5, dir: "camera" }],
      line: "Now you code until the sun comes up.",
    },
    {
      kind: "adult",
      who: "mentor",
      set: "interior",
      framing: "medium",
      pos: "right",
      seconds: 3,
      in: "depth",
      talk: true,
      gestures: [{ t: 0, g: "explain" }, { t: 1.8, g: "point" }],
      expr: [{ t: 0, e: "confident" }],
      line: "Then you meet Sam. Sam has done this before.",
      overlays: [{ type: "label", title: "Sam", subtitle: "your first mentor", t: 0.6 }],
    },
    {
      kind: "adult",
      who: "youAdult",
      set: "office",
      framing: "medium",
      pos: "left",
      seconds: 3,
      gestures: [{ t: 0, g: "think" }, { t: 1.9, g: "open" }],
      expr: [{ t: 0, e: "thinking" }, { t: 1.7, e: "bigSmile" }],
      look: [{ t: 0, dir: "up" }, { t: 1.6, dir: "camera" }],
      lean: -0.4,
      camera: "orbitRight",
      line: "And one night, the idea finally lands.",
    },
    {
      kind: "desk",
      seconds: 3.4,
      in: "wipe",
      photo: [
        { who: "maya", expression: "happy", gesture: "cheer" },
        { who: "you", expression: "grin", gesture: "wave" },
        { who: "leo", expression: "happy", talking: true },
      ],
      pushIntoPhoto: true,
      notification: { title: "Maya", body: "Remember the lemonade robot? 😂" },
      line: "A message from Maya. You remember the hill.",
    },
    { kind: "memory", seconds: 2.6, ageTag: "Age 8", line: "Three kids who thought anything could be built." },

    // ---- launch
    { kind: "chapter", seconds: 2.2, in: "lightSweep", kicker: "Chapter II", title: "Launch Day" },
    { kind: "bigNumber", seconds: 2.6, value: 48210, label: "teams in the first week", mood: "scifi" },
    {
      kind: "adult",
      who: "youAdult",
      set: "stage",
      framing: "medium",
      pos: "right",
      seconds: 3,
      in: { type: "iris", at: [960, 420] },
      talk: true,
      gestures: [{ t: 0, g: "present" }, { t: 1.6, g: "explain" }],
      expr: [{ t: 0, e: "confident" }, { t: 2, e: "smile" }],
      look: "audience",
      line: "You walk on stage, and for once, nothing breaks.",
    },
    { kind: "audience", seconds: 2, in: { type: "whip", dir: -1 }, clapAt: 0.3, line: "They stand up." },
    {
      kind: "board",
      seconds: 3,
      in: "push",
      items: [{ caption: "Maya", who: "maya" }, { caption: "Leo", who: "leo" }, { caption: "Sam", who: "mentor", crossed: true }],
      line: "Maya, Leo... and the one name you never expected to cross out.",
    },
    {
      kind: "map",
      seconds: 3,
      in: "wipe",
      from: { x: 470, y: 760, label: "THE HILL" },
      to: { x: 1390, y: 470, label: "THE CITY" },
      regions: [{ x: 560, y: 360, label: "NORTHREACH" }, { x: 900, y: 640, label: "THE VALE" }],
      legend: "The long way, 2010–2031",
      line: "From the hill to the city took twenty years.",
    },

    // ---- close
    { kind: "endCard", seconds: 3.4, in: "lightSweep", text: "Not bad for a kid with an exploding robot.", question: "So, tell me… would you still trust Sam?" },
  ],
});
