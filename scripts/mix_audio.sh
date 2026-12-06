#!/usr/bin/env bash
# Mix narration + music + SFX into one master at -14 LUFS / -1 dBFS peak (the full film's chain).
#   bash scripts/mix_audio.sh vo.wav music.wav sfx.wav out/mix.wav
# Chain: music ducks under the VO (sidechain, ~-6 dB while a line plays, 40 ms attack / 400 ms release),
# SFX sit on top un-ducked, then a two-pass loudnorm to -14 LUFS, then a true-peak limiter at -1 dBFS.
# Re-measure after: ffmpeg -i out/mix.wav -af ebur128=peak=true -f null -   (expect I ≈ -14, peak ≤ -1).
set -euo pipefail
VO=$1; MU=$2; FX=$3; OUT=$4
TMP=$(mktemp -d)
ffmpeg -loglevel error -y -i "$VO" -i "$MU" -i "$FX" -filter_complex "\
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.0,asplit=2[vo][key];\
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.55[mu];\
[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=400[duck];\
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.9[fx];\
[vo][duck][fx]amix=inputs=3:normalize=0:duration=longest[m]" -map "[m]" -c:a pcm_s16le "$TMP/pre.wav"
# loudnorm pass 1 (measure) -> pass 2 (apply linear)
J=$(ffmpeg -hide_banner -i "$TMP/pre.wav" -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | python3 -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$TMP/pre.wav" -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.89:level=false" -ar 48000 -c:a pcm_s16le "$OUT"
rm -rf "$TMP"
ffmpeg -hide_banner -i "$OUT" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)" | tail -2
