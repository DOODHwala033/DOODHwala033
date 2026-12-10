"""EP60 "Spider-Man's Deal With the Devil" sound: CLEAN mix, no background noise.
    ~/.venvs/cbx/bin/python scripts/lps60_audio.py out/lps60_mix.wav   (needs numpy + scipy)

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
OUT = sys.argv[1] if len(sys.argv) > 1 else "out/lps60_mix.wav"
import os  # noqa: E402
os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
PUB, SRCD = "public/lps60", "src/LpsEp60"
src = open(f"{SRCD}/timing.ts").read()
END = int(re.search(r"export const END = (\d+);", src).group(1))
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", src).group(1))
WORDS = json.loads(re.search(r"WORDS[^=]*= (\[.*?\]);", src).group(1))
T = END / FPS
n = int(T * SR)
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
rng = np.random.default_rng(660)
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


# ---------------------------------------------------------------- EP59 designed one-shots (containment horror)
def scream(g=1.0, d=1.0):
    """096's scream: a torn, rising wail (detuned saws + noise), bit-crushed and driven; short and carved under words"""
    t = tt(d)
    f = 340 + 520 * (t / d) ** 0.6 + 30 * np.sin(t * 2 * np.pi * 9)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = (np.sin(ph) + 0.6 * np.sin(ph * 1.51 + 1) + 0.4 * np.sin(ph * 2.03 + 2)) * 0.25 + hp(noise(d), 0.3) * 0.35
    y *= env(d, 0.04, 0.35)
    return fx(y, PB.Distortion(drive_db=16), PB.Bitcrush(bit_depth=7), PB.HighpassFilter(cutoff_frequency_hz=250), HALL(0.3, 0.7)) * 0.5 * g


def sob(g=1.0, d=0.55):
    """a quiet hitching sob: breathy bursts at a shaking pitch"""
    t = tt(d)
    y = np.zeros(len(t))
    for k, o in enumerate((0.0, 0.16, 0.3)):
        dd = 0.13
        tt_ = tt(dd)
        burst_ = lp(hp(noise(dd), 0.08), 0.35) * np.sin(np.pi * tt_ / dd) ** 2 * (0.6 - k * 0.12)
        tone = np.sin(2 * np.pi * (260 - k * 20) * tt_ + 3 * np.sin(2 * np.pi * 7 * tt_)) * np.sin(np.pi * tt_ / dd) * 0.12
        j = int(o * SR); y[j:j + len(burst_)] += (burst_ + tone)[: len(y) - j]
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=3000), ROOM(0.2)) * g


def claw(g=1.0, d=0.5):
    """long nails dragged on steel: a gritty squeal falling in pitch"""
    t = tt(d); f = 2600 - 1400 * t / d
    sq = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * (rng.random(len(t)) > 0.4)) * 0.15
    grit = hp(noise(d), 0.5) * 0.12
    return fx((sq + grit) * env(d, 0.02, 0.12), ROOM(0.2)) * g


def feet_slap(g=1.0):
    d = 0.12; t = tt(d)
    return (lp(noise(d), 0.3) * np.exp(-t * 55) * 0.6 + np.sin(2 * np.pi * 110 * t) * np.exp(-t * 45) * 0.4) * g


def boot(g=1.0):
    d = 0.14; t = tt(d)
    return (lp(noise(d), 0.12) * np.exp(-t * 40) * 0.5 + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 45) * 0.6 + np.pad(tick(0.3, 1800), (0, len(t) - len(tick(0.3, 1800))))[: len(t)]) * g


def alarm(g=1.0):
    y = np.zeros(int(0.65 * SR))
    for k in range(2):
        t = tt(0.25)
        b = np.sign(np.sin(2 * np.pi * (720 + 260 * t / 0.25) * t)) * 0.12 * env(0.25, 0.01, 0.05)
        j = int(k * 0.32 * SR); y[j:j + len(b)] += b[: len(y) - j]
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=2500), ROOM(0.25)) * g


def rattle(g=1.0, d=0.4):
    y = np.zeros(int(d * SR))
    for k in range(10):
        b = clink(rng.uniform(0.15, 0.35), rng.uniform(1800, 3200)); j = int(rng.uniform(0, d - 0.06) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g


def leather(g=1.0, d=0.35):
    return fx(creak(d, 0.6), PB.PitchShift(semitones=5), PB.HighpassFilter(cutoff_frequency_hz=400)) * g


def brush(g=1.0, d=0.4):
    t = tt(d)
    return fx(hp(noise(d), 0.2) * (0.5 + 0.5 * np.abs(np.sin(t * 2 * np.pi * 4))) * env(d, 0.05, 0.1) * 0.12, PB.BandpassFilter(center_frequency_hz=4000, q=0.8) if hasattr(PB, "BandpassFilter") else PB.HighpassFilter(cutoff_frequency_hz=2500)) * g


def ringing(g=1.0, d=0.7):
    return tinnitus(d, 1.0)[: int(d * SR)] * 2.0 * g


def static_burst(g=1.0, d=0.5):
    return fx(hp(noise(d), 0.2) * env(d, 0.01, 0.1) * 0.2, PB.Bitcrush(bit_depth=5)) * g


def rising(g=1.0, d=0.7):
    t = tt(d); f = 220 * 2 ** (t / d * 1.5)
    return fx(np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) * 0.18, PB.Chorus(rate_hz=3, depth=0.4, mix=0.4)) * g


