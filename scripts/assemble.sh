#!/usr/bin/env bash
# Join a reused, already-approved clip with the newly rendered frames and mux the master audio.
#   bash scripts/assemble.sh <approved_clip.mp4> <N_clip_frames> <new_frames.mp4> <mix.wav> <out.mp4>
# The new part is rendered with --frames=<N>-<end> so its first frame is the frame after the clip.
# Re-encodes both parts (CRF 17, slow) so the join has no codec/GOP seam; checks the frame count at the end.
set -euo pipefail
CLIP=$1; N=$2; NEW=$3; MIX=$4; OUT=$5
ffmpeg -loglevel error -y -i "$CLIP" -i "$NEW" -i "$MIX" -filter_complex \
 "[0:v]trim=end_frame=$N,setpts=PTS-STARTPTS,fps=24,format=yuv420p[a];[1:v]setpts=PTS-STARTPTS,fps=24,format=yuv420p[b];[a][b]concat=n=2:v=1:a=0[v]" \
 -map "[v]" -map 2:a -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest "$OUT"
ffprobe -v error -count_frames -show_entries stream=codec_type,nb_read_frames,duration -of csv=p=0 "$OUT"
