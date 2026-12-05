"""Compare LPS-EP01 v2 against the reference channel, and QA its animation frame by frame.

python3 scripts/lps01_compare.py out/lps_ep01_final.mp4 <ref_thumbs_dir> out/lps02_compare
- pacing vs the decoded reference Short (44 shots / 63 s)
- lighting (CIE L* mean / p5 / p95, saturation, warmth, rim) vs 23 reference frames
- shot-size mix vs the reference frames
- frame-by-frame motion QA of EP02: per-frame change inside every shot; a spike that is not
  at a cut = a pop/glitch; a shot with ~zero change = a dead hold
Writes report.json + side-by-side sheets.
"""
import colorsys, glob, json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

video, refdir, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(outdir, exist_ok=True)
FPS = 30
src = open("src/LpsEp01/timing.ts").read()
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
END = int(re.search(r"export const END = (\d+);", src).group(1))
sb = json.load(open("blender/lps/ep01v2_storyboard.json"))
SIZE = {s["id"]: s["size"] for s in sb["shots"]}


def lab_stats(a):
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    L = np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in a.reshape(-1, 3)[::9]])
    gy, gx = np.gradient(L)
    return dict(L=float(L.mean()), p5=float(np.percentile(L, 5)), p95=float(np.percentile(L, 95)), sat=float(hsv[:, 1].mean()),
                warm=float(a[..., 0].mean() - a[..., 2].mean()), rim=float(((L > 75) & (np.hypot(gx, gy) > 8)).mean() * 100))


# ---------------------------------------------------------------- 1. every frame of EP02 (small) for motion QA
W, H = 135, 240
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255
nf = len(frames)
diff = np.abs(np.diff(frames, axis=0)).mean(axis=(1, 2, 3)) * 100  # % change frame to frame
cuts = sorted(a for a, _ in SH.values())[1:]
qa = []
for sid, (a, b) in sorted(SH.items(), key=lambda x: x[1][0]):
    d = diff[a: max(a + 1, b - 1)]  # changes strictly inside the shot
    if len(d) < 3:
        continue
    med = float(np.median(d))
    spikes = [int(a + i + 1) for i, v in enumerate(d) if v > max(6 * med, 2.5) and i > 0]
    qa.append(dict(shot=sid, motion=round(float(d.mean()), 3), median=round(med, 3), spikes=spikes, dead=bool(d.mean() < 0.05)))
cut_jump = [round(float(diff[c - 1]), 2) for c in cuts if 0 < c < nf]

# ---------------------------------------------------------------- 2. pacing vs reference
ref_cuts = [0, 1.05, 1.98, 2.57, 4.05, 5.42, 7.17, 8.50, 9.62, 10.50, 11.92, 13.37, 14.98, 16.48, 17.48, 18.65, 19.78, 21.72, 23.15, 24.22, 25.55, 26.57, 27.50, 28.97, 30.17, 31.37, 33.10, 34.48, 36.77, 37.77, 39.28, 40.38, 41.35, 45.57, 49.40, 50.78, 51.80, 53.27, 54.68, 55.58, 57.08, 59.12, 60.65, 62.52, 63.1]
rd = np.diff(ref_cuts)
od = np.array([(b - a) / FPS for a, b in SH.values()])
hist = lambda d: [int(((d >= lo) & (d < hi)).sum()) for lo, hi in ((0, 1), (1, 1.5), (1.5, 2), (2, 3), (3, 9))]
pacing = dict(ref=dict(shots=len(rd), mean=round(float(rd.mean()), 2), median=round(float(np.median(rd)), 2), min=round(float(rd.min()), 2), max=round(float(rd.max()), 2), hist=hist(rd)),
              ours=dict(shots=len(od), mean=round(float(od.mean()), 2), median=round(float(np.median(od)), 2), min=round(float(od.min()), 2), max=round(float(od.max()), 2), hist=hist(od)))

