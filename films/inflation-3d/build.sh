#!/bin/sh
# «Jimmy erklärt: Inflation, Teil 1 — 3D» (Brick Toy), 1080×1920, 30 fps, 98.6 s.
# No burned-in subtitles (the bottom quarter is kept free for them), no music: voice + brick foley.
# Run from the library root:   sh films/inflation-3d/build.sh
# Rendering is software WebGL (SwiftShader), so the video pass takes ~1.5 h on 4 cores.
set -e
F=films/inflation-3d; mkdir -p $F/out
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}

node core/render/events.mjs $F --size 1080x1920
python3 $F/mix.py
python3 $F/subs.py            # reference subtitles, not burned into the picture
node core/render/video.mjs $F --fps 30 --workers 4 --size 1080x1920 --out $F/out/video.mp4

# Master: −14 LUFS, true peak under −1 dB, and one x264 pass so the deliverable is a sane size.
# (core/render/mux.sh needs ffmpeg >= 7 and only copies the video; this does both passes here either way.)
J=$(ffmpeg -hide_banner -nostats -i $F/out/mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$J" | sed -n "s/.*\"$1\" : \"\([^\"]*\)\".*/\1/p"; }
LN="loudnorm=I=-14:TP=-1.2:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true"
ffmpeg -v error -y -i $F/out/video.mp4 -i $F/out/mix.wav \
  -filter_complex "[1:a]$LN,alimiter=limit=0.8:level=false,aresample=48000[a]" \
  -map 0:v -map "[a]" -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart $F/inflation_3d.mp4

ffmpeg -hide_banner -nostats -i $F/inflation_3d.mp4 -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | head -2
ffmpeg -v error -y -ss 19.4 -i $F/inflation_3d.mp4 -frames:v 1 -q:v 2 $F/poster.jpg
echo "done: $F/inflation_3d.mp4"
