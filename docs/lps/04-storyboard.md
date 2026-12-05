# LPS-EP01 · "Could Shikamaru Catch Red John?" · storyboard

43 shots · 63.0 s · 30 fps · 1080×1920 · average shot 1.47 s (the channel averages 1.43 s).

Generated from `blender/lps/storyboard_src.py` (edit there, then re-run). `blender/lps/storyboard.json` is the same data for the Blender scripts.

Camera notes: az = degrees around the subject (0 = in front), el = degrees up, lens in mm; push = fraction of distance closed during the shot; orbit = degrees added; crane = metres up/down. Animation keys are frame numbers inside the shot.


## L1 · “Could Shikamaru from Naruto catch Red John?”

### S01 · 0.00–1.10 s · frames 0–33 · rooftop · ECU

- **Caption:** could shikamaru
- **Picture:** Shikamaru's eyes open lazily to his 55% half-lid; clouds slide across the reflection in his pupils.
- **Camera:** 85 mm on `shika.eyes`, az 0°, el 75°, 0.55 m · move: push 0.06
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (eyes_closed) → f8 lie_clouds (default_bored)
- **Body mechanics:** Lids open in 8 frames, ease-out; one slow look left->centre (pupils lead, head follows 3 frames later by 4 deg).
- **Effects:** cloud shadows sweep across the face (animated gobo); caption at mid-screen
- **Sound:** wind on a rooftop; single soft synth note

### S02 · 1.10–2.60 s · frames 33–78 · cbi · WIDE-LOW

- **Caption:** catch red john?
- **Picture:** The red smiley face on the evidence wall drips. Red John's silhouette stands in the backlit doorway, face hidden by the cap brim.
- **Camera:** 28 mm on `cbi.evidence_wall`, az 0°, el -8°, 4.0 m · move: push 0.1
- **Animation keys:** **redjohn** @ cbi.doorway: f0 stand_coat (hidden_face)
- **Body mechanics:** He doesn't move except one slow 8 deg head tilt (frames 10-40): stillness = menace.
- **Effects:** ゴゴゴ text right side, jitter 1 px/frame; drip: 3 shape-key drips grow 0->1 over the shot; door backlight, volumetric haze
- **Sound:** low rumble; drip


## L2 · “Red John has escaped the police for over ten years, because his followers are everywhere, even inside the CBI.”

### S03 · 2.60–4.20 s · frames 78–126 · cbi · WIDE-HIGH

- **Caption:** red john / has escaped
- **Picture:** Busy CBI bullpen; a thick file with an UNSOLVED stamp lands on the centre desk (dropped by an agent).
- **Camera:** 24 mm on `cbi.center`, az 35°, el 55°, 9.0 m · move: crane -1.5, orbit 8
- **Animation keys:** **agentA** @ cbi.desk2: f0 sit_desk_type (neutral); **agentB** @ cbi.desk5: f0 sit_desk_phone (neutral)
- **Body mechanics:** File drop: falls 0.4 m in 6 frames, 2-frame squash on contact, papers fan 4 frames later (overlap).
- **Effects:** UNSOLVED red stamp decal pops 1.3->1.0
- **Sound:** office murmur; paper slap

### S04 · 4.20–5.60 s · frames 126–168 · cbi · MCU

- **Caption:** for over ten years
- **Picture:** Wall calendar pages tear off one after another, faster and faster (10 pages); the year counter overlay rolls 1..10.
- **Camera:** 50 mm on `cbi.calendar`, az 0°, el 0°, 1.2 m · move: locked
- **Animation keys:** —
- **Body mechanics:** Each page flips on a hinge (rotation X 0->-170 deg in 3 frames) then falls with a tumble; interval shrinks 6->2 frames.
- **Effects:** '10 YEARS' counter, yellow with black outline
- **Sound:** page rips accelerating; clock ticks

### S05 · 5.60–7.20 s · frames 168–216 · cbi · MS