# ---------------------------------------------------------------- 3. lighting: our 44 mid-frames vs 23 reference frames
mids = {sid: (a + b) // 2 for sid, (a, b) in SH.items()}
full = {}
for sid, f in mids.items():
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"select=eq(n\\,{f}),scale=270:480", "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    full[sid] = np.frombuffer(raw, np.uint8).reshape(480, 270, 3)
ours_l = [lab_stats(a.astype(float) / 255) for a in full.values()]
refs = sorted(glob.glob(os.path.join(refdir, "*.jpg")))
ref_l = []
for p in refs:
    im = Image.open(p).convert("RGB")
    w, h = im.size
    if w > h:
        im = im.crop(((w - h * 9 // 16) // 2, 0, (w + h * 9 // 16) // 2, h))
    ref_l.append(lab_stats(np.asarray(im.resize((270, 480))).astype(float) / 255))
summ = lambda rows, k: dict(median=round(float(np.median([r[k] for r in rows])), 2), q1=round(float(np.percentile([r[k] for r in rows], 25)), 2), q3=round(float(np.percentile([r[k] for r in rows], 75)), 2))
lighting = {k: dict(ref=summ(ref_l, k), ours=summ(ours_l, k)) for k in ("L", "p5", "p95", "sat", "warm", "rim")}

# ---------------------------------------------------------------- 4. shot sizes
cls = lambda s: "face (ECU/CU/MCU/macro)" if any(x in s for x in ("ECU", "CU", "MACRO")) and "INSERT" not in s else ("insert/screen" if "INSERT" in s else ("wide/top-down" if any(x in s for x in ("WIDE", "TOP", "TILT")) else "medium/OTS/2-shot"))
sizes = {}
for s in SIZE.values():
    sizes[cls(s)] = sizes.get(cls(s), 0) + 1

report = dict(pacing=pacing, lighting=lighting, shot_sizes_ours=sizes, shot_sizes_ref={"face (ECU/CU/MCU)": "~43%", "medium/group": "~43%", "wide/full": "~14%"},
              motion_qa=qa, cut_jumps=cut_jump, frames=nf)
json.dump(report, open(os.path.join(outdir, "report.json"), "w"), indent=1)

# ---------------------------------------------------------------- 5. side-by-side sheet (ours vs reference, matched shot types)
PAIRS = [("S10", "IcKzzY9gySo", "Face close-up + sticker"), ("S02", "k9rJDgWoKA8", "Red John: silhouette + painted smiley"),
         ("S15", "qSSfr3_OIv4", "Hero medium, outdoor set"), ("S16", "lIYzFD7W72U", "Seated medium, interior set"),
         ("S37", "nwuQNtV1e5I", "Reaction + stamp sticker"), ("S29", "UX581UFh_9o", "Screen / phone insert")]
tw, th = 360, 640
S = Image.new("RGB", (len(PAIRS) * (tw * 2 + 24), th + 70), "white")
d = ImageDraw.Draw(S)
for i, (sid, rid, lab) in enumerate(PAIRS):
    x = i * (tw * 2 + 24)
    ours = Image.fromarray(full[sid]).resize((tw, th))
    rp = os.path.join(refdir, rid + ".jpg")
    ref = Image.open(rp).convert("RGB") if os.path.exists(rp) else Image.new("RGB", (tw, th), "#888")
    w, h = ref.size
    if w > h:
        ref = ref.crop(((w - h * 9 // 16) // 2, 0, (w + h * 9 // 16) // 2, h))
    ref = ref.resize((tw, th))
    S.paste(ref, (x, 40)); S.paste(ours, (x + tw, 40))
    d.text((x + 4, 8), f"REFERENCE  |  OURS {sid}", fill="black")
    d.text((x + 4, th + 48), lab, fill="black")
S.save(os.path.join(outdir, "side_by_side.jpg"), quality=88)
print(json.dumps(dict(pacing=pacing, lighting={k: v for k, v in lighting.items()}, sizes=sizes,
                      spikes=[q for q in qa if q["spikes"]], dead=[q["shot"] for q in qa if q["dead"]]), indent=1))
