"""GK01 thumbnail from a real rendered frame + <=3 words of Anton text.
Usage: python3 scripts/gk01_thumb.py out/gk01.mp4 <frame> "LINE ONE" "LINE TWO" out/gk01_thumb.jpg
"""
import subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

src, frame, l1, l2, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5]
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-vf", f"select=eq(n\\,{frame})", "-frames:v", "1", "out/gk01_thumb_src.png"], check=True)
im = Image.open("out/gk01_thumb_src.png").convert("RGB")
W, H = im.size
FONT = "node_modules/@fontsource/anton/files/anton-latin-400-normal.woff"


def fit(text, maxw, size):
    while size > 40:
        f = ImageFont.truetype(FONT, size)
        if f.getbbox(text)[2] <= maxw:
            return f
        size -= 4
    return ImageFont.truetype(FONT, size)


# darken the bottom third so the words sit on clean contrast
grad = Image.new("L", (1, H))
for y in range(H):
    grad.putpixel((0, y), int(max(0, (y - H * 0.55) / (H * 0.45)) * 200))
shade = Image.new("RGB", (W, H), (0, 0, 0))
im = Image.composite(shade, im, grad.resize((W, H)))
d = ImageDraw.Draw(im)
y = int(H * 0.70)
for text, col in ((l1, (255, 255, 255)), (l2, (255, 200, 58))):
    f = fit(text, W - 120, 230)
    w = f.getbbox(text)[2]
    x = (W - w) // 2
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).text((x, y), text, font=f, fill=(0, 0, 0, 230), stroke_width=22, stroke_fill=(0, 0, 0, 230))
    im.paste(glow.filter(ImageFilter.GaussianBlur(10)), (0, 0), glow.filter(ImageFilter.GaussianBlur(10)))
    d = ImageDraw.Draw(im)
    d.text((x, y), text, font=f, fill=col, stroke_width=10, stroke_fill=(0, 0, 0))
    y += int(f.getbbox(text)[3] * 1.08)
im.save(out, quality=92)
print("thumb", out, im.size)
