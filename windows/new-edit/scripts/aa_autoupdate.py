"""Action Axis kit auto-update (editor PCs): keeps this PC on the newest kit from GitHub, with no clicks.

usage:
  python aa_autoupdate.py run [--quiet]          check GitHub; if the kit is newer, pull it and install it (silent; pip only if requirements changed)
  python aa_autoupdate.py status                 installed version, last check, last update, schedule on/off
  python aa_autoupdate.py install-schedule [--repo <ActionAxisKit folder>]   check once a day + at log-on (and /new-edit checks at its start)
  python aa_autoupdate.py uninstall-schedule

The kit lives in a git clone (default ~/ActionAxisKit, set by update.ps1 / update.sh -> ~/.claude/action-axis.json "kit_repo").
It never touches the editor's projects. A pull that git refuses (local edits in the kit folder) is logged and nothing is changed.
Log: ~/.claude/action-axis-update.log   State: ~/.claude/action-axis-update.json
"""
import datetime
import json
import os
import subprocess
import sys
import time

HOME = os.path.expanduser("~")
CFG = os.path.join(HOME, ".claude", "action-axis.json")
STATE = os.path.join(HOME, ".claude", "action-axis-update.json")
LOG = os.path.join(HOME, ".claude", "action-axis-update.log")
LOCK = os.path.join(HOME, ".claude", "action-axis-update.lock")
TASK = "ActionAxisKitUpdate"
LABEL = "com.actionaxis.kitupdate"
NOWIN = 0x08000000 if os.name == "nt" else 0   # CREATE_NO_WINDOW: no console flashes on Windows
QUIET = "--quiet" in sys.argv

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass


def jload(p, d=None):
    try:
        with open(p, encoding="utf-8-sig") as f:   # -sig: Windows PowerShell 5.1 writes UTF-8 files with a BOM
            return json.load(f)
    except Exception:  # noqa: BLE001
        return d


def jsave(p, data):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)


def say(msg):
    line = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S ") + msg
    try:
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(line + "\n")
        if os.path.getsize(LOG) > 400_000:   # keep the log small
            with open(LOG, encoding="utf-8") as f:
                tail = f.readlines()[-800:]
            with open(LOG, "w", encoding="utf-8") as f:
                f.writelines(tail)
    except Exception:  # noqa: BLE001
        pass
    if not QUIET:
        print(msg)


def repo_dir():
    r = (jload(CFG, {}) or {}).get("kit_repo") or os.path.join(HOME, "ActionAxisKit")
    return r if os.path.isdir(os.path.join(r, ".git")) else None


def git(repo, *args, timeout=120):
    env = dict(os.environ, GIT_TERMINAL_PROMPT="0", GCM_INTERACTIVE="never")   # never wait for a password prompt
    p = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, encoding="utf-8", errors="replace",
                       timeout=timeout, env=env, creationflags=NOWIN)
    return p.returncode, (p.stdout or "").strip(), (p.stderr or "").strip()


def version(repo):
    try:
        with open(os.path.join(repo, "VERSION.txt"), encoding="utf-8") as f:
            return f.read().strip()
    except Exception:  # noqa: BLE001
        return "?"


def take_lock():
    try:
        if os.path.exists(LOCK) and time.time() - os.path.getmtime(LOCK) < 1800:
            return False
        with open(LOCK, "w") as f:
            f.write(str(os.getpid()))
        return True
    except Exception:  # noqa: BLE001
        return True


def run():
    repo = repo_dir()
    st = jload(STATE, {}) or {}
    st["last_check"] = datetime.datetime.now().isoformat(timespec="seconds")
    if not repo:
        say("no kit clone found (~/ActionAxisKit) - this PC was installed from a zip; install once from the GitHub link to get auto-updates")
        jsave(STATE, st)
        return 0
    if not take_lock():
        say("another update is running - skipped")
        return 0
    try:
        rc, _, err = git(repo, "fetch", "--quiet", "origin")
        if rc != 0:
            st["last_error"] = "fetch: " + err[:300]
            jsave(STATE, st)
            say("could not reach GitHub (offline or not signed in): " + err[:200])
            return 1
        _, head, _ = git(repo, "rev-parse", "HEAD")
        _, up, _ = git(repo, "rev-parse", "@{u}")
        if not up or head == up:
            st["version"] = version(repo)
            st.pop("last_error", None)
            jsave(STATE, st)
            say(f"kit up to date ({st['version']})")
            return 0
        _, changed, _ = git(repo, "diff", "--name-only", "HEAD", "@{u}")
        rc, _, err = git(repo, "pull", "--ff-only", "--quiet")
        if rc != 0:
            st["last_error"] = "pull: " + err[:300]
            jsave(STATE, st)
            say("git refused the update (files changed by hand in the kit folder?): " + err[:300])
            return 1
        files = changed.splitlines()
        mine = "mac/" if sys.platform == "darwin" else "windows/"
        need_pip = any(f.startswith(mine) and "requirements" in f for f in files)
        if sys.platform == "darwin":
            cmd = ["bash", os.path.join(repo, "update.sh")]
            env = dict(os.environ, **({} if need_pip else {"SKIP_PIP": "1"}))
        else:
            cmd = ["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", os.path.join(repo, "update.ps1")] + ([] if need_pip else ["-SkipPip"])
            env = dict(os.environ)
        env["AA_AUTOUPDATE"] = "1"
        p = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=3600, env=env,
                           creationflags=NOWIN, stdin=subprocess.DEVNULL)
        tail = "\n".join((p.stdout or "").splitlines()[-6:] + (p.stderr or "").splitlines()[-4:])
        st["version"] = version(repo)
        if p.returncode != 0:
            st["last_error"] = "install: " + tail[-400:]
            jsave(STATE, st)
            say(f"pulled {st['version']} but the installer failed:\n{tail}")
            return 1
        st["updated_at"] = datetime.datetime.now().isoformat(timespec="seconds")
        st.pop("last_error", None)
        jsave(STATE, st)
        say(f"UPDATED to {st['version']} ({len(files)} files{', Python packages too' if need_pip else ''})")
        return 0
    finally:
        try:
            os.remove(LOCK)
        except Exception:  # noqa: BLE001
            pass


