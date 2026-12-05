#!/usr/bin/env python3
"""Score + sound design for "Born a Jedi" (full cut), synthesised offline (no API credits needed).

  python3 scripts/score_full.py public/born-a-jedi-full/

Writes music.wav and sfx.wav (48 kHz stereo, 2088 frames @ 24 fps = 87 s). The cue sheet below follows
STORYBOARD.md: one continuous score so nothing "unlinks" between chapters, plus SFX on the exact frames
the picture uses (bolts, parries, the clash, the hilt, the stone, the ignitions...).
"""
import os, sys
import numpy as np
import soundfile as sf

SR = 48000
FPS = 24
TOTAL = 2088
N = int(TOTAL / FPS * SR)
rng = np.random.default_rng(7)


def fr(f):
    return int(f / FPS * SR)


def t_(n):
    return np.arange(n) / SR


def adsr(n, a=0.01, r=0.3):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # small signals only (SFX); pads use additive partials instead
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    """one-pole low-pass via scipy-free cumulative trick (vectorised in blocks)."""
    from scipy.signal import lfilter
    a = np.exp(-2 * np.pi * cutoff / SR)
    return lfilter([1 - a], [1, -a], x)


def hz(note):
    names = {"C": -9, "C#": -8, "Db": -8, "D": -7, "D#": -6, "Eb": -6, "E": -5, "F": -4, "F#": -3, "Gb": -3, "G": -2, "G#": -1, "Ab": -1, "A": 0, "A#": 1, "Bb": 1, "B": 2}
    n, o = note[:-1], int(note[-1])
    return 440 * 2 ** ((names[n] + (o - 4) * 12) / 12)


L = np.zeros(N)
R = np.zeros(N)


def mix(*sigs):
    n = max(len(x) for x in sigs)
    out = np.zeros(n)
    for x in sigs:
        out[: len(x)] += x
    return out


def add(sig, at, gain=1.0, pan=0.0, bus=None):
    a = fr(at) if isinstance(at, (int, np.integer)) else int(at * SR)
    if a >= N:
        return
    sig = sig[: N - a]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    (bus or (L, R))[0][a : a + len(sig)] += sig * gain * l * 1.41
    (bus or (L, R))[1][a : a + len(sig)] += sig * gain * r * 1.41


# ------------------------------------------------------------------------------------------------
# instruments
def pad(notes, dur, bright=0.5, a=1.2, r=1.6):
    n = int(dur * SR)
    t = t_(n)
    s = np.zeros(n)
    for k, nt in enumerate(notes):
        f0 = hz(nt)
        for det in (-0.12, 0.12):
            f = f0 * 2 ** (det / 12)
            for h in range(1, 7):
                s += np.sin(2 * np.pi * f * h * t + k + h) * (bright ** (h - 1)) / h
    s *= adsr(n, a, r) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.2 * t))
    return s / (len(notes) * 4)


def pluck(note, dur=1.2, bright=0.6):
    n = int(dur * SR)
    t = t_(n)
    f = hz(note)
    s = sum(np.sin(2 * np.pi * f * h * t) * (bright ** h) * np.exp(-t * (3 + h * 1.5)) for h in range(1, 6))
    return s * adsr(n, 0.004, 0.2) * 0.6


def bell(note, dur=2.5):
    n = int(dur * SR)
    t = t_(n)
    f = hz(note)
    ratios = [(1, 1), (2.76, 0.5), (5.4, 0.25), (8.93, 0.12)]
    return sum(np.sin(2 * np.pi * f * r * t) * g * np.exp(-t * (1.2 + r * 0.5)) for r, g in ratios) * adsr(n, 0.002, 0.3) * 0.5


def brass(notes, dur, a=0.15, r=0.6):
    n = int(dur * SR)
    t = t_(n)
    s = np.zeros(n)
    for nt in notes:
        f = hz(nt)
        swell = np.clip(t / max(a, 1e-3), 0, 1)
        for h in range(1, 10):
            s += np.sin(2 * np.pi * f * h * t) * (0.55 + 0.4 * swell) ** h / h
    return s * adsr(n, a, r) / (len(notes) * 3)