- **Caption:** his followers / are everywhere
- **Picture:** An agent looks at his phone and smiles; the wallpaper is a tiny red smiley.
- **Camera:** 40 mm on `agentA.head`, az 30°, el 5°, 2.2 m · move: orbit 15
- **Animation keys:** **agentA** @ cbi.desk2: f0 sit_desk_phone (neutral) → f16 sit_desk_phone (calm_smile)
- **Body mechanics:** Smile spreads slowly (12 frames), shoulders drop 1 cm (relaxed); eyes flick to the side once to check nobody saw (frames 30-38).
- **Effects:** phone screen emissive, smiley wallpaper
- **Sound:** phone buzz

### S06 · 7.20–8.40 s · frames 216–252 · cbi · CU

- **Caption:** —
- **Picture:** Close on hands: an agent slips a file into a drawer and closes it with his knee.
- **Camera:** 50 mm on `cbi.desk5_drawer`, az -40°, el 25°, 0.8 m · move: push 0.05
- **Animation keys:** **agentB** @ cbi.desk5: f0 sit_desk_slip_file (nervous)
- **Body mechanics:** Hand slides file in 8 frames; knee bump closes drawer (anticipation: knee pulls back 3 frames first).
- **Effects:** blue sweat drop slides down the temple
- **Sound:** drawer thunk

### S07 · 8.40–9.80 s · frames 252–294 · cbi · TOP-DOWN

- **Caption:** even inside / the cbi
- **Picture:** Top-down over the bullpen: red reticle rings snap onto four agents one after another.
- **Camera:** 30 mm on `cbi.center`, az 0°, el 89°, 11.0 m · move: orbit -10
- **Animation keys:** **agentA** @ cbi.desk2: f0 sit_desk_type (neutral); **agentB** @ cbi.desk5: f0 sit_desk_type (neutral)
- **Body mechanics:** Agents keep working (loop typing, 12-frame cycle) — they don't know they're marked.
- **Effects:** red target reticles x4, pop-in with overshoot, 6 frames apart
- **Sound:** 4 rising digital blips


## L3 · “Shikamaru has an IQ over two hundred, and he solves cases lying on a roof, like you pretending to study.”

### S08 · 9.80–11.40 s · frames 294–342 · rooftop · WIDE-LOW

- **Caption:** shikamaru
- **Picture:** Wide from his feet: Shikamaru on his back, hands behind head, one knee up; big clouds drift over the city.
- **Camera:** 24 mm on `shika.hips`, az 0°, el 10°, 3.2 m · move: pan 10
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (default_bored)
- **Body mechanics:** Breathing: chest scale 1.00->1.02, 90-frame cycle. Raised knee sways 3 deg (idle). Toes wiggle once.
- **Effects:** clouds move 0.3 m/s; laundry line flaps in the background
- **Sound:** birds; distant city

### S09 · 11.40–12.80 s · frames 342–384 · rooftop · CU

- **Caption:** iq over / two hundred
- **Picture:** Close on his face; a hologram of spinning shogi-piece gears appears above his head. His pupils track one cloud.
- **Camera:** 50 mm on `shika.head`, az 25°, el 60°, 0.9 m · move: push 0.07
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (default_bored)
- **Body mechanics:** Pupils drift right over 30 frames; no head move. One slow blink at frame 28.
- **Effects:** 'IQ 200+' yellow pop sticker; translucent cyan gear/shogi hologram, rotating 20 deg/s
- **Sound:** sparkle

### S10 · 12.80–14.40 s · frames 384–432 · rooftop · TOP-DOWN

- **Caption:** lying on a roof
- **Picture:** Top-down: case files spread around him. Wind lifts one page; without looking, his hand snaps up and catches it, then drops back.
- **Camera:** 35 mm on `shika.chest`, az 0°, el 89°, 3.6 m · move: orbit 20
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (default_bored) → f18 lie_catch_paper (default_bored) → f34 lie_clouds (default_bored)
- **Body mechanics:** Arm: 3-frame anticipation (elbow dips), 4-frame snap up, hold 6, 10-frame ease back. Head and eyes do NOT move (the joke).
- **Effects:** page flies on a noise path; small whoosh lines
- **Sound:** paper flutter; catch slap

