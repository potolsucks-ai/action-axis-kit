# QC Review installer (Windows). Run from this folder:
#   powershell -ExecutionPolicy Bypass -File install.ps1
# Installs or UPDATES QC Review. What it does (all per-user, no admin):
#   1. stops a QC Review server that is already running from the install folder (so the new version runs)
#   2. copies QC_Review\ to %USERPROFILE%\QC_Review (keeps notes, links and latest.json already there)
#   3. installs the "QC Review" panel for Premiere Pro + After Effects into
#      %APPDATA%\Adobe\CEP\extensions\com.actionaxis.qcreview and writes its config.json
#   4. sets HKCU\Software\Adobe\CSXS.9..13  PlayerDebugMode = 1  (lets Adobe load unsigned panels)
#   5. downloads cloudflared.exe (Cloudflare, ~55 MB, github.com/cloudflare/cloudflared) into QC_Review\bin
#      for the live-share link to a lead editor; checks Cloudflare's signature (skip with -NoShare)
#   6. optional: pip install pymupdf (-WithFrameio, only needed to import Frame.io comment PDFs)
#   7. self-test: starts the new server once and checks it answers with this version
param(
    [string]$InstallDir = "$env:USERPROFILE\QC_Review",
    [string]$ExtDir = "$env:APPDATA\Adobe\CEP\extensions\com.actionaxis.qcreview",
    [switch]$SkipPanel,
    [switch]$SkipRegistry,
    [switch]$WithFrameio,
    [switch]$NoShare
)
$ErrorActionPreference = 'Stop'
$src = Join-Path $PSScriptRoot 'QC_Review'
function Say($t) { Write-Host "[QC Review] $t" }
function Warn($t) { Write-Host "[QC Review] WARNING: $t" -ForegroundColor Yellow }
$newVersion = (Get-Content (Join-Path $src 'VERSION.txt') -ErrorAction SilentlyContinue | Select-Object -First 1)
$oldVersion = (Get-Content (Join-Path $InstallDir 'VERSION.txt') -ErrorAction SilentlyContinue | Select-Object -First 1)
if ($oldVersion) { Say "Updating QC Review $oldVersion -> $newVersion" } else { Say "Installing QC Review $newVersion" }

# ---- Python ----
$py = $null
foreach ($cand in @('python', 'py')) {
    $cmd = Get-Command $cand -ErrorAction SilentlyContinue
    if (-not $cmd) { continue }
    if ($cmd.Source -like '*WindowsApps*') { continue }   # Microsoft Store stub, not real Python
    try {
        $exe = (& $cmd.Source -c "import sys; print(sys.executable)" 2>$null | Select-Object -First 1)
        $ver = (& $cmd.Source -c "import sys; print('%d.%d' % sys.version_info[:2])" 2>$null | Select-Object -First 1)
        if ($exe -and [version]$ver -ge [version]'3.8') { $py = $exe.Trim(); break }
    } catch {}
}
if (-not $py) { throw "Python 3.8+ not found. Install it from https://www.python.org/downloads/ (tick 'Add python.exe to PATH') and run this again." }
Say "Python: $py"
if (-not (Test-Path $src)) { throw "QC_Review folder not found next to install.ps1 ($src)" }