def drum(f0=60, dur=0.7, noise=0.3, decay=6):
    n = int(dur * SR)
    t = t_(n)
    pitch = f0 * (1 + 1.5 * np.exp(-t * 30))
    s = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t * decay)
    s += rng.normal(0, 1, n) * noise * np.exp(-t * decay * 4)
    return s * 0.9


def noise_burst(dur, cutoff, decay, a=0.005):
    n = int(dur * SR)
    t = t_(n)
    return lp_fast(rng.normal(0, 1, n), cutoff) * np.exp(-t * decay) * adsr(n, a, 0.05)


def whoosh(dur=0.8, f1=300, f2=3000):
    n = int(dur * SR)
    x = rng.normal(0, 1, n)
    from scipy.signal import butter, sosfilt
    out = np.zeros(n)
    seg = 960
    for i in range(0, n, seg):
        k = i / n
        fc = f1 + (f2 - f1) * np.sin(k * np.pi)
        sos = butter(2, [max(60, fc * 0.6), min(SR / 2 - 100, fc * 1.4)], btype="band", fs=SR, output="sos")
        out[i : i + seg] = sosfilt(sos, x[i : i + seg])
    return out * np.sin(np.linspace(0, np.pi, n)) ** 2 * 1.4


def chirp(f1, f2, dur, shape=1.0):
    n = int(dur * SR)
    t = t_(n)
    f = f1 * (f2 / f1) ** ((t / dur) ** shape)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4 / dur)


def hum(dur, f=82, wob=0.0):
    n = int(dur * SR)
    t = t_(n)
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f * 3 * t)
    s *= 1 + wob * np.sin(2 * np.pi * 5.5 * t)
    return s * adsr(n, 0.08, 0.3) * 0.3


# ================================================================================================
# MUSIC (cue sheet in frames). Key: D minor → D major.
MUS = (np.zeros(N), np.zeros(N))
def m(sig, at, g=1.0, pan=0.0):
    add(sig, at, g, pan, MUS)

S = lambda f: f / FPS  # frames → seconds

# Cold open (0–240): wonder → resolve
for i, ch in enumerate([["D3", "F3", "A3"], ["Bb2", "D3", "F3"], ["F3", "A3", "C4"], ["C3", "E3", "G3"]]):
    m(pad(ch, 3.1, 0.45), i * 60, 0.9)
for k in range(20):
    m(pluck(["D5", "A4", "F5", "A4", "Bb4", "F5", "D5", "F5", "A4", "C5", "F5", "C5", "G4", "C5", "E5", "G5", "A5", "E5", "D5", "A5"][k], 0.9), 4 + k * 12, 0.55, 0.3 * ((k % 2) * 2 - 1))
m(brass(["D3", "A3", "D4"], 2.4, 0.3), 176, 0.9)

# Ch2 (240–624): homecoming warmth (D major), tension for the raiders, soft for the kid
for i, ch in enumerate([["D3", "F#3", "A3"], ["G2", "B2", "D3"], ["A2", "C#3", "E3"], ["D3", "F#3", "A3"]]):
    m(pad(ch, 3.6, 0.5), 240 + i * 36 * 1.0 + (i * 0), 0.8) if False else None
CH2 = [(240, ["D3", "F#3", "A3"]), (300, ["G2", "B2", "D3"]), (342, ["A2", "C#3", "E3"]), (384, ["D3", "F3", "A3"]), (432, ["Bb2", "D3", "F3"]), (480, ["C3", "E3", "G3"]), (528, ["G2", "B2", "D3"]), (576, ["D3", "F#3", "A3"])]
for a, ch in CH2:
    m(pad(ch, 2.6, 0.5), a, 0.85)
