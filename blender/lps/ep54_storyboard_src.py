"""EP54 "Could Patrick Jane Catch Dexter Without His Lab?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep54_storyboard_src.py
Writes blender/lps/ep54_storyboard.json and docs/lps/ep54-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp54/sets54.tsx). Target times set the rhythm:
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

JA_ = lambda at, *keys, yaw=999: dict(c="jane", at=at, yaw=yaw, keys=K(*keys))
DX_ = lambda at, *keys, yaw=999: dict(c="dexter", at=at, yaw=yaw, keys=K(*keys))
P_ = lambda c, at, *keys, yaw=999: dict(c=c, at=at, yaw=yaw, keys=K(*keys))
TABLE = lambda je="jane_calm", de="dex_smile", jp="jane_lean", dp="dex_sit": [JA_("i.jane", (0, jp, je)), DX_("i.dex", (0, dp, de))]
DETS = lambda e="cop_hard": [P_("d1", "b.d1", (0, "stand_idle", e)), P_("d2", "b.d2", (0, "stand_idle", e)), P_("d3", "b.d3", (0, "stand_idle", e))]

SHOTS = [
 # ================================================================ C1 · hook + threat (L1-L2)
 S("D01", 1, 1, 1.2, "interview", "WIDE", "could patrick jane catch", C("i.center", 40, 16, 2.7, 22, push=0.05),
   TABLE(),
   "Frame 0: the interview room. Jane and Dexter face each other across the steel table; Dexter mid-smile. Text: WITHOUT HIS LAB (LAB struck through).",
   "Fluorescent flickers once; Dexter's smile holds a beat too long.", ["frame-0 hook text", "troffer flicker"], ["tube buzz (short)", "chair creak"]),
 S("D02", 1, 1, 0.9, "interview", "CU", "dexter without his lab?", C("dexter.head", 0, 3, 1.0, 50, push=0.05),
   [DX_("i.dex", (0, "dex_sit", "dex_smile"))],
   "Dexter's practised smile, cold light on it.", "Smile is perfectly still.", [], []),
 S("D03", 1, 2, 1.5, "lab", "WIDE", "dexter morgan has killed over a hundred people", C("l.center", 30, 10, 4.6, 24, push=0.04),
   [DX_("l.dex", (0, "dex_bench", "dex_blank"))],
   "The bright Miami lab: Dexter at the stainless bench, sun stripes on the terrazzo.", "Leans into the microscope.", ["sun stripes"], ["lab hum (short)"]),
 S("D04", 1, 2, 1.4, "lab", "INSERT", "the lab hunting him is his office", C("l.door", 0, 2, 1.5, 40),
   [],
   "His nameplate on the lab door glass: DEXTER MORGAN · BLOOD SPATTER ANALYST.", "Slow push on the name.", ["nameplate"], ["glass tap"]),
 S("D05", 1, 2, 1.7, "lab", "INSERT", "every blood sample lands", C("l.desk", 20, 30, 1.2, 35),
   [],
   "A blood vial drops onto his desk, bounces once and rolls against the photo frame.", "Vial: gravity + bounce + rolling friction (physkit).", ["vial drop"], ["glass clink", "roll"]),
 S("D06", 1, 2, 1.6, "lab", "CU", "on the killer's desk", C("dexter.head", 25, 4, 1.1, 50),
   [DX_("l.dex", (0, "dex_bench", "dex_blank"), (16, "dex_bench", "dex_smile"))],
   "Dexter glances at the vial; the faintest smile.", "Head turn (spring), smile lands late.", [], []),
 # ================================================================ C2 · Jane + the rule (L3-L5)
 S("D07", 2, 3, 1.3, "bullpen", "WIDE", "patrick jane catches murderers for a living", C("jane.chest", 15, 16, 3.0, 28),
   [JA_("b.jane", (0, "jane_couch", "jane_closed"))],
   "Homicide bullpen, warm afternoon: Jane stretched on his leather couch, eyes closed, tea on the side table.", "Slow breathing.", ["window light"], ["leather creak"]),
 S("D08", 2, 3, 1.0, "bullpen", "CU", "no lab", C("jane.head", 10, 8, 1.0, 50),
   [JA_("b.jane", (0, "jane_couch", "jane_closed"), (12, "jane_couch", "jane_read"))],
   "His eyes open.", "Lids lift, gaze sharpens.", ["NO LAB"], ["soft hit"]),
 S("D09", 2, 3, 1.1, "bullpen", "MS", "no evidence", C("jane.chest", 20, 6, 2.2, 35),
   [JA_("b.jane", (0, "jane_couch", "jane_read"), (8, "jane_tea_sit", "jane_smirk"))],
   "He sits up in one easy motion. NO EVIDENCE.", "Spine rises through the spring; legs uncross.", ["NO EVIDENCE"], ["soft hit"]),
 S("D10", 2, 4, 1.6, "bullpen", "MS", "he reads people", C("jane.chest", -25, 6, 2.6, 32, orbit=10),
   [JA_("b.janeStand", (0, "jane_tea_stand", "jane_read"))] + DETS("cop_hard"),
   "Jane among the detectives, tea in hand, reading each of them.", "Head turns person to person.", ["read lines"], ["spoon tink"]),
 S("D11", 2, 4, 1.5, "bullpen", "CU", "one conversation is all the trap he needs", C("jane.head", 0, 3, 1.0, 50, push=0.06),
   [JA_("b.janeStand", (0, "jane_tea_stand", "jane_smirk"))],
   "Jane's small smile.", "Calm tilt.", [], []),
 S("D12", 2, 5, 1.6, "dexapt", "MS", "because dexter survives by controlling every scene", C("dexter.chest", 90, 6, 2.2, 32),
   [DX_("a.mirror", (0, "dex_sink", "dex_blank"))],
   "Night, Dexter's bathroom: he leans on the sink, facing the mirror, subway tile, cold light.", "Weight on both arms.", ["mirror"], ["tap drip"]),
 S("D13", 2, 5, 1.4, "dexapt", "CU", "every smile rehearsed", C("dexter.head", 0, 2, 0.9, 50),
   [DX_("a.mirror", (0, "dex_sink", "dex_blank"), (10, "dex_sink", "dex_smile"), (28, "dex_sink", "dex_blank"))],
   "From the mirror: he tries the smile on, then takes it off. MIRROR frame.", "Smile on, smile off.", ["mirror frame"], []),
 S("D14", 2, 5, 1.6, "interview", "MS", "so jane builds him a scene", C("jane.chest", 40, 10, 2.6, 30, push=0.07),
   [JA_("i.janeStand", (0, "jane_set_chair", "jane_calm"))],
   "Jane, alone in the interview room, squares a chair to the table.", "Bends, places, straightens.", [], ["chair scrape"]),
 S("D15", 2, 5, 1.6, "interview", "INSERT", "he doesn't know he's in", C("i.table", 30, 35, 1.1, 35),
   [],
   "His tea set down at his place; the case folder squared beside it.", "Cup settles on the saucer.", [], ["cup on saucer"]),
 # ================================================================ C3 · the department + the three details (L6-L7)
 S("D16", 3, 6, 1.4, "interview", "WIDE", "jane interviews the department", C("i.center", 120, 12, 3.6, 24),
   [JA_("i.jane", (0, "jane_lean", "jane_read")), P_("d2", "i.det", (0, "dex_sit", "cop_hard"))],
   "A detective in Dexter's chair; Jane leaning in.", "Small nods.", [], ["pen click"]),
 S("D17", 3, 6, 1.4, "bullpen", "MS", "dexter brings donuts", C("dexter.chest", 25, 18, 2.8, 30),
   [DX_("b.dexIn", (0, "dex_carry", "dex_smile"))],
   "Dexter arrives with a pink box of donuts, the model colleague.", "Walk-in settle.", [], ["box shuffle"]),
 S("D18", 3, 6, 1.4, "bullpen", "CU", "smiles right on cue", C("dexter.head", 5, 3, 1.0, 50),
   [DX_("b.dexIn", (0, "dex_carry", "dex_blank"), (6, "dex_carry", "dex_smile"))],
   "The smile clicks on, exactly on time. A clock ticks beside his head.", "Smile snaps on at the tick.", ["clock graphic"], ["tick"]),
 S("D19", 3, 6, 1.2, "bullpen", "MS", "grief perfectly on schedule", C("jane.head", 30, 4, 1.6, 45, orbit=7),
   [JA_("b.jane", (0, "jane_tea_sit", "jane_read"))],
   "From the couch, Jane watches over his cup.", "Sip, eyes over the rim.", [], ["sip"]),
 S("D20", 3, 7, 1.0, "bullpen", "CU", "then jane plants three little details", C("d1.head", 30, 4, 1.4, 45),
   [P_("d1", "b.d1", (0, "stand_idle", "cop_hard")), JA_("b.janeStand", (0, "jane_tea_stand", "jane_calm"))],
   "Whisper 1: Jane at one detective's ear.", "Lean in (spring).", ["whisper 1"], ["whisper"]),
 S("D21", 3, 7, 0.9, "bullpen", "CU", "three different", C("d2.head", -30, 4, 1.4, 45),
   [P_("d2", "b.d2", (0, "stand_idle", "cop_hard"))],
   "Whisper 2.", "Head turn.", ["whisper 2"], ["whisper"]),
 S("D22", 3, 7, 0.9, "bullpen", "CU", "ears", C("d3.head", 20, 4, 1.4, 45),
   [P_("d3", "b.d3", (0, "stand_idle", "cop_hard"))],
   "Whisper 3.", "Head turn.", ["whisper 3"], ["whisper"]),
 S("D23", 3, 7, 1.8, "bullpen", "INSERT", "by morning one of them has travelled", C("b.phone", 20, 30, 1.3, 35),
   [],
   "Dawn in the empty office: a desk phone's light starts blinking.", "Blink every 6 frames.", ["dawn light", "phone blink"], ["phone buzz"]),
 # ================================================================ C4 · the counter + hinge (L8-L9)
 S("D24", 4, 8, 1.4, "bullpen", "MS", "here's the problem", C("dexter.chest", 160, 6, 2.6, 32),
   [DX_("b.board", (0, "dex_board", "dex_blank"))],
   "Dexter calm at the case board, pinning a photo.", "Arm up, pin pressed.", [], ["pin push"]),
 S("D25", 4, 8, 1.2, "bullpen", "CU", "dexter reads people too", C("dexter.head", 25, 4, 0.95, 50),
   [DX_("b.board", (0, "dex_board", "dex_cold"))],
   "He looks back over his shoulder: the same reading eyes.", "Head turn back (spring).", [], []),
 S("D26", 4, 8, 1.3, "bullpen", "INSERT", "and builds jane a better suspect", C("b.boardC", 0, 0, 1.6, 35, push=0.06),
   [],
   "The wrong man's photo, pinned dead centre, circled in red.", "Push in.", ["red circle"], ["marker squeak"]),
 S("D27", 4, 8, 1.4, "bullpen", "WIDE", "wrong man", C("b.center", 30, 12, 4.2, 26),
   [P_("d1", "b.cuffed", (0, "cop_cuffed", "cop_shock")), P_("d2", "b.escort", (0, "cop_escort", "cop_hard"))],
   "Cuffs on the wrong wrists: the detective is led away.", "Cuffed walk, head down.", ["cuffs"], ["cuffs click"]),
 S("D28", 4, 8, 0.9, "bullpen", "CU", "wrong arrest", C("jane.head", 20, 4, 1.1, 50, push=0.09),
   [JA_("b.janeStand", (0, "jane_tea_stand", "jane_read"))],
   "Jane watches. Not surprised.", "Still.", [], []),
 S("D29", 4, 9, 1.9, "interview", "MS", "but that detail had one listener", C("jane.chest", 30, 8, 2.4, 32),
   [JA_("i.janeStand", (0, "jane_tea_stand", "jane_calm"))],
   "HINGE. Jane alone; he sets the tea down. One line.", "Cup lowers to the table (slow).", [], ["silence", "cup"]),
 # ================================================================ C5 · the fourth detail (L10-L11)
 S("D30", 5, 10, 1.6, "interview", "INSERT", "the frame was built from a fourth detail", C("i.table", 0, 60, 1.4, 35),
   [],
   "A card flips on the table: DETAIL 4.", "Card flip.", ["card flip"], ["card flip"]),
 S("D31", 5, 10, 1.6, "lab", "MS", "one told to a single man alone", C("l.center", 60, 8, 3.2, 30, orbit=8),
   [JA_("l.jane", (0, "jane_tea_stand", "jane_calm")), DX_("l.dex2", (0, "stand_idle", "dex_blank"))],
   "Days earlier, in the lab: Jane tells Dexter something, just the two of them. (cooler grade)", "Lean in, pull back.", ["flashback grade"], ["lab hum (short)"]),
 S("D32", 5, 11, 1.4, "interview", "CU", "so jane says it calmly", C("jane.head", 15, 3, 1.0, 50),
   [JA_("i.jane", (0, "jane_lean", "jane_calm"))],
   "Jane, gentle, at the table.", "Calm tilt.", [], []),
 S("D33", 5, 11, 1.8, "dexapt", "INSERT", "a hundred victims a hundred blood slides", C("a.ac", 18, 14, 0.95, 36),
   [],
   "Cutaway: behind the AC grille, a wooden box of glass slides, a drop of blood on each.", "Grille fades to show the box.", ["cutaway"], ["glass tick"]),
 S("D34", 5, 11, 1.8, "dexapt", "WIDE", "one little box behind the air conditioner", C("a.ac", 0, 4, 2.6, 30, push=0.12),
   [],
   "Dexter's dark apartment: neon through the blinds, the window AC unit humming. Slow push.", "Push in on the unit.", ["neon"], ["AC hum (short)"]),
 S("D35", 5, 11, 1.4, "interview", "CU", "in dexter's apartment", C("dexter.head", 0, 3, 1.0, 50),
   [DX_("i.dex", (0, "dex_sit", "dex_blank"))],
   "Dexter's face does not move.", "Nothing.", [], []),
 # ================================================================ C6 · the eyes + open end (L12-L13)
 S("D36", 6, 12, 1.4, "interview", "MS", "jane never found a single slide", C("jane.chest", 25, 6, 2.4, 32),
   [JA_("i.jane", (0, "jane_lean", "jane_calm"), (12, "jane_tea_sit", "jane_smirk"))],
   "Jane sits back.", "Spine back (spring).", [], ["chair creak"]),
 S("D37", 6, 12, 1.2, "interview", "ECU", "he just watches dexter's eyes", C("dexter.eyes", 0, 0, 0.55, 75, push=0.06),
   [DX_("i.dex", (0, "dex_sit", "dex_blank"))],
   "Dexter's eyes, perfectly still.", "Still.", [], ["heartbeat"]),
 S("D38", 6, 12, 1.2, "interview", "ECU", "they move", C("dexter.eyes", 0, 0, 0.55, 75),
   [DX_("i.dex", (0, "dex_sit", "dex_blank"), (12, "dex_sit", "dex_glance"))],
   "His eyes flick sideways.", "Saccade (3 frames).", ["eye flick"], ["tiny tick"]),
 S("D39", 6, 12, 1.3, "dexapt", "INSERT", "to the vent", C("a.ac", 0, 0, 0.8, 50, push=0.1),
   [],
   "The AC vent grille.", "Push in.", [], ["AC rattle"]),
 S("D40", 6, 13, 1.4, "interview", "CU", "dexter hid that secret for twenty years", C("dexter.head", 20, 3, 1.1, 50),
   [DX_("i.dex", (0, "dex_sit", "dex_glance"), (10, "dex_sit", "dex_blank"))],
   "Dexter's eyes come back; the smile tries to return.", "Smile re-engages, too late.", [], []),
 S("D41", 6, 13, 1.6, "door", "WIDE", "and the first thing he did", C("x.center", 20, 6, 3.6, 28),
   [DX_("x.dex", (0, "walk_a", "dex_cold"))],
   "Night, his front door: porch light, moths, wet concrete. Dexter walks up fast.", "Walk; keys.", ["porch light"], ["footsteps", "keys"]),
 S("D42", 6, 13, 1.6, "door", "MS", "the second he got home was", C("x.door", 0, 4, 2.2, 32, push=0.08),
   [DX_("x.dex", (0, "stand_idle", "dex_cold"))],
   "The door swings open into the dark; cut mid-word.", "Door opens on its hinge.", ["freeze", "‘…’"], ["lock click", "cut"],
   handoff="LOOP → D01: the interview table"),
]

BG = {
 "D01": "Interview room: cinder-block walls, worn linoleum, a flickering fluorescent troffer, the two-way mirror, wire-glass door, wall clock.",
 "D02": "Cinder block soft behind, troffer glow.", "D03": "Lab: glass partition, stainless benches, vial racks, sun stripes through the blinds on terrazzo.",
 "D04": "Lab door glass, nameplate, the lab blurred behind.", "D05": "His desk: family photo, mug, keyboard, spatter monitor.",
 "D06": "Light box with evidence bags behind.", "D07": "Bullpen: desks, glowing monitors, case board, windows with blinds and palms, the leather couch.",
 "D08": "Couch leather, window light.", "D09": "Side table with the tea set.", "D10": "Desks, detectives, afternoon light.",
 "D11": "Blinds bokeh.", "D12": "Night bathroom: subway tile, sink, the mirror, cold light.", "D13": "Mirror frame, tile behind him.",
 "D14": "Interview room, empty, folder on the table.", "D15": "The table: folder, legal pad, pen, styrofoam cup, his tea.",
 "D16": "Interview room, two-way mirror.", "D17": "Bullpen, desks, windows.", "D18": "Window blinds behind his head.",
 "D19": "Couch, side table.", "D20": "Desks blurred.", "D21": "Filing cabinets.", "D22": "Water cooler.",
 "D23": "Dawn: purple light, empty desks, a blinking phone.", "D24": "The case board: photos, red string.",
 "D25": "Case board behind.", "D26": "The board: the wrong man's photo circled.", "D27": "Bullpen, detectives watching.",
 "D28": "Blinds.", "D29": "Interview room, alone, the troffer humming.", "D30": "Table top, folder.",
 "D31": "Lab, cooler flashback grade.", "D32": "Cinder block.", "D33": "Inside the wall: the slide box.",
 "D34": "Apartment at night: neon through blinds, couch, lamp, ceiling fan, the AC unit.", "D35": "Cinder block.",
 "D36": "Interview room.", "D37": "Black.", "D38": "Black.", "D39": "The AC grille.", "D40": "Interview room.",
 "D41": "Exterior: stucco, porch light, wet concrete, stair rail, potted palm, neon far off.", "D42": "The dark doorway.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps54", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Patrick Jane Catch Dexter Without His Lab?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep54_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP54 · \"Could Patrick Jane Catch Dexter Without His Lab?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep54_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep54-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
