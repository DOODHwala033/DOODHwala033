"""EP42 sound: InkRush bed (128 BPM dark minor, Yasseruto Black-Flash style) ducked
to ~35% under the VO, dipping out for 0.3 s on "Loophole dead." and returning on
S5; SFX are word-hit driven only (storyboard tables). Times come from
src/Ep42/timing.ts. Usage: python3 scripts/ep42_audio.py <voice.wav> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
src = open("src/Ep42/timing.ts").read()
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
ROOT = [45, 45, 41, 43]  # A A F G
# per scene intensity (drums, arp) - the bed shapes the emotion arc
INT = [0.85, 0.55, 0.5, 0.95, 0.45, 1.0, 0.0, 0.9]
for si in range(8):
    t0, t1 = sc(si), (sc(si + 1) if si < 7 else T)
    inten = INT[si]
    if si == 6:
        # S7 grave: only a low pad + sub; it stops dead on "containment?"
        stop = H["containment"]
        add(mus, pad([midi(45), midi(52), midi(57)], stop - t0, 2.4), t0)
        add(mus, drone(midi(33), stop - t0, 0.9), t0)
        continue
    k = 0
    t = t0
    while t < t1 - 0.02:
        bar = (k // 4) % 4; beat = k % 4; r = ROOT[bar]
        if inten >= 0.5 and (beat in (0, 2) or inten > 0.9):
            add(mus, kick(0.9 * inten), t)
        if beat in (1, 3) and inten >= 0.5:
            add(mus, clap(0.6 * inten), t)
        for s2 in range(2):
            add(mus, hat(0.6 * max(0.4, inten), open_=(s2 == 1 and beat == 3)), t + s2 * B / 2)
        add(mus, bassnote(midi(r), 0.25, 0.9 * max(0.5, inten)), t)
        add(mus, bassnote(midi(r + (12 if beat % 2 else 0)), 0.2, 0.6 * max(0.5, inten)), t + B / 2)
        if inten >= 0.85:
            for s4 in range(4):
                add(mus, arp(midi(r + 24 + [0, 7, 12, 7][s4]), 0.1, 1.0), t + s4 * B / 4)
        if beat == 0 and k % 16 == 0:
            add(mus, pad([midi(r + 12), midi(r + 19), midi(r + 24)], min(B * 16, t1 - t), 1.0), t)
        k += 1
        t = t0 + k * B
    # S2 warm flashback pocket: a music box over the Denji vignette
    if si == 1:
        for i, m in enumerate((76, 79, 83, 79, 76, 74, 76, 79)):
            add(mus, musicbox(midi(m), 0.9, 1.2), fr("denji", 0) + i * 0.28)
def cut(t0, t1, fade=0.03, floor=0.0):
    i0, i1 = int(t0 * SR), int(t1 * SR)
    mus[i0:i1] *= floor
    f = int(fade * SR)
    mus[max(0, i0 - f):i0] *= np.linspace(1, floor, min(f, i0))
    mus[i1:i1 + f] *= np.linspace(floor, 1, len(mus[i1:i1 + f]))
cut(H["dead"], H["dead"] + 0.3)                     # music dips out 0.3 s on "Loophole dead."
cut(H["erasure"] + 0.35, H["erasure"] + 1.25)        # one beat of pure purple silence
cut(H["nothing"], sc(5), 0.05, 0.25)                 # "change nothing": the silence is the hit
mus[int(H["containment"] * SR):int(sc(7) * SR)] = 0  # cut to black on the question

# ======================= WORD-HIT SFX =======================
# S1 the snap: four face slams (top, sides, front), eyes blink, ticks, vinyl stop
snap = H["snaps"]
for j, d in enumerate((3, 6, 9, 13)):
    add(sfx, thud(1.1 if j == 3 else 0.7, 48), fr("snaps", d)); add(sfx, click(1.0), fr("snaps", d))
add(sfx, boom(0.9, 1.4), fr("snaps", 13)); add(sfx, whoosh(0.3, 0.9), snap - 0.02)
for k_ in ("blood", "injury", "citizen1"):
    add(sfx, pop(0.8), H[k_]); add(sfx, ding(0.5, 1760), H[k_] + 0.03)
add(sfx, vinylstop(1.0, 0.25), H["firsthand"]); add(sfx, static(0.13, 0.6), H["firsthand"])
# S2 heart balloon pop, devotion glow / malice grey, swat, record scratch + bonk
add(sfx, pop(1.4), fr("bleeds", 4)); add(sfx, snapfx(1.0), fr("bleeds", 4))
add(sfx, chime(1568, 0.6), H["devotion"]); add(sfx, thud(0.4, 90), H["malice"])
gcut = H["copy"] - 3 / FPS
add(sfx, chime(2637, 0.35), gcut + 6 / FPS); add(sfx, whoosh(0.25, 0.8), gcut + 14 / FPS)
add(sfx, scratch(1.0, 0.4), H["six"] - 0.04)
bonk = H["six"] - 3 / FPS + 12 / FPS
add(sfx, boing(0.8, 0.5), bonk); add(sfx, thud(0.6, 160), bonk)
# S3 katana slash, Dismantle blips, threads shimmer, THEORY stamp (hollow) + wobble
add(sfx, shing(1.0), fr("target", 4)); add(sfx, whoosh(0.25, 1.0), fr("target", -6))
for i in range(4): add(sfx, beep(1800 + i * 300, 0.04, 0.5), H["yuji"] + i * 0.05)
add(sfx, harp_gliss(True, 0.7, 0.6), H["bypasses"])
add(sfx, thud(0.6, 110), H["plausible"]); add(sfx, boing(0.35, 0.6), H["never"])
# S4 glass crack, floods surge + shake, fried sparks, snap-zoom, FAILED low thud
add(sfx, glass(1.0), H["shatter"])
add(sfx, riser(H["floods"] - H["unlimited"] + 0.2, 0.9), H["unlimited"]); add(sfx, boom(1.0, 1.2), H["floods"]); add(sfx, whoosh(0.6, 0.8), H["floods"])
add(sfx, crackle(1.2, 1.4), H["fried"]); add(sfx, crackle(0.8, 1.0), H["fried"] + 0.4)
add(sfx, whoosh(0.2, 1.0), H["citizen4"] - 0.1); add(sfx, creak(0.5, 1.2), H["citizen4"] + 0.1)
add(sfx, thud(1.3, 42), H["dead"]); add(sfx, stamp(0.9), H["dead"])
# S5 knife sweep (lights dip), damage spark down a thread, ECG beeps twice, then nothing
add(sfx, whoosh(0.3, 0.9), H["assassinate"]); add(sfx, shing(0.3), H["assassinate"] + 0.05)
add(sfx, sweep(600, 2400, 0.75, 1.0), H["redirects"]); add(sfx, thud(0.5, 120), H["redirects"] + 0.75)
add(sfx, beep(1000, 0.12, 0.9), H["heartbeat"] + 0.05); add(sfx, beep(1000, 0.12, 0.9), H["heartbeat"] + 0.75)
# S6 comment pop, rising hum into the merge, detonation, purple drains note by note, receipt + till
add(sfx, pop(0.9), H["comment"])
add(sfx, sweep(110, 440, H["erasure"] - H["hollow"], 1.2), H["hollow"])
add(sfx, boom(1.6, 1.8), H["erasure"]); add(sfx, glass(0.6), H["erasure"] + 0.02)
steps = [H["except"], H["except"] + 0.3, H["except"] + 0.6, H["fatal6"]]
for i, s in enumerate(steps): add(sfx, piano(midi(64 - i * 3), 0.8, 0.5), s)
add(sfx, printer(0.8, 0.9), H["contract6"] - 0.05); add(sfx, till(0.55), H["bills"] + 0.25)
# S7 gavel + banner, gold ring, five card crackles, single piano note on "containment?"
add(sfx, gavel(1.0), H["verdict"]); add(sfx, thud(0.6, 70), H["verdict"] + 0.02)
add(sfx, chime(1318, 0.6), H["clean"]); add(sfx, chime(1975, 0.4), H["clean"] + 0.12)
for i in range(5): add(sfx, crackle(0.5, 0.9), H["gambles"] + i * 7 / FPS)
add(sfx, piano(midi(45), 3.0, 1.2), H["containment"])
# S8 cards slam + bump, gold flash, violet flash
v0 = H["vote"] - 2 / FPS
add(sfx, whoosh(0.3, 0.9), v0); add(sfx, thud(1.0, 70), v0 + 0.32); add(sfx, click(1.2), v0 + 0.32)
add(sfx, chime(1568, 0.6), H["prA"]); add(sfx, chime(1046, 0.6), H["hpB"])

# ======================= MIX =======================
def norm(x, p):
    return (x / max(1e-6, np.abs(x).max()) * p).astype(np.float32)
def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
write("out/ep42_music.wav", norm(mus, 0.9))
write("out/ep42_sfx.wav", norm(sfx, 0.9))
voice, out = sys.argv[1], sys.argv[2]
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={T},asplit=2[v][vk];"
      f"[1:a]aformat=channel_layouts=stereo,volume=0.42[m];[2:a]aformat=channel_layouts=stereo,volume=0.75[s];"
      f"[m][vk]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=280[md];"
      f"[v][md][s]amix=inputs=3:normalize=0:duration=first,atrim=0:{T},loudnorm=I=-14.8:TP=-1.0:LRA=11,volume=0.7dB,alimiter=limit=0.89:level=false")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-i", "out/ep42_music.wav", "-i", "out/ep42_sfx.wav",
                "-filter_complex", fc, "-ar", str(SR), out], check=True)
print("mix", out, f"{T:.2f}s")
