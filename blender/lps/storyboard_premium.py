"""Premium LPS storyboard: real rendered frames on every panel, a cover with the cast sheet,
story spine and clip timeline, then one section per clip with handoffs.

    python3 blender/lps/storyboard_premium.py ep05_storyboard.json ep05_board_meta.json src/LpsEp05 \
        public/lps05 out/lps05_board out/lps05_sheet.png lps_ep05_storyboard_premium
    node scripts/html2pdf.cjs out/lps_ep05_storyboard_premium.html out/lps_ep05_storyboard_premium.pdf

Frames: out/<dir>/fNNNN.jpg, one per shot, rendered at 62% of each shot by scripts/stills.mjs.
"""
import base64, html, json, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
SBF, METAF, SRCD, PUB, FRAMES, SHEET, OUT = sys.argv[1:8]
sb = json.load(open(os.path.join(ROOT, SBF)))
meta = json.load(open(os.path.join(ROOT, METAF)))
tim = open(os.path.join(REPO, SRCD, "timing.ts")).read()
SH = json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", tim).group(1))
FPS = 30
END = int(re.search(r"export const END = (\d+);", tim).group(1))
LINES = open(os.path.join(REPO, PUB, "script.txt")).read().strip().split("\n")
esc = html.escape


def img64(path, mime="image/jpeg"):
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()


def frame_of(sid):
    a, b = SH[sid]
    return os.path.join(REPO, FRAMES, f"f{round(a + (b - a) * 0.62):04d}.jpg")


def chips(items, cls):
    return "".join(f'<span class="chip {cls}">{esc(x)}</span>' for x in items if x)


def move_words(cam):
    mv = cam["move"]
    out = []
    if mv.get("push"):
        out.append(f"slow push-in {round(mv['push'] * 100)}%" if mv["push"] > 0 else f"pull-out {round(-mv['push'] * 100)}%")
    if mv.get("orbit"):
        out.append(f"orbit {mv['orbit']}°")
    if mv.get("crane"):
        out.append(f"crane {'up' if mv['crane'] > 0 else 'down'} {abs(mv['crane'])} m")
    if mv.get("pan"):
        out.append(f"pan {mv['pan']}°")
    lens = cam["lens"]
    feel = "ultra-wide, room-scale" if lens <= 26 else "wide" if lens <= 32 else "normal" if lens <= 45 else "tele, compressed" if lens <= 70 else "macro-tight"
    high = "high angle" if cam["el"] >= 30 else "low angle" if cam["el"] < 3 else "eye level"
    return (", ".join(out) or "locked-off (the action moves, the camera doesn't)") + f" · {lens} mm {feel} · {high}"


shots = sb["shots"]
clips = sorted({s["clip"] for s in shots})
mean = sum((SH[s["id"]][1] - SH[s["id"]][0]) for s in shots) / len(shots) / FPS

# ---------------------------------------------------------------- cover
tl = []
for c in clips:
    ids = [s["id"] for s in shots if s["clip"] == c]
    a, b = SH[ids[0]][0], SH[ids[-1]][1]
    name, col = meta["clips"][str(c)]
    tl.append(f'<div class="seg" style="flex:{b - a};background:{col}"><b>C{c}</b><span>{esc(name)}</span><i>{a / FPS:.1f}–{b / FPS:.1f}s</i></div>')
ticks = "".join(f'<div class="tick" style="left:{SH[s["id"]][0] / END * 100:.2f}%"></div>' for s in shots)
spine = "".join(f'<tr><td class="ln">L{k}</td><td class="bt">{esc(v)}</td><td class="vo">“{esc(LINES[int(k) - 1])}”</td></tr>' for k, v in meta["beats"].items())
devices = "".join(f"<li><b>{esc(a)}</b> — {esc(b)}</li>" for a, b in meta["devices"])
cover = f"""
<section class="page cover">
  <div class="kicker">{esc(meta['code'])} · PREMIUM STORYBOARD</div>
  <h1>{esc(meta['title'])}</h1>
  <p class="logline">{esc(meta['logline'])}</p>
  <div class="specs"><span>{END / FPS:.1f} s</span><span>{len(shots)} shots</span><span>{len(clips)} linked clips</span><span>mean shot {mean:.2f} s</span><span>{esc(meta['format'])}</span></div>
  <div class="timeline">{''.join(tl)}</div>
  <div class="ticks">{ticks}</div>
  <img class="sheet" src="{img64(os.path.join(REPO, SHEET), 'image/png')}"/>
  <div class="cols">
    <div><h3>Story spine (one VO line per beat)</h3><table class="spine{' xdense' if len(LINES) > 24 else ' dense' if len(LINES) > 13 else ''}">{spine}</table></div>
    <div><h3>{esc(meta.get('devices_title', 'JoJo storytelling devices used'))}</h3><ul class="dev">{devices}</ul></div>
  </div>
</section>"""

