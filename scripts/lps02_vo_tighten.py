"""Tighten the gaps between VO lines (channel style: almost no pauses) and shift the word timings.

~/.venvs/tts/bin/python scripts/lps02_vo_tighten.py out/lps02_vo public/lps02
Writes public/lps02/voice.wav + voiceover.json (Caption[]). Gaps > 0.4 s shrink to 0.28 s
(0.42 s before "But", the turn).
"""
import json, sys
import numpy as np
import soundfile as sf

src, dst = sys.argv[1], sys.argv[2]
# optional: the gap kept between lines and before "But" (ms); defaults are the channel style
KEEP = int(sys.argv[3]) if len(sys.argv) > 3 else 280
KEEP_BUT = int(sys.argv[4]) if len(sys.argv) > 4 else 420
THRESH = 400 if len(sys.argv) <= 3 else KEEP + 120  # gaps longer than this get shortened (default: the original 400 ms)
x, sr = sf.read(src + ".wav")
caps = json.load(open(src + ".json"))
out, t_in, shift = [], 0, 0
new = [dict(c) for c in caps]
for i in range(1, len(caps)):
    gap = caps[i]["startMs"] - caps[i - 1]["endMs"]
    keep = KEEP_BUT if caps[i]["text"].strip().lower() == "but" else KEEP
    if gap > THRESH and gap > keep:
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
