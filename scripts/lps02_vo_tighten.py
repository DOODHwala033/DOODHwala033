"""Tighten the gaps between VO lines (channel style: almost no pauses) and shift the word timings.

~/.venvs/tts/bin/python scripts/lps02_vo_tighten.py out/lps02_vo public/lps02
Writes public/lps02/voice.wav + voiceover.json (Caption[]). Gaps > 0.4 s shrink to 0.28 s
(0.42 s before "But", the turn).
"""
import json, sys
import numpy as np
import soundfile as sf

src, dst = sys.argv[1], sys.argv[2]
x, sr = sf.read(src + ".wav")
caps = json.load(open(src + ".json"))
out, t_in, shift = [], 0, 0
new = [dict(c) for c in caps]
for i in range(1, len(caps)):
    gap = caps[i]["startMs"] - caps[i - 1]["endMs"]
    if gap > 400:
        keep = 420 if caps[i]["text"].strip().lower() == "but" else 280
        cut = gap - keep
        a = caps[i - 1]["endMs"] + keep // 2  # cut out the middle of the silence
        out.append(x[int(t_in * sr / 1000): int(a * sr / 1000)])
        t_in = a + cut
        shift += cut
    for k in ("startMs", "endMs", "timestampMs"):
        new[i][k] = caps[i][k] - shift
out.append(x[int(t_in * sr / 1000):])
y = np.concatenate(out)
fade = int(0.004 * sr)
sf.write(dst + "/voice.wav", y, sr)
json.dump(new, open(dst + "/voiceover.json", "w"), indent=0)
print(f"{len(x) / sr:.2f}s -> {len(y) / sr:.2f}s, last word ends {new[-1]['endMs'] / 1000:.2f}s")
