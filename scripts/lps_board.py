"""One command for the premium storyboard PDF of an LPS episode.

    python3 scripts/lps_board.py 57                 # stills rendered from the composition (before the full render)
    python3 scripts/lps_board.py 57 --from-video out/lps_ep57_final.mp4   # panels taken from the finished video

Needs: src/LpsEpNN/timing.ts, blender/lps/epNN_storyboard.json, blender/lps/epNN_board_meta.json,
public/lpsNN/script.txt and the model sheet out/lpsNN_sheet.png (npx remotion still LpsSheetEpNN out/lpsNN_sheet.png).
Writes out/lpsNN_board/fNNNN.jpg (one frame per shot, at 62% of the shot), out/lps_epNN_storyboard_premium.html
and out/lps_epNN_storyboard_premium.pdf.
"""
import json, os, re, shutil, subprocess, sys, tempfile

nn = sys.argv[1].zfill(2)
video = sys.argv[sys.argv.index("--from-video") + 1] if "--from-video" in sys.argv else None
src, pub, board = f"src/LpsEp{nn}", f"public/lps{nn}", f"out/lps{nn}_board"
sheet, name = f"out/lps{nn}_sheet.png", f"lps_ep{nn}_storyboard_premium"
for need in (f"{src}/timing.ts", f"blender/lps/ep{nn}_storyboard.json", f"blender/lps/ep{nn}_board_meta.json", f"{pub}/script.txt"):
    if not os.path.exists(need):
        sys.exit(f"missing {need}")
tim = open(f"{src}/timing.ts").read()
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", tim).group(1))
frames = [round(a + (b - a) * 0.62) for a, b in SH.values()]
os.makedirs(board, exist_ok=True)
if video:
    sel = "+".join(f"eq(n\\,{f})" for f in frames)
    tmp = tempfile.mkdtemp()
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", video, "-vf", f"select='{sel}',scale=432:768",
                    "-vsync", "0", "-q:v", "3", os.path.join(tmp, "f_%03d.jpg")], check=True)
    for i, f in enumerate(frames):
        shutil.move(os.path.join(tmp, f"f_{i + 1:03d}.jpg"), f"{board}/f{f:04d}.jpg")
else:
    subprocess.run(["node", "scripts/stills.mjs", f"LpsEp{nn}", ",".join(map(str, frames)), board], check=True)
if not os.path.exists(sheet):
    print(f"note: {sheet} missing; rendering the model sheet")
    box = os.path.exists("/tmp/br.txt")  # the cloud container: no GPU, a pre-installed Chromium
    gl = os.environ.get("REMOTION_GL") or ("swangle" if box else "angle")
    br = os.environ.get("REMOTION_BROWSER") or (open("/tmp/br.txt").read().strip() if box else "")
    subprocess.run(["npx", "remotion", "still", f"LpsSheetEp{nn}", sheet, f"--gl={gl}"] + ([f"--browser-executable={br}"] if br else []), check=True)
subprocess.run([sys.executable, "blender/lps/storyboard_premium.py", f"ep{nn}_storyboard.json", f"ep{nn}_board_meta.json",
                src, pub, board, sheet, name], check=True)
subprocess.run(["node", "scripts/html2pdf.cjs", f"out/{name}.html", f"out/{name}.pdf", "--css-page"], check=True)
print(f"out/{name}.pdf")
