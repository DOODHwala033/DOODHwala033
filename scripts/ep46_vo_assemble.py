"""Assemble the EP46 VO from Chatterbox line takes: tempo per scene (pitch kept),
pauses from vo.txt (trimmed), 44.1 kHz mono. After line 2 ("Zero hesitation.
NOW.") comes THE SILENCE: exactly SILENCE seconds of digital zero.
Usage: python3 scripts/ep46_vo_assemble.py <out.wav>"""
import re, subprocess, sys, wave
import numpy as np
SR = 44100
SILENCE = 2.0
lines = [l.strip() for l in open("public/ep46/vo.txt") if l.strip()]
scene_of = [0, 0, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6]
assert len(scene_of) == len(lines), (len(scene_of), len(lines))
TEMPO = {0: 1.3, 1: 1.15, 2: 1.18, 3: 1.2, 4: 1.08, 5: 1.15, 6: 1.12}
import json, os
os.makedirs("out/ep46_seg", exist_ok=True)
out = []
offsets = []
pos = 0.15
for i, l in enumerate(lines):
    pause = float(re.search(r"pause=([\d.]+)", l).group(1)) if "pause=" in l else 0.25
    tempo = TEMPO[scene_of[i]]
    if i == 16:
        tempo = 1.05  # "You're not deaf - you're just lazy." stripped bare
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"out/ep46_vo_lines/{i:02d}.wav", "-af", f"atempo={tempo}",
                          "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, "<i2").astype(np.float32) / 32768
    # short fades so the silence edges are clean
    fd = int(0.006 * SR)
    x[:fd] *= np.linspace(0, 1, fd); x[-fd:] *= np.linspace(1, 0, fd)
    out.append(x)
    offsets.append(pos)
    sw = wave.open(f"out/ep46_seg/{i:02d}.wav", "wb"); sw.setnchannels(1); sw.setsampwidth(2); sw.setframerate(SR)
    sw.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); sw.close()
    gap = SILENCE if i == 1 else pause * 0.8
    pos += len(x) / SR + int(gap * SR) / SR
    out.append(np.zeros(int((SILENCE if i == 1 else pause * 0.8) * SR), np.float32))
x = np.concatenate([np.zeros(int(0.15 * SR), np.float32)] + out)
x = x / max(1e-6, np.abs(x).max()) * 0.9
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
json.dump(offsets, open("out/ep46_seg/offsets.json", "w"))
print(f"{len(x)/SR:.2f}s")
