"""Open / quit Premiere Pro and After Effects and create projects with no editor involvement.
usage: python aa_apps.py <command> [args]
  status                         which apps are running (+ exe paths found)
  bridge-autostart               make the Premiere MCP Bridge panel load with Premiere (also done by "premiere")
  premiere [<file.prproj>]       start Premiere EMPTY, wait until the MCP bridge answers (heartbeat), THEN tells you to open the
                                 project through the bridge (AA.open) - never opens a project before the bridge is up
  wait-bridge [secs]             wait (default 120 s) for a fresh MCP bridge heartbeat; exit 2 + STUCK message if it never comes
  dialogs [--auto] [--escape]    list every open Premiere / AE / AME dialog with its OCR text + a screenshot; --auto answers only the
                                 known-safe ones (crash repair -> Continue, save / modified -> Cancel); --escape = Cancel on the rest.
                                 Launch and script waits run --auto every 10 s by themselves.
  ae-new <file.aep>              create + save an empty AE project (starts AE if needed; AE stays open only if it was open)
  ae-run <script.jsx>            run a script in AE (Windows AfterFX.exe -r: only when this call STARTS AE; macOS: works with AE open too)
  ae-quit                        save the open AE project and quit AE
  wait-exit premiere|ae [secs]   wait until the app has fully exited (default 90 s) - before any GPU job
  close premiere|ae              graceful close = the window X (when a scripted quit is ignored); never a force-kill
Premiere itself is created/saved/quit through the MCP bridge: AA.newProject(path), AA.saveAs(path), AA.quit() in aa_build.jsx.
Exe paths are found under C:\\Program Files\\Adobe or /Applications (newest version) or set in ~/.claude/action-axis.json ("premiere_exe", "ae_exe").
macOS: apps are .app bundles started with `open`; AE scripts run through AppleScript DoScriptFile, which (unlike Windows -r)
also works when AE is ALREADY open. First run: macOS asks "Terminal/Claude wants to control After Effects" - click OK once.
"""
import glob
import os
import subprocess
import sys
import tempfile
import time

from aa_common import IS_MAC, app_running, config, save_config

STUCK_AFTER = 60   # seconds of silence before an app counts as stuck: then STOP and tell the editor (never wait 10-20 min)


def heartbeat_path():
    d = os.environ.get("PREMIERE_TEMP_DIR") or (os.path.join("/tmp", "premiere-mcp-bridge") if IS_MAC
                                                 else os.path.join(os.environ.get("TEMP", tempfile.gettempdir()), "premiere-mcp-bridge"))
    return os.path.join(d, "bridge-heartbeat.json")


def bridge_fresh(max_age=15):
    """Usable only when the heartbeat is fresh AND says started AND Premiere's scripting answered recently (scriptOkAt) - a
    fresh file alone came seconds too early in testing (verify_premiere_connection still failed)."""
    h = heartbeat_path()
    if not os.path.exists(h) or time.time() - os.path.getmtime(h) > max_age:
        return False
    try:
        import json
        hb = json.load(open(h, encoding="utf-8"))
    except Exception:  # noqa: BLE001  (file being rewritten - ask again next poll)
        return False
    ok_at = float(hb.get("scriptOkAt") or 0) / 1000.0
    return bool(hb.get("started")) and ok_at > 0 and time.time() - ok_at < max_age


def dialogs(escape=False, shot_dir=None, auto=False):
    """Every open Adobe dialog, with a screenshot path per dialog (JSON text). escape=True presses Escape (Cancel) on them."""
    shot_dir = shot_dir or os.path.join(tempfile.gettempdir(), "aa_dialogs", time.strftime("%Y%m%d_%H%M%S"))
    if IS_MAC:
        args = [sys.executable, os.path.join(HERE, "aa_dialogs.py"), "--shot", shot_dir] + (["--escape"] if escape else []) + (["--auto"] if auto else [])
    else:
        args = ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", os.path.join(HERE, "aa_dialogs.ps1"), "-Shot", shot_dir] \
            + (["-Escape"] if escape else []) + (["-Auto"] if auto else [])
    try:
        r = subprocess.run(args, capture_output=True, text=True, errors="replace", timeout=60)
        return (r.stdout or r.stderr or "").strip()
    except Exception as e:  # noqa: BLE001
        return f"(dialog check failed: {e})"