design_page = ""
if meta.get("design"):
    rows = "".join(f"<tr><td class='ln'>{esc(a)}</td><td>{esc(b)}</td></tr>" for a, b in meta["design"])
    design_page = f"""
<section class="page">
  <div class="clipbar" style="background:#20242C"><b>DESIGN</b> Characters, wardrobe, expressions and acting <span>quality bible</span></div>
  <img class="sheet" src="{img64(os.path.join(REPO, SHEET), 'image/png')}"/>
  <table class="spine design">{rows}</table>
</section>"""

# ---------------------------------------------------------------- clip sections
pages = []
for c in clips:
    name, col = meta["clips"][str(c)]
    cs = [s for s in shots if s["clip"] == c]
    lines = sorted({s["line"] for s in cs})
    cards = []
    for s in cs:
        a, b = SH[s["id"]]
        cam = s["cam"]
        mv = ", ".join(f"{k} {v}" for k, v in cam["move"].items()) or "locked"
        mvw = move_words(cam)
        exprs = " · ".join(
            f"<b>{esc(x['c'])}</b> " + " → ".join(esc(f"{k[1]} / {k[2].split('_')[-1]}") for k in x["keys"]) for x in s["cast"]
        ) or "—"
        sfxf = meta.get("sfx_focus", {}).get(s["id"])
        tw = meta.get("twitch", {}).get(s["id"])
        cast = ", ".join(sorted({x["c"] for x in s["cast"]})) or "—"
        cards.append(f"""
<div class="card">
  <div class="thumb"><img src="{img64(frame_of(s['id']))}"/><div class="sid" style="background:{col}">{s['id']}</div><div class="tc">{a / FPS:.2f}–{b / FPS:.2f}s · {(b - a) / FPS:.2f}s</div></div>
  <div class="meta">
    <div class="row1"><span class="size">{esc(s['size'])}</span><span class="set">{esc(s['set'])}</span><span class="line">L{s['line']}</span></div>
    <div class="cap">“{esc(s['caption'] or '—')}”</div>
    <div class="act">{esc(s['action'])}</div>
    <div class="cam">🎥 {cam['lens']} mm · on <code>{esc(cam['target'])}</code> · az {cam['az']}° el {cam['el']}° · {cam['dist']} m · {esc(mv)}</div>
    {f'<div class="mvw">↔ <b>Camera move:</b> {esc(mvw)}</div>' if 'sfx_focus' in meta else ''}
    {f'<div class="cast">🎭 {exprs}</div>' if 'sfx_focus' in meta else f'<div class="cast">👥 {esc(cast)} · <i>{esc(s.get("mech", ""))}</i></div>'}
    {f'<div class="mech">🏃 <b>Motion:</b> {esc(s.get("mech", ""))}' + (f' · <b>head twitch</b> {esc(tw)}' if tw else '') + '</div>' if 'sfx_focus' in meta else ''}
    {f'<div class="bg">🏚 <b>BG:</b> {esc(s["bg"])}</div>' if s.get('bg') else ''}
    <div class="chips">{chips(s['fx'], 'fx')}{chips(s['sfx'], 'sfx')}</div>
    {f'<div class="sfxf">🔊 <b>SFX focus:</b> {esc(sfxf)}</div>' if sfxf else ''}
    {f'<div class="handoff">↪ {esc(s["handoff"])}</div>' if s.get('handoff') else ''}
  </div>
</div>""")
    vo = "".join(f'<p><b>L{k}</b> {esc(LINES[k - 1])}</p>' for k in lines)
    pages.append(f"""
<section class="page">
  <div class="clipbar" style="background:{col}"><b>C{c}</b> {esc(name)} <span>{SH[cs[0]['id']][0] / FPS:.1f}–{SH[cs[-1]['id']][1] / FPS:.1f}s · {len(cs)} shots</span></div>
  <div class="vo">{vo}</div>
  <div class="grid">{''.join(cards)}</div>
</section>""")

