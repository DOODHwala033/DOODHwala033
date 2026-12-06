#!/usr/bin/env python3
"""Dense review sheets: every Nth frame, 48 per sheet (8x6 at 240 px), labelled with the absolute frame number.
The by-eye QC pass reads ALL of these (stride 2 for a long film, stride 1 for a short), then opens the
full-size frame_qc sheets at every flag and every suspicious tile.

  python3 scripts/dense_sheets.py out/Film.mp4 --out out/dense --start 240 --stride 2
"""
import argparse, glob, os, subprocess, tempfile
from PIL import Image, ImageDraw

ap = argparse.ArgumentParser()
ap.add_argument("mp4"); ap.add_argument("--out", default="out/dense")
ap.add_argument("--start", type=int, default=0); ap.add_argument("--stride", type=int, default=2)
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
tmp = tempfile.mkdtemp()
subprocess.run(["ffmpeg", "-loglevel", "error", "-i", a.mp4, "-vf", "scale=240:135", "-start_number", "0", f"{tmp}/f%05d.png"], check=True)
fr = sorted(glob.glob(f"{tmp}/f*.png"))[a.start:: a.stride]
cols, w, h, per = 8, 240, 135, 48
for s in range(0, len(fr), per):
    chunk = fr[s: s + per]; rows = (len(chunk) + cols - 1) // cols
    sh = Image.new("RGB", (cols * w, rows * h)); d = ImageDraw.Draw(sh)
    for i, p in enumerate(chunk):
        x, y = (i % cols) * w, (i // cols) * h; sh.paste(Image.open(p), (x, y))
        n = int(os.path.basename(p)[1:6]); d.rectangle([x, y, x + 34, y + 12], fill=(0, 0, 0)); d.text((x + 2, y), f"{n:04d}", fill=(255, 255, 0))
    sh.save(f"{a.out}/d{int(os.path.basename(chunk[0])[1:6]):04d}.png")
print(f"{len(fr)} frames on {(len(fr) + per - 1) // per} sheets in {a.out}")
