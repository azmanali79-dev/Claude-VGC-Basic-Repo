#!/usr/bin/env bash
# Master audio (-14 LUFS, TP <= -1.5 dBTP, loudnorm 2 laluan) + mux dengan video Remotion.
set -euo pipefail
cd "$(dirname "$0")/.."
OUT=${1:-out/VGC-FT01_TamadunSungai_preview_v1.mp4}
J=$(ffmpeg -hide_banner -i audio/mix_premaster.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g(){ echo "$J" | python3 -c "import sys,json;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -y -hide_banner -loglevel error -i audio/mix_premaster.wav \
  -af "loudnorm=I=-13.6:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,alimiter=limit=0.68:attack=1:release=60:level=false,aresample=48000" \
  -ar 48000 -c:a pcm_s24le audio/mix_master.wav
ffmpeg -y -hide_banner -loglevel error -i out/video_muted.mp4 -i audio/mix_master.wav -map 0:v:0 -map 1:a:0 \
  -vf "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p" -c:v libx264 -profile:v high -preset slow -crf 16 -r 30 -g 60 \
  -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv \
  -c:a aac -b:a 256k -ar 48000 -ac 2 -shortest -movflags +faststart "$OUT"
echo "OK -> $OUT"
