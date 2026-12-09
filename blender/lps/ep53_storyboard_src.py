"""EP53 "Could Doctor Doom Beat Mahoraga Without Magic?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep53_storyboard_src.py
Writes blender/lps/ep53_storyboard.json and docs/lps/ep53-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp53/sets53.tsx). Target times set the rhythm:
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

DO_ = lambda at, *keys, yaw=180: dict(c="doom53", at=at, yaw=yaw, keys=K(*keys))
MH_ = lambda at, *keys, yaw=0, c="mahoraga": dict(c=c, at=at, yaw=yaw, keys=K(*keys))
P_ = lambda c, at, yaw, *keys: dict(c=c, at=at, yaw=yaw, keys=K(*keys))
FACE = lambda dp="doom_stand", mp="maho_stand", me="maho_idle": [DO_("d.doom", (0, dp, "doom_still")), MH_("d.maho", (0, mp, me))]
MASTERS = [P_("m1", "e.m1", 70, (0, "stand_idle", "master_dead")), P_("m2", "e.m2", -110, (0, "stand_idle", "master_dead"))]
GHOSTS = [P_("g1", "l.g1", 20, (0, "maho_search", "maho_idle")), P_("g2", "l.g2", -25, (0, "maho_search", "maho_idle"))]

SHOTS = [
 # ================================================================ C1 · hook + the threat (L1-L3)
 S("M01", 1, 1, 1.2, "duel", "WIDE", "could doctor doom beat", C("d.center", 20, 10, 6.6, 24, push=0.05),
   FACE(),
   "Frame 0: Doom and Mahoraga face off on a scorched Latverian plain, the wheel above its head, the castle on the hill. Claim: DOOM vs MAHORAGA.",
   "Cloak settles (physics); wheel hangs still; slow push.", ["frame-0 claim", "storm sky"], ["low hit"]),
 S("M02", 1, 1, 1.0, "duel", "CU", "mahoraga without magic?", C("mahoraga.head", 0, 10, 2.0, 40, push=0.05),
   [MH_("d.maho", (0, "maho_stand", "maho_idle"))],
   "The eight-handled wheel over its winged head.", "Wheel hums still; head micro-turn.", ["wheel glint"], ["metal hum (short)"]),
 S("M03", 1, 2, 1.5, "edo", "LOW", "mahoraga is the shikigami", C("e.center", 0, -8, 6.0, 22, push=0.05),
   [MH_("e.maho", (0, "maho_stand", "maho_idle"))],
   "Edo-era night: Mahoraga towers over a temple courtyard, lantern light, torii behind.", "Breathing, wheel still.", ["lanterns", "night mist"], ["wood creak"]),
 S("M04", 1, 2, 1.5, "edo", "CU", "no sorcerer has ever tamed", C("mahoraga.head", 25, 4, 1.8, 45),
   [MH_("e.maho", (0, "maho_stand", "maho_idle"))],
   "Its winged head in lantern light. NEVER TAMED.", "Head tilts toward camera (calm twitch).", ["NEVER TAMED label"], ["low growl"]),
 S("M05", 1, 3, 1.6, "edo", "WIDE", "the last duel it was summoned for killed both masters", C("e.center", 30, 22, 6.5, 24),
   [MH_("e.maho", (0, "maho_stand", "maho_idle"))] + MASTERS,
   "The two clan heads lie on the stones; Mahoraga stands between them. BOTH MASTERS: DEAD.", "Bodies still; lanterns flicker.", ["stamp"], ["stamp"]),
 S("M06", 1, 3, 1.4, "edo", "CU", "because its wheel adapts", C("mahoraga.head", 0, 25, 2.2, 40, push=0.06),
   [MH_("e.maho", (0, "maho_stand", "maho_idle"))],
   "The wheel turns one notch, CLUNK, with a spring overshoot.", "Wheel click: 45 degrees, overshoot, settle.", ["wheel click"], ["wheel clunk"]),
 S("M07", 1, 3, 1.6, "edo", "MS", "to any attack it survives", C("mahoraga.chest", 20, 4, 3.0, 32),
   [MH_("e.maho", (0, "maho_hit", "maho_roar"), (14, "maho_stand", "maho_idle"))],
   "A wound on its chest seals itself in white light. ADAPTS.", "Recoil then regenerate (spring back).", ["regen glow", "ADAPTS label"], ["flesh hiss"]),
 # ================================================================ C2 · Doom + the rule (L4-L5)
 S("M08", 2, 4, 1.5, "throne", "WIDE", "victor von doom rules latveria", C("t.center", 0, 8, 6.0, 24, push=0.05),
   [DO_("t.throne", (0, "throne_sit", "doom_still"), yaw=0)],
   "Latveria's throne hall: stone columns, green banners, braziers; Doom on the throne.", "Breathing; cloak spills over the steps.", ["braziers"], ["fire crackle (short)"]),
 S("M09", 2, 4, 1.2, "throne", "CU", "in a suit built to fight gods", C("doom53.head", 10, 4, 1.2, 45),
   [DO_("t.throne", (0, "throne_sit", "doom_still"), yaw=0)],
   "The iron mask inside the green hood.", "Slow head turn to camera.", ["mask glint"], ["servo hum"]),
 S("M10", 2, 4, 1.3, "throne", "MS", "and he never fires the same weapon", C("t.rack", 0, 4, 1.9, 26, pan=20),
   [],
   "Pan along the weapon racks: dozens of different gauntlets and cannons. NEVER THE SAME WEAPON TWICE.", "Camera pan.", ["rack lights"], ["rack clinks"]),
 S("M11", 2, 4, 1.2, "throne", "MS", "twice", C("doom53.chest", 20, 6, 3.4, 30),
   [DO_("t.throne", (0, "throne_sit", "doom_still"), (8, "doom_rise", "doom_still"), (26, "doom_stand", "doom_still"), yaw=0)],
   "Doom rises from the throne, the cloak swinging off the steps.", "Rise: weight forward, legs push (spring joints).", [], ["armour clank", "cloak whoosh"]),
 S("M12", 2, 5, 1.6, "rule", "WIDE", "the rule is simple", C("r.center", 0, 6, 5.0, 28),
   [],
   "RULE card space: the wheel and a giant clock side by side on a dark stage.", "Clock ticks.", ["RULE card"], ["tick tock"]),
 S("M13", 2, 5, 2.4, "rule", "CU", "the wheel can only adapt to an attack mahoraga has already survived", C("r.wheel", 0, 4, 2.6, 40),
   [],
   "The wheel: one attack goes in, survives, the wheel clicks.", "Wheel click.", ["survive → adapt arrow"], ["wheel clunk"]),
 S("M14", 2, 5, 1.6, "rule", "CU", "a new weapon resets the clock", C("r.clock", 0, 4, 2.6, 40),
   [],
   "The clock hand snaps back to zero. RESET.", "Hand spins back (spring).", ["RESET label"], ["clock snap"]),
 # ================================================================ C3 · the barrage (L6-L7)
 S("M15", 3, 6, 1.2, "duel", "WIDE", "his first blast", C("d.center", 130, 8, 6.4, 24),
   FACE("doom_aim", "maho_guard", "maho_roar"),
   "Doom raises his right gauntlet; Mahoraga drops into guard.", "Arm rises on springs; Mahoraga's knees load.", ["gauntlet charge"], ["charge whine"]),
 S("M16", 3, 6, 1.4, "duel", "MS", "tears its chest open", C("mahoraga.chest", 30, 4, 3.4, 30),
   [MH_("d.maho", (0, "maho_guard", "maho_roar"), (6, "maho_hit", "maho_roar"))],
   "A green energy blast tears into its chest; it staggers. WEAPON 1: BLAST.", "Hit: spine kick back, feet slide.", ["green beam", "chest wound", "tag"], ["blast", "impact"]),
 S("M17", 3, 6, 1.2, "duel", "CU", "the wheel turns once", C("mahoraga.head", 0, 25, 2.2, 40),
   [MH_("d.maho", (0, "maho_hit", "maho_roar"))],
   "The wheel clicks one notch. HUD: WHEEL 1.", "Wheel click with overshoot.", ["wheel click", "HUD"], ["wheel clunk"]),
 S("M18", 3, 6, 1.2, "duel", "CU", "so he switches", C("doom53.hand_r", 60, 8, 1.2, 40),
   [DO_("d.doom", (0, "doom_aim", "doom_still"))],
   "Doom's gauntlet re-configures: the emitter changes colour.", "Wrist turn.", ["emitter colour change"], ["servo + click"]),
 S("M19", 3, 7, 1.2, "duel", "MS", "a freeze ray", C("d.side", 40, 8, 5.0, 24),
   FACE("doom_aim", "maho_hit", "maho_roar"),
   "A cyan freeze beam; ice grows over its arm. WEAPON 2.", "Beam pulses.", ["freeze beam", "ice", "tag"], ["freeze hiss"]),
 S("M20", 3, 7, 1.2, "duel", "MS", "a sonic cannon", C("d.side", 140, 8, 5.4, 24),
   FACE("doom_aim2", "maho_hit", "maho_roar"),
   "Sonic rings pound its body. WEAPON 3.", "Rings travel; its body shudders.", ["sonic rings", "tag"], ["sonic thumps"]),
 S("M21", 3, 7, 1.3, "duel", "MS", "a molecular scrambler", C("d.side", 50, 10, 5.0, 24),
   FACE("doom_aim", "maho_hit", "maho_roar"),
   "Purple particles scramble its torso. WEAPON 4.", "Particles swarm.", ["scrambler swarm", "tag"], ["glitch crackle"]),
 S("M22", 3, 7, 1.3, "duel", "WIDE", "five deaths in ten seconds", C("d.center", 60, 12, 6.6, 24),
   FACE("doom_aim2", "maho_hit", "maho_roar"),
   "Every weapon at once; Mahoraga dies and regenerates. HUD 5 WEAPONS / 10 s.", "Rapid hits; regen flashes.", ["HUD counter", "multi-beam"], ["blasts x5"]),
 S("M23", 3, 7, 1.2, "duel", "CU", "the wheel still stuck on the first one", C("mahoraga.head", 0, 25, 2.2, 40),
   [MH_("d.maho", (0, "maho_hit", "maho_roar"))],
   "The wheel hasn't moved past one. HUD: WHEEL 1.", "Wheel strains, does not click.", ["HUD"], ["wheel strain"]),
 # ================================================================ C4 · the counter-move + hinge (L8-L9)
 S("M24", 4, 8, 1.3, "duel", "CU", "then the wheel turns", C("mahoraga.head", 0, 25, 2.2, 40, push=0.06),
   [MH_("d.maho", (0, "maho_stand", "maho_idle"))],
   "The wheel finally clicks again.", "Wheel click.", ["wheel click"], ["wheel clunk (big)"]),
 S("M25", 4, 8, 1.5, "duel", "MS", "and it isn't adapting to weapons anymore", C("mahoraga.chest", 20, 4, 3.4, 30),
   [MH_("d.maho", (0, "maho_stand", "maho_idle"), (12, "maho_guard", "maho_roar"))],
   "Mahoraga straightens; its wounds close all at once.", "Stands up out of the stagger (spring).", ["regen"], ["flesh hiss"]),
 S("M26", 4, 8, 1.6, "duel", "MS", "it's adapting to kinds heat impact energy", C("mahoraga.chest", -20, 4, 3.6, 30),
   [MH_("d.maho", (0, "maho_guard", "maho_roar"))],
   "Three badges light up round it: HEAT · IMPACT · ENERGY.", "Badges pop in.", ["category badges"], ["three stings"]),
 S("M27", 4, 8, 1.6, "duel", "WIDE", "the barrage starts bouncing off", C("d.center", 80, 8, 6.0, 24),
   FACE("doom_aim2", "maho_guard", "maho_roar"),
   "Doom fires everything; the beams deflect off its skin in sparks.", "Sparks ballistic with bounces.", ["deflections", "sparks"], ["ricochets"]),
 S("M28", 4, 8, 1.2, "duel", "CU", "off", C("doom53.head", 0, 4, 1.2, 45),
   [DO_("d.doom", (0, "doom_aim2", "doom_still"))],
   "The mask, unreadable.", "Head still.", [], []),
 S("M29", 4, 9, 1.8, "duel", "MS", "but doom never wanted it dead", C("doom53.chest", 25, 4, 3.0, 32),
   [DO_("d.doom", (0, "doom_aim", "doom_still"), (10, "doom_lower", "doom_still"))],
   "HINGE. Doom lowers his hand. Nothing else moves.", "Arm lowers through a slow spring.", [], ["silence"]),
 # ================================================================ C5 · the Time Platform (L10)
 S("M30", 5, 10, 1.7, "duel", "WIDE", "the barrage was the distraction", C("d.center", 180, 14, 6.5, 24),
   FACE("doom_lower", "maho_guard", "maho_roar"),
   "Reverse angle: under Mahoraga, the floor was never floor; rings of blue light wake under its feet.", "Platform rings rotate up.", ["platform rings"], ["machine wake"]),
 S("M31", 5, 10, 1.5, "duel", "INSERT", "behind it the time platform was open", C("mahoraga.feet", 25, 48, 3.0, 28),
   [MH_("d.maho", (0, "maho_guard", "maho_roar"), (14, "maho_down", "maho_roar"))],
   "Its feet on the glowing Time Platform; it looks down.", "Head drops to look (head spring).", ["platform glow"], ["hum rise"]),
 S("M32", 5, 10, 1.8, "duel", "WIDE", "and doom drops mahoraga into a single second", C("d.plat", 70, 8, 6.0, 24),
   FACE("doom_lower", "maho_down", "maho_roar"),
   "The platform opens: Mahoraga drops through a column of light and is gone.", "Drop: gravity + drag (physkit.ballistic).", ["light column", "drop"], ["portal suck", "boom"]),
 S("M33", 5, 10, 1.8, "loop", "WIDE", "looped forever", C("l.center", 0, 6, 7.0, 22, push=0.04),
   [MH_("l.maho", (0, "maho_search", "maho_roar"))],
   "A pale, endless desert under a frozen sky; a huge clock face behind; Mahoraga alone. 00:00:01 ↺.", "Time ripple loops every second.", ["clock sky", "loop counter"], ["tick (reversed)"]),
 # ================================================================ C6 · the loop + open end (L11-L13)
 S("M34", 6, 11, 1.3, "loop", "MS", "no attack no phenomenon", C("mahoraga.chest", 30, 4, 3.6, 30),
   [MH_("l.maho", (0, "maho_guard", "maho_roar"))] + GHOSTS,
   "Its afterimages repeat the same second behind it.", "Ghosts offset in time.", ["afterimages"], ["rewind blip"]),
 S("M35", 6, 11, 1.4, "loop", "CU", "nothing to adapt to", C("mahoraga.head", 0, 25, 2.2, 40),
   [MH_("l.maho", (0, "maho_search", "maho_idle"))],
   "The wheel spins freely, searching.", "Wheel spins (no clicks).", ["wheel spin"], ["wheel spin whir"]),
 S("M36", 6, 11, 1.4, "loop", "WIDE", "the wheel spins looking for an attack", C("l.center", 160, 18, 8.0, 22),
   [MH_("l.maho", (0, "maho_search", "maho_idle"))] + GHOSTS,
   "Wide desert; the clock hand jumps back every second.", "Loop reset flash every 30 frames.", ["clock hand reset"], ["tick (reversed)"]),
 S("M37", 6, 11, 1.1, "loop", "CU", "that never comes", C("mahoraga.head", 30, 4, 1.8, 45),
   [MH_("l.maho", (0, "maho_search", "maho_idle"))],
   "Its head turns side to side, searching.", "Head turns (head spring).", [], []),
 S("M38", 6, 12, 1.3, "loop", "MS", "it cannot die it cannot leave", C("mahoraga.chest", -20, 6, 3.6, 30),
   [MH_("l.maho", (0, "maho_guard", "maho_roar"))],
   "It strikes at nothing; the second resets.", "Blade arm swings, resets.", ["reset flash"], ["swing whoosh", "rewind"]),
 S("M39", 6, 12, 1.4, "loop", "WIDE", "history's strongest shikigami", C("l.center", 30, 30, 9.0, 22),
   [MH_("l.maho", (0, "maho_search", "maho_idle"))] + GHOSTS,
   "From above: tiny in the endless desert inside the clock.", "Slow crane.", ["clock ring"], []),
 S("M40", 6, 12, 1.3, "duel", "MS", "beaten by a clock", C("doom53.chest", 160, 6, 3.2, 30),
   [DO_("d.doom", (0, "doom_lower", "doom_still"))],
   "Doom turns away; the closed platform shows a tiny clock face where Mahoraga stood.", "Cloak swings with the turn.", ["clock emblem"], ["clock tick"]),
 S("M41", 6, 13, 1.7, "loop", "WIDE", "that wheel is still turning inside that second", C("l.center", 80, 6, 6.0, 24, push=0.05),
   [MH_("l.maho", (0, "maho_stand", "maho_idle"))],
   "Frame-0 composition again, but Doom's side is empty desert.", "Slow push.", ["frame-0 echo"], ["wheel tick"]),
 S("M42", 6, 13, 1.5, "loop", "ECU", "still waiting for an enemy who", C("mahoraga.head", 0, 25, 1.6, 50, push=0.08),
   [MH_("l.maho", (0, "maho_stand", "maho_idle"))],
   "The wheel turning; cut mid-word into the loop restart.", "Freeze at 60%.", ["freeze", "‘…’"], ["cut"],
   handoff="LOOP → M01: the face-off"),
]

BG = {
 "M01": "Scorched Latverian plain: cracked earth, broken stone pillars, storm clouds, Doom's castle on the hill behind.",
 "M02": "Storm sky behind the wheel.", "M03": "Edo temple courtyard at night: wooden temple front, torii gate, stone lanterns, raked gravel, mist.",
 "M04": "Lantern bokeh, temple eaves.", "M05": "Courtyard stones from above, two fallen clan heads, lanterns.",
 "M06": "Night sky, temple roof edge.", "M07": "Temple wall, lantern light.", "M08": "Throne hall: stone columns, green banners with the Doom crest, braziers, weapon racks.",
 "M09": "Banner green behind the hood.", "M10": "Weapon racks: gauntlets, cannons, emitters in a row, rack lights.",
 "M11": "Throne steps, banners.", "M12": "Dark stage, wheel and clock models.", "M13": "Dark stage.", "M14": "Dark stage.",
 "M15": "Plain, castle, storm.", "M16": "Storm sky, smoke.", "M17": "Storm sky.", "M18": "Castle soft behind.",
 "M19": "Plain, ice on the ground.", "M20": "Plain, dust kicked by the rings.", "M21": "Plain, purple haze.",
 "M22": "Plain lit by every weapon colour.", "M23": "Storm sky.", "M24": "Storm sky.", "M25": "Plain.", "M26": "Plain, badges.",
 "M27": "Plain, sparks bouncing on the ground.", "M28": "Castle behind.", "M29": "Plain, still.",
 "M30": "Reverse angle: platform rings glowing under its feet, castle far behind Doom.", "M31": "Platform glyph rings.",
 "M32": "Light column, plain.", "M33": "Endless pale desert, frozen sky, giant clock face.",
 "M34": "Desert, afterimages.", "M35": "Frozen sky.", "M36": "Desert and clock.", "M37": "Desert haze.",
 "M38": "Desert.", "M39": "Desert from above inside the clock ring.", "M40": "Plain; closed platform with a small clock face.",
 "M41": "Desert, frame-0 framing, empty side.", "M42": "Frozen sky.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps53", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Doctor Doom Beat Mahoraga Without Magic?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep53_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# EP53 · \"Could Doctor Doom Beat Mahoraga Without Magic?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep53_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep53-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
