"""Assemble the GK01 VO from Chatterbox line takes: tempo per beat (pitch kept),
pauses from vo.txt, 44.1 kHz mono. Also writes per-line segments + offsets so
each line can be transcribed on its own (exact word timings).
Usage: python3 scripts/ep47_vo_assemble.py <out.wav> [tempo_scale]"""
import json, os, re, subprocess, sys, wave
import numpy as np
SR = 44100
lines = [l.strip() for l in open("public/gk01/vo.txt") if l.strip()]
scene_of = [0, 1, 1, 2, 3, 3, 4, 4, 5, 6, 7, 8, 8, 8, 9, 9, 10, 10, 11, 11, 12]
assert len(scene_of) == len(lines), (len(scene_of), len(lines))
SCALE = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
TEMPO = {i: 1.0 for i in range(13)}
GAP = {8: 1.05}  # S6: the line, then ~0.5 s true silence + one heartbeat
os.makedirs("out/gk01_seg", exist_ok=True)
out, offsets = [], []
pos = 0.35  # a breath before the first word
for i, l in enumerate(lines):
    pause = float(re.search(r"pause=([\d.]+)", l).group(1)) if "pause=" in l else 0.25
    tempo = TEMPO[scene_of[i]] * SCALE
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"out/gk01_vo_lines/{i:02d}.wav", "-af", f"atempo={tempo:.4f}",
                          "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    fd = int(0.006 * SR)
    x[:fd] *= np.linspace(0, 1, fd); x[-fd:] *= np.linspace(1, 0, fd)
    offsets.append(pos)
    sw = wave.open(f"out/gk01_seg/{i:02d}.wav", "wb"); sw.setnchannels(1); sw.setsampwidth(2); sw.setframerate(SR)
    sw.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); sw.close()
    gap = GAP.get(i, pause * 0.75)
    out.append(x); out.append(np.zeros(int(gap * SR), np.float32))
    pos += len(x) / SR + int(gap * SR) / SR
x = np.concatenate([np.zeros(int(0.35 * SR), np.float32)] + out)
x = x / max(1e-6, np.abs(x).max()) * 0.9
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
json.dump(offsets, open("out/gk01_seg/offsets.json", "w"))
print(f"{len(x)/SR:.2f}s")
