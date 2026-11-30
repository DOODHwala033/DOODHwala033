"""Assemble the EP43 VO from Chatterbox line takes: tempo per scene (pitch kept),
pauses from vo.txt (trimmed), 44.1 kHz mono. Usage: python3 scripts/ep42_vo_assemble.py <out.wav>"""
import re, subprocess, sys, wave
import numpy as np
SR = 44100
lines = [l.strip() for l in open("public/ep43/vo.txt") if l.strip()]
scene_of = [0]*2 + [1]*2 + [2]*4 + [3]*2 + [4]*4 + [5]*5 + [6]*5 + [7]*3
assert len(scene_of) == len(lines), (len(scene_of), len(lines))
TEMPO = {6: 1.04}
out = []
for i, l in enumerate(lines):
    pause = float(re.search(r"pause=([\d.]+)", l).group(1)) if "pause=" in l else 0.25
    tempo = TEMPO.get(scene_of[i], 1.15)
    pause *= 0.75 if pause >= 0.45 else 0.5
    if scene_of[i] == 6: pause = max(pause, float(re.search(r"pause=([\d.]+)", l).group(1)) * 0.9)
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", f"out/ep43_vo_lines/{i:02d}.wav", "-af", f"atempo={tempo}",
                          "-ar", str(SR), "-ac", "1", "-f", "s16le", "-"], capture_output=True, check=True).stdout
    out.append(np.frombuffer(raw, "<i2").astype(np.float32) / 32768)
    out.append(np.zeros(int(pause * SR), np.float32))
x = np.concatenate([np.zeros(int(0.75 * SR), np.float32)] + out)
x = x / max(1e-6, np.abs(x).max()) * 0.9
w = wave.open(sys.argv[1], "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()
print(f"{len(x)/SR:.2f}s")
