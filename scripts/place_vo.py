#!/usr/bin/env python3
"""Lay the narration lines on the timeline at chosen start frames -> one VO track + the locked timing table.

  python3 scripts/place_vo.py vo_lines/lines.json starts.json --fps 24 --frames 2088 --out public/<slug>/vo.wav
  # also writes vo_timing.json next to --out:  [{"i", "start", "end", "text"}, ...]

starts.json: [3, 100, 186, ...] one start frame per line. Rules that kept the full film readable:
  * >= 6 f of air between lines (0.25 s); 12-24 f before a line that opens a new chapter
  * a line never crosses a cut it doesn't belong to: if it is longer than its shot, re-voice it faster
    (per-line speed in tts_lines.py) or lengthen the shot. Never let two lines overlap (the script checks).
"""
import argparse, json, os
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument("lines"); ap.add_argument("starts")
ap.add_argument("--fps", type=int, default=24); ap.add_argument("--frames", type=int, required=True)
ap.add_argument("--out", required=True)
a = ap.parse_args()
L = json.load(open(a.lines)); S = json.load(open(a.starts))
assert len(L) == len(S), f"{len(L)} lines but {len(S)} start frames"
sr = L[0]["sr"]; out = np.zeros(int(a.frames / a.fps * sr) + sr); rows = []; prev_end = -1
for l, st in zip(L, S):
    s, _ = sf.read(l["file"]); i0 = int(st / a.fps * sr)
    end = round(st + l["dur"] * a.fps)
    if st < prev_end + 6:
        print(f"WARNING L{l['i']:02d} starts f{st}, only {st - prev_end} f after the previous line ends (f{prev_end})")
    out[i0:i0 + len(s)] += s; prev_end = end
    rows.append({"i": l["i"], "start": st, "end": end, "text": l["text"]})
    print(f"L{l['i']:02d} f{st}-{end}")
if prev_end > a.frames: print(f"WARNING the last line ends at f{prev_end}, after the film (f{a.frames})")
os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
sf.write(a.out, out[: int(a.frames / a.fps * sr)], sr)
json.dump(rows, open(os.path.join(os.path.dirname(os.path.abspath(a.out)), "vo_timing.json"), "w"), indent=1)
