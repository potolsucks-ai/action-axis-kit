# Action Axis kit - update (or first install) on Windows.
# usage:  powershell -ExecutionPolicy Bypass -File update.ps1                       (update: reuses the cache folder from the last install)
#         powershell -ExecutionPolicy Bypass -File update.ps1 -CacheDir "D:\AI_cache"   (first install)
param([string]$CacheDir = "", [switch]$SkipPip)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (Test-Path (Join-Path $here ".git")) {
    Write-Host "pulling the newest kit..."
    git -C $here pull --ff-only
    if ($LASTEXITCODE -ne 0) { throw "git pull failed - see the message above (local changes? not signed in to GitHub?)" }
}
if (-not $CacheDir) {
    $cfg = Join-Path $env:USERPROFILE ".claude\action-axis.json"
    if (Test-Path $cfg) { $CacheDir = (Get-Content $cfg -Raw | ConvertFrom-Json).cache_dir }
}
if (-not $CacheDir) {   # settings lost (kit 2026-12-20 could wipe them): the installer also saved the cache folder here
    $hf = [Environment]::GetEnvironmentVariable("HF_HOME", "User")
    if ($hf -and (Split-Path -Leaf $hf) -eq "huggingface") { $CacheDir = Split-Path -Parent $hf }
}
if (-not $CacheDir) { throw "First install: run  update.ps1 -CacheDir ""D:\AI_cache""  (a big drive that is not C:)" }
Write-Host "kit version: $(Get-Content (Join-Path $here 'VERSION.txt') -Raw)"
$args2 = @("-ExecutionPolicy", "Bypass", "-File", (Join-Path $here "windows\install.ps1"), "-CacheDir", $CacheDir)
if ($SkipPip) { $args2 += "-SkipPip" }
& powershell @args2
if ($LASTEXITCODE -ne 0) { throw "the installer stopped before the end - see the error above" }
# auto-update: this PC checks GitHub once a day (and at log-on) and installs new kit versions by itself, silently
$au = Join-Path $env:USERPROFILE ".claude\skills\new-edit\scripts\aa_autoupdate.py"
if ((Test-Path $au) -and -not $env:AA_AUTOUPDATE) { python $au install-schedule --repo $here }
