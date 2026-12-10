"""EP56 "Could L Catch Johan Without Becoming His Pawn?" sound: CLEAN mix, no background noise.
    ~/.venvs/cbx/bin/python scripts/lps56_audio.py out/lps56_mix.wav   (needs numpy + scipy)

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
OUT = sys.argv[1] if len(sys.argv) > 1 else "out/lps56_mix.wav"
import os  # noqa: E402
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
PUB, SRCD = "public/lps56", "src/LpsEp56"
src = open(f"{SRCD}/timing.ts").read()
END = int(re.search(r"export const END = (\d+);", src).group(1))
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
WORDS = json.loads(re.search(r"WORDS[^=]*= (\[.*?\]);", src).group(1))
T = END / FPS
n = int(T * SR)
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
rng = np.random.default_rng(656)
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


# ---------------------------------------------------------------- EP54 designed one-shots (a quiet thriller: small, close, real sounds)
def tube_buzz(d=0.5, g=1.0):
    """fluorescent tube: 120 Hz hum with a flicker tick, dry and short (never a bed)"""
    t = tt(d)
    y = (np.sin(2 * np.pi * 120 * t) * 0.5 + np.sign(np.sin(2 * np.pi * 240 * t)) * 0.12) * (0.7 + 0.3 * (np.sin(t * 2 * np.pi * 9) > 0))
    y = y * env(d, 0.01, 0.12)
    y[: int(0.02 * SR)] += tick(0.7, 4200)[: int(0.02 * SR)]
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=2500), ROOM(0.08)) * 0.4 * g


def chair_creak(g=1.0):
    return fx(creak(0.35, 1.0), PB.HighpassFilter(cutoff_frequency_hz=250), ROOM(0.12)) * g


def porcelain(g=1.0, f=2900):
    """cup on saucer: two bright clinks with a ceramic body"""
    y = np.zeros(int(0.4 * SR))
    for o, gg, ff in ((0.0, 1.0, f), (0.045, 0.5, f * 1.19)):
        b = clink(gg, ff); j = int(o * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y, PB.LowShelfFilter(cutoff_frequency_hz=600, gain_db=3), ROOM(0.1)) * g


def vial_bounce(g=1.0):
    """glass vial: hit, bounce, roll-tick (timed to the physics drop in D05)"""
    y = np.zeros(int(0.6 * SR))
    for o, gg in ((0.0, 1.0), (0.17, 0.5), (0.27, 0.25), (0.33, 0.12)):
        b = clink(gg, 4200 + rng.uniform(-300, 300)); j = int(o * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y, ROOM(0.18)) * g


def leather(g=1.0, d=0.45):
    """leather couch: low creak + a soft cushion breath"""
    t = tt(d)
    y = creak(d, 0.7)[: int(d * SR)] + lp(noise(d), 0.05) * np.sin(np.pi * t / d) * 0.3
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=2200), PB.PitchShift(semitones=-5)) * g


def slam(g=1.0):
    """text slam: sub + a dry stamp, no tail"""
    return (subhit(0.9, 0.4, 80) + np.pad(stamp(0.6), (0, max(0, int(0.4 * SR) - len(stamp(0.6)))))[: int(0.4 * SR)]) * g


def phone_buzz(g=1.0):
    """phone vibrating on a desk: two 0.18 s pulses, the wood rattles"""
    y = np.zeros(int(0.65 * SR))
    for o in (0.0, 0.36):
        t = tt(0.2)
        b = np.sign(np.sin(2 * np.pi * 175 * t)) * 0.3 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t)) * env(0.2, 0.01, 0.03)
        j = int(o * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=1800), PB.Distortion(drive_db=4)) * g


def pin(g=1.0):
    """push pin into cork: a soft tick and a short dull thock"""
    return (np.pad(tick(0.6, 3000), (0, 3000)) + np.pad(thud(0.3, 140)[:len(tick(0.6, 3000)) + 3000], (0, 0)))[: len(tick(0.6, 3000)) + 3000] * g


def marker(g=1.0, d=0.32):
    """whiteboard marker squeak"""
    t = tt(d); f = 1800 + 500 * np.sin(2 * np.pi * 6 * t)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * (rng.random(len(t)) > 0.3) * env(d, 0.02, 0.05) * 0.18
    return fx(y, PB.BandpassFilter(center_frequency_hz=2200, q=0.9) if hasattr(PB, "BandpassFilter") else PB.LowpassFilter(cutoff_frequency_hz=3500)) * g


def cuffs(g=1.0):
    """handcuffs: a fast ratchet run ending in a hard lock click"""
    y = np.zeros(int(0.45 * SR))
    r = ratchet(9, 0.2, 0.7); y[: len(r)] += r[: len(y)]
    c = np.pad(click(1.0), (0, 0)); j = int(0.24 * SR); y[j:j + len(c)] += c[: len(y) - j]
    m = metal_ring((1900, 3300, 5100), 0.2, 0.25); y[j:j + len(m)] += m[: len(y) - j]
    return fx(y, ROOM(0.12)) * g


def card_flip(g=1.0):
    return (paper(0.7, 0.22)[: int(0.22 * SR)] + np.pad(swish(0.5, 0.18), (0, int(0.04 * SR)))[: int(0.22 * SR)]) * g


def clock_tick(g=1.0):
    return fx(np.pad(tick(0.8, 1700), (0, 2000)), ROOM(0.15)) * g


def ac_rattle(d=0.55, g=1.0):
    """window AC unit: a compressor kick with a loose louvre rattle, short"""
    t = tt(d)
    hum = np.sin(2 * np.pi * 60 * t) * 0.4 + np.sin(2 * np.pi * 180 * t) * 0.15
    rat = np.zeros(len(t))
    for k in range(10):
        b = tick(rng.uniform(0.3, 0.6), rng.uniform(900, 1800)); j = int((0.05 + k * 0.045) * SR); rat[j:j + len(b)] += b[: len(rat) - j]
    return fx((hum + rat) * env(d, 0.03, 0.15), PB.LowpassFilter(cutoff_frequency_hz=3000)) * g


def step(surface="carpet", g=1.0):
    d = 0.14; t = tt(d)
    if surface == "carpet":
        y = lp(noise(d), 0.04) * np.exp(-t * 45) * 0.45 + np.sin(2 * np.pi * 95 * t) * np.exp(-t * 50) * 0.35
    else:  # concrete: a sharper heel with a little grit
        y = lp(noise(d), 0.25) * np.exp(-t * 60) * 0.5 + np.sin(2 * np.pi * 120 * t) * np.exp(-t * 55) * 0.5
    return y * g


def keys(g=1.0, d=0.4):
    y = np.zeros(int(d * SR))
    for _ in range(16):
        b = clink(rng.uniform(0.15, 0.45), rng.uniform(3500, 7000)); j = int(rng.uniform(0, d - 0.12) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * env(d, 0.01, 0.1) * g


def lock_click(g=1.0):
    y = np.zeros(int(0.25 * SR))
    for o, ff in ((0.0, 2400), (0.06, 1500)):
        b = tick(0.9, ff); j = int(o * SR); y[j:j + len(b)] += b
    c = clunk(0.5); j = int(0.06 * SR); y[j:j + len(c)] += c[: len(y) - j]
    return y * g


def door_creak(g=1.0):
    return fx(creak(0.6, 1.0), PB.PitchShift(semitones=3), ROOM(0.12)) * g


def tape_flutter(g=1.0, d=0.5):
    """into the flashback: a short wow-flutter pitch bend on a soft tone (no hiss)"""
    t = tt(d); f = 440 * (1 + 0.04 * np.sin(2 * np.pi * 7 * t)) * (1 - 0.3 * t / d)
    return fx(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.05, 0.2) * 0.2, PB.Chorus(rate_hz=5, depth=0.6, mix=0.6), PB.LowpassFilter(cutoff_frequency_hz=3000)) * g


# ---------------------------------------------------------------- EP55 designed one-shots (gothic manor, cave, the note)
def thunder(g=1.0, d=0.7):
    """distant thunder: a crack, then a low roll that dies inside 0.7 s (filtered, no rumble bed)"""
    t = tt(d)
    crack = hp(noise(d), 0.35) * np.exp(-t * 40) * 0.6
    roll = lp(noise(d), 0.03) * (0.6 + 0.4 * np.sin(t * 23)) * np.exp(-t * 4)
    return fx(crack + roll * 1.6, PB.LowpassFilter(cutoff_frequency_hz=1800), HALL(0.25, 0.7)) * g


def phone_bell(g=1.0):
    """an old double-gong telephone bell: two hammer-struck bells chattering ~20 Hz for 0.45 s"""
    d = 0.6
    t = tt(d)
    strike = (np.sin(2 * np.pi * 20 * t) > 0).astype(float) * (t < 0.45)
    y = (0.5 * np.sin(2 * np.pi * 1180 * t) + 0.4 * np.sin(2 * np.pi * 1610 * t) + 0.9 * np.sin(2 * np.pi * 4300 * t)) * (0.4 + 0.6 * strike)
    return fx(y * env(d, 0.003, 0.12) * 0.22, ROOM(0.18)) * g


def shutter(g=1.0):
    y = np.zeros(int(0.18 * SR))
    for o, f in ((0.0, 3200), (0.06, 2400)):
        b = tick(0.8, f); j = int(o * SR); y[j:j + len(b)] += b
    w = fx(whoosh(0.08, 0.3), PB.HighpassFilter(cutoff_frequency_hz=2000))
    y[: len(w)] += w[: len(y)]
    return y * g


def smash(g=1.0):
    """Bakelite phone smashed: a hard crack, a body thud, shards skittering"""
    d = 0.7
    y = np.zeros(int(d * SR))
    c = clunk(1.2); y[: len(c)] += c
    th = thud(0.9, 70); y[: len(th)] += th[: len(y)]
    sk = scrape(0.6, 0.35); j = int(0.08 * SR); y[j:j + len(sk)] += sk[: len(y) - j]
    pb = pebbles(0.6, 0.5); j = int(0.15 * SR); y[j:j + len(pb)] += pb[: len(y) - j]
    return fx(y, PB.Distortion(drive_db=6), ROOM(0.15)) * g


def clock_chime(g=1.0):
    """the grandfather clock's first stroke of twelve: a struck rod gong, short hall"""
    return fx(bell(165, 1.0, 1.0)[: int(1.0 * SR)], HALL(0.3, 0.7)) * g


