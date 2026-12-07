"""LPS generic sound (auto cues from the storyboard) — any episode:
    python3 scripts/lps_audio_auto.py <publicDir> <srcDir> <storyboard.json> <out.wav>
e.g. python3 scripts/lps_audio_auto.py public/lps03 src/LpsEp03 blender/lps/ep03_storyboard.json out/lps03_mix.wav
Based on the LPS-EP01 v2 sound: every cue from the storyboard's sound line, placed on the real shot frames.
VO centred; a dark detective bed ~7 dB under it; the bed drops out at the plate clink (E39)
and returns on the door bang (E40). Master -14.8 LUFS.
Usage: python3 scripts/lps01_audio.py public/lps01/voice.wav out/lps01_mix.wav
"""
import json, os, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

SR = L.SR
FPS = 30
PUB, SRCD, SBF, OUT = sys.argv[1:5]
src = open(f"{SRCD}/timing.ts").read()
END = int(re.search(r"export const END = (\d+);", src).group(1))
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
sb = json.load(open(SBF))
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


# ---------------------------------------------------------------- ambience per set (any set name; unknown sets get room tone)
AMB = {
    "rooftop": lambda d: wind(d, 0.35), "cbi": lambda d: crowd(d, 0.35), "darkroom": lambda d: rumble(d, 0.25),
    "studio": lambda d: lp(noise(d), 0.02) * 0.4, "motel_ext": lambda d: wind(d, 0.15), "street": lambda d: static(d, 0.5),
    "car": lambda d: lp(noise(d), 0.01) * 1.0, "lab": lambda d: hp(noise(d), 0.2) * 0.05, "office": lambda d: crowd(d, 0.15),
    "l_room": lambda d: lp(noise(d), 0.03) * 0.5,
    "motel_room": lambda d: np.sin(2 * np.pi * 120 * tt(d)) * 0.04 + hp(noise(d), 0.3) * 0.01,
}
for sid, (a, b) in SH.items():
    d = sec(b - a) + 0.05
    x = AMB.get(SET[sid], lambda d: lp(noise(d), 0.02) * 0.25)(d) * env(d, 0.02, 0.03)
    for ch in (0, 1):
        put(amb[ch], x, sec(a))

# ---------------------------------------------------------------- cues: read from each shot's storyboard "sfx" line
# keyword -> (instrument, gain, where in the shot 0..1). Gains are already balanced for the voice (see the kit's
# sound recipe): effects are ducked under speech and capped below the voice peak later anyway.
CUES = [
    ("footstep", lambda: footstep(0.45), "loop16"), ("step", lambda: footstep(0.4), 0.3),
    ("whoosh", lambda: whoosh(0.3, 0.22), 0.0), ("swoosh", lambda: whoosh_up(0.3, 0.32), 0.7),
    ("stamp", lambda: stamp(0.35), 0.2), ("thud", lambda: thud(0.4, 70), 0.5), ("thump", lambda: thud(0.4, 70), 0.55),
    ("click", lambda: click(0.6), 0.3), ("tap", lambda: tick(0.25, 3600), "taps"), ("typing", lambda: click(0.45), "taps"),
    ("ping", lambda: ping(0.35, 1760), 0.1), ("chime", lambda: ping(0.35, 1568), 0.1), ("blip", lambda: tick(0.4, 1800), 0.2),
    ("buzz", lambda: buzz(0.38), 0.35), ("rumble", lambda: rumble(1.2, 0.14), 0.0), ("drone", lambda: drone(110, 1.4, 0.3), 0.0),
    ("synth", lambda: drone(110, 1.4, 0.3), 0.0), ("creak", lambda: creak(0.8, 0.15), 0.1), ("heartbeat", lambda: heartbeat(0.14), 0.0),
    ("paper", lambda: paper(0.4, 0.3), 0.3), ("tick", lambda: tick(0.4, 2000), 0.2), ("siren", lambda: ring(0.25), 0.3),
    ("pop", lambda: pop(0.5), 0.5), ("sparkle", lambda: shing(0.35), 0.15), ("clap", lambda: clap(0.7), 0.2),
    ("sigh", lambda: sigh(0.45, 1.0), 0.4), ("yawn", lambda: sigh(0.5, 1.2), 0.2), ("brush", lambda: paper(0.3, 0.2), "strokes"),
    ("string", lambda: pizz(midi(55), 0.2, 0.35), "strokes"), ("music-box", lambda: musicbox(midi(76), 0.9, 0.35), 0.0),
    ("music box", lambda: musicbox(midi(76), 0.9, 0.35), 0.0), ("clink", lambda: clink(1.0, 2600), 0.5), ("door", lambda: creak(0.9, 0.15), 0.0),
]
for s_ in sb["shots"]:
    sid = s_["id"]
    used = set()
    for line in s_.get("sfx", []):
        low = line.lower()
        for kw, make, where in CUES:
            if kw in low and kw not in used:
                used.add(kw)
                if where == "loop16":
                    t = s0(sid)
                    while t < s0(sid) + ln(sid):
                        c(sfx, make(), t); t += 16 / FPS
                elif where == "taps":
                    for i in range(5):
                        c(sfx, make(), at(sid, 0.15 + i * 0.08))
                elif where == "strokes":
                    for i in range(4):
                        c(sfx, make(), at(sid, 0.1 + i * 0.22))
                else:
                    c(sfx, make(), at(sid, where))
                break
