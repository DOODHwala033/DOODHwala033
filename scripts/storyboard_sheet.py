#!/usr/bin/env python3
"""Storyboard sheet: one key frame per shot from the final mp4, labelled with shot id, frames and VO cue."""
import subprocess, sys, os
from PIL import Image, ImageDraw, ImageFont

mp4, out = sys.argv[1], sys.argv[2]
SHOTS = [("1A-C", 0, 240, "Cold open: born a Jedi"), ("2A", 240, 300, "Tilt up, ship streak"),
         ("2B", 300, 384, "Dustfall landing"), ("2C", 384, 528, "Three parries"),
         ("2D", 528, 624, "The kid's eye"), ("3A", 624, 696, "Galaxy cracks"),
         ("3B", 696, 828, "The front"), ("4A", 828, 960, "Ashfall standoff"),
         ("4B", 960, 1032, "The hilt falls"), ("4C", 1032, 1236, "The choice"),
         ("5A", 1236, 1332, "Your apprentice"), ("5B", 1332, 1392, "The stone fails"),
         ("5C", 1392, 1524, "The gift"), ("6A", 1524, 1620, "Dawn, age 82"),
         ("6B", 1620, 1788, "Let go"), ("6C", 1788, 1872, "The saber"),
         ("7A", 1872, 2004, "Full circle"), ("7B", 2004, 2088, "Title")]
W, H = 480, 270
tmp = "/tmp/claude-0/s/431586542808/scratchpad/sb"
os.makedirs(tmp, exist_ok=True)
try:
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 16)
except OSError:
    font = ImageFont.load_default()
cols = 3
rows = (len(SHOTS) + cols - 1) // cols
sheet = Image.new("RGB", (cols * W, rows * (H + 28)), (16, 16, 20))
d = ImageDraw.Draw(sheet)
for i, (k, a, b, name) in enumerate(SHOTS):
    f = a + int((b - a) * (0.4 if k != "7B" else 0.3))
    p = f"{tmp}/{k}.png"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", mp4, "-vf",
                    f"select=eq(n\\,{f}),scale={W}:{H}", "-vframes", "1", p], check=True)
    x, y = (i % cols) * W, (i // cols) * (H + 28)
    sheet.paste(Image.open(p), (x, y))
    d.text((x + 8, y + H + 5), f"{k}  {name}   f{a}-{b-1}  ({a/24:.1f}-{b/24:.1f}s)", fill=(235, 235, 235), font=font)
sheet.save(out)
print(out)