for k in range(12):
    m(pluck(["F#4", "A4", "D5", "A4"][k % 4], 1.0), 246 + k * 12, 0.45, -0.3)
for k in range(10):  # raiders: low ostinato
    m(drum(70, 0.6, 0.15, 7), 392 + k * 12, 0.5)
for b in (50, 70, 90):
    m(drum(55, 1.0, 0.4, 4), 384 + b, 0.8)
for k, nt in enumerate(["A5", "F#5", "D5", "A4"]):  # the kid: music box
    m(bell(nt, 2.0), 540 + k * 14, 0.35, 0.2)

# Ch3 (624–828): the war
m(pad(["D2", "A2", "D3"], 3.2, 0.3), 624, 0.9)
m(drum(40, 2.0, 0.5, 2), 654, 1.0)  # the crack: low boom
for k in range(11):
    m(drum(62, 0.5, 0.25, 8), 696 + k * 12, 0.75)
    m(drum(90, 0.3, 0.2, 10), 702 + k * 12, 0.4)
for a, ch in [(696, ["D3", "A3", "D4"]), (744, ["Bb2", "F3", "Bb3"]), (792, ["C3", "G3", "C4"])]:
    m(brass(ch, 1.9, 0.08, 0.5), a, 0.65)
m(pad(["D2", "F2", "A2"], 5.6, 0.35), 696, 0.6)

# Ch4 (828–1236): the fall
m(pad(["D2", "Ab2", "D3"], 5.6, 0.25, 0.4, 1.0), 828, 0.9)  # tritone drone
m(pad(["C#3", "D3", "G#3"], 4.0, 0.3, 1.5, 1.0), 870, 0.35)
# 960: the clash, then silence for the hilt; heartbeat through the pull
for k in range(14):
    at = 1040 + k * 11
    m(drum(48, 0.35, 0.05, 12), at, 0.7)
    m(drum(44, 0.35, 0.05, 12), at + 4, 0.45)
m(pad(["D2", "A2", "C3", "F3"], 4.0, 0.3, 1.5, 1.0), 1050, 0.45)
m(pad(["D3", "F#3", "A3", "D4"], 3.2, 0.45, 0.6, 1.2), 1180, 0.7)  # the choice resolves to major

# Ch5 (1236–1524): the master, warm
CH5 = [(1236, ["D3", "F#3", "A3"]), (1284, ["B2", "D3", "F#3"]), (1332, ["G2", "B2", "D3"]), (1392, ["A2", "C#3", "E3"]), (1440, ["D3", "F#3", "A3"]), (1482, ["G3", "B3", "D4"])]
for a, ch in CH5:
    m(pad(ch, 2.8, 0.55), a, 0.85)
for k in range(16):
    m(pluck(["D5", "F#5", "A5", "F#5"][k % 4], 0.9, 0.5), 1240 + k * 12, 0.35, 0.3)
m(bell("A5", 2.0), 1378, 0.25)  # comic sting after the stone
m(bell("D6", 3.0), 1420, 0.5)  # the gift
for k, nt in enumerate(["D5", "F#5", "A5", "D6"]):
    m(bell(nt, 2.4), 1483 + k * 6, 0.45)  # it rises
m(brass(["D3", "A3", "D4", "F#4"], 2.0, 0.4), 1488, 0.5)

# Ch6 (1524–1872): the last day
m(pad(["D3", "A3", "E4"], 4.2, 0.4, 1.2, 1.5), 1524, 0.8)
m(pad(["G2", "D3", "B3"], 4.2, 0.4, 1.2, 1.5), 1600, 0.6)
m(pad(["D3", "F#3", "A3", "D4", "A4"], 5.0, 0.6, 2.2, 1.6), 1640, 0.9)  # choir-like swell for "one with the Force"
m(pad(["B2", "D3", "F#3"], 2.4, 0.3, 0.8, 1.2), 1760, 0.35)
m(brass(["D3", "A3", "D4"], 2.6, 0.35), 1822, 0.9)  # the apprentice ignites

