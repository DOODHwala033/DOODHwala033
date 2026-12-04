"""EP46 sound — this episode IS its audio. STEREO.
- The snap: ONE dry finger-snap sample, no reverb. Hook: hard LEFT. Loop seam:
  the identical sample hard RIGHT. Never centred, never doubled.
- The silence (end of the hook line -> beat 2): absolute digital zero.
- The bed (InkRush Black Flash) enters only on the reveal (beat 2), ~7 dB under
  the VO, and strips OUT before "You're not deaf" (and stays out for beat 7).
- VO centred / mono-compatible. Only the snap, the beat-4 clicks and the sweep
  move in the stereo field.
Event frames come from src/Ep46/beats.ts (out/ep46_events.json).
Usage: python3 scripts/ep46_audio.py <voice.wav (out/ep46_voice.wav from ep46_vo_assemble.py)> <out_mix.wav>
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
SR = L.SR
E = json.load(open("out/ep46_events.json"))
S, END, H = E["S"], E["END"], E["H"]
T = END / FPS
n = int(T * SR)
music = np.zeros(n, np.float32)
cL = np.zeros(n, np.float32)  # stereo SFX
cR = np.zeros(n, np.float32)
sec = lambda fr: fr / FPS
def put(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = np.asarray(x, np.float32)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g
def centre(x, t, g=1.0):
    put(cL, x, t, g * 0.707); put(cR, x, t, g * 0.707)
def pan(x, t, p, g=1.0):  # p -1 = hard left .. +1 = hard right (constant power)
    a = (p + 1) * np.pi / 4
    put(cL, x, t, g * np.cos(a)); put(cR, x, t, g * np.sin(a))

# ---------------------------------------------------------------- the snap
def make_snap():
    r = np.random.default_rng(46)
    d = 0.11; t = np.arange(int(d * SR)) / SR
    nz = r.standard_normal(len(t))
    # band-limited crack: 1.2-5 kHz body + an air click, very fast decay, dry
    body = hp(lp(nz, 0.55), 0.06) * np.exp(-t * 70)
    tone = np.sin(2 * np.pi * 2150 * t) * np.exp(-t * 90) * 0.5 + np.sin(2 * np.pi * 1450 * t) * np.exp(-t * 110) * 0.3
    clickx = np.zeros(len(t)); clickx[:int(0.0015 * SR)] = np.linspace(1, 0, int(0.0015 * SR))
    y = body * 0.9 + tone + clickx * 0.9
    return (y / np.abs(y).max() * 0.95).astype(np.float32)
SNAP_S = make_snap()
put(cL, SNAP_S, sec(E["SNAP"]))            # first play: hard LEFT (R channel untouched)
put(cR, SNAP_S, sec(E["SEAM"]))            # loop seam: the identical sample, hard RIGHT

# ---------------------------------------------------------------- instruments
def lowpulse(g=1.0, f0=48, d=0.9):
    t = tt(d); f = f0 * (1 + 0.6 * np.exp(-t * 18))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * g
def heartbeat(g=1.0):
    y = np.zeros(int(0.7 * SR), np.float32)
    for off, gg in ((0.0, 1.0), (0.2, 0.75)):
        b = lowpulse(gg, 52, 0.35); i = int(off * SR); m = min(len(b), len(y) - i); y[i:i + m] += b[:m]
    return lp(y, 0.2) * g
def whisper_snap(g=1.0):
    x = np.concatenate([SNAP_S, np.zeros(int(0.5 * SR), np.float32)])
    x = np.tanh(x * 6) * 0.5                       # distorted
    d = len(x) / SR; t = tt(d); m = min(len(x), len(t))
    air = hp(noise(d), 0.5)[:m] * np.exp(-t[:m] * 7) * 0.35  # breathy whisper tail
    y = lp(x, 0.25)[:m] + air
    return y * g
def glass(g=1.0):
    d = 1.3; t = tt(d)
    crack = hp(noise(d), 0.7) * np.exp(-t * 16)
    tink = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (6 + i)) * (t > i * 0.045) for i, f in enumerate((3400, 4700, 5900, 4100, 6800, 3900, 5200)))
    return (crack * 0.8 + tink * 0.12) * g
def softclick(g=1.0):
    t = tt(0.06)
    y = np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 120) * 0.5
    c = click(0.5)[: len(t)]; y[: len(c)] += c
    return y * g
def sweep(d, g=1.0):
    t = tt(d)
    return (hp(lp(noise(d), 0.25), 0.02) * np.sin(np.pi * t / d) ** 2 * 0.25 * g).astype(np.float32)
# beat 2: one quiet low-frequency pulse as the brain lights
centre(lowpulse(0.6, 46, 1.0), sec(S[1] + 10))
# beat 3: heartbeat x2, distorted whisper snap, glass crack on the shatter (all centred, intimate)
for at in E["HEARTS"]:
    centre(heartbeat(1.1), sec(at))
centre(whisper_snap(0.7), sec(E["WHISPER"]))
centre(glass(1.0), sec(E["SHATTER"]))
centre(boom(0.5, 1.0), sec(E["SHATTER"]))
# beat 4: soft click LEFT, the same click RIGHT a beat later, a subtle inward sweep
M = E["MECH"]
pan(softclick(0.9), sec(M["lArr"]), -1.0)
pan(softclick(0.9), sec(M["rArr"]), +1.0)
sw = sweep(sec(M["conv"] - M["lArr"]), 1.0)
half = len(sw)
# sweep moves inward from both sides to the centre (converging on the brain point)
for k0 in range(0, half, 512):
    seg = sw[k0:k0 + 512]; p = 1 - k0 / half
    pan(seg, sec(M["lArr"]) + k0 / SR, -p, 0.5); pan(seg, sec(M["lArr"]) + k0 / SR, p, 0.5)
centre(lowpulse(0.35, 60, 0.5), sec(M["conv"]))
for c in E["REP"]:
    p = -1 if c["near"] == "L" else 1
    pan(softclick(0.45), sec(c["nArr"]), p)
    pan(softclick(0.45), sec(c["fArr"]), -p)
# beat 5: heavy impact on the number, ticking accelerates, STOPS DEAD on "danger lives" (centred)
centre(boom(1.3, 1.6), sec(H["eight"])); centre(thud(1.2, 44), sec(H["eight"]))
centre(boom(0.7, 1.0), sec(H["eight2"]))
for tk in E["TICKS"]:
    centre(tick(0.55, 2600), sec(tk))
# beat 6: low bass hit as the ears align
centre(lowpulse(1.1, 38, 1.6), sec(E["EVOLVE"])); centre(thud(0.8, 40), sec(E["EVOLVE"]))
centre(lowpulse(0.5, 44, 0.8), sec(H["same"]))

# ---------------------------------------------------------------- the bed
BPM = 128
B = 60 / BPM
ROOT = [45, 45, 41, 43]
t0 = sec(S[1])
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
# enters low (fade in), strips OUT before "You're not deaf" and stays out
i0 = int(t0 * SR); fi = int(0.4 * SR)
music[:i0] = 0
music[i0:i0 + fi] *= np.linspace(0, 1, fi)
iout = int((sec(E["YOURE"]) - 0.35) * SR); fo = int(0.3 * SR)
music[iout:iout + fo] *= np.linspace(1, 0, fo)
music[iout + fo:] = 0

# ---------------------------------------------------------------- mix
def rd(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(n, np.float32); out[: min(n, len(x))] = x[:n]
    return out
voice = rd(sys.argv[1])
# duck the bed under the voice (simple envelope follower), bed ~7 dB under
envv = np.abs(voice)
win = int(0.05 * SR)
envv = np.convolve(envv, np.ones(win) / win, mode="same")
duck = 1 - 0.45 * np.clip(envv / 0.08, 0, 1)
bed = music / max(1e-6, np.abs(music).max()) * 0.2 * duck
vo = voice / max(1e-6, np.abs(voice).max()) * 0.62
Lm = vo * 0.707 + bed * 0.707 + cL * 0.55
Rm = vo * 0.707 + bed * 0.707 + cR * 0.55
# THE SILENCE: hard zero between the end of the hook line and beat 2
s0, s1 = int(sec(E["SIL0"]) * SR), int(sec(S[1]) * SR) - int(0.12 * SR)
Lm[s0:s1] = 0; Rm[s0:s1] = 0
st = np.stack([Lm, Rm], 1)
def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()
write("out/ep46_pre.wav", st)
# loudness by pure gain (digital silence stays digital silence) + a lookahead
# peak limiter, iterated until the whole file measures -14.8 LUFS
def limit(x, thr=0.8):
    # block lookahead limiter: per-64-sample gain floor, widened to neighbours,
    # then linearly interpolated (smooth, never above thr)
    pk = np.abs(x).max(1)
    B = 64
    nb = (len(pk) + B - 1) // B
    pad = np.zeros(nb * B); pad[: len(pk)] = pk
    g = np.minimum(1.0, thr / np.maximum(pad.reshape(nb, B).max(1), 1e-9))
    for _ in range(3):  # ~4 ms each side
        g = np.minimum(g, np.minimum(np.r_[g[1:], 1.0], np.r_[1.0, g[:-1]]))
    gs = np.repeat(g, B)[: len(pk)]
    k = np.ones(B) / B
    gs = np.minimum(np.convolve(gs, k, mode="same"), np.repeat(g, B)[: len(pk)] + 1e-9)
    gs = np.minimum(gs, thr / np.maximum(pk, 1e-9))
    return x * np.minimum(1.0, gs)[:, None]
def measure(path):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1]); tp = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m)[-1])
    return i, tp
out = sys.argv[2]
gain = 0.0
i0, _ = measure("out/ep46_pre.wav")
gain = -14.8 - i0
for it in range(4):
    y = limit(st * (10 ** (gain / 20)), 0.66)
    y[s0:s1] = 0
    write(out, y)
    i, tp = measure(out)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", out, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP", "silence", f"{s0/SR:.2f}-{s1/SR:.2f}s")
