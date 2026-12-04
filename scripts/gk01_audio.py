"""GK01 (Saiki x Poker) sound, following the STORYBOARD_V3 audio arc. VO always centred.
- S1: aces slide (paper), bubble appears anyway (soft blip), one chip ROLLS to the pot,
  pink ripple shimmer, link lands = the first counter blip.
- S2: thought murmurs from the table (panned per seat, ducked), antenna twitch,
  one chip clink, rim glint.
- S3-S5: UNIFORM crisp blips locked to every counter tick; the peek = white flash
  whoosh; Saiki's chip slide; the lines connect (shimmer); CARDS 18/18 = heavy thud.
- S6: lamp buzz flicker, Euler's-disk chip wobble + fall, then ambience + bed CUT:
  true silence, one heartbeat in the last second.
- S7: record scratch on the whip, hollow wind, the soft white-bubble blip.
- S8: counter stutter (glitchy ticks) on each strain, dry electronic LOCK click.
- S9: card slide on the deal, pulses die (falling blips), one unresolved synth note.
- S10: three fold slides, each faster and brighter; "0 LOST" tick.
- S11: blinds clinks, opponents commit, his push, the controlled chip RAKE.
- S12: bubbles pop out, STAMP impact (+4 dB), chips bounce, shockwave, gold shimmer.
- S13: chair scrape, sit thud, scoot, the SAME soft blip as S7, then the loop seam.
Bed (InkRush standard) wall-to-wall ~6-7 dB under VO; only S6's silence removes it.
Usage: python3 scripts/gk01_audio.py out/gk01_voice.wav out/gk01_mix.wav
"""
import json, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, "scripts")
from sfxlib import *  # noqa: F401,F403
import sfxlib as L

FPS = 30
SR = L.SR
E = json.load(open("out/gk01_events.json"))
S, END, H, HE = E["S"], E["END"], E["HITS"], E["HIT_ENDS"]
T = END / FPS
n = int(T * SR)
music = np.zeros(n, np.float32)
amb = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
sfx = [np.zeros(n, np.float32), np.zeros(n, np.float32)]
sec = lambda fr: fr / FPS
rng = np.random.default_rng(101)


def put(buf, x, t, g=1.0):
    i = int(max(0, t) * SR)
    x = np.asarray(x, np.float32)[: max(0, n - i)]
    buf[i: i + len(x)] += x * g


def pan(bus, x, t, p, g=1.0):
    a = (np.clip(p, -1, 1) + 1) * np.pi / 4
    put(bus[0], x, t, g * np.cos(a)); put(bus[1], x, t, g * np.sin(a))


def centre(bus, x, t, g=1.0):
    pan(bus, x, t, 0.0, g)


def moving(bus, x, t, p0, p1, g=1.0, blk=512):
    m = len(x)
    for k0 in range(0, m, blk):
        pan(bus, x[k0:k0 + blk], t + k0 / SR, p0 + (p1 - p0) * (k0 / max(1, m)), g)


