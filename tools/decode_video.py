#!/usr/bin/env python3
"""Frame-by-frame decoder for reference animation videos.

Usage:
    pip install yt-dlp opencv-python numpy pillow scenedetect
    python tools/decode_video.py <youtube-url-or-local-file> --out decode/<name>

Outputs (in --out):
    video.mp4            the downloaded video (720p) if a URL was given
    shots.csv            every cut: index, start, end, duration (s), chapter,
                         mean brightness, motion score, 6 dominant colours
    frames/shot_###.jpg  middle frame of every shot at full resolution
    contact_<ch>.jpg     contact sheet of all shots in each chapter
    stats.json           shot-length histogram, averages per chapter, palette
"""
import argparse
import csv
import json
import os
import subprocess
import sys

import cv2
import numpy as np
from PIL import Image


def download(url, out):
    path = os.path.join(out, "video.mp4")
    if not os.path.exists(path):
        subprocess.run(
            [
                "yt-dlp",
                "-f",
                "bv*[height<=720][ext=mp4]+ba[ext=m4a]/b[height<=720]",
                "--merge-output-format",
                "mp4",
                "--write-info-json",
                "--write-auto-subs",
                "--sub-langs",
                "en",
                "-o",
                os.path.join(out, "video.%(ext)s"),
                url,
            ],
            check=True,
        )
    info = os.path.join(out, "video.info.json")
    chapters = []
    if os.path.exists(info):
        chapters = json.load(open(info)).get("chapters") or []
    return path, chapters


def detect_shots(path, threshold):
    from scenedetect import ContentDetector, SceneManager, open_video

    video = open_video(path)
    sm = SceneManager()
    sm.add_detector(ContentDetector(threshold=threshold, min_scene_len=6))
    sm.detect_scenes(video, show_progress=True)
    def sec(tc):
        return tc.seconds if hasattr(type(tc), "seconds") else tc.get_seconds()

    return [(sec(s), sec(e)) for s, e in sm.get_scene_list()]


def palette(img, k=6):
    small = cv2.resize(img, (160, 90)).reshape(-1, 3).astype(np.float32)
    criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1.0)
    _, labels, centers = cv2.kmeans(small, k, None, criteria, 3, cv2.KMEANS_PP_CENTERS)
    counts = np.bincount(labels.flatten(), minlength=k)
    order = np.argsort(-counts)
    return ["#%02x%02x%02x" % tuple(int(c) for c in centers[i][::-1]) for i in order]


def motion(cap, start, end, fps):
    """Mean absolute frame difference across the shot (camera + character motion)."""
    n = max(2, int((end - start) * fps))
    step = max(1, n // 12)
    prev, diffs = None, []
    for f in range(int(start * fps), int(end * fps), step):
        cap.set(cv2.CAP_PROP_POS_FRAMES, f)
        ok, fr = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(fr, (320, 180)), cv2.COLOR_BGR2GRAY).astype(np.float32)
        if prev is not None:
            diffs.append(float(np.abs(g - prev).mean()) / step)
        prev = g
    return round(float(np.mean(diffs)) if diffs else 0.0, 3)


def chapter_of(t, chapters):
    for c in chapters:
        if c["start_time"] <= t < c["end_time"]:
            return c["title"]
    return ""


def contact_sheet(paths, out, cols=6, w=320):
    if not paths:
        return
    h = w * 9 // 16
    rows = (len(paths) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * w, rows * h), "black")
    for i, p in enumerate(paths):
        sheet.paste(Image.open(p).resize((w, h)), ((i % cols) * w, (i // cols) * h))
    sheet.save(out, quality=88)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src")
    ap.add_argument("--out", required=True)
    ap.add_argument("--threshold", type=float, default=27.0, help="lower = more cuts")
    a = ap.parse_args()
    os.makedirs(os.path.join(a.out, "frames"), exist_ok=True)

    if a.src.startswith("http"):
        path, chapters = download(a.src, a.out)
    else:
        path, chapters = a.src, []

    shots = detect_shots(path, a.threshold)
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    rows, by_chapter = [], {}
    for i, (s, e) in enumerate(shots):
        cap.set(cv2.CAP_PROP_POS_FRAMES, int((s + e) / 2 * fps))
        ok, fr = cap.read()
        if not ok:
            continue
        fp = os.path.join(a.out, "frames", f"shot_{i:03d}.jpg")
        cv2.imwrite(fp, fr)
        ch = chapter_of(s, chapters)
        by_chapter.setdefault(ch or "all", []).append(fp)
        rows.append(
            {
                "shot": i,
                "start": round(s, 3),
                "end": round(e, 3),
                "duration": round(e - s, 3),
                "chapter": ch,
                "brightness": round(float(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY).mean()), 1),
                "motion": motion(cap, s, e, fps),
                "palette": " ".join(palette(fr)),
            }
        )
        sys.stdout.write(f"\rshot {i + 1}/{len(shots)}")
    print()

    with open(os.path.join(a.out, "shots.csv"), "w", newline="") as f:
        wr = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        wr.writeheader()
        wr.writerows(rows)
    for ch, paths in by_chapter.items():
        safe = "".join(c if c.isalnum() else "_" for c in ch)[:40]
        contact_sheet(paths, os.path.join(a.out, f"contact_{safe}.jpg"))

    d = np.array([r["duration"] for r in rows])
    stats = {
        "shots": len(rows),
        "mean_shot_s": round(float(d.mean()), 2),
        "median_shot_s": round(float(np.median(d)), 2),
        "histogram_s": {
            f"{lo}-{hi}": int(((d >= lo) & (d < hi)).sum())
            for lo, hi in [(0, 1), (1, 2), (2, 3), (3, 4), (4, 6), (6, 10), (10, 999)]
        },
        "mean_brightness": round(float(np.mean([r["brightness"] for r in rows])), 1),
        "per_chapter": {
            ch: {
                "shots": len([r for r in rows if (r["chapter"] or "all") == ch]),
                "mean_shot_s": round(
                    float(np.mean([r["duration"] for r in rows if (r["chapter"] or "all") == ch])), 2
                ),
            }
            for ch in by_chapter
        },
    }
    json.dump(stats, open(os.path.join(a.out, "stats.json"), "w"), indent=2)
    print(json.dumps(stats, indent=2))


if __name__ == "__main__":
    main()
