# Action Axis - find, READ and (only when known-safe) answer dialogs in Premiere Pro / After Effects / Media Encoder.
# usage:
#   powershell -ExecutionPolicy Bypass -File aa_dialogs.ps1 [-Shot <dir>] [-Auto] [-Escape] [-Log <file>] [-Uia]
#   default        list every dialog window: app, size, OCR TEXT, screenshot PNG (JSON). Never clicks anything.
#   -Auto          answer ONLY the known-safe dialogs (rules below). Unknown dialogs are left alone and reported.
#   -Escape        press Escape (= Cancel / Close) on every dialog that -Auto did not handle. Never saves or discards.
#   -Uia           also read buttons via Windows UI Automation (SLOW, can hang on a blocked Adobe app - off by default)
# Reading: Adobe draws its own dialogs, so their text is read with Windows' built-in OCR (Windows.Media.Ocr) from a screenshot.
# Known-safe answers (-Auto):
#   "Crash Repair Options" / "detected a crash"                   -> Enter = Continue (the default button: start normally;
#                                                                     never Safe Mode / Reset Preferences / Manage Plugins)
#   "Save changes to ... before closing?" / "Do you want to save" -> Escape = Cancel (nothing saved, nothing lost; then the
#                                                                     script saves a NEW _V or closes its own untitled test project)
#   "has been modified" / "changed outside" / "modified by another" -> Escape = Cancel (then AA.save() writes a new _V)
# NEVER press Enter on anything else (Enter = the default button = often Save / Overwrite / Delete).
param([switch]$Auto, [switch]$Escape, [switch]$Uia, [string]$Log = "", [string]$Shot = "")
$ErrorActionPreference = "Continue"
Add-Type -AssemblyName System.Drawing, System.Windows.Forms, System.Runtime.WindowsRuntime
Add-Type @"
using System; using System.Text; using System.Runtime.InteropServices; using System.Collections.Generic;
public static class AAWin {
  public delegate bool EnumProc(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(EnumProc cb, IntPtr l);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool GetWindowRect(IntPtr h, out RECT r);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [StructLayout(LayoutKind.Sequential)] public struct RECT { public int L, T, R, B; }
  public static List<IntPtr> Windows(uint pid) {
    var res = new List<IntPtr>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p); if (p == pid && IsWindowVisible(h)) res.Add(h); return true; }, IntPtr.Zero);
    return res;
  }
  public static string Text(IntPtr h) { var s = new StringBuilder(512); GetWindowText(h, s, 512); return s.ToString(); }
}
"@
# ---- OCR (Windows 10/11 built-in) ----
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); [void]$task.Wait(15000); $task.Result }
function Read-Png([string]$png) {
    try {
        $file = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($png)) ([Windows.Storage.StorageFile])
        $st = Await ($file.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])
        $dec = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($st)) ([Windows.Graphics.Imaging.BitmapDecoder])
        $bmp = Await ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
        $eng = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
        $res = Await ($eng.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
        $st.Dispose()
        return [string]$res.Text
    } catch { return "(OCR failed: $($_.Exception.Message))" }
}
if (-not $Shot) { $Shot = Join-Path $env:TEMP ("aa_dialogs\" + (Get-Date -Format "yyyyMMdd_HHmmss")) }
New-Item -ItemType Directory -Force $Shot | Out-Null
$screen = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$procs = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match '^(Adobe Premiere Pro|AfterFX|Adobe Media Encoder)$' }
$out = @(); $n = 0
foreach ($p in $procs) {
    foreach ($h in [AAWin]::Windows([uint32]$p.Id)) {
        $r = New-Object AAWin+RECT; [void][AAWin]::GetWindowRect($h, [ref]$r)
        $w = $r.R - $r.L; $hh = $r.B - $r.T
        if ($h -eq $p.MainWindowHandle) { continue }                                       # the app's own main window
        if ($w -lt 150 -or $hh -lt 80) { continue }                                     # tooltips / helper windows
        if ($w -gt 0.8 * $screen.Width -and $hh -gt 0.7 * $screen.Height) { continue }   # the main window / big panels
        $n++
        $png = Join-Path $Shot ("dialog_" + $p.ProcessName.Replace(' ', '') + "_" + $n + ".png")
        $bmp = New-Object System.Drawing.Bitmap $w, $hh
        $g = [System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($r.L, $r.T, 0, 0, $bmp.Size)
        $bmp.Save($png, [System.Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose()
        $text = (Read-Png $png) -replace '\s+', ' '
        $buttons = ""
        if ($Uia) {
            try {
                Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
                $el = [System.Windows.Automation.AutomationElement]::FromHandle($h)
                $bs = $el.FindAll([System.Windows.Automation.TreeScope]::Descendants, [System.Windows.Automation.Condition]::TrueCondition) | Where-Object { $_.Current.ControlType -eq [System.Windows.Automation.ControlType]::Button } | ForEach-Object { $_.Current.Name }
                $buttons = ($bs | Select-Object -Unique) -join ' | '
            } catch {}
        }
        $kind = "unknown"; $key = $null
        if ($text -match 'Crash Repair|detected a crash') { $kind = "crash-repair"; $key = "{ENTER}" }
        elseif ($text -match 'Save changes|save the changes|Do you want to save|before closing') { $kind = "save-changes"; $key = "{ESC}" }
        elseif ($text -match 'has been modified|been changed|modified outside|changed outside|modified by another|newer version') { $kind = "modified"; $key = "{ESC}" }
        $action = "none"
        $press = $null
        if ($Auto -and $key) { $press = $key }
        elseif ($Escape) { $press = "{ESC}" }
        if ($press) {
            [void][AAWin]::SetForegroundWindow($h); Start-Sleep -Milliseconds 200
            [System.Windows.Forms.SendKeys]::SendWait($press); Start-Sleep -Milliseconds 700
            $still = [AAWin]::IsWindowVisible($h)
            $what = if ($press -eq "{ENTER}") { "Continue (Enter)" } else { "Escape (Cancel)" }
            $action = if ($still) { "pressed $what - STILL OPEN: tell the editor (screenshot)" } else { "pressed $what - closed" }
        } elseif ($kind -eq "unknown") { $action = "unknown dialog - NOT touched: read the text / screenshot and tell the editor NOW" }
        $out += [pscustomobject]@{ app = $p.ProcessName; kind = $kind; title = [AAWin]::Text($h); size = "$w x $hh"; text = $text; buttons = $buttons; screenshot = $png; action = $action }
    }
}
$json = if ($out.Count) { ConvertTo-Json -InputObject @($out) -Depth 3 } else { '[]' }
if ($Log) { Add-Content -Path $Log -Value ("`n## dialogs " + (Get-Date -Format s) + "`n" + $json) -Encoding UTF8 }
$json