# ---------------------------------------------------------------- instruments
def blip(g=1.0, f=1480):  # THE counter blip: identical every time (uniform)
    t = tt(0.11)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t * 38) + 0.35 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 60)
    y[: int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    return (y * 0.5 * g).astype(np.float32)
BLIP = blip()


def soft_blip(g=1.0):  # Nendo's white bubble: hollow, round, a little sad (S7 == S13)
    t = tt(0.5); f = 620 * (1 - 0.06 * t)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + 0.3 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * np.exp(-t * 11)
    y *= np.clip(t / 0.012, 0, 1)
    return (lp(y, 0.4) * 0.45 * g).astype(np.float32)
SOFT = soft_blip()


def chip(g=1.0, f=3400):
    t = tt(0.08)
    return ((np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * 0.6 + hp(noise(0.08), 0.5) * np.exp(-t * 120) * 0.5) * g).astype(np.float32)


def roll(d=1.25, g=1.0):  # a chip rolling on felt: soft rumble with a slowing wobble tick
    t = tt(d); k = t / d
    body = lp(noise(d), 0.05) * 1.6 * (1 - k) ** 0.6
    rate = 14 * (1 - 0.7 * k)
    wob = (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.92).astype(np.float32)
    ticks = lp(wob * noise(d), 0.5) * 0.5 * (1 - k)
    return ((body + ticks) * np.clip(t / 0.03, 0, 1) * g).astype(np.float32)


def wobble(d=1.5, g=1.0):  # Euler's disk: the rattle accelerates, then the chip slaps flat
    t = tt(d); k = t / d
    rate = 7 + 55 * k ** 2
    ph = np.cumsum(rate) / SR
    hits = (np.diff(np.floor(ph), prepend=0) > 0).astype(np.float32)
    y = np.convolve(hits, chip(0.5, 3600)[:600], mode="full")[: len(t)] * (0.5 + 0.5 * k)
    y += hp(lp(noise(d), 0.3), 0.05) * 0.08 * k
    return (y * g).astype(np.float32)


def slide(d=0.4, g=1.0, bright=0.35):  # card / chip sliding on felt
    t = tt(d); e = np.clip(t / 0.02, 0, 1) * np.exp(-t * (3.5 / d))
    return (hp(lp(noise(d), bright), 0.03) * e * g).astype(np.float32)


def shimmer(d=0.8, g=1.0, f0=1760):
    t = tt(d); y = np.zeros(len(t))
    for i, m in enumerate((0, 4, 7, 12, 16)):
        s = int(i * 0.045 * SR); f = f0 * 2 ** (m / 12)
        y[s:] += np.sin(2 * np.pi * f * t[: len(t) - s]) * np.exp(-t[: len(t) - s] * 5)
    return (y * 0.12 * np.clip(t / 0.01, 0, 1) * g).astype(np.float32)


def buzz(d=0.5, g=1.0):  # lamp flicker: mains buzz chopped
    t = tt(d)
    y = np.sign(np.sin(2 * np.pi * 100 * t)) * 0.3 + np.sin(2 * np.pi * 200 * t) * 0.4
    gate = ((t > 0.04) & (t < 0.09)) | ((t > 0.16) & (t < 0.19)) | (t > 0.27)
    y = lp(y, 0.25) * (0.15 + 0.85 * ~gate) * np.exp(-t * 3)
    return (y * 0.25 * g).astype(np.float32)


def lowpulse(g=1.0, f0=48, d=0.9):
    t = tt(d); f = f0 * (1 + 0.6 * np.exp(-t * 18))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5) * g).astype(np.float32)


def heartbeat(g=1.0):
    y = np.zeros(int(0.7 * SR), np.float32)
    for off, gg in ((0.0, 1.0), (0.2, 0.72)):
        b = lowpulse(gg, 52, 0.35); i = int(off * SR); m = min(len(b), len(y) - i); y[i:i + m] += b[:m]
    return (lp(y, 0.2) * g).astype(np.float32)


def stutter(g=1.0):  # a glitchy digital tick burst
    out = np.zeros(int(0.12 * SR), np.float32)
    for i in range(4):
        x = blip(0.6, 1480 * (1.0 if i % 2 else 1.06))[: int(0.022 * SR)]
        s = int(i * 0.028 * SR); out[s: s + len(x)] += x
    return out * g


def lock_click(g=1.0):  # dry electronic latch
    t = tt(0.06)
    y = np.sign(np.sin(2 * np.pi * 950 * t)) * np.exp(-t * 90) * 0.4 + hp(noise(0.06), 0.5) * np.exp(-t * 200) * 0.6
    return (y * g).astype(np.float32)


def synth_note(d, g=1.0, f=midi(62)):  # one unresolved note (a sus-4 colour, no resolution)
    t = tt(d)
    y = sum(np.sin(2 * np.pi * f * r * t + 0.3 * np.sin(2 * np.pi * 0.5 * t)) * a for r, a in ((1, 1), (1.003, 0.7), (4 / 3, 0.35), (2, 0.2)))
    e = np.clip(t / 0.5, 0, 1) * np.clip((d - t) / 0.35, 0, 1)
    return (lp(y, 0.18) * e * 0.22 * g).astype(np.float32)