def stuck(what, app):
    """Print the STUCK report (with dialog screenshots) and exit 2 - the caller must tell the editor right away."""
    print(f"STUCK: {what}")
    print("Open dialogs (read each screenshot PNG, then tell the editor exactly what it says and what to click):")
    print(dialogs())
    print("NEXT: tell the editor NOW in chat ('STUCK: ...'). Safe automatic answer if it is our own popup: aa_apps.py dialogs --escape")
    sys.exit(2)

HERE = os.path.dirname(os.path.abspath(__file__))
PROC = {"premiere": "Adobe Premiere Pro.exe", "ae": "AfterFX.exe"}


def exe(app):
    cfg = config()
    key = "premiere_exe" if app == "premiere" else "ae_exe"
    if cfg.get(key) and os.path.exists(cfg[key]):
        return cfg[key]
    if IS_MAC:
        pat = ("/Applications/Adobe Premiere Pro*/Adobe Premiere Pro*.app" if app == "premiere"
               else "/Applications/Adobe After Effects*/Adobe After Effects*.app")
    else:
        pat = (r"C:\Program Files\Adobe\Adobe Premiere Pro*\Adobe Premiere Pro.exe" if app == "premiere"
               else r"C:\Program Files\Adobe\Adobe After Effects*\Support Files\AfterFX.exe")
    found = sorted(glob.glob(pat))
    if not found:
        sys.exit(f"{app} not found - set \"{key}\" in ~/.claude/action-axis.json")
    cfg[key] = found[-1]
    save_config(cfg)
    return found[-1]


def running(app):
    return app_running(app)


def wait_auto(cond, secs, step=2.0, every=10.0):
    """wait() that also clears KNOWN-SAFE dialogs every `every` s (crash repair -> Continue, save/modified -> Cancel), so a
    launch never sits behind one. Unknown dialogs are left alone (stuck() reports them with OCR text + screenshot)."""
    t0 = last = time.time()
    while time.time() - t0 < secs:
        if cond():
            return True
        if time.time() - last >= every:
            last = time.time()
            r = dialogs(auto=True)
            if "pressed" in r:
                print("auto-answered a dialog: " + " ".join(r.split())[:400])
        time.sleep(step)
    return False


def wait(cond, secs, step=1.0):
    t0 = time.time()
    while time.time() - t0 < secs:
        if cond():
            return True
        time.sleep(step)
    return False


def ae_script(body, timeout=STUCK_AFTER):
    """Run ExtendScript in AE and wait for it to write its result to a marker file."""
    tmp = tempfile.mkdtemp(prefix="aa_ae_")
    marker = os.path.join(tmp, "done.txt").replace("\\", "/")
    lib = os.path.join(HERE, "aa_ae.jsx").replace("\\", "/")
    js = os.path.join(tmp, "run.jsx")
    with open(js, "w", encoding="utf-8") as f:
        # never let AE open a modal: suppress dialogs + route every AE error (incl. expression errors, which
        # try/catch cannot catch) into the result instead of a popup the editor has to click away
        f.write('app.beginSuppressDialogs();\nvar __errs = [];\napp.onError = function (m, sev) { __errs.push(String(m)); };\n')
        f.write(f'$.evalFile("{lib}");\nvar __r;\ntry {{ __r = (function () {{ {body} }})(); }} catch (e) {{ __r = "ERROR line " + e.line + ": " + String(e); }}\n'
                'try { app.endSuppressDialogs(false); } catch (e2) {}\n'
                'if (__errs.length) __r = String(__r) + " || AE ERRORS (suppressed, no popup): " + __errs.join(" | ");\n'
                f'var __f = new File("{marker}"); __f.encoding = "UTF-8"; __f.open("w"); __f.write(String(__r)); __f.close();\n')
    was = running("ae")
    if IS_MAC:
        # AppleScript starts AE if needed and runs the file; returns at once, the marker file carries the result
        name = os.path.splitext(os.path.basename(exe("ae")))[0]
        osa = (f'tell application "{name}"\n ignoring application responses\n'
               f'  DoScriptFile "{js}"\n end ignoring\nend tell')
        subprocess.Popen(["osascript", "-e", osa])
    else:
        subprocess.Popen([exe("ae"), "-r", js], creationflags=getattr(subprocess, "DETACHED_PROCESS", 0))
    if not wait_auto(lambda: os.path.exists(marker), timeout, 1.0):
        stuck(f"After Effects gave no answer in {timeout:.0f} s - a dialog is probably open in AE", "ae")
        sys.exit(f"AE gave no answer in {timeout} s - a dialog is probably open in After Effects (tell the editor)")
    return open(marker, encoding="utf-8").read(), was


