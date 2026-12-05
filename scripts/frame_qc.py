#!/usr/bin/env python3
"""Frame-by-frame QC ("anti-AI-slop" pass) for a rendered short or episode.

  python3 scripts/frame_qc.py out/Clip.mp4                 # flags + 20-up labelled sheets in out/qc/
  python3 scripts/frame_qc.py out/Clip.mp4 --ref refs/     # + style match % against reference stills
  python3 scripts/frame_qc.py out/Clip.mp4 --no-sheets     # flags only

Automatic flags (each one was a real defect in an earlier Born a Jedi cut):
  EDGE_GAP   a black strip at the left/right edge while the centre is lit: a push/whip that slides one
             shot alone instead of dragging the neighbour shot in behind it.
  BLANK      >= 4 consecutive frames with almost no readable detail: a wipe/sweep that holds an empty
             frame, or a whip whose heavy blur lasts too long. Hide the cut on ~1-2 frames.
  WASHOUT    >= 3 frames whose contrast collapses while brightness rises: a full-frame flash or fog that
             greys the whole shot. Flash locally (on the prop), peak 1 frame, decay <= 5.
  POP        a one-frame brightness jump that is not a cut (e.g. a 2-blink badge flicker, a stray flash).
The sheets are for the part a script can't judge: read EVERY frame for floating heads/hands, limbs
that detach from sleeves, props that don't meet the hand, smears across faces, labels over faces.
"""
import argparse, glob, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

W = 480


def extract(mp4, d):
    os.makedirs(d, exist_ok=True)
    for p in glob.glob(os.path.join(d, "f*.png")):
        os.remove(p)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp4, "-vf", f"scale={W}:-2", "-start_number", "0",
                    os.path.join(d, "f%04d.png")], check=True)
    return sorted(glob.glob(os.path.join(d, "f*.png")))


def luma(rgb):
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]


def grad(L):
    gx = np.abs(np.diff(L, axis=1))[:-1, :]
    gy = np.abs(np.diff(L, axis=0))[:, :-1]
    return gx + gy


