"""macOS version of aa_dialogs.ps1: find (and safely answer) modal dialogs in Premiere Pro / After Effects that block automation.
usage:
  python3 aa_dialogs.py                 list every dialog: app, title, texts, buttons (JSON)
  python3 aa_dialogs.py --log <file>    also append what was found to a log (HANDOVER evidence)
  python3 aa_dialogs.py --answer        answer ONLY the known-safe dialogs below
Known-safe answers (nothing is ever overwritten or discarded):
  "...has been modified..." / "...changed outside..." asking to overwrite or save -> Cancel/No/Don't Save; then AA.save()
    writes a NEW _V file, so nobody's changes are lost.
  "Save changes to ...?" when WE are switching or quitting -> Cancel, then AA.save() / AA.quit() (saveAs first).
Anything else: listed, never clicked - report it to the editor.
Needs macOS Accessibility access for the app running Claude (System Settings > Privacy & Security > Accessibility):
the editor turns that on once; if it is off, this script says so instead of listing.
On Windows use aa_dialogs.ps1.
"""
import datetime
import json
import os
import re
import subprocess
import sys

LIST = r'''
set out to ""
tell application "System Events"
  repeat with p in (every process whose name contains "Premiere" or name contains "After Effects" or name contains "Media Encoder")
    set pn to name of p
    set wi to 0
    repeat with w in (every window of p)
      set wi to wi + 1
      set targets to {}
      try
        set sr to subrole of w
      on error
        set sr to ""
      end try
      set end of targets to {w, 0, sr}
      try
        set si to 0
        repeat with s in (every sheet of w)
          set si to si + 1
          set end of targets to {s, si, "AXSheet"}
        end repeat
      end try
      repeat with t in targets
        set d to item 1 of t
        set ttl to ""
        try
          set ttl to name of d as text
        end try
        set txts to ""
        try
          repeat with x in (every static text of d)
            set txts to txts & (value of x as text) & "\u001f"
          end repeat
        end try
        set btns to ""
        try
          repeat with b in (every button of d)
            set btns to btns & (name of b as text) & "\u001f"
          end repeat
        end try
        set out to out & pn & "\u001e" & wi & "\u001e" & (item 2 of t) & "\u001e" & (item 3 of t) & "\u001e" & ttl & "\u001e" & txts & "\u001e" & btns & linefeed
      end repeat
    end repeat
  end repeat
end tell
return out
'''.replace("\\u001f", '" & (ASCII character 31) & "').replace("\\u001e", '" & (ASCII character 30) & "')


def osa(script):
    r = subprocess.run(["osascript", "-e", script], capture_output=True, text=True)
    if r.returncode:
        err = r.stderr.strip()
        if "assistive" in err.lower() or "-1719" in err or "-25211" in err or "not allowed" in err.lower():
            sys.exit("macOS blocks UI access: the editor must allow the app running Claude (Claude / Terminal) in "
                     "System Settings > Privacy & Security > Accessibility, then run this again. " + err)
        sys.exit("osascript failed: " + err)
    return r.stdout


def esc(s):
    return s.replace("\\", "\\\\").replace('"', '\\"')


# --auto (= --answer) answers only the known-safe dialogs; --escape presses Escape (Cancel) on the rest;
# --shot <dir> saves a screenshot of the whole screen per run (macOS has no per-window capture without a window id)
answer = "--answer" in sys.argv or "--auto" in sys.argv
escape = "--escape" in sys.argv
shot = sys.argv[sys.argv.index("--shot") + 1] if "--shot" in sys.argv else ""
log = sys.argv[sys.argv.index("--log") + 1] if "--log" in sys.argv else ""
found = []
for line in osa(LIST).splitlines():
    parts = line.split("\x1e")
    if len(parts) < 7:
        continue
    app, wi, si, sub, title, texts, buttons = parts[:7]
    texts = [t for t in dict.fromkeys(texts.split("\x1f")) if t and t != "missing value"]
    buttons = [b for b in dict.fromkeys(buttons.split("\x1f")) if b and b != "missing value"]
    is_dialog = sub in ("AXDialog", "AXSystemDialog", "AXFloatingWindow", "AXSheet") or re.search(
        r"save|modified|changed|warning|error|alert", title + " " + " ".join(texts), re.I)
    if not is_dialog or not (texts or buttons):
        continue  # main editing windows
    found.append({"app": app, "window": int(wi), "sheet": int(si), "title": title, "texts": " | ".join(texts),
                  "buttons": " | ".join(buttons), "_buttons": buttons})

out = []
for f in found:
    action = "none"
    if answer:
        txt = f["title"] + " " + f["texts"]
        safe = None
        if re.search(r"Crash Repair|detected a crash", txt, re.I):
            safe = ("Continue",)   # start normally - never Safe Mode / Reset Preferences / Manage Plugins
        elif re.search(r"has been modified|been changed|modified outside|changed outside|newer version|modified by another", txt, re.I):
            safe = ("Cancel", "No", "Don't Save", "Don’t Save")
        elif re.search(r"Save changes|save the changes|Do you want to save", txt, re.I):
            safe = ("Cancel",)
        if safe:
            btn = next((b for b in f["_buttons"] if b in safe), None)
            if btn:
                tgt = f'window {f["window"]} of process "{esc(f["app"])}"'
                if f["sheet"]:
                    tgt = f'sheet {f["sheet"]} of ' + tgt
                osa(f'tell application "System Events" to click button "{esc(btn)}" of {tgt}')
                action = f"clicked '{btn}'" + ("" if btn == "Continue" else " -> now run AA.save() (new _V file)")
            else:
                action = f"no safe button found ({'/'.join(safe)}) - tell the editor"
        else:
            action = "unknown dialog - not clicked, tell the editor"
    if escape and not action.startswith("clicked"):
        tgt = f'process "{esc(f["app"])}"'
        osa(f'tell application "System Events"\n set frontmost of {tgt} to true\n key code 53\nend tell')
        action = "pressed Escape (Cancel)"
    out.append({k: v for k, v in f.items() if not k.startswith("_")} | {"action": action})

if shot and out:
    os.makedirs(shot, exist_ok=True)
    png = os.path.join(shot, "dialogs_screen.png")
    subprocess.run(["screencapture", "-x", png], capture_output=True)
    for o in out:
        o["screenshot"] = png
js = json.dumps(out, ensure_ascii=False, indent=1)
if log:
    with open(log, "a", encoding="utf-8") as fh:
        fh.write(f"\n## dialogs {datetime.datetime.now().isoformat(timespec='seconds')}\n{js}\n")
print(js)
