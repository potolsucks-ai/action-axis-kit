"""Open / quit Premiere Pro and After Effects and create projects with no editor involvement.
usage: python aa_apps.py <command> [args]
  status                         which apps are running (+ exe paths found)
  bridge-autostart               make the Premiere MCP Bridge panel load with Premiere (also done by "premiere")
  premiere [<file.prproj>]       start Premiere (optionally on a project); returns once the process is up
  ae-new <file.aep>              create + save an empty AE project (starts AE if needed; AE stays open only if it was open)
  ae-run <script.jsx>            run a script in AE (Windows AfterFX.exe -r: only when this call STARTS AE; macOS: works with AE open too)
  ae-quit                        save the open AE project and quit AE
  wait-exit premiere|ae [secs]   wait until the app has fully exited (default 90 s) - before any GPU job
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


def wait(cond, secs, step=1.0):
    t0 = time.time()
    while time.time() - t0 < secs:
        if cond():
            return True
        time.sleep(step)
    return False


def ae_script(body, timeout=180):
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
    if not wait(lambda: os.path.exists(marker), timeout):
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
    args = [exe("premiere")] + ([os.path.abspath(sys.argv[2])] if len(sys.argv) > 2 else [])
    if running("premiere") and len(sys.argv) > 2:
        sys.exit("Premiere is already running - open the project through the bridge: AA.open(path)")
    if not running("premiere"):
        print(bridge_autostart())
        if IS_MAC:
            subprocess.Popen(["open", "-a", args[0]] + args[1:])
        else:
            subprocess.Popen(args, creationflags=getattr(subprocess, "DETACHED_PROCESS", 0))
        if not wait(lambda: running("premiere"), 60):
            sys.exit("Premiere did not start")
    print("premiere running - next: verify_premiere_connection (the MCP Bridge panel starts by itself)")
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
    print(ae_script(body, timeout=float(sys.argv[3]) if len(sys.argv) > 3 else 600)[0])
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
