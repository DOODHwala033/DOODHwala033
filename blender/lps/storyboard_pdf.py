"""Render an LPS storyboard to HTML (then PDF via Playwright).

    python3 blender/lps/storyboard_pdf.py                                   # EP01 -> out/lps_ep01_storyboard.html
    python3 blender/lps/storyboard_pdf.py ep02_storyboard.json ep02_storyboard_src.py lps_ep02_storyboard  # EP02
    node scripts/html2pdf.cjs out/lps_ep01_storyboard.html out/lps_ep01_storyboard.pdf
"""
import html, json, math, os, re, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(ROOT, "..", ".."))
ARGS = sys.argv[1:] + [None] * 3
SB_FILE, SRC_FILE, OUT_NAME = ARGS[0] or "storyboard.json", ARGS[1] or "storyboard_src.py", ARGS[2] or "lps_ep01_storyboard"
sb = json.load(open(os.path.join(ROOT, SB_FILE)))
src = open(os.path.join(ROOT, SRC_FILE)).read()
LINES = dict((int(k), v) for k, v in re.findall(r'^ (\d+): "(.*)",$', src, re.M))
if not LINES:  # sources that read the narration from public/<ep>/script.txt
    m = re.search(r'"public", "(lps\d+)", "script.txt"', src)
    if m:
        LINES = {i + 1: l for i, l in enumerate(open(os.path.join(REPO, "public", m.group(1), "script.txt")).read().strip().split("\n"))}
kit = open(os.path.join(ROOT, "lps_kit.py")).read()
SET_COL = {"night_street": "#FF4FA3", "light_room": "#B58A5A", "xray": "#8FC8FF", "student_note": "#FF6FA3", "castle": "#9FB4D8", "lab": "#2E9A4A", "void": "#BFE6FF", "home": "#F2A541", "rooftop": "#8EC5FF", "cbi": "#DDE7F2", "studio": "#FF4FA3", "darkroom": "#B3171F",
           "motel_ext": "#FF9A4D", "motel_room": "#FFC07A", "student": "#F2C14E",
           "l_room": "#6E9CFF", "lab": "#3E8A8A", "car": "#FFB45A", "office": "#C9A44A", "street": "#FF9A4D"}
CHAR_COL = {"shika": "#5F7A3A", "redjohn": "#2E2B2A", "follower": "#23252B", "agentA": "#EDEFF2",
            "agentB": "#6A6F78", "anchor": "#6E1F2E", "student": "#8FB3D9", "police1": "#1E2A44", "pigeon": "#8C8F99",
            "lawl": "#F2F2EE", "cop": "#1E2A44", "labtech": "#3E8A8A", "fbi": "#16181D", "sheriff": "#0B0B0D", "shika": "#5F7A3A"}
e = html.escape


