"""Action Axis silent Slack status watcher - the EDITOR's own automation, not Claude.

One Slack message per project, posted from the editor's own Slack account (user token, xoxp-, scope chat:write
only) into their status channel. The first report of a project posts the message once (chat.postMessage); every
later phase edits that same message (chat.update - edits never notify anyone). The message is a running timeline:

    🎬 <Client> – <Project> · now: <status> · <newest .prproj>
    ────────────
    30 Nov 14:05  ✅ Phase 2 A-roll QC · 18/18 checks pass ...      <- newest first, old lines are kept
    30 Nov 13:10  ✅ Phase 1 A-roll cut · 212 clips, 14:32 min ...

Status emojis: ▶️ started, ✅ phase done, 🟡 NEED YOU, 🔴 STUCK, 🏁 finished.
Sources per project: <project>/_axis/reports/*.md (phase<N>.md, preflight.md, export_qc.md), _axis/HANDOVER.md
(STUCK / NEED YOU / "waiting for ..." markers) and _axis/project.json ("name", "client_kit", "viewz_client",
"slack": false = opt out). The message id is kept in <project>/_axis/slack.json.

SILENT: no @mentions, <!here>, <!channel>, <@U..> ever (stripped and escaped), unfurl off, parse none.

Usage (run in a TERMINAL, never paste the token into Claude):
    python aa_status.py setup                 store the token (OS keychain) + channel
    python aa_status.py watch <project|root>  watch a project (folder with _axis/project.json), or a root folder
                                              whose projects are found automatically (rescanned every 10 min)
    python aa_status.py unwatch <project|root>
    python aa_status.py tick [--dry-run]      one pass: post/update what changed, exit (the scheduler runs this)
    python aa_status.py status                show config, watched projects, pending updates
    python aa_status.py check                 test the token with auth.test (posts nothing)
    python aa_status.py install-schedule [--print-only] [--platform win|mac]   run tick once a minute
    python aa_status.py uninstall-schedule [--print-only] [--platform win|mac]
    python aa_status.py forget-token          remove the token from the OS keychain

Files: ~/.claude/action-axis-status.json (channel + watched list, NEVER the token),
       ~/.claude/action-axis-status-state.json (file mtimes, pending retries), ~/.claude/action-axis-status.log.
Env AA_STATUS_HOME overrides the ~/.claude folder (tests).
Needs: Python 3.8+, stdlib + `keyring` (only imported when Slack is actually called or in setup).
Network errors never crash a tick: the update stays pending and is retried on the next tick.
"""
import json
import os
import re
import sys
import time

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

SERVICE = "action-axis-slack"
KEY_USER = "user-token"
TASK_NAME = "ActionAxisStatus"
LAUNCHD_LABEL = "com.actionaxis.status"
HOME = os.environ.get("AA_STATUS_HOME") or os.path.join(os.path.expanduser("~"), ".claude")
CONFIG = os.path.join(HOME, "action-axis-status.json")
STATE = os.path.join(HOME, "action-axis-status-state.json")
LOG = os.path.join(HOME, "action-axis-status.log")
LOCK = os.path.join(HOME, "action-axis-status.lock")
MAX_TEXT = 35000          # Slack's hard limit is 40000; collapse the oldest lines past this
SUMMARY_MAX = 140
SETTLE_S = 3              # a report written in the last 3 s is read on the next tick (still being written)
ROOT_RESCAN_S = 600
HTTP_TIMEOUT = 8
SEP = "──────────────"
PHASES = {1: "A-roll cut", 2: "A-roll QC", 3: "Hook", 4: "Body animations", 5: "SFX + final QC", 6: "Export QC"}
E_START, E_DONE, E_NEED, E_STUCK, E_FIN = "▶️", "✅", "🟡", "🔴", "🏁"
SKIP_PRPROJ_DIRS = {"adobe premiere pro auto-save", "_axis", "backups", "backup", "_cache", "node_modules",
                    "adobe premiere pro audio previews", "adobe premiere pro video previews"}


