"""EP60 "Spider-Man's Deal With the Devil" — storyboard source (eight linked clips). The Cost of Being a Hero #2.

Run:  python3 blender/lps/ep60_storyboard_src.py
Writes blender/lps/ep60_storyboard.json and docs/lps/ep60-storyboard.md.
Anchors are the Three.js set anchors (src/LpsEp60/sets60.tsx). Hands: grips, finger life, trembling and holding
physics are layered in src/LpsEp60/Episode.tsx (POSE_GRIPS + act, src/Lps/handkit.ts).
Colour script (the script's continuity rule): hospital = cold blue-white; marriage memories = warm amber gold; after the
deal there is NO warm light anywhere, even in daylight; the final ring is gold but cold-lit.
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
PE = lambda at, *keys, yaw=999: P_("peter", at, *keys, yaw=yaw)       # plain clothes (the husband)
SP = lambda at, *keys, yaw=999: P_("spidey", at, *keys, yaw=yaw)      # the suit, mask in hand
PW = lambda at, *keys, yaw=999: P_("peterwed", at, *keys, yaw=yaw)    # wedding suit (memory)
MJ = lambda at, *keys, yaw=999: P_("mj", at, *keys, yaw=yaw)
MW = lambda at, *keys, yaw=999: P_("mjwed", at, *keys, yaw=yaw)       # wedding gown (memory)
MH = lambda at, *keys, yaw=999: P_("mjhome", at, *keys, yaw=yaw)      # at home, golden mornings (memory)
MA = lambda at, *keys, yaw=999: P_("may", at, *keys, yaw=yaw)
ME = lambda at, *keys, yaw=999: P_("mephisto", at, *keys, yaw=yaw)
MG = lambda at, *keys, yaw=999: P_("mephg", at, *keys, yaw=yaw)       # Mephisto with the eyes glowing in the dark
DO = lambda c, at, *keys, yaw=999: P_(c, at, *keys, yaw=yaw)
MAY_BED = MA("h.may", (0, "lie_may", "may_sleep"))
PETER_BED = PE("h.peter", (0, "peter_sit_hold", "peter_tired"))

SHOTS = [
 # ================================================================ C1 · the deal (L1-L3): the mystery, then the price
 S("D01", 1, 1, 2.2, "roof", "CU", "spider man once made a deal with the devil", C("spidey.head", 0, 4, 1.1, 48, push=0.06),
   [SP("r.spidey", (0, "spidey_mask", "peter_numb"))],
   "SPLIT FACE-OFF. Top: Spider-Man on a night rooftop, mask off, hanging from his hand. Bottom: Mephisto in the dark, smiling.",
   "Top: a slow breath, eyes down to the city. Bottom: a patient head tilt.", ["split screen", "city lights"], ["sub-bass swell (short)"]),
 S("D02", 1, 2, 2.0, "void", "ECU", "and the price wasn't his soul", C("spidey.hand_r", 15, 58, 0.5, 50, push=0.08),
   [SP("v.spidey", (0, "spidey_ring", "peter_numb"))],
   "Darkness. A red-gloved hand turns a plain gold wedding ring in a single cold top light. The face stays hidden.",
   "Thumb rolls the ring a quarter turn; the hand trembles once.", ["one top light"], ["metal ring (short)", "drop on 'soul'"]),
 S("D03", 1, 3, 1.4, "wedding", "INSERT", "it was the happiest part", C("w.hands", 0, 22, 1.25, 40, push=0.06),
   [PW("w.peter", (0, "wed_hold", "peter_happy")), MW("w.mj", (0, "wed_hold", "mj_love"))],
   "MATCH CUT: the same ring, now on the bride's hand in warm gold light; their hands joined under the flower arch.",
   "Fingers interlace; petals drift through the frame.", ["golden light", "petals"], ["felt piano: the motif (3 notes)"]),
 S("D04", 1, 3, 1.6, "wedding", "MS", "of his life", C("w.center", 0, 4, 2.4, 40, push=0.05),
   [PW("w.peter", (0, "wed_hold", "peter_happy")), MW("w.mj", (0, "wed_hold", "mj_love"))],
   "Peter and Mary Jane face to face under the arch, string lights, sunset. They lean in... FREEZE before the kiss.",
   "Both lean in a few cm, then everything stops (the frame freezes for the last 8 frames).", ["freeze", "string lights"], []),
 # ================================================================ C2 · the hospital (L4-L6): cold blue-white
 S("D05", 2, 4, 1.4, "roof", "WIDE", "a bullet meant for peter", C("spidey.chest", 25, 8, 4.2, 30, push=0.04),
   [SP("r.spidey", (0, "spidey_mask", "peter_numb"))],
   "The rooftop at night: a muzzle flash from the dark across the street; he turns too late.",
   "A sharp head turn toward the flash.", ["muzzle flash"], ["gunshot (dry, short)"]),
 S("D06", 2, 4, 2.0, "hospital", "WIDE", "leaves aunt may dying in a hospital bed", C("h.center", 20, 22, 4.2, 26, push=0.05, orbit=-8),
   [MAY_BED, PETER_BED],
   "A dim hospital room at night: one bed, a heart monitor with a slow green line, the visitor's chair, a tall window of city lights, one corner in full shadow.",
   "Only the monitor line moves; Peter hunched on the chair.", ["monitor line", "cold blue"], ["monitor beep", "low cello note"]),
 S("D07", 2, 5, 1.6, "hospital", "INSERT", "he holds her hand", C("peter.hand_r", 225, 50, 1.4, 32, push=0.08),
   [MAY_BED, PETER_BED],
   "Close on May's thin hand inside Peter's.", "His thumb strokes her knuckles, slow.", [], ["monitor beep"]),
 S("D08", 2, 5, 1.3, "hospital", "INSERT", "the heartbeat beside him", C("h.monitor", 0, 0, 0.9, 45, push=0.05),
   [MAY_BED, PETER_BED],
   "The monitor: the green line, each peak a little lower and further apart.", "The trace slows.", ["live trace"], ["monitor beep (slower)"]),
 S("D09", 2, 5, 1.6, "hospital", "CU", "grows weaker", C("peter.head", -40, 2, 0.95, 48, push=0.05),
   [MAY_BED, PE("h.peter", (0, "peter_sit_hold", "peter_grief"))],
   "Peter's face, the green monitor glint in his wet eyes; the discarded mask on the bedside table behind him.", "Eyes flick to the monitor and back.", ["green glint"], []),
 S("D10", 2, 6, 1.7, "hospital", "CU", "the man who saves everyone", C("may.head", 0, 68, 0.85, 45, push=0.05),
   [MAY_BED, PETER_BED],
   "May's face on the pillow: pale, the oxygen tube, eyes closed.", "A shallow breath lifts the blanket.", ["cannula"], ["breath (soft)"]),
 S("D11", 2, 6, 1.9, "hospital", "MS", "can't save the woman who raised him", C("peter.chest", 30, 8, 1.9, 36, push=0.04),
   [MAY_BED, PE("h.peter", (0, "peter_sit_hold", "peter_grief"), (24, "peter_sit_bow", "peter_grief"))],
   "He folds forward over his hands. The red mask lies face-up on the table, staring at nothing.", "Shoulders curl; head drops onto his knuckles.", [], ["low cello note"]),
 # ================================================================ C3 · every door closes (L7-L8): the montage
 S("D12", 3, 7, 1.1, "corridor", "MS", "he begs doctors", C("doctor.head", 42, 4, 2.0, 40),
   [DO("doctor", "c.doc1", (0, "doc_stand", "doc_sorry")), PE("c.beg", (0, "peter_beg", "peter_grief"))],
   "Corridor: a doctor with a clipboard shakes his head slowly; Peter's pleading hands in the foreground.", "A slow head shake.", [], ["pulse"]),
 S("D13", 3, 7, 1.0, "corridor", "CU", "heroes", C("peter.head", 25, 2, 1.0, 46),
   [PE("c.phone", (0, "peter_phone", "peter_grief"))],
   "Peter on the phone against the wall. CALLING... then NO ANSWER.", "Phone pressed hard to the ear; eyes shut.", ["CALLING..."], ["dial tone (short)"]),
 S("D14", 3, 7, 1.0, "corridor", "MS", "anyone", C("doctor2.chest", 160, 6, 2.2, 34),
   [DO("doctor2", "c.doc2", (0, "doc_stand", "doc_sorry"))],
   "A second doctor walks away down the corridor without turning.", "Back to camera, walking.", [], ["footsteps"]),
 S("D15", 3, 8, 1.1, "corridor", "MS", "but every door", C("c.door", 0, 4, 2.2, 36),
   [],
   "A door swings shut in Peter's face.", "The door swings on its hinge and slams.", ["door"], ["door impact"]),
 S("D16", 3, 8, 1.3, "corridor", "WIDE", "closes", C("peter.chest", 180, 8, 5.2, 28, push=0.1),
   [PE("c.alone", (0, "peter_stand", "peter_lost"))],
   "Peter alone in the long empty corridor; the ceiling lights hum.", "He stands; nothing comes.", ["long corridor"], ["door impact (distant)"]),
 # ================================================================ C4 · the devil (L9-L13)
 S("D17", 4, 9, 1.8, "hospital", "MS", "until something steps out of the darkness", C("h.corner", 0, 4, 2.8, 34, push=0.05),
   [MAY_BED, PETER_BED],
   "Back in the room: the lights flicker; the dark corner by the door seems deeper.", "The light stutters twice.", ["flicker"], ["room tone drops out", "reversed swell"]),
 S("D18", 4, 9, 1.5, "hospital", "CU", "darkness", C("mephg.head", 0, 0, 1.4, 45, push=0.08),
   [MG("h.meph", (0, "meph_stand", "meph_calm"))],
   "Two yellow eyes open in the shadow. Nothing else is visible yet.", "The eyes open; a slow blink.", ["yellow eyes"], ["low dissonant note"]),
 S("D19", 4, 10, 2.0, "hospital", "CU", "mephisto", C("mephisto.head", 15, 2, 1.35, 50, push=0.06),
   [ME("h.meph", (0, "meph_stand", "meph_calm"), (20, "meph_stand", "meph_smile"))],
   "He steps into the cold light: deep red skin, slicked black hair, the high red collar, a small patient smile.", "One step forward; the smile arrives late.", [], []),
 S("D20", 4, 11, 1.8, "hospital", "MS", "he doesn't want peter's life", C("mephisto.chest", -30, 6, 2.4, 36),
   [ME("h.meph2", (0, "meph_stand", "meph_calm")), PE("h.peter", (0, "peter_sit_hold", "peter_lost"))],
   "Mephisto stands at the foot of the bed, polite as a lawyer; Peter turns his head to him.", "A courteous half bow.", [], []),
 S("D21", 4, 12, 2.0, "hospital", "CU", "he wants the life peter built", C("mephisto.hand_r", 20, 10, 1.1, 42, push=0.05),
   [ME("h.meph2", (0, "meph_stand", "meph_calm"), (8, "meph_offer", "meph_smile"))],
   "He opens his hand, palm up, the way a man offers a pen for a signature.", "The arm extends; the palm turns up and opens.", [], ["soft consonant piano chord"]),
 S("D22", 4, 13, 1.1, "hospital", "MS", "may will", C("may.head", 20, 14, 1.6, 40, push=0.05),
   [MA("h.maysit", (0, "may_tea", "may_smile"))],
   "THE VISION: May sitting upright in the bed, healthy, smiling (a soft halo around the frame).", "She lifts her chin to the light.", ["vision halo"], []),
 S("D23", 4, 13, 1.0, "hospital", "CU", "live", C("peter.head", -30, 2, 0.95, 48),
   [MAY_BED, PE("h.peter", (0, "peter_sit_hold", "peter_grief"), (8, "peter_sit_hold", "peter_hope"))],
   "Peter looks up: hope.", "Brows lift; a breath in.", [], []),
 # ================================================================ C5 · the price (L14-L17): golden memories that dissolve
 S("D24", 5, 14, 2.4, "home", "MS", "but the woman peter wakes up beside every morning", C("mjhome.head", -20, 4, 1.5, 40, push=0.05),
   [MH("k.mjwin", (0, "mj_stand", "mj_love"))],
   "Morning at home: Mary Jane at the sunny kitchen window in an oversized sweater, glancing back with a sleepy smile.", "Hair sways as she turns her head.", ["golden morning"], ["felt piano motif returns"]),
 S("D25", 5, 15, 1.0, "wedding", "MS", "their wedding", C("w.center", 25, 4, 2.4, 40),
   [PW("w.peter", (0, "wed_hold", "peter_happy")), MW("w.mj", (0, "wed_hold", "mj_love"))],
   "The wedding again, under the arch.", "Their hands swing gently.", ["petals"], []),
 S("D26", 5, 15, 1.1, "home", "MS", "their laughter", C("k.table", 20, 8, 2.5, 36),
   [P_("peterhome", "k.peter", (0, "guest_laugh", "peter_laugh")), MH("k.mj", (0, "guest_laugh", "mj_laugh"))],
   "Breakfast: they laugh across the little table, mugs and toast.", "Shoulders shake with laughter.", [], []),
 S("D27", 5, 15, 1.7, "home", "MS", "every moment they shared", C("k.hug", 30, 6, 1.8, 38, push=0.05),
   [P_("peterhome", "k.hugp", (0, "hug", "peter_happy")), MH("k.hugm", (0, "hug", "mj_love"))],
   "A slow embrace in the window light; the frame begins to burn away into gold dust from the edges.", "They sway together; the image dissolves before it completes.", ["dissolve to gold dust"], ["piano detunes"]),
 S("D28", 5, 16, 1.5, "void", "WIDE", "erased", C("v.center", 0, 0, 3.0, 35),
   [],
   "Black. The last golden dust drifts up and goes out. HARD SILENCE.", "Particles fade to nothing.", ["gold dust out"], ["(hard silence)"]),
 S("D29", 5, 17, 2.0, "wedding", "WIDE", "as if they had never fallen in love", C("w.center", 0, 8, 4.4, 30, push=0.06, crane=-0.4),
   [],
   "The wedding arch, empty. Chairs, petals still falling, nobody there.", "Only petals move.", ["empty arch"], []),
 # ================================================================ C6 · the choice (L18-L23): no drums, breath and heartbeat
 S("D30", 6, 18, 1.8, "hospital", "MS", "peter knows may would never want this", C("peter.chest", 40, 8, 1.8, 36),
   [MAY_BED, PE("h.peter", (0, "peter_sit_hold", "peter_tired"), (14, "peter_sit_hold", "peter_grief"))],
   "Peter looks away from May, ashamed.", "His head turns away slowly.", [], ["heartbeat (soft)"]),
 S("D31", 6, 19, 2.0, "hospital", "CU", "but he can't bring himself to let go", C("peter.hand_r", 225, 50, 1.25, 34, push=0.08),
   [MAY_BED, PE("h.peter", (0, "peter_sit_hold", "peter_grief"))],
   "His grip tightens on her hand; his fingers tremble.", "Fingers squeeze and shake.", [], ["breath"]),
 S("D32", 6, 20, 1.6, "hospital", "MS", "then mary jane reaches", C("mj.chest", -9, 18, 1.35, 28),
   [MAY_BED, PE("h.peter", (0, "peter_sit_knee", "peter_grief")), MJ("h.mj", (0, "mj_stand", "mj_calm"), (14, "mj_reach", "mj_calm"))],
   "Mary Jane beside him, the calmest person in the room, reaches down.", "She bends; her hand travels to his.", [], []),
 S("D33", 6, 20, 1.5, "hospital", "INSERT", "for his trembling hand", C("mj.hand_r", 0, 70, 0.72, 45, push=0.05),
   [MAY_BED, PE("h.peter", (0, "peter_sit_knee", "peter_grief")), MJ("h.mj", (0, "mj_reach", "mj_calm"))],
   "Her hand closes over his trembling fingers. HOLD on the ring on her finger.", "His trembling stops under her hand.", ["the ring"], ["heartbeat"]),
 S("D34", 6, 21, 1.7, "hospital", "CU", "she knows what they'll lose", C("mj.head", 15, 2, 1.0, 48, push=0.05),
   [MJ("h.mj", (0, "mj_reach", "mj_calm"))],
   "Her face: steady green eyes, wet, already saying goodbye.", "A slow blink; a small breath.", [], []),
 S("D35", 6, 22, 1.5, "hospital", "CU", "and she says yes", C("mj.head", 0, 0, 0.9, 50, push=0.06),
   [MJ("h.mj", (0, "mj_reach", "mj_calm"), (12, "mj_reach", "mj_yes"))],
   "She nods once.", "One small nod.", [], ["(music recedes)"]),
 S("D36", 6, 23, 1.6, "hospital", "WIDE", "so they make the deal", C("h.center", -15, 18, 4.0, 28, push=0.06, orbit=6),
   [MAY_BED, PETER_BED, MJ("h.mj", (0, "mj_reach", "mj_yes")), ME("h.meph2", (0, "meph_offer", "meph_smile"))],
   "Mephisto closes his offered hand. The warm lamp drains out of the frame; everything goes grey-blue.", "His fingers close; the lamp dies.", ["warmth drains"], ["muted low impact"]),
 S("D37", 6, 23, 1.0, "void", "INSERT", "deal", C("v.ring", 0, 6, 0.6, 50, push=0.06),
   [],
   "The ring alone in the dark, spinning slowly, then it breaks into gold dust and is gone.", "Spin, then dissolve.", ["ring dissolves"], ["(silence)"]),
 # ================================================================ C7 · the morning after (L24-L27): cold daylight, no warmth
 S("D38", 7, 24, 1.7, "hospital", "MS", "the next morning", C("may.chest", 25, 10, 1.8, 38, push=0.04),
   [MA("h.maysit", (0, "may_tea", "may_smile"))],
   "The same room, cold daylight: May sits up in bed with her tea, alive.", "She lifts the cup; a teaspoon chimes.", ["cold daylight"], ["teaspoon on cup"]),
 S("D39", 7, 24, 1.3, "hospital", "CU", "may is alive", C("may.head", 15, 4, 0.95, 46),
   [MA("h.maysit", (0, "may_tea", "may_sleep"), (8, "may_tea", "may_smile"))],
   "Close: she smiles like a morning at home.", "A sip, a contented breath.", [], []),
 S("D40", 7, 25, 1.8, "corridor", "MS", "peter walks into the corridor", C("peter.chest", 20, 6, 3.0, 34),
   [PE("c.walkp", (0, "peter_stand", "peter_numb"))],
   "Peter walks into the cold, flat-lit corridor.", "A slow walk; arms heavy.", ["flat light"], ["footsteps (left)"]),
 S("D41", 7, 26, 1.8, "corridor", "MS", "mary jane walks past him", C("c.pass", 0, 6, 3.8, 30),
   [PE("c.walkp", (0, "peter_stand", "peter_numb")), MJ("c.walkm", (0, "mj_stand", "mj_flat"))],
   "MIRROR OF THE WEDDING FRAME: the same profile two-shot, but they move apart. She walks past without breaking stride.", "Two walks cross; neither slows.", ["mirror composition"], ["footsteps (right)"]),
 S("D42", 7, 27, 1.5, "corridor", "CU", "no smile no embrace", C("mj.head", -20, 2, 1.1, 46),
   [MJ("c.walkm", (0, "mj_stand", "mj_flat"))],
   "Her face: polite, flat, a stranger's.", "Eyes forward; no recognition.", [], []),
 S("D43", 7, 27, 1.6, "corridor", "WIDE", "not even a second glance", C("c.center", 0, 10, 5.5, 28),
   [PE("c.walkp2", (0, "peter_stand", "peter_lost")), MJ("c.walkm2", (0, "mj_stand", "mj_flat"))],
   "Wide: they walk away from each other down the corridor. Neither looks back.", "Two figures shrink apart.", [], ["footsteps separate L/R"]),
 # ================================================================ C8 · the verdict (L28-L33)
 S("D44", 8, 28, 2.0, "corridor", "CU", "he saved the woman who taught him how to love", C("peter.head", 20, 2, 1.0, 48, push=0.05),
   [PE("c.alone", (0, "peter_stand", "peter_numb"), (16, "peter_stand", "peter_lost"))],
   "Peter alone, his head turning slowly after her.", "The head follows late, then stops.", [], ["distant piano (incomplete)"]),
 S("D45", 8, 29, 1.8, "corridor", "WIDE", "by losing the woman he loved", C("peter.chest", 180, 10, 6.0, 26, push=-0.12),
   [PE("c.alone", (0, "peter_stand", "peter_lost"))],
   "Very wide: one small figure in the long corridor.", "Stillness.", [], []),
 S("D46", 8, 30, 2.0, "void", "CU", "and somewhere in the darkness the devil smiles", C("mephisto.head", 10, 2, 1.0, 48, push=0.06),
   [ME("v.meph", (0, "meph_stand", "meph_calm"), (18, "meph_stand", "meph_smile"))],
   "Mephisto in the dark, the small patient smile widening by one notch.", "The smile grows; the head tilts.", [], ["low cello"]),
 S("D47", 8, 31, 2.0, "void", "INSERT", "because spider man saved another life", C("mephisto.hand_r", 0, 30, 0.55, 50, push=0.06),
   [ME("v.meph", (0, "meph_palm", "meph_smile"))],
   "His open red palm: the gold ring resting in it, lit cold white from above, like a coin he has just been paid.", "The ring catches the cold light.", ["cold-lit gold"], []),
 S("D48", 8, 32, 1.4, "void", "INSERT", "but this time", C("mephisto.hand_r", 0, 30, 0.6, 50),
   [ME("v.meph", (0, "meph_palm", "meph_smile"))],
   "His fingers close over the ring.", "Fingers curl shut, slow.", [], ["(everything stripped away)"]),
 S("D49", 8, 33, 2.0, "void", "ECU", "he destroyed his own", C("spidey.hand_r", 15, 58, 0.5, 50, push=0.06),
   [SP("v.spidey", (0, "spidey_ring", "peter_numb"))],
   "MATCH CUT TO THE OPENING: the same red-gloved hand in the same top light, now empty. Cut to black.", "The empty fingers close on nothing.", ["callback", "cut to black"], ["(silence)"]),
]

BG = {
 "roof": "A city rooftop at night: tar roof, a low parapet, a water tower, AC units and vents, a skyline of lit windows below, a pale moon.",
 "void": "Pure black, one cold white light from directly above, a faint pool on a glossy black floor.",
 "wedding": "A small garden wedding at sunset: a white flower arch, string lights, two rows of white chairs, a wooden deck, petals in the air, warm amber sky.",
 "hospital": "A dim hospital room: one bed with rails, a heart monitor with a live green trace, IV stand, visitor's chair, bedside table with the red mask, a tall window of city lights, the corner by the door in full shadow. NIGHT = cold blue; MORNING = cold flat daylight.",
 "corridor": "A long hospital corridor: pale green-grey walls, doors with small windows, benches, handrails, fluorescent panels down the ceiling, vinyl floor reflecting the lights.",
 "home": "Their apartment kitchen in the morning: a sunny window with plants, a little round table with mugs and toast, two chairs, open shelves, a fridge with photos, warm wood.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["set"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps60", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    assert sorted({s["line"] for s in SHOTS}) == list(range(1, len(LINES) + 1)), "every line needs a shot"
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Spider-Man's Deal With the Devil", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep60_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP60 · \"Spider-Man's Deal With the Devil\" · storyboard (eight linked clips)", "",
          f"{len(SHOTS)} shots · 8 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep60_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep60-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