def falling(g=1.0, d=0.35):
    t = tt(d); f = 1400 * np.exp(-t * 4)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * 0.35 * g).astype(np.float32)


def rake(d=0.9, g=1.0):  # the pot slides in: a controlled chip river
    out = slide(d, 0.7, 0.3)
    for i in range(26):
        at = (i / 26) * d * 0.85 + rng.random() * 0.03
        x = chip(0.35 + 0.25 * rng.random(), 2700 + rng.random() * 1600); s = int(at * SR)
        out[s: s + len(x)] += x[: len(out) - s]
    return out * g


def chair_scrape(d=0.55, g=1.0):
    t = tt(d); f = 180 + 70 * np.sin(2 * np.pi * 6 * t) + 40 * t / d
    y = lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) > 0.25), 0.15) * 0.3
    y += hp(lp(noise(d), 0.2), 0.03) * 0.5
    return (y * env(d, 0.02, 0.12) * g).astype(np.float32)


# ---------------------------------------------------------------- room tone (casino hush, wall-to-wall)
for ch in (0, 1):
    put(amb[ch], crowd(T, 0.35) * 0.6 + lp(noise(T), 0.01) * 0.6, 0)

# ---------------------------------------------------------------- S1 · the read
pan(sfx, slide(0.3, 0.5, 0.5), sec(E["ACES_SLIDE"]), -0.2)
moving(sfx, roll(1.25, 0.9), sec(E["CHIP_ROLL"]), 0.55, -0.1)
pan(sfx, chip(0.6, 3000), sec(E["CHIP_ROLL"]) + 1.22, -0.1)       # the chip lands in the pot
pan(sfx, pop(0.7), sec(E["BUBBLE1"]), 0.4)                          # the bubble appears anyway
moving(sfx, shimmer(0.9, 0.7, 1320), sec(E["RIPPLE1"]), 0.4, -0.3)  # pink ripple travels to Saiki
centre(sfx, click(0.35), sec(E["HUD_IN"]))
centre(sfx, BLIP, sec(E["LINK1_LAND"]))
centre(sfx, tick(0.5, 2600), sec(E["RANGE_TAG"]))

# ---------------------------------------------------------------- S2 · can't switch it off
mt0, mt1 = sec(S[1]), sec(S[2])
for i in range(16):  # thought murmurs, one seat per pan position
    at = mt0 + 0.15 + rng.random() * (mt1 - mt0 - 0.6)
    pan(amb, mmm(0.9, 0.4 + rng.random() * 0.5, 105 + rng.random() * 70), at, rng.uniform(-0.95, 0.95))
pan(sfx, boing(0.25, 0.35), sec(E["TWITCH"]), -0.15)                # the one antenna twitch
pan(sfx, clink(0.9, 3300), sec(E["CLINK"]), 0.35)
centre(sfx, shing(0.45), sec(E["GLINT"]))

# ---------------------------------------------------------------- S3-S5 · uniform counter blips
for k in ("POP_BLUFF", "POP_SCARED", "POP_RAISE", "POP_TRAPPED", "PEEK", "TICK7", "TICK8"):
    centre(sfx, BLIP, sec(E[k]))
for k, p in (("POP_BLUFF", -0.7), ("POP_SCARED", -0.3), ("POP_RAISE", 0.2), ("POP_TRAPPED", 0.6)):
    pan(sfx, pop(0.35), sec(E[k]) - 0.04, p)                          # each bubble pops in
centre(sfx, whoosh(0.35, 0.9), sec(E["PEEK"]) - 0.08)                 # white flash -> pink flood
centre(sfx, shimmer(1.1, 0.6, 880), sec(E["PEEK"]) + 0.05)
pan(sfx, slide(0.45, 0.8, 0.4), sec(E["SAIKI_PUSH"]), -0.2)          # one chip, one finger
pan(sfx, chip(0.5, 2900), sec(E["SAIKI_PUSH"]) + 0.42, -0.2)
centre(sfx, riser(sec(E["SLAM18"] - E["LINES_ON"]), 0.6), sec(E["LINES_ON"]))  # all lines connect
centre(sfx, thud(1.4, 42), sec(E["SLAM18"]))                         # CARDS KNOWN 18/18
centre(sfx, stamp(0.7), sec(E["SLAM18"]))
centre(sfx, whoosh(0.8, 0.4), sec(E["DOLLY"]))

