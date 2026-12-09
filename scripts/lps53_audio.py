"""EP53 "Could Doctor Doom Beat Mahoraga Without Magic?" sound: CLEAN mix, no background noise.
    ~/.venvs/cbx/bin/python scripts/lps53_audio.py out/lps53_mix.wav   (needs numpy + scipy)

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
OUT = sys.argv[1] if len(sys.argv) > 1 else "out/lps53_mix.wav"
PUB, SRCD = "public/lps53", "src/LpsEp53"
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


MAXLEN = 0.7  # every cue is a short one-shot: no tail rings on under the next line (no background wash)


def put(buf, x, t, g=1.0, maxlen=None):
    i = int(max(0, t) * SR)
    x = np.asarray(x, np.float32)
    L = int((maxlen or MAXLEN) * SR)
    if len(x) > L:
        x = x[:L] * np.minimum(1, (L - np.arange(L)) / (0.18 * SR)).astype(np.float32)
    x = tail(x)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g


def pan(x, t, p=0.0, g=1.0, maxlen=None):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    put(sfx[0], x, t, g * np.cos(a), maxlen); put(sfx[1], x, t, g * np.sin(a), maxlen)


def atf(sid, frame):
    """time of a local frame inside a shot (for syncing to on-screen overlays)"""
    return s0(sid) + frame / FPS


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


# ---------------------------------------------------------------- EP53: designed one-shots processed with Spotify's pedalboard
# (studio reverb / saturation / compression / pitch / bitcrush). Every sound is rendered dry, processed, then given a
# hard tail to zero: reverb tails decay inside the event, there is still no bed or room tone anywhere.
import pedalboard as PB  # noqa: E402


def fx(x, *plugins, tail=0.0):
    x = np.concatenate([np.asarray(x, np.float32), np.zeros(int(tail * SR), np.float32)])
    y = PB.Pedalboard(list(plugins))(x[None, :], SR)[0]
    return y.astype(np.float32)


HALL = lambda wet=0.32, size=0.85: PB.Reverb(room_size=min(size, 0.7), damping=0.6, wet_level=wet * 0.5, dry_level=0.95, width=1.0)
ROOM = lambda wet=0.2: PB.Reverb(room_size=0.45, damping=0.6, wet_level=wet, dry_level=0.95)
YARD = lambda wet=0.18: PB.Reverb(room_size=0.6, damping=0.7, wet_level=wet, dry_level=0.95)


def subhit(g=1.0, d=0.6, f0=90):
    """clean sub impact: a sine that drops in pitch, no noise rumble"""
    t = tt(d)
    return (np.sin(2 * np.pi * np.cumsum(32 + f0 * np.exp(-t * 14)) / SR) * np.exp(-t * 7) * env(d, 0.003, 0.15) * g).astype(np.float32)


def pop(g=1.0, f0=620):
    """UI pop for labels/tags: a quick rising bloop + a bright tick"""
    t = tt(0.09)
    y = np.sin(2 * np.pi * np.cumsum(f0 + 900 * t / 0.09) / SR) * np.exp(-t * 35) * 0.5
    return (y + np.pad(tick(0.4, 5200), (0, max(0, len(y) - len(tick(0.4, 5200)))))[: len(y)]) * g


def swish(g=1.0, d=0.24):
    """cloth swish: band-limited, short, steep envelope (no hiss bed)"""
    t = tt(d); k = t / d
    y = lp(hp(noise(d), 0.12), 0.35) * np.sin(np.pi * k) ** 2
    return fx(y, PB.HighpassFilter(cutoff_frequency_hz=300), PB.LowpassFilter(cutoff_frequency_hz=3500)) * 0.5 * g


def heavy_step(g=1.0):
    return (subhit(0.9, 0.35, 70) + np.pad(tick(0.3, 900), (0, int(0.35 * SR) - len(tick(0.3, 900))))[: int(0.35 * SR)]) * g


def scrape(g=1.0, d=0.22):
    y = np.zeros(int(d * SR))
    for _ in range(12):
        b = tick(rng.uniform(0.2, 0.5), rng.uniform(1500, 3500)); j = int(rng.uniform(0, d - 0.04) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * env(d, 0.01, 0.08) * g


def pebbles(g=1.0, d=0.5):
    y = np.zeros(int(d * SR))
    for k in range(9):
        b = tick(rng.uniform(0.3, 0.8), rng.uniform(1800, 4200)) * np.exp(-k * 0.25); j = int((0.04 + k * 0.05 + rng.uniform(0, 0.02)) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g


def bell(f0=220, d=2.6, g=1.0):
    t = tt(d)
    parts = ((1.0, 1.0, 1.1), (2.76, 0.6, 1.8), (5.4, 0.35, 2.6), (8.93, 0.2, 3.8), (0.5, 0.5, 0.7))
    y = sum(a * np.sin(2 * np.pi * f0 * r * t + r) * np.exp(-t * k) for r, a, k in parts)
    return y * env(d, 0.002, 0.3) * 0.25 * g


def ratchet(n=6, d=0.22, g=1.0):
    y = np.zeros(int(d * SR) + 2000)
    for i in range(n):
        b = tick(0.9, 1400 + i * 90); j = int(i * d / n * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g


def wheel_clunk(g=1.0, big=False):
    # the signature: gear ratchet -> heavy clunk -> struck bronze bell, in a long hall
    d = 3.0
    y = np.zeros(int(d * SR))
    r = ratchet(7 if big else 5); y[: len(r)] += r * 0.8
    c = clunk(1.4); j = int(0.2 * SR); y[j:j + len(c)] += c[: len(y) - j]
    bl = bell(196 if big else 233, 2.6, 1.3 if big else 1.0); y[j:j + len(bl)] += bl[: len(y) - j]
    th = thud(0.8, 50); y[j:j + len(th)] += th[: len(y) - j]
    out = fx(y, PB.Compressor(threshold_db=-14, ratio=3), HALL(0.36 if big else 0.3, 0.8), tail=0.2)
    T_ = 1.1 if big else 0.9  # the bell dies inside the shot: a hit, not a wash
    out = out[: int(T_ * SR)] * np.minimum(1, np.maximum(0, (T_ - np.arange(int(T_ * SR)) / SR) / 0.8)) ** 1.5
    return out * g


def growl(d=1.4, g=1.0):
    t = tt(d)
    src_ = lp(noise(d), 0.08) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))
    vox = np.sin(2 * np.pi * (70 + 6 * np.sin(t * 9)) * t) * 0.6
    y = (src_ * 1.5 + vox) * env(d, 0.15, 0.4)
    return fx(y, PB.PitchShift(semitones=-12), PB.Distortion(drive_db=10), PB.LowpassFilter(cutoff_frequency_hz=1800), ROOM(0.15)) * 0.6 * g


def zap(f0=900, d=0.5, g=1.0, drive=18):
    t = tt(d); f = f0 * np.exp(-t * 5) + 120
    car = np.sin(2 * np.pi * np.cumsum(f) / SR + 3 * np.sin(2 * np.pi * f0 * 0.5 * t))
    y = (car * 0.6 + hp(noise(d), 0.2) * np.exp(-t * 18) * 0.5) * env(d, 0.002, 0.2)
    return fx(y, PB.Distortion(drive_db=drive), PB.Compressor(threshold_db=-12, ratio=4), PB.LowpassFilter(cutoff_frequency_hz=9000)) * 0.55 * g


def impact(g=1.0):
    return fx(thud(1.0, 60) + np.pad(hp(noise(0.06), 0.3) * 0.6, (0, int(0.5 * SR) - int(0.06 * SR)))[: int(0.5 * SR)], PB.Distortion(drive_db=8), PB.Compressor(threshold_db=-10, ratio=4)) * g


def freeze_ray(d=0.6, g=1.0):
    t = tt(d)
    hiss = np.sin(2 * np.pi * (3200 + 800 * np.sin(t * 40)) * t) * np.exp(-t * 4) * 0.08  # crystalline shimmer, not hiss
    crys = np.zeros(int(d * SR))
    for _ in range(40):
        b = tick(rng.uniform(0.3, 0.8), rng.uniform(3500, 8000)); j = int(rng.uniform(0, d - 0.05) * SR); crys[j:j + len(b)] += b[: len(crys) - j]
    return fx((hiss + crys) * env(d, 0.05, 0.25), PB.Chorus(rate_hz=3, depth=0.5, mix=0.5), PB.HighpassFilter(cutoff_frequency_hz=900), ROOM(0.15)) * g


def sonic_thump(g=1.0):
    t = tt(0.5)
    y = np.sin(2 * np.pi * (45 + 60 * np.exp(-t * 20)) * t) * np.exp(-t * 7) + hp(noise(0.5), 0.4) * np.exp(-t * 60) * 0.4
    return fx(y, PB.Compressor(threshold_db=-12, ratio=5), PB.Distortion(drive_db=6)) * 0.9 * g


def scramble(d=1.1, g=1.0):
    y = np.zeros(int(d * SR))
    for _ in range(60):
        L = int(rng.uniform(0.01, 0.05) * SR); j = int(rng.uniform(0, d - 0.06) * SR)
        y[j:j + L] += np.sin(2 * np.pi * rng.uniform(200, 2400) * np.arange(L) / SR) * rng.uniform(0.2, 0.6)
    return fx(y * env(d, 0.02, 0.2), PB.Bitcrush(bit_depth=5), PB.Phaser(rate_hz=4, mix=0.5), PB.LowpassFilter(cutoff_frequency_hz=7000)) * 0.6 * g


def hiss_seal(d=0.35, g=1.0):
    """flesh knitting shut: a short wet descending squelch (tonal, no hiss)"""
    t = tt(d); f = 520 * np.exp(-t * 6) + 90
    y = np.sin(2 * np.pi * np.cumsum(f) / SR + 2 * np.sin(2 * np.pi * 23 * t)) * np.exp(-t * 9) * 0.4
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=2500)) * g


def reverse_fx(x, wet=0.6):
    """reverse reverb: reverb the sound, flip it, so it swells INTO the moment."""
    y = fx(x, PB.Reverb(room_size=0.9, wet_level=wet, dry_level=0.2), tail=1.0)
    return y[::-1].copy()


def portal_suck(g=1.0):
    w = whoosh(0.5, 1.0)
    rs = reverse_fx(w, 0.5)[-int(0.6 * SR):]
    b = subhit(1.1, 0.9, 80)
    y = np.zeros(len(rs) + len(b)); y[: len(rs)] += rs * 0.8; y[len(rs) - 2000: len(rs) - 2000 + len(b)] += b
    return fx(y, PB.Compressor(threshold_db=-10, ratio=3)) * g


def rev_tick(g=1.0):
    return reverse_fx(np.pad(tick(1.0, 2200), (0, 2000)), 0.5)[-int(0.45 * SR):] * 0.6 * g


def servo(d=0.35, g=1.0):
    t = tt(d); f = 600 + 900 * t / d
    y = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.15 * env(d, 0.03, 0.08)
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=3000)) * g


def fire_crackle(d=0.9, g=1.0):
    y = np.zeros(int(d * SR))
    for _ in range(30):
        b = tick(rng.uniform(0.2, 0.8), rng.uniform(800, 3000)); j = int(rng.uniform(0, d - 0.04) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y * env(d, 0.05, 0.3), HALL(0.2, 0.6)) * 0.6 * g


def armour_clank(g=1.0):
    return fx(clunk(1.0) + np.pad(metal_ring((310, 720, 1490), 0.6, 0.5), (0, 0))[: len(clunk(1.0))], HALL(0.22, 0.7)) * g


def charge_whine(d=0.9, g=1.0):
    t = tt(d); f = 300 + 2200 * (t / d) ** 2
    return fx(np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) * 0.3, PB.Chorus(rate_hz=6, depth=0.3, mix=0.4)) * g


def sting3(i, g=1.0):
    return fx(piano(midi(55 + i * 4), 1.2, 0.5) + bell(330 * (1.26 ** i), 1.2, 0.5)[: int(1.2 * SR)], HALL(0.3, 0.7)) * g


# ---------------------------------------------------------------- the cue sheet (word-synced)
# C1 hook + threat
pan(subhit(0.8, 0.6), at("M01", 0.02))
pan(fx(bell(110, 0.6, 0.5), HALL(0.25)), at("M01", 0.1), 0.2)
pan(fx(creak(0.6, 0.8), YARD()), at("M03", 0.25), -0.4)
pan(growl(1.2, 0.45), W("tamed") - 0.2, 0.1)
pan(stamp(0.8), W("masters"))
pan(wheel_clunk(0.5), at("M06", 0.33), maxlen=0.95)
pan(hiss_seal(0.8, 1.0), W("survives") - 0.1, 0.1)
# C2 Doom + the rule
pan(fire_crackle(0.9, 0.7), at("M08", 0.1), -0.5)
pan(fire_crackle(0.9, 0.6), at("M08", 0.4), 0.5)
pan(servo(0.35, 0.45), W("gods") - 0.3)
for i in range(3):
    pan(fx(clink(0.7, 2600 + i * 400), HALL(0.25, 0.7)), at("M10", 0.15) + i * 0.28, -0.6 + i * 0.6)
pan(armour_clank(0.28), at("M11", 0.3), 0.1)
pan(whoosh(0.6, 0.3), at("M11", 0.45), 0.2)
pan(tick(0.6, 2000), W("simple") - 0.3, 0.3)
pan(tick(0.6, 1600), W("simple") + 0.2, 0.3)
pan(impact(0.5), at("M13", 0.5), -0.3)
pan(wheel_clunk(0.8), at("M13", 0.55), -0.3)
pan(fx(ratchet(10, 0.35, 0.9), ROOM(0.2)), W("resets") - 0.1, 0.3)
pan(stamp(0.7), W("clock"))
# C3 the barrage
pan(charge_whine(0.9, 1.0), at("M15", 0.1), 0.2)
pan(zap(900, 0.5, 1.0), W("blast"), 0.1)
pan(impact(0.9), W("blast") + 0.18, -0.1)
pan(wheel_clunk(0.55), at("M17", 0.3), maxlen=0.95)
pan(servo(0.3, 0.9), W("switches") - 0.15, 0.3)
pan(tick(0.9, 1800), W("switches") + 0.15, 0.3)
pan(freeze_ray(1.0, 1.0), W("freeze"), 0.1)
for i in range(3):
    pan(sonic_thump(0.9), at("M20", 0.12 + i * 0.3), -0.1)
pan(scramble(1.1, 0.55), W("scrambler") - 0.1, 0.1)
for i, f0 in enumerate((900, 1300, 600, 1600, 1100)):
    pan(zap(f0, 0.35, 0.7, 14 + i * 2), at("M22", 0.08 + i * 0.18), -0.6 + i * 0.3)
pan(fx(creak(0.7, 0.7), HALL(0.25)), at("M23", 0.2))
# C4 counter-move + hinge
pan(wheel_clunk(0.85, big=True), at("M24", 0.33), maxlen=1.15)
pan(hiss_seal(0.9, 0.28), at("M25", 0.4), 0.1)
for i, w_ in enumerate(("heat", "impact", "energy")):
    pan(thud(0.5, 85 + i * 20), W(w_), -0.5 + i * 0.5)  # badge pop: weight below the voice...
    pan(tick(0.5, 6500 + i * 600), W(w_), -0.5 + i * 0.5)  # ...and a bright tick above it
for i, (k, p) in enumerate(((0.1, 0.7), (0.3, -0.6), (0.5, 0.4), (0.7, -0.3))):
    pan(zap(1200, 0.25, 0.3), at("M27", k), 0.0)
    pan(ricochet(0.45), at("M27", k) + 0.08, p)
# (M29: the pause is the sound)
# C5 the Time Platform
pan(charge_whine(0.5, 0.5), at("M30", 0.25))  # power-up blip instead of a drone bed
pan(charge_whine(1.2, 0.6), at("M31", 0.1))
pan(portal_suck(1.0), W("drops") - 0.4, maxlen=1.3)
pan(rev_tick(1.0), W("forever") - 0.4)
# C6 the loop + open end
pan(rev_tick(0.8), W("attack", 2) - 0.3, -0.3)
pan(fx(ratchet(10, 0.6, 0.5), PB.Chorus(rate_hz=1.5, depth=0.5, mix=0.5)), W("spins") - 0.2, 0.2)
pan(rev_tick(0.8), at("M36", 0.6), 0.3)
pan(whoosh(0.4, 0.8), at("M38", 0.3), 0.2)
pan(rev_tick(0.8), at("M38", 0.75), -0.2)
pan(tick(0.9, 2000), W("clock", 1), 0.0)
pan(fx(tick(0.6, 2000), HALL(0.3)), W("turning"), 0.1)
pan(tape_stop(1.0), W("who") + 0.2)

# ---- added: overlay pops (synced to the frames the labels pop in, src/LpsEp53/overlays.tsx)
for sid, fr, f0 in (("M01", 1, 520), ("M04", 10, 640), ("M07", 16, 700), ("M10", 8, 600), ("M12", 6, 560), ("M13", 2, 600),
                    ("M16", 6, 660), ("M19", 4, 700), ("M20", 4, 740), ("M21", 4, 780), ("M22", 6, 820), ("M33", 10, 500)):
    pan(pop(0.7, f0), atf(sid, fr), 0.0)
pan(stamp(0.5), atf("M14", 12))
# HUD: a counter tick every time WEAPONS goes up; an alarm blip when WHEEL flips to 2
for sid in ("M16", "M19", "M20", "M21", "M22", "M27"):
    pan(tick(0.6, 3200), atf(sid, 1), 0.4)
pan(fx(np.concatenate([tick(0.7, 1400), np.zeros(int(0.06 * SR)), tick(0.7, 1400)]), ROOM(0.1)), atf("M24", 2), 0.4)
# foley: Mahoraga's feet scrape back on each hit, heavy steps when it straightens / turns
for sid, ks in (("M16", (0.22,)), ("M20", (0.12, 0.42, 0.72)), ("M22", (0.26, 0.62))):
    for k in ks:
        pan(scrape(0.6), at(sid, k) + 0.08, -0.1)
pan(heavy_step(0.8), at("M25", 0.45), -0.2)
pan(heavy_step(0.7), at("M25", 0.7), 0.2)
pan(heavy_step(0.6), at("M37", 0.3), -0.2)
pan(heavy_step(0.6), at("M37", 0.75), 0.2)
# Doom: cloak swish on the rise and the turn, an armour clank on the step
pan(swish(0.8), at("M11", 0.4), 0.2)
pan(swish(0.8), at("M40", 0.25), -0.2)
pan(armour_clank(0.25), at("M40", 0.55), -0.1)
pan(servo(0.3, 0.4), at("M15", 0.15), 0.2)
# debris: pebbles rattling down after the big hits
pan(pebbles(0.6), at("M16", 0.22) + 0.25, -0.3)
pan(pebbles(0.5), at("M22", 0.8) + 0.2, 0.3)
pan(pebbles(0.5), at("M27", 0.7) + 0.2, -0.2)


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
# (measured: Kokoro's voice has a hiss floor ~71 dB under the speech, so no aggressive denoiser; a spectral gate
#  with no pure-noise reference would eat the voice itself. The chain's light afftdn + the word gate are enough.)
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
# speech-band carve: while words are spoken, the effects lose most of their 300 Hz-4 kHz content
# (where the voice lives) but keep their lows (weight) and highs (air): impact stays, words stay clear
_band = butter(4, [300, 4000], "bandpass", fs=SR, output="sos")
_act = np.clip(act * 1.6, 0, 1).astype(np.float32)
sfx = [(x - sosfiltfilt(_band, x).astype(np.float32) * (0.9 * _act)).astype(np.float32) for x in sfx]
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
