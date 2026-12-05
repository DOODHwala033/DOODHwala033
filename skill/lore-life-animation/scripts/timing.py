#!/usr/bin/env python3
"""Script -> shot timing for the lore-life-animation episode engine.

Usage:
  python3 scripts/timing.py script.txt                  # estimate at 154 wpm
  python3 scripts/timing.py script.txt --words words.json   # align to a voiceover
  python3 scripts/timing.py script.txt --wpm 160 --md   # markdown table instead of JSON

Script format: plain text / markdown. Lines starting with '#' are chapter
headings (they become chapter-card suggestions). Text in [square brackets]
is a visual note: kept in "note", not spoken. One shot per sentence; long
sentences are split at commas / then / and / but so a shot stays <= ~4.2 s.

words.json: [{"word": "If", "start": 0.12, "end": 0.3}, ...] (scripts/transcribe.py)
"""
import argparse
import json
import re
import sys

MAX_SHOT = 4.2  # longer sentences are split (only at punctuation / conjunctions if possible)
MIN_SHOT = 1.5
CHAPTER_CARD = 2.2  # seconds a chapter card adds when there is no voiceover
PAUSE = 0.15  # breath after a sentence (154 wpm already includes most pauses)


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def parse(text):
    """-> list of items: {"chapter": str} or {"text": str, "note": str|None}"""
    items = []
    for raw in text.splitlines():
        line = raw.strip()
        if not line:
            continue
        if line.startswith("#"):
            head = line.lstrip("#").strip()
            # only real chapter headings become chapter cards; "Cold open", "Close"... are just sections
            if re.match(r"(prologue|epilogue|chapter\b|part\b|[ivxlc]+\s*[·:.\-–—|])", head, re.I):
                items.append({"chapter": head})
            continue
        notes = re.findall(r"\[([^\]]*)\]", line)
        spoken = re.sub(r"\[[^\]]*\]", "", line)
        spoken = re.sub(r"^\s*(>|-|\*|\d+\.)\s*", "", spoken).strip()
        if not spoken:
            if notes and items and "text" in items[-1]:
                items[-1]["note"] = "; ".join(filter(None, [items[-1].get("note"), *notes]))
            continue
        # sentence split (keep ?!. and ellipses with the sentence)
        parts = re.split(r"(?<=[.!?…])\s+(?=[\"'“A-Z0-9])", spoken)
        for i, p in enumerate(parts):
            p = p.strip()
            if p:
                items.append({"text": p, "note": "; ".join(notes) if (notes and i == len(parts) - 1) else None})
    return items


def words_of(s):
    return [w for w in re.split(r"\s+", s) if norm(w)]


def est_seconds(s, wpm):
    return len(words_of(s)) / wpm * 60 + PAUSE