# ---------------------------------------------------------------- small io helpers
def load_json(path, default=None):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def save_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    os.replace(tmp, path)


def log(msg):
    try:
        os.makedirs(HOME, exist_ok=True)
        if os.path.exists(LOG) and os.path.getsize(LOG) > 256_000:
            os.replace(LOG, LOG + ".1")
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + msg + "\n")
    except Exception:
        pass


def norm(p):
    return os.path.abspath(os.path.expanduser(p))


def axis(project):
    return os.path.join(project, "_axis")


# ---------------------------------------------------------------- silence: strip every possible ping
_MENTION = re.compile(r"<\s*[!@#][^>]*>")             # <!here> <!channel> <!subteam^..> <@U123> <#C123>
_AT_WORD = re.compile(r"@(?=[A-Za-z0-9_.\-])")        # @here @channel @everyone @name -> @<zero width space>name


def sanitize(text):
    text = _MENTION.sub("", text)
    text = _AT_WORD.sub("@​", text)
    # escape Slack control characters so nothing can form a <...> control sequence
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def is_silent(text):
    return not re.search(r"<\s*[!@#]", text) and not re.search(r"@(here|channel|everyone)\b", text, re.I)


# ---------------------------------------------------------------- report parsing
_MD = re.compile(r"(\*\*|__|`|~~)")
_BULLET = re.compile(r"^\s*(?:[-*+•]|\d+[.)])\s+")
_CHECK = re.compile(r"^\[[ x!]\]\s*", re.I)
RX_STUCK = re.compile(r"\bSTUCK\b|🔴")
RX_NEED = re.compile(r"\bNEED YOU\b|🟡")
RX_WAIT = re.compile(r"waiting (?:for|on) (?:the )?(?:approval|editor|export|you|mockup)", re.I)


def clean_line(line):
    line = _BULLET.sub("", line.strip())
    line = _CHECK.sub("", line)
    line = _MD.sub("", _MENTION.sub("", line)).strip()
    return re.sub(r"\s+", " ", line)


def short_status(emo, line):
    tag = "STUCK" if emo == E_STUCK else "NEED YOU"
    rest = re.sub(r"^(?:STUCK|NEED YOU)\s*[:\-–]?\s*", "", line, flags=re.I) or line
    return tag + " – " + clip(rest, 60)


def clip(s, n=SUMMARY_MAX):
    return s if len(s) <= n else s[: n - 1].rstrip(" ,;:-") + "…"


def summarize(text):
    """First meaningful line, or the first bullets joined, max ~140 chars."""
    lines = [l for l in text.splitlines()]
    body = []
    for l in lines:
        s = l.strip()
        if not s or s.startswith("#") or set(s) <= set("-=_*|: "):
            continue
        body.append((bool(_BULLET.match(l)), clean_line(l)))
    body = [(b, s) for b, s in body if s]
    if not body:
        return ""
    first_b, first = body[0]
    if not first_b or len(first) >= 70:
        return clip(first)
    out = first
    for b, s in body[1:4]:
        if not b or len(out) + 2 + len(s) > SUMMARY_MAX:
            break
        out += "; " + s
    return clip(out)


def marker(text):
    """(emoji, line) for a STUCK / NEED YOU marker in the text, else None."""
    for rx, emo in ((RX_STUCK, E_STUCK), (RX_NEED, E_NEED), (RX_WAIT, E_NEED)):
        for l in text.splitlines():
            if rx.search(l):
                return emo, clip(clean_line(l.lstrip("# ")))
    return None


def report_label(fname):
    base = os.path.splitext(fname)[0].lower()
    m = re.match(r"phase[_ -]?(\d+)", base)
    if m:
        n = int(m.group(1))
        return n, ("Phase %d %s" % (n, PHASES.get(n, ""))).rstrip()
    if base == "preflight":
        return 0, "Preflight"
    if base in ("export_qc", "exportqc", "export-qc"):
        return 6, "Export QC"
    return None, base.replace("_", " ").capitalize()


