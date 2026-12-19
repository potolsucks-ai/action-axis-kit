# Action Axis Editor Kit - one-time install.
# usage (PowerShell, in this folder):  powershell -ExecutionPolicy Bypass -File install.ps1 -CacheDir "D:\AI_cache"
# CacheDir = a folder on a big drive (NOT C:) for the Whisper models (~3 GB) and caches.
param(
    [Parameter(Mandatory = $true)][string]$CacheDir,
    [string]$KitsDir = "",   # where the client kits go (default: "Action Axis Kits" next to CacheDir)
    [switch]$SkipPip
)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$dst = Join-Path $env:USERPROFILE ".claude\skills\new-edit"

Write-Host "1/4 skill -> $dst"
New-Item -ItemType Directory -Force $dst | Out-Null
Copy-Item -Recurse -Force (Join-Path $here "new-edit\*") $dst
# pages replaced in 2026-12-20 (an old copy would contradict the new rules)
foreach ($old in @("references\animation-ideas.md", "references\animation-principles.md", "references\simple-premium.md", "references\scene-library\DEPTH-STYLE.md", "references\scene-library\LESSONS.md")) {
    $p = Join-Path $dst $old
    if (Test-Path $p) { Remove-Item -Force $p }
}
# required companion skill: every AE animation in the pipeline follows it
$smooth = Join-Path $env:USERPROFILE ".claude\skills\ae-smooth-animation"
New-Item -ItemType Directory -Force $smooth | Out-Null
Copy-Item -Recurse -Force (Join-Path $here "ae-smooth-animation\*") $smooth
# caveman skill: /new-edit switches it on at the start (short, direct replies)
$cave = Join-Path $env:USERPROFILE ".claude\skills\caveman"
New-Item -ItemType Directory -Force $cave | Out-Null
Copy-Item -Recurse -Force (Join-Path $here "caveman\*") $cave
# minimalstyle skill: the owner's minimal (soft white UI) animation look
$mini = Join-Path $env:USERPROFILE ".claude\skills\minimalstyle"
New-Item -ItemType Directory -Force $mini | Out-Null
Copy-Item -Recurse -Force (Join-Path $here "minimalstyle\*") $mini

# Viewz export preset -> every Media Encoder / Premiere preset folder (Export window > Preset list)
$docs = [Environment]::GetFolderPath("MyDocuments")
if (-not $docs) { $docs = Join-Path $env:USERPROFILE "Documents" }
$ame = Join-Path $docs "Adobe\Adobe Media Encoder"
if (Test-Path $ame) {
    Get-ChildItem $ame -Directory | Where-Object { $_.Name -match '^\d+\.\d+$' } | ForEach-Object {
        $pd = Join-Path $_.FullName "Presets"; New-Item -ItemType Directory -Force $pd | Out-Null
        Copy-Item -Force (Join-Path $dst "assets\Viewz H.264 1080p 25-30 Mbps.epr") $pd
        Write-Host "    export preset -> $pd"
    }
} else { Write-Host "    (Media Encoder presets folder not found - import assets\Viewz H.264 1080p 25-30 Mbps.epr once in the Export window)" }

Write-Host "2/4 cache -> $CacheDir"
New-Item -ItemType Directory -Force $CacheDir | Out-Null
$cfgPath = Join-Path $env:USERPROFILE ".claude\action-axis.json"
$cfg = [pscustomobject]@{}
if (Test-Path $cfgPath) { $cfg = Get-Content $cfgPath -Raw | ConvertFrom-Json }
$cfg | Add-Member -NotePropertyName cache_dir -NotePropertyValue $CacheDir -Force

# client kits (Amboras, Joanna, Mark, Phil, Pierre, Richard, Ryan, Sean, ...): installed fresh every time, registered for /new-edit
if (-not $KitsDir) { $KitsDir = Join-Path (Split-Path -Parent ([IO.Path]::GetFullPath($CacheDir))) "Action Axis Kits" }
Write-Host "    kits -> $KitsDir"
New-Item -ItemType Directory -Force $KitsDir | Out-Null
$kitPaths = @()
Get-ChildItem (Join-Path $here "kits") -Directory -Filter "* - Editor Kit" | ForEach-Object {
    $t = Join-Path $KitsDir $_.Name
    if (Test-Path $t) { Remove-Item -Recurse -Force $t }
    Copy-Item -Recurse -Force $_.FullName $t
    $kitPaths += $t
    Write-Host "      $($_.Name)"
}
$cfg | Add-Member -NotePropertyName kits_home -NotePropertyValue $KitsDir -Force
$cfg | Add-Member -NotePropertyName kits -NotePropertyValue $kitPaths -Force
[IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 5))   # plain UTF-8: Out-File adds a BOM that Python cannot read
[Environment]::SetEnvironmentVariable("HF_HOME", (Join-Path $CacheDir "huggingface"), "User")
[Environment]::SetEnvironmentVariable("TORCH_HOME", (Join-Path $CacheDir "torch"), "User")
[Environment]::SetEnvironmentVariable("PIP_CACHE_DIR", (Join-Path $CacheDir "pip"), "User")
$env:PIP_CACHE_DIR = Join-Path $CacheDir "pip"

if (-not $SkipPip) {
    Write-Host "3/4 python packages"
    python -m pip install --upgrade pip
    python -m pip install -r (Join-Path $here "requirements.txt")
    python -m pip install torch torchaudio --index-url https://download.pytorch.org/whl/cu121
} else { Write-Host "3/4 skipped pip" }

python (Join-Path $dst "scripts\aa_apps.py") bridge-autostart
Write-Host "4/4 check"
python (Join-Path $dst "scripts\aa_env.py")
Write-Host "`nDone. In Claude: /new-edit and give it the project folder."
