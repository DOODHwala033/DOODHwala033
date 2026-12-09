"""EP57 "Could Daredevil Survive SCP-096?" — storyboard source (nine linked clips).

Run:  python3 blender/lps/ep57_storyboard_src.py
Writes blender/lps/ep57_storyboard.json and docs/lps/ep57-storyboard.md.
Anchors are the Three.js set anchors (src/LpsEp57/sets57.tsx). Hands: grips, finger life, trembling and holding
physics are layered in src/LpsEp57/Episode.tsx (POSE_GRIPS + act, src/Lps/handkit.ts).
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
D_ = lambda at, *keys, yaw=999: P_("dd", at, *keys, yaw=yaw)
X_ = lambda at, *keys, yaw=999: P_("scp096", at, *keys, yaw=yaw)
MTF = lambda e="mtf_shut", pose="mtf_cower": [P_("m1", "c.m1", (0, pose, e)), P_("m2", "c.m2", (0, pose, e)), P_("m3", "c.m3", (0, pose, e))]

SHOTS = [
 # ================================================================ C1 · hook (L1)
 S("G01", 1, 1, 1.9, "cell", "WIDE", "could daredevil survive a monster", C("scp096.chest", 160, 8, 4.2, 26, push=0.12),
   [X_("s.scp", (0, "scp_crouch", "scp_none"))],
   "Frame 0: a steel cell; in the far corner a tall pale shape crouches facing the wall, hands over its face. Slow push. Title: DAREDEVIL vs SCP-096.",
   "Shoulders shake (sobbing).", ["frame-0 title", "caged lamp stutter"], ["low rumble (short)"]),
 S("G02", 1, 1, 1.6, "cell", "CU", "that kills anyone who sees its face", C("scp096.head", 150, 4, 1.4, 45, push=0.06),
   [X_("s.scp", (0, "scp_crouch", "scp_none"))],
   "Closer: the back of its head, long fingers spread over its face. Cut before it turns.", "Fingers tremble; head twitches.", [], []),
 # ================================================================ C2 · the threat (L2-L4)
 S("G03", 2, 2, 1.1, "cell", "WIDE", "meet scp 096", C("s.center", 20, 12, 3.6, 24),
   [X_("s.scp", (0, "scp_crouch", "scp_none"))],
   "The whole cell: riveted steel, hazard stripes, the observation window, the creature in the corner. Tag: SCP-096.", "Still.", ["tag"], ["metal tick"]),
 S("G04", 2, 2, 1.3, "cell", "WIDE", "eight feet tall", C("scp096.chest", 20, -14, 4.0, 26),
   [X_("s.scpMid", (0, "scp_crouch", "scp_none"), (10, "scp_stand", "scp_none"))],
   "It rises to its full height, low angle: it nearly touches the lamp. Overlay: 8 FT.", "Unfolds slowly (spring).", ["8 FT"], ["joints creak"]),
 S("G05", 2, 2, 1.2, "cell", "INSERT", "pale as a corpse", C("scp096.hand_r", 30, 5, 0.75, 45),
   [X_("s.scpMid", (0, "scp_stand", "scp_none"))],
   "Its long pale fingers over its face, close: skin like candle wax.", "Fingers creep and settle.", [], []),
 S("G06", 2, 2, 1.6, "cell", "MS", "and usually completely harmless", C("scp096.chest", 25, 6, 3.0, 32),
   [X_("s.scpMid", (0, "scp_sit", "scp_none"))],
   "It sits on the steel floor, knees up, rocking.", "Rocking (slow pendulum).", [], []),
 S("G07", 2, 3, 1.3, "cell", "CU", "until you see its face", C("scp096.head", 160, 0, 1.2, 50),
   [X_("s.scpMid", (0, "scp_sit", "scp_none"), (8, "scp_stand", "scp_none"))],
   "HARD CUT: its head snaps up toward us, hands sliding off — the frame cuts to black before the face.", "Head snap (3-frame jerk).", ["hard cut"], ["bass impact"]),
 S("G08", 2, 4, 1.4, "archive", "INSERT", "even a single photograph", C("res.hand_r", 30, 15, 0.6, 45),
   [P_("res", "a.res", (0, "hold_photo", "calm_smile"))],
   "A researcher's fingers hold an old photo: a pale blurred figure, the face under a black bar.", "Pinch grip; the photo trembles slightly.", ["the photo"], ["paper"]),
 S("G09", 2, 4, 0.9, "archive", "MS", "is enough", C("res.head", 20, 4, 1.2, 45),
   [P_("res", "a.res", (0, "hold_photo", "calm_smile"))],
   "A camera flash pops; he looks at the photo.", "Eyes on the print.", ["flash"], ["camera shutter"]),
 S("G10", 2, 4, 1.4, "cell", "MS", "once it knows you've seen it", C("scp096.chest", 30, 4, 2.8, 32),
   [X_("s.scpMid", (0, "scp_stand", "scp_none"))],
   "In the cell, its head jerks up; the hands drop from its face (its back to us).", "Violent head jerk, then stillness.", [], ["wet breath"]),
 S("G11", 2, 4, 1.4, "corridor", "WIDE", "nothing can stop it", C("c.center", 180, 6, 4.5, 28),
   [X_("c.scpRun", (0, "scp_sprint", "scp_none"))],
   "It sprints down the corridor away from us, long arms trailing.", "Sprint gait (long strides).", ["red beacons"], ["slapping feet"]),
 S("G12", 2, 4, 1.4, "corridor", "WIDE", "from reaching you", C("c.blast", 0, 6, 4.0, 28),
   [],
   "The blast door bursts; steel chunks fly and bounce.", "Debris burst (physkit).", ["door burst"], ["metal impact"]),
 # ================================================================ C3 · the hero (L5)
 S("G13", 3, 5, 1.6, "corridor", "WIDE", "but matt murdock has something", C("dd.chest", 0, 4, 4.5, 28),
   [D_("c.dd", (0, "dd_stand", "dd_calm"))],
   "The far end of the corridor: a red silhouette standing still under the red beacons.", "Fists half-closed; still.", ["beacons"], []),
 S("G14", 3, 5, 1.5, "corridor", "MS", "no other fighter has", C("dd.chest", 25, 4, 2.0, 35),
   [D_("c.dd", (0, "dd_stand", "dd_calm"))],
   "Daredevil: dark-red armour, the horned cowl, head slightly tilted, listening.", "Head tilt.", [], []),
 S("G15", 3, 5, 1.4, "corridor", "CU", "he's blind", C("dd.head", 10, 2, 0.85, 55, push=0.05),
   [D_("c.dd", (0, "dd_stand", "dd_calm"))],
   "The cowl's dark lenses, close. Hold.", "Stillness.", ["BLIND"], ["low hit"]),
 # ================================================================ C4 · the breach (L6-L7)
 S("G16", 4, 6, 1.4, "corridor", "WIDE", "so when 096 escapes containment", C("c.center", 160, 10, 4.0, 26),
   MTF("mtf_shut", "mtf_cower"),
   "The corridor in breach: red beacons sweeping, haze, soldiers pressed to the walls.", "Soldiers tremble.", ["beacons", "haze"], ["alarm (short)"]),
 S("G17", 4, 6, 1.4, "corridor", "CU", "soldiers shut their eyes in terror", C("m1.head", 20, 4, 0.9, 50),
   MTF("mtf_shut", "mtf_cower"),
   "A soldier's face, eyes squeezed shut, his gloved hands shaking on the rifle.", "Fingers tremble on the grip (fast micro-shake).", [], ["breath"]),
 S("G18", 4, 6, 1.2, "corridor", "INSERT", "in terror", C("m2.hand_r", 30, 10, 0.6, 45),
   MTF("mtf_shut", "mtf_cower"),
   "Gloved fingers clench and loosen on the rifle grip.", "Power grip pulses (tremor).", [], ["rifle rattle"]),
 S("G19", 4, 6, 1.7, "corridor", "WIDE", "matt walks straight toward it", C("dd.chest", 200, 8, 3.4, 30),
   [D_("c.dd", (0, "dd_stand", "dd_calm"))] + MTF("mtf_shut", "mtf_cower"),
   "Daredevil walks straight down the middle of the corridor, past the cowering soldiers.", "Steady gait; arms loose.", [], ["boots"]),
 S("G20", 4, 7, 1.4, "corridor", "INSERT", "for the first time being blind", C("dd.hand_r", 30, 6, 0.6, 45),
   [D_("c.ddMid", (0, "dd_stand", "dd_calm"))],
   "His gloved hand closes into a fist, finger by finger.", "Fist rolls closed (cascade).", [], ["leather creak"]),
 S("G21", 4, 7, 1.5, "corridor", "MS", "might be his greatest weapon", C("dd.chest", -50, 4, 1.8, 35),
   [D_("c.ddMid", (0, "dd_feel", "dd_listen"))],
   "His fingertips glide along the block wall as he walks, reading it.", "Fingertips trail; the hand bumps over the joints.", [], ["fingertip brush"]),
 # ================================================================ C5 · the problem (L8-L9)
 S("G22", 5, 8, 1.6, "corridor", "CU", "but there's one problem nobody considered", C("dd.head", 25, 2, 0.9, 52),
   [D_("c.ddMid", (0, "dd_listen", "dd_listen"))],
   "He stops. His head cocks toward something.", "Head turn (spring).", [], []),
 S("G23", 5, 8, 1.5, "radar", "WIDE", "matt hears everything", C("r.center", 0, 14, 4.0, 26),
   [D_("r.dd", (0, "dd_listen", "dd_listen")), X_("r.scp", (0, "scp_crouch", "scp_none")), P_("m1", "r.m1", (0, "mtf_cower", "mtf_shut"))],
   "His world: black, every surface an outline of blue light; sounds bloom into ripples.", "Ripples spread from every source.", ["radar ripples"], ["hum swell"]),
 S("G24", 5, 9, 1.3, "radar", "INSERT", "the scraping claws", C("scp096.hand_r", 30, 20, 0.9, 45),
   [X_("r.scp", (0, "scp_claw", "scp_none"))],
   "Its long fingers rake the floor; each scrape blooms a ring.", "Claw rakes (fingers curl, drag, release).", ["ripples"], ["claw scrape"]),
 S("G25", 5, 9, 1.3, "radar", "MS", "the trembling breath", C("m1.chest", 20, 4, 1.4, 40),
   [P_("m1", "r.m1", (0, "mtf_cower", "mtf_shut"))],
   "A soldier's chest rising and falling; rings pulse from his breath.", "Breathing.", ["ripples"], ["breath"]),
 S("G26", 5, 9, 1.5, "radar", "MS", "the quiet sobbing", C("scp096.chest", 25, 6, 2.6, 34),
   [X_("r.scp", (0, "scp_crouch", "scp_none"))],
   "The creature in outline, shoulders shaking; slow rings from its sobs.", "Shoulders hitch.", ["ripples"], ["sob"]),
 # ================================================================ C6 · the scream (L10-L11)
 S("G27", 6, 10, 1.4, "corridor", "CU", "then someone opens their eyes", C("m3.head", 20, 4, 0.85, 52),
   MTF("mtf_shut", "mtf_cower")[:2] + [P_("m3", "c.m3", (0, "mtf_cower", "mtf_shut"), (18, "mtf_cower", "mtf_open"))],
   "One soldier's eyes crack open.", "Lids open slowly, then snap.", [], ["heartbeat"]),
 S("G28", 6, 10, 1.4, "radar", "WIDE", "and the monster screams", C("scp096.chest", 180, 10, 3.2, 28),
   [X_("r.scp", (0, "scp_crouch", "scp_none"), (6, "scp_scream", "scp_none")), D_("r.dd", (0, "dd_listen", "dd_listen"))],
   "From behind it: it rears up, arms flung wide; the scream tears out in rings that fill the world.", "Rears up (spring); arms fling.", ["shockwave rings"], ["SCREAM"]),
 S("G29", 6, 11, 1.6, "radar", "MS", "the sound hits matt so hard that he drops to his knees", C("dd.chest", 20, 8, 2.2, 34),
   [D_("r.dd", (0, "dd_listen", "dd_pain"), (10, "kneel_clutch", "dd_pain"))],
   "The rings slam into him; he drops to his knees, hands clamped to his head.", "Collapse to kneel; fingers dig into the cowl.", ["white noise rings"], ["ringing"]),
 S("G30", 6, 11, 1.5, "radar", "CU", "his entire world becomes noise", C("dd.head", 15, 10, 1.0, 50),
   [D_("r.ddKneel", (0, "kneel_clutch", "dd_pain"))],
   "His world breaks into static.", "Head shakes.", ["static"], ["noise burst"]),
 # ================================================================ C7 · the charge + hinge (L12-L13)
 S("G31", 7, 12, 1.3, "corridor", "WIDE", "the creature charges", C("scp096.chest", 180, 10, 3.6, 28),
   [X_("c.scpRun", (0, "scp_sprint", "scp_none")), D_("c.ddKneel", (0, "kneel_clutch", "dd_pain"))],
   "From behind the creature: it charges up the corridor toward the kneeling red figure.", "Sprint.", ["beacons"], ["feet slap"]),
 S("G32", 7, 12, 1.3, "corridor", "CU", "matt can barely move", C("dd.head", 20, 6, 0.9, 50),
   [D_("c.ddKneel", (0, "kneel_clutch", "dd_pain"))],
   "Daredevil on his knees, fingers clamped on his head.", "Fingers tighten.", [], []),
 S("G33", 7, 13, 1.9, "corridor", "WIDE", "but then", C("c.center", 90, 6, 3.4, 28),
   [X_("c.ddMid", (0, "scp_sprint", "scp_none")), D_("c.ddKneel", (0, "kneel_clutch", "dd_pain"))],
   "Side view, held: the creature is almost on him. Nothing moves. [silence]", "Freeze-hold.", [], ["(silence)"]),
 # ================================================================ C8 · the payoff (L14)
 S("G34", 8, 14, 1.3, "corridor", "WIDE", "it runs right past him", C("c.center", 90, 6, 3.4, 28),
   [X_("c.ddMid", (0, "scp_sprint", "scp_none")), D_("c.ddKneel", (0, "kneel_clutch", "dd_pain"))],
   "It blurs right past him, down the corridor.", "Sprint passes.", [], ["whoosh"]),
 S("G35", 8, 14, 1.2, "corridor", "WIDE", "it wasn't coming for matt", C("c.center", 180, 8, 4.5, 26),
   [X_("c.m3", (0, "scp_sprint", "scp_none"))] + MTF("mtf_shut", "mtf_cower")[:2],
   "It goes for the soldier who looked; the corridor beyond goes dark.", "Sprint.", [], ["impact (distant)"]),
 S("G36", 8, 14, 1.0, "corridor", "CU", "it wasn't coming for matt", C("dd.head", -30, 4, 0.9, 50),
   [D_("c.ddKneel", (0, "kneel_clutch", "dd_listen"))],
   "His head turns after it.", "Head turn.", [], []),
 S("G37", 8, 14, 1.8, "corridor", "MS", "he survives without throwing a single punch", C("dd.chest", 25, 6, 2.0, 35),
   [D_("c.ddKneel", (0, "kneel_clutch", "dd_listen"), (12, "dd_stand", "dd_calm"))],
   "He rises; his fists unclench, fingers opening.", "Rise (spring); hands open finger by finger.", [], ["breath out"]),
 # ================================================================ C9 · the twist + loop (L15-L17)
 S("G38", 9, 15, 1.5, "radar", "WIDE", "but here's where things get terrifying", C("dd.chest", 180, 12, 3.0, 28),
   [D_("r.dd", (0, "dd_stand", "dd_calm"))],
   "His radar world, darker: one figure of light alone.", "Still.", ["dim radar"], ["low drone (short)"]),
 S("G39", 9, 16, 2.3, "radar", "INSERT", "daredevil's radar sense can recreate the shape of a human face", C("r.face", 0, 4, 1.1, 45),
   [],
   "Rings of blue light stack up into the shape of a man's face.", "Contours build bottom to top.", ["contour face"], ["rising tone"]),
 S("G40", 9, 16, 1.6, "radar", "CU", "without ever looking at it", C("dd.head", 20, 4, 0.9, 52),
   [D_("r.dd", (0, "dd_stand", "dd_listen"))],
   "The cowl in blue light; he never looks.", "Head still.", [], []),
 S("G41", 9, 17, 1.6, "radar", "CU", "and if that counts as seeing", C("dd.head", 0, 2, 0.8, 55, push=0.12),
   [D_("r.dd", (0, "dd_stand", "dd_listen"))],
   "Slow zoom into the dark lenses. A heartbeat.", "Zoom.", [], ["heartbeat ×2"]),
 S("G42", 9, 17, 2.0, "radar", "INSERT", "then what happens when he faces", C("r.face", 0, 4, 1.25, 45),
   [],
   "The rings start building another face: long, the mouth a gaping hole — CUT before it completes.", "Contours build… cut.", ["cut"], ["heartbeat", "cut"],
   handoff="LOOP → G01: the cell, the creature hiding its face"),
]

BG = {
 "G01": "Containment cell: riveted steel plates, hazard stripes, a floor drain with rust, a caged lamp, the observation window with red light, a wheel-locked door, a camera.",
 "G08": "A researcher's desk: steel desk, anglepoise lamp, the SCP-096 file, a terminal, a mug with steam.",
 "G11": "The facility corridor in breach: painted block walls, hazard-striped floor edges, pipes + cable trays, red beacons, flickering tubes, haze, debris, the buckled blast door.",
 "G23": "Daredevil's radar world: black, every surface outlined in blue light, sound as ripples.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps57", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Daredevil Survive SCP-096?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep57_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP57 · \"Could Daredevil Survive SCP-096?\" · storyboard (nine linked clips)", "",
          f"{len(SHOTS)} shots · 9 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep57_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep57-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