def diagram(s):
    """Top-down blocking: subject at centre facing its yaw, camera at az/dist, lens cone."""
    c = s["cam"]
    W = 150
    cx = cy = W / 2
    yaw = next((x["yaw"] for x in s["cast"] if x["c"] == c["target"].split(".")[0]), 0)
    ang = math.radians(yaw + c["az"])
    # screen: +x right, +y down; world facing -Y drawn as "down" on the page
    fx, fy = math.sin(math.radians(yaw)), math.cos(math.radians(yaw))
    el = min(c["el"], 89)
    r = 18 + 50 * min(1.0, c["dist"] * math.cos(math.radians(el)) / 6 + 0.25)
    if el > 80:
        r = 10
    px, py = cx + r * math.sin(ang), cy + r * math.cos(ang)
    d = math.atan2(cy - py, cx - px)
    half = math.atan(18 / c["lens"])
    L = 34
    cone = f"{px:.1f},{py:.1f} {px + L * math.cos(d - half):.1f},{py + L * math.sin(d - half):.1f} {px + L * math.cos(d + half):.1f},{py + L * math.sin(d + half):.1f}"
    out = [f'<svg viewBox="0 0 {W} {W}" width="{W}" height="{W}">',
           f'<rect x="1" y="1" width="{W-2}" height="{W-2}" rx="10" fill="#14161c" stroke="{SET_COL[s["set"]]}" stroke-width="2"/>',
           f'<polygon points="{cone}" fill="rgba(255,213,0,0.22)" stroke="#FFD500" stroke-width="1"/>']
    for i, x in enumerate(s["cast"]):
        ox, oy = cx + (i - (len(s["cast"]) - 1) / 2) * 16, cy
        if x["c"] == c["target"].split(".")[0]:
            ox, oy = cx, cy
        fxx, fyy = math.sin(math.radians(x["yaw"])), math.cos(math.radians(x["yaw"]))
        out.append(f'<circle cx="{ox:.1f}" cy="{oy:.1f}" r="7" fill="{CHAR_COL.get(x["c"], "#999")}" stroke="#fff" stroke-width="1.5"/>')
        out.append(f'<line x1="{ox:.1f}" y1="{oy:.1f}" x2="{ox + fxx * 14:.1f}" y2="{oy + fyy * 14:.1f}" stroke="#fff" stroke-width="2"/>')
    if not s["cast"]:
        out.append(f'<rect x="{cx-6}" y="{cy-6}" width="12" height="12" fill="#666" stroke="#fff"/>')
    out.append(f'<rect x="{px-6:.1f}" y="{py-4:.1f}" width="12" height="8" rx="2" fill="#FFD500"/>')
    if el > 80:
        out.append(f'<text x="{W/2}" y="{W-10}" fill="#FFD500" font-size="11" text-anchor="middle">TOP-DOWN</text>')
    elif abs(el) >= 20:
        out.append(f'<text x="{W/2}" y="{W-10}" fill="#FFD500" font-size="11" text-anchor="middle">{"HIGH" if el > 0 else "LOW"} {abs(el)}°</text>')
    out.append("</svg>")
    return "".join(out)


def swatches():
    rows = []
    for cid, sp in re.findall(r'"(\w+)": dict\(height=([\d.]+)', kit):
        block = kit[kit.index(f'"{cid}": dict('):]
        block = block[:block.index("),") + 1]
        cols = re.findall(r'(\w+)="(#[0-9A-Fa-f]{6})"', block)
        sw = "".join(f'<span class="sw" style="background:{v}" title="{k}"></span><span class="swl">{k}</span>' for k, v in cols)
        rows.append(f"<tr><td><b>{cid}</b></td><td>{sp} m</td><td>{sw}</td></tr>")
    return "<table class='cast'>" + "".join(rows) + "</table>"


# real cut frames from the generated timing file when the storyboard has only target times
_tim = {}
for _p in ("src/LpsEp01/timing.ts", "src/LpsEp02/timing.ts"):
    _f = os.path.join(REPO, _p)
    if os.path.exists(_f):
        _m = re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});", open(_f).read())
        if _m:
            _tim.update(json.loads(_m.group(1)))
for s in sb["shots"]:
    if "f0" not in s:
        f0, f1 = _tim.get(s["id"], (round(s["t"][0] * 30), round(s["t"][1] * 30)))
        s["f0"], s["f1"] = f0, f1
        s["t"] = [f0 / 30, f1 / 30]
cards = []
for s in sb["shots"]:
    c = s["cam"]
    mv = ", ".join(f"{k} {v}" for k, v in c["move"].items()) or "locked"
    keys = "<br>".join(f"<b>{x['c']}</b> @ {x['at']}: " + " → ".join(f"f{k[0]} {k[1]}" + (f" <i>({k[2]})</i>" if k[2] else "") for k in x["keys"]) for x in s["cast"]) or "—"
    cards.append(f"""
<div class="card">
  <div class="head"><span class="id">{s['id']}</span><span>{s['t'][0]:.2f}–{s['t'][1]:.2f}s · f{s['f0']}–{s['f1']}</span>
  <span class="set" style="border-color:{SET_COL[s['set']]}">{s['set']} · {s['size']}</span></div>
  <div class="body">
    <div class="dia">{diagram(s)}<div class="cam">{c['lens']}mm · az {c['az']}° · el {c['el']}° · {c['dist']}m<br>{e(mv)}</div></div>
    <div class="txt">
      <div class="cap">{e(s['caption']) or '&nbsp;'}</div>
      <p><b>Picture.</b> {e(s['action'])}</p>
      <p><b>Body mechanics.</b> {e(s['mech'])}</p>
      <p class="small"><b>Keys.</b> {keys}</p>
      <p class="small"><b>FX.</b> {e('; '.join(s['fx'])) or '—'} &nbsp; <b>SFX.</b> {e('; '.join(s['sfx'])) or '—'}</p>
      {f'<p class="small" style="color:#B3171F"><b>CLIP C{s["clip"]} HANDOFF.</b> {e(s["handoff"])}</p>' if s.get("handoff") else ''}
    </div>
  </div>
</div>""")