def pyw():
    if os.name == "nt":
        w = os.path.join(os.path.dirname(sys.executable), "pythonw.exe")
        return w if os.path.exists(w) else sys.executable
    return sys.executable


def install_schedule():
    if "--repo" in sys.argv:
        cfg = jload(CFG)
        if cfg is None and os.path.exists(CFG):   # never overwrite settings we cannot read (cache folder, client kits)
            print("cannot read " + CFG + " - nothing changed")
            return 1
        cfg = cfg or {}
        cfg["kit_repo"] = os.path.abspath(sys.argv[sys.argv.index("--repo") + 1])
        jsave(CFG, cfg)
    me = os.path.abspath(__file__)
    if sys.platform == "darwin":
        plist = os.path.join(HOME, "Library", "LaunchAgents", LABEL + ".plist")
        os.makedirs(os.path.dirname(plist), exist_ok=True)
        with open(plist, "w", encoding="utf-8") as f:
            f.write(f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>{LABEL}</string>
<key>ProgramArguments</key><array><string>{sys.executable}</string><string>{me}</string><string>run</string><string>--quiet</string></array>
<key>StartInterval</key><integer>86400</integer>
<key>RunAtLoad</key><true/>
<key>EnvironmentVariables</key><dict><key>PATH</key><string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin</string></dict>
</dict></plist>
""")
        subprocess.run(["launchctl", "unload", plist], capture_output=True)
        r = subprocess.run(["launchctl", "load", plist], capture_output=True, text=True)
        print("auto-update on: once a day + at log-in" if r.returncode == 0 else "launchctl failed: " + r.stderr)
        return r.returncode
    tr = f'"{pyw()}" "{me}" run --quiet'
    r = subprocess.run(["schtasks", "/Create", "/F", "/TN", TASK, "/SC", "DAILY", "/ST", "10:00", "/TR", tr],
                       capture_output=True, text=True)
    r2 = subprocess.run(["schtasks", "/Create", "/F", "/TN", TASK + "AtLogon", "/SC", "ONLOGON", "/TR", tr], capture_output=True, text=True)
    ok = r.returncode == 0
    print(("auto-update on: once a day (10:00)" + (" + at log-on" if r2.returncode == 0 else "")) if ok else "schtasks failed: " + (r.stderr or r.stdout))
    return 0 if ok else 1


def uninstall_schedule():
    if sys.platform == "darwin":
        plist = os.path.join(HOME, "Library", "LaunchAgents", LABEL + ".plist")
        subprocess.run(["launchctl", "unload", plist], capture_output=True)
        if os.path.exists(plist):
            os.remove(plist)
    else:
        for t in (TASK, TASK + "AtLogon"):
            subprocess.run(["schtasks", "/Delete", "/F", "/TN", t], capture_output=True)
    print("auto-update off")
    return 0


def status():
    repo = repo_dir()
    st = jload(STATE, {}) or {}
    if sys.platform == "darwin":
        on = os.path.exists(os.path.join(HOME, "Library", "LaunchAgents", LABEL + ".plist"))
    else:
        on = subprocess.run(["schtasks", "/Query", "/TN", TASK], capture_output=True).returncode == 0
    print(f"kit folder: {repo or 'none (zip install - no auto-update)'}")
    print(f"installed version: {version(repo) if repo else '?'}")
    print(f"last check: {st.get('last_check', 'never')} | last update: {st.get('updated_at', 'never')} | auto-update: {'ON' if on else 'OFF'}")
    if st.get("last_error"):
        print("LAST ERROR: " + st["last_error"])
    return 0


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "run"
    fn = {"run": run, "status": status, "install-schedule": install_schedule, "uninstall-schedule": uninstall_schedule}.get(cmd)
    if not fn:
        sys.exit(__doc__)
    sys.exit(fn())
