# waitone.sh <batch> : wait for out/scenes_<batch>.txt to say DONE/ERROR (today, after 15:00), then show the watchdog dialog lines
f="F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/out/scenes_$1.txt"
for i in $(seq 1 100); do c=$(cat "$f" 2>/dev/null); case "$c" in "DONE Thu Oct 15 2026 17:1"[8-9]*|"DONE Thu Oct 15 2026 17:"[2-5]*|"DONE Thu Oct 15 2026 1"[7-9]*|"DONE Thu Oct 15 2026 2"*|*AE_EVAL_ERROR*) break;; *) timeout 5 tail -f /dev/null 2>/dev/null;; esac; done
echo "$1: $(cut -c1-130 "$f")"
cd "F:/Adobe PR X Claude/allegory1/_pipeline" && powershell -NoProfile -ExecutionPolicy Bypass -File watchdog.ps1 2>&1 | grep -i "DIALOG\|AE_CApp"
