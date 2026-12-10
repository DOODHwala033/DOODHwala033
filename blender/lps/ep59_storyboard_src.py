"""EP59 "Could Light Win Without Losing His Humanity?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep59_storyboard_src.py
Writes blender/lps/ep59_storyboard.json and docs/lps/ep59-storyboard.md.
Anchors are the Three.js set anchors (src/LpsEp59/sets59.tsx). Hands: grips, finger life, trembling and holding
physics are layered in src/LpsEp59/Episode.tsx (POSE_GRIPS + act, src/Lps/handkit.ts).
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
LI = lambda at, *keys, yaw=999: P_("light", at, *keys, yaw=yaw)       # schoolboy (tan blazer)
LK = lambda at, *keys, yaw=999: P_("lightk", at, *keys, yaw=yaw)      # the fallen god (dark suit)
RY = lambda at, *keys, yaw=999: P_("ryuk", at, *keys, yaw=yaw)
MI = lambda at, *keys, yaw=999: P_("misa", at, *keys, yaw=yaw)
MR = lambda at, *keys, yaw=999: P_("misared", at, *keys, yaw=yaw)
CROWD = [P_(c, f"c.crowd{i}", (0, "cop_stand", "guest_happy")) for i, c in enumerate(["p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8", "p9", "p10"])]

SHOTS = [
 # ================================================================ C1 · the contradiction (L1-L2): clean daylight
 S("I01", 1, 1, 1.6, "room", "MS", "imagine saving the entire world", C("light.head", 60, 2, 1.0, 50, push=0.06),
   [LI("r.light", (0, "light_write", "light_calm"))],
   "Warm sunlight through the window: an innocent student at his desk, textbooks, the shaft of sun with dust.",
   "Pen poised; a slow breath; sunlight on his face.", ["sun shaft", "dust"], ["birdsong chirp (short)"]),
 S("I02", 1, 1, 1.2, "room", "INSERT", "the entire world", C("r.page", 10, 60, 0.5, 45, push=0.06),
   [LI("r.light", (0, "light_write", "light_calm"))],
   "The pen touches the white page.", "The nib lands: the motif sound.", ["blank page"], ["pen touch (the motif)"]),
 S("I03", 1, 2, 1.8, "room", "CU", "only to become the one person it needs saving from", C("light.head", 20, 2, 0.9, 50, push=0.06),
   [LI("r.light", (0, "light_write", "light_calm"), (24, "light_write", "light_wrong"))],
   "Close on his face: the polite smile slowly turns wrong.", "The smile widens one notch too far; eyes narrow.", [], ["low tone"]),
 # ================================================================ C2 · the birth of a god (L3-L7)
 S("I04", 2, 3, 1.2, "room", "MS", "light yagami opens a black notebook", C("light.chest", -30, 12, 1.8, 36),
   [LI("r.light", (0, "light_write", "light_calm"))],
   "He lays the black notebook on the desk, cover closed.", "Hands set it square.", [], ["notebook thump"]),
 S("I05", 2, 3, 1.0, "room", "INSERT", "black notebook", C("r.note", 180, 60, 0.7, 42, push=0.05),
   [LI("r.light", (0, "light_write", "light_calm"))],
   "The cover opens: aged off-white pages.", "The cover swings open.", [], ["page creak"]),
 S("I06", 2, 4, 1.6, "room", "ECU", "one name one death", C("r.page", 10, 60, 0.45, 50, push=0.05),
   [LI("r.light", (0, "light_write", "kira_focus"))],
   "ONE NAME: the pen writes a line on the page.", "The nib draws the line.", ["live handwriting"], ["pen scratch", "heartbeat"]),
 S("I07", 2, 5, 1.0, "room", "INSERT", "then another", C("r.page", -10, 55, 0.55, 45),
   [LI("r.light", (0, "light_write", "kira_focus"))],
   "Another name, then the page fills.", "Faster strokes.", [], ["pen scratch x2"]),
 S("I08", 2, 5, 1.0, "room", "CU", "then hundreds", C("light.head", -25, 6, 0.9, 50),
   [LI("r.light", (0, "light_write", "kira_focus"))],
   "His face lit from below by the page, writing faster.", "Shoulder drives the writing rhythm.", [], ["page flips"]),
 S("I09", 2, 6, 1.6, "city", "WIDE", "crime falls by seventy percent", C("c.center", 0, 10, 7.0, 26, push=0.05),
   [P_("p1", "c.walk1", (0, "cop_stand", "guest_happy")), P_("p2", "c.walk2", (0, "cop_stand", "guest_happy")), P_("p3", "c.walk3", (0, "cop_stand", "guest_happy"))],
   "A peaceful sunny plaza: people stroll, flowers, pigeons. Overlay: CRIME -70%.", "People walk at ease.", ["-70%"], ["town bell (short)"]),
 S("I10", 2, 6, 1.0, "city", "MS", "wars stop", C("p4.chest", 20, 4, 2.6, 34),
   [P_("p4", "c.crowd2", (0, "cop_stand", "guest_laugh")), P_("p5", "c.crowd3", (0, "cop_stand", "guest_happy"))],
   "People laugh together on the plaza.", "Relaxed shoulders, small laughs.", [], []),
 S("I11", 2, 6, 1.8, "city", "LOW WIDE", "people begin to believe in a new god", C("c.screen", 0, -22, 9.6, 22, push=0.05),
   CROWD,
   "From behind the crowd: everyone looks up at the giant screen on the tower.", "Heads tilt up, one by one.", ["giant screen"], ["crowd murmur (short)"]),
 S("I12", 2, 7, 1.1, "city", "ECU", "kira", C("c.screen", 0, 0, 3.4, 40, push=0.08),
   [],
   "KIRA fills the screen.", "Slow push.", ["KIRA"], ["low hit"]),
 # ================================================================ C3 · the hidden price (L8-L13): dusk
 S("I13", 3, 8, 1.6, "room", "WIDE", "but becoming a god comes with a price", C("r.center", 20, 18, 3.6, 26, push=0.05),
   [LI("r.light", (0, "light_write", "light_listen"))],
   "Dusk: orange light, long shadows; the corner behind him is dark.", "He stops writing; the room goes quiet.", ["sunset"], ["low drone (short)"]),
 S("I14", 3, 9, 1.6, "room", "MS", "a death god offers light the power", C("light.head", -90, 6, 2.6, 30),
   [LI("r.light", (0, "light_write", "light_listen")), RY("r.ryuk", (0, "ryuk_laugh", "ryuk_grin"))],
   "Ryuk leans out of the shadow behind him, grinning.", "Ryuk unfolds forward; Light stays still.", ["shadow"], ["feathers rustle"]),
 S("I15", 3, 9, 1.2, "room", "CU", "to see anyone's name", C("light.head", 30, 4, 1.0, 48),
   [LI("r.light", (0, "light_write", "light_shock"))],
   "Light's eyes slide toward the shadow.", "Eyes move first, head follows late.", [], []),
 S("I16", 3, 10, 1.8, "room", "CU", "the cost half his remaining life", C("ryuk.head", 10, 2, 1.2, 45, push=0.05),
   [RY("r.ryuk", (0, "ryuk_apple", "ryuk_grin"))],
   "Ryuk's huge yellow eyes and stitched grin, the apple. Overlay: ½ LIFE.", "He tilts his head, amused.", ["½ LIFE"], ["apple crunch"]),
 S("I17", 3, 11, 1.1, "room", "MS", "light refuses", C("light.chest", 10, 4, 1.8, 38),
   [LI("r.light", (0, "light_write", "light_cold"))],
   "He turns his back on the offer.", "A sharp head turn away; the hand flattens on the page.", [], ["chair creak"]),
 S("I18", 3, 12, 1.4, "room", "MS", "his life is too valuable", C("light.chest", 0, 4, 2.0, 36),
   [LI("r.window", (0, "light_watch", "light_smirk"))],
   "Arms folded against the sunset window, the smug smile.", "Chin lifts.", ["sunset"], []),
 S("I19", 3, 13, 1.6, "room", "ECU", "remember that", C("light.eyes", 0, 0, 0.5, 55, push=0.06),
   [LI("r.window", (0, "light_watch", "light_cold"))],
   "His eyes, close. HOLD.", "Nothing moves but a slow blink.", [], ["(silence)"]),
 # ================================================================ C4 · the disappearance of humanity (L14-L20): night
 S("I20", 4, 14, 1.8, "room", "WIDE", "because the notebook doesn't take away his humanity all at once", C("r.center", 35, 16, 3.4, 28, push=0.04),
   [LI("r.light", (0, "light_write", "kira_focus")), RY("r.ryuk", (0, "ryuk_apple", "ryuk_grin"))],
   "Night: one lamp, Light writing; Ryuk behind him eating an apple.", "Steady writing; Ryuk chews.", ["lamp"], ["pen scratch"]),
 S("I21", 4, 14, 1.2, "room", "CU", "all at once", C("light.head", 15, 4, 0.95, 48),
   [LI("r.light", (0, "light_write", "light_cold"))],
   "His face lamp-lit from below, calm.", "Eyes track the pen.", [], []),
 S("I22", 4, 15, 1.6, "room", "INSERT", "it takes it one name at a time", C("r.page", 10, 60, 0.5, 48, push=0.05),
   [LI("r.light", (0, "light_write", "kira_focus"))],
   "Names appear one at a time down the page.", "One stroke, a pause, another.", ["live handwriting"], ["pen scratch x3"]),
 S("I23", 4, 16, 1.6, "board", "WIDE", "twelve fbi agents", C("b.board", 0, 4, 3.4, 30),
   [P_("agent", "b.agent", (0, "cop_stand", "light_listen"))],
   "The task-force room: twelve FBI photographs pinned in two rows.", "An agent stares at the board.", ["the twelve"], ["pin"]),
 S("I24", 4, 16, 1.8, "board", "CU", "men who were simply doing their jobs", C("b.board", 0, 0, 1.8, 40, push=0.05),
   [],
   "One by one, red crosses strike through the faces.", "Each cross lands on a beat.", ["red crosses"], ["marker squeak x4"]),
 S("I25", 4, 17, 0.9, "board", "MS", "gone", C("b.board", 15, 2, 2.4, 36),
   [],
   "All twelve crossed out.", "Hold.", ["GONE"], ["low hit"]),
 S("I26", 4, 18, 1.4, "studio", "WIDE", "a man challenges him on live television", C("t.center", 10, 8, 4.2, 28),
   [P_("anchor", "t.anchor", (0, "dex_sit", "light_cold"))],
   "A live TV studio: skyline backdrop, LIVE light, cameras; a man at the desk staring into the lens.", "He leans in to the camera.", ["LIVE"], ["studio hum (short)"]),
 S("I27", 4, 18, 1.0, "studio", "CU", "live television", C("anchor.head", 0, 2, 1.0, 48),
   [P_("anchor", "t.anchor", (0, "dex_sit", "light_cold"))],
   "Close: he dares Kira, finger raised.", "A finger jab at the camera.", [], []),
 S("I28", 4, 19, 1.0, "studio", "MS", "gone", C("anchor.chest", 0, 6, 1.8, 38),
   [P_("anchor", "t.anchor", (0, "dex_sit", "light_shock"), (6, "anchor_slump", "light_shock"))],
   "He clutches his chest and slumps forward. The picture breaks into static.", "Collapse through the springs.", ["static"], ["static burst"]),
 S("I29", 4, 20, 1.8, "room", "MS", "the boy who once punished evil", C("light.chest", 70, 8, 1.7, 36),
   [LI("r.light", (0, "light_write", "light_cold"))],
   "Back in his room, the TV hisses static; he watches it, calm.", "Head turns slowly to the TV.", ["static glow"], []),
 S("I30", 4, 20, 1.8, "room", "ECU", "now punishes anyone standing in his way", C("light.head", 10, 0, 0.7, 52, push=0.06),
   [LI("r.light", (0, "light_write", "light_wrong"))],
   "The disturbingly calm face, static light flickering on it.", "The smile appears.", [], ["low tone"]),
 # ================================================================ C5 · someone else pays (L21-L26): Misa's violet room
 S("I31", 5, 21, 1.4, "misa", "MS", "and then comes misa", C("misa.chest", 10, 6, 2.0, 35),
   [MI("m.misa", (0, "misa_stand", "misa_love"))],
   "Misa in her gothic room, beaming.", "Pigtails swing as she bounces on her toes.", ["candles", "moon window"], ["soft chime"]),
 S("I32", 5, 22, 1.6, "misa", "MS", "a girl who loves him enough", C("misa.chest", -15, 6, 1.7, 38),
   [MI("m.misa", (0, "misa_sign", "misa_smile"))],
   "She signs the deal in her notebook, smiling.", "Pen strokes; she glances up at him.", [], ["pen scratch"]),
 S("I33", 5, 22, 1.4, "misa", "CU", "to sacrifice half her remaining life", C("misared.head", 10, 2, 1.0, 48, push=0.05),
   [MR("m.misa", (0, "misa_stand", "misa_smile"))],
   "Her eyes begin to glow red.", "The glow rises; she keeps smiling.", ["red eyes"], ["rising tone"]),
 S("I34", 5, 23, 0.9, "misa", "ECU", "not once", C("misared.eyes", 0, 0, 0.55, 55),
   [MR("m.misa", (0, "misa_stand", "misa_smile"))],
   "The red eyes, close.", "One blink.", ["x1"], ["heartbeat"]),
 S("I35", 5, 24, 0.9, "misa", "ECU", "twice", C("misared.eyes", 0, 0, 0.45, 60),
   [MR("m.misa", (0, "misa_stand", "misa_love"))],
   "Closer, brighter. Overlay: x2.", "Hold.", ["x2"], ["heartbeat"]),
 S("I36", 5, 25, 1.6, "misa", "MS", "the price light refused to pay", C("lightk.chest", 15, 6, 2.0, 36),
   [LK("m.light", (0, "light_watch", "light_cold")), MR("m.misa", (0, "misa_stand", "misa_love"))],
   "Light in the doorway shadow, arms folded, watching her pay.", "Stillness; he doesn't stop her.", [], []),
 S("I37", 5, 26, 1.8, "misa", "MS", "he lets her pay instead", C("misared.head", 160, 6, 2.6, 36, push=0.05),
   [MR("m.misa", (0, "misa_stand", "misa_love")), LK("m.light", (0, "light_watch", "light_cold"))],
   "Over Misa's shoulder: she smiles at him with red eyes; he looks away.", "His head turns away.", [], ["low tone"]),
 # ================================================================ C6 · the death of a god (L27-L31): the warehouse
 S("I38", 6, 27, 1.8, "warehouse", "WIDE", "and when his perfect world finally collapses", C("w.center", 10, 14, 7.5, 26, push=0.05),
   [LK("w.light", (0, "light_kneel", "light_beg")), RY("w.ryuk", (0, "ryuk_write", "ryuk_grin"))],
   "A huge dark warehouse; one shaft of cold light; a man kneels in it; a tall shadow at its edge.", "Dust drifts in the shaft.", ["light shaft", "dust"], ["low drone (short)"]),
 S("I39", 6, 27, 1.4, "warehouse", "MS", "the mighty kira is on his knees", C("lightk.chest", 0, 10, 2.2, 34),
   [LK("w.light", (0, "light_kneel", "light_beg"))],
   "Kira on his knees, one hand reaching out.", "The reaching hand trembles.", [], []),
 S("I40", 6, 27, 1.4, "warehouse", "CU", "begging for his life", C("lightk.head", 10, 0, 0.95, 48),
   [LK("w.light", (0, "light_kneel", "light_beg"))],
   "Close: tears, the face of a frightened boy.", "Sob hitches in the shoulders.", [], ["breath"]),
 S("I41", 6, 28, 1.6, "warehouse", "LOW", "ryuk opens his notebook", C("ryuk.chest", 20, -10, 2.4, 32),
   [RY("w.ryuk", (0, "ryuk_write", "ryuk_grin"))],
   "Ryuk at the edge of the light opens his notebook.", "The cover swings open in his long fingers.", [], ["page creak"]),
 S("I42", 6, 29, 1.6, "warehouse", "ECU", "one name one death", C("w.note", 0, 50, 0.5, 50, push=0.05),
   [],
   "THE CALLBACK: the same page angle as the opening; the pen writes.", "The nib draws the line.", ["callback"], ["pen touch (the motif)"]),
 S("I43", 6, 30, 1.4, "warehouse", "ECU", "but this time", C("lightk.eyes", 0, 0, 0.55, 55, push=0.06),
   [LK("w.light", (0, "light_kneel", "light_shock"))],
   "Light's eyes, wide, understanding.", "Pupils shrink.", [], ["heartbeat"]),
 S("I44", 6, 31, 1.6, "warehouse", "ECU", "the name is light yagami", C("w.note", 0, 50, 0.45, 50),
   [],
   "LIGHT YAGAMI is written on the page. Cut to black after the name.", "The last stroke; black.", ["cut to black"], ["pen touch", "cut"]),
]

BG = {
 "room": "Light's bedroom: oak boards, cream walls, the desk under the window (lamp, textbooks, pencil cup, the black notebook with live handwriting), bed with blue sheets, bookcase, poster, school bag, TV; window shows sky / sunset / night town.",
 "city": "A sunny plaza: cobbles with petals and pigeons, a stone tower with the giant KIRA screen, brick shopfronts with awnings, trees, benches, flower planters, lamp posts, a crowd.",
 "board": "The task-force room: twelve FBI photos on a cork board (crossed out in red one by one), desks with monitors and files, blinds over the night windows, fluorescent fixtures.",
 "studio": "A live TV studio: skyline backdrop, curved anchor desk with a blue stripe, LIVE light, two cameras on tripods, studio lights on stands, marble floor.",
 "misa": "Misa's gothic room: violet damask, black parquet, a round moon window with black lace, candelabras, a vanity with a round mirror and perfume, silver crosses, a bed with a plush bear, dark petals.",
 "warehouse": "A huge empty warehouse at night: concrete, steel-plate walls, steel columns and beam, tall dark windows, crates; one diagonal shaft of cold light with dust; a pool of light on the floor.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["set"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps59", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title='Could Light Win Without Losing His Humanity?', resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep59_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP59 · \"Could Light Win Without Losing His Humanity?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep59_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep59-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
