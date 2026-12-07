"""LPS-EP03 "Could Doctor Doom Survive Gojo's Domain Expansion?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep03_storyboard_src.py
Writes blender/lps/ep03_storyboard.json and docs/lps/ep03-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp03/sets03.tsx + the EP01/EP02 sets it reuses). Target times set the rhythm:
the timing script splits each VO line's real window in these proportions.
"""
import json, os

FPS = 30
ROOT = os.path.dirname(os.path.abspath(__file__))
C = lambda target, az, el, dist, lens, **move: dict(target=target, az=az, el=el, dist=dist, lens=lens, move=move)
K = lambda *keys: [list(k) for k in keys]
SH_ = lambda at, *keys, yaw=0: dict(c="shika", at=at, yaw=yaw, keys=K(*keys))


def S(id, clip, line, dur, set, size, caption, cam, cast, action, mech, fx, sfx, handoff=""):
    return dict(id=id, clip=clip, line=line, dur=dur, set=set, size=size, caption=caption, cam=cam, cast=cast,
                action=action, mech=mech, fx=fx, sfx=sfx, handoff=handoff)


G_ = lambda at, *keys, yaw=180, c="gojo": dict(c=c, at=at, yaw=yaw, keys=K(*keys))
D_ = lambda at, *keys, yaw=0, c="doom": dict(c=c, at=at, yaw=yaw, keys=K(*keys))
B_ = lambda at, *keys, yaw=0, c="doombot": dict(c=c, at=at, yaw=yaw, keys=K(*keys))

