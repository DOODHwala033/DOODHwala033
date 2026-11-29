"""Shared procedural instruments + SFX (numpy). Deterministic given the seed."""
import numpy as np
try:
    from scipy.signal import lfilter
except Exception:  # pragma: no cover
    lfilter = None
SR = 44100
rng = np.random.default_rng(7)
def tt(d):
    return np.arange(int(d * SR)) / SR
def lp(x, a):
    if lfilter is not None:
        return lfilter([a], [1, a - 1], x)
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x):
        s += a * (v - s); y[i] = s
    return y
def hp(x, a):
    return x - lp(x, a)
def noise(d):
    return rng.standard_normal(int(d * SR))
def midi(m):
    return 440 * 2 ** ((m - 69) / 12)
def env(d, a=0.01, r=0.1):
    t = tt(d)
    return np.minimum(1, t / max(a, 1e-4)) * np.minimum(1, np.maximum(0, d - t) / max(r, 1e-4))

# ---------------- instruments ----------------
def kick(g=1.0):
    t = tt(0.32); f = 48 + 95 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * g
def snare(g=1.0):
    t = tt(0.2); x = hp(noise(0.2), 0.3)
    return (x * 0.5 + np.sin(2 * np.pi * 190 * t) * 0.6) * np.exp(-t * 22) * 0.5 * g
def hat(g=1.0, open_=False):
    d = 0.18 if open_ else 0.04
    return hp(noise(d), 0.5) * np.exp(-tt(d) * (22 if open_ else 90)) * 0.22 * g
def clap(g=1.0):
    return hp(noise(0.14), 0.35) * np.exp(-tt(0.14) * 28) * 0.42 * g
def bassnote(f, d=0.22, g=1.0):
    t = tt(d); y = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t)
    return y * np.minimum(1, t / 0.005) * np.exp(-t * 6) * 0.45 * g
def pizz(f, d=0.25, g=1.0):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(4 * np.pi * f * t) + 0.2 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 14) * np.minimum(1, t / 0.003) * 0.3 * g
def marimba(f, d=0.4, g=1.0):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 25)) * 0.3 * g
def musicbox(f, d=0.9, g=1.0):
    t = tt(d)
    return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t)) * np.exp(-t * 4) * 0.18 * g
def brass(f, d=0.8, g=1.0, detune=0.0):
    t = tt(d); a = np.minimum(1, t / 0.05) * np.exp(-np.maximum(0, t - d * 0.6) * 6)
    y = sum(np.sin(2 * np.pi * f * (1 + detune) * k * t) / k ** 1.05 for k in range(1, 9))
    return lp(y, 0.22) * a * 0.2 * g
def strings(f, d=2.0, g=1.0):
    t = tt(d); a = np.minimum(1, t / 0.35) * np.minimum(1, np.maximum(0, d - t) / 0.3)
    y = sum(np.sin(2 * np.pi * f * (1 + det) * t + det * 50) for det in (-0.004, 0, 0.005))
    y += 0.4 * sum(np.sin(4 * np.pi * f * (1 + det) * t) for det in (-0.003, 0.004))
    return lp(y, 0.12) * a * 0.11 * g
def pad(freqs, d, g=1.0):
    t = tt(d); a = np.minimum(1, t / 0.4) * np.minimum(1, np.maximum(0, d - t) / 0.4)
    y = sum(np.sin(2 * np.pi * f * (1 + dt) * t) for f in freqs for dt in (-0.003, 0.004))
    return lp(y, 0.1) * a * 0.05 * g
def timpani(g=1.0, f0=65):
    t = tt(1.2); f = f0 + 25 * np.exp(-t * 15)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5) + 0.2 * lp(noise(1.2), 0.1) * np.exp(-t * 20)) * 0.7 * g
def piano(f, d=3.0, g=1.0):
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f * k * t * (1 + 0.0004 * k * k)) * np.exp(-t * (1.2 + k * 0.6)) / k for k in range(1, 7))
    return y * np.minimum(1, t / 0.004) * 0.45 * g