def flatline(g=1.0, d=0.6):
    t = tt(d)
    return np.sin(2 * np.pi * 980 * t) * env(d, 0.005, 0.12) * 0.12 * g


def beep(g=1.0):
    t = tt(0.12)
    return np.sin(2 * np.pi * 980 * t) * env(0.12, 0.004, 0.05) * 0.14 * g


def string_creak(g=1.0):
    return fx(creak(0.4, 0.8), PB.PitchShift(semitones=7), PB.HighpassFilter(cutoff_frequency_hz=500)) * g


def pen_scratch(g=1.0, d=0.45):
    """nib on paper: band-limited grain in short strokes (no hiss bed)"""
    t = tt(d)
    y = hp(noise(d), 0.25) * (np.abs(np.sin(t * 2 * np.pi * 6)) > 0.35) * env(d, 0.02, 0.06)
    return fx(y, PB.BandpassFilter(center_frequency_hz=3500, q=1.2) if hasattr(PB, "BandpassFilter") else PB.HighpassFilter(cutoff_frequency_hz=1500)) * 0.25 * g


def hum_swell(g=1.0, d=0.6):
    t = tt(d)
    y = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 110 * t + 0.3)) * np.sin(np.pi * t / d) ** 2
    return y * 0.3 * g


def body_drop(g=1.0):
    return (thud(1.0, 60) + np.pad(lp(noise(0.08), 0.1) * 0.4, (0, len(thud(1.0, 60)) - int(0.08 * SR)))) * g


