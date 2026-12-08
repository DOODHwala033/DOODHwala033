"""LPS-EP07 "Could Batman Outsmart Makima?" — storyboard source (six linked clips).

Run:  python3 blender/lps/ep07_storyboard_src.py
Writes blender/lps/ep07_storyboard.json and docs/lps/ep07-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp07/sets07.tsx). Target times set the rhythm:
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

BA_ = lambda at, *keys, yaw=180: dict(c="batman", at=at, yaw=yaw, keys=K(*keys))
MK_ = lambda at, *keys, yaw=0: dict(c="makima", at=at, yaw=yaw, keys=K(*keys))
P_ = lambda c, at, yaw, *keys: dict(c=c, at=at, yaw=yaw, keys=K(*keys))
SWAT5 = lambda pose="swat_aim", expr="swat_hollow": [P_(f"s{i}", f"s.w{i}", 0, (0, pose, expr)) for i in range(1, 6)]
GUARDS = lambda pose="swat_aim", expr="swat_hollow", n=6: [P_(f"s{i}", f"l.g{i}", 999, (0, pose, expr)) for i in range(1, n + 1)]
KNEEL6 = lambda k=0: [P_(f"c{i}", f"c.k{i}", 999, (0, "cit_hang", "cit_hollow"), (k + i * 3, "cit_kneel", "cit_hollow")) for i in range(1, 7)]
VSTAND = lambda bp="bat_stand", be="bat_stern", mp="mak_stand", me="mak_calm": [BA_("v.bat", (0, bp, be)), MK_("v.mak", (0, mp, me))]

SHOTS = [
 # ================================================================ C1 · cold open + the Control Devil's rules (L1-L4)
 S("B01", 1, 1, 1.1, "vault", "WIDE-LOW", "could batman outsmart", C("v.center", 75, 5, 3.8, 26, push=0.06),
   VSTAND(),
   "Cold open in the vault: Batman and Makima face each other across the floor, the vault door open behind her. Claim: BATMAN vs MAKIMA.",
   "Cape settles (physics), Makima's braid sways; slow push.", ["frame-0 claim", "cape settle"], ["bass hit"]),
 S("B02", 1, 1, 0.9, "vault", "ECU", "makima from chainsaw man?", C("makima.eyes", 0, 2, 0.6, 70, push=0.05),
   [MK_("v.mak", (0, "mak_stand", "mak_calm"))],
   "Makima's ringed gold eyes, a faint smile.", "Pupils tighten; head tilt.", ["ring eyes"], ["low hum (short)"]),
 S("B03", 1, 2, 1.7, "ctrl", "MS", "makima is the control devil", C("makima.chest", 15, 4, 3.0, 32, push=0.05),
   [MK_("c.mak", (0, "mak_stand", "mak_calm"), (20, "mak_chains", "mak_calm"))],
   "Her void: red dark, chains rise out of the floor toward her open hands.", "Arms open (spring joints overshoot and settle).", ["chains rise", "red void"], ["chain rattle"]),
 S("B04", 1, 2, 1.6, "ctrl", "CU", "two impossible rules", C("makima.head", -20, 6, 1.4, 45),
   [MK_("c.mak", (0, "mak_chains", "mak_order"))],
   "Two rule tags snap in beside her: RULE 1 / RULE 2.", "Head micro-tilt, slow blink.", ["rule tags"], ["two ticks"]),
 S("B05", 1, 3, 1.3, "ctrl", "WIDE", "first she can enslave anyone", C("c.center", 0, 22, 6.2, 26),
   [MK_("c.mak", (0, "mak_chains", "mak_calm"))] + KNEEL6(4),
   "Six citizens ringed around her drop to their knees one after another.", "Each kneel is a spring step (weight lands, settles).", ["RULE 1 label", "chains to necks"], ["thuds x6"]),
 S("B06", 1, 3, 1.2, "ctrl", "CU", "she believes is beneath her", C("c1.head", 10, 8, 1.1, 50),
   [P_("c1", "c.k1", 999, (0, "cit_kneel", "cit_hollow"))],
   "A kneeling citizen: hollow eyes, a chain at his throat.", "Head hangs, then a twitch.", ["chain glint"], ["chain clink"]),
 S("B07", 1, 4, 1.3, "ctrl", "MS", "second if you kill her", C("makima.chest", 30, 4, 2.6, 35),
   [MK_("c.mak", (0, "mak_stand", "mak_calm"))],
   "A bullet streak hits Makima; instead of blood a red thread shoots out of her, away into the dark.", "Recoil 2 frames (kick), then nothing.", ["bullet streak", "red thread"], ["gunshot", "whoosh"]),
 S("B08", 1, 4, 1.2, "gstreet", "WIDE", "the fatal wound transfers", C("cv.chest", 20, 8, 3.6, 30),
   [P_("cv", "s.cv", -30, (0, "cit_hang", "cit_hollow"))],
   "Across the city a random citizen on the street topples (pendulum fall) as the red thread hits him.", "Topple: inverted-pendulum physics, small floor bounce.", ["red thread", "topple"], ["body thud"]),
 S("B09", 1, 4, 1.1, "ctrl", "CU", "to a random innocent citizen", C("makima.head", 0, 3, 1.0, 50, push=0.06),
   [MK_("c.mak", (0, "mak_stand", "mak_calm"))],
   "Makima, untouched, smiling. RULE 2 label.", "Smile widens 2 frames.", ["RULE 2 label"], ["soft sting"]),
 # ================================================================ C2 · Gotham goes silent, the trap (L5-L6)
 S("B10", 2, 5, 1.5, "groof", "WIDE", "so when gotham goes dead silent", C("r.center", 150, 6, 3.0, 26, push=0.04),
   [BA_("r.bat", (0, "bat_ledge", "bat_stern"))],
   "Batman crouched on a gargoyle ledge over Gotham; every window dark, streets empty, moon behind.", "Cape lifts in the updraft (physics); breathing.", ["dead city", "moon"], ["cape flap"]),
 S("B11", 2, 5, 1.5, "gstreet", "WIDE", "and its own swat teams aim at batman", C("s.center", 0, 6, 4.6, 26),
   SWAT5("swat_low", "swat_hollow"),
   "Five SWAT officers in the empty street; red-blue lights; rifles swing up together toward camera.", "Rifles rise on springs, staggered 2 frames each.", ["police lights", "aim sync"], ["rifle clacks x5"]),
 S("B12", 2, 5, 1.4, "groof", "CU", "he knows it's a trap", C("batman.head", 10, 2, 1.0, 50, push=0.05),
   [BA_("r.bat", (0, "bat_ledge", "bat_grit"))],
   "Batman's lenses narrow.", "Head twitch, lenses narrow.", ["lens narrow"], ["low hit"]),
 S("B13", 2, 6, 1.4, "gstreet", "CU", "he can't kill the brainwashed guards", C("s3.head", 0, 4, 1.1, 45),
   SWAT5("swat_aim", "swat_hollow"),
   "A SWAT officer's hollow eyes behind the rifle; a thin chain glints at his neck. X stamp: CAN'T KILL.", "Eyes dart, head jerks (controlled).", ["X stamp", "chain glint"], ["stamp"]),
 S("B14", 2, 6, 1.5, "ctrl", "WIDE", "and he can't kill makima", C("c.center", 180, 14, 5.6, 26, push=0.1, orbit=8),
   [MK_("c.mak", (0, "mak_chains", "mak_calm"))] + KNEEL6(-30),
   "Makima from behind; red threads run from her to every kneeling citizen: kill her and one of them dies. X stamp: CAN'T KILL.", "Threads pulse.", ["red threads", "X stamp"], ["stamp"]),
 # ================================================================ C3 · the drop, twenty takedowns, the vault (L7-L8)
 S("B15", 3, 7, 1.4, "lobby", "LOW", "batman drops through the skylight", C("l.sky", 0, -75, 3.8, 20),
   [BA_("l.bat", (0, "bat_drop", "bat_stern"), yaw=0)] + GUARDS("swat_low", "swat_alarm"),
   "The skylight shatters; Batman falls through a cloud of glass and smoke into the lobby.", "Fall: ballistic with drag; cape billows up (physics); glass shards bounce.", ["glass shards", "smoke"], ["glass smash", "whoosh"]),
 S("B16", 3, 7, 1.2, "lobby", "WIDE", "in smoke", C("l.center", 0, 24, 4.4, 26),
   [BA_("l.bat", (0, "bat_land", "bat_grit"), yaw=0)] + GUARDS("swat_aim", "swat_alarm"),
   "Three-point landing; a smoke ring bursts out across the marble; guards raise rifles.", "Landing compresses (spring), cape slaps down.", ["smoke ring"], ["landing thud"]),
 S("B17", 3, 7, 1.6, "lobby", "WIDE", "takes down twenty armed men without a lethal blow", C("l.center", 45, 14, 5.5, 26, orbit=25),
   [BA_("l.bat", (0, "bat_guard", "bat_grit"), (12, "bat_elbow", "bat_grit"), (26, "bat_kick", "bat_grit"), (40, "bat_guard", "bat_grit"), yaw=0)] + GUARDS("swat_aim", "swat_alarm"),
   "Batman moves through the guards: elbow, kick, sweep; each guard topples (non-lethal). Counter 0 → 20.", "Toppling bodies are inverted pendulums; rifles fly and bounce.", ["takedown counter", "topples", "rifles fly"], ["hits x6", "thuds", "rifle clatters"]),
 S("B18", 3, 7, 1.3, "vault", "WIDE", "and corners her in the vault", C("v.center", 100, 8, 3.6, 24, push=0.05),
   [BA_("v.batIn", (0, "walk_a", "bat_stern")), MK_("v.mak", (0, "mak_stand", "mak_calm"))],
   "Batman walks into the vault; Makima waits by the open vault door.", "Walk cycle with cape trailing (physics).", ["vault lights"], ["footsteps", "cape rustle"]),
 S("B19", 3, 8, 1.2, "vault", "CU", "makima doesn't flinch", C("makima.head", 0, 4, 1.1, 50),
   [MK_("v.mak", (0, "mak_stand", "mak_calm"))],
   "Makima, perfectly calm.", "No motion but breath and one slow blink.", [], []),
 S("B20", 3, 8, 1.4, "vault", "OTS", "she looks at a mortal man in a suit", C("makima.head", 165, 8, 1.6, 35),
   VSTAND(),
   "Over Makima's shoulder: Batman small in frame. MORTAL label.", "Her braid sways as her head tilts.", ["MORTAL label"], []),
 S("B21", 3, 8, 1.8, "vault", "ECU", "and gives one quiet order: kneel", C("makima.eyes", 0, 0, 0.55, 75, push=0.06),
   [MK_("v.mak", (0, "mak_stand", "mak_order"), (20, "mak_point_down", "mak_order"))],
   "Her eyes and mouth: \"Kneel.\" Rings in her eyes glow. KNEEL text.", "Finger points down; ring pulse.", ["KNEEL text", "ring pulse"], ["whisper sting", "silence"]),
 # ================================================================ C4 · the fake kneel, the hinge (L9-L10)
 S("B22", 4, 9, 1.3, "vault", "INSERT", "for a split second batman's boots scrape", C("batman.feet", 70, 12, 1.4, 35),
   [BA_("v.bat", (0, "bat_stand", "bat_strain"), (8, "bat_kneel_fake", "bat_strain"))],
   "Boots grind on the concrete; dust and sparks kick out.", "Knees fold under load (spring, heavy feel).", ["dust", "sparks"], ["boot scrape"]),
 S("B23", 4, 9, 1.3, "vault", "WIDE", "the concrete", C("v.center", 90, 6, 5.0, 28, push=0.1),
   [BA_("v.bat", (0, "bat_kneel_fake", "bat_strain")), MK_("v.mak", (0, "mak_point_down", "mak_order"))],
   "Batman sinks low, head bowed; Makima points down at him.", "Cape pools on the floor; head bows.", [], []),
 S("B24", 4, 9, 1.3, "vault", "CU", "it looks like she's already won", C("makima.head", -15, 3, 1.0, 50, push=0.05),
   [MK_("v.mak", (0, "mak_point_down", "mak_calm"))],
   "Makima's satisfied smile.", "Smile widens.", [], ["soft sting"]),
 S("B25", 4, 10, 1.1, "vault", "ECU", "but he isn't kneeling", C("batman.eyes", 0, -6, 0.7, 70, push=0.08),
   [BA_("v.bat", (0, "bat_kneel_fake", "bat_grit"), (10, "bat_flash", "bat_grit"))],
   "Low under his bowed head: the lenses snap up to her.", "Head whips up (head spring overshoots).", ["lens glint"], ["silence", "click"]),
 # ================================================================ C5 · flash, the crack, the blast (L11-L12)
 S("B26", 5, 11, 1.2, "vault", "INSERT", "he dropped low to trigger", C("batman.feet", 30, 35, 1.3, 35),
   [BA_("v.bat", (0, "bat_flash", "bat_grit"))],
   "His glove slams a sonic disc into the floor.", "Arm drives down; disc lights.", ["disc light"], ["clank"]),
 S("B27", 5, 11, 1.4, "vault", "WIDE", "a sonic flash", C("v.center", 70, 8, 5.4, 24),
   [BA_("v.bat", (0, "bat_flash", "bat_grit")), MK_("v.mak", (0, "mak_point_down", "mak_order"), (6, "mak_recoil", "mak_crack"))],
   "A white shockwave ring bursts across the vault; Makima is thrown off balance.", "Shockwave expands at 6 m/s; her recoil is a spring kick.", ["shockwave ring", "white flash"], ["sonic boom", "ring"]),
 S("B28", 5, 11, 1.6, "vault", "CU", "the second a human outsmarts her her superiority cracks", C("makima.head", 10, 2, 1.0, 50),
   [MK_("v.mak", (0, "mak_recoil", "mak_crack"))],
   "Makima's ringed eyes shrink, a crack runs across the frame. CRACK.", "Head jerks back, eyes dart.", ["glass crack overlay"], ["glass crack"]),
 S("B29", 5, 11, 1.8, "gstreet", "WIDE", "and so does her control", C("s.center", 0, 8, 6.0, 26),
   SWAT5("swat_aim", "swat_alarm"),
   "In the street the SWAT officers snap awake: chains shatter, rifles drop.", "Rifles lower on springs; heads jerk awake.", ["chains shatter"], ["chain snap", "rifle drops"]),
 S("B30", 5, 12, 1.0, "vault", "CU", "enraged", C("makima.head", -10, 2, 1.0, 50, push=0.08),
   [MK_("v.mak", (0, "mak_recoil", "mak_rage"), (8, "mak_blast", "mak_rage"))],
   "Makima's face turns to rage.", "Head snaps forward.", [], ["low growl swell"]),
 S("B31", 5, 12, 1.6, "vault", "WIDE", "she blasts him through a steel wall", C("v.side", 90, 6, 5.6, 24),
   [MK_("v.mak", (0, "mak_blast", "mak_rage")), BA_("v.bat", (0, "bat_rise", "bat_grit"), (6, "bat_blasted", "bat_strain"))],
   "An invisible force hits Batman: he flies back and smashes through the reinforced steel wall.", "Knockback: launch, arc, wall impact; debris chunks ballistic with bounces.", ["force ripple", "wall breach", "debris"], ["force whump", "steel crash", "debris rain"]),
 S("B32", 5, 12, 1.2, "vault", "WIDE", "it looks like the end", C("v.hole", 0, 4, 4.0, 30),
   [MK_("v.mak", (0, "mak_blast", "mak_rage"))],
   "The hole in the steel wall, dust settling, darkness beyond.", "Dust plume decays; one chunk rolls.", ["dust plume"], ["debris settle"]),
 S("B33", 5, 12, 1.4, "vault", "ECU", "until cold metal locks around her throat", C("makima.neck", 10, 10, 0.8, 55, push=0.06),
   [MK_("v.mak", (0, "mak_throat", "mak_crack"))],
   "A steel collar on her throat clicks shut; a frost-blue light comes on.", "Click, then the light pulses.", ["collar light", "frost"], ["metal click", "hiss"]),
 # ================================================================ C6 · the collar, the open loop (L13-L14)
 S("B34", 6, 13, 1.3, "vault", "MS", "he never tried to kill her", C("makima.chest", 20, 4, 2.2, 35),
   [MK_("v.mak", (0, "mak_throat", "mak_crack"))],
   "Makima clutches the collar; frost creeps up her jaw.", "Hand trembles (twitch).", ["frost creep"], ["crackle"]),
 S("B35", 6, 13, 1.8, "vault", "SLOW-MO", "he snapped a cryogenic collar onto her neck", C("v.center", 60, 6, 3.0, 30),
   [MK_("v.mak", (0, "mak_blast", "mak_rage")), BA_("v.batNear", (0, "bat_collar", "bat_grit"))],
   "Replay at the moment of impact: his hands snap the collar onto her neck as the blast throws him. Letterbox.", "Slow-motion (time 0.25x).", ["letterbox", "REPLAY label"], ["slowed whoosh", "click"]),
 S("B36", 6, 13, 1.7, "vault", "WIDE", "freezing her alive", C("makima.chest", 30, 8, 3.2, 30, push=0.05),
   [MK_("v.mak", (0, "mak_frozen", "mak_frozen"))],
   "Ice grows over Makima from the collar down until she is sealed in a block of frost. -196°C.", "Frost front grows like sqrt(t).", ["ice growth", "-196 label"], ["ice crackle"]),
 S("B37", 6, 13, 1.4, "ctrl", "WIDE", "so her death contract never triggers", C("c.center", 180, 14, 5.6, 26),
   [MK_("c.mak", (0, "mak_frozen", "mak_frozen"))] + KNEEL6(-30),
   "The void: the red threads to the citizens go dark one by one. CONTRACT: NOT TRIGGERED.", "Threads fade in order.", ["threads fade", "stamp"], ["stamp"]),
 S("B38", 6, 14, 1.4, "vault", "WIDE", "so could batman outsmart makima?", C("v.hole", 0, 6, 4.0, 28),
   [BA_("v.batOut", (0, "walk_a", "bat_stern"))],
   "Batman steps back in through the hole in the steel wall, dust around him.", "Walk; cape drags (physics).", ["dust"], ["footsteps"]),
 S("B39", 6, 14, 1.2, "vault", "CU", "yes", C("batman.head", 0, 2, 1.0, 50, push=0.05),
   [BA_("v.bat", (0, "bat_stand", "bat_stern"))],
   "Batman, calm.", "Breath.", [], ["low sting"]),
 S("B40", 6, 14, 1.3, "vault", "CU", "the one thing a devil who rules through fear", C("makima.head", 15, 4, 1.1, 50),
   [MK_("v.mak", (0, "mak_frozen", "mak_frozen"))],
   "Makima frozen in the ice; only her ringed eyes still move.", "Eyes dart inside the ice.", ["ice"], ["ice creak"]),
 S("B41", 6, 14, 1.4, "vault", "ECU", "can never control is", C("batman.eyes", 0, 0, 0.6, 75, push=0.08),
   [BA_("v.bat", (0, "bat_stand", "bat_stern"))],
   "Batman's lenses; cut to black mid-sentence. Freeze + ‘…’.", "Freeze at 50%.", ["freeze", "‘…’"], ["cut"],
   handoff="LOOP → B01: the stand-off"),
]

BG = {
 "B01": "Bank vault: walls of steel deposit boxes, a round 3 m vault door standing open behind Makima, cage lamps, steel floor plates.",
 "B02": "Vault door bolts out of focus, warm lamp bloom.",
 "B03": "Red-black void, floor of dark glass, chains rising from below, faint ring of light under her.",
 "B04": "Red void, chain links soft behind.", "B05": "Red void from above: the kneeling ring, chains to their necks.",
 "B06": "Void, other kneelers soft behind.", "B07": "Void; a red thread leaving into darkness.",
 "B08": "Gotham street at night: gothic facades, dark windows, a stopped car, a dead traffic light, mist.",
 "B09": "Void, chains.", "B10": "Gotham skyline: towers, gargoyles, a full moon, no lights moving below.",
 "B11": "Street: SWAT van with red-blue light bar, gothic facades, wet asphalt reflections.",
 "B12": "Moonlit skyline behind his cowl.", "B13": "Street lights, van lights, other officers soft.",
 "B14": "Void from behind her: threads to the kneeling ring.", "B15": "Bank lobby from below: the glass skylight exploding, marble columns, chandeliers.",
 "B16": "Lobby: marble floor, teller counters, columns, smoke ring.", "B17": "Lobby circling: columns, counters, falling guards.",
 "B18": "Vault: deposit-box walls, the open vault door far end.", "B19": "Vault door behind her.",
 "B20": "Vault from behind Makima: Batman small in the middle of the floor.", "B21": "Black falloff; lamp glints in her eyes.",
 "B22": "Steel floor plates close; dust.", "B23": "Vault side view: deposit boxes, lamps.", "B24": "Vault door behind her.",
 "B25": "Floor plates, darkness.", "B26": "Floor plates, the disc's light.", "B27": "Vault lit white by the flash.",
 "B28": "Vault door, white afterglow.", "B29": "Street: van lights, broken chain links falling.",
 "B30": "Vault door behind her.", "B31": "Vault side: the reinforced steel wall bursting outward.",
 "B32": "Torn steel wall, darkness beyond, dust in the lamp beams.", "B33": "Her collar, shirt collar, braid.",
 "B34": "Vault door behind her, frost on the floor.", "B35": "Vault, letterbox, slow dust.", "B36": "Vault lit blue by the frost.",
 "B37": "Void from behind: threads going dark.", "B38": "The torn steel wall, dust, lamp beams.",
 "B39": "Deposit boxes soft behind.", "B40": "Ice crystals, blue light.", "B41": "Black.",
}
for _s in SHOTS:
    _s["bg"] = BG.get(_s["id"], "")

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps07", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Batman Outsmart Makima?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep07_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP07 · \"Could Batman Outsmart Makima?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep07_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "ep07-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
