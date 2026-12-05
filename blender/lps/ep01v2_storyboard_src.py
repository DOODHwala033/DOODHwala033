"""LPS-EP01 v2 "Could Shikamaru Catch Red John?" — storyboard source (six linked 10 s clips).

Run:  python3 blender/lps/ep01v2_storyboard_src.py
Writes blender/lps/ep01v2_storyboard.json and docs/lps/13-ep01v2-storyboard.md.
Conventions as in ep02_storyboard_src.py; anchors are the Three.js set anchors
(src/LpsEp01/sets.tsx + the EP02 sets it reuses). Target times set the rhythm:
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


SHOTS = [
 # ================================================================ C1 · hook + the uncatchable villain
 S("S01", 1, 1, 1.3, "rooftop", "ECU", "could shikamaru", C("shika.eyes", 0, 70, 1.05, 85, push=0.05),
   [SH_("roof.lie", (0, "lie_clouds", "eyes_closed"), (10, "lie_clouds", "default_bored"))],
   "Shikamaru lying on the roof; his eyes open lazily to the 55% half-lid; cloud shadows slide over his face.",
   "Lids open over 10 frames, ease-out; pupils drift left then centre.", ["cloud-shadow sweep", "caption mid-screen"], ["wind", "synth note"]),
 S("S02", 1, 1, 1.3, "darkroom", "WIDE-LOW", "catch red john?", C("darkroom.wall", 0, -6, 3.6, 28, push=0.08),
   [dict(c="redjohn", at="darkroom.wall_front", yaw=180, keys=K((0, "stand_coat", "hidden_face")))],
   "Red John's faceless silhouette before the giant dripping smiley, bucket and brush in hand; he turns his head.",
   "Only the head turns (frames 6-28).", ["ゴゴゴ"], ["rumble", "drip"]),
 S("S03", 1, 2, 1.5, "cbi", "WIDE-HIGH", "red john / from the mentalist", C("cbi.center", 35, 50, 9.0, 24, crane=-1.2, orbit=8),
   [dict(c="agentA", at="cbi.desk2", yaw=0, keys=K((0, "sit_desk_type", "neutral"))), dict(c="agentB", at="cbi.desk5", yaw=0, keys=K((0, "sit_desk_type", "neutral")))],
   "CBI bullpen from above; detectives at work.", "Typing loops (6-frame taps).", [], ["office murmur"]),
 S("S04", 1, 2, 1.4, "cbi", "TILT-UP", "for over ten years", C("cbi.archive", 0, -20, 2.2, 28, crane=1.6),
   [], "Tilt up a wall of unsolved case boxes stamped with smileys.", "Slow tilt-up, ease-in.", ["smiley stamps"], ["paper rustle"]),
 S("S05", 1, 2, 1.4, "cbi", "MS", "without getting caught", C("cbi.evidence_wall", -20, 0, 2.4, 40, orbit=12),
   [], "Evidence board: red strings converge on a black silhouette.", "Strings tighten one by one.", ["'?' pop"], ["string twangs"]),
 S("S06", 1, 2, 1.5, "cbi", "MCU", "every time / the police get close", C("agentB.head", 25, 5, 1.6, 50, push=0.06),
   [dict(c="agentB", at="cbi.desk5", yaw=0, keys=K((0, "sit_desk_type", "neutral"), (10, "sit_desk_type", "smirk")))],
   "A detective circles an address on a map: they're closing in.", "Head nods once (8 frames).", [], ["marker squeak"]),
 S("S07", 1, 2, 1.5, "cbi", "MCU", "a follower / inside the cbi", C("agentA.head", 30, 5, 1.6, 50, push=0.06),
   [dict(c="agentA", at="cbi.desk2", yaw=0, keys=K((0, "sit_desk_phone", "neutral"), (14, "sit_desk_phone", "phone_smile")))],
   "Another detective secretly texts; smiley wallpaper; he smiles.", "Eyes flick left-right before the smile.", ["phone glow"], ["phone buzz"]),
 S("S08", 1, 2, 0.7, "cbi", "TOP-DOWN", "warns him", C("cbi.center", 0, 89, 10.0, 30),
   [dict(c="agentA", at="cbi.desk2", yaw=0, keys=K((0, "sit_desk_phone", "phone_smile")))],
   "Top-down: a red reticle snaps onto the follower's desk.", "Reticle pops with overshoot.", ["red reticle"], ["blip", "whoosh into C2"],
   handoff="MATCH CUT → S09: same top-down angle and reticle position, now the rooftop"),
 # ================================================================ C2 · the hero, the gag, the rule
 S("S09", 2, 3, 1.6, "rooftop", "TOP-DOWN", "shikamaru has an iq", C("roof.center", 0, 89, 4.2, 35, orbit=15),
   [SH_("roof.lie", (0, "lie_clouds", "default_bored"))],
   "Top-down (matching S08): Shikamaru on his back among case files; the reticle becomes a lazy sparkle.", "Breathing; one toe wiggle.", ["case files", "sparkle"], ["birds", "city"]),
 S("S10", 2, 3, 1.5, "rooftop", "CU", "over two hundred", C("shika.head", 20, 62, 0.95, 50, push=0.06),
   [SH_("roof.lie", (0, "lie_clouds", "default_bored"))],
   "Close: the bored face; 'IQ 200+' sticker pops.", "Pupils track a cloud; no head move.", ["IQ 200+ sticker"], ["sparkle"]),
 S("S11", 2, 3, 1.8, "rooftop", "WIDE-LOW", "lying on a roof / watching clouds", C("shika.hips", 0, 12, 3.4, 24, pan=8),
   [SH_("roof.lie", (0, "lie_clouds", "default_bored"), (16, "lie_catch_paper", "default_bored"), (30, "lie_clouds", "default_bored"))],
   "From his feet: clouds drift; a page lifts in the wind and he catches it without looking.", "Arm: dip, snap up in 4 frames, hold, ease back.", ["page", "clouds"], ["paper flutter", "catch"]),
 S("S12", 2, 3, 1.6, "student", "MS", "like you / pretending to study", C("student.head", 15, 10, 1.7, 40, push=0.08),
   [dict(c="student", at="student.chair", yaw=0, keys=K((0, "sit_desk_phone", "default_bored")))],
   "A student with a textbook and a phone hidden inside it, wearing Shikamaru's bored face.", "Thumb scrolls a 10-frame loop.", ["phone glow"], ["scroll ticks"]),
 S("S13", 2, 4, 1.4, "rooftop", "LOW-MS", "his shadow possession", C("shika.chest", 20, -10, 2.6, 28),
   [SH_("roof.stand", (0, "slouch", "default_bored"), (7, "seal_rat", "default_bored"))],
   "Standing, he snaps into the rat sign; his ink shadow stretches forward across the roof.", "Snap in 4 frames, elbows overshoot 2 frames.", ["ink shadow stretch"], ["clap", "ink slide"]),
 S("S14", 2, 4, 1.2, "rooftop", "GROUND", "freezes anyone", C("roof.pigeon", 80, 4, 1.2, 50),
   [], "The ink shadow reaches a pigeon's shadow; the pigeon freezes mid-hop.", "Hop stops dead at the apex; 2-frame feather jitter.", ["ink shadow", "'!'"], ["coo cut off"]),
 S("S15", 2, 4, 1.6, "rooftop", "MS", "only where / there's light", C("shika.head", -20, 4, 2.0, 40, push=0.05),
   [SH_("roof.stand", (0, "seal_rat", "default_bored"), (22, "slouch", "tch"))],
   "A cloud covers the sun; every shadow fades; the pigeon flies off; Shikamaru slouches: 'tch'.", "Light dims over 10 frames; shoulders drop.", ["cloud shadow"], ["flap", "sigh into C3"],
   handoff="CONTINUED ACTION → S16: the slouch/yawn finishes in the studio guest chair"),
 # ================================================================ C3 · the bait, the trap
 S("S16", 3, 5, 1.5, "studio", "MS", "so he goes on live tv / yawns", C("shika.chest", 25, 5, 2.6, 35, push=0.08),
   [SH_("studio.guest", (0, "yawn_sit", "yawn"), (22, "guest_chair_slouch", "default_bored")), dict(c="anchor", at="studio.host", yaw=20, keys=K((0, "anchor_sit", "neutral")))],
   "TV studio: Shikamaru finishes the yawn in the guest chair under hot lights; the anchor leans in.", "Arms come down from the stretch over 12 frames.", ["LIVE bug"], ["studio hum", "yawn tail"]),
 S("S17", 3, 5, 0.6, "studio", "CU", "a boring copycat", C("shika.head", 10, 0, 0.9, 85),
   [SH_("studio.guest", (0, "guest_chair_slouch", "default_bored"), (8, "guest_chair_slouch", "smirk"))],
   "Close: he says it flatly; COPYCAT stamp slams.", "Smirk on frame 8, one corner only.", ["COPYCAT stamp"], ["stamp thud", "ooh"]),
 S("S18", 3, 5, 1.3, "darkroom", "MS", "", C("redjohn.chest", 40, 10, 1.8, 50, push=0.08),
   [dict(c="redjohn", at="darkroom.chair", yaw=0, keys=K((0, "sit_armchair_grip", "hidden_face")))],
   "Red John watches the broadcast in the dark; his gloves tighten on the armrests.", "Fingers curl in sequence.", ["ゴゴゴ", "anger vein"], ["TV muffled", "creak"]),
 S("S19", 3, 6, 1.1, "motel_ext", "WIDE", "that night", C("motel.door7", 0, 6, 11.0, 24),
   [], "Motel at night in the rain; neon MOTEL sign flickers; room 7 goes dark.", "Neon flicker frames 8-10.", ["rain", "neon"], ["rain", "neon buzz"]),
 S("S20", 3, 6, 1.3, "motel_room", "MS", "every light off", C("shika.chest", 30, 10, 2.4, 35),
   [SH_("room.bed_edge", (0, "reach_lamp", "default_bored"), (10, "sit_bed_edge", "default_bored"))],
   "He clicks off the bedside lamp and settles on the bed edge.", "Click on frame 4; 2 cm hip bounce.", ["lamp off"], ["switch click"]),
 S("S21", 3, 6, 2.6, "motel_room", "LOW", "except one bulb / above the door", C("room.bulb", 0, -55, 1.9, 24),
   [], "Long hold: one bare bulb above the door, gently swinging, a hard cone of light on the floor.", "Pendulum ±6°, 60-frame period.", ["light cone", "dust motes"], ["bulb hum"]),
 S("S22", 3, 6, 0.6, "motel_room", "ECU", "", C("room.door_handle", 0, 0, 0.55, 85),
   [], "The door handle starts to turn.", "Handle rotates over the shot, with a hitch halfway.", [], ["handle creak (continues into C4)"],
   handoff="CONTINUED ACTION → S23: the handle finishes turning; the door opens"),
 # ================================================================ C4 · the follower, the lock, the puppet
 S("S23", 4, 7, 1.4, "motel_room", "LOW-WIDE", "but the man / who steps in", C("follower.chest", 0, -12, 3.0, 28),
   [dict(c="follower", at="room.doorway", yaw=180, keys=K((0, "sneak", "masked")))],
   "The door swings open; a hooded figure in a smiley mask steps in under the bulb.", "Sneak walk, crouched; door swing 10 frames.", ["rain in the doorway"], ["door swing", "wet step"]),
 S("S24", 4, 7, 1.2, "motel_room", "MCU", "is just a follower", C("follower.head", 0, 0, 1.3, 50, push=0.06),
   [dict(c="follower", at="room.step_in", yaw=180, keys=K((0, "sneak", "masked")))],
   "The mask fills the frame; a '?' pops: not Red John.", "Head turns left-right, scanning.", ["'?'"], ["comic sting"]),
 S("S25", 4, 7, 1.4, "motel_room", "TOP-DOWN", "his shadow stretches", C("room.floor_mid", 0, 89, 4.6, 35, push=0.05),
   [dict(c="follower", at="room.step_in", yaw=180, keys=K((0, "sneak", "masked"))), SH_("room.bed_edge", (0, "sit_bed_edge", "default_bored"), (30, "seal_rat", "default_bored"))],
   "Top-down: the bulb throws the follower's ink shadow long across the floor until it touches Shikamaru's.", "Contact on frame 30; the sign snaps 4 frames later.", ["ink shadows", "contact flash"], ["click thump"]),
 S("S26", 4, 7, 0.6, "motel_room", "ORBIT", "straight into shikamaru's", C("follower.chest", -30, 5, 2.4, 35, orbit=25),
   [dict(c="follower", at="room.step_in", yaw=180, keys=K((0, "frozen_step", "masked")))],
   "Bullet-time orbit around the frozen follower, one foot in the air.", "Frozen; 1-frame hand tremble every 6 frames.", ["slight desaturation"], ["heartbeat"]),
 S("S27", 4, 8, 0.55, "motel_room", "MACRO", "one twitch", C("shika.hand_r", 20, 10, 0.6, 50),
   [SH_("room.bed_edge", (0, "seal_rat", "default_bored"))],
   "Macro: his thumb twitches once.", "Thumb flexes in 3 frames, back in 5.", ["ink ripple"], ["tiny click"]),
 S("S28", 4, 8, 1.9, "motel_room", "MS", "the follower paints / a smiley", C("follower.chest", -40, 5, 2.4, 35, orbit=-10),
   [dict(c="follower", at="room.wall_paint", yaw=90, keys=K((0, "paint_a", "masked"), (12, "paint_b", "masked"), (24, "paint_a", "masked"), (36, "paint_b", "masked")))],
   "Puppet strokes: the follower paints a red smiley on the wall, stroke by stroke.", "Shoulder leads, elbow +2 f, wrist +2 f.", ["smiley reveal"], ["brush strokes"]),
 S("S29", 4, 8, 1.6, "motel_room", "INSERT", "and texts his boss / it's done", C("follower.head", 30, 25, 0.9, 50),
   [dict(c="follower", at="room.wall_paint", yaw=90, keys=K((0, "phone_type", "masked")))],
   "Phone UI: a photo of the smiley, 'it's done', SEND.", "Thumb taps every 3 frames.", ["phone UI", "sent"], ["taps", "send swoosh (crosses the cut)"],
   handoff="CAUSE → EFFECT → S30: the sent message lights Red John's phone"),
 # ================================================================ C5 · vanity, sunrise, the lock
 S("S30", 5, 9, 1.4, "darkroom", "MCU", "red john always comes back", C("redjohn.head", 30, 15, 1.6, 50, push=0.08),
   [dict(c="redjohn", at="darkroom.chair", yaw=0, keys=K((0, "sit_armchair_grip", "hidden_face"), (10, "sit_phone_look", "hidden_face")))],
   "His phone lights up; he picks it up; the smiley photo glows on the silhouette.", "Wrist-only reach; head tilts toward the screen.", ["phone light"], ["text chime"]),
 S("S31", 5, 9, 1.4, "darkroom", "MS", "to admire his work", C("redjohn.chest", -25, 5, 2.4, 40, orbit=10),
   [dict(c="redjohn", at="darkroom.wall_front", yaw=180, keys=K((0, "admire_tilt", "hidden_face")))],
   "Memory (sepia): Red John admiring an old painted smiley, head tilted.", "Heel-toe rock once.", ["sepia grade"], ["music-box note"]),
 S("S32", 5, 9, 1.5, "motel_ext", "WIDE", "so at sunrise", C("motel.lot", 30, 6, 7.0, 28, crane=0.5),
   [dict(c="redjohn", at="motel.lot", yaw=180, keys=K((0, "walk_a", "hidden_face")))],
   "Dawn: orange sky; Red John walks across the wet lot toward room 7 from frame right.", "16-frame steps; coat lags the hips.", ["sun glare", "long shadow"], ["birds", "footsteps"]),
 S("S33", 5, 9, 1.1, "motel_room", "MS", "", C("shika.head", 25, 5, 1.8, 40),
   [SH_("room.wall_sit", (0, "sit_wall_lean", "eyes_closed"), (14, "sit_wall_lean", "sleepy_one_eye")), dict(c="follower", at="room.wall_paint", yaw=90, keys=K((0, "phone_type", "masked")))],
   "Inside: Shikamaru against the wall, eyes closed; footsteps outside; he opens ONE eye.", "One lid opens in 6 frames.", ["dawn light under the door"], ["footsteps approaching"]),
 S("S34", 5, 9, 2.8, "motel_room", "LOW-WIDE", "with the sun / right behind him", C("room.doorway", 0, -8, 3.4, 24),
   [dict(c="redjohn", at="room.doorway", yaw=180, keys=K((0, "door_open_step", "hidden_face")))],
   "Long hold: the door swings open; blinding sunrise behind Red John; a huge shadow stretches into the room.", "Door swing 10 frames; light step in on frame 14.", ["sun glare", "light shafts", "long ink shadow"], ["door creak", "music swell"]),
 S("S35", 5, 10, 0.6, "motel_room", "TOP-DOWN", "his shadow lands", C("room.floor_mid", 0, 89, 5.0, 35),
   [dict(c="redjohn", at="room.doorway_in", yaw=180, keys=K((0, "stand_coat", "hidden_face"))), SH_("room.wall_sit", (0, "sit_wall_lean", "sleepy_one_eye"))],
   "Top-down: the long sunrise shadow touches Shikamaru's: contact flash.", "Contact on frame 10.", ["ink shadows", "contact flash"], ["deep click"]),
 S("S36", 5, 10, 0.65, "motel_room", "CU", "shadow possession", C("shika.head", 0, 0, 1.3, 50, push=0.4),
   [SH_("room.wall_sit", (0, "sit_wall_seal", "eyes_open_rare"))],
   "He snaps the sign, eyes fully open for the only time; fast push-in.", "Snap in 4 frames; ponytail overshoot.", ["speed lines"], ["whoosh", "clap"]),
 S("S37", 5, 10, 0.75, "motel_room", "ORBIT", "complete", C("redjohn.chest", 20, 5, 2.6, 40, orbit=15),
   [dict(c="redjohn", at="room.doorway_in", yaw=180, keys=K((0, "frozen_coat", "frozen_shock")))],
   "Red John frozen mid-step: two white shocked eyes pop open on the black silhouette; reticle lock + COMPLETE.", "Pupils shrink over 6 frames.", ["reticle", "COMPLETE stamp", "sweat drop"], ["stamp thud", "siren starts (crosses the cut)"],
   handoff="CAUSE → EFFECT → S38: police lights outside the same motel at dawn"),
 # ================================================================ C6 · verdict + loop
 S("S38", 6, 11, 1.5, "street", "WIDE-HIGH", "ten years of followers", C("office.lot", 30, 30, 8.0, 28, crane=-1.0),
   [dict(c="redjohn", at="office.lot", yaw=180, keys=K((0, "cuffed_walk_a", "seat_stare"))), dict(c="follower", at="office.lot_b", yaw=180, keys=K((0, "cuffed_walk_a", "nervous")))],
   "Dawn: police cars, lights flashing; Red John and the follower walked out in cuffs.", "Cuffed walk.", ["police lights"], ["siren chirp", "radio"]),
 S("S39", 6, 11, 1.4, "car", "CU", "couldn't save him / from his own shadow", C("redjohn.head", -15, 5, 1.1, 50),
   [dict(c="redjohn", at="car.driver", yaw=0, keys=K((0, "car_seat", "seat_stare")))],
   "In the back of the police car, Red John stares at his own shadow across his lap.", "Eyes lower slowly.", ["window light bars"], ["car door thunk"]),
 S("S40", 6, 11, 1.6, "rooftop", "MS", "shikamaru answers the question", C("shika.head", 20, 45, 2.0, 40, push=0.05),
   [SH_("roof.lie", (0, "lie_clouds", "default_bored"), (8, "lie_yawn_stretch", "yawn"), (34, "lie_clouds", "default_bored"))],
   "Back on the roof: a huge yawn and stretch; tears in the eye corners.", "Arms lead the stretch; collapse back with a small bounce.", ["tears", "clouds"], ["yawn", "birds"]),
 S("S41", 6, 11, 1.2, "rooftop", "ECU", "with a yawn", C("shika.eyes", 0, 70, 1.05, 85, push=0.04),
   [SH_("roof.lie", (0, "lie_clouds", "default_bored"), (16, "lie_clouds", "eyes_closed"))],
   "Loop: the same ECU as S01, eyes closing; cuts straight back into 'Could Shikamaru…'.", "Lids close over 14 frames; match S01's camera.", [], ["wind (crossfades into S01)"],
   handoff="LOOP → S01"),
]

LINES = {i + 1: l for i, l in enumerate(open(os.path.join(ROOT, "..", "..", "public", "lps01", "script.txt")).read().strip().split("\n"))}

if __name__ == "__main__":
    t = 0.0
    for s in SHOTS:
        s["t"] = [round(t, 2), round(t + s["dur"], 2)]
        t += s["dur"]
    json.dump(dict(fps=FPS, title="Could Shikamaru Catch Red John?", resolution=[1080, 1920], shots=SHOTS),
              open(os.path.join(ROOT, "ep01v2_storyboard.json"), "w"), indent=1, ensure_ascii=False)
    md = ["# LPS-EP01 v2 · \"Could Shikamaru Catch Red John?\" · storyboard (six linked clips)", "",
          f"{len(SHOTS)} shots · 6 clips · {FPS} fps · 1080×1920. Generated from `blender/lps/ep01v2_storyboard_src.py`.", ""]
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
    open(os.path.join(ROOT, "..", "..", "docs", "lps", "13-ep01v2-storyboard.md"), "w").write("\n".join(md) + "\n")
    print(len(SHOTS), "shots,", round(t, 1), "s target")
