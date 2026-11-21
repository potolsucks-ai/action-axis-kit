# Read-only: print the newest MCP bridge response (used when the MCP server gives up on a heartbeat stall although Premiere finished the script).
$d = "C:\Users\nayee\AppData\Local\Temp\premiere-mcp-bridge"
$r = Get-ChildItem "$d\response-*.json" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
"response " + $r.LastWriteTime.ToString("HH:mm:ss.fff") + "  heartbeat age " + [int]((Get-Date) - (Get-Item "$d\bridge-heartbeat.json").LastWriteTime).TotalMilliseconds + " ms  now " + (Get-Date -Format HH:mm:ss.fff)
Get-Content $r.FullName -Raw
