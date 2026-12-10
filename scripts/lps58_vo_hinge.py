"""EP58 VO pass after lps02_vo_tighten (200/380): the suspense pauses.
    ~/.venvs/tts/bin/python scripts/lps58_vo_hinge.py public/lps58
- the waiting sequence slows down (Hannibal waited / the candles burned lower) and holds 1.0 s before
  "The chair stayed empty." (the script's one preserved pause)
- holds after "Why?", before the turns, before "But Columbo wasn't there", before the open loop.
Rewrites voice.wav + voiceover.json in place (word timings shifted).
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
    find(["but", "columbo", "did"]): 0.45,          # the turn
    find(["then", "hannibal", "heard"]): 0.6,       # hold on "Why?"
    find(["hannibal", "waited"]): 0.5,              # the waiting sequence slows down
    find(["the", "candles", "burned"]): 0.6,
    find(["the", "chair", "stayed"]): 1.0,          # THE pause: make them wait for someone to sit in it
    find(["instead", "a", "letter"]): 0.5,
    find(["until", "one", "answer"]): 0.45,
    find(["but", "columbo", "wasn't"]): 0.55,       # he isn't there
    find(["which", "makes", "you"]): 0.5,           # the open loop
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
