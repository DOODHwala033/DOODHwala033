"""EP58 "Could Columbo Catch Hannibal Without Ever Meeting Him?" — storyboard source (twelve linked clips).

Run:  python3 blender/lps/ep58_storyboard_src.py
Writes blender/lps/ep58_storyboard.json and docs/lps/ep58-storyboard.md.
Anchors are the Three.js set anchors (src/LpsEp58/sets58.tsx). Hands: grips, finger life and holding physics are
layered in src/LpsEp58/Episode.tsx (POSE_GRIPS + act, src/Lps/handkit.ts). Style reference: Polystick (Low Poly Stick).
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
CO = lambda at, *keys, yaw=999: P_("columbo", at, *keys, yaw=yaw)
HA = lambda at, *keys, yaw=999: P_("hannibal", at, *keys, yaw=yaw)
GUESTS = lambda e="guest_happy", pose="guest_sit": [P_(g, s, (0, pose, e)) for g, s in (("guest1", "d.g1"), ("guest2", "d.g2"), ("guest3", "d.g3"), ("guest4", "d.g4"), ("guest5", "d.g5"), ("guest6", "d.g6"))]
COPS = [P_("cop1", "d.cop1", (0, "cop_stand", "cop_stern")), P_("cop2", "d.cop2", (0, "cop_stand", "cop_stern")), P_("cop3", "d.cop3", (0, "cop_stand", "cop_stern"))]

SHOTS = [
 # ================================================================ C1 · hook (L1): split-screen face-off (reference frame 0)
 S("H01", 1, 1, 3.0, "street", "SPLIT ECU", "could columbo catch hannibal without ever meeting him", C("columbo.head", 0, 2, 0.8, 50, push=0.06),
   [CO("st.col", (0, "col_stand", "col_squint"))],
   "Frame 0, split screen: TOP Columbo in grey rain, squinting at us; BOTTOM Hannibal in warm candlelight, the polite smile. Title: COLUMBO vs HANNIBAL.",
   "Columbo's head tilts, the cigar drifts; Hannibal perfectly still, one slow blink.", ["split screen", "title"], ["rain patter (short)", "low string hit"]),
 # ================================================================ C2 · the dinner (L2-L4)
 S("H02", 2, 2, 1.6, "dining", "WIDE", "hannibal lecter invited people to dinner", C("d.center", 0, 22, 4.9, 26, push=0.08),
   [HA("d.hostStand", (0, "han_stand", "han_calm"), (14, "han_toast", "han_calm"))] + GUESTS("guest_laugh", "guest_laugh"),
   "The long candlelit table from the far end: six guests in evening wear laughing, Hannibal at the head raising his glass.",
   "Guests rock with laughter (spring bounce); Hannibal lifts the glass in one smooth arc.", ["candles", "chandelier"], ["glass clink", "soft laughter (short)"]),
 S("H03", 2, 2, 1.3, "dining", "INSERT", "to dinner", C("hannibal.hand_r", 35, 32, 0.85, 45),
   [HA("d.serve", (0, "han_plate", "han_calm"))] + GUESTS()[:2],
   "Close on his hands plating a dish with a surgeon's care: seared medallion, cherry sauce, a herb sprig, gold charger.", "Both hands place, adjust, withdraw; fingers in a precise pinch.", [], ["porcelain tap"]),
 S("H04", 2, 3, 1.3, "dining", "MS", "they loved his cooking", C("guest2.head", -30, 4, 1.5, 40),
   GUESTS("guest_laugh", "guest_toast")[:4],
   "Guests raise glasses toward the host, delighted.", "Glasses rise with overlap (each guest a few frames apart).", [], ["glasses clink"]),
 S("H06", 2, 4, 1.1, "dining", "CU", "they never knew what they were eating", C("guest4.head", -35, 2, 0.95, 45),
   [P_("guest4", "d.g4", (0, "guest_eat", "guest_happy"))],
   "A guest chews happily, eyes closing with pleasure.", "Chew cycle in the jaw/head bob; a satisfied blink.", [], []),
 S("H07", 2, 4, 1.5, "dining", "MCU", "what they were eating", C("hannibal.chest", 0, 8, 1.6, 40, push=0.08),
   [HA("d.host", (0, "han_sit", "han_calm"))] + GUESTS()[:2],
   "Hannibal at the head of the table, fingers steepled, WATCHING; his perfect plate untouched in front of him.", "Utter stillness; only the eyes move from guest to guest.", ["untouched plate"], ["low tone"]),
 # ================================================================ C3 · his power (L5-L6)
 S("H08", 3, 5, 1.2, "dining", "ECU", "but his real power wasn't cooking", C("hannibal.eyes", 10, 0, 0.5, 55, push=0.05),
   [HA("d.host", (0, "han_sit", "han_read"))],
   "Hannibal's eyes, candle flames in them.", "Eyes narrow a fraction; a micro head tilt.", [], ["low hit"]),
 S("H09", 3, 5, 1.3, "dining", "MS", "it was reading people", C("hannibal.head", -40, 6, 1.3, 42),
   [HA("d.host", (0, "han_sit", "han_read"))] + GUESTS()[:2],
   "He listens to the guests beside him, head inclined; they talk freely.", "Guests' talking hands; Hannibal's slow nod.", [], []),
 S("H10", 3, 6, 1.4, "dining", "MS", "every conversation gave him something", C("guest2.head", 40, 4, 1.4, 40),
   [P_("guest2", "d.g2", (0, "guest_sit", "guest_laugh")), HA("d.host", (0, "han_sit", "han_read"))],
   "A guest spills a story, hands flying; Hannibal's steepled fingers in the foreground.", "Talking hand waves; a laugh that rocks the shoulders.", [], []),
 S("H11", 3, 6, 1.2, "dining", "ECU", "he could use against you", C("hannibal.head", 15, 2, 0.7, 50, push=0.06),
   [HA("d.host", (0, "han_sit", "han_read"), (14, "han_sit", "han_calm"))],
   "The polite smile returns, a little colder.", "The smile grows one notch, no more.", [], ["sting (short)"]),
 # ================================================================ C4 · Columbo (L7-L8): Columbo's world, grey daylight + rain
 S("H12", 4, 7, 1.2, "street", "WIDE", "and columbo", C("st.center", 0, 6, 6.5, 26),
   [CO("st.col", (0, "col_rain", "col_squint")), P_("ped1", "st.ped1", (0, "col_rain", "default")), P_("ped2", "st.ped2", (0, "col_rain", "default"))],
   "A grey street in the rain; one small rumpled figure under the lamp post.", "Rain; pedestrians hurry past; Columbo just stands.", ["rain", "puddle rings"], ["rain patter (short)"]),
 S("H13", 4, 8, 0.9, "street", "MS", "an old coat", C("columbo.chest", 10, 4, 2.2, 35),
   [CO("st.col", (0, "col_stand", "col_squint"))],
   "The beige raincoat, creased, too big, rain beading on it.", "Coat hem sways; hunch; head tilt.", [], ["cloth rustle"]),
 S("H14", 4, 8, 0.8, "street", "INSERT", "a cigar", C("columbo.hand_r", 30, 5, 0.6, 50),
   [CO("st.col", (0, "col_stand", "col_squint"))],
   "The cigar between two fingers, a wisp of smoke.", "Fingers roll the cigar; ash tip glows.", ["smoke"], ["match strike"]),
 S("H15", 4, 8, 1.6, "street", "MS", "a detective who looked like he couldn't solve anything", C("columbo.chest", -20, 2, 1.8, 38),
   [CO("st.col", (0, "col_stand", "col_sorry"), (12, "col_think", "col_think"))],
   "He scratches his head with the cigar hand, apologetic, lost.", "Hand rises to the forehead; fingers rub; the squint deepens.", [], []),
 # ================================================================ C5 · the counter-move (L9-L11)
 S("H16", 5, 9, 1.4, "street", "CU", "but columbo did something hannibal didn't expect", C("columbo.head", 5, 2, 1.0, 48, push=0.05),
   [CO("st.col", (0, "col_stand", "col_squint"), (16, "col_point", "col_onemore"))],
   "The squint sharpens; the cigar comes up.", "Cigar point with anticipation (dip, then up).", [], ["low hit"]),
 S("H17", 5, 10, 1.5, "street", "WIDE", "he never visited him", C("st.center", 0, 6, 5.0, 28),
   [CO("st.walk", (0, "col_rain", "col_squint"))],
   "Columbo walks right past Hannibal's warm-windowed townhouse without looking at it.", "Unhurried walk; coat panels swing with the legs.", ["warm windows"], ["footsteps in puddles"]),
 S("H18", 5, 11, 1.6, "porch", "MS", "instead he questioned the dinner guests", C("p.center", 15, 8, 3.6, 30),
   [P_("guest2", "p.guest", (0, "guest_door", "guest_happy")), CO("p.col", (0, "col_point", "col_sorry"))],
   "Night: a guest opens her front door to the little man in the raincoat.", "She gestures as she talks; he nods, cigar hand bobbing.", ["porch light"], ["door open"]),
 # ================================================================ C6 · the clue (L12-L15)
 S("H19", 6, 12, 0.9, "porch", "MS", "different guests", C("p.center", -15, 6, 3.4, 30),
   [P_("guest1", "p.guest", (0, "guest_door", "guest_happy")), CO("p.col", (0, "col_stand", "col_squint"))],
   "Daytime, a blue house: another guest at another door.", "Same blocking, different house (the repetition is the joke).", [], ["doorbell"]),
 S("H20", 6, 12, 0.9, "porch", "MS", "different nights", C("p.center", 10, 10, 3.6, 30),
   [P_("guest3", "p.guest", (0, "guest_door", "guest_puzzled")), CO("p.col", (0, "col_stand", "col_squint"))],
   "Night again, a yellow house, a third guest.", "He thinks back; Columbo waits.", [], ["doorbell"]),
 S("H21", 6, 12, 1.2, "porch", "CU", "but one strange detail", C("columbo.head", 20, 2, 0.95, 48),
   [CO("p.col", (0, "col_think", "col_think"))],
   "Columbo's fingers to his forehead: something doesn't fit.", "Fingers tap the brow twice.", [], ["pencil tap"]),
 S("H22", 6, 13, 1.2, "dining", "MS", "hannibal served everyone", C("d.center", 30, 20, 3.8, 28),
   [HA("d.serve", (0, "han_pour", "han_calm"))] + GUESTS(),
   "MEMORY (sepia): Hannibal serving the guests, pouring wine.", "Pouring arc; guests turn to him.", ["sepia memory"], ["wine pour"]),
 S("H23", 6, 14, 1.6, "dining", "MCU", "yet nobody remembered seeing him eat", C("hannibal.chest", 0, 8, 1.6, 40, push=0.08),
   [HA("d.host", (0, "han_sit", "han_calm"))] + GUESTS()[:2],
   "MEMORY (sepia), THE SAME ANGLE as H07: his plate untouched again.", "Same stillness; the repeat is the clue.", ["sepia memory", "repeat angle"], ["low tone"]),
 S("H24", 6, 14, 1.0, "dining", "MCU", "the same food", C("hannibal.chest", 0, 8, 1.6, 40, push=0.08),
   [HA("d.host", (0, "han_sit", "han_calm")), P_("guest4", "d.g1", (0, "guest_laugh", "guest_laugh")), P_("guest1", "d.g2", (0, "guest_sit", "guest_happy"))],
   "MEMORY (sepia), another night, other guests: the same angle, the same untouched plate.", "Guests laugh; he doesn't move.", ["sepia memory", "repeat angle"], []),
 S("H25", 6, 15, 1.0, "street", "ECU", "why", C("columbo.eyes", 0, 0, 0.55, 55, push=0.08),
   [CO("st.col", (0, "col_think", "col_think"))],
   "Columbo's squint, close. Overlay: ?", "One eye narrows further.", ["?"], ["question sting"]),
 # ================================================================ C7 · the trap (L16-L19)
 S("H26", 7, 16, 1.4, "dining", "MS", "then hannibal heard about the investigation", C("hannibal.chest", 25, 6, 1.4, 40),
   [HA("d.host", (0, "han_readletter", "han_read"))],
   "Hannibal alone at the table reads a note: a detective is asking questions.", "The paper lowers slowly; the eyes lift.", [], ["paper"]),
 S("H27", 7, 17, 1.3, "dining", "INSERT", "he sent columbo an invitation", C("d.card", 0, 55, 0.6, 45, push=0.06),
   [],
   "THE CARD: a thick cream invitation with gold edges and a red wax seal on the writing desk.", "His fingers press the seal, slide the card forward.", ["the card"], ["wax seal press"]),
 S("H28", 7, 18, 1.6, "dining", "HIGH WIDE", "dinner just the two of them", C("d.center", 20, 28, 4.2, 26),
   [HA("d.prep", (0, "han_plate", "han_calm"))],
   "High angle: the long table reset with only TWO places, the head and the far end. He adjusts the far setting.", "Fingers square the cutlery with tiny exact moves.", ["two settings"], ["silver clink"]),
 S("H29", 7, 19, 1.6, "dining", "MCU", "finally a chance to read the detective", C("hannibal.head", 10, 4, 1.1, 45, push=0.05),
   [HA("d.hostStand", (0, "han_stand", "han_calm"))],
   "Standing behind his chair, he allows himself the smile.", "Hands settle on the chair back; the smile widens one notch.", [], []),
 # ================================================================ C8 · the wait (L20-L22): the anticipation peak
 S("H30", 8, 20, 1.4, "dining", "MS", "hannibal waited", C("hannibal.chest", 25, 6, 1.9, 38),
   [HA("d.host", (0, "han_sit", "han_wait"))],
   "Seated at the head, fingers steepled, the far chair waiting.", "Stillness; a slow breath; eyes on the door.", [], ["clock tick"]),
 S("H31", 8, 21, 1.6, "dining", "INSERT", "the candles burned lower", C("d.candle", 30, 12, 0.85, 50, push=0.06),
   [],
   "The candles melt down; wax drips run.", "Candles shorten across the shot; flames gutter.", ["candles burn down"], ["clock tick"]),
 S("H32", 8, 21, 0.8, "dining", "INSERT", "lower", C("d.clock", 0, 0, 0.95, 50),
   [],
   "The grandfather clock: the minute hand has crept on.", "Pendulum swing; the minute hand clicks.", [], ["clock tick"]),
 S("H33", 8, 22, 2.2, "dining", "OTS WIDE", "the chair stayed empty", C("d.farChair", 2, 9, 5.6, 38, push=0.04),
   [HA("d.host", (0, "han_sit", "han_wait"))],
   "Over Hannibal's shoulder, down the whole table: the far chair, empty. HOLD.", "Nothing moves but the flames. (Silence before this line.)", ["the empty chair"], ["(silence)"]),
 # ================================================================ C9 · the letters (L23-L28)
 S("H34", 9, 23, 1.3, "dining", "INSERT", "instead a letter arrived", C("d.letter", 20, 40, 0.9, 45),
   [HA("d.host", (0, "han_sit", "han_cold"))],
   "A plain letter beside his untouched plate.", "His hand draws it closer.", [], ["paper slide"]),
 S("H35", 9, 24, 1.6, "office", "MS", "columbo had a little question about the dinner", C("columbo.chest", 0, 12, 1.5, 38),
   [CO("o.col", (0, "col_desk", "col_squint")), P_("cop4", "o.cop1", (0, "cop_stand", "default"))],
   "Columbo's cluttered desk in the squad room: he types a little question.", "Two-finger typing; cigar smoke curls from the ashtray.", ["typewriter"], ["typewriter keys"]),
 S("H36", 9, 25, 1.0, "dining", "MS", "hannibal replied", C("hannibal.chest", -30, 15, 1.3, 40),
   [HA("d.writer", (0, "han_write", "han_calm"))],
   "Hannibal answers with a fountain pen, flawless script.", "Pen glides; wrist steady.", [], ["pen scratch"]),
 S("H37", 9, 26, 1.1, "office", "MCU", "then came another question", C("columbo.head", -20, 4, 1.1, 45),
   [CO("o.col", (0, "col_desk", "col_onemore"))],
   "Columbo reads the reply, raises one finger: just one more thing.", "Finger lifts; head tilts.", [], ["paper"]),
 S("H38", 9, 27, 0.8, "dining", "INSERT", "and another", C("d.desk", 0, 60, 0.6, 45),
   [],
   "The letters stack up on Hannibal's desk.", "One more letter lands, then another.", ["letters stack"], ["paper drop x2"]),
 S("H39", 9, 28, 1.6, "dining", "CU", "until one answer contradicted another", C("hannibal.head", 20, 4, 0.9, 48, push=0.06),
   [HA("d.writer", (0, "han_write", "han_calm"), (14, "han_write", "han_cold"))],
   "The pen stops mid-word.", "The hand freezes; the smile falls.", [], ["pen stop", "low hit"]),
 # ================================================================ C10 · the catch (L29-L30)
 S("H40", 10, 29, 2.0, "office", "MS", "columbo compared the letters with the guests' statements", C("o.corkboard", 35, 4, 2.6, 32),
   [CO("o.board", (0, "col_read", "col_think"))],
   "At the corkboard: guest photos, statements, red string; the letters pinned beside them, one line ringed in red.", "His eyes move between letter and card; the cigar hand points.", ["corkboard"], ["pin push"]),
 S("H41", 10, 30, 2.0, "office", "MS", "the doctor had finally given him something he could take to a judge", C("columbo.chest", 180, 4, 1.7, 40),
   [CO("o.board", (0, "col_point", "col_onemore"), (20, "col_point", "col_sorry"))],
   "He turns from the board with the letter, the apologetic little smile.", "Turn through a spring; cigar point.", [], ["sting"]),
 # ================================================================ C11 · the payoff (L31-L33)
 S("H42", 11, 31, 1.4, "dining", "MS", "when the police arrived hannibal looked towards the door", C("hannibal.chest", -30, 8, 1.8, 38),
   [HA("d.host", (0, "han_sit", "han_cold"))],
   "Red and blue light floods the windows; Hannibal turns his head to the door.", "Slow head turn (spring); fingers part.", ["police lights"], ["siren (short)"]),
 S("H43", 11, 31, 1.2, "dining", "WIDE", "towards the door", C("cop2.chest", 0, 4, 4.0, 30),
   COPS,
   "Police officers fill the doorway.", "They step in, stop, square up.", ["police lights"], ["door bang", "boots"]),
 S("H44", 11, 32, 1.4, "dining", "POV", "but columbo wasn't there", C("cop1.chest", 40, 8, 4.6, 30),
   COPS,
   "Hannibal's view: officers, but no raincoat among them.", "Officers part; nobody small and grey.", [], []),
 S("H45", 11, 33, 2.0, "street", "WIDE", "he was standing outside in the rain", C("st.center", -10, 8, 6.0, 26, push=0.05),
   [CO("st.colOut", (0, "col_rain", "col_squint")), P_("cop5", "st.cop", (0, "cop_stand", "cop_stern"))],
   "Outside in the grey rain, police lights on the wet street, the warm house behind: Columbo, small, outside.", "He relights the cigar, hunches into the coat.", ["rain", "police lights"], ["rain (short)", "car door"]),
 # ================================================================ C12 · behind glass + loop (L34-L35)
 S("H46", 12, 34, 2.4, "cell", "WIDE", "even behind bars hannibal still wanted to meet the one detective he couldn't read", C("c.glass", 0, 18, 2.7, 26, push=0.05),
   [HA("c.han", (0, "han_cell", "han_wait"))],
   "The visiting room: Hannibal behind the glass, hands folded; in the foreground, ONE empty chair.", "Perfect calm; the eyes fixed on the chair.", ["the chair"], ["fluorescent hum (short)"]),
 S("H47", 12, 34, 1.6, "cell", "CU", "the one detective he couldn't read", C("hannibal.head", 0, 2, 1.2, 50, push=0.06),
   [HA("c.han", (0, "han_cell", "han_wait"))],
   "Close, through the glass: his eyes on the empty chair.", "One slow blink.", [], []),
 S("H48", 12, 35, 1.4, "cell", "WIDE", "which makes you wonder", C("c.chair", 150, 24, 2.5, 32, push=0.1),
   [],
   "The empty chair alone in harsh light. Cut before anyone sits: loops to the face-off.", "Slow push; a tube flickers.", ["the chair"], ["low hit", "cut"]),
]

BG = {
 "dining": "Hannibal's dining room: herringbone parquet, burgundy damask over oak wainscot, coffered ceiling, the long table with white cloth, settings, cloches, three candelabras, rose petals; lit chandelier, fire, paintings, sideboard with decanters, writing desk, rain windows.",
 "street": "Columbo's world: grey overcast rain, wet asphalt + puddle rings, sidewalk with wet leaves, Hannibal's cream townhouse with warm windows, brick neighbours, lamp post, blue mailbox, red hydrant, newspaper box, Columbo's old convertible.",
 "porch": "A guest's house: clapboard siding, porch + white columns + balusters, front door with porch light, shuttered windows with flower boxes, picket fence, lawn with autumn leaves, maple tree; colour + day/night change per guest.",
 "office": "Columbo's squad-room desk: lino floor, green-grey walls, typewriter, letters, smoking ashtray, coffee, green lamp, the corkboard (photos, statements, red string), blinds with rain, filing cabinets, coat rack, more desks.",
 "cell": "The prison visiting room: concrete + cinder block, the glass partition with counter and handsets, Hannibal's steel chair, ONE empty visitor chair, harsh fluorescent tubes.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["set"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps58", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title='Could Columbo Catch Hannibal Without Ever Meeting Him?', resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep58_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP58 · \"Could Columbo Catch Hannibal Without Ever Meeting Him?\" · storyboard (twelve linked clips)", "",
          f"{len(SHOTS)} shots · 12 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep58_storyboard_src.py`.", ""]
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
               f"- **Animation keys:** {keys}", f"- **Body + hand mechanics:** {s['mech']}",
               f"- **Effects:** {'; '.join(s['fx']) or '—'}", f"- **Sound:** {'; '.join(s['sfx']) or '—'}"]
        if s["handoff"]:
            md.append(f"- **Handoff:** {s['handoff']}")
        md.append("")
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep58-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