script_rows = "".join(f"<tr><td>L{k}</td><td>{e(v)}</td></tr>" for k, v in sorted(LINES.items()))
doc = f"""<!doctype html><html><head><meta charset="utf-8"><title>LPS-EP01 storyboard</title>
<style>
@page {{ size: A4; margin: 12mm; }}
body {{ font-family: 'Helvetica Neue', Arial, sans-serif; color: #1b1d22; font-size: 10.5px; }}
h1 {{ font-size: 26px; margin: 0 0 4px; }} h2 {{ font-size: 15px; margin: 18px 0 6px; border-bottom: 2px solid #FFD500; display: inline-block; }}
.sub {{ color: #555; margin-bottom: 10px; }}
table {{ border-collapse: collapse; width: 100%; }} td {{ padding: 4px 6px; border-bottom: 1px solid #eee; vertical-align: top; }}
.cast td:nth-child(3) {{ line-height: 22px; }}
.sw {{ display: inline-block; width: 14px; height: 14px; border-radius: 3px; border: 1px solid #0003; vertical-align: middle; }}
.swl {{ color: #777; font-size: 9px; margin: 0 8px 0 3px; }}
.card {{ border: 1px solid #ddd; border-radius: 10px; margin: 0 0 8px; padding: 8px; break-inside: avoid; }}
.head {{ display: flex; gap: 10px; align-items: center; font-size: 11px; color: #444; margin-bottom: 6px; }}
.id {{ background: #1b1d22; color: #FFD500; font-weight: 800; padding: 2px 8px; border-radius: 6px; font-size: 13px; }}
.set {{ margin-left: auto; border: 2px solid; border-radius: 12px; padding: 1px 8px; font-weight: 600; }}
.body {{ display: flex; gap: 10px; }} .dia {{ width: 152px; flex: none; }} .cam {{ font-size: 9px; color: #666; margin-top: 3px; }}
.txt p {{ margin: 3px 0; }} .small {{ font-size: 9.5px; color: #333; }}
.cap {{ font-family: Arial Black, Arial; font-weight: 900; color: #FFD500; -webkit-text-stroke: 1px #000; font-size: 15px; text-transform: lowercase; }}
.legend span {{ display: inline-block; margin-right: 12px; }}
.pb {{ break-after: page; }}
</style></head><body>
<h1>{e(sb["title"])}</h1>
<div class="sub">{OUT_NAME.replace("lps_", "").replace("_storyboard", "").upper()} · Low Poly Stick-style Short · 9:16 · {sb['shots'][-1]['t'][1]:.0f} s · {len(sb['shots'])} shots · {sb['fps']} fps ·
average shot {sb['shots'][-1]['t'][1] / len(sb['shots']):.2f} s · Blender build: <code>blender/lps/</code></div>
<h2>Narration</h2><table>{script_rows}</table>
<h2>Cast palette (from lps_kit.SPECS)</h2>{swatches()}
<h2>How to read a panel</h2>
<p class="legend"><span>● character (line = facing)</span><span style="color:#b8a000">▬ camera + lens cone (wider cone = wider lens)</span>
<span>frame colour = set</span><span>f = frame inside the shot</span></p>
<p>Camera az is measured around the subject (0° = in front of them). The body-mechanics line is the animation brief for the polish pass;
the keys are what <code>lps_shots.build_all()</code> places automatically.</p>
<div class="pb"></div>
{''.join(cards)}
</body></html>"""
os.makedirs(os.path.join(REPO, "out"), exist_ok=True)
p = os.path.join(REPO, "out", f"{OUT_NAME}.html")
open(p, "w").write(doc)
print(p)