def bridge_autostart():
    """Make the Premiere MCP Bridge panel load with Premiere (its bridge starts by itself once the panel loads). Re-applied at every launch,
    because reinstalling the bridge rewrites this file. Returns what it did."""
    if IS_MAC:
        cands = [os.path.expanduser("~/Library/Application Support/Adobe/CEP/extensions/MCPBridgeCEP/CSXS/manifest.xml"),
                 "/Library/Application Support/Adobe/CEP/extensions/MCPBridgeCEP/CSXS/manifest.xml"]
        path = next((c for c in cands if os.path.exists(c)), cands[0])
        for v in range(9, 13):  # unsigned CEP panels need PlayerDebugMode (user pref, same as the Windows HKCU key)
            subprocess.run(["defaults", "write", f"com.adobe.CSXS.{v}", "PlayerDebugMode", "1"], capture_output=True)
    else:
        path = os.path.join(os.environ.get("APPDATA", ""), "Adobe", "CEP", "extensions", "MCPBridgeCEP", "CSXS", "manifest.xml")
    if not os.path.exists(path):
        return "MCP Bridge panel not found - install it first"
    text = open(path, encoding="utf-8").read()
    if "<StartOn>" in text:
        return "bridge auto-start already on"
    if "</Lifecycle>" not in text:
        return "manifest has no Lifecycle section - left unchanged"
    if not os.path.exists(path + ".orig"):
        open(path + ".orig", "w", encoding="utf-8").write(text)
    add = ("  <StartOn>\n            <Event>applicationActivate</Event>\n            <Event>com.adobe.csxs.events.ApplicationActivate</Event>\n"
           "          </StartOn>\n        </Lifecycle>")
    open(path, "w", encoding="utf-8").write(text.replace("</Lifecycle>", add, 1))
    return "bridge auto-start turned on (takes effect the next time Premiere starts)"


cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
if cmd == "bridge-autostart":
    print(bridge_autostart())
elif cmd == "status":
    for a in PROC:
        try:
            print(f"{a}: {'RUNNING' if running(a) else 'closed'}  ({exe(a)})")
        except SystemExit as e:
            print(f"{a}: {e}")
elif cmd == "premiere":
    # ALWAYS start Premiere EMPTY: a project passed on the command line can open with a dialog (locate media, convert,
    # "modified") before the MCP bridge panel loads - then nothing can talk to Premiere. Bridge first, project second.
    target = os.path.abspath(sys.argv[2]).replace("\\", "/") if len(sys.argv) > 2 else None
    args = [exe("premiere")]
    if not running("premiere"):
        print(bridge_autostart())
        if IS_MAC:
            subprocess.Popen(["open", "-a", args[0]] + args[1:])
        else:
            subprocess.Popen(args, creationflags=getattr(subprocess, "DETACHED_PROCESS", 0))
        if not wait(lambda: running("premiere"), 60):
            sys.exit("Premiere did not start")
    print("premiere running - waiting for the MCP bridge heartbeat...")
    if not wait_auto(lambda: bridge_fresh(), 120, 2.0):
        print(bridge_autostart())
        stuck("Premiere is open but the MCP Bridge never answered (no heartbeat in 120 s). Ask the editor: Window > Extensions > "
              "MCP Bridge (CEP) - open it once (it then auto-starts every time), or close any dialog Premiere shows.", "premiere")
    print("MCP bridge is UP. Next: verify_premiere_connection" + (f", then AA.open(\"{target}\")" if target else ""))
