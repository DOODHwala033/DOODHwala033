"""EP47 sound: STEREO is storytelling. VO always centred.
- Grant: one dry snap hard LEFT, the same snap hard RIGHT, deep wide impact on the flash.
- Beat 2: heartbeat close-centre, breathing pans L->R, whispers scatter, footsteps
  follow the walker, traffic outside; the room swells under the last line.
- Beat 3: inhale CENTRE, fabric LEFT, heel scrape RIGHT, punch whoosh PAST the
  camera (misses).
- Beat 4: chips clatter CENTRE; the tremor = a brief pitch wobble on "in".
- Beat 5: clap CENTRE, pulse whoosh out, the true echo tick 58 ms later, digital
  tone on the 9.95 m stamp.
- Beat 6: two tones alternate L/R (the cents gap shrinks), correct ticks, a clean
  melody fragment. The mix breathes.
- Beat 7: full overlap swell -> HARD CUT -> one heartbeat CENTRE; one low dry
  impact under Zenitsu's reflection.
- Beat 8: the question breathes; the loop seam snap fires LEFT.
Bed (InkRush standard) ~6-7 dB under VO; swells only in beat 2; hard-cuts at
beat 7's collapse and stays out.
Usage: python3 scripts/ep47_audio.py <voice.wav (out/ep47_voice.wav)> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
SR = L.SR
E = json.load(open("out/ep47_events.json"))
S, END, H, HE = E["S"], E["END"], E["HITS"], E["HIT_ENDS"]
T = END / FPS
n = int(T * SR)
music = np.zeros(n, np.float32)
amb = [np.zeros(n, np.float32), np.zeros(n, np.float32)]  # world layers (stereo)
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
sec = lambda fr: fr / FPS
rng = np.random.default_rng(47)


def put(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = np.asarray(x, np.float32)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g


def pan(bus, x, t, p, g=1.0):  # p -1 hard left .. +1 hard right (constant power)
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    put(bus[0], x, t, g * np.cos(a)); put(bus[1], x, t, g * np.sin(a))


def centre(bus, x, t, g=1.0):
    pan(bus, x, t, 0.0, g)


def moving(bus, x, t, p0, p1, g=1.0, blk=512):  # pan sweeps p0 -> p1 across the sound
    m = len(x)
    for k0 in range(0, m, blk):
        p = p0 + (p1 - p0) * (k0 / max(1, m))
        pan(bus, x[k0:k0 + blk], t + k0 / SR, p, g)


# ---------------------------------------------------------------- instruments
def make_snap():
    r = np.random.default_rng(46)
    d = 0.11; t = np.arange(int(d * SR)) / SR
    nz = r.standard_normal(len(t))
    body = hp(lp(nz, 0.55), 0.06) * np.exp(-t * 70)
    tone = np.sin(2 * np.pi * 2150 * t) * np.exp(-t * 90) * 0.5 + np.sin(2 * np.pi * 1450 * t) * np.exp(-t * 110) * 0.3
    c = np.zeros(len(t)); c[:int(0.0015 * SR)] = np.linspace(1, 0, int(0.0015 * SR))
    y = body * 0.9 + tone + c * 0.9
    return (y / np.abs(y).max() * 0.95).astype(np.float32)
SNAP = make_snap()


def lowpulse(g=1.0, f0=48, d=0.9):
    t = tt(d); f = f0 * (1 + 0.6 * np.exp(-t * 18))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * g).astype(np.float32)


def heartbeat(g=1.0):
    y = np.zeros(int(0.7 * SR), np.float32)
    for off, gg in ((0.0, 1.0), (0.2, 0.72)):
        b = lowpulse(gg, 52, 0.35); i = int(off * SR); m = min(len(b), len(y) - i); y[i:i + m] += b[:m]
    return (lp(y, 0.2) * g).astype(np.float32)


def breath_in(d=0.7, g=1.0, bright=0.35):
    t = tt(d)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    return (hp(lp(noise(d), bright), 0.03) * e * g).astype(np.float32)


def sharp_inhale(g=1.0):
    d = 0.42; t = tt(d)
    e = np.clip(t / 0.06, 0, 1) * np.exp(-np.clip(t - 0.06, 0, None) * 9)
    return (hp(lp(noise(d), 0.6), 0.08) * e * g).astype(np.float32)


def whisper(d=0.35, g=1.0):
    t = tt(d)
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t) ** 2)
    return (hp(noise(d), 0.45) * e * g).astype(np.float32)


def footstep(g=1.0):
    d = 0.12; t = tt(d)
    y = lp(noise(d), 0.12) * np.exp(-t * 45) + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 60) * 0.6
    return (y * g).astype(np.float32)


def fabric(g=1.0):
    d = 0.5; t = tt(d)
    e = np.clip(t / 0.08, 0, 1) * np.exp(-t * 5)
    grain = (rng.random(len(t)) > 0.985).astype(np.float32) * 0.8
    return ((hp(lp(noise(d), 0.35), 0.08) * 0.7 + grain) * e * g).astype(np.float32)


def heel_scrape(g=1.0):
    d = 0.32; t = tt(d)
    e = np.clip(t / 0.02, 0, 1) * np.exp(-t * 9)
    sq = np.sin(2 * np.pi * (900 + 400 * np.sin(2 * np.pi * 7 * t)) * t) * 0.25
    return ((hp(noise(d), 0.25) * 0.8 + sq) * e * g).astype(np.float32)


def car_pass(d=1.6, g=1.0):
    t = tt(d)
    e = np.exp(-((t - d / 2) / (d / 4)) ** 2)
    return ((lp(noise(d), 0.06) * 1.4 + np.sin(2 * np.pi * 70 * t) * 0.2) * e * g).astype(np.float32)


def chip(g=1.0, f=3400):
    t = tt(0.08)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * 0.6 + hp(noise(0.08), 0.5) * np.exp(-t * 120) * 0.5).astype(np.float32) * g


def tone(f, d=0.45, g=1.0):
    t = tt(d)
    e = np.clip(t / 0.015, 0, 1) * np.clip((d - t) / 0.03, 0, 1)
    return (np.sin(2 * np.pi * f * t) * e * g).astype(np.float32)


def digital(g=1.0):
    return np.concatenate([tone(1320, 0.07, g), np.zeros(int(0.02 * SR), np.float32), tone(1760, 0.12, g)])


def sweep_out(d, g=1.0):  # a pulse rushing away: bright -> dark, loud -> quiet
    t = tt(d); x = noise(d)
    out = np.zeros_like(x); y = 0.0
    for i in range(len(x)):
        a = 0.5 * (1 - t[i] / d) + 0.02
        y += a * (x[i] - y); out[i] = y
    return (out * np.exp(-t * 2.2) * g).astype(np.float32)


def blip(g=1.0, f=900):
    t = tt(0.18)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 22) * g).astype(np.float32)


# ---------------------------------------------------------------- beat 1: the grant
pan(sfx, SNAP, sec(E["SNAP_L"]), -1.0)            # hard LEFT
pan(sfx, SNAP, sec(E["SNAP_R"]), +1.0)            # hard RIGHT
centre(sfx, riser(sec(E["FLASH"] - E["THRUST"]) + 0.1, 0.55), sec(E["THRUST"] - 3))
centre(sfx, boom(1.4, 2.2), sec(E["FLASH"])); centre(sfx, thud(1.2, 40), sec(E["FLASH"]))
# deep STEREO impact: two decorrelated noise tails, one per side
for side, seed in ((-1, 1), (1, 2)):
    r2 = np.random.default_rng(seed); d = 1.4; t = tt(d)
    tail = lp(r2.standard_normal(len(t)).astype(np.float32), 0.05) * np.exp(-t * 3.2) * 1.4
    pan(sfx, tail, sec(E["FLASH"]), side)
# the new world: sparse blips from every direction
for i in range(16):
    at = sec(E["FLASH"] + 8) + rng.random() * (sec(S[1]) - sec(E["FLASH"] + 8))
    pan(amb, blip(0.25, 500 + rng.random() * 1200), at, rng.uniform(-1, 1))

# ---------------------------------------------------------------- beat 2: the effect
# heartbeat, close and centred
f = E["HEART_ON"]
while f < S[2] - 10:
    centre(sfx, heartbeat(0.75 if f < E["COVER"] else 1.0), sec(f)); f += 24
# room murmur (stereo, two decorrelated beds) — swells under the last line
crowd_d = sec(S[2] - S[1]) + 0.4
for ch in (0, 1):
    c = crowd(crowd_d, 0.55)
    env = np.ones(len(c), np.float32)
    tt0 = np.arange(len(c)) / SR
    env *= np.clip(tt0 / 0.6, 0, 1)
    sw = np.clip((tt0 - (sec(E["COVER"]) - sec(S[1]) - 1.2)) / 1.5, 0, 1)
    env *= 0.55 + 0.75 * sw
    put(amb[ch], c * env, sec(S[1]) - 0.1)
# breathing pans L -> R
for k in range(3):
    moving(amb, breath_in(1.1, 0.9), sec(E["BREATH_ON"]) + k * 1.15, -0.9 + k * 0.5, -0.3 + k * 0.6)
# whispers scatter
for i in range(14):
    at = sec(E["WHISPER_ON"]) + i * 0.17 + rng.random() * 0.1
    pan(amb, whisper(0.25 + rng.random() * 0.2, 0.55), at, rng.uniform(-0.9, 0.9))
# footsteps follow the walker (left -> right)
WALK_A = E["SHOES_ON"] - 30; WALK_B = E["COVER"] + 30
f = E["SHOES_ON"]
while f <= WALK_B:
    k = (f - WALK_A) / (WALK_B - WALK_A); x = -3.6 + k * 7.4
    pan(amb, footstep(0.9), sec(f), np.clip(x / 3.5, -1, 1)); f += 15
# traffic outside
for i, (p0, p1) in enumerate(((-1, 0.6), (0.9, -0.5), (-0.7, 0.9))):
    moving(amb, car_pass(1.8, 0.8), sec(E["TRAFFIC"]) - 0.4 + i * 0.7, p0, p1)
# "your brain used to delete those sounds": the world layers duck (muffled) ... then return louder
def shape_world(x):
    d0, d1 = int(sec(E["DELETE"]) * SR), int(sec(E["RETURN"]) * SR)
    g = np.ones(n, np.float32)
    ramp_ = int(0.25 * SR)
    g[d0:d0 + ramp_] = np.linspace(1, 0.22, ramp_); g[d0 + ramp_:d1] = 0.22
    g[d1:d1 + int(0.12 * SR)] = np.linspace(0.22, 1.35, int(0.12 * SR)); g[d1 + int(0.12 * SR):] = 1.35
    return x * g
amb = [shape_world(a) for a in amb]

# ---------------------------------------------------------------- beat 3: the fight
centre(sfx, sharp_inhale(1.1), sec(E["INHALE"]))
pan(sfx, fabric(1.1), sec(E["FABRIC"]), -0.85)        # fabric LEFT
pan(sfx, heel_scrape(1.0), sec(E["HEEL"]), +0.85)     # heel RIGHT
moving(sfx, whoosh(0.45, 1.5), sec(E["PUNCH"]), 0.0, -1.0)  # whoosh PAST the camera
pan(sfx, whoosh(0.3, 0.5), sec(E["DODGE"]), 0.4)      # your own dodge
# the second attempt: same tells, softer; you are already gone
centre(sfx, sharp_inhale(0.6), sec(E["RE_INHALE"]))
pan(sfx, fabric(0.6), sec(E["RE_INHALE"] + 10), -0.85)
pan(sfx, heel_scrape(0.55), sec(E["RE_INHALE"] + 18), +0.85)
moving(sfx, whoosh(0.4, 1.1), sec(E["RE_PUNCH"]), 0.0, -1.0)
# readout ticks
centre(sfx, digital(0.35), sec(E["READOUT"]))
for i in range(6):
    centre(sfx, tick(0.25, 2600), sec(E["TWO"] - 4) + i * 0.08)
centre(sfx, stamp(0.9), sec(E["EARLY"]))
# rooftop wind
for ch in (0, 1):
    put(amb[ch], wind(sec(S[3] - S[2]), 0.18), sec(S[2]))

# ---------------------------------------------------------------- beat 4: the mind
for i in range(18):
    centre(sfx, chip(0.55, 2800 + rng.random() * 1800), sec(E["CHIPS_LAND"] - 4) + i * 0.025 + rng.random() * 0.02)
for i in range(10):
    centre(sfx, chip(0.45, 3000 + rng.random() * 1500), sec(E["CALL"] + 14) + i * 0.03)
centre(sfx, click(0.4), sec(E["CIRCLE"]))

# ---------------------------------------------------------------- beat 5: the math
centre(sfx, clap(1.4), sec(E["CLAP"]))
centre(sfx, clap(0.35) * 0.6, sec(E["CLAP"]) + 0.058)            # the true echo, 58 ms later
centre(sfx, sweep_out(sec(E["HIT_WALL"] - E["CLAP"]), 0.6), sec(E["CLAP"]))
centre(sfx, tick(0.5, 3200), sec(E["HIT_WALL"]))
centre(sfx, sweep_out(sec(E["BACK"] - E["HIT_WALL"]), 0.25)[::-1].copy(), sec(E["HIT_WALL"]))
centre(sfx, tick(0.45, 2400), sec(E["BACK"]))
centre(sfx, digital(0.7), sec(E["STAMP"]))
# corridor hum
for ch in (0, 1):
    put(amb[ch], lp(noise(sec(S[5] - S[4])), 0.02) * 0.5, sec(S[4]))

# ---------------------------------------------------------------- beat 6: the improvement
for tn in E["tones"]:
    base = 440.0
    f2 = base * 2 ** (tn["cents"] / 1200)
    pan(sfx, tone(base if tn["side"] == "L" else f2, 0.42, 0.32), sec(tn["at"]), -1.0 if tn["side"] == "L" else 1.0)
for a in E["TAPS"]:
    centre(sfx, click(0.35), sec(a))
    centre(sfx, ding(0.4, 1568), sec(a + 4))
for i, m in enumerate((72, 76, 79, 84, 83, 79)):
    centre(sfx, musicbox(midi(m), 0.7, 0.45), sec(E["MELODY"]) + i * 0.16)

# ---------------------------------------------------------------- beat 7: the verdict
sw0, cut = sec(S[6]), sec(E["COLLAPSE"])
for ch in (0, 1):
    c = crowd(cut - sw0 + 0.1, 0.9)
    e = np.clip(np.arange(len(c)) / SR / (cut - sw0), 0, 1)
    put(amb[ch], c * (0.6 + 0.9 * e), sw0)
f = S[6]
while f < E["COLLAPSE"]:
    centre(sfx, heartbeat(0.7), sec(f)); pan(sfx, heartbeat(0.45), sec(f + 9), rng.uniform(-0.8, 0.8)); f += 20
for i in range(16):
    pan(amb, whisper(0.3, 0.5), sw0 + rng.random() * (cut - sw0), rng.uniform(-1, 1))
centre(sfx, thud(1.0, 36), sec(E["REFLECT_ON"]))       # one low DRY impact under the reflection
# the single heartbeat, centred, calm
f = E["ONE_BEAT"] - 2
while f < S[7] - 4:
    centre(sfx, heartbeat(1.15), sec(f)); f += 28
# beat 8: a faint left-edge pulse, source unseen
pan(sfx, blip(0.2, 700), sec(E["EDGE_WAVE"]), -0.95)
pan(sfx, blip(0.15, 700), sec(E["EDGE_WAVE"]) + 0.8, -0.95)
pan(sfx, SNAP, sec(E["SEAM"]), -1.0)                    # the loop seam: LEFT again

# ---------------------------------------------------------------- the bed (InkRush standard)
BPM = 128
B = 60 / BPM
ROOT = [45, 45, 41, 43]
t0 = sec(E["FLASH"])
k = 0
t = t0
while t < T:
    bar = (k // 4) % 4; beat = k % 4; r = ROOT[bar]
    put(music, kick(0.8), t)
    if beat in (1, 3): put(music, clap(0.45), t)
    for s2 in range(2): put(music, hat(0.4, open_=(s2 == 1 and beat == 3)), t + s2 * B / 2)
    put(music, bassnote(midi(r), 0.25, 0.8), t)
    put(music, bassnote(midi(r + (12 if beat % 2 else 0)), 0.2, 0.5), t + B / 2)
    if beat == 0 and k % 16 == 0:
        put(music, pad([midi(r + 12), midi(r + 19), midi(r + 24)], min(B * 16, T - t), 0.9), t)
    k += 1
    t = t0 + k * B
tm = np.arange(n) / SR
bedg = np.zeros(n, np.float32)
bedg[tm >= t0] = 1.0
bedg *= np.clip((tm - t0) / 0.3, 0, 1)
# swells only in beat 2 (peaks under its last line)
swell = np.clip((tm - sec(S[1])) / 2.0, 0, 1) * np.clip((sec(S[2]) - tm) / 0.25, 0, 1)
swell *= 0.5 + 0.5 * np.clip((tm - (sec(E["COVER"]) - 1.5)) / 1.5, 0, 1)
bedg *= 1 + 0.9 * swell
# beat 6 breathes: the bed sits lower
bedg *= 1 - 0.45 * ((tm >= sec(S[5])) & (tm < sec(S[6])))
# beat 7: overlap swell -> HARD CUT at the collapse, stays out
bedg *= 1 + 0.7 * np.clip((tm - sec(S[6])) / (sec(E["COLLAPSE"]) - sec(S[6])), 0, 1) * (tm >= sec(S[6]))
bedg[tm >= sec(E["COLLAPSE"])] = 0
music *= bedg
# the hard cut also kills every world layer
ci = int(sec(E["COLLAPSE"]) * SR)
for b in amb: b[ci:] = 0
for b in sfx:
    pass

# ---------------------------------------------------------------- mix
def rd(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(n, np.float32); out[: min(n, len(x))] = x[:n]
    return out
voice = rd(sys.argv[1])
# the micro-tremor: a brief pitch wobble on "in" ("I'm all in.")
a0 = int((HE["all"] + 0.02) * SR); a1 = a0 + int(0.42 * SR)
seg = voice[a0:a1].copy()
idx = np.arange(len(seg), dtype=np.float64)
wob = idx + 0.0009 * SR * np.sin(2 * np.pi * 9 * idx / SR) * np.sin(np.pi * idx / len(seg))
voice[a0:a1] = np.interp(np.clip(wob, 0, len(seg) - 1), idx, seg)
# duck bed + world under the voice
envv = np.convolve(np.abs(voice), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
duck = 1 - 0.42 * np.clip(envv / 0.08, 0, 1)
bed = music / max(1e-6, np.abs(music).max()) * 0.2 * duck
vo = voice / max(1e-6, np.abs(voice).max()) * 0.62
am = [a / max(1e-6, max(np.abs(amb[0]).max(), np.abs(amb[1]).max())) * 0.22 * (1 - 0.3 * np.clip(envv / 0.08, 0, 1)) for a in amb]
Lm = vo * 0.707 + bed * 0.707 + am[0] + sfx[0] * 0.5
Rm = vo * 0.707 + bed * 0.707 + am[1] + sfx[1] * 0.5
st = np.stack([Lm, Rm], 1)


def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()


def limit(x, thr=0.8):
    pk = np.abs(x).max(1)
    Bk = 64
    nb = (len(pk) + Bk - 1) // Bk
    padv = np.zeros(nb * Bk); padv[: len(pk)] = pk
    g = np.minimum(1.0, thr / np.maximum(padv.reshape(nb, Bk).max(1), 1e-9))
    for _ in range(3):
        g = np.minimum(g, np.minimum(np.r_[g[1:], 1.0], np.r_[1.0, g[:-1]]))
    gs = np.repeat(g, Bk)[: len(pk)]
    kk = np.ones(Bk) / Bk
    gs = np.minimum(np.convolve(gs, kk, mode="same"), np.repeat(g, Bk)[: len(pk)] + 1e-9)
    gs = np.minimum(gs, thr / np.maximum(pk, 1e-9))
    return x * np.minimum(1.0, gs)[:, None]


def measure(path):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m)[-1])
    return i, tp


write("out/ep47_pre.wav", st)
out = sys.argv[2]
i0, _ = measure("out/ep47_pre.wav")
gain = -14.8 - i0
for it in range(5):
    y = limit(st * (10 ** (gain / 20)), 0.6)
    write(out, y)
    i, tp = measure(out)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", out, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP")
