#!/usr/bin/env bash
# Re-analyse an Amboras reference (or check a render). Usage: analyze.sh <video.mp4> <out_dir>
# Needs ffmpeg and a venv with opencv-python-headless numpy (+ mlx-whisper for step 6):
#   uv venv venv && uv pip install --python venv/bin/python opencv-python-headless numpy mlx-whisper
set -euo pipefail
V="$1"; O="$2"; T="$(cd "$(dirname "$0")" && pwd)"; PY="${PY:-venv/bin/python}"
mkdir -p "$O/sheets" "$O/bursts"

# 1. 540p all-intra proxy (fast exact seeking) + 16 kHz mono audio
ffmpeg -loglevel error -i "$V" -vf scale=960:540 -c:v libx264 -crf 18 -preset veryfast -g 1 -an "$O/proxy540.mp4" -y
ffmpeg -loglevel error -i "$V" -vn -ac 1 -ar 16000 "$O/audio16k.wav" -y

# 2. Contact sheets every 2 s with timecode
ffmpeg -loglevel error -i "$V" -an -vf "fps=1/2,scale=384:-1,drawtext=text='%{pts\:hms}':x=4:y=4:fontsize=16:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=5x4" -q:v 4 "$O/sheets/sheet_%02d.jpg" -y

# 3. Per-frame signals: frame diff (cuts), red-box / yellow / orange pixel counts (callouts)
"$PY" -I "$T/signal.py" "$O/proxy540.mp4" "$O/signal.json"
"$PY" -I "$T/colors.py" "$O/proxy540.mp4" "$O/colors.json"

# 4. Every-frame 24-frame sheet at a time:  burst <name> <seconds>
burst(){ ffmpeg -loglevel error -ss "$2" -i "$O/proxy540.mp4" -an -vf "scale=320:-1,drawtext=text='%{n}':x=4:y=4:fontsize=14:fontcolor=yellow:box=1:boxcolor=black@0.7,tile=6x4" -frames:v 1 -q:v 3 "$O/bursts/$1.jpg" -y; }
# e.g. burst logo_pop 0.70
# Other tools:  rows.py proxy outprefix t1 t2 ...   (7-frame rows around each cut)
#               bbox.py proxy start_frame n [x0 y0 x1 y1]   (element size per frame -> pop curve)
#               camera.py proxy start_s end_s [step]        (virtual camera scale/translate, PiP corner masked)

# 5. Loudness
ffmpeg -nostats -i "$V" -af ebur128=peak=true -f null - 2>&1 | tail -12

# 6. Word-timed transcript (Apple Silicon)
"$PY" -I -c "import mlx_whisper,json; r=mlx_whisper.transcribe('$O/audio16k.wav', path_or_hf_repo='mlx-community/whisper-large-v3-turbo', word_timestamps=True); json.dump(r, open('$O/transcript.json','w'))"
