"""EP60 VO pass after lps02_vo_tighten (200/380): the grief pauses.
    ~/.venvs/tts/bin/python scripts/lps60_vo_hinge.py public/lps60
Holds after the price, around "Mephisto.", a hard silence on "Erased.", 1.0 s before "So they make the deal",
inside "how to love... by losing", and 0.85 s before the verdict "He destroyed his own."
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
    find(["it", "was", "the", "happiest"]): 0.5,   # the price lands
    find(["a", "bullet"]): 0.55,
    find(["the", "man", "who", "saves"]): 0.4,
    find(["can't", "save"]): 0.45,                 # everyone... can't save
    find(["but", "every", "door"]): 0.35,
    find(["until", "something"]): 0.55,
    find(["mephisto"]): 0.65,                      # the name, alone
    find(["he", "doesn't", "want"]): 0.5,
    find(["may", "will", "live"]): 0.4,
    find(["but", "the", "woman", "peter"]): 0.4,
    find(["erased"]): 0.7,                         # hard silence on "Erased."
    find(["as", "if", "they"]): 0.6,
    find(["peter", "knows"]): 0.5,
    find(["then", "mary", "jane"]): 0.5,
    find(["and", "she", "says"]): 0.6,
    find(["so", "they", "make"]): 1.0,             # protect the silence before the deal
    find(["the", "next", "morning"]): 0.75,
    find(["mary", "jane", "walks"]): 0.4,
    find(["no", "smile"]): 0.35,
    find(["he", "saved", "the", "woman"]): 0.6,
    find(["by", "losing"]): 0.55,                  # love... by losing
    find(["and", "somewhere"]): 0.5,
    find(["but", "this", "time"]): 0.5,
    find(["he", "destroyed"]): 0.85,               # "But this time..." then the verdict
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
