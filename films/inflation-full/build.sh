#!/bin/sh
# «Jimmy erklärt: Inflation, Teil 1» (Sci-Fi Sitcom Toon), 1080×1920, 96 s, no burned-in subtitles.  Run from the library root:
#   sh films/inflation-full/build.sh
# Uses core/render/mux.sh when ffmpeg ≥ 7 is installed; otherwise masters the same way here (two-pass loudnorm −14 LUFS, TP −1.2, limiter).
set -e
F=films/inflation-full; mkdir -p $F/out
node core/render/events.mjs $F --size 1080x1920
python3 $F/mix.py
node core/render/video.mjs $F --fps 24 --workers 6 --size 1080x1920 --out $F/out/video.mp4
FFV=$(ffmpeg -version | sed -n '1s/^ffmpeg version n\{0,1\}\([0-9][0-9]*\)\..*/\1/p')
if [ -n "$FFV" ] && [ "$FFV" -ge 7 ]; then
  sh core/render/mux.sh $F/out/video.mp4 $F/out/mix.wav $F/jimmy_inflation_teil1.mp4 24 0
else
  J=$(ffmpeg -hide_banner -nostats -i $F/out/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
  g() { echo "$J" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
  LN="loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
  ffmpeg -v error -y -i $F/out/video.mp4 -i $F/out/mix.wav -filter_complex "[1:a]$LN,alimiter=limit=0.8:level=false,aresample=48000[a]" \
    -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart $F/jimmy_inflation_teil1.mp4
fi
ffmpeg -hide_banner -nostats -i $F/jimmy_inflation_teil1.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | head -2
ffmpeg -v error -y -ss 15.9 -i $F/jimmy_inflation_teil1.mp4 -frames:v 1 -q:v 2 $F/poster.jpg
echo "done: $F/jimmy_inflation_teil1.mp4"