# sound bridge on every clip handoff (a short whoosh starting 0.15 s before the first shot of the next clip)
prev = None
for s_ in sb["shots"]:
    if prev is not None and s_.get("clip") and s_["clip"] != prev:
        c(sfx, whoosh(0.35, 0.18), s0(s_["id"]) - 0.15)
    prev = s_.get("clip")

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
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{PUB}/voice.wav", "-af", VOICE_CHAIN, "-ar", str(SR), OUT.replace(".wav", "_voice_clean.wav")], check=True)
voice = rd(OUT.replace(".wav", "_voice_clean.wav"))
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
# optional per-episode overrides: public/lpsNN/mix_overrides.json
#   {"sfx_db": {"G09": -6},                 trim effects inside named shots (dB)
#    "dip": [[t0, t1, db], ...]}            near-silence windows (seconds): bed + ambience + effects drop by db
OV = json.load(open(f"{PUB}/mix_overrides.json")) if os.path.exists(f"{PUB}/mix_overrides.json") else {}


def window_gain(spans, ramp=0.04):
    g = np.ones(n, np.float32)
    for t0, t1, db in spans:
        a, b = int(t0 * SR), int(t1 * SR)
        r = int(ramp * SR)
        lo = 10 ** (db / 20)
        env = np.ones(n, np.float32)
        env[max(0, a):min(n, b)] = lo
        for i in range(r):  # linear ramps in and out
            k = i / r
            if 0 <= a - r + i < n: env[a - r + i] = 1 + (lo - 1) * k
            if 0 <= b + i < n: env[b + i] = lo + (1 - lo) * k
        g *= env
    return g


if OV.get("sfx_db"):
    sg = window_gain([(SH[k][0] / FPS, SH[k][1] / FPS, db) for k, db in OV["sfx_db"].items() if k in SH])
    sfx = [x * sg for x in sfx]
if OV.get("dip"):
    dg = window_gain(OV["dip"], ramp=0.06)
    bed = bed * dg
    am = [a * dg for a in am]
    sfx = [x * dg for x in sfx]
st = np.stack([vo * 0.707 + bed * 0.707 + am[0] + sfx[0] * 0.5, vo * 0.707 + bed * 0.707 + am[1] + sfx[1] * 0.5], 1)
# stems for analysis (same gains as the mix)
np.savez_compressed(OUT.replace(".wav", "_stems.npz"), vo=vo * 0.707, bed=bed * 0.707, amb=(am[0] + am[1]) / 2, sfx=(sfx[0] + sfx[1]) / 2 * 0.5)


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


write(OUT.replace(".wav", "_pre.wav"), st)
out = OUT
i0, _ = measure(OUT.replace(".wav", "_pre.wav"))
gain = -14.8 - i0
for _ in range(5):
    write(out, limit(st * (10 ** (gain / 20))))
    i, tp = measure(out)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", out, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP")
