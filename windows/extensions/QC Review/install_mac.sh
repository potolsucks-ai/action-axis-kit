#!/bin/bash
# QC Review installer for macOS (per user, no sudo). Run from this folder:   bash install_mac.sh
#   1. copies QC_Review/ to ~/QC_Review (keeps notes, links and latest.json already there)
#   2. installs the "QC Review" panel to ~/Library/Application Support/Adobe/CEP/extensions/com.actionaxis.qcreview
#   3. sets PlayerDebugMode 1 for com.adobe.CSXS.9 .. 13 (lets Premiere / AE load unsigned panels)
# Live share on a Mac needs cloudflared from Homebrew (brew install cloudflared); everything else works without it.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/QC_Review"
DEST="$HOME/QC_Review"
EXT="$HOME/Library/Application Support/Adobe/CEP/extensions/com.actionaxis.qcreview"
PY="$(command -v python3 || true)"
[ -n "$PY" ] || { echo "[QC Review] Python 3.8+ not found. Install it from python.org, then run this again."; exit 1; }
"$PY" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 8) else 1)' || { echo "[QC Review] Python 3.8+ needed ($PY is older)."; exit 1; }
[ -d "$SRC" ] || { echo "[QC Review] QC_Review folder not found next to install_mac.sh"; exit 1; }
echo "[QC Review] Installing $(head -1 "$SRC/VERSION.txt")  (Python: $PY)"

# stop an older QC Review server started from ~/QC_Review (only ours)
pkill -f "$DEST/server.py" 2>/dev/null || true

mkdir -p "$DEST"
(cd "$SRC" && find . -type f | while read -r f; do mkdir -p "$DEST/$(dirname "$f")"; cp "$f" "$DEST/$f"; done)
echo "[QC Review] Tool installed to $DEST"

mkdir -p "$EXT/CSXS"
cp "$SRC/cep_panel/index.html" "$EXT/index.html"
cp "$SRC/cep_panel/CSXS/manifest.xml" "$EXT/CSXS/manifest.xml"
"$PY" - "$EXT/config.json" "$DEST" "$PY" <<'EOF'
import json, sys
json.dump({"tool": sys.argv[2], "python": sys.argv[3]}, open(sys.argv[1], "w"), indent=2)
EOF
echo "[QC Review] Panel installed to $EXT"

for v in 9 10 11 12 13; do defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1; done
echo "[QC Review] PlayerDebugMode = 1 set for CSXS.9 - CSXS.13"
command -v ffprobe >/dev/null || echo "[QC Review] WARNING: ffmpeg/ffprobe not found (brew install ffmpeg) - video-file mode assumes 25 fps without it."
command -v cloudflared >/dev/null || echo "[QC Review] Note: live share needs cloudflared (brew install cloudflared)."
echo "[QC Review] DONE. Quit and reopen Premiere Pro / After Effects, then Window > Extensions > QC Review."
