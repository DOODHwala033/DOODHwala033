"""Scaffold a new LPS episode by cloning the latest full template (EP57, the most complete build).

    python3 scripts/lps_new_episode_v2.py 58 "Could X Survive Y?"

Creates (every file is a WORKING clone of EP57 with the ids renamed; you then rewrite the content):
  public/lpsNN/script.txt                  one narration line per row (paste your script here)
  blender/lps/epNN_storyboard_src.py       storyboard source: rewrite SHOTS for your script
  blender/lps/epNN_board_meta.json         premium PDF cover data: title, logline, clips, beats, devices, design
  src/LpsEpNN/{Episode,overlays,setsNN,storyboard,timing}.tsx/ts   the composition
  src/Lps/SheetEpNN.tsx                    the model sheet still
  scripts/lpsNN_audio.py                   the sound mix (rewrite the cue sheet)
  scripts/lpsNN_vo_hinge.py                the suspense-pause pass (rewrite the targets)
and registers LpsEpNN + LpsSheetEpNN in src/Root.tsx. The clone renders EP57's pictures until you rewrite it.
Then follow the lps-episode skill (.agents/skills/lps-episode/SKILL.md).
"""
import os, re, shutil, sys

nn, title = sys.argv[1].zfill(2), sys.argv[2]
T = "57"
T_TITLE = "Could Daredevil Survive SCP-096?"  # the template's title, replaced everywhere in the clones
src, pub = f"src/LpsEp{nn}", f"public/lps{nn}"
assert not os.path.exists(src), f"{src} already exists"


def ren(s: str) -> str:
    s = s.replace(f"LpsEp{T}", f"LpsEp{nn}").replace(f"LPS{T}", f"LPS{nn}").replace(f"lps{T}", f"lps{nn}")
    s = s.replace(f"sets{T}", f"sets{nn}").replace(f"SheetEp{T}", f"SheetEp{nn}").replace(f"SHEET{T}", f"SHEET{nn}")
    s = s.replace(f"ep{T}_", f"ep{nn}_").replace(f"ep{T}-", f"ep{nn}-").replace(f"EP{T}", f"EP{nn}").replace(f"lps_ep{T}", f"lps_ep{nn}")
    return s


def clone(a: str, b: str):
    os.makedirs(os.path.dirname(b) or ".", exist_ok=True)
    open(b, "w").write(ren(open(a).read()).replace(T_TITLE, title).replace(T_TITLE.upper(), title.upper()))
    print("  +", b)


os.makedirs(pub, exist_ok=True)
if not os.path.exists(f"{pub}/script.txt"):
    # the 17-beat EP57 structure (the cloned storyboard references lines 1-17); replace with the user's script
    open(f"{pub}/script.txt", "w").write(title + "\n" + "\n".join([
        "Meet the threat. Three concrete facts. And usually, something reassuring.",
        "The threat's one rule, short.",
        "Even the smallest version of the rule is enough. Once it happens, nothing can stop it.",
        "But the hero has something no one else has. One word.",
        "So when the threat breaks loose, everyone else does one thing. The hero does the opposite.",
        "For the first time, the weakness might be the hero's greatest weapon.",
        "But there's one problem nobody considered. The hero notices everything.",
        "Detail one. Detail two. Detail three.",
        "Then someone makes a mistake. And the threat erupts.",
        "It hits the hero so hard that he drops. His entire world changes.",
        "The threat charges. The hero can barely move.",
        "But then",
        "The payoff: it does something nobody expected. The hero survives without fighting.",
        "But here's where things get terrifying.",
        "The twist that breaks the rule from the other side.",
        "And if that counts, then what happens when he",
    ]) + "\n")
    print("  +", f"{pub}/script.txt  (placeholder: paste your script, one line per row)")
for fn in os.listdir(f"src/LpsEp{T}"):
    clone(f"src/LpsEp{T}/{fn}", f"{src}/{ren(fn)}")
clone(f"src/Lps/SheetEp{T}.tsx", f"src/Lps/SheetEp{nn}.tsx")
clone(f"blender/lps/ep{T}_storyboard_src.py", f"blender/lps/ep{nn}_storyboard_src.py")
clone(f"blender/lps/ep{T}_board_meta.json", f"blender/lps/ep{nn}_board_meta.json")
clone(f"scripts/lps{T}_audio.py", f"scripts/lps{nn}_audio.py")
clone(f"scripts/lps{T}_vo_hinge.py", f"scripts/lps{nn}_vo_hinge.py")
# titles
p = f"blender/lps/ep{nn}_storyboard_src.py"
s = open(p).read()
s = re.sub(r'title="[^"]*"', f"title={title!r}", s)
open(p, "w").write(s)
p = f"blender/lps/ep{nn}_board_meta.json"
s = open(p).read()
s = re.sub(r'"title": "[^"]*"', f'"title": {title!r}'.replace("'", '"'), s, count=1)
open(p, "w").write(s)
# register in Root.tsx (markers in the kit; otherwise next to the template's lines)
r = open("src/Root.tsx").read()
imp = (f'import {{ LpsEp{nn}, LPS{nn}_DURATION, LPS{nn}_FPS, lps{nn}Schema }} from "./LpsEp{nn}/Episode";\n'
       f'import {{ LpsSheetEp{nn}, SHEET{nn}_W, SHEET{nn}_H }} from "./Lps/SheetEp{nn}";\n')
comp = (f'        <Composition id="LpsEp{nn}" component={{LpsEp{nn}}} durationInFrames={{LPS{nn}_DURATION}} fps={{LPS{nn}_FPS}} width={{1080}} height={{1920}} schema={{lps{nn}Schema}} defaultProps={{{{ audioFile: "lps{nn}/mix.mp3", captionStyle: "pop" as const }}}} />\n'
        f'        <Still id="LpsSheetEp{nn}" component={{LpsSheetEp{nn}}} width={{SHEET{nn}_W}} height={{SHEET{nn}_H}} />\n')
if f"./LpsEp{nn}/Episode" not in r:
    if "// @lps:imports" in r:
        r = r.replace("// @lps:imports\n", "// @lps:imports\n" + imp)
    else:
        i = r.index(f'from "./LpsEp{T}/Episode";\n') + len(f'from "./LpsEp{T}/Episode";\n')
        r = r[:i] + imp + r[i:]
    if "{/* @lps:compositions */}" in r:
        r = r.replace("{/* @lps:compositions */}\n", "{/* @lps:compositions */}\n" + comp)
    else:
        i = r.index(f'<Composition id="LpsEp{T}"')
        i = r.rindex("\n", 0, i) + 1
        r = r[:i] + comp + r[i:]
    open("src/Root.tsx", "w").write(r)
    print("  registered LpsEp%s + LpsSheetEp%s in src/Root.tsx" % (nn, nn))
gi = open(".gitignore").read() if os.path.exists(".gitignore") else ""
if f"public/lps{nn}/voice.wav" not in gi:
    open(".gitignore", "a").write(f"public/lps{nn}/voice.wav\n")
print("\nnext: paste the script into", f"{pub}/script.txt", "then follow the lps-episode skill")
