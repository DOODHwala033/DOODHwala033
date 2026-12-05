#!/usr/bin/env python3
"""Find frames corrupted by the headless-Chrome "repeated tile" bug.

  python3 scripts/check_tiles.py out/MyEpisode.mp4

The bug (parallel rendering + 3D camera) fills the frame with a 3x3 grid of
the frame's top-left corner. A frame is flagged when it is periodic with
that tile size. Prints the affected frame ranges; exit code 1 if any.
Needs ffmpeg and numpy.
"""
import subprocess
import sys

import numpy as np

W, H = 192, 108


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", sys.argv[1], "-vf", f"scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
        capture_output=True,
        check=True,
    ).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(float)
    bad = []
    for i, f in enumerate(frames):
        if f.std() < 6:  # near-uniform frames (black cards) can't be judged
            continue
        dx = np.abs(f[:, 78:156] - f[:, 0:78]).mean()
        dy = np.abs(f[38:76, :] - f[0:38, :]).mean()
        if dx < 1.5 and dy < 1.5:
            bad.append(i)
    ranges = []
    for i in bad:
        if ranges and i <= ranges[-1][1] + 2:
            ranges[-1][1] = i
        else:
            ranges.append([i, i])
    print(f"{len(frames)} frames checked, {len(bad)} corrupted")
    for a, b in ranges:
        print(f"  frames {a}-{b}  (re-render: --frames={a}-{b} --concurrency=1)")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