CSS = """
@page { size: 1600px 2260px; margin: 0; }
body { margin: 0; font-family: Inter, 'Helvetica Neue', Arial, sans-serif; color: #1E2230; background: #ECE8E0; }
.page { width: 1600px; min-height: 2260px; box-sizing: border-box; padding: 56px 60px; page-break-after: always; background: #F6F3EC; }
.cover { background: linear-gradient(180deg, #1A1626 0%, #2A2140 30%, #F6F3EC 30.1%); }
.kicker { color: #E8C24A; font-weight: 800; letter-spacing: 4px; font-size: 22px; }
h1 { color: #FFF; font-size: 74px; margin: 10px 0 8px; line-height: 1.02; }
.logline { color: #DCD4F0; font-size: 27px; max-width: 1300px; margin: 0 0 18px; }
.specs span { display: inline-block; background: rgba(255,255,255,0.12); color: #FFF; border-radius: 30px; padding: 6px 16px; margin: 0 8px 8px 0; font-size: 18px; font-weight: 700; }
.timeline { display: flex; margin-top: 26px; border-radius: 14px; overflow: hidden; border: 4px solid #111; }
.seg { color: #FFF; padding: 10px 12px; min-height: 86px; display: flex; flex-direction: column; text-shadow: 0 2px 4px rgba(0,0,0,0.5); }
.seg b { font-size: 26px; } .seg span { font-size: 14px; font-weight: 800; } .seg i { font-size: 13px; opacity: 0.9; margin-top: auto; }
.ticks { position: relative; height: 16px; margin-bottom: 20px; }
.tick { position: absolute; top: 2px; width: 2px; height: 12px; background: #111; }
.sheet { display: block; width: 100%; height: 600px; object-fit: contain; background: #E9E6DF; border-radius: 16px; border: 4px solid #111; margin: 6px 0 20px; }
.cols { display: grid; grid-template-columns: 1.35fr 1fr; gap: 30px; }
h3 { margin: 0 0 10px; font-size: 24px; }
.spine { border-collapse: collapse; font-size: 15px; } .spine td { border-bottom: 1px solid #DDD6C8; padding: 5px 7px; vertical-align: top; }
.spine .ln { font-weight: 800; color: #7A3FD0; } .spine .bt { font-weight: 800; width: 37%; } .spine .vo { color: #555; font-style: italic; }
.spine.dense { font-size: 13px; } .spine.dense td { padding: 3px 6px; }
.spine.xdense { font-size: 10.5px; line-height: 1.12; } .spine.xdense td { padding: 1px 4px; } .spine.xdense .bt { width: 34%; }
.spine.dense td.vo, .spine.xdense td.vo { font-size: inherit; padding: 1px 4px; margin: 0; border: 0; border-bottom: 1px solid #DDD6C8; border-radius: 0; background: none; }
.dev { font-size: 16px; line-height: 1.4; padding-left: 20px; } .dev b { color: #7A3FD0; }
.clipbar { color: #FFF; font-size: 34px; font-weight: 800; padding: 16px 24px; border-radius: 16px; border: 4px solid #111; text-shadow: 0 2px 4px rgba(0,0,0,0.4); }
.clipbar span { float: right; font-size: 22px; padding-top: 8px; }
.vo { background: #FFF; border-radius: 14px; padding: 14px 22px; margin: 16px 0 20px; font-size: 19px; border: 3px solid #E2DCCF; }
.vo p { margin: 6px 0; } .vo b { color: #7A3FD0; }
.grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.card { background: #FFF; border-radius: 16px; overflow: hidden; border: 3px solid #1E2230; display: flex; flex-direction: column; break-inside: avoid; page-break-inside: avoid; }
.thumb { position: relative; } .thumb img { width: 100%; display: block; aspect-ratio: 9/16; object-fit: cover; }
.sid { position: absolute; left: 10px; top: 10px; color: #FFF; font-weight: 800; font-size: 22px; padding: 4px 12px; border-radius: 10px; border: 3px solid #111; }
.tc { position: absolute; right: 10px; top: 12px; background: rgba(0,0,0,0.7); color: #FFF; font-size: 13px; font-weight: 700; padding: 4px 8px; border-radius: 8px; }
.meta { padding: 10px 12px 12px; font-size: 14px; line-height: 1.35; }
.row1 span { display: inline-block; font-size: 12px; font-weight: 800; padding: 2px 8px; border-radius: 6px; margin-right: 4px; }
.size { background: #1E2230; color: #FFF; } .set { background: #E8E2D6; } .line { background: #EFE4FF; color: #7A3FD0; }
.cap { font-weight: 800; color: #B8860B; margin: 6px 0 4px; font-size: 15px; }
.act { margin-bottom: 6px; } .cam, .cast { color: #4A5060; font-size: 12.5px; margin-bottom: 4px; } code { font-size: 12px; }
.chip { display: inline-block; font-size: 11.5px; padding: 2px 7px; border-radius: 20px; margin: 2px 3px 0 0; font-weight: 700; }
.fx { background: #EFE4FF; color: #5A2FB0; } .sfx { background: #E2F4EC; color: #1E6A50; }
.mvw, .mech, .bg { color: #3A4050; font-size: 12.5px; margin-bottom: 4px; }
.bg { background: #EEF0F4; border-radius: 6px; padding: 4px 7px; }
.sfxf { margin-top: 6px; background: #FFF4D6; border-left: 4px solid #E0A020; color: #4A3A10; font-size: 12.5px; padding: 5px 8px; border-radius: 6px; }
.design td { padding: 8px 10px; font-size: 14px; vertical-align: top; } .design .ln { white-space: nowrap; font-weight: 800; }
.handoff { margin-top: 8px; background: #1E2230; color: #FFE45C; font-weight: 800; font-size: 13px; padding: 6px 8px; border-radius: 8px; }
"""
doc = f"<!doctype html><html><head><meta charset='utf-8'><title>{esc(meta['title'])} · storyboard</title><style>{CSS}</style></head><body>{cover}{design_page}{''.join(pages)}</body></html>"
out = os.path.join(REPO, "out", OUT + ".html")
open(out, "w").write(doc)
print(out)
