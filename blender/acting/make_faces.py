"""Draw the face-swap textures for the Blender acting test (transparent PNG decals).
python3 blender/acting/make_faces.py  -> blender/acting/faces/*.png"""
import os
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "faces")
os.makedirs(OUT, exist_ok=True)
W = 512
INK = (18, 18, 22, 255)


def base():
    im = Image.new("RGBA", (W, W), (0, 0, 0, 0))
    return im, ImageDraw.Draw(im)


def brow(d, cx, cy, ang, side):
    # thick angled brow: ang>0 = angry (inner end down)
    import math
    L = 70
    dx = math.cos(ang) * L / 2
    dy = math.sin(ang) * L / 2 * side
    d.line([(cx - dx, cy - dy), (cx + dx, cy + dy)], fill=INK, width=18)


def eye(d, cx, cy, lid=0.0, pupil=1.0, gaze=(0, 0), squeeze=False):
    if squeeze:  # squeezed shut: ">" "<" arcs
        d.arc([cx - 40, cy - 20, cx + 40, cy + 30], 200, 340, fill=INK, width=12)
        return
    rx, ry = 40, 46
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=(255, 255, 255, 255), outline=INK, width=9)
    pr = 15 * pupil
    px, py = cx + gaze[0] * 16, cy + 6 + gaze[1] * 14
    d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=INK)
    if pupil > 0.6:
        d.ellipse([px + pr * 0.2, py - pr * 0.7, px + pr * 0.7, py - pr * 0.2], fill=(255, 255, 255, 255))
    if lid > 0:
        y = cy - ry + lid * 2 * ry
        d.rectangle([cx - rx - 6, cy - ry - 8, cx + rx + 6, y], fill=(0, 0, 0, 0))
        d.line([(cx - rx - 4, y), (cx + rx + 4, y)], fill=INK, width=10)


def teeth(d, x0, y0, x1, y1, open_=False):
    d.rounded_rectangle([x0, y0, x1, y1], radius=14, fill=(255, 255, 255, 255), outline=INK, width=8)
    for i in range(1, 6):
        x = x0 + (x1 - x0) * i / 6
        d.line([(x, y0), (x, y1)], fill=INK, width=4)
    if open_:
        d.line([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)], fill=INK, width=5)


faces = {}
# stern (Jotaro default): heavy half-lids, angled brows, flat mouth
im, d = base(); eye(d, 180, 250, lid=0.42); eye(d, 332, 250, lid=0.42)
brow(d, 180, 190, 0.28, 1); brow(d, 332, 190, 0.28, -1); d.line([(220, 390), (292, 390)], fill=INK, width=9); faces["stern"] = im
# blink
im, d = base(); d.line([(140, 262), (220, 262)], fill=INK, width=11); d.line([(292, 262), (372, 262)], fill=INK, width=11)
brow(d, 180, 196, 0.28, 1); brow(d, 332, 196, 0.28, -1); d.line([(220, 390), (292, 390)], fill=INK, width=9); faces["blink"] = im
# strain: squeezed eyes, sharp brows, gritted teeth, sweat drop
im, d = base(); eye(d, 180, 255, squeeze=True); eye(d, 332, 255, squeeze=True)
brow(d, 180, 205, 0.5, 1); brow(d, 332, 205, 0.5, -1); teeth(d, 196, 360, 316, 420)
d.ellipse([400, 170, 432, 214], fill=(140, 200, 255, 255), outline=INK, width=4); faces["strain"] = im
# rage: wide eyes tiny pupils, furious brows, shouting mouth with teeth rows
im, d = base(); eye(d, 180, 250, pupil=0.45); eye(d, 332, 250, pupil=0.45)
brow(d, 180, 186, 0.62, 1); brow(d, 332, 186, 0.62, -1)
d.rounded_rectangle([190, 345, 322, 450], radius=26, fill=(90, 20, 24, 255), outline=INK, width=8)
teeth(d, 200, 350, 312, 378); teeth(d, 200, 418, 312, 444); faces["rage"] = im
# deadpan: flat half-lids looking up, dot mouth
im, d = base(); eye(d, 180, 250, lid=0.5, gaze=(0, -0.9)); eye(d, 332, 250, lid=0.5, gaze=(0, -0.9))
d.line([(150, 196), (212, 196)], fill=INK, width=16); d.line([(300, 196), (362, 196)], fill=INK, width=16)
d.line([(238, 392), (274, 392)], fill=INK, width=9); faces["deadpan"] = im
# smug: one brow up, smirk, eyes to camera
im, d = base(); eye(d, 180, 250, lid=0.35, gaze=(0.6, 0)); eye(d, 332, 250, lid=0.35, gaze=(0.6, 0))
brow(d, 180, 196, 0.25, 1); brow(d, 332, 176, -0.15, -1)
d.arc([206, 350, 316, 410], 20, 150, fill=INK, width=9); faces["smug"] = im
# anger vein decal
im, d = base()
for a in range(4):
    import math
    c, s = math.cos(a * math.pi / 2), math.sin(a * math.pi / 2)
    pts = [(256 + (c * 20 - s * 90), 256 + (s * 20 + c * 90)), (256 + (c * 40 - s * 40), 256 + (s * 40 + c * 40)), (256 + (c * 90 - s * 20), 256 + (s * 90 + c * 20))]
    d.line(pts, fill=(224, 40, 58, 255), width=34, joint="curve")
faces["vein"] = im
# PUSH sign
im = Image.new("RGBA", (512, 200), (230, 232, 236, 255)); d = ImageDraw.Draw(im)
d.rectangle([6, 6, 505, 193], outline=(30, 30, 34, 255), width=10)
from PIL import ImageFont
try:
    f = ImageFont.truetype("DejaVuSans-Bold.ttf", 120)
except Exception:
    f = ImageFont.load_default()
d.text((256, 100), "PUSH", fill=(200, 30, 40, 255), font=f, anchor="mm"); faces["push_sign"] = im
for k, v in faces.items():
    v.save(os.path.join(OUT, f"{k}.png"))
print("faces:", ", ".join(faces))
