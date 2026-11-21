# Read-only: wait until an aeAsync result file starts with DONE/BT_ERROR (or timeout), then print it.
param([string]$Out, [int]$TimeoutSec = 240)
$t0 = Get-Date
while (((Get-Date) - $t0).TotalSeconds -lt $TimeoutSec) {
    if (Test-Path $Out) { $c = Get-Content $Out -Raw -ErrorAction SilentlyContinue; if ($c -and ($c.StartsWith("DONE") -or $c.StartsWith("BT_ERROR"))) { "after " + [int]((Get-Date) - $t0).TotalSeconds + " s"; $c; exit 0 } }
    Start-Sleep -Milliseconds 500
}
"TIMEOUT after $TimeoutSec s; file: " + $(if (Test-Path $Out) { Get-Content $Out -Raw } else { "missing" })
