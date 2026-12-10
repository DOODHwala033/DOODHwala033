"""Side-by-side reference comparison: reference frames (left) next to our shots (right), with frame metrics.

    python3 scripts/lps_refcompare.py <out.png> <ref_img>:<our_img>[:<label>] ...

A ref image can be a YouTube storyboard sprite tile spec "sprite.jpg@N" (N = tile index, 5x5 grid of 50x90 tiles,
counting across all given sprites in order is up to you) or any picture (it is centre-cropped to 9:16).
Under each pair: mean L*, shadow p5, highlight p95, saturation, colourfulness, so the gap is measured, not guessed.
Targets from the reference study (docs/research/ref-polystick-jane-vs-jeff.md): L* ~35-40, p5 >= 10, sat ~0.31.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw


def crop916(im: Image.Image) -> Image.Image:
    w, h = im.size
    tw = min(w, int(h * 9 / 16))
    th = min(h, int(w * 16 / 9))
    x, y = (w - tw) // 2, (h - th) // 2
    return im.crop((x, y, x + tw, y + th))


def load(spec: str) -> Image.Image:
    if "@" in spec:
        path, n = spec.rsplit("@", 1)
        sp = Image.open(path).convert("RGB")
        n = int(n)
        c, r = n % 5, n // 5
        return sp.crop((c * 50, r * 90, c * 50 + 50, r * 90 + 90))
    return crop916(Image.open(spec).convert("RGB"))


def metrics(im: Image.Image):
    a = np.asarray(im.convert("RGB").resize((90, 160)), np.float32) / 255
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    L = np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
    mx, mn = a.max(-1), a.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0).mean()
    rg = a[..., 0] - a[..., 1]
    yb = 0.5 * (a[..., 0] + a[..., 1]) - a[..., 2]
    colf = (np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)) * 100
    return L.mean(), np.percentile(L, 5), np.percentile(L, 95), sat, colf


out, *pairs = sys.argv[1:]
W, H, LAB = 300, 533, 64
o = Image.new("RGB", (len(pairs) * (2 * W + 24), H + LAB + 30), "#F2EFE8")
d = ImageDraw.Draw(o)
for i, pr in enumerate(pairs):
    parts = pr.split(":")
    ref, ours, label = parts[0], parts[1], parts[2] if len(parts) > 2 else ""
    x = i * (2 * W + 24)
    for j, spec in enumerate((ref, ours)):
        im = load(spec)
        o.paste(im.resize((W, H), Image.LANCZOS), (x + j * W, 26))
        m = metrics(im)
        d.text((x + j * W + 6, H + 32), ("REFERENCE" if j == 0 else "OURS (EP58)"), fill="#1E2230")
        d.text((x + j * W + 6, H + 48), f"L* {m[0]:.0f}  p5 {m[1]:.0f}  p95 {m[2]:.0f}", fill="#3A3A44")
        d.text((x + j * W + 6, H + 64), f"sat {m[3]:.2f}  colour {m[4]:.1f}", fill="#3A3A44")
    d.text((x + 6, 6), label, fill="#7A1A28")
o.save(out)
print(out)