### S11 · 14.40–16.60 s · frames 432–498 · student · MS

- **Caption:** like you / pretending to study
- **Picture:** A student at a desk, textbook up, phone hidden inside it, wearing Shikamaru's exact bored face.
- **Camera:** 50 mm on `student.head`, az 15°, el 10°, 1.6 m · move: push 0.08
- **Animation keys:** **student** @ student.chair: f0 student_desk (default_bored) → f40 student_desk (smirk)
- **Body mechanics:** Thumb scrolls the phone in a 10-frame loop; at frame 40 he hears something, snaps the book shut (3 frames) and fakes reading.
- **Effects:** phone glow on the face; '!' pop at frame 40
- **Sound:** scroll ticks; book snap


## L4 · “His shadow freezes anyone it touches, but only where there's light.”

### S12 · 16.60–18.20 s · frames 498–546 · rooftop · LOW-MS

- **Caption:** his shadow / freezes anyone
- **Picture:** Standing, he snaps into the rat hand sign; his shadow on the roof stretches forward like spilled ink.
- **Camera:** 28 mm on `shika.chest`, az 20°, el -12°, 2.4 m · move: locked
- **Animation keys:** **shika** @ roof_stand: f0 hands_in_pockets_slouch (default_bored) → f6 seal_rat (default_bored)
- **Body mechanics:** Hands leave pockets 3 frames, sign locks on frame 6 (snap) with a 2-frame overshoot of the elbows. Weight stays on the back leg.
- **Effects:** shadow-stretch decal: black plane scaling along Y 1->6 m over 30 frames, wavy edge
- **Sound:** hand clap; ink slide

### S13 · 18.20–19.40 s · frames 546–582 · rooftop · GROUND

