"""EP44 sound: InkRush "Black Flash" bed (128 BPM dark minor) wall-to-wall,
~6-7 dB under the VO, with ONE dip (beat 6). SFX come from the fight schedule
itself (out/ep44_events.json, exported from src/Ep44/fight.ts), so every snap,
swap, slash, punch and block on screen has its sound on the same frame.
Usage: python3 scripts/ep44_audio.py <voice.wav> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
src = open("src/Ep44/timing.ts").read()
SC = json.loads(re.search(r"SCENE_STARTS = (\[[^\]]*\])", src).group(1))
DUR_F = int(re.search(r"DURATION = (\d+)", src).group(1))
H = json.loads(re.search(r"HITS: Record<string, number> = (\{[^}]*\})", src).group(1))
EV = json.load(open("out/ep44_events.json"))
S = EV["S"]
F0, F1 = EV["freeze"]
T = DUR_F / FPS
SR = L.SR
n = int(T * SR)
mus = np.zeros(n, np.float32)
sfx = np.zeros(n, np.float32)
def add(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = x[: max(0, n - i)]
    buf[i: i + len(x)] += (x * g).astype(np.float32)
def real(at):  # sim frame -> real frame (the verdict freeze holds 12 frames)
    return at if at <= F0 else at + (F1 - F0) - 1
def sec(at):
    return real(at) / FPS
def sc(i):
    return S[i] / FPS

# ---------------------------------------------------------------- instruments
def vibraslap(g=1.0):
    d = 0.55; t = tt(d)
    rattle = hp(noise(d), 0.4) * (0.45 + 0.55 * np.maximum(0, np.sin(2 * np.pi * 31 * t)) ** 3)
    body = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in ((820, 9), (1240, 12), (2310, 16)))
    y = (rattle * 0.6 + body * 0.12) * np.exp(-t * 6)
    y[: int(0.004 * SR)] += 0.8  # the wooden crack
    return lp(y, 0.6) * 0.55 * g
def swapfx(g=1.0):
    d = 0.18; t = tt(d); f = 1800 * np.exp(-t * 18) + 200
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.002, 0.08) * 0.28 * g
def slashfx(g=1.0):
    d = 0.32; t = tt(d)
    y = hp(noise(d), 0.6) * np.exp(-t * 14) * 0.7; sh = shing(0.5)[: len(t)]; y[: len(sh)] += sh
    return y * g
def blockfx(g=1.0):
    y = thud(0.9 * g, 95).copy(); c = click(0.6 * g); y[: len(c)] += c
    return y
def scrape(g=1.0, d=0.35):
    t = tt(d)
    return lp(noise(d), 0.12) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * env(d, 0.03, 0.1) * 0.5 * g
def lowtick(g=1.0):
    t = tt(0.25)
    y = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) * 0.6 * g; c = click(0.3 * g); y[: len(c)] += c
    return y
def arp(f, d=0.12, g=1.0):
    t = tt(d); y = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t)
    return lp(y, 0.3) * np.exp(-t * 14) * 0.15 * g

# ---------------------------------------------------------------- the bed
BPM = 128
B = 60 / BPM
ROOT = [45, 45, 41, 43]
k = 0
t = 0.0
while t < T - 0.02:
    bar = (k // 4) % 4; beat = k % 4; r = ROOT[bar]
    s6 = sc(5) <= t < sc(6)
    add(mus, kick(0.85), t) if (beat in (0, 2) or not s6) else None
    if beat in (1, 3): add(mus, clap(0.55), t)
    for s2 in range(2): add(mus, hat(0.5, open_=(s2 == 1 and beat == 3)), t + s2 * B / 2)
    add(mus, bassnote(midi(r), 0.25, 0.85), t)
    add(mus, bassnote(midi(r + (12 if beat % 2 else 0)), 0.2, 0.55), t + B / 2)
    if not s6 and sc(2) <= t < sc(3) or sc(4) <= t < sc(5):
        for s4 in range(4): add(mus, arp(midi(r + 24 + [0, 7, 12, 7][s4]), 0.1, 0.9), t + s4 * B / 4)
    if beat == 0 and k % 16 == 0:
        add(mus, pad([midi(r + 12), midi(r + 19), midi(r + 24)], min(B * 16, T - t), 1.0), t)
    k += 1
    t = k * B
# the only dip: beat 6 sits ~5 dB lower, eases back for the verdict
i0, i1 = int(sc(5) * SR), int(sc(6) * SR)
f = int(0.3 * SR)
mus[i0:i1] *= 0.55
mus[i0 - f:i0] *= np.linspace(1, 0.55, f)
mus[i1:i1 + f] *= np.linspace(0.55, 1, f)

# ---------------------------------------------------------------- schedule SFX
for sw in EV["swaps"]:
    at = sw["at"]
    tsec = sec(at)
    if sw["a"] == "T" or sw["b"] == "T":
        add(sfx, vibraslap(0.9), tsec - 1 / FPS)
    add(sfx, swapfx(1.0), tsec)
for sl in EV["slashes"]:
    a = sec(sl["at"])
    add(sfx, whoosh(0.35, 0.9), a - sl["travel"] / FPS)
    add(sfx, slashfx(1.0), a)
for b in EV["blocks"]:
    a = sec(b["at"])
    add(sfx, whoosh(0.2, 0.5), a - 6 / FPS)  # the punch
    add(sfx, blockfx(1.1), a)
# beat 1: hook snap + slash whoosh already in the schedule; chips slam
add(sfx, thud(0.6, 70), sc(0) + 0.15)
# beat 2: one low tick on "isn't"
add(sfx, lowtick(1.3), H["isnt"])
# beat 3: rising tick rate through the burst
t0, t1 = H["vibraslap"], H["fifty3"]
tk = t0; gap = 0.18
while tk < t1:
    add(sfx, tick(0.5, 2600), tk); tk += gap; gap = max(0.05, gap * 0.85)
# beat 4: cups (scrapes per shuffle, one pop under the new cup)
for a, b in ((26, 40), (44, 58), (62, 76), (80, 92)):
    add(sfx, scrape(0.9, (b - a) / FPS), sc(3) + a / FPS)
add(sfx, scrape(0.6, 0.2), H["targets"])
add(sfx, pop(1.2), H["teleport"]); add(sfx, chime(1568, 0.5), H["teleport"])
# beat 6: tick rate slows, then stops (Sukuna waits)
tk = sc(5); gap = 0.12
while tk < H["hit"]:
    add(sfx, tick(0.45, 2200), tk); tk += gap; gap *= 1.22
add(sfx, drone(midi(33), H["activations"] - H["one"] + 1.5, 0.9), H["one"])  # the charge builds
add(sfx, riser(max(0.5, H["verdict"] - H["one"]), 0.6), H["one"])
# beat 7: freeze hit + the stamp, loudest moment
add(sfx, boom(1.2, 1.4), F0 / FPS)
add(sfx, stamp(2.2), H["scramble"]); add(sfx, boom(1.6, 1.8), H["scramble"]); add(sfx, thud(1.4, 42), H["scramble"])
add(sfx, chime(988, 0.5), H["aim"])
# beat 8: soft tick, cards whoosh in
add(sfx, whoosh(0.35, 0.5), H["a8"] - 0.07); add(sfx, whoosh(0.35, 0.5), H["b8"] - 0.07)
add(sfx, tick(0.6, 2000), H["rhythm8"])

# ---------------------------------------------------------------- mix
def norm(x, p):
    return (x / max(1e-6, np.abs(x).max()) * p).astype(np.float32)
def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
write("out/ep44_music.wav", norm(mus, 0.9))
write("out/ep44_sfx.wav", norm(sfx, 0.9))
voice, out = sys.argv[1], sys.argv[2]
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={T},asplit=2[v][vk];"
      f"[1:a]aformat=channel_layouts=stereo,volume=0.36[m];[2:a]aformat=channel_layouts=stereo,volume=0.7[s];"
      f"[m][vk]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[md];"
      f"[v][md][s]amix=inputs=3:normalize=0:duration=first,atrim=0:{T},loudnorm=I=-14.8:TP=-1.0:LRA=11,volume=0.7dB,alimiter=limit=0.89:level=false")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-i", "out/ep44_music.wav", "-i", "out/ep44_sfx.wav",
                "-filter_complex", fc, "-ar", str(SR), out], check=True)
print("mix", out, f"{T:.2f}s")
