"""Scaffold a new LPS-style episode from the EP01 v2 template (any script).

    python3 scripts/lps_new_episode.py 03 "Could Saitama Win a Chess Tournament?"

Creates:
  public/lpsNN/script.txt                 one narration line per row (write your script here)
  blender/lps/epNN_storyboard_src.py      storyboard source (S() rows, clips + handoffs) from the template
  src/LpsEpNN/                            composition (Episode, sets, overlays) copied from src/LpsEp01
  and registers <Composition id="LpsEpNN"> in src/Root.tsx.
Then follow docs/lps/kit/RECIPES.md §9 (VO -> timing -> QA -> render -> sound).
"""
import os, re, shutil, sys

nn, title = sys.argv[1], sys.argv[2]
NN = nn.zfill(2)
pub, src, sbs = f"public/lps{NN}", f"src/LpsEp{NN}", f"blender/lps/ep{NN}_storyboard_src.py"
assert not os.path.exists(src), f"{src} already exists"
os.makedirs(pub, exist_ok=True)
if not os.path.exists(f"{pub}/script.txt"):
    open(f"{pub}/script.txt", "w").write(
        f"{title}\n"
        "Villain, from Show, has done X for Y years, because Z.\n"
        "Hero has one superlative, and does one concrete thing, like you doing something relatable.\n"
        "His tool does A, but only works when B.\n"
        "So he sets the bait.\n"
        "That night, the trap is one concrete image.\n"
        "But the twist starts here, and the villain's strength turns on him.\n"
        "One small action, and the chain reaction continues.\n"
        "The villain always does V, so he walks into it himself.\n"
        "The lock: a short punch line.\n"
        "Verdict line that runs straight back into the question\n")
shutil.copytree("src/LpsEp01", src)
for fn in os.listdir(src):
    p = os.path.join(src, fn)
    s = open(p).read()
    s = s.replace("LpsEp01", f"LpsEp{NN}").replace("LPS01", f"LPS{NN}").replace("lps01", f"lps{NN}")
    open(p, "w").write(s)
# storyboard template: keep the helpers, replace the shots with a 3-shot example to edit
t = open("blender/lps/ep01v2_storyboard_src.py").read()
a, b = t.index("SHOTS = ["), t.index("\nLINES = ")
example = '''SHOTS = [
 # ================================================================ C1 · hook (one row per shot; see docs/lps/kit/RECIPES.md §3)
 S("S01", 1, 1, 1.3, "rooftop", "ECU", "first words", C("shika.eyes", 0, 70, 1.05, 85, push=0.05),
   [SH_("roof.lie", (0, "lie_clouds", "eyes_closed"), (10, "lie_clouds", "default_bored"))],
   "What we see.", "How the body moves (frames).", ["effects"], ["sounds: whoosh, click, ping ..."]),
 S("S02", 1, 1, 1.3, "darkroom", "WIDE-LOW", "next words", C("darkroom.wall", 0, -6, 3.6, 28, push=0.08),
   [dict(c="redjohn", at="darkroom.wall_front", yaw=180, keys=K((0, "stand_coat", "hidden_face")))],
   "What we see.", "Motion.", [], ["rumble"], handoff="MATCH CUT / CONTINUED ACTION / CAUSE -> EFFECT into the next clip"),
]
'''
t = t[:a] + example + t[b:]
t = t.replace('"public", "lps01", "script.txt"', f'"public", "lps{NN}", "script.txt"')
t = t.replace("ep01v2_storyboard.json", f"ep{NN}_storyboard.json").replace("13-ep01v2-storyboard.md", f"ep{NN}-storyboard.md")
t = t.replace('title="Could Shikamaru Catch Red John?"', f"title={title!r}")
open(sbs, "w").write(t)
# register the composition
r = open("src/Root.tsx").read()
imp = f'import {{ LpsEp{NN}, LPS{NN}_DURATION, LPS{NN}_FPS, lps{NN}Schema }} from "./LpsEp{NN}/Episode";'
if imp not in r:
    r = r.replace('import { LpsEp01, LPS01_DURATION, LPS01_FPS, lps01Schema } from "./LpsEp01/Episode";', 'import { LpsEp01, LPS01_DURATION, LPS01_FPS, lps01Schema } from "./LpsEp01/Episode";\n' + imp)
    r = r.replace('        <Composition id="LpsEp01"', f'        <Composition id="LpsEp{NN}" component={{LpsEp{NN}}} durationInFrames={{LPS{NN}_DURATION}} fps={{LPS{NN}_FPS}} width={{1080}} height={{1920}} schema={{lps{NN}Schema}} defaultProps={{{{ audioFile: "lps{NN}/voice.mp3" }}}} />\n        <Composition id="LpsEp01"')
    open("src/Root.tsx", "w").write(r)
print(f"scaffolded: {pub}/script.txt, {sbs}, {src}/ (registered LpsEp{NN}). Next: write the script, then RECIPES.md §9.")