# Ch7 (1872–2088): full circle → final chord
for i, ch in enumerate([["D3", "F3", "A3"], ["Bb2", "D3", "F3"], ["G2", "Bb2", "D3"]]):
    m(pad(ch, 2.6, 0.45), 1872 + i * 44, 0.8)
for k in range(10):
    m(pluck(["D5", "A4", "F5", "A4", "Bb4", "F5", "D5", "F5", "A4", "D5"][k], 0.9), 1876 + k * 12, 0.45, 0.25)
m(pad(["D2", "A2", "D3", "F#3", "A3", "D4"], 4.2, 0.5, 0.4, 2.6), 2004, 1.0)
m(bell("D5", 3.0), 2004, 0.5)

# ================================================================================================
# SFX
SFX = (np.zeros(N), np.zeros(N))
def s_(sig, at, g=1.0, pan=0.0):
    add(sig, at, g, pan, SFX)

# ambience beds
def bed(a, b, cutoff, g, wob=0.0):
    n = fr(b) - fr(a)
    x = lp_fast(rng.normal(0, 1, n), cutoff)
    t = t_(n)
    x *= (1 + wob * np.sin(2 * np.pi * 0.15 * t)) * adsr(n, 0.4, 0.4)
    s_(x, a, g)

bed(240, 300, 600, 0.10)          # 2A storm tail
bed(300, 624, 900, 0.10, 0.5)     # desert wind
bed(696, 828, 400, 0.20)          # battlefield rumble
bed(828, 1236, 700, 0.12, 0.3)    # fire / ash wind
bed(1236, 1524, 1400, 0.05, 0.4)  # temple breeze
bed(1524, 1872, 1100, 0.05, 0.4)  # dawn breeze
bed(1872, 2088, 800, 0.05)        # nursery

# cold open (the clip's own cues)
src = "public/born-a-jedi"
def load(p):
    import subprocess, io
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)
trial = load(f"{src}/sfx-trial.mp3")
ignite = load(f"{src}/sfx-ignite.mp3")
s_(trial, 72 - 4, 0.55)
s_(ignite, 168 + 12, 0.7)

# 2A/2B ship
s_(whoosh(1.6, 200, 2400), 292, 0.8, -0.4)
s_(hum(1.6, 55) * 1.5, 300, 0.6, -0.6)
s_(noise_burst(1.2, 500, 3), 332, 0.5)        # touchdown dust
# 2C raiders
s_(ignite, 384 + 26, 0.6)
for b in (44, 64, 84):
    s_(chirp(1800, 500, 0.18, 0.7), 384 + b, 0.45, 0.6)          # blaster bolt
    s_(mix(chirp(2600, 900, 0.22), noise_burst(0.12, 6000, 30) * 0.6), 384 + b + 6, 0.6, 0.0)  # deflect zing
    s_(noise_burst(0.5, 900, 8), 384 + b + 13, 0.35, 0.7)       # bolt hits the dirt
s_(hum(5.0, 82, 0.05), 384 + 30, 0.25)                          # blade hum
s_(whoosh(1.0, 150, 900), 384 + 104, 0.5, 0.8)                  # raiders flee
s_(chirp(900, 200, 0.4), 384 + 128, 0.3)                        # blade retract
s_(bell("A6", 1.6), 528 + 62, 0.25, 0.3)                        # eye glint chime
# 3A/3B
s_(hum(3.0, 110, 0.1) * 0.6, 624, 0.4)                          # holo hum
s_(mix(noise_burst(1.5, 300, 2.5), drum(35, 1.5, 0.2, 2)), 654, 0.7)  # the crack
s_(whoosh(0.6, 400, 2500), 688, 0.6, 0.6)                       # red flood
for (at, pan) in [(10, 0.5), (38, -0.6), (64, 0.3), (92, 0.8), (112, -0.3)]:
    s_(mix(noise_burst(1.8, 250, 2.2), drum(30, 1.4, 0.3, 2.5)), 696 + at, 0.7, pan)