def drone(f, d, g=1.0):
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + np.sin(t * 0.7)) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return y * (0.75 + 0.25 * np.sin(t * 1.3)) * env(d, 0.4, 0.5) * 0.16 * g
def riser(d, g=1.0):
    t = tt(d); k = t / d
    return np.sin(2 * np.pi * np.cumsum(180 + 1500 * k ** 2) / SR) * k ** 2 * 0.18 * g + hp(noise(d), 0.3) * k ** 3 * 0.12 * g

# ---------------- SFX ----------------
def whoosh(d=0.4, g=1.0):
    x = noise(d); k = np.linspace(0, 1, len(x))
    y = lp(x, 0.08) * 0.6 + hp(lp(x, 0.35), 0.05) * 0.4
    return y * np.sin(np.pi * k) ** 1.5 * g
def thud(g=1.0, f0=55):
    t = tt(0.5); f = f0 + 90 * np.exp(-t * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8) * g
def boom(g=1.0, d=1.6):
    t = tt(d); f = 32 + 75 * np.exp(-t * 9)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.6 * lp(noise(d), 0.04)) * np.exp(-t * 2.4) * g
def click(g=1.0):
    return hp(noise(0.02), 0.3) * np.exp(-tt(0.02) * 200) * 0.6 * g
def tick(g=1.0, f=2800):
    t = tt(0.035)
    return (np.sin(2 * np.pi * f * t) * 0.6 + hp(noise(0.035), 0.4) * 0.5) * np.exp(-t * 150) * 0.35 * g
def clunk(g=1.0):
    t = tt(0.35)
    return (np.sin(2 * np.pi * 110 * t) * np.exp(-t * 18) + np.sin(2 * np.pi * 420 * t) * np.exp(-t * 30) * 0.5 + hp(noise(0.35), 0.2) * np.exp(-t * 60) * 0.6) * 0.8 * g
def ding(g=1.0, f=1318):
    t = tt(1.6)
    return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 2.0 * t) * np.exp(-t * 3) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 2.2) * 0.3 * g
def chime(f=1568, g=1.0):
    t = tt(1.2); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3) * 0.25 * g
def shing(g=1.0):
    t = tt(0.9)
    y = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * dcy) for f, dcy in ((2600, 4), (3900, 5), (5200, 7), (6870, 9)))
    return (y * 0.18 + hp(noise(0.9), 0.6) * np.exp(-t * 25) * 0.3) * g
def scratch(g=1.0, d=0.45):
    t = tt(d); f = 300 + 900 * np.abs(np.sin(t * 2 * np.pi * 4.5))
    y = lp(noise(d), 0.25) * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return y * env(d, 0.01, 0.08) * 0.9 * g
def stamp(g=1.0):
    return thud(0.9 * g, 90) + np.pad(click(0.8 * g), (0, int(0.48 * SR)))[: int(0.5 * SR)]
def paper(g=1.0, d=0.35):
    x = hp(noise(d), 0.25) * (rng.random(int(d * SR)) > 0.6)
    return lp(x, 0.6) * env(d, 0.01, 0.15) * 0.6 * g
def static(d, g=1.0):
    return hp(noise(d), 0.4) * env(d, 0.01, 0.05) * 0.25 * g
def crowd(d, g=1.0):
    t = tt(d)
    y = lp(noise(d), 0.06) * (0.7 + 0.3 * np.sin(t * 2.3)) + 0.25 * hp(lp(noise(d), 0.3), 0.08) * (0.5 + 0.5 * np.sin(t * 7))
    return y * env(d, 0.3, 0.6) * 0.8 * g
def rumble(d, g=1.0):
    return lp(noise(d), 0.012) * 6 * env(d, 0.5, 0.6) * g
def wind(d, g=1.0):
    t = tt(d); y = lp(noise(d), 0.03) * (0.6 + 0.4 * np.sin(t * 0.9))
    return hp(y, 0.002) * 3 * env(d, 0.6, 0.6) * g