def read_text(path):
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as f:
            return f.read(200_000)
    except Exception:
        return ""


def entry_for_report(path, fname, seen_before):
    text = read_text(path)
    n, label = report_label(fname)
    if seen_before:
        label += " (updated)"
    mk = marker(text)
    if mk:
        emo, line = mk
        short = short_status(emo, line)
        return {"e": emo, "text": label + " · " + line, "short": short}
    summ = summarize(text)
    if n == 0:
        emo, short = E_START, "started"
    elif n == 6:
        emo, short = E_FIN, "finished"
    else:
        emo, short = E_DONE, (label.split(" (")[0] + " done")
    return {"e": emo, "text": label + (" · " + summ if summ else ""), "short": short}


# ---------------------------------------------------------------- project scanning (cheap path)
def fingerprint(project):
    """{relative name: [mtime, size]} of the files that matter. One scandir + three stats."""
    fp = {}
    a = axis(project)
    rep = os.path.join(a, "reports")
    try:
        with os.scandir(rep) as it:
            for e in it:
                if e.name.lower().endswith(".md") and e.is_file():
                    st = e.stat()
                    fp["reports/" + e.name] = [round(st.st_mtime, 3), st.st_size]
    except OSError:
        pass
    for name in ("HANDOVER.md", "project.json"):
        try:
            st = os.stat(os.path.join(a, name))
            fp[name] = [round(st.st_mtime, 3), st.st_size]
        except OSError:
            pass
    return fp


def newest_prproj(project, depth=2):
    best = (0, "")
    stack = [(project, 0)]
    while stack:
        d, lvl = stack.pop()
        try:
            with os.scandir(d) as it:
                for e in it:
                    try:
                        if e.is_dir(follow_symlinks=False):
                            if lvl < depth and e.name.lower() not in SKIP_PRPROJ_DIRS and not e.name.startswith("."):
                                stack.append((e.path, lvl + 1))
                        elif e.name.lower().endswith(".prproj"):
                            m = e.stat().st_mtime
                            if m > best[0]:
                                best = (m, e.name)
                    except OSError:
                        pass
        except OSError:
            pass
    return best[1]


def find_projects(root, depth=3):
    out = []
    stack = [(root, 0)]
    while stack:
        d, lvl = stack.pop()
        if os.path.isfile(os.path.join(d, "_axis", "project.json")):
            out.append(norm(d))
            continue
        if lvl >= depth:
            continue
        try:
            with os.scandir(d) as it:
                for e in it:
                    if e.is_dir(follow_symlinks=False) and not e.name.startswith((".", "$")) \
                            and e.name.lower() not in SKIP_PRPROJ_DIRS:
                        stack.append((e.path, lvl + 1))
        except OSError:
            pass
    return out


# ---------------------------------------------------------------- message rendering
def stamp(t):
    return time.strftime("%d %b %H:%M", time.localtime(t))


def render(meta, timeline):
    """Header + separator + one line per update, newest first; collapse the oldest past MAX_TEXT."""
    pj = meta.get("project_json") or {}
    name = str(pj.get("name") or meta.get("folder") or "Project")
    client = str(pj.get("client") or pj.get("client_kit") or pj.get("viewz_client") or "").strip()
    now = timeline[-1] if timeline else {"e": E_START, "short": "started"}
    head = "🎬 " + ((client + " – ") if client else "") + name + " · now: " + now["e"] + " " + now["short"]
    if meta.get("prproj"):
        head += " · " + meta["prproj"]
    lines = ["%s  %s %s" % (stamp(x["t"]), x["e"], x["text"]) for x in reversed(timeline)]
    head = sanitize(head)
    lines = [sanitize(l) for l in lines]
    text = head + "\n" + SEP + "\n" + "\n".join(lines)
    if len(text) > MAX_TEXT:
        keep, size = [], len(head) + len(SEP) + 80
        for l in lines:
            if size + len(l) + 1 > MAX_TEXT:
                break
            keep.append(l)
            size += len(l) + 1
        hidden = len(lines) - len(keep)
        text = head + "\n" + SEP + "\n" + "\n".join(keep) + "\n… %d older update%s" % (hidden, "" if hidden == 1 else "s")
    return text


