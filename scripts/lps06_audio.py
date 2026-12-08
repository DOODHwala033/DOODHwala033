"""LPS-EP06 "Could Johan Liebert Outsmart Walter White?" sound: CLEAN mix, no background noise.
    ~/.venvs/cbx/bin/python scripts/lps06_audio.py out/lps06_mix.wav   (needs numpy + scipy)

Rules for this episode:
  * no music bed, no ambience, no room tone, no continuous drones/rain/crowd: between events the
    track is digital silence;
  * the voice is cleaned (EQ, denoise, de-ess, compression) and then hard-gated to its own word
    windows (from the word timings), so the pauses carry no floor at all;
  * every effect is a one-shot synced to a word or a shot moment, and every effect ends in a 30 ms
    fade to exact zero; a final gate zeroes anything below -70 dBFS.
Master: -14.8 LUFS integrated, true peak <= -1 dBTP.
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

SR = L.SR
FPS = 30
OUT = sys.argv[1] if len(sys.argv) > 1 else "out/lps06_mix.wav"
PUB, SRCD = "public/lps06", "src/LpsEp06"
src = open(f"{SRCD}/timing.ts").read()
END = int(re.search(r"export const END = (\d+);", src).group(1))
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
WORDS = json.loads(re.search(r"WORDS[^=]*= (\[.*?\]);", src).group(1))
T = END / FPS
n = int(T * SR)
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
rng = np.random.default_rng(606)
s0 = lambda sid: SH[sid][0] / FPS
ln = lambda sid: (SH[sid][1] - SH[sid][0]) / FPS
at = lambda sid, k: s0(sid) + ln(sid) * k


def W(word, nth=0):
    hits = [w["s"] for w in WORDS if w["w"] == word]
    return hits[nth]


def tail(x, fade=0.03):
    """every effect ends at exact zero (no lingering noise floor)."""
    x = np.asarray(x, np.float32).copy()
    k = min(len(x), int(fade * SR))
    if k > 0:
        x[-k:] *= np.linspace(1, 0, k) ** 2
    return x


def put(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = tail(x)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g


def pan(x, t, p=0.0, g=1.0):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    put(sfx[0], x, t, g * np.cos(a)); put(sfx[1], x, t, g * np.sin(a))


def dec(d, k):
    return np.exp(-tt(d) * k)


# ---------------------------------------------------------------- designed one-shots
def heartbeat(g=1.0):
    y = np.zeros(int(0.7 * SR), np.float32)
    for off, gg in ((0.0, 1.0), (0.2, 0.7)):
        tt_ = tt(0.35); f = 52 * (1 + 0.6 * np.exp(-tt_ * 18))
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ * 4.5) * gg
        i = int(off * SR); y[i:i + len(b)] += b[: len(y) - i]
    return lp(y, 0.2) * g


def buzz(g=1.0):
    t = tt(0.32)
    y = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.5 + np.sin(2 * np.pi * 360 * t) * 0.3
    gate_ = ((t < 0.12) | (t > 0.18)).astype(float)
    return lp(y, 0.15) * gate_ * env(0.32, 0.01, 0.05) * 0.35 * g


def gunshot(g=1.0):
    d = 0.42; t = tt(d)
    crack = hp(noise(d), 0.5) * np.exp(-t * 95)
    body = lp(noise(d), 0.15) * np.exp(-t * 20)
    thump = np.sin(2 * np.pi * np.cumsum(55 + 140 * np.exp(-t * 45)) / SR) * np.exp(-t * 13)
    return (crack * 1.1 + body * 0.75 + thump * 0.9) * g


def ricochet(g=1.0):
    d = 0.38; t = tt(d); k = t / d
    f = 3400 - 2500 * k + 120 * np.sin(t * 2 * np.pi * 38)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * 0.32
    y[: int(0.02 * SR)] += click(0.6)[: int(0.02 * SR)]
    return y * g


def glass(g=1.0):
    d = 0.7; y = np.zeros(int(d * SR))
    for _ in range(14):
        f = rng.uniform(2400, 6200); o = rng.uniform(0, 0.45); ld = 0.22
        tt_ = tt(ld); b = np.sin(2 * np.pi * f * tt_) * np.exp(-tt_ * rng.uniform(18, 35)) * rng.uniform(0.3, 1)
        i = int(o * SR); y[i:i + len(b)] += b[: len(y) - i]
    y[: int(0.06 * SR)] += hp(noise(0.06), 0.5) * np.exp(-tt(0.06) * 60) * 0.8
    return y * 0.35 * g


def metal_ring(fs=(180, 433, 911, 1517), d=1.1, g=1.0):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (3 + i * 2.2)) / (1 + i) for i, f in enumerate(fs)) * 0.35 * g


def door_slam(g=1.0):
    d = 1.1
    y = boom(0.9, d) + np.pad(clunk(1.0), (0, int(d * SR) - int(0.35 * SR)))[: int(d * SR)] + metal_ring(d=d, g=0.8)
    return y * g


def lever(g=1.0):
    d = 0.5; y = np.zeros(int(d * SR))
    for i, o in enumerate((0.0, 0.05, 0.1, 0.15)):
        b = tick(0.8, 1500 + i * 200); j = int(o * SR); y[j:j + len(b)] += b
    c = clunk(1.1); j = int(0.2 * SR); y[j:j + len(c)] += c[: len(y) - j]
    return y * g


def hammer_cock(g=1.0):
    d = 0.2; y = np.zeros(int(d * SR))
    for o, f in ((0.0, 2200), (0.07, 1600)):
        b = tick(1.0, f); j = int(o * SR); y[j:j + len(b)] += b
    c = clunk(0.35); j = int(0.07 * SR); y[j:j + len(c)] += c[: len(y) - j]
    return y * g


def slide_rack(g=1.0):
    d = 0.32; t = tt(d); k = t / d
    sl = hp(noise(d), 0.3) * np.sin(np.pi * np.clip(k / 0.4, 0, 1)) * (k < 0.4) * 0.35
    y = sl.copy()
    c = clunk(0.9); j = int(0.13 * SR); y[j:j + len(c)] += c[: len(y) - j]
    return y * g


def drum_thud(g=1.0):
    d = 0.8
    return (np.pad(thud(1.0, 70), (0, int(d * SR) - int(0.5 * SR)))[: int(d * SR)] + metal_ring((210, 470, 890), d, 0.7)) * g


def fizz(d=1.1, g=1.0):
    x = hp(noise(d), 0.45) * (rng.random(int(d * SR)) > 0.55)
    t = tt(d)
    return lp(x, 0.7) * (0.6 + 0.4 * np.sin(t * 2 * np.pi * 7)) * env(d, 0.04, 0.12) * 0.22 * g


def tinnitus(d=1.2, g=1.0):
    t = tt(d)
    return np.sin(2 * np.pi * 3900 * t) * np.minimum(1, t / (d * 0.7)) * 0.07 * g


def whisper(d=0.5, g=1.0):
    t = tt(d)
    x = lp(hp(noise(d), 0.15), 0.5) * (0.5 + 0.5 * np.abs(np.sin(t * 2 * np.pi * 5)))
    return x * np.sin(np.pi * t / d) ** 2 * 0.22 * g


def tape_stop(g=1.0):
    d = 0.6; t = tt(d); f = 260 * (1 - t / d) ** 2 + 18
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * lp(np.ones(len(t)), 1) * (1 - t / d) * 0.12 * g


def sting(g=1.0, root=41):
    d = 1.6
    y = (piano(midi(root), d, 0.55) + piano(midi(root + 1), d, 0.4) + piano(midi(root + 13), d, 0.25))[: int(d * SR)]
    b = boom(0.35, d)[: int(d * SR)]
    return (y + b) * g


def bass_hit(g=1.0):
    return boom(0.9, 1.0) * g


def boots(g=1.0):
    d = 0.14; t = tt(d)
    return (lp(noise(d), 0.1) * np.exp(-t * 40) + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 45) * 0.8) * 0.55 * g


def soft_step(g=1.0):
    d = 0.1; t = tt(d)
    return lp(noise(d), 0.08) * np.exp(-t * 55) * 0.25 * g


def gun_click(g=1.0):
    return hammer_cock(0.8 * g)


def bubble(g=1.0):
    t = tt(0.12); f = 500 + 900 * t / 0.12
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.25 * g


def lamp_creak(g=1.0):
    return creak(0.5, 1.0) * g


# ---------------------------------------------------------------- the cue sheet (word-synced)
# C1 cold open
pan(bass_hit(0.6), at("K01", 0.02))
pan(lamp_creak(1.2), at("K01", 0.45), 0.4)
pan(heartbeat(0.9), W("walter"), 0.0)
pan(heartbeat(0.75), W("white") + 0.55, 0.0)
pan(tick(0.35, 2000), W("minds"), -0.3)
pan(paper(0.2, 0.25), W("silence") + 0.64, 0.2)
for i in range(3):
    pan(bubble(1.0), W("chemistry") + i * 0.13, 0.25 * (i - 1))
pan(bass_hit(0.9), W("grit"))
# C2 the two powers
for i in range(4):
    pan(boots(0.9), at("K07", 0.1) + i * 0.32, -0.4 + i * 0.25)
pan(slide_rack(0.6), W("hitmen") + 0.1, 0.3)
for i in range(4):
    pan(boots(1.0), at("K09", 0.05) + i * 0.3, -0.5)
pan(clunk(0.7), at("K09", 0.0), -0.6)
pan(tick(0.9, 1300), W("precision"))
pan(sting(0.6, 43), W("leverage"))
for i in range(3):
    pan(soft_step(1.0), at("K12", 0.1) + i * 0.42, 0.1)
pan(whisper(0.55, 1.0), W("talks"), -0.25)
pan(tinnitus(min(1.2, ln("K14") - 0.05), 1.0), s0("K14"))
pan(hammer_cock(1.1), W("trigger"), 0.15)
# C3 the lockdown
for i, o in enumerate((0.0, 0.09, 0.2, 0.27)):
    pan(gunshot(0.9), W("sideways") + o, -0.35 + i * 0.25)
pan(ricochet(1.0), W("sideways") + 0.35, 0.6)
pan(lever(1.0), W("locks"), 0.35)
pan(door_slam(0.85), W("exit") + 0.25)
pan(buzz(0.35), W("exit") + 0.9)
pan(gun_click(1.1), W("gun", 1), 0.1)
pan(heartbeat(0.9), W("johan's") + 0.05)
pan(heartbeat(0.8), W("head") + 0.4)
pan(thud(0.35, 90), W("demands"), 0.2)
pan(thud(0.3, 90), W("rivals"), 0.2)
pan(paper(0.9, 0.45), W("hands"), -0.1)
pan(sting(0.42, 40), W("points"))
pan(piano(midi(36), 1.4, 0.5), W("own"))
# C4 the trap flips
pan(sting(0.5, 42), W("trap"))
for i in range(4):
    pan(boots(1.0), W("orders") + i * 0.18, -0.6 + i * 0.4)
for i in range(4):
    pan(slide_rack(0.7), W("move") + i * 0.1, -0.6 + i * 0.4)
pan(whisper(0.45, 1.1), W("until"), -0.3)
for i in range(4):
    pan(gun_click(1.0), at("K27", 0.3) + i * 0.1, -0.7 + i * 0.45)
for i in range(3):
    pan(heartbeat(0.9), s0("K28") + i * 0.42)
# C5 gunfire + the charge
for i in range(7):  # the burst opens in the gap before "gunfire", then sits under the words
    pan(gunshot(1.0 if i < 2 else 0.4), s0("K29") + i * 0.12 + rng.uniform(0, 0.03), rng.uniform(-0.8, 0.8))
for o, p in ((0.25, 0.7), (0.6, -0.6), (0.85, 0.3)):
    pan(ricochet(0.7), W("gunfire") + o, p)
pan(glass(0.6), W("gunfire") + 0.45, -0.4)
pan(whoosh(0.35, 0.9), W("dives"), 0.5)
pan(drum_thud(0.8), W("dives") + 0.45, 0.6)
pan(fizz(1.1, 1.0), W("chemical"), 0.2)
pan(riser(1.0, 0.8), W("split"))
pan(whoosh(0.7, 0.6), s0("K33") + 0.2, 0.3)
pan(heartbeat(1.0), s0("K33") + 0.3)
pan(heartbeat(0.8), s0("K33") + 1.25)
pan(scratch(0.9, 0.45), W("but", 1) - 0.05)
# C6 the last line
pan(whisper(0.5, 1.0), W("feeds"), 0.2)
pan(sting(0.6, 39), W("smoke"))
pan(piano(midi(34), 1.6, 0.45), W("so"))
pan(creak(0.3, 1.2), W("trigger", 1), 0.15)
pan(tape_stop(1.0), W("of", 2) + 0.15)


# ---------------------------------------------------------------- voice: clean + hard word gate
def rd(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(n, np.float32); out[: min(n, len(x))] = x[:n]
    return out


VOICE_CHAIN = ("highpass=f=85,lowpass=f=13000,afftdn=nr=18:nf=-60:tn=1,"
               "equalizer=f=280:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=7500:t=q:w=1.5:g=-2,"
               "acompressor=threshold=0.08:ratio=3:attack=5:release=90:makeup=1.6,deesser=i=0.3:m=0.5:f=0.5,alimiter=limit=0.9")
clean_path = OUT.replace(".wav", "_voice_clean.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{PUB}/voice.wav", "-af", VOICE_CHAIN, "-ar", str(SR), clean_path], check=True)
voice = rd(clean_path)
gate = np.zeros(n, np.float32)
for w in WORDS:
    a, b = int(max(0, w["s"] - 0.04) * SR), int(min(T, w["e"] + 0.09) * SR)
    gate[a:b] = 1
r = int(0.015 * SR)
gate = np.convolve(gate, np.ones(r) / r, mode="same").astype(np.float32)
voice *= gate
vo = voice / max(1e-6, np.abs(voice).max()) * 0.62

# speech activity (for ducking effects 7 dB under words)
envv = np.convolve(np.abs(vo), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
act = np.clip(envv / 0.06, 0, 1)
k_ = int(0.12 * SR)
act = np.convolve(act, np.ones(k_) / k_, mode="same")
sfx = [x * (1 - 0.72 * act) for x in sfx]  # -11 dB under words, full impact in the gaps
cap = np.abs(vo).max() * 0.707 * 10 ** (-3 / 20) / 0.5
for x in sfx:
    pk_ = np.abs(x)
    over = pk_ > cap
    if over.any():
        g_ = np.where(over, cap / np.maximum(pk_, 1e-9), 1.0)
        g_ = np.minimum(g_, np.convolve(g_, np.ones(256) / 256, mode="same"))
        x *= np.minimum(1.0, g_)

from scipy.signal import butter, sosfiltfilt, resample_poly  # noqa: E402
_sos = butter(6, 12000, "low", fs=SR, output="sos")
sfx = [sosfiltfilt(_sos, x).astype(np.float32) for x in sfx]  # no fizz above 12 kHz, no inter-sample overs
st = np.stack([vo * 0.707 + sfx[0] * 0.5, vo * 0.707 + sfx[1] * 0.5], 1).astype(np.float32)
np.savez_compressed(OUT.replace(".wav", "_stems.npz"), vo=vo * 0.707, bed=np.zeros(n, np.float32), amb=np.zeros(n, np.float32), sfx=(sfx[0] + sfx[1]) / 2 * 0.5)


def write(path, x):
    w = wave.open(path, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()); w.close()


def limit(x, thr=0.6):
    pk = np.abs(x).max(1)
    Bk = 64
    nb = (len(pk) + Bk - 1) // Bk
    padv = np.zeros(nb * Bk); padv[: len(pk)] = pk
    g = np.minimum(1.0, thr / np.maximum(padv.reshape(nb, Bk).max(1), 1e-9))
    for _ in range(3):
        g = np.minimum(g, np.minimum(np.r_[g[1:], 1.0], np.r_[1.0, g[:-1]]))
    gs = np.repeat(g, Bk)[: len(pk)]
    gs = np.minimum(np.convolve(gs, np.ones(Bk) / Bk, mode="same"), np.repeat(g, Bk)[: len(pk)] + 1e-9)
    gs = np.minimum(gs, thr / np.maximum(pk, 1e-9))
    return x * np.minimum(1.0, gs)[:, None]


def floor_gate(x, db=-70):
    """zero everything below the floor (smoothed), so silence is truly silent."""
    e = np.convolve(np.abs(x).max(1), np.ones(441) / 441, mode="same")
    g = (e > 10 ** (db / 20)).astype(np.float32)
    g = np.convolve(g, np.ones(441) / 441, mode="same")
    return x * g[:, None]


def measure(path):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m)[-1])


write(OUT.replace(".wav", "_pre.wav"), st)
i0, _ = measure(OUT.replace(".wav", "_pre.wav"))
gain = -14.8 - i0
for _ in range(6):
    # limit on 4x oversampled audio so true (inter-sample) peaks stay under -1 dBTP
    up = resample_poly(st * (10 ** (gain / 20)), 4, 1, axis=0)
    up = limit(up, 0.8)
    write(OUT, floor_gate(resample_poly(up, 1, 4, axis=0)))
    i, tp = measure(OUT)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", OUT, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP")
