"""LPS-EP05 "Could Jotaro Kujo Win Squid Game?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep05_storyboard_src.py
Writes blender/lps/ep05_storyboard.json and docs/lps/ep05-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp05/sets05.tsx + the EP01-EP04 sets it reuses). Target times set the rhythm:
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

J_ = lambda at, *keys, yaw=180: dict(c="jotaro", at=at, yaw=yaw, keys=K(*keys))
SP_ = lambda at, *keys, yaw=180: dict(c="starplat", at=at, yaw=yaw, keys=K(*keys))
DOLL_ = lambda *keys: dict(c="doll", at="rlgl.doll", yaw=0, keys=K(*keys))
OLD_ = lambda at, *keys, yaw=-90: dict(c="oldman", at=at, yaw=yaw, keys=K(*keys))
GU_ = lambda c, at, yaw: dict(c=c, at=at, yaw=yaw, keys=K((0, "at_ease", "none")))

SHOTS = [
 # ================================================================ C1 · cold open on the ending + the stakes (L1-L2)
 S("J01", 1, 1, 1.9, "rlgl", "WIDE-LOW", "could jotaro kujo", C("rlgl.center", 180, 4, 8.5, 24, push=0.05),
   [J_("rlgl.finish", (0, "pockets", "jotaro_stern")), DOLL_((0, "doll_stand", "doll_stare"))],
   "Cold open on the aftermath: a frozen crowd, the giant doll staring, and Jotaro already past the finish line, hands in pockets. Claim: JOTARO vs SQUID GAME.",
   "Jotaro breathes; nobody else moves.", ["frame-0 claim", "ゴゴゴ"], ["low drone", "wind"]),
 S("J02", 1, 1, 1.4, "rlgl", "CU", "win squid game?", C("jotaro.head", 15, 4, 1.1, 50, push=0.05),
   [J_("rlgl.finish", (0, "pockets", "jotaro_stern"), (10, "cap_tip", "jotaro_yare"))],
   "Close: Jotaro tips his cap — 'yare yare daze'.", "Hand to brim in 10 frames.", ["'yare yare daze'"], ["cloth"]),
 S("J03", 1, 2, 1.5, "rlgl", "WIDE-HIGH", "four hundred and fifty-six players", C("rlgl.crowd", 0, 35, 9.0, 28, crane=-1.0),
   [J_("rlgl.jotaro", (0, "pockets", "jotaro_stern"))],
   "High wide on the start line: a sea of green tracksuits — and one black coat. 456 counter.", "Crane down.", ["456 counter"], ["crowd murmur"]),
 S("J04", 1, 2, 1.3, "rlgl", "MS", "six children's games", C("guard.head", 20, 2, 2.6, 35),
   [GU_("guard", "rlgl.guard1", 90), GU_("guardT", "rlgl.guard3", 90)],
   "Masked guards (○ △) at attention; six game icons pop in a row.", "Locked.", ["6 game icons"], ["stamp x6"]),
 S("J05", 1, 2, 1.6, "playhall", "LOW", "and only one walks out / with forty-five point six billion won", C("hall.piggy", 0, -25, 7.5, 28, push=0.06),
   [], "Looking up at the giant glass piggy bank stuffed with cash; prize counter racing to ₩45,600,000,000.", "Slow push.", ["prize counter"], ["coins", "cash register"]),
 S("J06", 1, 2, 1.3, "rlgl", "MCU", "", C("jotaro.head", -20, 6, 1.6, 40, push=0.08),
   [J_("rlgl.jotaro", (0, "pockets", "jotaro_stern"))],
   "Jotaro in the crowd, the only one not in a tracksuit; the players around him stare.", "Locked.", [], ["whoosh into C2"],
   handoff="STARE → STAND: Jotaro's stare; Star Platinum rises behind him"),
 # ================================================================ C2 · Star Platinum + Red Light, Green Light (L3-L4)
 S("J07", 2, 3, 1.5, "rlgl", "MS", "jotaro has star platinum", C("jotaro.head", 160, 8, 2.8, 35, push=0.06),
   [J_("rlgl.jotaro", (0, "pockets", "jotaro_stern")), SP_("rlgl.sp", (0, "sp_guard", "sp_stern"))],
   "From behind: Star Platinum materialises over Jotaro's shoulder. ゴゴゴ. Stand stat card slides in.", "Stand rises 0.4 m in 10 frames.", ["ゴゴゴ", "stat card"], ["stand whoosh", "bass hit"]),
 S("J08", 2, 3, 1.5, "rlgl", "ECU", "a stand precise enough / to catch a bullet with two fingers", C("starplat.hand_r", 0, 0, 0.6, 50),
   [SP_("rlgl.sp", (0, "sp_catch", "sp_stern"))],
   "Macro: a bullet stopped between two purple fingers.", "Fingers close on frame 6.", ["bullet", "PRECISION A"], ["ping"]),
 S("J09", 2, 3, 1.3, "rlgl", "CU", "and it can stop time", C("starplat.head", 0, 2, 1.0, 50, push=0.08),
   [SP_("rlgl.sp", (0, "sp_guard", "sp_ora"))],
   "Star Platinum's face, mid-shout: 'STAR PLATINUM: ZA WARUDO!' burst.", "Mouth opens over 4 frames.", ["ZA WARUDO burst"], ["shout", "boom"]),
 S("J10", 2, 3, 1.4, "rlgl", "WIDE", "for a few seconds", C("rlgl.crowd", 20, 12, 7.0, 28, push=0.06, orbit=4),
   [J_("rlgl.jotaro", (0, "pockets", "jotaro_stern")), SP_("rlgl.sp", (0, "sp_guard", "sp_stern"))],
   "The world inverts colour for 3 frames, then everything goes grey and still: time is stopped.", "Shockwave sphere expands from Jotaro.", ["invert flash", "grey world", "shockwave"], ["time-stop chime", "silence"]),
 S("J11", 2, 4, 1.5, "rlgl", "WIDE", "red light green light", C("doll.head", 0, -6, 7.5, 28),
   [DOLL_((0, "doll_stand", "doll_stare"))],
   "The doll's head swivels to face the field; the song ends.", "Head turns 180° in 16 frames.", ["song notes"], ["creepy song", "head whirr"]),
 S("J12", 2, 4, 1.6, "rlgl", "MS", "he stops time / walks to the finish line", C("jotaro.chest", 70, 6, 3.4, 30),
   [J_("rlgl.jotaro", (0, "walk_a", "jotaro_stern"))],
   "Grey stopped world: Jotaro strolls between frozen players, hands in pockets, right under the doll's gaze.", "Walk cycle; he covers the field.", ["grey world"], ["footsteps only"]),
 S("J13", 2, 4, 1.4, "rlgl", "CU", "and the doll just sees", C("doll.head", 0, -4, 3.0, 50),
   [DOLL_((0, "doll_stand", "doll_stare"))],
   "Colour snaps back: the doll's huge eyes — and a '?' — Jotaro is suddenly past the line.", "Pupils shrink 4 frames.", ["'?'"], ["record scratch"]),
 S("J14", 2, 4, 1.4, "rlgl", "WIDE", "a man who teleported", C("rlgl.center", 190, 6, 11.0, 24, push=0.06),
   [J_("rlgl.finish", (0, "pockets", "jotaro_yare")), DOLL_((0, "doll_stand", "doll_stare"))],
   "Wide: the crowd gasps (arms up), Jotaro stands at the finish like he was always there.", "Crowd arms snap up.", ["'!' x3"], ["gasp", "whoosh into C3"],
   handoff="CUT ON THE GASP → J15: same pastel world, next game"),
 # ================================================================ C3 · Honeycomb + Tug of war (L5-L6)
 S("J15", 3, 5, 1.4, "playhall", "WIDE", "honeycomb", C("hall.center", 0, 18, 7.5, 24, push=0.07),
   [J_("hall.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=0)],
   "The pastel playground hall; players kneel over tins; Jotaro among them.", "Locked.", ["pastel hall"], ["tension pad"]),
 S("J16", 3, 5, 1.3, "playhall", "ECU", "star platinum cuts out the umbrella", C("hall.candy", 0, 80, 0.45, 35),
   [J_("hall.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=0)],
   "Top-down on the tin: the hardest shape — the umbrella.", "Locked.", ["UMBRELLA label"], ["sting"]),
 S("J17", 3, 5, 1.5, "playhall", "MS", "with one needle / in a tenth of a second", C("starplat.head", 30, 12, 2.2, 35),
   [J_("hall.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=0), SP_("hall.sp", (0, "sp_needle", "sp_stern"), yaw=0)],
   "Star Platinum hunches over the candy, needle blurring; 0.1 s timer.", "Needle hand vibrates (2-frame cycle).", ["0.1 s", "speed lines"], ["ORA ORA (tiny)"]),
 S("J18", 3, 5, 1.4, "playhall", "ECU", "", C("hall.candy", 0, 80, 0.45, 35),
   [J_("hall.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=0)],
   "The cut traces the umbrella in one bright line.", "Cut line draws over 40%.", ["cut line"], ["crackle"]),
 S("J19", 3, 5, 1.5, "sticker", "MS", "like you peeling a sticker / off in one go", C("you.head", 25, -12, 1.3, 40),
   [dict(c="you", at="student.chair", yaw=0, keys=K((0, "sit_write", "crush_blush")))],
   "You at your desk, peeling a sticker off in one perfect go.", "Sticker peels in one smooth arc.", ["'satisfying'"], ["peel", "ding"]),
 S("J20", 3, 5, 1.2, "playhall", "ECU", "", C("hall.candy", 0, 80, 0.45, 35, push=0.12),
   [J_("hall.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=0)],
   "The umbrella lifts out clean. PASS stamp.", "Locked.", ["PASS stamp"], ["stamp"]),
 S("J21", 3, 6, 1.4, "tug", "WIDE", "tug of war is ten against ten", C("tug.center", 90, 10, 7.0, 24),
   [J_("tug.jotaro", (0, "pockets", "jotaro_stern"))],
   "Side view: two towers over a black drop, the rope between, ten on each side.", "Locked.", ["10 vs 10"], ["drum roll"]),
 S("J22", 3, 6, 1.4, "tug", "MS", "but star platinum pulls", C("starplat.chest", 30, 6, 2.6, 35),
   [J_("tug.jotaro", (0, "pockets", "jotaro_stern")), SP_("tug.sp", (0, "sp_pull", "sp_ora"))],
   "Star Platinum grabs the rope and leans back.", "Grip + lean in 6 frames.", ["ゴゴゴ"], ["creak"]),
 S("J23", 3, 6, 1.3, "tug", "MS", "like a truck", C("tug.center", 90, 6, 5.0, 28),
   [J_("tug.jotaro", (0, "pockets", "jotaro_stern")), SP_("tug.sp", (0, "sp_pull", "sp_ora"))],
   "The rope zips toward our side; a truck icon slams in.", "Rope moves 1.2 m.", ["truck icon"], ["truck horn"]),
 S("J24", 3, 6, 1.6, "tug", "WIDE", "and the other team / takes a very long fall", C("tug.center", 70, 14, 6.0, 24),
   [J_("tug.jotaro", (0, "pockets", "jotaro_yare")), SP_("tug.sp", (0, "sp_pull", "sp_stern"))],
   "The other team is yanked off the edge and drops into the dark.", "Bodies tip one after another.", ["speed lines"], ["whoosh", "distant thud"]),
 S("J25", 3, 6, 1.1, "tug", "HIGH", "", C("tug.gap", 0, 75, 6.0, 28),
   [], "Looking down the black drop.", "Locked.", [], ["wind"], handoff="SILENCE → MARBLES: the dark drop cuts to a single marble in Jotaro's palm"),
 # ================================================================ C4 · the hinge + marbles (L7-L8)
 S("J26", 4, 7, 1.6, "alley", "ECU", "but game four is marbles", C("alley.marbles", 90, 30, 0.75, 50, push=0.35),
   [J_("alley.jotaro", (0, "kneel_give", "jotaro_stern"), yaw=90)],
   "Hinge: a slow 35% push onto marbles in Jotaro's hand at dusk. ゴゴゴ.", "Camera push only.", ["ゴゴゴ"], ["record scratch", "music box"]),
 S("J27", 4, 8, 1.5, "alley", "WIDE", "you play against your partner", C("alley.center", 0, 14, 4.2, 28),
   [J_("alley.jotaro", (0, "kneel_watch", "jotaro_stern"), yaw=90), OLD_("alley.old", (0, "kneel_watch", "oldman_kind"))],
   "Dusk alley: Jotaro and the old man kneel face to face over a ring of marbles.", "Locked.", [], ["evening ambience"]),
 S("J28", 4, 8, 1.4, "alley", "CU", "and only one of you leaves", C("oldman.head", 0, 4, 1.1, 50),
   [OLD_("alley.old", (0, "kneel_watch", "oldman_kind"))],
   "The old man's kind, tired smile.", "Slow blink.", [], ["soft piano"]),
 S("J29", 4, 8, 1.5, "alley", "CU", "and jotaro's partner / is an old man", C("jotaro.head", 0, 4, 1.1, 50),
   [J_("alley.jotaro", (0, "kneel_watch", "jotaro_soft"), yaw=90)],
   "Jotaro's stern face softens.", "Brows relax over 10 frames.", [], ["soft piano"]),
 S("J30", 4, 8, 1.6, "alley", "MS", "who reminds him / of his grandpa joseph", C("joseph.head", 0, 4, 1.4, 45),
   [dict(c="joseph", at="alley.joseph", yaw=0, keys=K((0, "stand_idle", "laugh")))],
   "Sepia flashback: an old man in a fedora laughing — grandpa Joseph.", "Laugh shake.", ["sepia", "vignette"], ["warm chord"],
   handoff="FLASHBACK → PRESENT: sepia fades back to dusk"),
 # ================================================================ C5 · the gift + the reveal (L9-L10)
 S("J31", 5, 9, 1.3, "alley", "MS", "star platinum could win in a second", C("starplat.chest", 20, 4, 2.4, 35),
   [J_("alley.jotaro", (0, "kneel_watch", "jotaro_soft"), yaw=90), SP_("alley.sp", (0, "sp_guard", "sp_stern"), yaw=90)],
   "Star Platinum looms, ready.", "Stand rises.", ["ゴゴゴ"], ["bass hit"]),
 S("J32", 5, 9, 1.2, "alley", "MS", "but jotaro just", C("jotaro.chest", 160, 8, 2.2, 35),
   [J_("alley.jotaro", (0, "kneel_give", "jotaro_soft"), yaw=90)],
   "Jotaro raises a hand: no. Star Platinum fades.", "Hand up 6 frames.", [], ["whoosh"]),
 S("J33", 5, 9, 1.5, "alley", "ECU", "slides all ten of his marbles / across the table", C("alley.marbles", 90, 25, 0.9, 40),
   [J_("alley.jotaro", (0, "kneel_give", "jotaro_soft"), yaw=90), OLD_("alley.old", (0, "kneel_watch", "oldman_kind"))],
   "All ten marbles roll across to the old man's side. ×10.", "Marbles slide over 80%.", ["×10"], ["marbles rolling"]),
 S("J34", 5, 10, 1.4, "alley", "CU", "the old man smiles", C("oldman.head", 0, 2, 1.0, 50),
   [OLD_("alley.old", (0, "kneel_watch", "oldman_kind"), (12, "kneel_watch", "oldman_reveal"))],
   "The kind smile turns knowing. ゴゴゴ.", "Smile shifts on frame 12.", ["ゴゴゴ"], ["low sting"]),
 S("J35", 5, 10, 1.6, "creator", "WIDE", "because he isn't a player at all", C("creator.center", 0, 12, 5.0, 24),
   [dict(c="oldman", at="creator.bed", yaw=0, keys=K((0, "sit_bed_edge", "oldman_reveal")))],
   "The truth: the old man on a bed in a dark room, a wall of monitors showing every game.", "Monitors flicker.", ["monitor wall"], ["hum"]),
 S("J36", 5, 10, 1.4, "creator", "CU", "he's the man / who built the game", C("creator.monitors", 0, 2, 3.2, 35, push=0.08),
   [], "The monitors: ○ △ □ ☂ — every game, live. CREATOR label.", "Push.", ["CREATOR"], ["stamp"],
   handoff="MONITORS → DOOR: the camera turns to the door as Jotaro walks in"),
 # ================================================================ C6 · one last time stop (L11)
 S("J37", 6, 11, 1.5, "creator", "MS", "so jotaro stops time / one last time", C("jotaro.head", 0, 2, 1.6, 40),
   [J_("creator.walk", (0, "pockets", "jotaro_stern"), (8, "cap_tip", "jotaro_stern"))],
   "Jotaro in the doorway tips his cap; ZA WARUDO burst; the world inverts, then goes grey.", "Cap tip 8 frames.", ["ZA WARUDO burst", "invert flash"], ["time-stop chime"]),
 S("J38", 6, 11, 1.5, "creator", "WIDE", "walks up to the creator / of every game", C("jotaro.chest", 90, 8, 4.0, 28),
   [J_("creator.walk", (0, "walk_a", "jotaro_stern")), dict(c="oldman", at="creator.bed", yaw=0, keys=K((0, "sit_bed_edge", "oldman_reveal")))],
   "Grey stopped world: Jotaro walks the length of the room to the bed.", "Walk 1.8 m.", ["grey world"], ["footsteps only"]),
 S("J39", 6, 11, 1.5, "creator", "LOW", "and the last word / anyone hears", C("starplat.head", 20, -18, 2.6, 28),
   [J_("creator.jotaro", (0, "pockets", "jotaro_stern")), SP_("creator.sp", (0, "sp_punch_r", "sp_ora"), yaw=200),
    dict(c="oldman", at="creator.bed", yaw=0, keys=K((0, "sit_bed_edge", "oldman_reveal")))],
   "Low angle: Star Platinum raises a fist over the frozen creator.", "Fist winds back.", ["ゴゴゴ", "speed lines"], ["bass swell"]),
 S("J40", 6, 11, 1.4, "creator", "ECU", "is", C("starplat.head", 0, 2, 1.0, 50, push=0.12),
   [SP_("creator.sp", (0, "sp_punch_r", "sp_ora"), yaw=200)],
   "Freeze-frame on the shout — 'To Be Continued ⇦' slides in. Loops to J01.", "Freeze.", ["To Be Continued arrow"], ["record stop"],
   handoff="LOOP → J01: the aftermath on the field"),
]

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps05", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Jotaro Kujo Win Squid Game?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep05_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP05 · \"Could Jotaro Kujo Win Squid Game?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep05_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep05-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
