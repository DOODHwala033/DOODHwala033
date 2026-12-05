"""LPS-EP01 v2 sound: every cue from the storyboard's sound line, placed on the real shot frames.
VO centred; a dark detective bed ~7 dB under it; the bed drops out at the plate clink (E39)
and returns on the door bang (E40). Master -14.8 LUFS.
Usage: python3 scripts/lps01_audio.py public/lps01/voice.wav out/lps01_mix.wav
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

SR = L.SR
FPS = 30
src = open("src/LpsEp01/timing.ts").read()
END = int(re.search(r"export const END = (\d+);", src).group(1))
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
sb = json.load(open("blender/lps/ep01v2_storyboard.json"))
SET = {s["id"]: s["set"] for s in sb["shots"]}
T = END / FPS
n = int(T * SR)
music = np.zeros(n, np.float32)
amb = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
rng = np.random.default_rng(101)
sec = lambda fr: fr / FPS
s0 = lambda sid: sec(SH[sid][0])
ln = lambda sid: sec(SH[sid][1] - SH[sid][0])
at = lambda sid, k: s0(sid) + ln(sid) * k


def put(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = np.asarray(x, np.float32)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g


def pan(bus, x, t, p, g=1.0):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    put(bus[0], x, t, g * np.cos(a)); put(bus[1], x, t, g * np.sin(a))


def c(bus, x, t, g=1.0):
    pan(bus, x, t, 0.0, g)


def buzz(g=1.0):
    t = tt(0.32)
    y = np.sign(np.sin(2 * np.pi * 180 * t)) * 0.5 + np.sin(2 * np.pi * 360 * t) * 0.3
    gate = ((t < 0.12) | (t > 0.18)).astype(float)
    return (lp(y, 0.15) * gate * env(0.32, 0.01, 0.05) * 0.35 * g).astype(np.float32)


def whoosh_up(g=1.0, d=0.32):
    t = tt(d); k = t / d
    x = noise(d)
    y = lp(x, 0.1) * (1 - k) + lp(x, 0.6) * k  # opens up as it rises
    return (hp(y, 0.03) * np.sin(np.pi * k) ** 1.4 * 0.8 * g).astype(np.float32)


def ping(g=1.0, f=1760):
    t = tt(0.4)
    return ((np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2 * t)) * np.exp(-t * 9) * 0.3 * g).astype(np.float32)


def crunch(g=1.0):
    d = 0.16
    return (hp(noise(d), 0.3) * (rng.random(int(d * SR)) > 0.7) * env(d, 0.005, 0.08) * 0.6 * g).astype(np.float32)


def footstep(g=1.0):
    d = 0.12; t = tt(d)
    return ((lp(noise(d), 0.12) * np.exp(-t * 45) + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 60) * 0.6) * g).astype(np.float32)


def heartbeat(g=1.0):
    y = np.zeros(int(0.7 * SR), np.float32)
    for off, gg in ((0.0, 1.0), (0.2, 0.7)):
        tt_ = tt(0.35); f = 52 * (1 + 0.6 * np.exp(-tt_ * 18))
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt_ * 4.5) * gg
        i = int(off * SR); y[i:i + len(b)] += b[: len(y) - i]
    return (lp(y, 0.2) * g).astype(np.float32)


# ---------------------------------------------------------------- ambience per set
for sid, (a, b) in SH.items():
    st = SET[sid]
    d = sec(b - a) + 0.05
    e = env(d, 0.02, 0.03)
    for ch in (0, 1):
        if st == "rooftop":
            put(amb[ch], wind(d, 0.35) * e, sec(a))
        elif st == "cbi":
            put(amb[ch], crowd(d, 0.35) * e, sec(a))
        elif st == "darkroom":
            put(amb[ch], rumble(d, 0.25) * e, sec(a))
        elif st == "studio":
            put(amb[ch], lp(noise(d), 0.02) * 0.4 * e, sec(a))
        elif st == "motel_ext":
            put(amb[ch], (hp(noise(d), 0.25) * 0.08 if sid == "S19" else wind(d, 0.15)) * e, sec(a))
        elif st == "motel_room":
            t_ = tt(d)
            put(amb[ch], (np.sin(2 * np.pi * 120 * t_) * 0.04 + hp(noise(d), 0.3) * 0.01) * e, sec(a))  # bulb hum
        elif st == "street":
            put(amb[ch], static(d, 0.5) * e, sec(a))
        elif st == "car":
            put(amb[ch], lp(noise(d), 0.01) * 1.0 * e, sec(a))
for sid in ("S09", "S11", "S40"):  # birds on the roof
    for i in range(3):
        pan(amb, ping(0.12, 2600 + i * 300), at(sid, 0.2 + i * 0.25), rng.uniform(-0.8, 0.8))

# ---------------------------------------------------------------- cues (storyboard sound lines; bridges at every handoff)
c(sfx, drone(110, 1.6, 0.3), s0("S01"))
c(sfx, rumble(1.4, 0.14), s0("S02")); c(sfx, ping(0.2, 600), at("S02", 0.6))
for i in range(5):
    pan(sfx, pizz(midi(52 + i * 3), 0.2, 0.35), at("S05", 0.1 + i * 0.1), -0.5 + i * 0.25)
c(sfx, pop(0.55), at("S05", 0.6))
c(sfx, paper(0.4, 0.3), at("S06", 0.3))
c(sfx, buzz(0.38), at("S07", 0.35))
c(sfx, tick(0.4, 1800), s0("S08") + 3 / FPS)
c(sfx, whoosh(0.35, 0.35), sec(SH["S09"][0]) - 0.15)  # bridge C1 -> C2 (match cut)
c(sfx, shing(0.35), at("S10", 0.15))
c(sfx, paper(0.4, 0.3), at("S11", 0.45)); c(sfx, click(0.5), at("S11", 0.55))
for i in range(4):
    c(sfx, tick(0.2, 3400), at("S12", 0.15 + i * 0.18))
c(sfx, clap(0.7), s0("S13") + 7 / FPS); c(sfx, whoosh_up(0.3, 0.5), s0("S13") + 8 / FPS)
c(sfx, click(0.5), at("S14", 0.5)); c(sfx, ping(0.25, 1200), at("S14", 0.5))
c(sfx, sigh(0.5, 1.0), at("S15", 0.55))
c(sfx, sigh(0.35, 0.8), s0("S16") - 0.2)  # bridge C2 -> C3: the yawn carries into the studio
c(sfx, crowd(0.8, 0.25), at("S16", 0.3))
c(sfx, stamp(0.32), s0("S17") + 4 / FPS)
c(sfx, creak(0.5, 0.25), at("S18", 0.3))
c(sfx, buzz(0.2), at("S19", 0.3))
c(sfx, click(0.8), s0("S20") + 4 / FPS)
c(sfx, creak(0.9, 0.12), s0("S22"))  # handle creak starts in C3 ...
c(sfx, creak(0.9, 0.12), s0("S23"))  # ... and continues as the door swings in C4
t = s0("S23")
while t < s0("S23") + ln("S23"):
    c(sfx, footstep(0.4), t); t += 18 / FPS
c(sfx, boing(0.12, 0.3), at("S24", 0.35))
c(sfx, thud(0.45, 70), at("S25", 0.62)); c(sfx, click(0.6), at("S25", 0.62))
c(sfx, heartbeat(0.14), s0("S26"))
c(sfx, click(0.5), s0("S27") + 6 / FPS)
for i in range(4):
    c(sfx, paper(0.3, 0.2), at("S28", 0.1 + i * 0.22))
for i in range(5):
    c(sfx, tick(0.25, 3600), at("S29", 0.2 + i * 0.07))
c(sfx, whoosh_up(0.35, 0.3), at("S29", 0.72))
c(sfx, ping(0.45, 1760), s0("S30") + 0.05)  # bridge C4 -> C5: the sent message lands
c(sfx, musicbox(midi(76), 0.9, 0.35), s0("S31"))
t = s0("S32")
while t < s0("S32") + ln("S32"):
    c(sfx, footstep(0.45), t); t += 16 / FPS
for i in range(3):
    c(sfx, footstep(0.3 + i * 0.1), at("S33", 0.2 + i * 0.25))
c(sfx, creak(1.0, 0.2), s0("S34"))
c(sfx, thud(0.45, 70), at("S35", 0.6)); c(sfx, click(0.6), at("S35", 0.6))
c(sfx, whoosh(0.3, 0.5), s0("S36")); c(sfx, clap(0.7), s0("S36") + 4 / FPS)
c(sfx, stamp(0.38), s0("S37") + 6 / FPS)
pan(sfx, ring(0.25), at("S37", 0.5), -0.5)  # bridge C5 -> C6: the siren starts under the freeze
pan(sfx, ring(0.3), s0("S38"), -0.4)
c(sfx, clunk(0.5), at("S39", 0.2))
c(sfx, sigh(0.5, 1.2), at("S40", 0.2))
c(sfx, drone(110, 1.2, 0.25), s0("S41"))

# ---------------------------------------------------------------- bed: dark, minimal (detective pulse), 96 bpm
BPM = 96
B = 60 / BPM
ROOT = [45, 45, 41, 43]
k = 0; t = 0.0
while t < T:
    bar = (k // 4) % 4; beat = k % 4; r = ROOT[bar]
    put(music, kick(0.55), t)
    if beat in (1, 3): put(music, snare(0.25), t)
    put(music, hat(0.25), t + B / 2)
    put(music, bassnote(midi(r - 12), 0.4, 0.9), t)
    if beat == 2: put(music, pizz(midi(r + 12 + (3 if bar % 2 else 7)), 0.3, 0.35), t)
    if k % 16 == 0:
        put(music, pad([midi(r), midi(r + 3), midi(r + 7)], min(B * 16, T - t), 0.7), t)
    k += 1; t = k * B
tm = np.arange(n) / SR
bedg = np.clip(tm / 0.3, 0, 1).astype(np.float32)
bedg *= 1 - 0.45 * ((tm >= s0("S21")) & (tm < s0("S23")))  # the bulb hold: quiet tension
bedg *= 1 - 0.6 * ((tm >= s0("S26")) & (tm < s0("S27")))  # frozen: almost silence
bedg *= 1 + 0.35 * np.clip((tm - s0("S34")) / max(0.1, ln("S34")), 0, 1) * (tm < s0("S35"))  # sunrise swell
music *= bedg


def rd(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(n, np.float32); out[: min(n, len(x))] = x[:n]
    return out


# Voice chain (ffmpeg): rumble/fizz filters, light spectral denoise, de-ess, de-mud, presence,
# gentle compression, then a fixed level. Kokoro is synthetic, so the "noise" is mostly a faint
# HF fizz and buzzy 6-9 kHz edge; afftdn + deesser + a 13 kHz roll-off take it out.
VOICE_CHAIN = ("highpass=f=85,lowpass=f=13000,afftdn=nr=12:nf=-62:tn=1,"
               "equalizer=f=280:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.0:g=2.5,equalizer=f=7500:t=q:w=1.5:g=-2,"
               "acompressor=threshold=0.08:ratio=3:attack=5:release=90:makeup=1.6,deesser=i=0.3:m=0.5:f=0.5,"
               # gate after the make-up gain: pauses back to silence, soft 120 ms release keeps word tails
               "agate=threshold=0.012:ratio=4:attack=3:release=120:range=0.06,alimiter=limit=0.9")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sys.argv[1], "-af", VOICE_CHAIN, "-ar", str(SR), "out/lps01_voice_clean.wav"], check=True)
voice = rd("out/lps01_voice_clean.wav")
envv = np.convolve(np.abs(voice), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
act = np.clip(envv / 0.06, 0, 1)  # 0 = silence, 1 = speaking
# smooth the duck (40 ms attack / 250 ms release feel) so the bed doesn't pump
k_ = int(0.12 * SR)
act = np.convolve(act, np.ones(k_) / k_, mode="same")
duck = 1 - 0.62 * act
bed = music / max(1e-6, np.abs(music).max()) * 0.11 * duck
vo = voice / max(1e-6, np.abs(voice).max()) * 0.62
amax = max(1e-6, np.abs(amb[0]).max(), np.abs(amb[1]).max())
am = [a / amax * 0.055 * (1 - 0.55 * act) for a in amb]
# SFX: duck 7 dB under speech, then cap every peak 4 dB below the voice's own peak level
sfx = [x * (1 - 0.55 * act) for x in sfx]
cap = np.abs(vo).max() * 0.707 * 10 ** (-4 / 20) / 0.5
for x in sfx:
    pk_ = np.abs(x)
    over = pk_ > cap
    if over.any():
        g_ = np.where(over, cap / np.maximum(pk_, 1e-9), 1.0)
        g_ = np.minimum(g_, np.convolve(g_, np.ones(256) / 256, mode="same"))  # smoothed gain, never above the hard cap
        x *= np.minimum(1.0, g_)
st = np.stack([vo * 0.707 + bed * 0.707 + am[0] + sfx[0] * 0.5, vo * 0.707 + bed * 0.707 + am[1] + sfx[1] * 0.5], 1)
# stems for analysis (same gains as the mix)
np.savez_compressed("out/lps01_stems.npz", vo=vo * 0.707, bed=bed * 0.707, amb=(am[0] + am[1]) / 2, sfx=(sfx[0] + sfx[1]) / 2 * 0.5)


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


def measure(path):
    m = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", m)[-1])


write("out/lps01_pre.wav", st)
out = sys.argv[2]
i0, _ = measure("out/lps01_pre.wav")
gain = -14.8 - i0
for _ in range(5):
    write(out, limit(st * (10 ** (gain / 20))))
    i, tp = measure(out)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", out, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP")
