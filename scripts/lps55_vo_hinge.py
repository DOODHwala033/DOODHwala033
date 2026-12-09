"""EP55 VO pass after lps02_vo_tighten: hinge pauses + the cut-off ending.
    ~/.venvs/tts/bin/python scripts/lps55_vo_hinge.py public/lps55
Silence before "But Alfred chose his words" grows to 0.72 s and 0.45 s after it; small breaths before the second
"No last name" and "Batman lived"; the last word ("that") is clipped at 55% (the line is interrupted).
Rewrites voice.wav + voiceover.json in place (word timings shifted).
"""
import json, sys
import numpy as np
import soundfile as sf

d = sys.argv[1]
x, sr = sf.read(d + "/voice.wav")
c = json.load(open(d + "/voiceover.json"))
w = [k["text"].strip().lower() for k in c]
ib = [i for i, t in enumerate(w) if t == "but"][0]
iw = [i for i, t in enumerate(w) if t == "words" and i > ib][0]
nl = [i for i in range(len(w) - 2) if w[i] == "no" and w[i + 1] == "last"]
bl = [i for i in range(len(w) - 1) if w[i] == "batman" and w[i + 1] == "lived"][0]
targets = {ib: 0.72, iw + 1: 0.45, nl[1]: 0.34, bl: 0.4}
segs, t0, shift, new = [], 0, 0.0, [dict(k) for k in c]
for i in sorted(targets):
    gap = (c[i]["startMs"] - c[i - 1]["endMs"]) / 1000
    add = max(0.0, targets[i] - gap)
    cut = int(((c[i - 1]["endMs"] / 1000) + gap / 2) * sr)
    segs += [x[t0:cut], np.zeros(int(add * sr))]
    t0 = cut
    for j in range(i, len(c)):
        for k in ("startMs", "endMs", "timestampMs"):
            new[j][k] = c[j][k] + int(round((shift + add) * 1000))
    shift += add
    print(f"{w[i-1]} | {w[i]}  gap {gap:.2f} -> +{add:.2f}")
segs.append(x[t0:])
y = np.concatenate(segs)
L = new[-1]
cutT = L["startMs"] / 1000 + (L["endMs"] - L["startMs"]) / 1000 * 0.55
n, f = int(cutT * sr), int(0.012 * sr)
y = y[: n + f].copy()
y[n: n + f] *= np.linspace(1, 0, f)
y = np.concatenate([y, np.zeros(int(1.4 * sr))])
new[-1]["endMs"] = int(cutT * 1000)
sf.write(d + "/voice.wav", y, sr)
json.dump(new, open(d + "/voiceover.json", "w"), indent=0)
print("dur", round(len(y) / sr, 2), "last word ends", new[-1]["endMs"] / 1000)