def pour(g=1.0, d=0.6):
    """tea pouring: a bubbling trickle rising in pitch as the cup 'fills'"""
    t = tt(d)
    y = np.zeros(len(t))
    for i in range(40):
        b = np.sin(2 * np.pi * (500 + 900 * (i / 40) + rng.uniform(-60, 60)) * tt(0.02)) * np.exp(-tt(0.02) * 120)
        j = int(rng.uniform(0, d - 0.03) * SR); y[j:j + len(b)] += b[: len(y) - j] * 0.35
    return fx(y * env(d, 0.05, 0.1), ROOM(0.1)) * g


def splash(g=1.0):
    y = lp(noise(0.25), 0.25) * np.exp(-tt(0.25) * 18) * 0.5
    for k in range(6):
        b = np.sin(2 * np.pi * rng.uniform(900, 1800) * tt(0.03)) * np.exp(-tt(0.03) * 90) * 0.3
        j = int((0.04 + k * 0.03) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g


def breath(g=1.0, d=0.5):
    t = tt(d)
    return fx(lp(hp(noise(d), 0.05), 0.2) * np.sin(np.pi * t / d) ** 2 * 0.25, PB.LowpassFilter(cutoff_frequency_hz=2500)) * g


def handset(g=1.0):
    y = np.zeros(int(0.3 * SR))
    c = clunk(0.5); y[: len(c)] += c[: len(y)]
    b = tick(0.4, 1400); j = int(0.05 * SR); y[j:j + len(b)] += b
    return y * g


def clatter(g=1.0):
    y = np.zeros(int(0.6 * SR))
    for o, gg in ((0.0, 1.0), (0.12, 0.6), (0.2, 0.35)):
        c = clunk(gg); j = int(o * SR); y[j:j + len(c)] += c[: len(y) - j]
    r = ratchet(8, 0.3, 0.4); j = int(0.1 * SR); y[j:j + len(r)] += r[: len(y) - j]
    return fx(y, ROOM(0.15)) * g


def drip(g=1.0):
    t = tt(0.12); f = 1400 * np.exp(-t * 18) + 600
    return fx(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * 0.3, HALL(0.35, 0.8)) * g


# ---------------------------------------------------------------- EP56 designed one-shots
def page_turn(g=1.0, d=0.45):
    """a sheet turned by hand: the pinch tick, the paper flex swish, the soft slap as it lands"""
    t = tt(d)
    swish = lp(hp(noise(d), 0.25), 0.6) * np.sin(np.pi * np.clip(t / (d * 0.75), 0, 1)) ** 2 * 0.35
    y = swish.copy()
    y[: len(tick(0.3, 3800))] += tick(0.3, 3800)
    s = lp(noise(0.05), 0.2) * np.exp(-tt(0.05) * 70) * 0.5
    j = int(d * 0.72 * SR); y[j:j + len(s)] += s[: len(y) - j]
    return fx(y, PB.HighpassFilter(cutoff_frequency_hz=500), ROOM(0.1)) * g


def file_slam(g=1.0):
    return (fx(thud(0.9, 120) + np.pad(lp(noise(0.12), 0.3) * np.exp(-tt(0.12) * 40), (0, max(0, len(thud(0.9, 120)) - int(0.12 * SR))))[: len(thud(0.9, 120))], ROOM(0.18))) * g


def knife_slide(g=1.0, d=0.4):
    t = tt(d); f = 2400 + 1600 * t / d
    ring = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.05, 0.15) * 0.12
    scr = hp(noise(d), 0.4) * env(d, 0.03, 0.1) * 0.12
    return fx(ring + scr, ROOM(0.12)) * g