def split_long(s, wpm):
    """Split a sentence into balanced chunks that each fit in MAX_SHOT seconds,
    preferring punctuation, then conjunctions, never leaving < 3 words."""
    if est_seconds(s, wpm) <= MAX_SHOT:
        return [s]
    toks = s.split(" ")
    budget = (MAX_SHOT - PAUSE) * wpm / 60  # words per shot
    n = max(2, -(-len(toks) // int(budget)))
    bonus = {}
    for i in range(3, len(toks) - 2):
        prev, cur = toks[i - 1], toks[i]
        if re.search(r"[,;:—–]$", prev) or prev.endswith("..."):
            bonus[i] = 2.5
        elif norm(cur) in ("then", "and", "but", "so", "until", "because", "while", "when", "or", "who", "which", "that"):
            bonus[i] = 1.2
        elif est_seconds(s, wpm) > 5.5:
            bonus[i] = 0.0  # very long and no natural break: split anywhere balanced
    cuts, last = [], 0
    for k in range(1, n):
        ideal = k * len(toks) / n
        best, bscore = None, None
        for i, b in bonus.items():
            if i - last < 3 or len(toks) - i < 3 * (n - k):
                continue
            score = abs(i - ideal) - b
            if bscore is None or score < bscore:
                best, bscore = i, score
        if best is None:
            break
        cuts.append(best)
        last = best
    bounds = [0, *cuts, len(toks)]
    return [" ".join(toks[a:b]) for a, b in zip(bounds, bounds[1:])]


def merge_short(shots, wpm):
    """Join neighbouring short lines (< MIN_SHOT) into one shot when they fit."""
    out = []
    for sh in shots:
        if out and not sh["chapter"]:
            prev = out[-1]
            joined = prev["line"] + " " + sh["line"]
            short = est_seconds(prev["line"], wpm) < MIN_SHOT or est_seconds(sh["line"], wpm) < MIN_SHOT
            if short and est_seconds(joined, wpm) <= 3.2 and not prev.get("split"):
                prev["line"] = joined
                prev["note"] = "; ".join(filter(None, [prev.get("note"), sh.get("note")])) or None
                continue
        out.append(sh)
    return out


def plan(items, wpm):
    shots = []
    chapter = None
    for it in items:
        if "chapter" in it:
            chapter = it["chapter"]
            continue
        parts = split_long(it["text"], wpm)
        for k, chunk in enumerate(parts):
            shots.append({"line": chunk, "note": it.get("note") if k == 0 else None, "chapter": chapter, "split": len(parts) > 1})
            chapter = None
    return merge_short(shots, wpm)


def align(shots, words):
    """Give each shot the start time of its first spoken word."""
    wn = [norm(w["word"]) for w in words]
    pos = 0
    for s in shots:
        toks = [norm(w) for w in words_of(s["line"])]
        toks = [t for t in toks if t]
        s["start"] = None
        if not toks:
            continue
        # search a small window ahead for the first 1-2 tokens of the shot
        found = None
        for j in range(pos, min(len(wn), pos + 60)):
            if wn[j] == toks[0] and (len(toks) < 2 or j + 1 >= len(wn) or wn[j + 1] == toks[1] or wn[min(len(wn) - 1, j + 2)] == toks[1]):
                found = j
                break
        if found is None:
            for j in range(pos, min(len(wn), pos + 60)):
                if wn[j] == toks[0]:
                    found = j
                    break
        if found is None:
            found = pos
        s["start"] = words[found]["start"] if found < len(words) else None
        pos = min(len(wn), found + max(1, len(toks) - 1))
    return words[-1]["end"] if words else 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--words", help="word timestamps JSON from transcribe.py")
    ap.add_argument("--wpm", type=float, default=154)
    ap.add_argument("--md", action="store_true", help="print a markdown table")
    a = ap.parse_args()

    text = open(a.script, encoding="utf-8").read()
    shots = plan(parse(text), a.wpm)
    if not shots:
        sys.exit("no spoken lines found")

    if a.words:
        words = json.load(open(a.words, encoding="utf-8"))
        end = align(shots, words) + 0.6
        # fill gaps: unknown starts are interpolated by word count
        for i, s in enumerate(shots):
            if s["start"] is None:
                prev = shots[i - 1]["start"] + est_seconds(shots[i - 1]["line"], a.wpm) if i else 0.0
                s["start"] = prev
        shots[0]["start"] = 0.0  # picture starts at 0 even if speech starts later
        for i, s in enumerate(shots):
            nxt = shots[i + 1]["start"] if i + 1 < len(shots) else end
            s["seconds"] = round(max(0.4, nxt - s["start"]), 2)
    else:
        t = 0.0
        for s in shots:
            if s["chapter"]:
                s["chapter_seconds"] = CHAPTER_CARD  # no voiceover: the card gets its own time
                t += CHAPTER_CARD
            s["start"] = round(t, 2)
            s["seconds"] = round(max(1.2, est_seconds(s["line"], a.wpm)), 2)
            t += s["seconds"]

    out = []
    for i, s in enumerate(shots):
        out.append({"i": i + 1, "line": s["line"], "start": round(s["start"], 2), "seconds": s["seconds"], "chapter": s["chapter"], "chapter_seconds": s.get("chapter_seconds"), "note": s["note"]})
    total = round(sum(s["seconds"] + (s["chapter_seconds"] or 0) for s in out), 2)

    if a.md:
        print(f"Total: {total} s, {len(out)} shots, avg {total / len(out):.2f} s\n")
        print("| # | start | sec | chapter card before it | line | note |\n|---|---|---|---|---|---|")
        for s in out:
            ch = f"{s['chapter']} ({s['chapter_seconds']} s)" if s["chapter_seconds"] else (f"{s['chapter']} (on this line)" if s["chapter"] else "")
            print(f"| {s['i']} | {s['start']} | {s['seconds']} | {ch} | {s['line']} | {s['note'] or ''} |")
    else:
        json.dump({"total": total, "shots": out}, sys.stdout, indent=1, ensure_ascii=False)
        print()


if __name__ == "__main__":
    main()
