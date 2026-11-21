# Action Axis - find (and safely answer) modal dialogs in Premiere Pro / After Effects that block automation.
# usage:
#   powershell -ExecutionPolicy Bypass -File aa_dialogs.ps1                 list every dialog: app, title, texts, buttons (JSON)
#   powershell -ExecutionPolicy Bypass -File aa_dialogs.ps1 -Log <file>     also append what was found to a log (HANDOVER evidence)
#   powershell -ExecutionPolicy Bypass -File aa_dialogs.ps1 -Answer         answer ONLY the known-safe dialogs below
# Known-safe answers (nothing is ever overwritten or discarded):
#   Premiere "...has been modified..." / "...changed outside..." asking to overwrite or save  -> Cancel/No; then AA.save()
#     writes a NEW _V file, so nobody's changes are lost.
#   "Save changes to ...?" when WE are switching or quitting -> Cancel, then AA.save() / AA.quit() (saveAs first).
# Anything else: listed, never clicked - report it to the editor.
param([switch]$Answer, [string]$Log = "")
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes
$A = [System.Windows.Automation.AutomationElement]
$T = [System.Windows.Automation.TreeScope]
$C = [System.Windows.Automation.Condition]::TrueCondition
$procs = Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -match '^(Adobe Premiere Pro|AfterFX|Adobe Media Encoder)$' }
$found = @()
foreach ($p in $procs) {
    $cond = New-Object System.Windows.Automation.PropertyCondition($A::ProcessIdProperty, $p.Id)
    $wins = $A::RootElement.FindAll($T::Children, $cond)
    foreach ($w in $wins) {
        if ($w.Current.NativeWindowHandle -eq $p.MainWindowHandle -and $w.Current.Name -notmatch 'save|modified|changed|warning|error|alert') {
            # main window: look for modal children inside it
            $kids = $w.FindAll($T::Children, $C) | Where-Object { $_.Current.ControlType -eq [System.Windows.Automation.ControlType]::Window }
        } else { $kids = @($w) }
        foreach ($d in $kids) {
            $all = $d.FindAll($T::Descendants, $C)
            $texts = @(); $buttons = @()
            foreach ($e in $all) {
                $n = $e.Current.Name
                if (-not $n) { continue }
                if ($e.Current.ControlType -eq [System.Windows.Automation.ControlType]::Button) { $buttons += $n } else { $texts += $n }
            }
            if (-not $buttons.Count -and -not $texts.Count) { continue }
            $found += [pscustomobject]@{ app = $p.ProcessName; title = $d.Current.Name; texts = ($texts | Select-Object -Unique) -join ' | '; buttons = ($buttons | Select-Object -Unique) -join ' | '; el = $d }
        }
    }
}
$out = @()
foreach ($f in $found) {
    $action = "none"
    $all = ($f.title + " " + $f.texts)
    if ($Answer) {
        $safe = $null
        if ($all -match 'has been modified|been changed|modified outside|changed outside|newer version|modified by another') { $safe = 'Cancel|No|Don''t Save' }
        elseif ($all -match 'Save changes|save the changes|Do you want to save') { $safe = 'Cancel' }
        if ($safe) {
            $btn = $f.el.FindAll($T::Descendants, $C) | Where-Object { $_.Current.ControlType -eq [System.Windows.Automation.ControlType]::Button -and $_.Current.Name -match "^($safe)$" } | Select-Object -First 1
            if ($btn) {
                $btn.GetCurrentPattern([System.Windows.Automation.InvokePattern]::Pattern).Invoke()
                $action = "clicked '" + $btn.Current.Name + "' -> now run AA.save() (new _V file)"
            } else { $action = "no safe button found ($safe) - tell the editor" }
        } else { $action = "unknown dialog - not clicked, tell the editor" }
    }
    $out += [pscustomobject]@{ app = $f.app; title = $f.title; texts = $f.texts; buttons = $f.buttons; action = $action }
}
$json = if ($out.Count) { $out | ConvertTo-Json -Depth 3 } else { '[]' }
if ($Log) { Add-Content -Path $Log -Value ("`n## dialogs " + (Get-Date -Format s) + "`n" + $json) -Encoding UTF8 }
$json
