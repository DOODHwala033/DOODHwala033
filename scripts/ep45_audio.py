"""EP45 sound: InkRush "Black Flash" bed (128 BPM dark minor) wall-to-wall,
~6-7 dB under the VO, ONE slight dip (beat 6, the 0.25x replay). SFX sit on
the same frames as src/Ep45/fight.ts (swings, ghost preview, the clip, the
replay, the verdict freeze).
Usage: python3 scripts/ep45_audio.py <voice.wav (out/ep45_voice.wav, or decode public/ep45/voice.mp3)> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
src = open("src/Ep45/timing.ts").read()
SC = json.loads(re.search(r"SCENE_STARTS = (\[[^\]]*\])", src).group(1))
DUR_F = int(re.search(r"DURATION = (\d+)", src).group(1))
H = json.loads(re.search(r"HITS: Record<string, number> = (\{[^}]*\})", src).group(1))
S = [0 if i == 0 else round(x * FPS) for i, x in enumerate(SC)]
hf = lambda k: round(H[k] * FPS)
SW1, C, GS, LEAD, LATE = 5, hf("still5"), hf("ahead"), 15, 4
T = DUR_F / FPS
SR = L.SR
n = int(T * SR)
mus = np.zeros(n, np.float32)
sfx = np.zeros(n, np.float32)
def add(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = x[: max(0, n - i)]
    buf[i: i + len(x)] += (x * g).astype(np.float32)
def sc(i):
    return S[i] / FPS
fr = lambda f: f / FPS
def replay(g):  # sim frame in the 0.25x replay -> real seconds
    return (S[5] + (g - (C - 40)) * 4) / FPS
def stretch(x, k):  # slow a sound down by k (pitch drops with it)
    idx = np.arange(0, len(x) - 1, 1 / k)
    return np.interp(idx, np.arange(len(x)), x).astype(np.float32)
def lowtick(g=1.0):
    t = tt(0.25)
    y = np.sin(2 * np.pi * 180 * t) * np.exp(-t * 30) * 0.6 * g; c = click(0.3 * g); y = y.copy(); y[: len(c)] += c
    return y
def shimmer(d=0.8, g=1.0):
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f * t + i) * (0.5 + 0.5 * np.sin(2 * np.pi * (5 + i) * t)) for i, f in enumerate((1760, 2217, 2637, 3520)))
    return (y * env(d, 0.15, 0.4) * 0.06 * g).astype(np.float32)
def arp(f, d=0.12, g=1.0):
    t = tt(d); y = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t)
    return lp(y, 0.3) * np.exp(-t * 14) * 0.15 * g
def swing(at_s, g=1.0, slow=1.0):
    w = whoosh(0.32, 0.95 * g); sh = shing(0.35 * g)
    if slow != 1.0:
        w, sh = stretch(w, slow), stretch(sh, slow)
    add(sfx, w, at_s - 3 / FPS * slow)
    add(sfx, sh, at_s - 1 / FPS * slow, 0.5)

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
# the only dip: beat 6 sits ~3 dB lower (slight), eases back for the verdict
i0, i1 = int(sc(5) * SR), int(sc(6) * SR)
f = int(0.3 * SR)
mus[i0:i1] *= 0.7
mus[i0 - f:i0] *= np.linspace(1, 0.7, f)
mus[i1:i1 + f] *= np.linspace(0.7, 1, f)

# ---------------------------------------------------------------- cues
# beat 1: lightning crackle + the frame-0 swing whoosh; chips slam; ghost flicker
add(sfx, crackle(0.6, 0.9), 0.0)
swing(fr(SW1), 1.0)
add(sfx, thud(0.6, 70), 0.1)
add(sfx, shimmer(0.3, 0.8), 0.0)
add(sfx, rumble(1.6, 0.5), 0.0)
# beat 2: one low tick
add(sfx, lowtick(1.3), H["not2"])
# beat 3: soft shimmer while the ghost previews the swing; tick on the chip flip
add(sfx, shimmer(1.8, 1.0), fr(GS - 34))
swing(fr(GS), 0.45)
add(sfx, tick(0.7, 2400), H["reading"])
add(sfx, chime(1318, 0.35), H["reading"])
# beat 4: kick thump, net ripple, low crowd 'ooh'
kick_f = hf("corner") - 6
add(sfx, thud(1.0, 80), fr(kick_f)); add(sfx, click(0.5), fr(kick_f))
add(sfx, whoosh(0.4, 0.4), fr(kick_f + 2))
add(sfx, lp(noise(0.5), 0.35) * env(0.5, 0.01, 0.3) * 0.35, fr(kick_f + 16))
add(sfx, crowd(1.4, 0.35), fr(kick_f + 18))
# beat 5: ghost shimmer 0.5 s early, lightning crawls on the wind-up, swing, BOOM
add(sfx, shimmer(1.2, 1.0), fr(C - 48))
add(sfx, crackle(0.7, 0.9), fr(C - 26))
add(sfx, whoosh(0.3, 0.5), fr(C - LEAD - 3))  # the ghost's swing (soft)
swing(fr(C), 1.1)
add(sfx, boom(1.3, 1.4), fr(C)); add(sfx, thud(1.2, 48), fr(C)); add(sfx, clunk(0.6), fr(C))
add(sfx, paper(0.6, 0.25), fr(C + 1))  # sleeve tear
for i in range(3):
    add(sfx, click(0.5), fr(C + 14 + i * 4))  # debris chips land
# beat 6: the 0.25x replay - slowed whooshes, a tick per frame of lag
swing(replay(C - LEAD), 0.5, slow=3.0)
swing(replay(C) - 0.05, 0.9, slow=3.0)
lean_ghost = C - 12
for i in range(LATE + 1):
    add(sfx, tick(0.8, 2600), replay(lean_ghost + i))
add(sfx, drone(midi(33), sc(6) - sc(5), 0.6), sc(5))
# beat 7: freeze on contact; the stamp is the loudest moment
add(sfx, boom(1.2, 1.2), sc(6))
add(sfx, stamp(2.4), sc(6) + 0.05); add(sfx, boom(1.8, 1.8), sc(6) + 0.05); add(sfx, thud(1.6, 42), sc(6) + 0.05)
add(sfx, chime(988, 0.5), sc(6) + 0.4)
# beat 8: soft tick, cards whoosh in
add(sfx, whoosh(0.35, 0.5), H["a8"] - 0.07); add(sfx, whoosh(0.35, 0.5), H["b8"] - 0.07)
add(sfx, tick(0.6, 2000), H["wins"])

# ---------------------------------------------------------------- mix
def norm(x, p):
    return (x / max(1e-6, np.abs(x).max()) * p).astype(np.float32)
def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
write("out/ep45_music.wav", norm(mus, 0.9))
write("out/ep45_sfx.wav", norm(sfx, 0.9))
voice, out = sys.argv[1], sys.argv[2]
fc = (f"[0:a]aresample={SR},aformat=channel_layouts=stereo,apad=whole_dur={T},asplit=2[v][vk];"
      f"[1:a]aformat=channel_layouts=stereo,volume=0.36[m];[2:a]aformat=channel_layouts=stereo,volume=0.7[s];"
      f"[m][vk]sidechaincompress=threshold=0.05:ratio=3:attack=20:release=300[md];"
      f"[v][md][s]amix=inputs=3:normalize=0:duration=first,atrim=0:{T},loudnorm=I=-14.8:TP=-1.0:LRA=11,volume=0.7dB,alimiter=limit=0.87:level=false")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", voice, "-i", "out/ep45_music.wav", "-i", "out/ep45_sfx.wav",
                "-filter_complex", fc, "-ar", str(SR), out], check=True)
print("mix", out, f"{T:.2f}s")
