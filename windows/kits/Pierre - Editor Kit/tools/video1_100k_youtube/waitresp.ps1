# Read-only: after the MCP server gave up on a long Premiere script, wait for that script's response file
# (a response newer than -Since, default: 90 s ago) and for the bridge heartbeat to be fresh again, then print the result.
param([int]$TimeoutSec = 240, [int]$SinceSecAgo = 90, [string]$After = "")
$d = "C:\Users\nayee\AppData\Local\Temp\premiere-mcp-bridge"
$since = (Get-Date).AddSeconds(-$SinceSecAgo)
# -After "HH:mm:ss.fff": only accept a response newer than the last one already read
if ($After) { $since = [datetime]::ParseExact((Get-Date -Format "yyyy-MM-dd") + " " + $After, "yyyy-MM-dd HH:mm:ss.fff", $null) }
$t0 = Get-Date
while (((Get-Date) - $t0).TotalSeconds -lt $TimeoutSec) {
    $r = Get-ChildItem "$d\response-*.json" -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -gt $since } | Sort-Object LastWriteTime -Descending | Select-Object -First 1
    $hbAge = ((Get-Date) - (Get-Item "$d\bridge-heartbeat.json").LastWriteTime).TotalSeconds
    if ($r -and $hbAge -lt 1) {
        Start-Sleep -Seconds 2   # let any post-script redraw finish
        "response " + $r.LastWriteTime.ToString("HH:mm:ss.fff") + " (waited " + [int]((Get-Date) - $t0).TotalSeconds + " s)"
        Get-Content $r.FullName -Raw
        exit 0
    }
    Start-Sleep -Milliseconds 500
}
"NO RESPONSE within $TimeoutSec s (heartbeat age " + [int]$hbAge + " s)"
