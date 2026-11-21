#!/usr/bin/env bash
# Automated SOP final-check helpers on a rendered review file (read-only).
# usage: bash qa_export.sh <file.mp4>
F="$1"
echo "== file"; ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact=p=0 "$F"
echo "== black frames (>= 0.2 s, pixel threshold 0.10)"
ffmpeg -nostats -hide_banner -i "$F" -vf "scale=320:-2,blackdetect=d=0.2:pix_th=0.10" -an -f null - 2>&1 | grep -o "black_start:[^ ]* black_end:[^ ]* black_duration:[^ ]*" || echo "none"
echo "== frozen picture (>= 25 s, noise -50 dB)"
ffmpeg -nostats -hide_banner -i "$F" -vf "scale=320:-2,freezedetect=n=-50dB:d=25" -an -f null - 2>&1 | grep -E "freeze_(start|duration|end)" || echo "none"
echo "== audio drop-outs (< -50 dB for >= 1.2 s)"
ffmpeg -nostats -hide_banner -i "$F" -vn -af "silencedetect=n=-50dB:d=1.2" -f null - 2>&1 | grep -E "silence_(start|end)" || echo "none"
echo "== loudness"
ffmpeg -nostats -hide_banner -i "$F" -vn -af "ebur128=peak=true" -f null - 2>&1 | grep -A16 "Summary" | grep -E "I:|LRA:|Peak:"