# ---------------------------------------------------------------- Slack HTTP (the only network code)
class SlackError(Exception):
    def __init__(self, error, retry_after=0, fatal=False):
        Exception.__init__(self, error)
        self.error, self.retry_after, self.fatal = error, retry_after, fatal


FATAL = {"invalid_auth", "not_authed", "account_inactive", "token_revoked", "token_expired", "missing_scope",
         "channel_not_found", "not_in_channel", "is_archived", "restricted_action", "no_permission"}


def get_token():
    try:
        import keyring
        return keyring.get_password(SERVICE, KEY_USER)
    except Exception as e:
        log("keyring unavailable: %s" % e)
        return None


def http_post(method, payload, token):
    """POST https://slack.com/api/<method> with a JSON body; returns the decoded JSON. Tests monkeypatch this."""
    import ssl
    import urllib.error
    import urllib.request
    ctx = None
    try:
        import certifi
        ctx = ssl.create_default_context(cafile=certifi.where())
    except Exception:
        ctx = ssl.create_default_context()
    req = urllib.request.Request("https://slack.com/api/" + method, data=json.dumps(payload).encode("utf-8"),
                                 headers={"Content-Type": "application/json; charset=utf-8",
                                          "Authorization": "Bearer " + token}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=HTTP_TIMEOUT, context=ctx) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        if e.code == 429:
            raise SlackError("ratelimited", int(e.headers.get("Retry-After") or 60))
        raise SlackError("http_%d" % e.code)


def slack_call(method, payload, token):
    try:
        res = http_post(method, payload, token)
    except SlackError:
        raise
    except Exception as e:                      # URLError, timeout, ssl, DNS... -> retry next tick
        raise SlackError("network: %s" % (getattr(e, "reason", None) or e))
    if not isinstance(res, dict) or not res.get("ok"):
        err = (res or {}).get("error", "unknown_error") if isinstance(res, dict) else "bad_response"
        raise SlackError(err, fatal=err in FATAL)
    return res


def message_payload(channel, text, ts=None):
    assert is_silent(text), "refusing to send a message that could ping someone"
    p = {"channel": channel, "text": text, "mrkdwn": True, "parse": "none", "link_names": False,
         "unfurl_links": False, "unfurl_media": False}
    if ts:
        p["ts"] = ts
    return p


