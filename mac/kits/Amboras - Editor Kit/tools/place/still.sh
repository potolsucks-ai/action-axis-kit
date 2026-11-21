#!/bin/bash
# still.sh <src seconds>... : exact 30 fps source frame of the Rebuild recording -> PR/Assets/Stills/B_mmss_ff.png
B="/Volumes/1TB /Action Axis/Amboras/Amboras 2/Screen Recording/2026-10-16 Dr Squatch Full Store Rebuild - Amboras - 4K.mp4"
OUT="/Volumes/1TB /Action Axis/Amboras/Amboras 2/PR/Assets/Stills"
for s in "$@"; do
  n=$(python3 -c "f=round($s*30);print('B_%02d%02d_%02d'%(f//1800,f//30%60,f%30))")
  t=$(python3 -c "print('%.4f'%((round($s*30)-0.3)/30))")
  [ -f "$OUT/$n.png" ] || ~/.local/bin/ffmpeg -v error -ss $t -i "$B" -frames:v 1 -y "$OUT/$n.png" &
  echo $n
done; wait