# ---------------------------------------------------------------- S6 · the freeze
centre(sfx, buzz(0.5, 1.0), sec(E["FLICK"]))
pan(sfx, wobble(E["WOBBLE_T"], 0.8), sec(E["WOBBLE"]), 0.25)
SIL0, HB = sec(E["SILENCE"]), sec(E["HEARTBEAT"])
centre(sfx, heartbeat(1.1), HB)                                       # one heartbeat, last second

# ---------------------------------------------------------------- S7 · Nendo
centre(sfx, scratch(1.1, 0.42), sec(E["WHIP"]) - 0.05)
moving(sfx, whoosh(0.35, 0.9), sec(E["WHIP"]), -0.5, 0.9)
for ch in (0, 1):
    put(amb[ch], wind(sec(S[7] - S[6]) + 0.3, 0.55), sec(S[6]))       # hollow wind
centre(sfx, SOFT, sec(E["NENDO_BUBBLE"]))

# ---------------------------------------------------------------- S8 · the strain
centre(sfx, thud(0.7, 60), sec(E["PUNCH"]))
for s in E["STRAIN"]:
    centre(sfx, stutter(0.8), sec(s))
for i in range(5):                                                    # CARDS 17/16 flicker
    centre(sfx, tick(0.3, 2200), sec(E["LOCK"] - 16) + i * 2 * 2 / FPS)
centre(sfx, lock_click(1.0), sec(E["LOCK"]))

# ---------------------------------------------------------------- S9 · the deck
pan(sfx, slide(E["DEAL_T"], 0.9, 0.3), sec(E["DEAL"]), 0.3)
for i in range(3):                                                    # pulses die at the deck's edge
    pan(sfx, falling(0.6 - 0.15 * i), sec(E["DIE_PULSES"]) + i * 0.22, 0.3)
centre(sfx, synth_note(sec(S[9] - E["DEAL"]) + 0.2, 1.0), sec(E["DEAL"]))
centre(sfx, lowpulse(0.5, 44, 1.2), sec(E["PHASE_B"]))
centre(sfx, chime(1175, 0.35), sec(E["QMARK"]))

# ---------------------------------------------------------------- S10 · the folds (each faster)
for i, (k, d) in enumerate((("FOLD1", 0.5), ("FOLD2", 0.33), ("FOLD3", 0.2))):
    pan(sfx, slide(d, 0.9 + 0.15 * i, 0.35 + 0.15 * i), sec(E[k]), -0.25)
    pan(sfx, paper(0.4, 0.12), sec(E[k]) + d * 0.7, -0.25)
centre(sfx, tick(0.6, 2600), sec(E["ZERO_LOST"]))

# ---------------------------------------------------------------- S11 · the blinds
for i in range(4):
    pan(sfx, chip(0.5, 3100 + 200 * i), sec(E["BLINDS_GO"]) + i * 0.06, -0.4 + 0.25 * i)
for i in range(9):
    pan(sfx, chip(0.45, 2800 + rng.random() * 1400), sec(E["COMMIT"]) + i * 0.04 + rng.random() * 0.02, rng.uniform(-0.6, 0.6))
centre(sfx, slide(0.4, 0.8, 0.35), sec(E["HIS_PUSH"]))
for i in range(6):
    centre(sfx, chip(0.45, 3000 + rng.random() * 1000), sec(E["HIS_PUSH"]) + 0.3 + i * 0.03)
centre(sfx, rake(0.9, 1.0), sec(E["POT_SLIDE"]))

# ---------------------------------------------------------------- S12 · verdict
for i in range(7):
    pan(sfx, pop(0.6), sec(E["BUBBLES_OUT"]) + i * 0.05, -0.9 + i * 0.3)