# ---- 1. stop an older QC Review server and its tunnel (only ours: command line has <InstallDir>\server.py) ----
$mine = [regex]::Escape(($InstallDir -replace '/', '\').TrimEnd('\') + '\server.py')
$mine2 = [regex]::Escape(($InstallDir -replace '\\', '/').TrimEnd('/') + '/server.py')
$old = Get-CimInstance Win32_Process -Filter "Name='python.exe' OR Name='pythonw.exe'" -ErrorAction SilentlyContinue |
       Where-Object { $_.CommandLine -match $mine -or $_.CommandLine -match $mine2 }
foreach ($p in $old) { Stop-Process -Id $p.ProcessId -Force -ErrorAction SilentlyContinue; Say "Stopped the running QC Review server (pid $($p.ProcessId))" }
$cfOld = Join-Path $InstallDir 'bin\cloudflared.exe'
Get-Process cloudflared -ErrorAction SilentlyContinue | Where-Object { $_.Path -eq $cfOld } | ForEach-Object { Stop-Process -Id $_.Id -Force -ErrorAction SilentlyContinue }
if ($old) { Start-Sleep -Milliseconds 800 }

# ---- 2. copy the tool ----
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
Get-ChildItem $src -Recurse -File | ForEach-Object {
    $rel = $_.FullName.Substring($src.Length).TrimStart('\')
    $dst = Join-Path $InstallDir $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
    Copy-Item $_.FullName $dst -Force
}
Say "Tool installed to $InstallDir"

# ---- 3. panel ----
$panelIsNew = -not (Test-Path (Join-Path $ExtDir 'CSXS\manifest.xml'))
if (-not $SkipPanel) {
    New-Item -ItemType Directory -Force -Path (Join-Path $ExtDir 'CSXS') | Out-Null
    Copy-Item (Join-Path $src 'cep_panel\index.html') (Join-Path $ExtDir 'index.html') -Force
    Copy-Item (Join-Path $src 'cep_panel\CSXS\manifest.xml') (Join-Path $ExtDir 'CSXS\manifest.xml') -Force
    $cfg = @{ tool = ($InstallDir -replace '\\', '/'); python = $py } | ConvertTo-Json
    [IO.File]::WriteAllText((Join-Path $ExtDir 'config.json'), $cfg, (New-Object Text.UTF8Encoding $false))
    Say "Panel installed to $ExtDir"
}

# ---- 4. allow unsigned panels ----
if (-not $SkipRegistry) {
    foreach ($v in 9..13) {
        $k = "HKCU:\Software\Adobe\CSXS.$v"
        if (-not (Test-Path $k)) { New-Item -Path $k -Force | Out-Null }
        Set-ItemProperty -Path $k -Name 'PlayerDebugMode' -Value '1' -Type String
    }
    Say "PlayerDebugMode = 1 set for CSXS.9 - CSXS.13"
}

# ---- 5. live share tunnel ----
if (-not $NoShare) {
    $cf = Join-Path $InstallDir 'bin\cloudflared.exe'
    if (-not (Test-Path $cf)) {
        New-Item -ItemType Directory -Force -Path (Split-Path $cf) | Out-Null
        Say "Downloading cloudflared (Cloudflare, ~55 MB) for live share..."
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        $ProgressPreference = 'SilentlyContinue'
        Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile $cf
    }
    $sig = Get-AuthenticodeSignature $cf
    if ($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notmatch 'Cloudflare') { Remove-Item $cf -Force; throw "cloudflared.exe signature check failed - not installed." }
    Say "cloudflared ready (signed by Cloudflare)"
}

# ---- 6. optional extras ----
if ($WithFrameio) {
    & $py -m pip install --user --quiet pymupdf
    Say "pymupdf installed (Frame.io PDF import)"
}
if (-not (Get-Command ffprobe -ErrorAction SilentlyContinue)) {
    Warn "ffmpeg/ffprobe not found. Video-file mode still works (fps assumed 25); install ffmpeg for exact fps and Frame.io frame grabs."
}

# ---- 7. self-test: start the NEW server once and check its version ----
$busy = $null
foreach ($i in 1..2) { try { $busy = Invoke-RestMethod -Uri 'http://localhost:8765/api/ping' -TimeoutSec 5; break } catch {} }
if (-not $busy) { try { $c = New-Object Net.Sockets.TcpClient; $c.Connect('127.0.0.1', 8765); $c.Close(); $busy = @{ version = 'unknown program' } } catch {} }
if ($busy) {
    Warn "Something else already answers on port 8765 (version '$($busy.version)'). Close it (or the QC Review panel), then run this installer again."
} else {
    $test = Start-Process -FilePath $py -ArgumentList @('-I', "`"$InstallDir\server.py`"") -WorkingDirectory $InstallDir -WindowStyle Hidden -PassThru
    $ans = $null
    foreach ($i in 1..40) {
        Start-Sleep -Milliseconds 300
        try { $ans = Invoke-RestMethod -Uri 'http://localhost:8765/api/ping' -TimeoutSec 3; if ($ans) { break } } catch {}
    }
    if ($ans -and $ans.version -eq $newVersion) { Say "Server test OK - version $($ans.version) (http://localhost:8765)" }
    elseif ($ans) { Warn "Server answered with version '$($ans.version)', expected '$newVersion'." }
    elseif ($test.HasExited) { Warn "Server stopped right away - port 8765 or 8766 is probably used by another program. Run '$py -I `"$InstallDir\server.py`"' to see the message." }
    else { Warn "Server started but did not answer on http://localhost:8765 within 12 s." }
    if (-not $test.HasExited) { Stop-Process -Id $test.Id -Force }
}

if ($panelIsNew) {
    Say "DONE. Next: fully close and reopen Premiere Pro / After Effects (first install only), then Window > Extensions > QC Review."
} else {
    Say "DONE (update). Close the QC Review panel and open it again (Window > Extensions > QC Review). No Adobe restart needed."
}
Say "After Effects also needs: Edit > Preferences > Scripting & Expressions > 'Allow Scripts to Write Files and Access Network'."