# ---------------------------------------------------------------- one project
def process(project, prev_fp, fp, ctx):
    """Turn changed files into timeline lines (saved to slack.json at once), then post/update.
    Returns (ok, retry_after). ok=False keeps the project pending for the next tick."""
    a = axis(project)
    sj_path = os.path.join(a, "slack.json")
    sj = load_json(sj_path, {}) or {}
    timeline = sj.get("timeline") or []
    pj = load_json(os.path.join(a, "project.json"), {}) or {}
    changed = False
    now = time.time()

    # reports, oldest first so the newest ends on top
    reps = sorted((v[0], k) for k, v in fp.items() if k.startswith("reports/") and prev_fp.get(k) != v)
    for mtime, key in reps:
        fname = key.split("/", 1)[1]
        e = entry_for_report(os.path.join(a, "reports", fname), fname, key in prev_fp or key in sj.get("seen", []))
        e["t"] = mtime
        e["src"] = fname
        timeline.append(e)
        sj.setdefault("seen", [])
        if key not in sj["seen"]:
            sj["seen"].append(key)
        changed = True

    # HANDOVER markers (only when the marker itself changes)
    if "HANDOVER.md" in fp and prev_fp.get("HANDOVER.md") != fp["HANDOVER.md"]:
        mk = marker(read_text(os.path.join(a, "HANDOVER.md")))
        sig = list(mk) if mk else None
        if sig != sj.get("handover_marker"):
            sj["handover_marker"] = sig
            if mk:
                emo, line = mk
                short = short_status(emo, line)
                timeline.append({"e": emo, "text": "HANDOVER · " + line, "short": short,
                                 "t": fp["HANDOVER.md"][0], "src": "HANDOVER.md"})
                changed = True

    if not timeline:
        return True, 0                           # no report yet: nothing to post
    sj["timeline"] = timeline
    if changed and not ctx["dry_run"]:
        save_json(sj_path, sj)                   # lines are never lost, even if Slack is down

    meta = {"project_json": pj, "folder": os.path.basename(project.rstrip("\\/")), "prproj": newest_prproj(project)}
    text = render(meta, timeline)
    if text == sj.get("sent_text") and sj.get("ts"):
        return True, 0
    if pj.get("slack") is False:
        return True, 0                           # opted out: keep the timeline locally, send nothing

    channel = sj.get("channel") or ctx["channel"]
    if sj.get("ts"):
        method, payload = "chat.update", message_payload(sj["channel"], text, sj["ts"])
    else:
        method, payload = "chat.postMessage", message_payload(channel, text)

    if ctx["dry_run"]:
        print("--- DRY RUN %s  (%s)" % (method, project))
        print(json.dumps(payload, ensure_ascii=False, indent=1))
        return True, 0
    try:
        if ctx["token"] is None:
            ctx["token"] = get_token() or ""
        if not ctx["token"]:
            raise SlackError("no token in the keychain - run: python aa_status.py setup", fatal=True)
        try:
            res = slack_call(method, payload, ctx["token"])
        except SlackError as e:
            if method == "chat.update" and e.error in ("message_not_found", "cant_update_message", "edit_window_closed"):
                log("%s: old message gone (%s) - posting a new one" % (project, e.error))
                method, payload = "chat.postMessage", message_payload(channel, text)
                res = slack_call(method, payload, ctx["token"])
            else:
                raise
    except SlackError as e:
        log("%s %s failed: %s (pending, retry next tick)" % (method, project, e.error))
        if not ctx["quiet"]:
            print("pending  %s  %s failed: %s" % (project, method, e.error))
        return False, e.retry_after
    if method == "chat.postMessage":
        sj["channel"], sj["ts"] = res.get("channel") or channel, res.get("ts")
    sj["sent_text"] = text
    sj["sent_at"] = now
    save_json(sj_path, sj)
    if not ctx["quiet"]:
        print("%s  %s" % ("posted " if method == "chat.postMessage" else "updated", project))
    return True, 0


# ---------------------------------------------------------------- commands
def cfg_load():
    c = load_json(CONFIG, {}) or {}
    c.setdefault("projects", [])
    c.setdefault("roots", [])
    return c