SHOTS = [
 # ================================================================ C1 · hook + Gojo's Infinity (L1-L2)
 S("D01", 1, 1, 1.5, "lab", "ECU", "could doctor doom", C("doom.head", 0, 4, 1.15, 85, push=0.06),
   [D_("lab.throne", (0, "throne_sit", "none"))],
   "Doom's iron mask fills the frame; green monitor light slides across the metal; torchlight flickers on the rivets.",
   "Head turns 6° toward camera over 18 frames; slow breath.", ["monitor glow"], ["low synth drone", "torch crackle"]),
 S("D02", 1, 1, 1.7, "void", "LOW-MS", "survive / gojo's domain expansion?", C("gojo.chest", 15, -12, 2.4, 35, push=0.08),
   [G_("void.gojo", (0, "pockets", "gojo_smile"), (14, "domain_sign", "gojo_smile"))],
   "Low angle: Gojo in the starry Infinite Void, blindfolded, raises the crossed-finger sign.",
   "Right hand comes out of the pocket and snaps up (anticipation dip, 4% overshoot).", ["stars", "galaxy rings"], ["whoosh", "shimmer"]),
 S("D03", 1, 2, 1.5, "rooftop", "WIDE-LOW", "gojo satoru", C("roof.gap", -90, 8, 4.2, 28, push=0.05),
   [G_("roof.gojo", (0, "pockets", "gojo_calm"), yaw=90), dict(c="thug", at="roof.thug", yaw=-90, keys=K((0, "stand_idle", "thug_angry"), (30, "punch_wind", "thug_angry")))],
   "Side view on a sunny rooftop: Gojo, hands in pockets; a thug squares up and winds back a punch.",
   "Thug's weight shifts back over 10 frames; Gojo only breathes.", ["laundry flutter"], ["wind", "city"]),
 S("D04", 1, 2, 1.2, "rooftop", "CU", "from jujutsu kaisen", C("gojo.head", 0, 4, 0.95, 70, push=0.05),
   [G_("roof.gojo", (0, "pockets", "gojo_smile"), yaw=90)],
   "Close on the blindfold and the lazy smile; JUJUTSU KAISEN sticker pops.", "Head tilts 4°.", ["show sticker"], ["pop"]),
 S("D05", 1, 2, 1.6, "rooftop", "MS", "has never been touched / in a fight", C("roof.gap", -90, 4, 2.4, 35),
   [G_("roof.gojo", (0, "pockets", "gojo_calm"), yaw=90), dict(c="thug", at="roof.thug", yaw=-90, keys=K((0, "punch_wind", "thug_angry"), (12, "punch_extend", "thug_angry")))],
   "The thug throws a full punch at Gojo's face; at the last moment the fist stops dead; first blue ripple.",
   "Punch: 12-frame wind, 4-frame snap, 2-frame overshoot, then a dead stop.", ["infinity ripple"], ["whoosh", "thud"]),
 S("D06", 1, 2, 1.4, "rooftop", "CU", "because his infinity", C("roof.gap", -60, 2, 1.1, 40, push=0.08),
   [G_("roof.gojo", (0, "pockets_lean", "gojo_smile"), yaw=90), dict(c="thug", at="roof.thug", yaw=-90, keys=K((0, "punch_extend", "thug_shock")))],
   "Close on the fist trembling a finger's width from Gojo's face; blue rings pulse between them.",
   "Fist shakes ±3 mm at 2-frame rate (pushing, getting nowhere).", ["INFINITY label", "ripples"], ["shimmer", "buzz"]),
 S("D07", 1, 2, 1.5, "rooftop", "MS", "slows anything / coming at him", C("gojo.chest", 60, 5, 2.6, 35),
   [G_("roof.gojo", (0, "pockets", "gojo_calm"), yaw=90)],
   "Thrown rocks hang in the air in front of Gojo, each one halving its distance every few frames, never arriving.",
   "Rocks: gap halves every 9 frames; spin slows with them.", ["infinity shell", "1/2 1/4 1/8 labels"], ["tick"]),
 S("D08", 1, 2, 1.4, "rooftop", "ECU", "until it never arrives", C("roof.gap", -90, 2, 1.05, 50),
   [G_("roof.gojo", (0, "pockets_lean", "gojo_grin"), yaw=90), dict(c="thug", at="roof.thug", yaw=-90, keys=K((0, "punch_extend", "thug_shock")))],
   "Extreme close side view: fist on the right, Gojo's grin on the left, the shimmering gap between.",
   "Grin lands on frame 6.", ["ripples", "sparkle"], ["sparkle", "whoosh into C2"],
   handoff="MATCH CUT → D09: Gojo's grin on screen left becomes Doom's stern mask in the same spot"),
 # ================================================================ C2 · Doom, the gag, the Doombot (L3-L4)
 S("D09", 2, 3, 1.3, "lab", "MCU", "doctor doom / is a genius", C("doom.head", 20, 2, 1.3, 50, push=0.05),
   [D_("lab.throne", (0, "throne_sit", "none"))],
   "Doom on his throne, torches either side; GENIUS sticker.", "Chin lifts 3°.", ["GENIUS sticker"], ["pop", "drone"]),
 S("D10", 2, 3, 1.2, "lab", "MS", "a sorcerer", C("doom.chest", -25, 6, 2.0, 40),
   [D_("lab.throne", (0, "throne_sit", "none"), (6, "throne_point", "none"))],
   "He opens his palm: a green sorcery orb blooms above it.", "Arm rises in 6 frames; orb scales up with ease-out.", ["green orb", "SORCERER"], ["magic swell"]),
 S("D11", 2, 3, 1.3, "castle", "WIDE", "and a king", C("castle.keep", 0, 12, 16, 24, crane=-1.5),
   [], "Castle Doom in a storm, green banners, lightning; a crown sticker drops on the keep.", "Crane down.", ["lightning", "crown"], ["thunder", "rain"]),
 S("D12", 2, 3, 1.5, "lab", "WIDE", "who never fights / in person", C("lab.center", 0, 10, 3.5, 24),
   [D_("lab.throne", (0, "throne_sit", "none"), (8, "throne_point", "none")), B_("lab.bot", (0, "robot_stand", "none"), yaw=-15, c="doombotOff")],
   "Doom stays seated and points: an identical armoured figure stands ready beside him. A crossed-fists ✕ sticker.",
   "Point in 8 frames; the figure doesn't move at all.", ["✕ fists"], ["stamp thud"]),
 S("D13", 2, 3, 1.6, "home", "WIDE", "like you making / your little brother", C("home.center", 15, 14, 4.6, 28),
   [dict(c="you", at="home.couch", yaw=-35, keys=K((0, "guest_chair_slouch", "default_bored"), (10, "couch_point", "default_bored"))), dict(c="kid", at="home.hall", yaw=220, keys=K((0, "walk_a", "kid_scared")))],
   "Living room: you stay on the couch and point at the door; your little brother trudges toward it.",
   "Point in 10 frames; kid walks with short steps (16-frame cycle).", ["knock lines"], ["knock knock", "footsteps"]),
 S("D14", 2, 3, 1.3, "home", "MS", "answer the door", C("kid.head", 180, 12, 2.4, 28),
   [dict(c="kid", at="home.door_in", yaw=180, keys=K((0, "kid_nervous", "kid_scared"), (12, "door_open_step", "kid_scared")))],
   "The kid opens the door; bright light spills in over him.", "Arm reaches in 6 frames; door swings over 14.", ["light spill"], ["door creak"],
   handoff="CUT ON ACTION → D15: the door-opening arm becomes Doom's sending gesture"),
 S("D15", 2, 4, 1.6, "lab", "WIDE", "he sends a doombot / instead", C("lab.center", 0, 8, 3.4, 30, push=0.06),
   [D_("lab.stand", (0, "doom_cross", "none"), (10, "doom_send", "none"), yaw=15), B_("lab.bot", (0, "robot_stand", "none"), yaw=-15)],
   "Doom unfolds his arms and gestures; the second Doom's eye slits switch on red: a Doombot.",
   "Gesture 10 frames; slits ignite at 50% of the shot.", ["red slits"], ["power-up hum"]),
 S("D16", 2, 4, 1.4, "lab", "CU", "a perfect / robot copy", C("doombot.head", 0, 0, 1.0, 60, push=0.06),
   [B_("lab.bot", (0, "robot_stand", "none"), yaw=-15)],
   "Close on the Doombot's mask; a scan line sweeps down: COPY 100%.", "Locked still (robots don't breathe).", ["scan line", "COPY 100%"], ["scan beep"]),
 S("D17", 2, 4, 1.5, "lab", "ECU", "that sees hears / and reports", C("doombot.eyes", 0, 0, 0.55, 85),
   [B_("lab.bot", (0, "robot_stand", "none"), yaw=-15)],
   "Glowing slits; eye, ear and signal icons pop one per word.", "Head ticks 2° per icon (robotic steps).", ["eye/ear/signal icons"], ["click", "click", "ping"]),
 S("D18", 2, 4, 1.5, "lab", "OTS", "everything / straight back to him", C("lab.monitors", 22, 8, 5.4, 28, push=0.08),
   [D_("lab.throne", (0, "throne_sit", "none"))],
   "Behind the throne: the monitor wall shows the Doombot's live feed (REC) of a castle courtyard.",
   "Push toward the monitors.", ["REC feed"], ["static", "whoosh into C3"],
   handoff="PUSH INTO MONITOR → D19: the feed's courtyard becomes the real castle"),
 # ================================================================ C3 · Latveria, the metal Doom, the domain (L5-L6)
 S("D19", 3, 5, 1.6, "castle", "WIDE-LOW", "so when gojo / shows up in latveria", C("castle.center", 0, 4, 5.2, 24, push=0.06),
   [G_("castle.gojo_walk", (0, "walk_a", "gojo_calm"))],
   "From behind: Gojo strolls across the rainy plaza toward Castle Doom; LATVERIA sticker.", "Walk cycle, hands loose; 1.2 m travel.", ["LATVERIA", "rain"], ["rain", "footsteps"]),
 S("D20", 3, 5, 1.6, "castle", "MS", "the doom / that steps out of the castle", C("doombotOff.chest", 15, 4, 3.6, 35),
   [G_("castle.gojo", (0, "pockets", "gojo_calm")), B_("castle.gate_in", (0, "walk_a", "none"), c="doombotOff")],
   "The great gate swings open; Doom steps out into the rain. Gojo's shoulder frames the right edge.",
   "Doors swing over 45% of the shot; Doom walks 0.8 m.", ["green glow from gate"], ["gate creak", "metal steps"]),
 S("D21", 3, 5, 1.4, "castle", "CU", "is made of metal", C("doombot.head", 10, -4, 1.0, 60, push=0.05),
   [B_("castle.gate", (0, "robot_stand", "none"))],
   "Lightning: the mask flashes white and the eye slits ignite red. METAL stamp.", "Eyes on at frame 3, with the flash.", ["lightning", "METAL stamp"], ["thunder", "clang"]),
 S("D22", 3, 6, 1.3, "castle", "MCU", "gojo crosses", C("gojo.head", 0, 2, 1.3, 50, push=0.06),
   [G_("castle.gojo", (0, "pockets", "gojo_calm"), (8, "lift_blindfold", "gojo_calm"))],
   "Gojo hooks the blindfold up: the blue Six Eyes open.", "Hand up in 8 frames; blindfold off at 55%.", ["eye shine"], ["cloth swish", "chime"]),
 S("D23", 3, 6, 1.2, "castle", "CU", "his fingers / and opens", C("gojoE.hand_r", 0, 0, 0.9, 50),
   [G_("castle.gojo", (0, "lift_blindfold", "gojo_calm"), (5, "domain_sign", "gojo_grin"), c="gojoE")],
   "Close on the hand: index and middle finger cross into the sign.", "Snap in 5 frames, 2-frame overshoot.", ["finger-cross flash"], ["snap"]),
 S("D24", 3, 6, 1.8, "void", "WIDE", "infinite void", C("void.center", 90, 6, 6.5, 24, orbit=-20),
   [G_("void.gojo", (0, "domain_sign", "gojo_grin"), c="gojoE"), B_("void.bot", (0, "robot_stand", "none"))],
   "The castle is gone: the domain blooms into an endless starfield around them. 無量空処 kanji.",
   "Stars scale up from 20% with ease-in-out; slow orbit.", ["white flash", "kanji title"], ["boom", "choir pad"]),
 S("D25", 3, 6, 1.8, "void", "MCU", "which floods your brain / with infinite information", C("you.head", 0, 2, 1.5, 45, push=0.08),
   [dict(c="you", at="void.bot", yaw=0, keys=K((0, "stand_idle", "frozen_shock")))],
   "A normal person (you) inside the void: data pours into their head from every direction; a brain meter fills.",
   "Frozen; pupils shrink.", ["info streams", "brain meter"], ["data rush"]),
 S("D26", 3, 6, 1.8, "void", "CU", "and two tenths of a second / shuts it down", C("you.head", 0, -4, 1.1, 60),
   [dict(c="you", at="void.bot", yaw=0, keys=K((0, "stand_idle", "frozen_shock"), (12, "clutch_head", "frozen_shock")))],
   "A timer ticks 0.00 → 0.20 s; the brain meter bursts; SHUTDOWN.", "Hands to head in 10 frames.", ["0.2 s timer", "SHUTDOWN"], ["ticks", "power-down"],
   handoff="MATCH CUT → D27: same framing, the head is now the Doombot's"),
 # ================================================================ C4 · the robot doesn't drown (L7-L8)
 S("D27", 4, 7, 1.3, "void", "CU", "but a robot / doesn't have", C("doombot.head", 0, -4, 1.1, 60),
   [B_("void.bot", (0, "robot_stand", "none"))],
   "Same framing: the Doombot's mask, data still pouring in; nothing happens. NO MIND (brain ✕).", "Perfectly still.", ["brain ✕"], ["record scratch"]),
 S("D28", 4, 7, 1.3, "void", "MS", "a mind / to drown", C("gojoE.head", 15, 2, 1.4, 50),
   [G_("void.gojo", (0, "domain_sign", "gojo_grin"), (8, "domain_sign", "gojo_surprise"), c="gojoE")],
   "Gojo's grin drops into surprise.", "Mouth and brows change over 4 frames.", ["'?'"], ["pop"]),
 S("D29", 4, 7, 1.7, "void", "OTS", "so the doombot / just stands there", C("doombot.chest", 18, 14, 4.2, 30),
   [G_("void.gojo", (0, "domain_sign", "gojo_surprise"), c="gojoE"), B_("void.bot", (0, "robot_scan", "none"))],
   "Over Gojo's shoulder: the Doombot calmly lifts its face to the stars as information streams in.", "Head tilts up 20° in 14 frames.", ["streams"], ["data hum"]),
 S("D30", 4, 7, 1.6, "void", "ECU", "calmly recording / every bit of it", C("doombot.eyes", 20, 0, 0.6, 85, push=0.04),
   [B_("void.bot", (0, "robot_scan", "none"))],
   "Glowing slits; a REC dot and a counter racing upward.", "Locked.", ["REC", "counter"], ["beep loop"]),
 S("D31", 4, 8, 1.2, "void", "UP", "every star", C("void.sky", 0, -35, 9, 24, orbit=10),
   [], "Looking up: the whole starfield funnels toward one point.", "Slow orbit.", ["stars"], ["whoosh"]),
 S("D32", 4, 8, 1.2, "void", "MCU", "every thought", C("doombot.head", -30, 4, 1.6, 40, orbit=15),
   [B_("void.bot", (0, "robot_scan", "none"))], "Thought-bubble glyphs stream into the Doombot's head.", "Orbit.", ["thought glyphs"], ["blips"]),
 S("D33", 4, 8, 1.2, "void", "MS", "every second / of forever", C("doombot.chest", 160, 10, 2.6, 35, orbit=-20),
   [B_("void.bot", (0, "robot_scan", "none")), G_("void.gojo", (0, "domain_sign", "gojo_surprise"), c="gojoE")],
   "Behind the robot toward Gojo: a clock spins impossibly fast; ∞.", "Orbit.", ["spinning clock", "∞"], ["ticking accelerates"]),
 S("D34", 4, 8, 1.6, "void", "LOW", "and it sends all of it / home to its master", C("doombot.chest", 30, -14, 3.6, 28, crane=1.0),
   [B_("void.bot", (0, "robot_scan", "none"), (8, "robot_transmit", "none"))],
   "The Doombot raises one arm: a red beam fires up out of the void, packets riding it home.", "Arm up in 8 frames; beam extends.", ["red beam", "packets"], ["laser", "whoosh into C5"],
   handoff="BEAM CONTINUES → D35: the same red beam lands on the castle's antenna"),
 # ================================================================ C5 · the report (L9-L10)
 S("D35", 5, 9, 1.5, "castle", "WIDE-LOW", "doom always watches / through his robots", C("castle.tower", -20, -8, 14, 28),
   [], "Storm night: the red beam strikes the antenna on Doom's tower.", "Beam grows 8 frames.", ["beam"], ["zap", "thunder"]),
 S("D36", 5, 9, 1.4, "castle", "AERIAL", "so a thousand miles / away", C("castle.keep", 30, 25, 22, 24, push=0.1),
   [], "High wide of the castle; dotted arc and 1,000 MILES sticker.", "Push in.", ["1,000 MILES"], ["whoosh"]),
 S("D37", 5, 9, 1.4, "lab", "MCU", "the real doom", C("doom.head", 0, 0, 1.4, 50, push=0.06),
   [D_("lab.throne", (0, "throne_sit", "none"), (6, "throne_lean", "none"))],
   "Doom leans in, green INCOMING light on his mask.", "Lean 10 frames.", ["INCOMING glow"], ["alert beeps"]),
 S("D38", 5, 9, 1.4, "lab", "OTS", "opens the report / himself", C("doom.head", -20, 2, 2.1, 35, push=0.08),
   [D_("lab.throne", (0, "throne_sit", "none"), (6, "throne_point", "none"))],
   "He reaches toward the monitor wall; a green UI card (REPORT · INFINITE_VOID.REC) floats in and OPEN clicks.", "Point in 6 frames; OPEN lights at frame 14.", ["file icon"], ["click"]),
 S("D39", 5, 10, 1.5, "lab", "WIDE", "infinite void / delivered", C("doom.chest", 0, 6, 2.3, 30),
   [D_("lab.throne", (0, "throne_point", "none"), (4, "throne_clutch", "none"))],
   "Every monitor floods white with stars and data; Doom clutches his head. DELIVERED stamp.", "Recoil in 4 frames; shake.", ["white flood", "DELIVERED"], ["boom", "stamp thud"],
   handoff="CONTINUED ACTION → D40: still clutching, now on his knees"),
 # ================================================================ C6 · irony + loop (L11)
 S("D40", 6, 11, 1.6, "lab", "HIGH", "doom never stepped / into the domain", C("doom.head", 30, 25, 2.2, 35, orbit=10),
   [D_("lab.floor", (0, "kneel_clutch", "none"))],
   "Doom on his knees in the rune circle, monitors still white, stars swirling over the mask.", "Slow sway.", ["star swirl"], ["drone"]),
 S("D41", 6, 11, 1.4, "void", "MS", "but his own robot / brought it home", C("doombot.chest", 30, 4, 3.0, 35, push=0.05),
   [B_("void.bot", (0, "robot_transmit", "none"), (10, "robot_stand", "none"))],
   "The Doombot lowers its arm as the beam fades: delivery complete.", "Arm down 10 frames.", ["beam fade"], ["power-down"]),
 S("D42", 6, 11, 1.4, "castle", "MS", "and gojo / answers the question", C("gojoE.chest", 0, 4, 2.4, 40),
   [G_("castle.gojo", (0, "pockets", "gojo_calm"), c="gojoE")],
   "Back at the castle in the rain, Gojo turns to camera.", "Head turn 12 frames.", ["rain"], ["rain"]),
 S("D43", 6, 11, 1.8, "castle", "ECU", "with a smile", C("gojoE.head", 0, 2, 0.9, 70, push=0.06),
   [G_("castle.gojo", (0, "pockets", "gojo_grin"), c="gojoE")],
   "The Six Eyes and a wide grin; a sparkle. Loops to D01.", "Grin lands on frame 4.", ["sparkle"], ["sparkle", "synth sting"],
   handoff="LOOP → D01: the grin cuts back to Doom's mask and the question"),
]

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps03", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Doctor Doom Survive Gojo's Domain Expansion?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep03_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP03 · \"Could Doctor Doom Survive Gojo's Domain Expansion?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep03_storyboard_src.py`.", ""]
    cur = None
    for s in SHOTS:
        if s["clip"] != cur:
            cur = s["clip"]
            md += ["", f"## Clip C{cur}", ""]
        c = s["cam"]
        mv = ", ".join(f"{k} {v}" for k, v in c["move"].items()) or "locked"
        keys = "; ".join(f"**{x['c']}** @ {x['at']}: " + " → ".join(f"f{k[0]} {k[1]}" + (f" ({k[2]})" if k[2] else "") for k in x["keys"]) for x in s["cast"]) or "—"
        md += [f"### {s['id']} · line L{s['line']} · {s['set']} · {s['size']}", "", f"- **Line:** {LINES[s['line']]}",
               f"- **Caption:** {s['caption'] or '—'}", f"- **Picture:** {s['action']}",
               f"- **Camera:** {c['lens']} mm on `{c['target']}`, az {c['az']}°, el {c['el']}°, {c['dist']} m · move: {mv}",
               f"- **Animation keys:** {keys}", f"- **Body mechanics:** {s['mech']}",
               f"- **Effects:** {'; '.join(s['fx']) or '—'}", f"- **Sound:** {'; '.join(s['sfx']) or '—'}"]
        if s["handoff"]:
            md.append(f"- **Handoff:** {s['handoff']}")
        md.append("")
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep03-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
