#!/bin/bash
# Action Axis Editor Kit - one-time install on macOS.
# usage (Terminal, in this folder):   bash install.sh "/Users/you/AI_cache"            (or a folder on an external drive)
#                                     bash install.sh "<cache folder>" "<kits folder>"  (optional kits location)
#                                     add --skip-pip as the last argument to skip the Python packages
# The cache folder holds the Whisper models (~3 GB), the Python environment (~2 GB) and caches.
set -e
CACHE="$1"
KITS="$2"
[ "$KITS" = "--skip-pip" ] && KITS=""
SKIP_PIP=0
for a in "$@"; do [ "$a" = "--skip-pip" ] && SKIP_PIP=1; done
if [ -z "$CACHE" ]; then
  echo 'usage: bash install.sh "<cache folder>"   e.g. bash install.sh "$HOME/AI_cache"'; exit 1
fi
HERE="$(cd "$(dirname "$0")" && pwd)"
mkdir -p "$CACHE"
CACHE="$(cd "$CACHE" && pwd)"
[ -z "$KITS" ] && KITS="$(dirname "$CACHE")/Action Axis Kits"
DST="$HOME/.claude/skills/new-edit"

echo "1/5 skill -> $DST"
mkdir -p "$DST" "$HOME/.claude/skills/ae-smooth-animation"
cp -R "$HERE/new-edit/." "$DST/"
# pages replaced in 2026-12-20 (an old copy would contradict the new rules)
for old in references/animation-ideas.md references/animation-principles.md references/simple-premium.md references/scene-library/DEPTH-STYLE.md references/scene-library/LESSONS.md; do rm -f "$DST/$old"; done
cp -R "$HERE/ae-smooth-animation/." "$HOME/.claude/skills/ae-smooth-animation/"
mkdir -p "$HOME/.claude/skills/caveman" && cp -R "$HERE/caveman/." "$HOME/.claude/skills/caveman/"   # /new-edit switches it on at the start
mkdir -p "$HOME/.claude/skills/minimalstyle" && cp -R "$HERE/minimalstyle/." "$HOME/.claude/skills/minimalstyle/"   # minimal (soft white UI) animation look
xattr -dr com.apple.quarantine "$DST" 2>/dev/null || true

# Viewz export preset -> every Media Encoder / Premiere preset folder (Export window > Preset list)
for v in "$HOME/Documents/Adobe/Adobe Media Encoder"/[0-9]*.[0-9]*; do
  [ -d "$v" ] || continue
  mkdir -p "$v/Presets" && cp -f "$DST/assets/Viewz H.264 1080p 25-30 Mbps.epr" "$v/Presets/" && echo "    export preset -> $v/Presets"
done

echo "2/5 client kits -> $KITS"
mkdir -p "$KITS"
for k in "$HERE"/kits/*" - Editor Kit"; do
  [ -d "$k" ] || continue
  n="$(basename "$k")"
  rm -rf "$KITS/$n"
  cp -R "$k" "$KITS/$n"
  echo "      $n"
done

echo "3/5 python + ffmpeg"
PY_BASE=""
for c in python3.12 python3.11 python3.13 python3.10 python3; do
  if command -v "$c" >/dev/null 2>&1 && "$c" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 10) else 1)' 2>/dev/null; then
    PY_BASE="$(command -v "$c")"; break
  fi
done
if [ -z "$PY_BASE" ]; then
  echo "FIX  Python 3.10+ not found. Install it (https://www.python.org/downloads/macos/ or: brew install python@3.11), then run this again."
  exit 1
fi
if ! command -v ffmpeg >/dev/null 2>&1; then
  if command -v brew >/dev/null 2>&1; then brew install ffmpeg
  else echo "FIX  ffmpeg missing: install Homebrew (https://brew.sh) then: brew install ffmpeg - and run this again"; fi
fi
VENV="$CACHE/venv"
if [ ! -x "$VENV/bin/python" ]; then "$PY_BASE" -m venv "$VENV"; fi
ln -sf "$VENV/bin/python" "$HOME/.claude/aa-python"
PY="$HOME/.claude/aa-python"
export PIP_CACHE_DIR="$CACHE/pip"
if [ "$SKIP_PIP" = "0" ]; then
  "$PY" -m pip install --upgrade pip
  "$PY" -m pip install -r "$HERE/requirements-mac.txt"
else
  echo "    skipped pip"
fi

echo "4/5 config ~/.claude/action-axis.json"
"$PY" - "$CACHE" "$KITS" "$HERE/kits" <<'EOF'
import glob, json, os, sys
cache, kits_home, src = sys.argv[1:4]
p = os.path.expanduser("~/.claude/action-axis.json")
cfg = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
cfg["cache_dir"] = cache
cfg["kits_home"] = kits_home
cfg["kits"] = sorted(os.path.join(kits_home, os.path.basename(k)) for k in glob.glob(os.path.join(src, "* - Editor Kit")) if os.path.isdir(k))
cfg["python"] = os.path.expanduser("~/.claude/aa-python")
json.dump(cfg, open(p, "w", encoding="utf-8"), indent=1)
print("    cache_dir", cache, "| kits", len(cfg["kits"]))
EOF
"$PY" "$DST/scripts/aa_apps.py" bridge-autostart || true

echo "5/5 check"
"$PY" "$DST/scripts/aa_env.py" || true
echo
echo "Done. In Claude: /new-edit and give it the project folder."
echo "Python for the kit: ~/.claude/aa-python (Claude uses it by itself)."
