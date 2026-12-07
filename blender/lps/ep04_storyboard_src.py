"""LPS-EP04 "Could Gojo Survive the Death Note?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep04_storyboard_src.py
Writes blender/lps/ep04_storyboard.json and docs/lps/ep04-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp04/sets04.tsx + the EP01-EP03 sets it reuses). Target times set the rhythm:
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

L_ = lambda at, *keys, yaw=180: dict(c="light", at=at, yaw=yaw, keys=K(*keys))
R_ = lambda at, *keys, yaw=210: dict(c="ryuk", at=at, yaw=yaw, keys=K(*keys))
T_ = lambda at, *keys, yaw=180: dict(c="thug", at=at, yaw=yaw, keys=K(*keys))

SHOTS = [
 # ================================================================ C1 · hook + the Death Note's rule (L1-L2)
 S("G01", 1, 1, 1.6, "night_street", "WIDE-LOW", "could gojo satoru", C("gojo.chest", 0, 6, 3.2, 28, push=0.05),
   [G_("nst.gojo", (0, "pockets", "gojo_smile"), yaw=0)],
   "Frame 0: Gojo in a rainy Shibuya crossing at night; the rain stops in a dome above him. Typeset claim: INFINITY vs DEATH NOTE.",
   "Breathing only; hanging drops jitter.", ["raindrop dome", "typeset claim"], ["rain", "low synth"]),
 S("G02", 1, 1, 1.5, "light_room", "MS", "survive the death note?", C("light.head", 70, 8, 1.6, 35, push=0.05),
   [L_("lroom.chair", (0, "sit_write", "kira_focus")), R_("lroom.ryuk", (0, "ryuk_apple", "ryuk_grin"))],
   "Light at his desk, pen over the open Death Note; Ryuk grins behind him with an apple.", "Pen hovers; Ryuk bites.", ["lamp glow"], ["pen click", "apple crunch"]),
 S("G03", 1, 2, 1.4, "light_room", "ECU", "write a person's name / in the death note", C("lroom.note", 0, 70, 0.5, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"))],
   "Top-down on the page: a name writes itself in ink, letter by letter.", "Handwriting progresses over 80% of the shot.", ["handwriting"], ["pen scratch"]),
 S("G04", 1, 2, 1.3, "light_room", "CU", "while picturing / their face", C("light.head", 70, 4, 0.9, 50),
   [L_("lroom.chair", (0, "sit_write", "eyes_closed"))],
   "Light's eyes close; a thought bubble shows the man's face.", "Eyes close over 4 frames.", ["thought bubble"], ["whoosh"]),
 S("G05", 1, 2, 1.3, "night_street", "MS", "and forty seconds later", C("thug.chest", 20, 4, 2.4, 35),
   [T_("nst.victim", (0, "stand_idle", "thug_angry"), (24, "chest_clutch", "thug_shock"), yaw=20)],
   "Across town, a criminal in the rain; a 40-second clock races down.", "Clutch in 8 frames.", ["40 s clock"], ["ticking"]),
 S("G06", 1, 2, 1.4, "night_street", "MS", "their heart stops", C("thug.chest", -30, 10, 2.2, 35),
   [T_("nst.victim", (0, "chest_clutch", "thug_shock"), (8, "kneel_chest", "thug_shock"), yaw=20)],
   "He drops to his knees; a heart icon flatlines.", "Drop 8 frames with a 2-frame settle.", ["flatline heart"], ["heartbeat stop", "thud"],
   handoff="CUT ON THE FALL → G07: the same rain, now hanging above Gojo"),
 # ================================================================ C2 · Infinity, then Light writes (L3-L4)
 S("G07", 2, 3, 1.4, "night_street", "CU", "gojo has infinity", C("gojo.head", 20, 30, 1.6, 40, crane=-0.2),
   [G_("nst.gojo", (0, "pockets", "gojo_smile"), yaw=0)],
   "From above: raindrops hang on an invisible shell around Gojo's head.", "Crane down.", ["raindrop dome", "shell shimmer"], ["shimmer"]),
 S("G08", 2, 3, 1.6, "night_street", "WIDE", "an invisible wall / that slows anything coming at him", C("nst.center", -90, 4, 5.4, 24),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), yaw=0), T_("nst.thug", (0, "aim_gun", "thug_angry"))],
   "Side view: a thug fires; the bullets slow and hang in the air in front of Gojo.", "Muzzle flash frame 0; bullets halve their gap every 8 frames.", ["muzzle flash", "bullets"], ["gunshot", "slow-mo whoosh"]),
 S("G09", 2, 3, 1.3, "night_street", "CU", "until it never touches him", C("nst.gap", -70, 2, 1.1, 40),
   [G_("nst.gojo", (0, "pockets", "gojo_smile"), yaw=0), T_("nst.thug_close", (0, "punch_extend", "thug_shock"))],
   "A punch stops a hand's width from his face; blue ripples.", "Fist trembles.", ["infinity ripples"], ["thud", "buzz"]),
 S("G10", 2, 3, 1.1, "night_street", "ECU", "not bullets", C("nst.bullet", -80, 0, 0.6, 50),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), yaw=0)],
   "Macro: a bullet tip frozen a centimetre from his jacket. ∞", "Locked.", ["∞"], ["tick"]),
 S("G11", 2, 3, 1.1, "night_street", "CU", "not fists", C("gojo.head", 10, 2, 1.0, 60),
   [G_("nst.gojo", (0, "pockets", "gojo_grin"), yaw=0)],
   "The blindfold and a cocky grin.", "Grin on frame 4.", ["sparkle"], ["sparkle"]),
 S("G12", 2, 4, 1.5, "light_room", "OTS", "so light yagami / turns on the news", C("lroom.tv", 0, 6, 1.6, 35),
   [L_("lroom.chair_tv", (0, "sit_lean_back", "kira_focus"), yaw=-90)],
   "Over Light's shoulder: the TV shows BREAKING — Gojo in a studio graphic.", "Head tilts 3°.", ["TV news"], ["news sting"]),
 S("G13", 2, 4, 1.4, "light_room", "CU", "sees the strongest / sorcerer alive", C("light.head", 0, 2, 1.0, 50),
   [L_("lroom.chair_tv", (0, "sit_lean_back", "kira_focus"), (14, "sit_lean_back", "kira_smirk"), yaw=-90)],
   "Light's face in blue TV light; a slow smirk.", "Smirk lands frame 14.", ["TV glow"], ["hum"]),
 S("G14", 2, 4, 1.6, "light_room", "ECU", "and writes / gojo satoru", C("lroom.note", 0, 70, 0.5, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"))],
   "Top-down: under the first name, 'Gojo Satoru' writes itself.", "Handwriting over 80%.", ["handwriting"], ["pen scratch"]),
 S("G15", 2, 4, 1.6, "student_note", "MS", "the way you write / your crush's name", C("you.head", 25, 4, 1.3, 40),
   [dict(c="you", at="student.chair", yaw=0, keys=K((0, "sit_write", "crush_blush")))],
   "You at your desk, writing a crush's name surrounded by hearts.", "Pen loops.", ["hearts"], ["pen scratch", "aww"]),
 S("G16", 2, 4, 1.3, "light_room", "MS", "in a notebook", C("light.head", 120, 10, 2.0, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"), (8, "sit_lean_back", "kira_grin")), R_("lroom.ryuk", (0, "ryuk_laugh", "ryuk_grin"))],
   "Light leans back with a grin; Ryuk laughs behind him.", "Lean 8 frames.", [], ["Ryuk laugh", "whoosh into C3"],
   handoff="NAME → MAN: the name on the page cuts to Gojo lifting his blindfold"),
 # ================================================================ C3 · Six Eyes see nothing; the heart stops (L5-L6)
 S("G17", 3, 5, 1.4, "night_street", "MCU", "gojo's six eyes", C("gojo.head", 0, 2, 1.3, 50, push=0.06),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), (8, "lift_blindfold", "gojo_calm"), yaw=0)],
   "Gojo hooks the blindfold up: blue Six Eyes.", "Hand up 8 frames; blindfold off at 55%.", ["eye shine"], ["cloth swish", "chime"]),
 S("G18", 3, 5, 1.6, "night_street", "ECU", "can see every / cursed technique coming", C("gojoE.eyes", 0, 0, 0.55, 85),
   [G_("nst.gojo", (0, "lift_blindfold", "gojo_calm"), yaw=0, c="gojoE")],
   "The eyes, with scanning HUD rings.", "Pupils sweep left-right.", ["scan rings"], ["scan beeps"]),
 S("G19", 3, 5, 1.6, "night_street", "OTS", "but the notebook / isn't cursed energy", C("gojoE.chest", 160, 12, 3.0, 30),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), yaw=0, c="gojoE")],
   "Behind Gojo over the city: HUD reads CURSED ENERGY 0; a notebook icon with ✕.", "Locked.", ["HUD readout", "notebook ✕"], ["error blip"]),
 S("G20", 3, 5, 1.6, "night_street", "WIDE-HIGH", "so there's nothing / to see", C("nst.center", 0, 25, 7, 24),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), yaw=0, c="gojoE")],
   "High wide: Gojo alone in the empty crossing; nothing is coming.", "Slow drift.", ["rain"], ["rain", "distant traffic"]),
 S("G21", 3, 6, 1.5, "night_street", "MS", "forty seconds later", C("gojoE.chest", 10, 4, 3.0, 35),
   [G_("nst.gojo", (0, "walk_a", "gojo_calm"), yaw=0, c="gojoE")],
   "Gojo strolls toward camera; the 40-second clock hits 0.", "Walk cycle.", ["40 s clock at 0"], ["tick", "tick", "ding"]),
 S("G22", 3, 6, 1.5, "night_street", "MS", "infinity has / nothing to stop", C("gojoE.chest", 60, 6, 2.2, 35),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), yaw=0, c="gojoE")],
   "The Infinity shell shimmers, untouched: nothing is flying at him.", "Locked.", ["shell shimmer"], ["shimmer"]),
 S("G23", 3, 6, 1.8, "xray", "XRAY", "because a heart attack / doesn't fly at you", C("xray.heart", 0, 4, 1.3, 35, push=0.25),
   [], "X-ray push into Gojo's chest: the heart beats, falters, stops. EKG flatlines.", "Beat slows over 45%, then still.", ["x-ray", "EKG"], ["heartbeat", "flatline"]),
 S("G24", 3, 6, 1.5, "night_street", "MS", "it starts / inside your chest", C("gojoE.chest", -20, 6, 2.0, 40),
   [G_("nst.gojo", (0, "pockets", "gojo_pain"), (5, "chest_clutch", "gojo_pain"), (20, "kneel_chest", "gojo_pain"), yaw=0, c="gojoE")],
   "Gojo grabs his chest and goes down to one knee.", "Clutch 5 frames, kneel 10.", [], ["thud"],
   handoff="CONTINUED ACTION → G25: his eye, mid-fall"),
 # ================================================================ C4 · the hinge + Reverse Cursed Technique (L7-L8)
 S("G25", 4, 7, 1.6, "night_street", "ECU", "but gojo has / one more trick", C("gojoE.eyes", 0, 0, 0.9, 85, push=0.35),
   [G_("nst.gojo", (0, "kneel_chest", "gojo_pain"), (14, "kneel_chest", "gojo_grin"), yaw=0, c="gojoE")],
   "Hinge: a strong push into one blue eye; the grin comes back.", "Camera push 35%.", ["eye shine"], ["record scratch", "whoosh"]),
 S("G26", 4, 8, 1.6, "xray", "XRAY", "his reverse cursed technique / heals anything", C("xray.heart", 20, 4, 0.9, 40),
   [], "Inside the chest: a white-green ring sweeps through; the heart jolts and beats again. EKG spikes back.", "Restart at 35%.", ["RCT ring", "EKG"], ["defib thump", "heartbeat"]),
 S("G27", 4, 8, 1.6, "night_street", "MS", "in an instant / so his heart stops restarts", C("gojoE.chest", 15, 4, 2.4, 35),
   [G_("nst.gojo", (0, "kneel_chest", "gojo_calm"), (10, "dust_off", "gojo_smile"), yaw=0, c="gojoE")],
   "Gojo stands, glowing faintly, and dusts off his jacket.", "Stand 10 frames.", ["RCT glow"], ["swish"]),
 S("G28", 4, 8, 1.5, "night_street", "WIDE", "and he just / keeps walking", C("gojoE.chest", 170, 8, 3.2, 28),
   [G_("nst.gojo", (0, "walk_a", "gojo_smile"), yaw=0, c="gojoE")],
   "From behind: he walks off through the crossing.", "Walk cycle.", [], ["footsteps", "rain"]),
 S("G29", 4, 8, 1.2, "light_room", "CU", "", C("light.head", 0, 2, 1.0, 50),
   [L_("lroom.chair_tv", (0, "sit_lean_back", "kira_focus"), yaw=-90)],
   "The TV: LIVE, STILL WALKING. Light's eyes narrow.", "Lids lower over 6 frames.", ["TV glow"], ["hum"],
   handoff="EYES → SMILE: Light's narrowed eyes become the smile that opens C5"),
 # ================================================================ C5 · the rule, the orders (L9-L10)
 S("G30", 5, 9, 1.2, "light_room", "CU", "light smiles", C("light.head", 40, -8, 0.95, 50),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"), (6, "sit_write", "kira_grin"))],
   "Back at the desk: the smile.", "Smile lands frame 6.", [], ["sting"]),
 S("G31", 5, 9, 1.9, "light_room", "ECU", "because the death note / also controls what you do / before you die", C("lroom.note", 0, 65, 0.55, 35, orbit=10),
   [L_("lroom.chair", (0, "sit_write", "kira_grin"))],
   "The rules page: 'details of the death may be written within 6 minutes 40 seconds' highlighted.", "Orbit 10°.", ["rule highlight"], ["page turn"]),
 S("G32", 5, 9, 1.8, "light_room", "MS", "if you write it within / six minutes", C("light.chest", 110, 14, 1.8, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"))],
   "Light writes fast; a 6:40 timer starts counting down.", "Pen hand scribbles (6-frame loop).", ["6:40 timer"], ["pen scratch", "ticking"]),
 S("G33", 5, 9, 1.2, "light_room", "LOW", "and forty seconds", C("ryuk.head", 20, -6, 1.4, 40),
   [R_("lroom.ryuk", (0, "ryuk_apple", "ryuk_grin"), (8, "ryuk_laugh", "ryuk_grin"))],
   "Low angle on Ryuk laughing.", "Laugh shake.", [], ["Ryuk laugh"]),
 S("G34", 5, 10, 1.5, "light_room", "ECU", "so light writes / gojo satoru", C("lroom.note", 0, 70, 0.5, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"))],
   "The page: three new lines of orders write themselves under Gojo's name.", "Handwriting over 80%.", ["handwriting"], ["pen scratch"]),
 S("G35", 5, 10, 1.4, "night_street", "CU", "switches off his infinity", C("gojoE.head", 15, 12, 1.5, 40),
   [G_("nst.gojo", (0, "pockets", "gojo_calm"), (8, "pockets", "gojo_surprise"), yaw=0, c="gojoE")],
   "The hanging raindrops fall all at once; rain hits Gojo for the first time.", "Drops fall from frame 4.", ["falling dome"], ["rain splash", "glass break"]),
 S("G36", 5, 10, 1.3, "night_street", "MS", "stops healing himself", C("gojoE.chest", -25, 4, 1.6, 40),
   [G_("nst.gojo", (0, "chest_clutch", "gojo_pain"), yaw=0, c="gojoE")],
   "The healing glow on his chest fades out.", "Glow fades over 60%.", ["RCT glow fade"], ["power-down"]),
 S("G37", 5, 10, 1.5, "xray", "XRAY", "and dies / of a heart attack", C("xray.heart", 0, 4, 1.1, 40),
   [], "The heart beats twice and stops; EKG flatline.", "Stop at 40%.", ["EKG flatline"], ["heartbeat", "flatline"],
   handoff="SILENCE: 0.5 s of near-silence, then the verdict"),
 # ================================================================ C6 · verdict + open loop (L11)
 S("G38", 6, 11, 1.6, "night_street", "WIDE-HIGH", "gojo does not survive / the death note", C("gojoE.chest", 30, 25, 4.0, 28),
   [G_("nst.gojo", (0, "kneel_slump", "gojo_still"), yaw=0, c="gojoE")],
   "High wide: Gojo slumped on his knees in the rain, blindfold on the ground. Stamp: DOES NOT SURVIVE.", "Still.", ["verdict stamp"], ["stamp thud"]),
 S("G39", 6, 11, 1.1, "light_room", "MS", "and the next name / light writes", C("light.head", 120, 10, 1.8, 35),
   [L_("lroom.chair", (0, "sit_lean_back", "kira_grin"), (8, "sit_write", "kira_focus")), R_("lroom.ryuk", (0, "ryuk_apple", "ryuk_grin"))],
   "Light leans in again, pen ready; Ryuk watches.", "Lean 8 frames.", [], ["pen click"]),
 S("G40", 6, 11, 1.1, "light_room", "ECU", "belongs to", C("lroom.note", 0, 70, 0.5, 35),
   [L_("lroom.chair", (0, "sit_write", "kira_focus"))],
   "A blank line; the pen touches down on the first letter — cut. Loops to G01.", "First stroke.", ["handwriting"], ["pen touch"],
   handoff="LOOP → G01: the open question"),
]

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps04", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Gojo Survive the Death Note?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep04_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP04 · \"Could Gojo Survive the Death Note?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep04_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep04-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
