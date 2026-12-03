#!/bin/bash
# Action Axis kit - update (or first install) on macOS.
# usage:  bash update.sh                      (update: reuses the cache folder from the last install)
#         bash update.sh "$HOME/AI_cache"     (first install)
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -d "$HERE/.git" ]; then
  echo "pulling the newest kit..."
  git -C "$HERE" pull --ff-only || { echo "git pull failed - see the message above (local changes? not signed in to GitHub?)"; exit 1; }
fi
CACHE="$1"
if [ -z "$CACHE" ] && [ -f "$HOME/.claude/action-axis.json" ]; then
  PYX="$HOME/.claude/aa-python"; [ -x "$PYX" ] || PYX="python3"
  CACHE="$("$PYX" -c 'import json,os; print(json.load(open(os.path.expanduser("~/.claude/action-axis.json"))).get("cache_dir",""))' 2>/dev/null || true)"
fi
if [ -z "$CACHE" ]; then echo 'First install: bash update.sh "$HOME/AI_cache"'; exit 1; fi
echo "kit version: $(cat "$HERE/VERSION.txt")"
bash "$HERE/mac/install.sh" "$CACHE" "" ${SKIP_PIP:+--skip-pip}
# auto-update: this Mac checks GitHub once a day (and at log-in) and installs new kit versions by itself, silently
AU="$HOME/.claude/skills/new-edit/scripts/aa_autoupdate.py"
PYX="$HOME/.claude/aa-python"; [ -x "$PYX" ] || PYX="python3"
if [ -f "$AU" ] && [ -z "$AA_AUTOUPDATE" ]; then "$PYX" "$AU" install-schedule --repo "$HERE" || true; fi