def sigh(g=1.0, d=1.1):
    t = tt(d); x = lp(hp(noise(d), 0.02), 0.12)
    return x * np.sin(np.pi * t / d) ** 2 * np.exp(-t * 0.8) * 0.5 * g
def boing(g=1.0, d=0.7):
    t = tt(d); f = 180 + 140 * np.sin(t * 2 * np.pi * 9) * np.exp(-t * 4) + 60 * np.exp(-t * 3)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.45 * g
def snapfx(g=1.0):
    return hp(noise(0.05), 0.5) * np.exp(-tt(0.05) * 120) * 1.1 * g
def creak(d=1.0, g=1.0):
    t = tt(d); f = 90 + 40 * np.sin(t * 3)
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) > 0.3)
    return lp(y, 0.1) * env(d, 0.2, 0.2) * 0.12 * g
def dtmf(a, b, d=0.12, g=1.0):
    t = tt(d); return (np.sin(2 * np.pi * a * t) + np.sin(2 * np.pi * b * t)) * env(d, 0.005, 0.01) * 0.14 * g
def ring(g=1.0):
    t = tt(1.0); y = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * (np.sin(2 * np.pi * 20 * t) > 0)
    return y * env(1.0, 0.01, 0.05) * 0.13 * g
def slurp(g=1.0, d=0.6):
    t = tt(d); f = 500 + 1400 * (t / d)
    y = hp(lp(noise(d), 0.3), 0.05) * (0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f) / SR))
    return y * env(d, 0.03, 0.1) * 0.7 * g
def trombone(g=1.0):
    out = np.zeros(int(2.6 * SR), np.float32)
    for i, (m, d) in enumerate(((58, 0.42), (57, 0.42), (56, 0.42), (55, 1.2))):
        t = tt(d); f = midi(m) * (1 + 0.012 * np.sin(t * 2 * np.pi * 5.5) * (t > 0.15))
        y = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 7))
        y = lp(y, 0.18) * env(d, 0.04, 0.12) * 0.22
        s = int(i * 0.45 * SR); out[s: s + len(y)] += y[: len(out) - s].astype(np.float32)
    return out * g
def tada(g=1.0):
    out = np.zeros(int(1.4 * SR), np.float32)
    for i, m in enumerate((72, 76, 79, 84)):
        y = brass(midi(m), 0.9 if i == 3 else 0.14, 1.0)
        s = int(i * 0.09 * SR); out[s: s + len(y)] += y[: len(out) - s].astype(np.float32)
    return out * g
def harp_gliss(up=True, d=0.9, g=1.0):
    out = np.zeros(int((d + 1.0) * SR), np.float32)
    notes = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]
    if not up: notes = notes[::-1]
    for i, m in enumerate(notes):
        y = pizz(midi(m), 0.8, 0.8); s = int(i * d / len(notes) * SR)
        out[s: s + len(y)] += y[: len(out) - s].astype(np.float32)
    return out * g
def clink(g=1.0, f=3100):
    t = tt(0.3); return (np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t * 18) * 0.2 * g
def mmm(g=1.0, d=0.9, f=125):
    t = tt(d); fr = f * (1 + 0.05 * np.sin(np.pi * t / d))
    y = sum(np.sin(2 * np.pi * np.cumsum(fr * k) / SR) * (1.0 if k < 3 else 0.25) / k for k in range(1, 6))
    return lp(y, 0.08) * env(d, 0.08, 0.25) * 0.35 * g
def crackle(d=0.8, g=1.0):
    x = noise(d) * (rng.random(int(d * SR)) > 0.985); return x * env(d, 0.05, 0.2) * g
def pop(g=1.0):
    t = tt(0.08); f = 900 + 1200 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 40) * 0.35 * g

def grid(t0, t1, bpm, div=1):
    step = 60 / bpm / div; k = 0; t = t0
    while t < t1 - 0.01:
        yield k, t
        k += 1; t = t0 + k * step

