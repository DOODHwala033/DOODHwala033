"""EP57 VO pass after lps02_vo_tighten: the suspense pauses.
    ~/.venvs/tts/bin/python scripts/lps57_vo_hinge.py public/lps57
- 0.5 s after "He's blind." (the hero reveal holds)
- 0.45 s before "But there's one problem" (the music would turn darker here)
- the hinge: 0.95 s of silence after "But then" (before "It runs right past him")
- 0.45 s before "But here's where things get terrifying"
The last word ("faces") is kept whole: the cut to frame 0 lands right after it.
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
    find(["so", "when"]): 0.5,                      # after "He's blind."
    find(["but", "there's", "one"]): 0.45,
    find(["it", "runs", "right"]): 0.95,            # the hinge: after "But then"
    find(["but", "here's", "where"]): 0.45,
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