ST = sec(E["STAMP"])
STAMP_G = 10 ** (4 / 20)                                              # +4 dB over the bed
centre(sfx, riser(0.35, 0.5), ST - 0.35)
centre(sfx, stamp(1.0 * STAMP_G), ST); centre(sfx, boom(0.9 * STAMP_G, 1.6), ST)
centre(sfx, thud(1.0 * STAMP_G, 40), ST)
moving(sfx, whoosh(0.6, 0.8), ST + 0.03, -0.2, 0.2)                   # shockwave
for i in range(16):                                                   # chips bounce
    pan(sfx, chip(0.4 + 0.2 * rng.random(), 2600 + rng.random() * 1800), ST + 0.08 + rng.random() * 0.5, rng.uniform(-0.7, 0.7))
centre(sfx, harp_gliss(True, 0.7, 0.35), ST + 0.15)                   # gold dust
centre(sfx, whoosh(0.2, 0.4), sec(E["INSERT"]) - 0.03)
centre(sfx, tick(0.4, 3400), sec(E["EYEBROW"]) + 0.08)

# ---------------------------------------------------------------- S13 · Nendo sits
pan(sfx, chair_scrape(0.6, 0.9), sec(E["PULL"]), 0.5)
pan(sfx, thud(0.5, 75), sec(E["SIT"]), 0.45)
pan(sfx, chair_scrape(0.3, 0.6), sec(E["SCOOT"]), 0.45)
centre(sfx, SOFT, sec(E["WHITE_BUBBLE"]))                             # the same soft blip as S7

# ---------------------------------------------------------------- the bed (InkRush standard, wall-to-wall)
BPM = 124
B = 60 / BPM
ROOT = [45, 41, 43, 40]
k = 0; t = 0.0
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
    t = k * B
tm = np.arange(n) / SR
bedg = np.clip(tm / 0.15, 0, 1).astype(np.float32)
# S6: ambience + bed cut to TRUE silence until the whip (only the heartbeat lives there)
cut = (tm >= SIL0) & (tm < sec(E["WHIP"]) - 0.02)
bedg[cut] = 0
fade = (tm >= SIL0 - 0.08) & (tm < SIL0)
bedg[fade] = np.linspace(1, 0, fade.sum())
# S9's question hangs: the bed sits lower under the unresolved note
bedg *= 1 - 0.35 * ((tm >= sec(S[8])) & (tm < sec(S[9])))
music *= bedg
for b in amb:
    b *= bedg
# true silence: every SFX tail dies too, except the heartbeat
for b in sfx:
    i0, i1, fd = int(SIL0 * SR), int(HB * SR), int(0.06 * SR)
    b[i0:i0 + fd] *= np.linspace(1, 0, fd); b[i0 + fd:i1] = 0


# ---------------------------------------------------------------- mix
def rd(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    out = np.zeros(n, np.float32); out[: min(n, len(x))] = x[:n]
    return out


voice = rd(sys.argv[1])
envv = np.convolve(np.abs(voice), np.ones(int(0.05 * SR)) / int(0.05 * SR), mode="same")
duck = 1 - 0.42 * np.clip(envv / 0.08, 0, 1)
bed = music / max(1e-6, np.abs(music).max()) * 0.2 * duck
vo = voice / max(1e-6, np.abs(voice).max()) * 0.62
amax = max(1e-6, np.abs(amb[0]).max(), np.abs(amb[1]).max())
am = [a / amax * 0.2 * (1 - 0.35 * np.clip(envv / 0.08, 0, 1)) for a in amb]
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


write("out/gk01_pre.wav", st)
out = sys.argv[2]
i0, _ = measure("out/gk01_pre.wav")
gain = -14.8 - i0
for it in range(5):
    y = limit(st * (10 ** (gain / 20)), 0.6)
    write(out, y)
    i, tp = measure(out)
    if abs(i + 14.8) < 0.1:
        break
    gain += -14.8 - i
print("mix", out, f"{T:.2f}s", f"I {i:.1f} LUFS TP {tp:.1f} dBTP")
