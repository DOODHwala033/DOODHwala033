"""LPS-EP06 "Could Johan Liebert Outsmart Walter White?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep06_storyboard_src.py
Writes blender/lps/ep06_storyboard.json and docs/lps/ep06-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp06/sets06.tsx + the EP01-EP05 sets it reuses). Target times set the rhythm:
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

WA_ = lambda at, *keys, yaw=-90, c="walter": dict(c=c, at=at, yaw=yaw, keys=K(*keys))
JO_ = lambda at, *keys, yaw=90: dict(c="johan", at=at, yaw=yaw, keys=K(*keys))
H_ = lambda c, at, yaw, *keys: dict(c=c, at=at, yaw=yaw, keys=K(*keys))
RING = lambda pose="aim_gun", expr="thug_angry": [H_("h1", "wh.g1", -125, (0, pose, expr)), H_("h2", "wh.g2", -55, (0, pose, expr)),
                                                   H_("h3", "wh.g3", 50, (0, pose, expr)), H_("h4", "wh.g4", 130, (0, pose, expr))]
STAND = lambda: [WA_("wh.walter", (0, "aim_one", "walter_glare")), JO_("wh.johan", (0, "pockets", "johan_calm"))]

SHOTS = [
 # ================================================================ C1 · cold open + the two minds (L1-L2)
 S("K01", 1, 1, 1.8, "warehouse", "WIDE-LOW", "could johan liebert", C("wh.center", 0, 6, 4.6, 28, push=0.05),
   STAND() + RING(),
   "Cold open on the standoff: Walter's gun at Johan's temple under a swinging lamp; four guards ring them. Claim: JOHAN vs WALTER.",
   "Walter's gun hand trembles 2 mm; Johan perfectly still; lamp sways.", ["frame-0 claim", "lamp sway"], ["low drone", "lamp creak", "rain on roof"]),
 S("K02", 1, 1, 1.6, "warehouse", "ECU", "outsmart walter white?", C("johan.eyes", 30, 2, 0.95, 70, push=0.04),
   STAND(), "Johan's pale-blue eyes, calm, a faint smile; the barrel's edge in frame.", "One slow blink at 60%.", ["rim light"], ["heartbeat (slow)"]),
 S("K03", 1, 2, 1.6, "jroom", "MS", "one manipulates minds / in silence", C("johan.head", 10, 4, 1.4, 45, push=0.06),
   [JO_("jroom.johan", (0, "pockets", "johan_calm"), (10, "glasses_adjust", "johan_whisper"), yaw=-20)],
   "Johan in moonlight by the window raises a finger to his lips: shh.", "Hand rises in 10 frames, eyes slide to camera.", ["moonbeam", "SILENCE label"], ["clock tick", "hush"]),
 S("K04", 1, 2, 1.0, "jroom", "ECU", "", C("jroom.book", 0, 70, 0.55, 35),
   [JO_("jroom.johan", (0, "pockets", "johan_calm"), yaw=-20)], "Top-down: the picture book, 'The Nameless Monster'.", "Locked.", ["book"], ["page turn"]),
 S("K05", 1, 2, 1.6, "superlab", "MS", "the other builds empires / out of chemistry", C("walterLab.chest", 15, 6, 1.9, 40, push=0.06),
   [dict(c="walterLab", at="lab6.walter", yaw=0, keys=K((0, "hold_flask", "walter_smug")))],
   "The superlab: Walter in a yellow hazmat suit lifts a glowing flask to the light.", "Flask rises 6 cm; head tilts.", ["CHEMISTRY label", "glass glow"], ["bubbling", "hum"]),
 S("K06", 1, 2, 1.3, "warehouse", "CU", "fear and grit", C("walter.head", 20, -6, 1.1, 50, push=0.05),
   [WA_("wh.walter", (0, "stand_idle", "walter_glare"))], "Low CU: Heisenberg, hat brim shadow over the glare, lamp behind.", "Chin lifts 4°.", ["brim shadow"], ["bass hit"],
   handoff="HAT → EMPIRE: the brim's shadow cuts to the crew lined up behind him"),
 # ================================================================ C2 · Walter's empire + Johan's power (L3-L4)
 S("K07", 2, 3, 1.6, "warehouse", "WIDE", "walter white runs / a ruthless drug empire", C("wh.wide", 0, 12, 7.5, 24, push=0.05),
   [WA_("wh.walter", (0, "stand_idle", "walter_glare"), yaw=180)] + RING("stand_idle", "neutral"),
   "Wide: Walter front and centre, his crew behind him, stacked cash on the table.", "Crew shifts weight; Walter still.", ["cash table"], ["crowd murmur"]),
 S("K08", 2, 3, 1.3, "warehouse", "MS", "with hitmen", C("h1.chest", 20, 4, 2.4, 35),
   [H_("h1", "wh.g1", -125, (0, "stand_idle", "neutral"), (8, "aim_gun", "thug_angry"))], "A hitman snaps his pistol up.", "Raise in 6 frames, 2-frame settle.", [], ["slide rack"]),
 S("K09", 2, 3, 1.4, "warehouse", "WIDE", "high-stakes raids", C("wh.doorL", 0, 4, 5.2, 30, push=0.06),
   [H_("h2", "wh.rivalD1", 0, (0, "walk_a", "thug_angry")), H_("h3", "wh.rivalD2", 0, (0, "walk_a", "thug_angry"))],
   "Two of his men storm in through the open roller door, guns up.", "Walk cycle, fast.", ["night beyond the door"], ["boots", "door rattle"]),
 S("K10", 2, 3, 1.3, "warehouse", "ECU", "and deadly precision", C("walter.head", -15, 2, 0.95, 60),
   [WA_("wh.walter", (0, "glasses_adjust", "walter_glare"))], "Walter pushes his glasses up one finger.", "Finger to bridge in 8 frames.", ["lens glint"], ["click"]),
 S("K11", 2, 3, 1.6, "warehouse", "CU", "as long as he controls / the leverage in the room", C("walter.head", 25, 0, 1.4, 50, push=0.06),
   [WA_("wh.walter", (0, "stand_idle", "walter_smug"))], "The smirk; the LEVERAGE meter slides in: WALTER 90%.", "Smirk lands frame 6.", ["LEVERAGE meter"], ["sting"]),
 S("K12", 2, 4, 1.6, "warehouse", "MS", "johan doesn't carry a gun", C("johan.chest", 30, 4, 3.2, 35),
   [JO_("wh.whisperJ", (0, "walk_a", "johan_calm"))], "Johan walks out of the dark between the racks, hands empty.", "Unhurried walk cycle.", ["rack shadows"], ["soft footsteps"]),
 S("K13", 2, 4, 1.8, "warehouse", "TWO-SHOT", "but anyone who talks to him / long enough", C("wh.whisperC", 0, 4, 1.9, 40, push=0.06),
   [JO_("wh.whisperJ", (0, "whisper_lean", "johan_whisper")), H_("hT", "wh.whisperH", -90, (0, "stand_idle", "hench_alarm"))],
   "Johan leans to a henchman's ear and whispers.", "Lean 10 frames; henchman freezes.", ["whisper lines"], ["whisper", "drone"]),
 S("K14", 2, 4, 1.4, "warehouse", "ECU", "can turn on / everything they love", C("hT.eyes", 10, 0, 0.6, 85),
   [H_("hT", "wh.whisperH", -90, (0, "stand_idle", "hench_alarm"), (10, "stand_idle", "hench_hollow"))], "The henchman's eyes go hollow.", "Pupils shrink over 10 frames.", ["eye light dies"], ["tinnitus"]),
 S("K15", 2, 4, 1.6, "warehouse", "MS", "or pull the trigger / themselves", C("hT.chest", 120, 6, 2.2, 35),
   [H_("hT", "wh.whisperH", -90, (0, "stand_idle", "hench_hollow"), (8, "aim_one", "hench_hollow"))],
   "His gun rises, turning away from Johan, toward his own crew.", "Arm rises 8 frames; body turns 40°.", [], ["hammer cock"],
   handoff="CUT ON THE TRIGGER → C3: the shot rings out at the door instead"),
 # ================================================================ C3 · ambush + lockdown + the gun (L5-L6)
 S("K16", 3, 5, 1.7, "warehouse", "WIDE", "when an ambush goes sideways / at a cartel warehouse", C("wh.doors", 0, 6, 7.2, 26, push=0.05),
   [H_("r1", "wh.rival1", 0, (0, "aim_gun", "thug_angry")), H_("r2", "wh.rival2", 0, (0, "aim_gun", "thug_angry"))],
   "Cartel gunmen burst through the doors firing; sparks off the drums.", "Muzzle flashes strobe.", ["muzzle flashes", "sparks"], ["gunfire", "ricochet"]),
 S("K17", 3, 5, 1.5, "warehouse", "MS", "walter locks down / every exit", C("walter.chest", 60, 6, 2.4, 35),
   [WA_("wh.leverW", (0, "aim_one", "walter_yell"), yaw=90)], "Walter slams the lockdown lever; behind him the roller doors crash down.", "Arm drives down 4 frames.", ["doors falling", "red light"], ["lever clank", "steel slam"]),
 S("K18", 3, 5, 1.2, "warehouse", "WIDE", "", C("wh.doors", 0, 4, 8.0, 24),
   [], "Doors shut; red light; ALL EXITS SEALED stamp.", "Dust settles.", ["SEALED stamp", "dust"], ["alarm buzz"]),
 S("K19", 3, 5, 1.6, "warehouse", "CU", "and puts a gun / to johan's head", C("johan.head", -40, 4, 1.4, 45, push=0.08),
   STAND(), "Two-shot from Johan's side: the barrel touches his temple. Meter: WALTER 95%.", "Barrel presses 1 cm.", ["LEVERAGE meter"], ["gun click", "heartbeat"]),
 S("K20", 3, 6, 1.8, "warehouse", "CU", "walter demands to know / who tipped off his rivals", C("walter.head", 20, 2, 1.1, 50),
   [WA_("wh.walter", (0, "aim_one", "walter_yell"))], "Walter shouting, veins at the temple.", "Head jabs forward on stresses.", ["anger vein"], ["shout", "echo"]),
 S("K21", 3, 6, 1.6, "warehouse", "MS", "and johan calmly / hands him a clue", C("johan.chest", 25, 4, 1.8, 40),
   [JO_("wh.johan", (0, "pockets", "johan_calm"), (8, "offer_photo", "johan_calm"))], "Johan slowly draws out a photo and holds it up.", "Hand rises in 12 frames — slow on purpose.", [], ["paper slide"]),
 S("K22", 3, 6, 1.3, "warehouse", "INSERT", "that points straight at", C("johan.hand_r", 0, 0, 0.6, 50),
   [JO_("wh.johan", (0, "offer_photo", "johan_calm"))], "The photo: one of Walter's own men shaking hands with the cartel. Meter: 50 / 50.", "Locked.", ["photo insert", "meter swing"], ["sting"]),
 S("K23", 3, 6, 1.6, "warehouse", "OTS", "walter's own / inner circle", C("walter.head", 160, 8, 2.6, 35),
   [WA_("wh.walter", (0, "aim_one", "walter_twitch"))] + RING("aim_gun", "hench_alarm"),
   "Over Walter's shoulder: his men glance at each other. Suspicion.", "Heads turn in sequence, 3 frames apart.", ["eye-line arrows"], ["tension pad"],
   handoff="DOUBT → TRAP: Walter's twitch becomes his smirk"),
 # ================================================================ C4 · the trap and the flip (L7)
 S("K24", 4, 7, 1.3, "warehouse", "CU", "walter spins it / into a trap", C("walter.head", -20, 2, 1.2, 50),
   [WA_("wh.walter", (0, "aim_one", "walter_smug"))], "Walter's smirk returns: he'll use it. Meter: WALTER 60%.", "Smirk frame 6.", ["meter"], ["sting"]),
 S("K25", 4, 7, 1.5, "warehouse", "WIDE", "and orders his men / to move in", C("wh.center", 40, 10, 5.0, 28),
   [WA_("wh.walter", (0, "order_point", "walter_yell")), JO_("wh.johan", (0, "pockets", "johan_calm"))] + RING("aim_gun", "thug_angry"),
   "Walter points; the four guards step in, guns on Johan.", "Guards step 0.3 m in 10 frames.", [], ["boots", "guns up"]),
 S("K26", 4, 7, 1.3, "warehouse", "ECU", "until johan", C("johan.head", 30, 0, 0.9, 60),
   [JO_("wh.johan", (0, "whisper_lean", "johan_whisper"))], "Johan whispers a single word.", "Lips only.", ["whisper ring"], ["whisper", "silence"]),
 S("K27", 4, 7, 1.6, "warehouse", "HIGH-WIDE", "flips the loyalty", C("wh.center", 0, 35, 6.0, 28),
   STAND() + RING("aim_gun", "hench_hollow"), "From above: four guns swing from Johan to Walter. Meter: JOHAN 75%.", "Guards turn 120° over 8 frames.", ["meter swing"], ["gun clicks x4"]),
 S("K28", 4, 7, 1.5, "warehouse", "CU", "of the armed guards / standing inches away", C("walter.head", 0, 10, 1.6, 40, push=0.08),
   [WA_("wh.walter", (0, "hands_up", "walter_shock"))] + RING("aim_gun", "hench_hollow"),
   "Walter raises his hands, ringed by his own guns; sweat. Meter: JOHAN 85%.", "Hands up in 6 frames.", ["sweat drop"], ["heartbeat fast"],
   handoff="SILENCE → GUNFIRE: one shot breaks the ring"),
 # ================================================================ C5 · the firefight and the charge (L8-L9)
 S("K29", 5, 8, 1.4, "warehouse", "WIDE", "gunfire erupts", C("wh.center", -30, 6, 6.0, 24),
   STAND() + RING("aim_gun", "thug_angry"), "Chaos: muzzle flashes, sparks, smoke starts rolling.", "Lamps swing harder.", ["muzzle flashes", "sparks", "smoke"], ["gunfire", "ricochets", "glass"]),
 S("K30", 5, 8, 1.5, "warehouse", "MS", "walter dives / behind cover", C("wh.coverM", 50, 6, 3.4, 28),
   [WA_("wh.walter", (0, "aim_one", "walter_shock"), (6, "dive", "walter_yell"))], "Walter dives toward the oil drums.", "Dive 6 frames, travel 1.6 m.", ["smoke", "sparks"], ["whoosh", "drum thud"]),
 S("K31", 5, 8, 1.6, "warehouse", "INSERT", "with a homemade / chemical charge", C("walter.hand_r", 35, 18, 1.0, 45),
   [WA_("wh.cover", (0, "crouch_cover", "walter_smug"))], "His hand: a glowing green flask, rag fuse. Hg(CNO)₂ label.", "Fuse flickers.", ["green glow", "label"], ["fizz"]),
 S("K32", 5, 8, 1.6, "warehouse", "MS", "and for a split second / it looks like", C("walter.chest", 140, 6, 3.0, 30),
   [WA_("wh.cover", (0, "crouch_cover", "walter_smug"), (6, "throw_flask", "walter_yell")), JO_("wh.johan", (0, "pockets", "johan_calm"))],
   "Walter rises to throw; Johan stands alone in the open. Meter: WALTER 75%.", "Wind-up 6 frames.", ["meter swing"], ["bass swell"]),
 S("K33", 5, 8, 2.0, "warehouse", "SLOW-MO", "his plan / will blow johan's apart", C("wh.center", 90, 4, 3.5, 35),
   [JO_("wh.johan", (0, "pockets", "johan_calm"))], "Slow motion: the flask tumbles through the smoke toward Johan.", "Flask travels at 30% speed.", ["slow-mo flask", "smoke"], ["slowed heartbeat"]),
 S("K34", 5, 9, 1.5, "warehouse", "ECU", "but johan doesn't flinch", C("johan.eyes", 0, 0, 0.8, 85, push=0.3),
   [JO_("wh.johan", (0, "pockets", "johan_eerie"))], "Hinge: a slow push into Johan's unblinking eyes. Meter: 50 / 50.", "No movement at all.", ["meter"], ["record scratch", "silence"],
   handoff="EYES → SMOKE: the stare cuts to the two of them face to face in the smoke"),
 # ================================================================ C6 · the final line + the cut (L10-L11)
 S("K35", 6, 10, 1.4, "warehouse", "TWO-SHOT", "he feeds walter's ego / one final line", C("wh.center", 10, 4, 2.4, 40),
   [WA_("wh.walter", (0, "aim_one", "walter_glare")), JO_("wh.johan", (0, "whisper_lean", "johan_whisper"))],
   "In the smoke, Johan leans in and says one line. Speech bubble.", "Lean 8 frames.", ["smoke", "speech bubble"], ["whisper"]),
 S("K36", 6, 10, 1.3, "warehouse", "CU", "right before / the smoke clears", C("walter.head", 20, 2, 1.1, 50),
   [WA_("wh.walter", (0, "aim_one", "walter_smug"), (12, "aim_one", "walter_twitch"))], "Walter's pride flares — the smile twitches. Meter: JOHAN 70%.", "Twitch at frame 12.", ["meter"], ["sting"]),
 S("K37", 6, 10, 1.0, "warehouse", "WIDE", "", C("wh.center", 0, 6, 4.4, 28),
   STAND() + RING("aim_gun", "hench_hollow"), "The smoke thins: the ring, the gun, the calm.", "Smoke drifts.", ["smoke clearing"], ["wind"]),
 S("K38", 6, 11, 1.4, "warehouse", "WIDE", "so could johan / outsmart him?", C("wh.center", 0, 8, 4.2, 28, push=0.05),
   STAND() + RING("aim_gun", "hench_hollow"), "The question over the standoff.", "Push in.", [], ["drone"]),
 S("K39", 6, 11, 1.4, "warehouse", "ECU", "yes / the second walter pulls the trigger", C("walter.hand_r", 75, 4, 0.95, 50, push=0.1),
   [WA_("wh.walter", (0, "aim_one", "walter_twitch"))], "Walter's finger on the trigger. Meter: JOHAN 90%.", "Finger curls 3 mm.", ["meter"], ["trigger creak"]),
 S("K40", 6, 11, 1.4, "warehouse", "ECU", "out of", C("johan.head", 0, 2, 1.0, 55, push=0.12),
   [JO_("wh.johan", (0, "pockets", "johan_calm"))], "Freeze on Johan's faint smile — cut on 'out of…'. Loops to K01.", "Freeze at 50%.", ["freeze", "…"], ["record stop"],
   handoff="LOOP → K01: the standoff"),
]

# background elements per shot (what dresses the frame behind the action)
BG = {
 "K01": "Night warehouse: two hanging lamps swinging, steel columns, rain on the skylights, oil drums right, cash table far left.",
 "K02": "Out-of-focus lamp bloom, the gun barrel's edge, dark racks.",
 "K03": "Moonlit window, bookshelves, the desk lamp's warm pool.",
 "K04": "Desk wood grain, lamp light, the picture book.",
 "K05": "Stainless benches, glass reactors with blue liquid, yellow drums, white ceiling strips.",
 "K06": "Single lamp behind his hat (rim light), black void.",
 "K07": "Crew lined up, cash table, racks of crates, roller doors open to the night.",
 "K08": "Racks, lamp pool.", "K09": "Roller door open to blue night; rain.", "K10": "Lamp bloom behind, racks.",
 "K11": "Dark racks; meter HUD.", "K12": "Dark aisle between racks, a lamp far behind.", "K13": "Racks, crates, deep shadow.",
 "K14": "Black.", "K15": "Racks; distant crew silhouettes.",
 "K16": "Roller doors, rain, drums taking sparks.", "K17": "Lever panel (yellow), doors falling, red alarm light.",
 "K18": "Sealed steel doors, red light, dust.", "K19": "Ring of guards soft behind.", "K20": "Lamp behind, smoke-free.",
 "K21": "Guards soft behind.", "K22": "Black (photo insert).", "K23": "The ring of guards facing the camera.",
 "K24": "Dark racks.", "K25": "Whole ring of guards, lamps.", "K26": "Black.", "K27": "Floor bay lines, the ring of guards from above.",
 "K28": "Four gun barrels around him.", "K29": "Muzzle flashes, sparks, rolling smoke.", "K30": "Oil drums, sparks.",
 "K31": "Drum steel, smoke.", "K32": "Smoke, Johan alone in the clearing.", "K33": "Thick smoke, lamp beams through it.",
 "K34": "Smoke glow.", "K35": "Smoke, lamp halo.", "K36": "Smoke.", "K37": "Smoke clearing.", "K38": "The full standoff.",
 "K39": "Gun steel close-up.", "K40": "Smoke and lamp bloom behind his face.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps06", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Johan Liebert Outsmart Walter White?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep06_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP06 · \"Could Johan Liebert Outsmart Walter White?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep06_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep06-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
