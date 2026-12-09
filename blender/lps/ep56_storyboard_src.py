"""EP56 "Could L Catch Johan Without Becoming His Pawn?" — storyboard source (nine linked clips).

Run:  python3 blender/lps/ep56_storyboard_src.py
Writes blender/lps/ep56_storyboard.json and docs/lps/ep56-storyboard.md.
Conventions as in ep55_storyboard_src.py; anchors are the Three.js set anchors (src/LpsEp56/sets56.tsx).
Hands: grips, finger life and holding physics are layered in src/LpsEp56/Episode.tsx (HANDS table, src/Lps/handkit.ts).
"""
import json, os

FPS = 30
ROOT = os.path.dirname(os.path.abspath(__file__))
C = lambda target, az, el, dist, lens, **move: dict(target=target, az=az, el=el, dist=dist, lens=lens, move=move)
K = lambda *keys: [list(k) for k in keys]


def S(id, clip, line, dur, set, size, caption, cam, cast, action, mech, fx, sfx, handoff=""):
    return dict(id=id, clip=clip, line=line, dur=dur, set=set, size=size, caption=caption, cam=cam, cast=cast,
                action=action, mech=mech, fx=fx, sfx=sfx, handoff=handoff)


P_ = lambda c, at, *keys, yaw=999: dict(c=c, at=at, yaw=yaw, keys=K(*keys))
L_ = lambda at, *keys, yaw=999: P_("l56", at, *keys, yaw=yaw)
J_ = lambda at, *keys, yaw=999: P_("johan56", at, *keys, yaw=yaw)

