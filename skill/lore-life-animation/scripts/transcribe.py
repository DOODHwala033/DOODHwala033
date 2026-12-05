#!/usr/bin/env python3
"""Word-level timestamps for a voiceover (free, local) with faster-whisper.

  pip install faster-whisper
  python3 scripts/transcribe.py public/vo/episode.mp3 > words.json
  python3 scripts/transcribe.py public/vo/episode.mp3 --model small --lang en > words.json

Output: [{"word": "If", "start": 0.12, "end": 0.31}, ...]
"""
import argparse
import json
import sys


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--model", default="base", help="tiny | base | small | medium | large-v3")
    ap.add_argument("--lang", default=None)
    a = ap.parse_args()
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        sys.exit("faster-whisper is not installed: pip install faster-whisper")
    model = WhisperModel(a.model, device="auto", compute_type="int8")
    segments, _info = model.transcribe(a.audio, word_timestamps=True, language=a.lang, vad_filter=True)
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)})
    json.dump(words, sys.stdout, ensure_ascii=False, indent=0)
    print()


if __name__ == "__main__":
    main()