def frame_stats(p):
    rgb = np.asarray(Image.open(p).convert("RGB")).astype(np.float32) / 255
    L = luma(rgb)
    w = L.shape[1]
    e = max(4, int(w * 0.03))
    return dict(mean=float(L.mean()), std=float(L.std()), detail=float((grad(L) > 0.06).mean()),
                left=float(L[:, :e].mean()), right=float(L[:, -e:].mean()), centre=float(L[:, w // 4: 3 * w // 4].mean()))


def runs(idx, min_len):
    out, start = [], None
    for i in range(len(idx) + 1):
        on = i < len(idx) and idx[i]
        if on and start is None:
            start = i
        if not on and start is not None:
            if i - start >= min_len:
                out.append((start, i - 1))
            start = None
    return out


def flags(st):
    n = len(st)
    mean = np.array([s["mean"] for s in st]); std = np.array([s["std"] for s in st])
    det = np.array([s["detail"] for s in st])
    left = np.array([s["left"] for s in st]); right = np.array([s["right"] for s in st])
    centre = np.array([s["centre"] for s in st])
    gap = np.zeros(n, bool)
    for i in range(n):
        for edge in (left, right):
            prev = edge[max(0, i - 6): max(1, i - 1)]
            # dark edge, much darker than the centre AND a sudden drop vs the same edge a few frames ago
            # (a vignette is dark too, but it is dark on every frame)
            if edge[i] < 0.2 * centre[i] and len(prev) and edge[i] < 0.4 * np.median(prev):
                gap[i] = True
    med_det = np.median(det)
    blank = det < 0.15 * med_det
    cv = std / np.maximum(mean, 1e-3)  # relative contrast: a grey wash lifts the mean and flattens it
    wash = np.zeros(n, bool)
    for i in range(n):
        a, b = max(0, i - 10), min(n, i + 11)
        ctx = list(range(a, max(a, i - 4))) + list(range(min(b, i + 5), b))
        if ctx and cv[i] < 0.65 * np.median(cv[ctx]) and mean[i] > 1.15 * np.median(mean[ctx]):
            wash[i] = True
    pops = []
    for i in range(1, n - 1):
        up = mean[i] - (mean[i - 1] + mean[i + 1]) / 2
        if abs(up) > 0.06 and abs(mean[i + 1] - mean[i - 1]) < 0.02:
            pops.append(i)
    out = []
    for a, b in runs(gap, 1):
        out.append(("EDGE_GAP", a, b, "black strip at a frame edge: drag the neighbour shot in behind the push"))
    for a, b in runs(blank, 4):
        out.append(("BLANK", a, b, "no readable detail for >= 4 f (empty wipe hold or over-long blur): hide the cut on ~1-2 f"))
    for a, b in runs(wash, 3):
        out.append(("WASHOUT", a, b, "contrast collapses while brightening: local flash, 1 f peak, <= 5 f decay"))
    for i in pops:
        out.append(("POP", i, i, "one-frame brightness pop that isn't a cut"))
    return sorted(out, key=lambda r: r[1])


def sheets(paths, outdir, per=20, cols=4):
    os.makedirs(outdir, exist_ok=True)
    for s in range(0, len(paths), per):
        ims = [Image.open(p).convert("RGB") for p in paths[s:s + per]]
        w, h = ims[0].size
        rows = (len(ims) + cols - 1) // cols
        sheet = Image.new("RGB", (w * cols, h * rows))
        d = ImageDraw.Draw(sheet)
        for k, im in enumerate(ims):
            x, y = (k % cols) * w, (k // cols) * h
            sheet.paste(im, (x, y))
            d.rectangle([x, y, x + 46, y + 18], fill="black")
            d.text((x + 4, y + 3), str(s + k), fill="yellow")
        sheet.save(os.path.join(outdir, f"sheet{s:04d}.png"))


# ---- style match against reference stills (measurable proxies, not a verdict) ----------------------
def _stats_hd(p, w=1280):
    im = Image.open(p).convert("RGB")
    im = im.resize((w, int(w * im.height / im.width)))
    rgb = np.asarray(im).astype(np.float32) / 255
    L = luma(rgb)
    g = grad(L)
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0)
    R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    rg, yb = R - G, 0.5 * (R + G) - B
    return dict(edges=float((g > 0.15).mean()), ink=float(((L[:-1, :-1] < 0.18) & (g > 0.09)).mean()), saturation=float(sat.mean()),
                contrast=float(L.std()), colourfulness=float(np.hypot(rg.std(), yb.std()) + 0.3 * np.hypot(rg.mean(), yb.mean())),
                flat_fill=float((g < 0.012).mean()))


def style_match(frame_paths, ref_dir):
    refs = sorted(glob.glob(os.path.join(ref_dir, "*.jpg")) + glob.glob(os.path.join(ref_dir, "*.png")))
    if not refs:
        print("no reference stills in", ref_dir); return
    R = [_stats_hd(p) for p in refs]
    V = [_stats_hd(p) for p in frame_paths[::12]]
    print("\nStyle match vs reference stills (min/max ratio, 100 % = same):")
    tot = []
    for k in R[0]:
        r = np.mean([s[k] for s in R]); v = np.mean([s[k] for s in V])
        m = 100 * min(r, v) / max(r, v) if max(r, v) > 0 else 100
        tot.append(m)
        hint = "" if m > 80 else ("  ← clip is LOWER" if v < r else "  ← clip is HIGHER")
        print(f"  {k:<14} ref {r:7.3f}  clip {v:7.3f}  {m:5.1f} %{hint}")
    print(f"  {'overall':<14} {np.mean(tot):5.1f} %")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mp4"); ap.add_argument("--out", default=None); ap.add_argument("--ref", default=None)
    ap.add_argument("--no-sheets", action="store_true")
    a = ap.parse_args()
    out = a.out or os.path.join(os.path.dirname(os.path.abspath(a.mp4)), "qc")
    paths = extract(a.mp4, os.path.join(out, "frames"))
    st = [frame_stats(p) for p in paths]
    fl = flags(st)
    print(f"{len(paths)} frames checked")
    if not fl:
        print("no automatic flags. Now read every sheet for floating parts, smears over faces, props off the hand.")
    for kind, a_, b_, why in fl:
        print(f"  {kind:<9} f{a_}-{b_}  {why}")
    if not a.no_sheets:
        sheets(paths, out)
        print("sheets:", out)
    if a.ref:
        style_match(paths, a.ref)
    sys.exit(1 if fl else 0)


if __name__ == "__main__":
    main()