elif cmd == "close":
    # Graceful close = exactly what clicking the window's X does (tested: Premiere and AE ignore a scripted app.quit() at
    # times, the X always worked). NEVER a force-kill (that makes the Crash Repair dialog appear on the next launch).
    # Save first (AA.saveAs / AX.saveAs). A "save changes?" prompt that appears is answered Cancel by dialogs(auto=True),
    # so nothing is ever discarded - then save to a new _V and close again.
    app = sys.argv[2] if len(sys.argv) > 2 else "premiere"
    if not running(app):
        print(f"{app} not running")
        sys.exit(0)
    if IS_MAC:
        name = os.path.splitext(os.path.basename(exe(app)))[0]
        subprocess.run(["osascript", "-e", f'tell application "{name}" to quit'], capture_output=True)
    else:
        ps = ("Add-Type -Namespace AA -Name W -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool PostMessage(System.IntPtr h, uint m, System.IntPtr w, System.IntPtr l);'; "
              f"Get-Process -Name '{PROC[app][:-4]}' | ForEach-Object {{ [void][AA.W]::PostMessage($_.MainWindowHandle, 0x0112, [IntPtr]0xF060, [IntPtr]::Zero) }}")
        subprocess.run(["powershell", "-NoProfile", "-Command", ps], capture_output=True, timeout=30)
    if wait_auto(lambda: not running(app), 60, 2.0):
        print(f"{app} closed")
    else:
        stuck(f"{app} did not close within 60 s (a dialog, or it is still saving)", app)
elif cmd == "wait-bridge":
    secs = float(sys.argv[2]) if len(sys.argv) > 2 else 120
    if not running("premiere"):
        sys.exit("Premiere is not running - aa_apps.py premiere")
    if wait(lambda: bridge_fresh(), secs, 2.0):
        print("MCP bridge is UP")
    else:
        stuck(f"no MCP bridge heartbeat in {secs:.0f} s (Premiere busy, a dialog open, or the panel not loaded)", "premiere")
elif cmd == "dialogs":
    print(dialogs(escape="--escape" in sys.argv, auto="--auto" in sys.argv))
elif cmd == "ae-new":
    path = os.path.abspath(sys.argv[2]).replace("\\", "/")
    if os.path.exists(path):
        sys.exit(f"{path} exists - never overwrite; use the next _V number")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    res, was = ae_script(f'return AX.newProject("{path}");')
    print(res)
    if not was:
        print(ae_script("return AX.quit();")[0])
        wait(lambda: not running("ae"), 90)
elif cmd == "ae-run":
    js = os.path.abspath(sys.argv[2]).replace("\\", "/")
    # never $.evalFile the job: an error inside evalFile escapes try/catch and AE shows a modal popup
    # ("Unable to execute script at line N ..."). Embed the source and eval it, so every error comes back as text.
    import json as _json
    src = open(js, encoding="utf-8").read()
    body = ("var __src = " + _json.dumps(src) + "; var __fn = " + _json.dumps(js) + ";\n"
            "try { return eval(__src); } catch (e1) {\n"
            "  if (/return/i.test(String(e1))) { try { return (new Function(__src))(); } catch (e3) { return 'ERROR in ' + __fn + ' line ' + e3.line + ': ' + String(e3); } }\n"
            "  return 'ERROR in ' + __fn + ' line ' + e1.line + ': ' + String(e1); }")
    # long builds may pass a bigger timeout explicitly; the default is STUCK_AFTER (60 s) so a dialog is noticed fast
    print(ae_script(body, timeout=float(sys.argv[3]) if len(sys.argv) > 3 else 180)[0])
elif cmd == "ae-quit":
    if not running("ae"):
        print("AE not running")
    else:
        print(ae_script("return AX.quit();")[0])
        print("exited" if wait(lambda: not running("ae"), 90) else "AE still running after 90 s - check for a dialog")
elif cmd == "wait-exit":
    app = sys.argv[2]
    secs = float(sys.argv[3]) if len(sys.argv) > 3 else 90
    ok = wait(lambda: not running(app), secs)
    print(f"{app} exited" if ok else f"{app} STILL RUNNING after {secs:.0f} s - a save dialog may be open")
    sys.exit(0 if ok else 1)
else:
    sys.exit(__doc__)