- **Caption:** it touches
- **Picture:** The ink shadow reaches a pigeon's shadow; the pigeon freezes mid-hop in the air.
- **Camera:** 50 mm on `roof.pigeon`, az 90°, el 2°, 1.0 m · move: locked
- **Animation keys:** **pigeon** @ roof.pigeon: f0 pigeon_hop → f12 pigeon_frozen
- **Body mechanics:** Hop arc stops dead at the apex (frame 12); feathers keep a 2-frame jitter (it's trying).
- **Effects:** shadow contact flash (black ring); '!' over the pigeon
- **Sound:** coo cut off; tiny click

### S14 · 19.40–21.00 s · frames 582–630 · rooftop · MS

- **Caption:** only where / there's light
- **Picture:** A cloud covers the sun; every shadow fades. The pigeon flutters away. Shikamaru drops the sign: 'what a drag'.
- **Camera:** 40 mm on `shika.head`, az -20°, el 5°, 2.0 m · move: push 0.05
- **Animation keys:** **shika** @ roof_stand: f0 seal_rat (default_bored) → f24 hands_in_pockets_slouch (tch)
- **Body mechanics:** Light dims over 10 frames (sun strength 4->0.6). Shoulders slump 3 cm on frame 24, head drops 6 deg, slow exhale.
- **Effects:** cloud shadow sweeps the roof
- **Sound:** pigeon flap; sigh


## L5 · “So he goes on live TV and calls Red John a boring copycat.”

### S15 · 21.00–22.60 s · frames 630–678 · studio · MS

- **Caption:** live tv
- **Picture:** TV studio: Shikamaru slouched in the guest chair, legs crossed, under hot studio lights; the anchor leans in.
- **Camera:** 35 mm on `shika.chest`, az 30°, el 5°, 2.8 m · move: push 0.08
- **Animation keys:** **shika** @ studio.guest: f0 guest_chair_slouch (default_bored); **anchor** @ studio.host: f0 anchor_sit (neutral)
- **Body mechanics:** Anchor leans 10 deg forward (eager); Shikamaru doesn't change pose, only his foot bobs (8-frame cycle).
- **Effects:** 'LIVE' bug top-left on the LED wall
- **Sound:** studio hum; audience murmur

### S16 · 22.60–24.00 s · frames 678–720 · studio · CU

- **Caption:** a boring copycat
- **Picture:** Close: he says it flatly, then a tiny smirk.
- **Camera:** 85 mm on `shika.head`, az 10°, el 0°, 0.8 m · move: push 0.05
- **Animation keys:** **shika** @ studio.guest: f0 guest_chair_slouch (default_bored) → f10 guest_chair_slouch (smirk)
- **Body mechanics:** Lip-sync to 'boring copycat'; smirk on frame 10 lifts one mouth corner only; eyes stay bored.
- **Effects:** 'COPYCAT' stamp decal slams in 1.4->1.0, 2-frame shake
- **Sound:** stamp thud; audience 'ooh'

### S17 · 24.00–25.60 s · frames 720–768 · darkroom · CU

- **Caption:** —
- **Picture:** A dark room lit only by a TV showing the broadcast. A gloved hand tightens on the armrest; the teacup on the side table cracks.
- **Camera:** 85 mm on `redjohn.hand_r`, az 60°, el 20°, 1.0 m · move: push 0.1
- **Animation keys:** **redjohn** @ darkroom.chair: f0 sit_armchair_grip (hidden_face)
- **Body mechanics:** Fingers curl over 12 frames (tendons: each finger 2 frames after the previous); cup crack at frame 30.
- **Effects:** ゴゴゴ; anger vein pulse x2; crack decal on the cup
- **Sound:** TV audio muffled; ceramic crack


## L6 · “That night, he waits in a motel room, every light off except one bulb above the door.”

### S18 · 25.60–27.00 s · frames 768–810 · motel_ext · WIDE

- **Caption:** that night
- **Picture:** Motel exterior at night, rain, the neon MOTEL sign flickers; room 7's window goes dark.
- **Camera:** 24 mm on `motel.door7`, az 0°, el 6°, 12.0 m · move: locked
- **Animation keys:** —
- **Body mechanics:** n/a (environment). Neon flicker: off frames 9-11 and 24.
- **Effects:** rain particles; puddle ripples; neon emission flicker
- **Sound:** rain; neon buzz

### S19 · 27.00–28.60 s · frames 810–858 · motel_room · MS

- **Caption:** every light off
- **Picture:** He clicks off the bedside lamp and settles on the bed edge, elbows on knees, in the dark.
- **Camera:** 35 mm on `shika.chest`, az 35°, el 10°, 2.6 m · move: push 0.06
- **Animation keys:** **shika** @ room.bed_edge: f0 reach_lamp (default_bored) → f10 sit_bed_edge (default_bored)
- **Body mechanics:** Reach: 4-frame reach, click on frame 4, arm returns over 6 frames; settling = hips drop 2 cm with a 4-frame bounce.
- **Effects:** lamp light 1->0 on frame 4
- **Sound:** switch click

### S20 · 28.60–30.20 s · frames 858–906 · motel_room · LOW

- **Caption:** except one bulb
- **Picture:** Low angle up at one bare bulb above the door, gently swinging; a hard light cone on the floor.
- **Camera:** 24 mm on `room.bulb`, az 0°, el -55°, 1.8 m · move: locked
- **Animation keys:** —
- **Body mechanics:** Bulb pendulum: ±6 deg, 60-frame period, damped.
- **Effects:** volumetric cone (World volume scatter 0.02); dust motes
- **Sound:** bulb hum

### S21 · 30.20–31.80 s · frames 906–954 · motel_room · TOP-DOWN

- **Caption:** —
- **Picture:** Top-down: his shadow on the carpet points toward the door. He slides one foot 2 cm to line it up perfectly.
- **Camera:** 35 mm on `room.floor_mid`, az 0°, el 89°, 4.2 m · move: locked
- **Animation keys:** **shika** @ room.bed_edge: f0 sit_bed_edge (default_bored) → f16 sit_bed_edge_footslide (default_bored)
- **Body mechanics:** Foot slide 8 frames, ease-in-out; nothing else moves.
- **Effects:** dotted line overlay from his shadow to the door (fades in)
- **Sound:** carpet scuff


## L7 · “The door opens, and the intruder's shadow stretches straight into Shikamaru's.”

### S22 · 31.80–33.00 s · frames 954–990 · motel_room · ECU

- **Caption:** the door opens
- **Picture:** The door handle turns slowly.
- **Camera:** 85 mm on `room.door_handle`, az -20°, el 0°, 0.45 m · move: locked
- **Animation keys:** —
- **Body mechanics:** Handle rotates 0->-35 deg in 20 frames with a 2-frame hitch halfway.
- **Effects:** —
- **Sound:** handle creak; rain louder as the door cracks

### S23 · 33.00–34.60 s · frames 990–1038 · motel_room · LOW-WIDE

- **Caption:** the intruder
- **Picture:** A hooded intruder in a white smiley mask steps in under the bulb, knife low.
- **Camera:** 28 mm on `follower.chest`, az 10°, el -15°, 3.0 m · move: locked
- **Animation keys:** **follower** @ room.doorway: f0 sneak_a (masked) → f18 sneak_b (masked) → f36 sneak_a (masked)
- **Body mechanics:** Sneak walk: crouched, knees 35 deg, contact-passing every 18 frames, heel-toe roll, shoulders counter-rotate 6 deg.
- **Effects:** rain streaks in the doorway
- **Sound:** wet footstep; door swing

### S24 · 34.60–36.40 s · frames 1038–1092 · motel_room · TOP-DOWN

- **Caption:** straight into / shikamaru's
- **Picture:** Top-down: the bulb throws the intruder's shadow long across the floor; it touches Shikamaru's shadow. Ink connects.
- **Camera:** 35 mm on `room.floor_mid`, az 0°, el 89°, 4.6 m · move: push 0.05
- **Animation keys:** **follower** @ room.step_in: f0 sneak_b (masked); **shika** @ room.bed_edge: f0 sit_bed_edge (default_bored) → f34 seal_rat (default_bored)
- **Body mechanics:** Shadow contact on frame 30; Shikamaru's sign snaps on 34 (reaction lag 4 frames).
- **Effects:** ink-link flash where shadows meet (black ring + white spark); screen micro-shake 3 frames
- **Sound:** deep 'click' thump


## L8 · “He freezes mid-step, knife raised, but under the mask, it's just a follower.”

### S25 · 36.40–37.60 s · frames 1092–1128 · motel_room · ORBIT

- **Caption:** freezes mid-step
- **Picture:** Bullet-time orbit around the frozen intruder: one foot in the air, knife raised.
- **Camera:** 35 mm on `follower.chest`, az -30°, el 5°, 2.4 m · move: orbit 25
- **Animation keys:** **follower** @ room.step_in: f0 frozen_step (masked)
- **Body mechanics:** Fully frozen except a 1-frame tremble every 6 frames in the hands (fighting it). Hood string mid-swing, frozen.
- **Effects:** slight desaturation 20%
- **Sound:** heartbeat; low drone

### S26 · 37.60–38.80 s · frames 1128–1164 · motel_room · 2-SHOT

- **Caption:** knife raised
- **Picture:** Profile two-shot: Shikamaru stands up slowly; the intruder stands up straight in perfect sync, like a puppet.
- **Camera:** 35 mm on `room.floor_mid`, az 90°, el 8°, 3.4 m · move: locked
- **Animation keys:** **shika** @ room.bed_edge: f0 seal_rat (default_bored) → f12 stand_seal (default_bored); **follower** @ room.step_in: f0 frozen_step (masked) → f12 stand_seal_mirror (masked)
- **Body mechanics:** Both rise over 14 frames; follower uses STEPPED keys every 2 frames (jerky = controlled).
- **Effects:** faint ink tether line between their feet
- **Sound:** fabric rustle

### S27 · 38.80–40.20 s · frames 1164–1206 · motel_room · OTS

- **Caption:** under the mask
- **Picture:** Over Shikamaru's shoulder: he lifts a hand to his own face as if pulling off a mask; the intruder copies it and pulls his mask off.
- **Camera:** 50 mm on `follower.head`, az 160°, el 10°, 1.6 m · move: locked
- **Animation keys:** **shika** @ room.bed_edge_stand: f0 stand_seal (default_bored) → f8 unmask_reach (default_bored); **follower** @ room.step_in: f0 stand_seal_mirror (masked) → f8 unmask_reach (masked) → f28 unmask_pull (nervous)
- **Body mechanics:** Mask peels: hinge at the chin, rotates up 0->110 deg over 6 frames, then the arm drops it (falls 0.9 m, bounces once).
- **Effects:** —
- **Sound:** mask clatter

### S28 · 40.20–41.60 s · frames 1206–1248 · motel_room · CU

- **Caption:** just a follower
- **Picture:** Reveal: a sweaty nobody, not Red John. Cut-in to Shikamaru: 'tch'.
- **Camera:** 50 mm on `follower.head`, az 5°, el 0°, 0.9 m · move: push 0.08
- **Animation keys:** **follower** @ room.step_in: f0 unmask_pull (nervous)
- **Body mechanics:** Follower's eyes dart L-R-L (4 frames each) — the only thing he can move.
- **Effects:** '?' over the follower; sweat drops x2
- **Sound:** comic sting (low)


## L9 · “Shikamaru twitches his thumb, and the follower paints a smiley face and texts his boss: "It's done."”

### S29 · 41.60–43.00 s · frames 1248–1290 · motel_room · MACRO

- **Caption:** twitches his thumb
- **Picture:** Macro: his thumb twitches once.
- **Camera:** 85 mm on `shika.hand_r`, az 20°, el 10°, 0.35 m · move: locked
- **Animation keys:** **shika** @ room.bed_edge_stand: f0 stand_seal (default_bored) → f12 thumb_twitch (default_bored)
- **Body mechanics:** Thumb flexes 25 deg in 3 frames, back in 5. That's all.
- **Effects:** tiny ink ripple from the thumb
- **Sound:** tiny click

### S30 · 43.00–44.60 s · frames 1290–1338 · motel_room · MS

- **Caption:** paints a smiley face
- **Picture:** The follower paints a red smiley on the wall with puppet strokes — matching Shikamaru's lazy brush motions in the air.
- **Camera:** 35 mm on `follower.chest`, az 40°, el 5°, 2.4 m · move: orbit -10
- **Animation keys:** **follower** @ room.wall_paint: f0 paint_brush_a (nervous) → f12 paint_brush_b (nervous) → f24 paint_brush_a (nervous) → f36 paint_brush_b (nervous)
- **Body mechanics:** Stroke = shoulder leads, elbow 2 frames later, wrist 2 frames after (drag/overlap). 12-frame strokes.
- **Effects:** smiley paint reveals stroke by stroke (shape-key or mask wipe); drips grow
- **Sound:** brush strokes

### S31 · 44.60–46.20 s · frames 1338–1386 · motel_room · INSERT

- **Caption:** texts his boss / 'it's done'
- **Picture:** Phone insert: the photo of the smiley attaches; the thumb types 'it's done'; SEND.
- **Camera:** 50 mm on `follower.phone`, az 0°, el 70°, 0.4 m · move: locked
- **Animation keys:** **follower** @ room.wall_paint: f0 phone_type (nervous)
- **Body mechanics:** Thumb taps every 3 frames; screen UI animates (texture swap per frame group).
- **Effects:** typed text with a blinking cursor; 'sent' whoosh
- **Sound:** keyboard taps; send swoosh

### S32 · 46.20–48.00 s · frames 1386–1440 · darkroom · MCU

- **Caption:** —
- **Picture:** Red John's phone lights up on the side table; he picks it up; the smiley photo glows on his faceless black silhouette.
- **Camera:** 50 mm on `darkroom.table`, az 30°, el 30°, 1.2 m · move: push 0.08
- **Animation keys:** **redjohn** @ darkroom.chair: f0 sit_armchair_grip (hidden_face) → f14 sit_phone_look (hidden_face)
- **Body mechanics:** Reach is slow and precise: wrist-only rotation at the end; head tilts 10 deg toward the screen (he likes it).
- **Effects:** phone light on the face; ゴゴゴ faint
- **Sound:** text chime; soft exhale


## L10 · “Red John always comes back to admire his work. At sunrise, he opens the door, with the sun right behind him.”

### S33 · 48.00–49.60 s · frames 1440–1488 · cbi · MS

- **Caption:** always comes back
- **Picture:** Memory flash (sepia grade): Red John standing before an old painted smiley, head tilted, admiring it.
- **Camera:** 40 mm on `cbi.evidence_wall`, az -25°, el 5°, 2.4 m · move: orbit 12
- **Animation keys:** **redjohn** @ cbi.wall_front: f0 admire_tilt (hidden_face)
- **Body mechanics:** Hands clasped behind his back; weight rocks heel-toe once (40 frames).
- **Effects:** sepia + film grain + vignette for the flashback
- **Sound:** music box note

### S34 · 49.60–51.00 s · frames 1488–1530 · motel_ext · WIDE

- **Caption:** at sunrise
- **Picture:** Dawn: orange sky, sun low behind him; Red John walks across the wet lot toward room 7, coat swaying.
- **Camera:** 24 mm on `motel.door7`, az 20°, el 4°, 14.0 m · move: crane 0.8
- **Animation keys:** **redjohn** @ motel.lot: f0 walk_a (hidden_face) → f16 walk_b (hidden_face) → f32 walk_a (hidden_face)
- **Body mechanics:** Walk 16 frames per step, small stride 0.55 m; coat skirt lags hips by 3 frames (rotate + slight scale).
- **Effects:** sun glare; long shadow ahead of him; puddle reflections
- **Sound:** birds; footsteps on wet asphalt

### S35 · 51.00–52.40 s · frames 1530–1572 · motel_room · MS

- **Caption:** —
- **Picture:** Inside: Shikamaru sits against the wall in the corner, seemingly asleep; the follower still frozen. He opens ONE eye.
- **Camera:** 40 mm on `shika.head`, az 30°, el 5°, 1.8 m · move: locked
- **Animation keys:** **shika** @ room.wall_sit: f0 sit_wall_lean (eyes_closed) → f20 sit_wall_lean (sleepy_one_eye); **follower** @ room.wall_paint: f0 stand_seal_mirror (nervous)
- **Body mechanics:** One lid opens 100->40% in 6 frames on frame 20; nothing else.
- **Effects:** dawn light leaking under the door
- **Sound:** footsteps outside, approaching

### S36 · 52.40–54.00 s · frames 1572–1620 · motel_room · LOW-WIDE

- **Caption:** the sun / right behind him
- **Picture:** The door swings open: blinding sunrise behind Red John in the doorway; a huge long shadow stretches into the room.
- **Camera:** 24 mm on `room.doorway`, az 0°, el -10°, 3.4 m · move: locked
- **Animation keys:** **redjohn** @ room.doorway: f0 door_open_step (hidden_face)
- **Body mechanics:** Door swing 10 frames with a 1-frame overshoot; he steps in on frame 14 (light step).
- **Effects:** bloom/glare burst on the sun; light shafts
- **Sound:** door creak; music swell

### S37 · 54.00–55.60 s · frames 1620–1668 · motel_room · TOP-DOWN

- **Caption:** —
- **Picture:** Top-down: Red John's long sunrise shadow slides across the floor and touches Shikamaru's.
- **Camera:** 35 mm on `room.floor_mid`, az 0°, el 89°, 5.0 m · move: push 0.06
- **Animation keys:** **redjohn** @ room.doorway_in: f0 stand_coat (hidden_face); **shika** @ room.wall_sit: f0 sit_wall_lean (sleepy_one_eye)
- **Body mechanics:** Contact on frame 30; black ring + white spark.
- **Effects:** ink-link flash; 3-frame shake
- **Sound:** deep click thump; music cut


## L11 · “Shadow Possession: complete.”

### S38 · 55.60–56.80 s · frames 1668–1704 · motel_room · CU

- **Caption:** shadow possession
- **Picture:** Shikamaru snaps the sign, eyes fully open for the only time in the episode; fast push-in.
- **Camera:** 50 mm on `shika.head`, az 0°, el 0°, 1.4 m · move: push 0.45
- **Animation keys:** **shika** @ room.wall_sit: f0 sit_wall_seal (eyes_open_rare)
- **Body mechanics:** Sign snap in 4 frames; hair ponytail overshoots 8 deg and settles (spring, 2 bounces).
- **Effects:** speed lines; wind on the hair
- **Sound:** whoosh; hand clap

### S39 · 56.80–57.80 s · frames 1704–1734 · motel_room · ORBIT

- **Caption:** complete
- **Picture:** Red John frozen mid-step in the doorway, coat mid-swing. The faceless black silhouette suddenly shows two wide white shocked eyes. Red reticle locks on.
- **Camera:** 40 mm on `redjohn.chest`, az 20°, el 5°, 2.6 m · move: orbit 18
- **Animation keys:** **redjohn** @ room.doorway_in: f0 frozen_coat (frozen_shock)
- **Body mechanics:** Fully frozen; pupils shrink 1.0->0.55 over 6 frames (the only motion).
- **Effects:** red reticle lock; 'COMPLETE' stamp; sweat drop
- **Sound:** stamp thud (+3 dB)


## L12 · “Ten years, and Red John got caught by his own shadow. Shikamaru just yawned.”

### S40 · 57.80–59.40 s · frames 1734–1782 · motel_ext · WIDE-HIGH

- **Caption:** ten years
- **Picture:** Morning: police cars in the lot, lights flashing; officers walk Red John and the follower out in cuffs.
- **Camera:** 28 mm on `motel.lot`, az 30°, el 35°, 13.0 m · move: crane -2.0
- **Animation keys:** **redjohn** @ motel.lot: f0 cuffed_walk_a (seat_stare) → f16 cuffed_walk_b (seat_stare); **police1** @ motel.lot_b: f0 walk_a (neutral) → f16 walk_b (neutral)
- **Body mechanics:** Cuffed walk: arms locked behind, shoulders rolled forward, shorter stride 0.45 m.
- **Effects:** red/blue light bar flashing (8-frame alternation)
- **Sound:** siren chirp; radio chatter

### S41 · 59.40–60.80 s · frames 1782–1824 · motel_ext · CU

- **Caption:** caught by / his own shadow
- **Picture:** Red John in the back seat; his own shadow falls across his lap from the window. He stares at it.
- **Camera:** 85 mm on `redjohn.head`, az -15°, el 5°, 0.9 m · move: locked
- **Animation keys:** **redjohn** @ motel.car_back: f0 car_seat (seat_stare)
- **Body mechanics:** Eyes lower slowly 12 frames; no other motion.
- **Effects:** window shadow bars
- **Sound:** car door thunk

### S42 · 60.80–62.20 s · frames 1824–1866 · rooftop · MS

- **Caption:** shikamaru / just yawned
- **Picture:** Back on the roof: Shikamaru stretches into a huge yawn, tears in the eye corners.
- **Camera:** 40 mm on `shika.head`, az 20°, el 45°, 2.0 m · move: push 0.05
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (default_bored) → f6 lie_yawn_stretch (yawn) → f34 lie_clouds (default_bored)
- **Body mechanics:** Yawn: jaw opens over 10 frames, arms stretch up (shoulders lead), hold 8, collapse back over 12 with a small bounce.
- **Effects:** tear dots; cloud drift
- **Sound:** yawn; birds

### S43 · 62.20–63.00 s · frames 1866–1890 · rooftop · ECU

- **Caption:** —
- **Picture:** Loop shot: the same ECU as S01, eyes closing — cuts straight back into S01's eyes opening.
- **Camera:** 85 mm on `shika.eyes`, az 0°, el 75°, 0.55 m · move: push 0.04
- **Animation keys:** **shika** @ lie_spot: f0 lie_clouds (default_bored) → f16 lie_clouds (eyes_closed)
- **Body mechanics:** Lids close over 14 frames, ease-in. Match S01's camera exactly for a seamless loop.
- **Effects:** —
- **Sound:** wind (crossfades into S01)

