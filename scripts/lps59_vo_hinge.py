"""EP59 VO pass after lps02_vo_tighten (200/380): the psychological pauses.
    ~/.venvs/tts/bin/python scripts/lps59_vo_hinge.py public/lps59
Holds after the opening contradiction, around "Kira.", after "Remember that." (the open loop), before each "Gone.",
between "Not once." and "Twice.", before the betrayal, and 0.9 s before the verdict "The name is Light Yagami."
"""
import json, sys
import numpy as np
import soundfile as sf

d = sys.argv[1]
x, sr = sf.read(d + "/voice.wav")
c = json.load(open(d + "/voiceover.json"))
w = [k["text"].strip().lower().strip(".,?!") for k in c]
def find(seq, start=0):
    for i in range(start, len(w) - len(seq) + 1):
        if w[i:i + len(seq)] == seq:
            return i
    raise ValueError(seq)
targets = {
    find(["only", "to", "become"]): 0.5,            # the contradiction lands
    find(["kira", "but", "becoming"]): 0.4,         # the name, alone
    find(["but", "becoming"]): 0.45,
    find(["light", "refuses"]): 0.4,
    find(["because", "the", "notebook"]): 0.85,     # "Remember that." (the open loop) holds
    find(["gone", "a", "man"]): 0.45,
    find(["gone", "the", "boy"]): 0.45,
    find(["and", "then", "comes"]): 0.5,
    find(["twice"]): 0.5,                           # Not once. ... Twice.
    find(["he", "lets", "her"]): 0.75,              # the betrayal
    find(["and", "when", "his"]): 0.45,
    find(["ryuk", "opens"]): 0.5,
    find(["the", "name", "is"]): 0.9,               # "But this time..." then the verdict
}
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
end = int((new[-1]["endMs"] / 1000 + 0.06) * sr)
y = np.concatenate([y[:end], np.zeros(int(1.0 * sr))])
sf.write(d + "/voice.wav", y, sr)
json.dump(new, open(d + "/voiceover.json", "w"), indent=0)
print("dur", round(len(y) / sr, 2), "last word ends", new[-1]["endMs"] / 1000)