SHOTS = [
 # ================================================================ C1 · hook + threat (L1-L2)
 S("F01", 1, 1, 1.3, "warm", "MS", "could l catch johan", C("johan56.chest", 10, 4, 2.4, 32, push=0.05),
   [J_("w.johan", (0, "johan_explain", "johan_smile"))],
   "Frame 0: Johan smiling in soft warm light, one hand raised as if explaining something kind. Behind him in the dark doorway, a shadow holds a knife. Title: L vs JOHAN.",
   "Explaining hand: slow wrist turn, fingers rolling open.", ["frame-0 title", "doorway shadow"], ["low string pad hit (short)"]),
 S("F02", 1, 1, 1.0, "lroom", "CU", "without becoming his pawn", C("l56.head", 20, 2, 0.9, 55),
   [L_("l.L", (0, "l_thumb", "l_stare"))],
   "L's eyes in the cold screen glow, thumb at his lips.", "Thumb presses the lip; a slow blink.", ["screen glow"], ["screen hum (short)"]),
 S("F03", 1, 2, 1.4, "warm", "INSERT", "johan liebert never touches a weapon", C("johan56.hand_r", 40, 0, 0.6, 50),
   [J_("w.johan", (0, "johan_explain", "johan_smile"))],
   "Johan's open hand, close: clean, relaxed fingers that never hold anything.", "Fingers roll open one by one (cascade), wrist turns.", [], []),
 S("F04", 1, 2, 1.3, "warm", "MS", "one conversation", C("johan56.chest", -40, 4, 2.6, 32),
   [J_("w.johan", (0, "johan_explain", "johan_soft")), P_("vic1", "w.vic", (0, "stand_idle", "vic_smile"))],
   "Johan talking to an ordinary man; the man's smile goes empty.", "Talking hand waves softly; the man nods.", [], []),
 S("F05", 1, 2, 1.4, "kitchen", "INSERT", "a man picks up a knife", C("vic1.hand_r", 60, 15, 0.75, 45),
   [P_("vic1", "k.vic", (0, "vic_reach", "vic_smile"), (15, "vic_reach_grip", "vic_smile"))],
   "Night kitchen: his hand reaches the knife block, fingers close round a handle, the knife slides out.", "Reach → fingers wrap (power grip rolls closed) → lift; the knife lags the hand.", ["dripping tap"], ["knife slide", "tap drip"]),
 S("F06", 1, 2, 1.1, "kitchen", "MS", "a man picks up a knife", C("vic1.chest", 20, 4, 1.8, 40),
   [P_("vic1", "k.vic", (0, "vic_knife", "vic_smile"), yaw=0)],
   "He stands holding it loose at his side, smiling at nothing.", "Knife sways with his breathing.", [], []),
 S("F07", 1, 2, 1.2, "river", "WIDE", "another smiles", C("vic2.chest", 15, 6, 4.2, 28),
   [P_("vic2", "r.rail", (0, "vic_rail", "vic_smile"))],
   "A stone bridge at night: a man stands on the balustrade, arms out, smiling.", "Balancing sway.", ["fog", "lamps", "water"], ["river (short)"]),
 S("F08", 1, 2, 1.3, "river", "MS", "and steps off a bridge", C("vic2.chest", 30, -10, 3.2, 32),
   [P_("vic2", "r.rail", (0, "vic_rail", "vic_smile"))],
   "He tips forward off the rail and drops out of frame; rings spread on the water.", "Topple + gravity drop.", ["ripples"], ["cloth whoosh", "distant splash"]),
 # ================================================================ C2 · the plant (L3)
 S("F09", 2, 3, 1.2, "warm", "MS", "johan cannot reach l", C("johan56.chest", 0, 4, 2.0, 35),
   [J_("w.johan", (0, "johan_stand", "johan_soft"), (10, "johan_explain", "johan_soft"))],
   "Johan's hand rises, palm out, toward the lens; it stops short.", "Arm lifts through the spring; fingers open.", [], []),
 S("F10", 2, 3, 1.3, "lroom", "WIDE", "no face no name", C("l.center", 165, 12, 3.4, 26, push=0.04),
   [L_("l.L", (0, "l_thumb", "l_stare"))],
   "L's room in the dark: one glowing screen; L crouched on his chair, back to us.", "Still; screen flicker.", ["screen glow"], []),
 S("F11", 2, 3, 1.3, "lroom", "INSERT", "just a dark room and one screen", C("l.screen", 0, 2, 1.4, 40, push=0.05),
   [],
   "The screen: a white field with one black gothic L.", "Slow push.", [], ["screen hum"]),
 S("F12", 2, 3, 1.5, "lroom", "MS", "twenty years and nobody has pointed at l", C("l56.head", 30, 18, 0.95, 42),
   [L_("l.L", (0, "l_thumb", "l_stare"))],
   "L crouched on the chair, thumb at his lips, face lit cold by the screen; sugar towers on the desk.", "Thumb taps the lip twice.", ["counter: 20 YEARS"], []),
 S("F13", 2, 3, 1.3, "lroom", "MS", "nobody has pointed at l", C("l56.hand_r", -30, 12, 0.7, 42),
   [L_("l.L", (0, "l_thumb", "l_think"), (14, "l_cube", "l_stare")), P_("watari", "l.watari", (0, "alf_tray", "watari_calm"))],
   "Watari sets down tea; L lifts a sugar cube between thumb and forefinger, the other fingers splayed.", "L-pinch grip forms (index + thumb meet, three fingers lift).", [], ["china clink"]),
 # ================================================================ C3 · the rule (L4)
 S("F14", 3, 4, 1.4, "plaza", "WIDE", "one rule decides this fight", C("p.center", 0, 10, 7.0, 24),
   [],
   "A cobbled square at night: a crowd stares at a wall; on it stands a tall monster's shadow. Card: ONE RULE.", "Crowd still; shadow breathes.", ["monster shadow"], ["low drone hit (short)"]),
 S("F15", 3, 4, 1.6, "plaza", "MS", "johan's power needs people who believe in the monster", C("p.wall", 0, -12, 4.2, 30),
   [],
   "Faces in shadow staring up; the shadow towers over them.", "Slow push up the shadow.", [], []),
 S("F16", 3, 4, 1.5, "plaza", "WIDE", "no belief no monster", C("p.center", 20, 10, 6.5, 26),
   [],
   "They look away, one by one; the shadow fades to nothing.", "Crowd turns (staggered); shadow opacity falls.", ["shadow fade"], ["breath out"]),
 # ================================================================ C4 · escalation 1 (L5)
 S("F17", 4, 5, 1.2, "lroom", "INSERT", "so johan sends him cases", C("l.screen", 0, 2, 1.3, 40),
   [],
   "The screen: the first case file drops in, sealed like a letter.", "Card lands with an ease-out.", [], ["letter thump"]),
 S("F18", 4, 5, 1.4, "lroom", "INSERT", "three murders built for one reader", C("l.screen", 8, 2, 1.25, 40),
   [],
   "Three case files land one by one, each with a red seal.", "Staggered drops.", ["CASE 1/2/3"], ["thump ×3"]),
 S("F19", 4, 5, 1.0, "lroom", "MS", "l solves one", C("l56.chest", 150, 18, 1.4, 38),
   [L_("l.L", (0, "l_type", "l_stare"))],
   "L types, fingers hovering and striking; the screen marks CASE 1 SOLVED.", "Typing: fingers strike in sequence.", [], ["keys"]),
 S("F20", 4, 5, 1.2, "warm", "CU", "johan learns how he thinks", C("johan56.head", 15, 4, 1.0, 50),
   [J_("w.read", (0, "johan_read", "johan_smile"))],
   "Johan reads L's answer by candlelight, the letter held at its corner; a pleased smile.", "Letter pinched; it settles with a little lag.", [], ["paper"]),
 S("F21", 4, 5, 1.1, "lroom", "MS", "solves the next", C("l56.chest", 160, 22, 1.3, 38),
   [L_("l.L", (0, "l_type", "l_stare"))],
   "L types again; CASE 2 SOLVED.", "Typing.", [], ["keys"]),
 S("F22", 4, 5, 1.0, "warm", "INSERT", "learns more", C("johan56.hand_r", 30, 25, 0.5, 50),
   [J_("w.read", (0, "johan_read", "johan_soft"))],
   "Johan's finger traces a line of L's letter.", "Index extends, the others curl (point).", [], ["paper slide"]),
 # ================================================================ C5 · escalation 2 (L6)
 S("F23", 5, 6, 1.7, "river", "WIDE", "then a man l proved innocent walks into a river smiling", C("vic3.chest", 20, 8, 4.0, 30),
   [P_("vic3", "r.wade", (0, "vic_wade", "vic_smile"))],
   "A man walks down the bank into black water, still smiling; the water rises round him.", "Walk; the body sinks as the bank drops.", ["water", "fog"], ["water steps"]),
 S("F24", 5, 6, 1.2, "river", "MS", "and drowns", C("r.water", 20, 15, 2.6, 35),
   [],
   "The surface closes; only rings spread under the lamps.", "Ripples expand and fade.", ["rings"], ["water close"]),
 S("F25", 5, 6, 1.2, "lroom", "CU", "now l sees it", C("l56.head", 15, 2, 0.85, 55),
   [L_("l.L", (0, "l_thumb", "l_stare"), (10, "l_thumb", "l_see"))],
   "L's eyes widen; the thumb leaves his lips.", "Thumb drops away (spring); lids snap open.", [], ["heartbeat"]),
 S("F26", 5, 6, 1.4, "warm", "MS", "johan is not running from this hunt", C("johan56.chest", 20, 4, 2.2, 35),
   [J_("w.johan", (0, "johan_explain", "johan_soft"))],
   "Johan, calm, mid-explanation, in his warm room.", "Talking hand.", [], []),
 S("F27", 5, 6, 1.3, "warm", "INSERT", "he is writing it", C("johan56.hand_r", 90, 40, 0.7, 42),
   [J_("w.write", (0, "dex_bench", "johan_smile"))],
   "Johan's hand writes with a fountain pen by candlelight.", "Tripod pen grip; the hand travels along the line.", ["candle"], ["nib scratch"]),
 # ================================================================ C6 · counter-move (L7)
 S("F28", 6, 7, 1.6, "lroom", "INSERT", "the last letter has no murder just an address", C("l.screen", 0, 2, 1.3, 40, push=0.05),
   [],
   "The screen: a cream letter with nothing on it but an address.", "Slow push.", [], ["paper"]),
 S("F29", 6, 7, 1.4, "concrete", "WIDE", "one empty room one chair", C("c.center", 25, 18, 2.6, 24),
   [],
   "A bare concrete room: one wooden chair, one hanging bulb, a steel door, cameras in the corners with red lights.", "The bulb drifts on its cord.", ["bulb swing", "motes"], ["bulb hum (short)"]),
 S("F30", 6, 7, 1.2, "lroom", "WIDE", "his cameras go in first", C("l.screen", 0, 4, 1.7, 35),
   [],
   "L's screen splits into four camera feeds of the room.", "Feeds flicker live.", [], ["camera beeps"]),
 S("F31", 6, 7, 1.6, "lroom", "INSERT", "one by one the screens turn black", C("l.screen", 0, 2, 1.25, 40),
   [],
   "The feeds die one by one: black, black, black, black.", "Staggered cuts to NO SIGNAL.", ["NO SIGNAL"], ["blip-out ×4"]),
 # ================================================================ C7 · hinge (L8)
 S("F32", 7, 8, 1.7, "concrete", "WIDE", "so l walks in", C("c.center", 180, 8, 3.0, 26),
   [L_("c.Lin", (0, "l_hunch", "l_stare"))],
   "The steel door swings open on cold light; a hunched silhouette steps in.", "Door swings; L walks in, hands in pockets.", ["door light"], ["door unlatch", "door swing"]),
 # ================================================================ C8 · payoff (L9-L10)
 S("F33", 8, 9, 1.4, "concrete", "MS", "johan sits in the chair smiling", C("johan56.chest", 15, 6, 2.0, 35),
   [J_("c.chair", (0, "johan_sit", "johan_smile"))],
   "Johan seated under the bulb, perfectly at ease, smiling.", "Hands rest on his thighs; one finger taps.", ["bulb"], []),
 S("F34", 8, 9, 1.2, "concrete", "CU", "this is what he wanted", C("johan56.head", 10, 3, 0.95, 52),
   [J_("c.chair", (0, "johan_sit_open", "johan_soft"))],
   "Johan's soft smile: this was the plan.", "Calm tilt.", [], []),
 S("F35", 8, 9, 1.3, "concrete", "MS", "but l holds a thick file", C("l56.chest", 30, 6, 1.6, 40),
   [L_("c.L", (0, "l_file", "l_stare"))],
   "L stands hunched before him, a thick file open in both hands.", "Left hand flat under the file, right fingers on the page edge.", ["the file"], ["file open"]),
 S("F36", 8, 9, 1.6, "concrete", "INSERT", "page by page l reads johan his life", C("l56.file", 105, 72, 0.8, 42),
   [L_("c.L", (0, "l_file", "l_read"))],
   "Over his shoulder: his fingers pinch a page corner and turn it; the sheet curls over.", "Pinch → carry → release; the page lags and curls.", ["page turn"], ["page turn"]),
 S("F37", 8, 10, 1.3, "concrete", "INSERT", "the burned orphanage", C("l56.file", 110, 74, 0.72, 45),
   [L_("c.L", (0, "l_file", "l_read"))],
   "The page: a burned-out building.", "Page settles.", [], ["page turn"]),
 S("F38", 8, 10, 1.3, "concrete", "INSERT", "kinderheim five eleven", C("l56.file", 100, 72, 0.72, 45),
   [L_("c.L", (0, "l_file", "l_read"))],
   "The next page: a gatepost with 511.", "Page turn.", [], ["page turn"]),
 S("F39", 8, 10, 1.1, "concrete", "INSERT", "his sister", C("l56.file", 115, 74, 0.72, 45),
   [L_("c.L", (0, "l_file", "l_read"))],
   "An old photo of two small children.", "Page turn.", [], ["page turn"]),
 S("F40", 8, 10, 1.2, "concrete", "CU", "his real name", C("johan56.head", 0, 3, 0.9, 55),
   [J_("c.chair", (0, "johan_sit", "johan_less"))],
   "Johan's smile thins.", "Fingers stop tapping; grip on the thigh tightens.", [], ["page turn"]),
 S("F41", 8, 10, 1.6, "concrete", "CU", "with each page the smile shrinks", C("johan56.head", -10, 3, 0.85, 58, push=0.06),
   [J_("c.chair", (0, "johan_sit", "johan_less"), (20, "johan_sit", "johan_still"))],
   "The smile shrinks to nothing.", "Mouth flattens; lids lift.", [], []),
 # ================================================================ C9 · the man with a name (L11) + loop
 S("F42", 9, 11, 1.4, "concrete", "MS", "a monster lives on mystery", C("c.center", 90, 8, 2.6, 30),
   [J_("c.chair", (0, "johan_sit", "johan_still")), L_("c.L", (0, "l_file", "l_stare"))],
   "Two-shot from the side: L with the file, Johan perfectly still under the bulb.", "Neither moves; the bulb drifts.", [], []),
 S("F43", 9, 11, 1.5, "concrete", "CU", "a man with a name and a past", C("johan56.head", 15, 4, 0.9, 55),
   [J_("c.chair", (0, "johan_sit", "johan_still"))],
   "Johan's face: just a man, very still.", "Stillness; one blink.", [], []),
 S("F44", 9, 11, 1.1, "concrete", "INSERT", "the police can", C("l56.file", 40, 30, 1.0, 42),
   [L_("c.L", (0, "l_file", "l_stare"))],
   "L snaps the file shut. Cut.", "Cover slams (fast swing + settle); hands clap it closed.", ["cut"], ["file slam", "cut"],
   handoff="LOOP → F01: Johan's smile, full size again"),
]