s_(mix(noise_burst(2.2, 600, 1.8), drum(28, 2.0, 0.4, 1.6)), 822, 1.0, 0.4)  # near blast
# 4A–4C
s_(hum(5.5, 98, 0.04), 828, 0.18, -0.4)    # green hum
s_(hum(5.5, 73, 0.06), 828, 0.18, 0.5)     # red hum
s_(hum(5.5, 82, 0.05), 828, 0.15, 0.0)
s_(mix(noise_burst(0.6, 5000, 6), chirp(3000, 1200, 0.5), drum(50, 0.6, 0.5, 6)), 961, 1.0)  # clash
s_(chirp(700, 120, 0.35), 972, 0.4)        # blade off
for at, g in [(980, 0.6), (987, 0.35), (994, 0.2)]:
    s_(mix(bell("E7", 0.5), noise_burst(0.05, 8000, 60) * 0.5), at, g, 0.1)   # hilt clink + bounces
s_(noise_burst(1.6, 300, 1.5), 1000, 0.15)  # the hilt rolls
s_(hum(8.0, 82, 0.25), 1032, 0.3)           # the pull: distorted hum
s_(hum(2.0, 82, 0.02), 1182, 0.3)           # clean again
s_(whoosh(0.5, 300, 1200), 1228, 0.3)       # eyelids
# 5
s_(noise_burst(0.08, 3000, 40), 1370, 0.7, 0.5)   # stone clack
s_(noise_burst(0.06, 3000, 50), 1378, 0.3, 0.5)
s_(whoosh(0.7, 500, 1800), 1418, 0.3)              # sphere floats over
s_(whoosh(1.4, 600, 2600), 1496, 0.4)              # sphere rises
# 6
s_(whoosh(2.0, 800, 3200), 1680, 0.35)             # dissolving into light
s_(noise_burst(0.08, 2500, 40), 1747, 0.5, 0.2)    # sphere lands
s_(noise_burst(0.05, 2500, 50), 1752, 0.25, 0.2)
s_(noise_burst(1.4, 400, 1.6), 1752, 0.1, 0.3)     # rolls
s_(whoosh(0.5, 600, 2000), 1792, 0.4)              # the hilt flies to the hand
s_(ignite, 1788 + 34, 0.75)                        # ignition (callback)
s_(noise_burst(1.6, 400, 1.6), 1832, 0.12, 0.6)    # sphere rolls out
# 7
s_(noise_burst(2.0, 400, 1.2), 1872, 0.12, -0.6)   # sphere rolls in
s_(bell("A6", 2.0), 1872 + 100, 0.3, 0.2)          # the glint chime returns

# ------------------------------------------------------------------------------------------------
def reverb(l, r, wet=0.25):
    out_l, out_r = l.copy(), r.copy()
    for d, g in [(0.029, 0.5), (0.037, 0.45), (0.053, 0.4), (0.071, 0.33), (0.113, 0.25), (0.167, 0.18)]:
        k = int(d * SR)
        out_l[k:] += l[:-k] * g * wet
        out_r[k:] += r[:-k] * g * wet
    return out_l, out_r

out = sys.argv[1] if len(sys.argv) > 1 else "public/born-a-jedi-full"
os.makedirs(out, exist_ok=True)
ml, mr = reverb(*MUS, wet=0.6)
peak = max(np.abs(ml).max(), np.abs(mr).max())
sf.write(os.path.join(out, "music.wav"), np.stack([ml, mr], 1) / peak * 0.8, SR)
sl, sr_ = reverb(*SFX, wet=0.3)
peak = max(np.abs(sl).max(), np.abs(sr_).max())
sf.write(os.path.join(out, "sfx.wav"), np.stack([sl, sr_], 1) / peak * 0.9, SR)
print("wrote", out)