def blip_out(g=1.0):
    t = tt(0.16); f = 1400 * np.exp(-t * 14) + 120
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18) * 0.25 * g


def cam_beep(g=1.0):
    t = tt(0.08)
    return np.sin(2 * np.pi * 2600 * t) * env(0.08, 0.004, 0.03) * 0.14 * g


def water_step(g=1.0):
    y = lp(noise(0.3), 0.12) * np.exp(-tt(0.3) * 12) * 0.5
    for k in range(4):
        b = np.sin(2 * np.pi * rng.uniform(500, 1100) * tt(0.04)) * np.exp(-tt(0.04) * 70) * 0.2
        j = int((0.03 + k * 0.04) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g


def water_close(g=1.0, d=0.7):
    t = tt(d)
    y = lp(noise(d), 0.08) * np.exp(-t * 4) * 0.6 + np.sin(2 * np.pi * (180 - 120 * t / d) * t) * np.exp(-t * 5) * 0.25
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=900)) * g


def keys_typing(g=1.0, n=7, d=0.6):
    y = np.zeros(int(d * SR))
    for k in range(n):
        b = tick(rng.uniform(0.4, 0.8), rng.uniform(1600, 2600)); j = int((k / n * d * 0.9 + rng.uniform(0, 0.02)) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y, ROOM(0.08)) * g


def door_unlatch(g=1.0):
    y = np.zeros(int(0.35 * SR))
    c = clunk(1.0); y[: len(c)] += c[: len(y)]
    m = metal_ring((620, 1340, 2210), 0.3, 0.35); y[: len(m)] += m[: len(y)]
    return fx(y, ROOM(0.2)) * g


