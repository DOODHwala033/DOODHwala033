"""EP43 sound: InkRush bed (128 BPM dark minor, Yasseruto Black-Flash style) ducked
to ~35% under the VO, dipping out for 0.3 s on "Loophole dead." and returning on
S5; SFX are word-hit driven only (storyboard tables). Times come from
src/Ep43/timing.ts. Usage: python3 scripts/ep42_audio.py <voice.wav> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
src = open("src/Ep43/timing.ts").read()
SC = json.loads(re.search(r"SCENE_STARTS = (\[[^\]]*\])", src).group(1))
DUR_F = int(re.search(r"DURATION = (\d+)", src).group(1))
H = json.loads(re.search(r"HITS: Record<string, number> = (\{[^}]*\})", src).group(1))
HE = json.loads(re.search(r"HIT_ENDS: Record<string, number> = (\{[^}]*\})", src).group(1))
CUTS = [0] + [round(s * FPS) - 3 for s in SC[1:]] + [DUR_F]
T = DUR_F / FPS
SR = L.SR
n = int(T * SR)
mus = np.zeros(n, np.float32)
sfx = np.zeros(n, np.float32)
def add(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = x[: max(0, n - i)]
    buf[i: i + len(x)] += (x * g).astype(np.float32)
def fr(k, frames):  # hit + frames, in seconds
    return H[k] + frames / FPS
def sc(i):  # scene start (seconds, at the cut)
    return CUTS[i] / FPS
def arp(f, d=0.12, g=1.0):
    t = tt(d); y = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t)
    return lp(y, 0.3) * np.exp(-t * 14) * 0.15 * g
def sweep(f0, f1, d, g=1.0):
    t = tt(d); f = f0 + (f1 - f0) * (t / d) ** 2
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.2, 0.05) * 0.2 * g
def beep(f=1000, d=0.12, g=1.0):
    t = tt(d); return np.sin(2 * np.pi * f * t) * env(d, 0.004, 0.02) * 0.3 * g
def glass(g=1.0):
    t = tt(1.0)
    y = hp(noise(1.0), 0.5) * np.exp(-t * 9) * 0.6
    for f in (2900, 3700, 4600, 5900):
        y += np.sin(2 * np.pi * f * t + f) * np.exp(-t * (5 + f / 2000)) * 0.08
    return y * g
def vinylstop(g=1.0, d=0.5):
    t = tt(d); f = 220 * (1 - t / d) ** 2 + 20
    y = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3))
    return y * env(d, 0.01, 0.05) * 0.35 * g
def printer(d=0.9, g=1.0):
    t = tt(d); y = lp(noise(d), 0.3) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 38 * t)))
    return y * env(d, 0.02, 0.05) * 0.35 * g
def till(g=1.0):
    out = np.zeros(int(1.2 * SR), np.float32)
    a = ding(1.0, 2093); out[: len(a)] += a[: len(out)].astype(np.float32)
    b = ding(0.8, 2637); s = int(0.07 * SR); out[s: s + len(b)] += b[: len(out) - s].astype(np.float32)
    for i in range(6):
        c = clink(0.6, 3000 + i * 300); s = int((0.12 + i * 0.03) * SR); out[s: s + len(c)] += c[: len(out) - s].astype(np.float32)
    return out * g
def gavel(g=1.0):
    t = tt(0.25)
    return (np.sin(2 * np.pi * 820 * t) * np.exp(-t * 45) + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 25) * 0.8) * 0.7 * g

# ======================= BED =======================
BPM = 128
B = 60 / BPM
ROOT = [45, 45, 41, 43]
INT = [0.85, 0.6, 0.7, 0.85, 0.45, 0.9, 0.55, 0.7]
for si in range(8):
    t0, t1 = sc(si), (sc(si + 1) if si < 7 else T)
    inten = INT[si]
    k = 0
    t = t0
    slow = si == 4 and t0 > 0
    while t < t1 - 0.02:
        bar = (k // 4) % 4; beat = k % 4; r = ROOT[bar]
        if slow and t >= H["zero"]:
            # slow-motion dip: only a pad + heartbeat-slow kick
            if beat == 0: add(mus, kick(0.4), t)
        else:
            if inten >= 0.5 and (beat in (0, 2) or inten > 0.85): add(mus, kick(0.9 * inten), t)
            if beat in (1, 3) and inten >= 0.5: add(mus, clap(0.6 * inten), t)
            for s2 in range(2): add(mus, hat(0.55 * max(0.4, inten), open_=(s2 == 1 and beat == 3)), t + s2 * B / 2)
            add(mus, bassnote(midi(r), 0.25, 0.9 * max(0.5, inten)), t)
            add(mus, bassnote(midi(r + (12 if beat % 2 else 0)), 0.2, 0.6 * max(0.5, inten)), t + B / 2)
            if inten >= 0.85:
                for s4 in range(4): add(mus, arp(midi(r + 24 + [0, 7, 12, 7][s4]), 0.1, 1.0), t + s4 * B / 4)
        if beat == 0 and k % 16 == 0:
            add(mus, pad([midi(r + 12), midi(r + 19), midi(r + 24)], min(B * 16, t1 - t), 1.0), t)
        k += 1
        t = t0 + k * B
def cut(t0, t1, fade=0.02, floor=0.0):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    mus[i0:i1] *= floor
    f = int(fade * SR)
    mus[max(0, i0 - f):i0] *= np.linspace(1, floor, min(f, i0))
    mus[i1:i1 + f] *= np.linspace(floor, 1, len(mus[i1:i1 + f]))
cut(HE["second1"], sc(1) - 0.05, 0.05, 0.15)            # silence under "one second"
cut(H["civilians3"], H["civilians3"] + 2 / FPS)          # music ducks out 2 frames
cut(H["freeze"], H["freeze"] + 3 / FPS)                  # all motion + music freeze 3 frames
cut(H["never5"], sc(5), 0.05)                            # bed drops out, VO alone
cut(H["deadline"], H["deadline"] + 4 / FPS)              # freeze silence
cut(T - 0.0, T)
add(mus, pad([midi(45), midi(52), midi(57), midi(64)], T - H["vote"], 2.2), H["vote"])  # resolves on the root

# ======================= WORD-HIT SFX =======================
G = 9.8
def land_time(h, cut=0.66, tilt=0.32, slide=1.0):
    cutY = h * cut; topH = h - cutY
    a = G * np.sin(tilt) * 0.85
    ts = np.sqrt(2 * slide / a)
    v = a * ts
    y0 = cutY + topH / 2 - slide * np.sin(tilt)
    vy0 = -v * np.sin(tilt)
    tl = (vy0 + np.sqrt(vy0 * vy0 + 2 * G * (y0 - topH / 2))) / G
    return 3 / FPS + ts + tl
# S1
add(sfx, chime(1046, 0.4), H["save"]); add(sfx, pad([midi(69), midi(76)], 1.2, 1.5), H["save"])
add(sfx, whoosh(0.35, 1.0), H["sukunas"] - 0.04)
add(sfx, boom(1.3, 1.4), fr("sukunas", 6)); add(sfx, thud(1.0, 45), fr("sukunas", 6))
add(sfx, chime(196, 1.0), H["domain1"]); add(sfx, drone(midi(33), 1.5, 1.2), H["domain1"])
add(sfx, tick(1.2, 2400), H["second1"] + 0.1)
# S2
add(sfx, rumble(0.6, 0.6), sc(1)); add(sfx, whoosh(0.6, 0.6), sc(1) + 0.2)
add(sfx, glass(1.0), H["closed"])
add(sfx, shing(0.9), fr("surehit", 0)); add(sfx, thud(0.6, 120), fr("surehit", 0))
add(sfx, boom(0.6, 1.0), H["surehit"] + land_time(44))
add(sfx, riser(1.5, 0.8), H["two2"]); add(sfx, boom(1.4, 1.8), H["two2"] + 1.5); add(sfx, thud(1.2, 38), H["two2"] + 1.5)
# S3
dis = fr("dismantle", 2)
add(sfx, shing(1.0), dis); add(sfx, creak(0.8, 1.0), dis + 0.15); add(sfx, boom(1.0, 1.4), dis + land_time(46)); add(sfx, glass(0.6), dis + 0.12)
clv = fr("cleave", 3)
add(sfx, shing(0.6), clv); add(sfx, lp(noise(0.35), 0.15) * np.exp(-tt(0.35) * 8) * 0.9, clv); add(sfx, thud(0.5, 80), clv + 0.05)
add(sfx, piano(midi(33), 3.0, 1.1), H["nothing"])
# S4
add(sfx, boom(1.8, 2.0), H["clash"]); add(sfx, glass(0.6), H["clash"]); add(sfx, crackle(1.0, 1.2), H["clash"] + 0.1)
for p in (H["clash"], H["immediately"], H["immediately"] + 0.4): add(sfx, whoosh(0.6, 0.6), p)
add(sfx, beep(1500, 0.08, 0.8), H["immediately"]); add(sfx, beep(1500, 0.08, 0.8), H["immediately"] + 0.2)
for i in range(10): add(sfx, glass(0.35), H["shatters"] + i / FPS)
add(sfx, thud(1.0, 60), H["shatters"])
add(sfx, sweep(1200, 200, 1.4, 0.7), H["vanishes"])
# S5
add(sfx, whoosh(0.6, 0.6), sc(4))
z0, z1 = H["zero"], HE["zero"]
for i in range(int(max(1, (z1 - z0) / 0.1))): add(sfx, tick(1.0, 3400), z0 + i * 0.1)
add(sfx, sweep(200, 900, 0.15, 1.0), z0); add(sfx, boom(0.6, 1.4), z0 + 0.13)
add(sfx, snapfx(1.3), H["never5"]); add(sfx, thud(0.6, 140), H["never5"])
# S6: six warps (implosion pop, pitch rising), the brake, counter lock, the long slash
opt_f = round(H["option3"] * FPS) - CUTS[5]
slow_f = round(H["slow"] * FPS) - CUTS[5]
W = [1.4, 1.2, 1.0, 0.8, 0.65, 0.5]
span = max(60, slow_f - opt_f - 4)
seg_f = [opt_f]
for w in W: seg_f.append(seg_f[-1] + w / sum(W) * span)
for i in range(6):
    out_t = (CUTS[5] + seg_f[i + 1] - 6) / FPS
    add(sfx, sweep(300 + i * 120, 1600 + i * 300, 0.2, 0.9), out_t); add(sfx, pop(0.9), out_t + 0.2)
    add(sfx, thud(0.5, 110), (CUTS[5] + seg_f[i]) / FPS)
add(sfx, scratch(1.1, 0.45), H["slow"] + 0.05)
add(sfx, shing(1.0), H["instant"]); add(sfx, whoosh(1.5, 0.9), H["instant"])
add(sfx, thud(1.1, 40), H["square"]); add(sfx, tick(1.2, 1200), H["square"])
add(sfx, click(1.4), H["canon"])
# S7
add(sfx, boom(1.0, 1.6), H["verdict"]); add(sfx, gavel(0.8), H["verdict"])
add(sfx, click(1.0), H["first7"] - 6 / FPS); add(sfx, click(0.8), H["first7"] - 4 / FPS)
add(sfx, shing(1.0), H["first7"]); add(sfx, whoosh(1.2, 0.9), H["first7"] + 0.05)
add(sfx, beep(880, 0.25, 1.0), H["deadline"])
add(sfx, glass(0.9), H["miss"] + 2 / FPS); add(sfx, thud(0.7, 90), H["miss"] + 2 / FPS)
# S8
add(sfx, chime(1318, 0.6), H["a8"]); add(sfx, tick(1.0, 2600), H["b8"])
add(sfx, thud(1.1, 70), H["vote"]); add(sfx, click(1.2), H["vote"])
# freeze silences also hold the SFX bed under the 4-frame freeze
i0 = int((H["deadline"] + 0.26) * SR); sfx[i0:i0 + int(4 / FPS * SR)] *= 0.1

# ======================= MIX =======================
def norm(x, p):
    return (x / max(1e-6, np.abs(x).max()) * p).astype(np.float32)
def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
write("out/ep43_music.wav", norm(mus, 0.9))
write("out/ep43_sfx.wav", norm(sfx, 0.9))
voice, out = sys.argv[1], sys.argv[2]
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={T},asplit=2[v][vk];"
      f"[1:a]aformat=channel_layouts=stereo,volume=0.42[m];[2:a]aformat=channel_layouts=stereo,volume=0.75[s];"
      f"[m][vk]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=280[md];"
      f"[v][md][s]amix=inputs=3:normalize=0:duration=first,atrim=0:{T},loudnorm=I=-14.8:TP=-1.0:LRA=11,volume=0.7dB,alimiter=limit=0.89:level=false")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-i", "out/ep43_music.wav", "-i", "out/ep43_sfx.wav",
                "-filter_complex", fc, "-ar", str(SR), out], check=True)
print("mix", out, f"{T:.2f}s")
