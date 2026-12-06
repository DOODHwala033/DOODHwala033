#!/usr/bin/env python3
"""Local narration with Kokoro TTS (no API key, no credits). One WAV per line + lines.json with durations.

  pip install kokoro-onnx soundfile numpy
  # model files (once): kokoro-v1.0.onnx and voices-v1.0.bin from the kokoro-onnx GitHub releases
  python3 scripts/tts_lines.py script_lines.json --out vo_lines/ [--voice am_michael] [--speed 0.95]

script_lines.json: ["line one", "line two", ...]  or  [{"text": "...", "speed": 1.15, "voice": "am_onyx"}, ...]
Per-line speed is how a too-long line is fitted into its shot (the cold open used 1.15; the rest 0.95).
Leading/trailing silence is trimmed (10 ms head, 100 ms tail kept) so line starts land exactly on frames.
Voices that worked for second-person lore narration: am_michael (warm, default), am_onyx (deeper), bm_george.
"""
import argparse, json, os
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ap = argparse.ArgumentParser()
ap.add_argument("lines"); ap.add_argument("--out", default="vo_lines")
ap.add_argument("--voice", default="am_michael"); ap.add_argument("--speed", type=float, default=0.95)
ap.add_argument("--model", default="kokoro-v1.0.onnx"); ap.add_argument("--voices", default="voices-v1.0.bin")
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
k = Kokoro(a.model, a.voices)
meta = []
for i, item in enumerate(json.load(open(a.lines)), 1):
    item = item if isinstance(item, dict) else {"text": item}
    s, sr = k.create(item["text"], voice=item.get("voice", a.voice), speed=item.get("speed", a.speed), lang="en-us")
    idx = np.where(np.abs(s) > 0.01)[0]
    s = s[max(0, idx[0] - int(0.01 * sr)): idx[-1] + int(0.1 * sr)]
    p = os.path.join(a.out, f"L{i:02d}.wav"); sf.write(p, s, sr)
    meta.append({"i": i, "text": item["text"], "file": p, "sr": sr, "dur": round(len(s) / sr, 3)})
    print(f"L{i:02d} {len(s)/sr:5.2f}s  {item['text']}")
json.dump(meta, open(os.path.join(a.out, "lines.json"), "w"), indent=1)
