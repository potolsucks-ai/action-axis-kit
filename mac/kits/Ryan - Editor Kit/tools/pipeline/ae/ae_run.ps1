# ae_run.ps1 -- run a .jsx in the already-open After Effects without Premiere (AfterFX.exe -s), result written to -Out like aeAsync:
# first "RUNNING <time>", then "DONE <time> | <result>". Poll with wait_out.ps1.
param([string]$Script, [string]$Out = "F:\Adobe PR X Claude\template\_pipeline\data\ae_out.txt")
$ae = "C:\Program Files\Adobe\Adobe After Effects 2026\Support Files\AfterFX.exe"   # standard install since 2026-10-21 (was F:\New folder (2)\...)
$p = $Script.Replace("\", "/"); $o = $Out.Replace("\", "/")
if (Test-Path $Out) { Remove-Item $Out -Force }
$wrap = Join-Path $env:TEMP "ae_run_wrap.jsx"
@"
var __o = new File("$o"); __o.encoding = "UTF-8"; __o.open("w"); __o.write("RUNNING " + (new Date()).toString()); __o.close();
var __r; try { __r = String(`$.evalFile(new File("$p"))); } catch (__e) { __r = "AE_EVAL_ERROR " + __e.toString() + " line " + __e.line; }
__o.open("w"); __o.write("DONE " + (new Date()).toString() + " | " + __r); __o.close();
"@ | Set-Content -Path $wrap -Encoding UTF8
$w = $wrap.Replace("\", "/")
Start-Process -FilePath $ae -ArgumentList "-s", "`$.evalFile(new File('$w'))" | Out-Null
"sent $p"
