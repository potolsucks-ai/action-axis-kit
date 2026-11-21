# waitb.sh <batch> <sentEpoch> : wait until out/scenes_<batch>.txt is modified after sentEpoch and says DONE/ERROR, then show watchdog dialog lines
f="F:/Adobe PR X Claude/allegory1/V 2/_pipeline/ae/out/scenes_$1.txt"
for i in $(seq 1 120); do m=$(stat -c %Y "$f" 2>/dev/null || echo 0); c=$(head -c 20 "$f" 2>/dev/null); if [ "$m" -ge "$2" ]; then case "$c" in DONE*|*ERROR*) break;; esac; fi; timeout 5 tail -f /dev/null 2>/dev/null; done
echo "$1: $(cut -c1-400 "$f")"
cd "F:/Adobe PR X Claude/allegory1/_pipeline" && powershell -NoProfile -ExecutionPolicy Bypass -File watchdog.ps1 2>&1 | grep -i "DIALOG\|AE_CApp"