BG = {
 "F01": "Johan's warm room: cream damask, parquet, a sheer curtain glowing, a fabric floor lamp, white flowers, a writing desk with a candle, a dark doorway with a knife shadow.",
 "F02": "L's dark room, screen glow.", "F03": "Warm bokeh, the lamp.", "F04": "Warm room, armchair, flowers.",
 "F05": "Night kitchen: subway tile, knife block on a stone counter, cutting board, sink with a dripping tap, moonlit blinds.",
 "F06": "Kitchen cabinets, the fridge light.", "F07": "Stone bridge, iron lamps, fog, black river, the city far off.",
 "F08": "Bridge piers, water below.", "F09": "Warm room.", "F10": "L's suite: closed drapes, the desk of screens, a sofa in the dark.",
 "F11": "The screen.", "F12": "Desk: sugar towers, cake, tea.", "F13": "Desk, Watari's tray.",
 "F14": "Cobbled square, lit facades, a lamp post, the wall with the shadow.", "F15": "The wall.", "F16": "The square.",
 "F17": "The screen.", "F18": "The screen.", "F19": "Desk, keyboard.", "F20": "Candle, letters.", "F21": "Desk.", "F22": "The letter.",
 "F23": "River bank: reeds, stones, black water, the bridge lamps.", "F24": "Water.", "F25": "Screen glow.", "F26": "Warm room.",
 "F27": "Writing desk by candlelight.", "F28": "The screen.", "F29": "The concrete room: chair, bulb, steel door, corner cameras.",
 "F30": "Four camera feeds.", "F31": "Dead feeds.", "F32": "The open door, cold light.", "F33": "Under the bulb.", "F34": "Concrete.",
 "F35": "Concrete, the chair behind.", "F36": "The file.", "F37": "The file.", "F38": "The file.", "F39": "The file.",
 "F40": "Concrete.", "F41": "Concrete.", "F42": "The room from the side.", "F43": "Concrete.", "F44": "The file.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps56", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could L Catch Johan Without Becoming His Pawn?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep56_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP56 · \"Could L Catch Johan Without Becoming His Pawn?\" · storyboard (nine linked clips)", "",
          f"{len(SHOTS)} shots · 9 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep56_storyboard_src.py`.", ""]
    cur = None
    for s in SHOTS:
        if s["clip"] != cur:
            cur = s["clip"]
            md += ["", f"## Clip C{cur}", ""]
        c = s["cam"]
        mv = ", ".join(f"{k} {v}" for k, v in c["move"].items()) or "locked"
        keys = "; ".join(f"**{x['c']}** @ {x['at']}: " + " → ".join(f"f{k[0]} {k[1]}" + (f" ({k[2]})" if k[2] else "") for k in x["keys"]) for x in s["cast"]) or "—"
        md += [f"### {s['id']} · line L{s['line']} · {s['set']} · {s['size']}", "", f"- **Line:** {LINES[s['line']]}",
               f"- **Caption:** {s['caption'] or '—'}", f"- **Picture:** {s['action']}", f"- **Background:** {s['bg']}",
               f"- **Camera:** {c['lens']} mm on `{c['target']}`, az {c['az']}°, el {c['el']}°, {c['dist']} m · move: {mv}",
               f"- **Animation keys:** {keys}", f"- **Body + hand mechanics:** {s['mech']}",
               f"- **Effects:** {'; '.join(s['fx']) or '—'}", f"- **Sound:** {'; '.join(s['sfx']) or '—'}"]
        if s["handoff"]:
            md.append(f"- **Handoff:** {s['handoff']}")
        md.append("")
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep56-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
