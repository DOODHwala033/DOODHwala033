"""Frame QA for a rendered LPS episode: motion spikes, dead holds and lighting per shot.

    python3 scripts/lps_qa.py 57 out/lps_ep57_final.mp4

- in-shot motion spikes: a frame-to-frame change far above the shot's median (a pop, a snap, a texture swap,
  a camera jump). Planned beats (a hard cut to black, a flash, a head snap) show up here too: look at each one.
- dead holds: 20+ frames with no visible change (every shot must breathe: drift, idle life, finger life).
- lighting: mean L*, 5th/95th percentile, saturation and warmth per shot vs the style targets
  (L* 41, p5 12, p95 82, sat 0.31). Outliers are listed; intentionally dark worlds are fine if planned.
Needs numpy and ffmpeg on PATH.
"""
import colorsys, json, re, subprocess, sys
import numpy as np

nn, video = sys.argv[1].zfill(2), sys.argv[2]
src = open(f"src/LpsEp{nn}/timing.ts").read()
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
W, H = 135, 240
raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32) / 255
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2, 3)) * 100
cuts = set(a for a, b in SH.values())
spikes, holds = [], []
for sid, (a, b) in SH.items():
    inner = [d[i] for i in range(a, min(b - 1, len(d))) if i + 1 not in cuts]
    if not inner:
        continue
    med = np.median(inner)
    for i in range(a + 1, min(b - 1, len(d))):
        if d[i] > max(6, 4 * med + 2):
            spikes.append((sid, i, round(float(d[i]), 1)))
    run = 0
    for i in range(a, min(b - 1, len(d))):
        run = run + 1 if d[i] < 0.05 else 0
        if run == 20:
            holds.append(sid)


def lab(a):
    lin = np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)
    Y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
    L = np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
    hsv = np.array([colorsys.rgb_to_hsv(*p) for p in a.reshape(-1, 3)[::23]])
    return L.mean(), np.percentile(L, 5), np.percentile(L, 95), hsv[:, 1].mean(), a[..., 0].mean() - a[..., 2].mean()


st = np.array([lab(fr[min((a + b) // 2, len(fr) - 1)]) for a, b in SH.values()])
print("frames", len(fr), "shots", len(SH))
print("in-shot motion spikes:", spikes[:30], "count", len(spikes))
print("dead holds (>=20f frozen):", sorted(set(holds)))
print("light  L* %.1f (41)  p5 %.1f (12)  p95 %.1f (82)  sat %.2f (0.31)  warm %+.3f (+0.04)" % tuple(st.mean(0)))
for (sid, _), r in zip(SH.items(), st):
    if r[0] < 22 or r[0] > 72:
        print("  outlier", sid, "L* %.0f" % r[0])
