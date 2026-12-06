#!/usr/bin/env python3
"""Storyboard sheet from the finished film: one key frame per shot, captioned with id, name, frames, seconds.

  python3 scripts/storyboard_sheet.py out/Film.mp4 shots.json out/storyboard-sheet.png [--fps 24]
shots.json: [{"k": "2A", "name": "Tilt up", "from": 240, "to": 300}, ...]   (to = exclusive)
The key frame is 40 % into the shot (after the move has started, before the exit transition).
"""
import argparse, json, os, subprocess, tempfile
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser()
ap.add_argument("mp4"); ap.add_argument("shots"); ap.add_argument("out"); ap.add_argument("--fps", type=int, default=24)
a = ap.parse_args()
S = json.load(open(a.shots)); W, H, cols = 480, 270, 3; tmp = tempfile.mkdtemp()
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except OSError:
    font = ImageFont.load_default()
rows = (len(S) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W, rows * (H + 28)), (16, 16, 20)); d = ImageDraw.Draw(sheet)
for i, s in enumerate(S):
    f = s["from"] + int((s["to"] - s["from"]) * 0.4); p = f"{tmp}/{i}.png"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", a.mp4, "-vf", f"select=eq(n\\,{f}),scale={W}:{H}", "-vframes", "1", p], check=True)
    x, y = (i % cols) * W, (i // cols) * (H + 28); sheet.paste(Image.open(p), (x, y))
    d.text((x + 8, y + H + 5), f"{s['k']}  {s['name']}   f{s['from']}-{s['to']-1}  ({s['from']/a.fps:.1f}-{s['to']/a.fps:.1f}s)", fill=(235, 235, 235), font=font)
sheet.save(a.out); print(a.out)