def acquire_lock():
    try:
        if os.path.exists(LOCK) and time.time() - os.path.getmtime(LOCK) > 300:
            os.remove(LOCK)                       # stale lock from a crashed run
        fd = os.open(LOCK, os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        os.write(fd, str(os.getpid()).encode())
        os.close(fd)
        return True
    except OSError:
        return False


def cmd_tick(args):
    dry = "--dry-run" in args
    quiet = "--quiet" in args
    cfg = cfg_load()
    if not cfg.get("channel") and not dry:
        return 0                                  # not set up yet: do nothing, silently
    if not dry and not acquire_lock():
        return 0                                  # another tick is still running
    try:
        state = load_json(STATE, {}) or {}
        files = state.setdefault("files", {})
        pending = state.setdefault("pending", {})
        projects = list(cfg["projects"])
        # automatic registration: projects under watched roots (rescanned every 10 min)
        if cfg["roots"] and time.time() - state.get("roots_scanned", 0) > ROOT_RESCAN_S:
            for r in cfg["roots"]:
                for p in find_projects(r):
                    if p not in projects:
                        projects.append(p)
            state["root_projects"] = [p for p in projects if p not in cfg["projects"]]
            state["roots_scanned"] = time.time()
        else:
            projects += [p for p in state.get("root_projects", []) if p not in projects]

        ctx = {"channel": cfg.get("channel", "#dry-run"), "dry_run": dry, "quiet": quiet, "token": None}
        now = time.time()
        dirty = False
        for p in projects:
            if not os.path.isfile(os.path.join(p, "_axis", "project.json")):
                continue                          # drive unplugged / not a project (yet)
            fp = fingerprint(p)
            if any(now - v[0] < SETTLE_S for v in fp.values()):
                continue                          # something is being written right now: next tick
            prev = files.get(p, {})
            pend = pending.get(p)
            if fp == prev and not pend:
                continue
            if pend and pend.get("next", 0) > now and fp == prev:
                continue                          # rate limited: wait as told
            ok, retry_after = process(p, prev, fp, ctx)
            if dry:
                continue
            files[p] = fp                         # timeline lines are already saved in slack.json
            if ok:
                pending.pop(p, None)
            else:
                pending[p] = {"since": (pend or {}).get("since", now), "next": now + retry_after}
            dirty = True
        if dirty and not dry:
            save_json(STATE, state)
    except Exception as e:                        # never crash the scheduler
        log("tick error: %r" % e)
        if not quiet:
            print("tick error: %r" % e)
    finally:
        if not dry:
            try:
                os.remove(LOCK)
            except OSError:
                pass
    return 0


def cmd_watch(args, add=True):
    if not args:
        print("usage: aa_status.py %s <project folder | root folder>" % ("watch" if add else "unwatch"))
        return 2
    p = norm(args[0])
    cfg = cfg_load()
    is_project = os.path.isfile(os.path.join(p, "_axis", "project.json"))
    key = "projects" if is_project or not add and p in cfg["projects"] else "roots"
    if add:
        if not os.path.isdir(p):
            print("not a folder: %s" % p)
            return 2
        if p not in cfg[key]:
            cfg[key].append(p)
        print("watching %s: %s" % ("project" if key == "projects" else "root (projects inside are found automatically)", p))
    else:
        removed = False
        for k in ("projects", "roots"):
            if p in cfg[k]:
                cfg[k].remove(p)
                removed = True
        st = load_json(STATE, {}) or {}
        for k in ("files", "pending"):
            st.get(k, {}).pop(p, None)
        if p in st.get("root_projects", []):
            st["root_projects"].remove(p)
        if os.path.exists(STATE):
            save_json(STATE, st)
        print(("unwatched " if removed else "was not watched: ") + p)
    st = load_json(STATE, {}) or {}
    st["roots_scanned"] = 0                       # rescan roots on the next tick
    if os.path.exists(STATE) or add:
        save_json(STATE, st)
    save_json(CONFIG, cfg)
    return 0


def keyring_backend():
    try:
        import keyring
        kr = keyring.get_keyring()
        name = type(kr).__module__ + "." + type(kr).__name__
        if "fail" in name.lower() or "null" in name.lower() or "plaintext" in name.lower() or getattr(kr, "priority", 1) <= 0:
            return None, name
        return keyring, name
    except Exception as e:
        return None, "keyring not installed (%s)" % e


RX_TOKEN = re.compile(r"^xoxp-[A-Za-z0-9-]{20,}$")
RX_CHANNEL_ID = re.compile(r"^[CGD][A-Z0-9]{6,}$")
RX_CHANNEL_NAME = re.compile(r"^#?[a-z0-9][a-z0-9_\-]{0,79}$")


def cmd_setup(args):
    import getpass
    kr, name = keyring_backend()
    if kr is None:
        print("No secure OS keychain available: %s" % name)
        print("Install it with:  python -m pip install keyring   (Windows Credential Manager / macOS Keychain).")
        print("Stopping - the token is never stored in plain text.")
        return 1
    print("Action Axis status watcher setup (secure store: %s)" % name)
    print("Paste your Slack User OAuth Token (starts with xoxp-). Input is hidden. Never paste it into Claude.")
    tok = getpass.getpass("Token: ").strip()
    if not RX_TOKEN.match(tok):
        print("That is not a user token (must start with xoxp-). Bot tokens (xoxb-) post as the app, not as you.")
        return 1
    ch = input("Status channel name (e.g. #editor-status) or channel ID (e.g. C0123ABCD): ").strip()
    if not (RX_CHANNEL_ID.match(ch) or RX_CHANNEL_NAME.match(ch.lower())):
        print("That does not look like a channel name or ID.")
        return 1
    if not RX_CHANNEL_ID.match(ch):
        ch = "#" + ch.lstrip("#").lower()
    try:
        kr.set_password(SERVICE, KEY_USER, tok)
    except Exception as e:
        print("Could not store the token in the keychain: %s - nothing saved." % e)
        return 1
    cfg = cfg_load()
    cfg["channel"] = ch
    save_json(CONFIG, cfg)
    print("Saved. Token -> OS keychain (service '%s'); channel %s -> %s" % (SERVICE, ch, CONFIG))
    print("Next: python aa_status.py check   then   python aa_status.py install-schedule")
    return 0


def cmd_check(args):
    tok = get_token()
    if not tok:
        print("No token stored - run: python aa_status.py setup")
        return 1
    try:
        r = slack_call("auth.test", {}, tok)
        print("Token OK: user %s in workspace %s (nothing was posted)" % (r.get("user"), r.get("team")))
        return 0
    except SlackError as e:
        print("Token check failed: %s" % e.error)
        return 1


def cmd_forget(args):
    kr, name = keyring_backend()
    if kr is None:
        print("No keychain available: %s" % name)
        return 1
    try:
        kr.delete_password(SERVICE, KEY_USER)
        print("Token removed from the keychain. Also revoke the app in Slack if you no longer want it.")
    except Exception:
        print("No token was stored.")
    return 0


def cmd_status(args):
    cfg = cfg_load()
    st = load_json(STATE, {}) or {}
    print("config   %s" % CONFIG)
    print("channel  %s" % (cfg.get("channel") or "(not set - run setup)"))
    kr, name = keyring_backend()
    has = bool(kr and get_token())
    print("token    %s" % ("stored in %s" % name if has else "NOT stored (%s)" % name))
    for p in cfg["projects"]:
        print("project  %s%s" % (p, "  [PENDING]" if p in st.get("pending", {}) else ""))
    for r in cfg["roots"]:
        print("root     %s" % r)
    for p in st.get("root_projects", []):
        print("  found  %s%s" % (p, "  [PENDING]" if p in st.get("pending", {}) else ""))
    return 0


def _plat(args):
    if "--platform" in args:
        i = args.index("--platform")
        return args[i + 1] if i + 1 < len(args) else ""
    return "win" if os.name == "nt" else ("mac" if sys.platform == "darwin" else "other")


def _pythonw():
    exe = sys.executable
    if os.name == "nt":
        cand = os.path.join(os.path.dirname(exe), "pythonw.exe")
        if os.path.exists(cand):
            return cand
    return exe


def launchd_plist():
    from xml.sax.saxutils import escape
    script = os.path.abspath(__file__)
    logp = os.path.join(os.path.expanduser("~"), ".claude", "action-axis-status.launchd.log")
    args = "".join("\n    <string>%s</string>" % escape(a) for a in (sys.executable, script, "tick", "--quiet"))
    return """<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>%s</string>
  <key>ProgramArguments</key>
  <array>%s
  </array>
  <key>StartInterval</key>
  <integer>60</integer>
  <key>RunAtLoad</key>
  <true/>
  <key>ProcessType</key>
  <string>Background</string>
  <key>LowPriorityIO</key>
  <true/>
  <key>StandardOutPath</key>
  <string>%s</string>
  <key>StandardErrorPath</key>
  <string>%s</string>
</dict>
</plist>
""" % (LAUNCHD_LABEL, args, escape(logp), escape(logp))


def _run(cmd, print_only):
    import subprocess
    print("  " + (subprocess.list2cmdline(cmd) if os.name == "nt" else " ".join(('"%s"' % c) if " " in c else c for c in cmd)))
    if print_only:
        return 0
    r = subprocess.run(cmd, capture_output=True, text=True)
    out = (r.stdout + r.stderr).strip()
    if out:
        print("  -> " + out)
    return r.returncode


def cmd_install(args, install=True):
    po = "--print-only" in args
    plat = _plat(args)
    script = os.path.abspath(__file__)
    if po:
        print("(print-only: nothing is created)")
    if plat == "win":
        if install:
            tr = '"%s" "%s" tick --quiet' % (_pythonw(), script)
            if len(tr) > 261:
                print("Warning: task command is %d chars (schtasks limit 261) - move the kit to a shorter path." % len(tr))
            print("Windows Task Scheduler task '%s', every minute, current user, no console window:" % TASK_NAME)
            rc = _run(["schtasks", "/Create", "/SC", "MINUTE", "/MO", "1", "/TN", TASK_NAME, "/TR", tr, "/F"], po)
        else:
            print("Removing Windows Task Scheduler task '%s':" % TASK_NAME)
            rc = _run(["schtasks", "/Delete", "/TN", TASK_NAME, "/F"], po)
        return rc
    if plat == "mac":
        agents = os.path.join(os.path.expanduser("~"), "Library", "LaunchAgents")
        plist = os.path.join(agents, LAUNCHD_LABEL + ".plist")
        uid = str(os.getuid()) if hasattr(os, "getuid") else "$(id -u)"
        if install:
            body = launchd_plist()
            print("launchd agent %s (StartInterval 60 s):" % plist)
            print(body)
            if not po:
                os.makedirs(agents, exist_ok=True)
                _run(["launchctl", "bootout", "gui/" + uid, plist], False)
                with open(plist, "w", encoding="utf-8") as f:
                    f.write(body)
            rc = _run(["launchctl", "bootstrap", "gui/" + uid, plist], po)
            if rc and not po:
                rc = _run(["launchctl", "load", "-w", plist], False)
        else:
            print("Removing launchd agent %s:" % plist)
            _run(["launchctl", "bootout", "gui/" + uid, plist], po)
            print("  delete " + plist)
            if not po and os.path.exists(plist):
                os.remove(plist)
            rc = 0
        return rc
    print("Unsupported OS for install-schedule. Add this cron line yourself (crontab -e):")
    print("  * * * * * \"%s\" \"%s\" tick --quiet" % (sys.executable, script))
    return 1


def main(argv):
    if not argv or argv[0] in ("-h", "--help", "help"):
        print(__doc__)
        return 0
    cmd, args = argv[0], argv[1:]
    table = {"tick": cmd_tick, "watch": cmd_watch, "unwatch": lambda a: cmd_watch(a, False), "setup": cmd_setup,
             "status": cmd_status, "check": cmd_check, "forget-token": cmd_forget,
             "install-schedule": cmd_install, "uninstall-schedule": lambda a: cmd_install(a, False)}
    if cmd not in table:
        print("unknown command %r\n" % cmd + __doc__)
        return 2
    return table[cmd](args) or 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