# ---------------------------------------------------------------- EP59 designed one-shots (a psychological descent)
def pen_touch(g=1.0):
    # THE motif: a nib landing on paper (a dry tick + a short paper grain), the same sound opens and closes the video
    t = tt(0.25)
    tick = clink(0.25, 3800)[: int(0.25 * SR)]
    grain = hp(noise(0.25), 0.25) * np.exp(-t * 22) * 0.08
    y = np.zeros(int(0.25 * SR), np.float32); y[: len(tick)] += tick; y += grain
    return fx(y, ROOM(0.12)) * g
def chirp(g=1.0):
    y = np.zeros(int(0.45 * SR), np.float32)
    for k, t0 in enumerate((0.0, 0.12, 0.3)):
        d = 0.08; t = tt(d); f = 3200 + 1400 * np.sin(np.pi * t / d) + k * 200
        b = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(d, 0.01, 0.04) * 0.15; j = int(t0 * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g
def crunch(g=1.0):
    t = tt(0.3)
    y = fx(noise(0.3) * np.exp(-t * 14) * 0.35, PB.LowpassFilter(cutoff_frequency_hz=2600))
    for k in range(6):
        b = clink(0.08, rng.uniform(900, 1800)); j = int(rng.uniform(0, 0.12) * SR); y[j:j + len(b)] += b[: len(y) - j]
    return y * g

# ---------------------------------------------------------------- EP60 designed one-shots (a quiet tragedy)
# The script asks for "fragile felt piano + dark drone + restrained cello". The channel rule is one-shots only (no beds),
# so the score is built from SHORT notes: the felt-piano motif is three separate notes, the cello and the low tones are
# single bowed swells cut at MAXLEN. After the deal the motif never resolves (only its first two notes, detuned).
MOTIF = (64, 67, 62)  # E4 G4 D4: an original three-note figure that leans up and falls short


def felt(m, g=1.0, detune=0.0, d=0.7):
    """a felt piano note: soft hammer (slow attack), dark (low-passed), close room"""
    y = piano(midi(m + detune), d, 0.6)[: int(d * SR)] * env(d, 0.012, 0.25)
    return fx(y, PB.LowpassFilter(cutoff_frequency_hz=1900), PB.Compressor(threshold_db=-18, ratio=2.5), ROOM(0.22)) * g


def motif(t, g=1.0, n=3, detune=0.0, gap=0.42, p=0.0):
    for k, m in enumerate(MOTIF[:n]):
        pan(felt(m, g * (1.0 - 0.12 * k), detune), t + k * gap, p + (k - 1) * 0.15)


def cello(m, g=1.0, d=0.7):
    """one bowed cello swell (no sustain bed): rosin noise + a slow bow"""
    t = tt(d)
    f = midi(m)
    y = sum(np.sin(2 * np.pi * f * h * t + h) / h ** 1.3 for h in range(1, 7)) * env(d, 0.18, 0.3) * 0.22
    y += hp(noise(d), 0.3) * env(d, 0.1, 0.2) * 0.012
    return fx(y.astype(np.float32), PB.LowpassFilter(cutoff_frequency_hz=1400), PB.Distortion(drive_db=3), HALL(0.25, 0.6)) * g


def dial(g=1.0):
    """a phone ringing out: one 440+480 Hz burr, then a click"""
    t = tt(0.55)
    y = (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * env(0.55, 0.01, 0.06) * 0.08
    return fx(y.astype(np.float32), PB.HighpassFilter(cutoff_frequency_hz=300), PB.LowpassFilter(cutoff_frequency_hz=3400)) * g


def shimmer(g=1.0, n=7, d=0.6):
    """gold dust: tiny high glints scattering upward"""
    y = np.zeros(int(d * SR), np.float32)
    for k in range(n):
        b = clink(0.12, rng.uniform(4200, 7200))[: int(0.12 * SR)]
        j = int(rng.uniform(0, d - 0.15) * SR); y[j:j + len(b)] += b * (1 - k / n)
    return fx(y, HALL(0.3, 0.6)) * g


def step_l(g=1.0):
    return fx(soft_step(1.4) + boot(0.5)[: int(0.1 * SR)], ROOM(0.18)) * g


# ---------------------------------------------------------------- the cue sheet (word-synced)
# C1 the deal: a sub swell, the ring, the motif whole and warm (the only time it is complete)
pan(hum_swell(0.45, 0.6), at("D01", 0.05))
pan(subhit(0.5, 0.6, 50), W("devil") + 0.05)
pan(metal_ring((520, 1240, 2610), 0.6, 0.35), at("D02", 0.25), 0.1)
pan(subhit(0.75, 0.7, 46), W("soul") + 0.02)  # the drop on "soul"
motif(at("D03", 0.05), 0.55)
# C2 the hospital: the shot, then sparse monitor beeps and one low cello note
pan(gunshot(0.55), atf("D05", 10), 0.5)
for sid, k0, per in (("D06", 0.1, 1.07), ("D07", 0.1, 1.1), ("D08", 0.05, 1.2), ("D10", 0.2, 1.3)):
    tt0 = at(sid, k0)
    while tt0 < s0(sid) + ln(sid) - 0.1:
        pan(beep(0.32), tt0, -0.35)
        tt0 += per + (0.25 if sid == "D08" else 0)
        per += 0.18 if sid == "D08" else 0
pan(cello(40, 0.5), at("D06", 0.15))
pan(breath(0.3, 0.45), at("D10", 0.3))
pan(cello(38, 0.45), at("D11", 0.35))
# C3 every door closes: a restrained pulse, the dial, footsteps away, the slam
pan(heartbeat(0.4), at("D12", 0.1))
pan(dial(0.6), at("D13", 0.1), 0.3)
pan(handset(0.3), at("D13", 0.52), 0.3)
for k in range(3):
    pan(step_l(0.35 - k * 0.08), at("D14", 0.1 + k * 0.28), -0.2)
pan(door_slam(0.6), atf("D15", 2) + ln("D15") * 0.45, -0.4)
pan(door_slam(0.22), at("D16", 0.4), 0.5)
# C4 the devil: the room tone drops out (it was never there: we drop to digital silence), a reversed swell, a low note
pan(reverse_fx(rising(0.6), 0.5), at("D17", 0.45))
pan(subhit(0.4, 0.6, 42), at("D18", 0.15))
pan(cello(33, 0.4), at("D19", 0.1))
pan(felt(57, 0.35), at("D21", 0.45))  # one consonant chord tone for the offer
pan(felt(64, 0.25), at("D21", 0.47))
pan(felt(69, 0.2), at("D22", 0.1))
pan(pop(0.12, 1400), atf("D23", 8), 0.3)  # the "!" icon pops (reference-style beat icon)
# C5 the price: the motif returns, fragments, detunes; HARD SILENCE on "Erased."
motif(at("D24", 0.1), 0.45)
motif(at("D26", 0.05), 0.22, n=2, detune=-0.25)
pan(shimmer(0.4, 6, 0.4), at("D27", 0.2))
pan(felt(MOTIF[0], 0.3, -0.6), at("D27", 0.15))
# (D28 "Erased." + 0.7/0.6 s pauses: no sound at all)
pan(felt(62, 0.2, -0.4), at("D29", 0.4))
# C6 the choice: no drums; breath and a soft heartbeat
pan(heartbeat(0.3), at("D30", 0.3))
pan(breath(0.35, 0.45), at("D31", 0.35))
pan(heartbeat(0.38), at("D33", 0.3))
# (silence before "So they make the deal", then a muted low impact after "deal")
pan(subhit(0.6, 0.7, 40), W("deal", 1) + 0.25)
pan(shimmer(0.35, 9, 0.6), at("D37", 0.5))
# C7 the morning after: a teaspoon, no score at first; footsteps separate across the stereo field
pan(porcelain(0.5), at("D38", 0.42), -0.2)
for k in range(3):
    pan(step_l(0.38), at("D40", 0.1 + k * 0.3), -0.3)
for k in range(3):
    pan(step_l(0.34), at("D41", 0.08 + k * 0.3), -0.5 + k * 0.1)
    pan(step_l(0.3), at("D41", 0.22 + k * 0.3), 0.5 - k * 0.1)
for k in range(3):
    pan(step_l(0.3 - k * 0.07), at("D43", 0.1 + k * 0.3), -0.75)
    pan(step_l(0.28 - k * 0.07), at("D43", 0.24 + k * 0.3), 0.75)
pan(pop(0.35, 520), atf("D42", round(ln("D42") * 30 * 0.45)), 0.35)  # the "?" over Mary Jane (she doesn't know him)
# C8 the verdict: the motif, incomplete (two notes, never the third), low cello, then nothing
motif(at("D44", 0.3), 0.3, n=2, detune=-0.3, gap=0.6)
pan(cello(36, 0.4), at("D46", 0.15))
pan(metal_ring((520, 1240, 2610), 0.5, 0.2), at("D47", 0.4), 0.1)
# (D48 "But this time..." + 0.85 s: stripped to silence; D49 ends in silence)
pan(subhit(0.45, 0.6, 38), at("D49", 0.86))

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
