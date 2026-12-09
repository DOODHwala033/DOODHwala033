"""EP55 "Could Batman Survive the Death Note?" — storyboard source (nine linked clips).

Run:  python3 blender/lps/ep55_storyboard_src.py
Writes blender/lps/ep55_storyboard.json and docs/lps/ep55-storyboard.md.
Conventions as in ep54_storyboard_src.py; anchors are the Three.js set anchors (src/LpsEp55/sets55.tsx).
Target durations set the rhythm: the timing script splits each VO line's real window in these proportions.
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
BAT = lambda at, *keys, yaw=999: P_("batman", at, *keys, yaw=yaw)
ALF = lambda at, *keys, yaw=999: P_("alfred", at, *keys, yaw=yaw)
LIT = lambda *keys: P_("light55", "r.light", *keys)
DOCS = [P_("doc1", "k.doc1", (0, "doc_fold", "doc_grim")), P_("doc2", "k.doc2", (0, "doc_check", "doc_grim")), P_("doc3", "k.doc3", (0, "doc_fold", "doc_grim"))]

SHOTS = [
 # ================================================================ C1 · hook + threat (L1-L2)
 S("E01", 1, 1, 1.5, "cave", "WIDE", "could batman survive the death note", C("batman.chest", 200, 10, 3.6, 26, push=0.05),
   [BAT("c.bat", (0, "bat_watch", "bat_stern"))],
   "Frame 0: Batman alone on the cave platform, the monitor wall glowing behind him; on the console beside him, a black notebook in a single spotlight. Text: BATMAN vs THE DEATH NOTE.",
   "Cape settles (cape chain); a slow push.", ["frame-0 title", "spotlight on the note", "bats overhead"], ["sub hit", "drip"]),
 S("E02", 1, 2, 1.4, "void", "INSERT", "the death note needs a name and a face", C("v.note", 20, 55, 1.0, 40, push=0.06),
   [],
   "The notebook closed on a black pedestal under one hard spotlight; dust turning in the light cone.", "Slow push down onto the cover.", ["light cone", "motes"], ["low hum (short)"]),
 S("E03", 1, 2, 1.2, "void", "INSERT", "write them", C("v.page", 0, 72, 0.55, 45),
   [],
   "The note open; a pen writes a line on the page (no legible name: a scribble).", "Pen nib travels with the ink.", ["live handwriting"], ["pen scratch"]),
 S("E04", 1, 2, 1.5, "void", "WIDE", "and it controls him for twenty-three days", C("puppet.chest", 0, 4, 3.4, 30, orbit=8),
   [P_("puppet", "v.puppet", (0, "puppet_hang", "none"))],
   "A faceless man hanging from strings that vanish into the dark; his heart glows red. Counter: 23 DAYS.", "Body sways on the strings (pendulum); head lolls.", ["strings", "heart glow", "23 DAYS"], ["string creak", "heartbeat"]),
 S("E05", 1, 2, 1.3, "void", "MS", "then it stops his heart", C("puppet.chest", 15, 2, 2.0, 40),
   [P_("puppet", "v.puppet", (0, "puppet_hang", "none"))],
   "The heart beats twice and goes dark; the strings go slack and the body drops.", "Strings release: the body falls (gravity).", ["heart stops", "slack strings"], ["heartbeat ×2", "flatline tick", "drop thud"]),
 # ================================================================ C2 · the plant (L3)
 S("E06", 2, 3, 1.3, "study", "WIDE", "one man knows his real name", C("s.center", 20, 12, 4.4, 24, push=0.04),
   [ALF("s.alfred", (0, "alf_tray", "alf_warm"))],
   "Wayne Manor study at night: fire in the hearth, rain on tall windows, lightning. Alfred enters carrying the silver tea tray.", "Upright, measured steps; tails swing.", ["fire", "rain", "lightning flash"], ["thunder (short)", "fire crackle"]),
 S("E07", 2, 3, 1.2, "study", "MS", "his butler alfred", C("alfred.chest", 20, 4, 2.0, 35),
   [ALF("s.alfred", (0, "alf_tray", "alf_warm"))],
   "Alfred in the firelight with the tray: the only warm-lit man in the film. Tag: ALFRED.", "Steam rises from the pot.", ["tag ALFRED", "steam"], ["china clink"]),
 S("E08", 2, 3, 1.4, "study", "CU", "forty years together", C("alfred.head", 15, 3, 1.0, 50, push=0.05),
   [ALF("s.alfred", (0, "alf_tray", "alf_warm"))],
   "Alfred's face: kind, tired eyes, the moustache, the fire dancing on his cheek. Overlay: 40 YEARS.", "Calm tilt; slow blink.", ["40 YEARS"], ["clock tick"]),
 S("E09", 2, 3, 1.3, "gala", "MS", "and he has never called him bruce wayne", C("bruce.chest", -15, 3, 2.2, 40),
   [P_("bruce", "g.bruce", (0, "bruce_gala", "bruce_public"))],
   "Bruce Wayne at a gala: chandeliers, columns, camera flashes; the public smile. Stamp: BRUCE WAYNE crossed out.", "Glass held still; flashes pop.", ["camera flashes", "bokeh", "BRUCE WAYNE ✗"], ["camera shutter ×2"]),
 S("E10", 2, 3, 1.2, "study", "CU", "only master bruce", C("alfred.head", -10, 2, 1.0, 50),
   [ALF("s.alfred", (0, "alf_tray", "alf_speak"), (14, "alf_tray", "alf_warm"))],
   "Alfred speaks the two words. Overlay: MASTER BRUCE.", "Mouth opens on 'Master'.", ["MASTER BRUCE"], ["soft pop"]),
 # ================================================================ C3 · the rule (L4)
 S("E11", 3, 4, 1.3, "void", "INSERT", "one rule matters here", C("v.page", 0, 72, 0.6, 45),
   [],
   "The open page, lines filled, the pen resting. Card: ONE RULE.", "Hold.", ["RULE card"], ["card flip"]),
 S("E12", 3, 4, 1.8, "void", "INSERT", "the note follows the words exactly as written", C("v.page", 8, 70, 0.55, 45, push=0.06),
   [],
   "An order line writes itself, word by word. Overlay: EXACTLY AS WRITTEN.", "Pen moves with each word.", ["live handwriting", "EXACTLY AS WRITTEN"], ["pen scratch"]),
 S("E13", 3, 4, 1.6, "void", "INSERT", "it cannot fix a bad order", C("v.page", -8, 68, 0.6, 45),
   [],
   "The writing freezes; an ink blot spreads from the pen. Stamp: CAN'T FIX IT.", "Ink blot grows.", ["ink blot", "stamp"], ["stamp hit"]),
 # ================================================================ C4 · the write (L5)
 S("E14", 4, 5, 1.2, "lightroom", "INSERT", "light writes", C("r.page", 180, 38, 0.8, 38),
   [LIT((0, "light_write", "light_calm"))],
   "Light's hands and pen over the open note, under the desk lamp's warm cone.", "Pen lifts to the page.", ["desk lamp"], ["pen click"]),
 S("E15", 4, 5, 1.3, "lightroom", "INSERT", "alfred's name", C("r.page", 0, 74, 0.55, 45),
   [LIT((0, "light_write", "light_calm"))],
   "The page: 'Alfred Pennyworth' written in his neat hand.", "Live handwriting.", ["live handwriting"], ["pen scratch"]),
 S("E16", 4, 5, 1.4, "lightroom", "INSERT", "death in twenty-three days", C("r.page", -10, 72, 0.58, 45),
   [LIT((0, "light_write", "light_calm"))],
   "The next lines: 'dies of a heart attack in twenty-three days.' Overlay: 23 DAYS.", "Live handwriting.", ["23 DAYS"], ["pen scratch"]),
 S("E17", 4, 5, 1.3, "lightroom", "MS", "one order on the last night", C("light55.chest", 20, 8, 1.7, 40),
   [LIT((0, "light_write", "light_calm"), (16, "light_write", "light_smirk"))],
   "Light at the desk, lit from below by the lamp, the TV glowing blue behind.", "Writing; the smirk arrives.", [], []),
 S("E18", 4, 5, 1.6, "lightroom", "INSERT", "alfred says the name he uses for his master", C("r.page", 5, 74, 0.58, 45),
   [LIT((0, "light_write", "light_calm"))],
   "The order line: 'On the last night he says the name he uses for his master,'", "Live handwriting.", ["live handwriting"], ["pen scratch"]),
 S("E19", 4, 5, 1.1, "lightroom", "CU", "into a phone", C("light55.head", 25, 2, 0.9, 55),
   [LIT((0, "light_write", "light_smirk"))],
   "Light's face, last: half in shadow, the smile that never reaches his eyes.", "Calm tilt.", [], ["pen click"]),
 # ================================================================ C5 · escalation (L6)
 S("E20", 5, 6, 1.4, "study", "MS", "batman sees it on day two", C("alfred.chest", 40, 6, 2.6, 32),
   [ALF("s.alfTea", (0, "alf_pour", "alf_tired")),
    BAT("s.batDoor", (0, "bat_watch", "bat_stern"))],
   "Alfred pours tea; Batman watches from the doorway. Overlay: DAY 2.", "Pour; Batman's head turns.", ["DAY 2", "tea stream"], ["pour"]),
 S("E21", 5, 6, 1.0, "study", "INSERT", "the tea poured wrong", C("s.cup", 20, 40, 0.7, 50),
   [],
   "The stream misses the cup; tea spreads across the saucer and table, droplets bounce.", "Fluid stream + spreading pool + ballistic droplets.", ["tea spill"], ["spill splash"]),
 S("E22", 5, 6, 1.5, "sickroom", "WIDE", "money buys the best doctors", C("k.center", 25, 14, 3.8, 26, push=0.04),
   [ALF("k.bed", (0, "lie_bed", "alf_tired"), yaw=0)] + DOCS,
   "A manor bedroom turned ward: Alfred in a four-poster, an IV drip, a heart monitor, three doctors.", "IV drip falls; doctors still.", ["IV drip", "ECG"], ["monitor beep"]),
 S("E23", 5, 6, 1.2, "sickroom", "CU", "the note does not care", C("doc2.head", 10, 2, 1.0, 50),
   [ALF("k.bed", (0, "lie_bed", "alf_tired"), yaw=0)] + DOCS,
   "A doctor's face: nothing wrong to find.", "Slow head shake.", ["ECG steady"], ["monitor beep"]),
 S("E24", 5, 6, 1.0, "study", "MS", "break every phone", C("batman.chest", 60, 6, 2.4, 32),
   [BAT("s.batSmash", (0, "bat_smash_up", "bat_grit"), (12, "bat_smash_down", "bat_grit"))],
   "Batman smashes the phone off its table; black Bakelite shards burst.", "Arm swing; shards fly + bounce (physkit burst).", ["shards"], ["smash"]),
 S("E25", 5, 6, 1.2, "study", "MS", "and alfred dies sooner", C("alfred.chest", 30, 4, 2.2, 35),
   [ALF("s.alfred", (0, "alf_stand", "alf_tired"), (8, "alf_falter", "alf_wince"))],
   "Alfred falters, a hand to his chest.", "Knees give a little; hand to chest.", [], ["heartbeat thump"]),
 S("E26", 5, 6, 1.6, "cave", "MS", "twenty-two nights pass", C("batman.chest", 160, 6, 2.6, 30),
   [BAT("c.bat", (0, "bat_console", "bat_stern"))],
   "Batman at the console; on the monitor wall, Alfred's amber room, the day counter running 3 → 22.", "Leaning on the console; still.", ["DAY counter"], ["counter ticks"]),
 S("E27", 5, 6, 1.3, "cave", "CU", "he can only watch", C("batman.head", 20, 2, 0.95, 55),
   [BAT("c.bat", (0, "bat_console", "bat_grit"))],
   "The cowl in monitor light: the lenses narrow.", "Head twitch (held-in rage).", [], []),
 # ================================================================ C6 · the call (L7)
 S("E28", 6, 7, 1.3, "study", "WIDE", "on the last night", C("s.center", -25, 10, 4.0, 24),
   [],
   "The study on the last night: fire low, rain, the grandfather clock at 11:52, the phone waiting on its table.", "Pendulum swings.", ["lightning", "clock"], ["clock tick", "thunder (short)"]),
 S("E29", 6, 7, 1.2, "study", "INSERT", "the phone rings by itself", C("s.phone", 20, 25, 0.8, 45),
   [],
   "The old telephone rings: the handset rattles on its cradle.", "Bell vibration (handset jitter).", ["ringing"], ["old phone bell"]),
 S("E30", 6, 7, 1.2, "study", "MS", "alfred picks it up", C("alfred.chest", 35, 4, 2.0, 35),
   [ALF("s.alfPhone", (0, "alf_stand", "alf_resolve"), (9, "alf_phone", "alf_resolve"))],
   "Alfred lifts the handset to his ear.", "Arm rises to the ear (spring).", [], ["handset lift"]),
 S("E31", 6, 7, 1.0, "lightroom", "CU", "light is listening", C("light55.head", -20, 2, 0.95, 55),
   [LIT((0, "light_phone", "light_listen"))],
   "Light with his phone to his ear in the dark room.", "Still.", [], ["line hiss (short)"]),
 # ================================================================ C7 · hinge (L8)
 S("E32", 7, 8, 1.6, "study", "CU", "but alfred chose his words", C("alfred.head", 20, 2, 0.9, 55, push=0.04),
   [ALF("s.alfPhone", (0, "alf_phone", "alf_resolve"))],
   "Alfred, close: calm, decided. Nothing moves but the firelight.", "Hold; one slow blink.", [], ["(silence)"]),
 # ================================================================ C8 · payoff (L9-L10)
 S("E33", 8, 9, 1.0, "study", "CU", "he says", C("alfred.head", 10, 2, 1.0, 50),
   [ALF("s.alfPhone", (0, "alf_phone", "alf_speak"))],
   "Alfred speaks into the receiver.", "Mouth opens.", [], []),
 S("E34", 8, 9, 1.8, "study", "MS", "the master of this house is master bruce", C("alfred.chest", 50, 5, 2.4, 32),
   [ALF("s.alfPhone", (0, "alf_phone", "alf_speak")), BAT("s.batDoor", (0, "bat_watch", "bat_stern"))],
   "Alfred on the phone; Batman behind him in the doorway. Overlay: MASTER BRUCE.", "Steady.", ["MASTER BRUCE"], []),
 S("E35", 8, 9, 1.2, "lightroom", "CU", "that is all light gets", C("light55.head", -30, 2, 0.9, 55),
   [LIT((0, "light_phone", "light_listen"))],
   "Light's eyes narrow.", "Brow lowers.", [], []),
 S("E36", 8, 9, 1.0, "lightroom", "INSERT", "just bruce", C("r.page", 0, 74, 0.55, 45),
   [LIT((0, "light_write", "light_calm"))],
   "He writes 'Bruce' on a fresh page.", "Live handwriting.", ["live handwriting"], ["pen scratch"]),
 S("E37", 8, 9, 1.1, "lightroom", "INSERT", "no last name", C("r.page", 10, 72, 0.6, 45),
   [LIT((0, "light_write", "light_calm"))],
   "The pen hovers after 'Bruce'. Overlay: ______ (blank).", "Pen tip trembles.", ["blank line"], []),
 S("E38", 8, 10, 1.3, "void", "INSERT", "no last name no kill", C("v.page", 0, 72, 0.6, 45),
   [],
   "The page under the spotlight: 'Bruce' alone, struck red. Stamp: NO KILL.", "Red strike draws across.", ["NO KILL"], ["stamp hit"]),
 S("E39", 8, 10, 1.4, "study", "WIDE", "at midnight the note takes alfred", C("alfred.chest", 45, 8, 3.0, 28),
   [ALF("s.alfPhone", (0, "alf_phone", "alf_resolve"), (14, "alf_falter", "alf_wince"))],
   "The grandfather clock strikes twelve; Alfred falls; the handset drops and swings on its cord.", "Collapse; handset pendulum (damped).", ["clock 12", "handset swing"], ["clock chime", "handset clatter"]),
 S("E40", 8, 10, 1.8, "study", "MS", "he dies in batman's arms", C("batman.chest", -35, 14, 2.2, 35),
   [BAT("s.hold", (0, "bat_hold", "bat_strain")), ALF("s.hold", (0, "alf_limp", "alf_dying"))],
   "Batman kneels, Alfred across his arms. The warm light on Alfred drains to cold blue.", "Cape pools; Alfred's head rolls back.", ["warm → cold grade"], ["breath"]),
 S("E41", 8, 10, 1.6, "study", "CU", "and takes the last name with him", C("s.holdHead", 0, 35, 0.9, 50),
   [BAT("s.hold", (0, "bat_hold", "bat_strain")), ALF("s.hold", (0, "alf_limp", "alf_dying"), (24, "alf_limp", "alf_gone"))],
   "Alfred's eyes close with a faint smile; Batman's head bows.", "Lids close; head bow.", [], ["last breath"]),
 # ================================================================ C9 · the empty page + loop (L11-L12)
 S("E42", 9, 11, 1.6, "lightroom", "INSERT", "light is left with one name one face", C("r.tv", 0, 2, 1.6, 40),
   [LIT((0, "light_write", "light_calm"))],
   "The TV: Bruce Wayne's face on the news. The page beside it reads only 'Bruce'.", "Slow push.", ["news"], ["TV murmur (short)"]),
 S("E43", 9, 11, 1.2, "lightroom", "INSERT", "and an empty page", C("r.page", 0, 74, 0.55, 45),
   [LIT((0, "light_write", "light_calm"))],
   "An empty page. The pen is gone.", "Hold.", ["empty page"], ["paper turn"]),
 S("E44", 9, 12, 1.9, "cave", "WIDE", "batman lived it cost him everything that", C("batman.chest", 200, 12, 4.0, 26),
   [BAT("c.bat", (0, "bat_watch", "bat_stern"))],
   "Batman alone in the dark cave, the monitor showing an empty amber room. Cut on 'that—'.", "Still; the cape stirs.", ["cut"], ["tape stop on 'that'"],
   handoff="LOOP → E01: Batman in the cave"),
]

BG = {
 "E01": "The Batcave: wet rock walls, stalactites, a steel-grate platform with rails, the monitor wall (Alfred's room glowing amber), the console, a waterfall with mist, bats circling.",
 "E02": "Black void; the light cone; the pedestal.", "E03": "Open pages, lined, aged edges.", "E04": "Black void, strings into the dark.",
 "E05": "Black void.", "E06": "Wayne Manor study: herringbone parquet, oak wainscot, burgundy damask, coffered ceiling, brick fireplace + marble surround, bookcases, wingbacks, Persian rug, rain windows with drapes, grandfather clock, chandelier.",
 "E07": "Fireplace + portrait behind.", "E08": "Bookcase bokeh, firelight.", "E09": "Gala: marble floor, fluted columns, chandeliers, bokeh.",
 "E10": "Damask + sconce.", "E11": "Page.", "E12": "Page.", "E13": "Page.",
 "E14": "Light's desk: lamp, books, pencil cup, chips, his phone.", "E15": "Page.", "E16": "Page.", "E17": "Bedroom: bookcase, bed, the TV glowing.",
 "E18": "Page.", "E19": "Dark wall, lamp spill.", "E20": "Study: tea table, wingbacks, the doorway.", "E21": "Tea table top: cup, saucer.",
 "E22": "Ward: four-poster bed, IV stand, heart monitor, bedside lamp, grey dawn window.", "E23": "Bed canopy, curtains.",
 "E24": "Phone table, bookcase.", "E25": "Fireplace.", "E26": "Monitor wall, console keyboards.", "E27": "Monitor glow.",
 "E28": "Study at night, fire low, clock, rain.", "E29": "Phone table, lamp.", "E30": "Bookcase.", "E31": "Dark bedroom.",
 "E32": "Firelight on damask.", "E33": "Bookcase.", "E34": "Study, the doorway behind.", "E35": "Dark bedroom.",
 "E36": "Fresh page.", "E37": "Page.", "E38": "Black void, spotlight.", "E39": "Study: the clock, the phone table.",
 "E40": "Study floor by the phone table, cold moonlight.", "E41": "Parquet, cold.", "E42": "TV on its stand, bedroom.",
 "E43": "Empty page.", "E44": "The Batcave, dark, the empty monitor.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps55", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Batman Survive the Death Note?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep55_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP55 · \"Could Batman Survive the Death Note?\" · storyboard (nine linked clips)", "",
          f"{len(SHOTS)} shots · 9 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep55_storyboard_src.py`.", ""]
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
               f"- **Animation keys:** {keys}", f"- **Body mechanics:** {s['mech']}",
               f"- **Effects:** {'; '.join(s['fx']) or '—'}", f"- **Sound:** {'; '.join(s['sfx']) or '—'}"]
        if s["handoff"]:
            md.append(f"- **Handoff:** {s['handoff']}")
        md.append("")
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep55-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
