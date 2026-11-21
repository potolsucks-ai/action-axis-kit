# Read-only watchdog: visible windows + dialog texts for Premiere and After Effects, plus MCP bridge heartbeat age.
Add-Type -TypeDefinition @"
using System; using System.Text; using System.Runtime.InteropServices; using System.Collections.Generic;
public class WDG {
  public delegate bool P(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumWindows(P cb, IntPtr l);
  [DllImport("user32.dll")] public static extern bool EnumChildWindows(IntPtr p, P cb, IntPtr l);
  [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr h, out uint pid);
  [DllImport("user32.dll")] public static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] public static extern bool IsWindowEnabled(IntPtr h);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, StringBuilder l);
  [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, uint m, IntPtr w, IntPtr l);
  static string Txt(IntPtr h) { int n = (int)SendMessage(h, 0x000E, IntPtr.Zero, IntPtr.Zero); if (n <= 0) return ""; var sb = new StringBuilder(n + 1); SendMessage(h, 0x000D, (IntPtr)(n + 1), sb); return sb.ToString(); }
  public static List<string> Scan(uint pid) {
    var r = new List<string>();
    EnumWindows((h, l) => { uint p; GetWindowThreadProcessId(h, out p);
      if (p == pid && IsWindowVisible(h)) { var c = new StringBuilder(128); GetClassName(h, c, 128);
        string line = "  [" + c + "] enabled=" + IsWindowEnabled(h) + " title='" + Txt(h) + "'";
        if (c.ToString() == "#32770") { var parts = new List<string>(); EnumChildWindows(h, (ch, l2) => { var t = Txt(ch); if (t.Length > 0) parts.Add(t.Replace("\r\n", " ")); return true; }, IntPtr.Zero); line += " DIALOG TEXT: " + string.Join(" || ", parts); }
        r.Add(line); }
      return true; }, IntPtr.Zero);
    return r; }
}
"@
foreach ($name in @("Adobe Premiere Pro", "AfterFX")) {
    $ps = Get-Process -Name $name -ErrorAction SilentlyContinue
    if (-not $ps) { "${name}: NOT RUNNING"; continue }
    foreach ($p in $ps) { "${name} pid=$($p.Id) responding=$($p.Responding)"; [WDG]::Scan([uint32]$p.Id) }
}
$hb = Get-Item "C:\Users\nayee\AppData\Local\Temp\premiere-mcp-bridge\bridge-heartbeat.json" -ErrorAction SilentlyContinue
if ($hb) { "bridge heartbeat age: " + [int]((Get-Date) - $hb.LastWriteTime).TotalSeconds + " s" }
"time " + (Get-Date -Format HH:mm:ss)