def door_swing(g=1.0):
    return fx(creak(0.65, 1.0), PB.PitchShift(semitones=-6), ROOM(0.25)) * g


def letter_thump(g=1.0):
    return (thud(0.6, 140) + np.pad(paper(0.4, 0.12)[: int(0.12 * SR)], (0, len(thud(0.6, 140)) - int(0.12 * SR)))) * g


def cloth_whoosh(g=1.0):
    return fx(whoosh(0.45, 0.8), PB.LowpassFilter(cutoff_frequency_hz=2500)) * g


def splash_far(g=1.0):
    return fx(splash(1.0), PB.LowpassFilter(cutoff_frequency_hz=1800), YARD(0.3)) * g


# ---------------------------------------------------------------- the cue sheet (word-synced)
# C1 hook + threat
pan(subhit(0.7, 0.6), at("F01", 0.02))
pan(pop(0.6, 520), atf("F01", 2))
pan(hum_swell(0.5, 0.5), at("F02", 0.05))
pan(knife_slide(0.9), at("F05", 0.38), 0.2)
pan(drip(0.4), at("F05", 0.1), -0.4)
pan(pop(0.6, 600), atf("F05", 3))
pan(drip(0.2), at("F06", 0.5), -0.4)
pan(cloth_whoosh(0.5), at("F08", 0.35), 0.1)
pan(splash_far(0.45), at("F08", 0.85), 0.2)
pan(pop(0.6, 640), atf("F08", 3))
# C2 the plant
pan(slam(0.6), atf("F10", 4))
pan(hum_swell(0.4, 0.5), at("F11", 0.05))
pan(pop(0.6, 560), atf("F12", 4))
pan(porcelain(0.6, 3200), at("F13", 0.3), -0.3)
# C3 the rule
pan(subhit(0.5, 0.6, 60), at("F14", 0.05))
pan(card_flip(0.6), atf("F14", 3))
pan(breath(0.5, 0.6), at("F16", 0.35))
pan(pop(0.6, 600), atf("F16", 6))
# C4 escalation 1
pan(letter_thump(0.8), at("F17", 0.3))
for i in range(3):
    pan(letter_thump(0.7), at("F18", 0.1 + i * 0.25) + 0.1, -0.3 + i * 0.3)
pan(keys_typing(0.8), at("F19", 0.1), 0.2)
pan(paper(0.4, 0.3), at("F20", 0.2), 0.2)
pan(keys_typing(0.8), at("F21", 0.1), 0.2)
pan(paper(0.35, 0.25), at("F22", 0.2), 0.2)
# C5 escalation 2
for k in (0.15, 0.4, 0.65):
    pan(water_step(0.7), at("F23", k), 0.1)
pan(water_close(0.9), at("F24", 0.1))
pan(heartbeat(0.6), W("sees") - 0.1)
pan(pen_scratch(0.8), at("F27", 0.15), 0.2)
# C6 counter-move
pan(paper(0.4, 0.3), at("F28", 0.2))
pan(hum_swell(0.35, 0.5), at("F29", 0.05))
for i in range(4):
    pan(cam_beep(0.7), at("F30", 0.1 + i * 0.18), -0.4 + i * 0.25)
for i in range(4):
    pan(blip_out(0.8), at("F31", (i + 1) / 6.2) - 0.03, -0.4 + i * 0.25)
pan(stamp(0.5), atf("F31", 24), maxlen=0.45)
# C7 hinge: the door
pan(door_unlatch(0.9), at("F32", 0.05), 0.0)
pan(door_swing(0.8), at("F32", 0.2), 0.0)
# C8 payoff: the file + the pages
pan(paper(0.5, 0.3), at("F35", 0.15), 0.1)
# page turns: the same schedule as the episode's file (src/LpsEp56/Episode.tsx FLIPS), the sound peaks mid-turn
_flips = [W("page", 1) - 0.05, W("511") - 0.55, W("sister") - 0.5, W("real") - 0.5, W("page", 2) - 0.2]
for i, t0 in enumerate(_flips):
    pan(page_turn(0.7), t0 + 0.12, 0.25 - i * 0.1)
pan(file_slam(0.9), WORDS[-1]["e"] - 0.04)  # the file slams shut on the cut "can—"
# the cut on "can—": nothing after it (a hard cut to frame 0)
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
