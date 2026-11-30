"""Live link to Premiere Pro and After Effects for the QC page (no export).

The QC Review panel (Window > Extensions > QC Review) is the link: the server writes cmd-<id>.jsx into
<temp>/qc-pr-bridge (Premiere) or <temp>/qc-ae-bridge (AE), the panel runs it and writes res-<id>.txt.
Fallbacks: Premiere's MCP Bridge CEP panel (<temp>/premiere-mcp-bridge), and for AE qc_ae_bridge.jsx
(File > Scripts > Run Script File) which uses the same qc-ae-bridge folder.
Each app can: report the playhead (sequence / comp, frame, fps, length, start timecode, drop-frame), grab the
frame under the playhead as a PNG (real render with graphics), and move its playhead. Nothing edits the project.

All ExtendScript below is ES3 (var only, no JSON object, no arrow functions) so it runs in every
Premiere / AE ExtendScript engine. Text fields (paths, names, timecode) are sent back URI-encoded, so a
sequence called "A | B" cannot break the reply.
"""
import json, os, re, time, uuid, glob, threading, tempfile
from urllib.parse import unquote

import qc_timecode as qtc

_LOCKS = {"pr": threading.Lock(), "ae": threading.Lock()}  # never two commands at once in one app

TPS = qtc.TPS
# Same folder as the panel's os.tmpdir(): %TEMP% on Windows, $TMPDIR on macOS (was %TEMP% or ~ before,
# which never matched the panel on a Mac).
if os.name == "nt":       # mirror Node's os.tmpdir() exactly
    TMP = os.environ.get("TEMP") or os.environ.get("TMP") or tempfile.gettempdir()
else:
    TMP = (os.environ.get("TMPDIR") or os.environ.get("TMP") or os.environ.get("TEMP") or "/tmp").rstrip("/") or "/tmp"
PR_DIR = os.path.join(TMP, "premiere-mcp-bridge")
PR_PANEL_DIR = os.path.join(TMP, "qc-pr-bridge")
AE_DIR = os.path.join(TMP, "qc-ae-bridge")
GRAB_DIR = os.path.join(TMP, "qc-live")
HERE = os.path.dirname(os.path.abspath(__file__))
DROP_FORMATS = {102, 106}     # Premiere videoDisplayFormat: 29.97 drop-frame, 59.94 drop-frame


class LiveError(Exception):
    pass


def js_str(s):
    """A safe ExtendScript string literal (quotes, backslashes, line breaks, U+2028/2029 escaped)."""
    s = str(s)
    for a, b in (("\\", "\\\\"), ("'", "\\'"), ("\n", "\\n"), ("\r", "\\r"), (" ", "\\u2028"), (" ", "\\u2029")):
        s = s.replace(a, b)
    return "'" + s + "'"


def alive(d, max_age=10):
    p = os.path.join(d, "alive.txt")
    return os.path.exists(p) and time.time() - os.path.getmtime(p) < max_age


def txt_run(d, script, timeout, app):
    """Run ExtendScript through a qc-*-bridge folder (QC panel or AE scheduled script)."""
    with _LOCKS["ae" if d == AE_DIR else "pr"]:
        return _txt_run(d, script, timeout, app)


def _txt_run(d, script, timeout, app):
    i = uuid.uuid4().hex
    cmd = os.path.join(d, f"cmd-{i}.jsx")
    with open(cmd + ".tmp", "w", encoding="utf-8") as f:
        f.write(script)
    os.replace(cmd + ".tmp", cmd)
    resp = os.path.join(d, f"res-{i}.txt")
    end = time.time() + timeout
    while time.time() < end:
        if os.path.exists(resp):
            time.sleep(0.03)
            with open(resp, encoding="utf-8") as f:
                r = f.read()
            try:
                os.remove(resp)
            except OSError:
                pass
            if r.startswith("ERR "):
                raise LiveError(r[4:])
            return r
        time.sleep(0.03)
    try:
        os.remove(cmd)
    except OSError:
        pass
    raise LiveError(f"{app} did not answer (busy rendering, or a dialog is open?)")


# ---------- Premiere ----------
def pr_run(script, timeout=15):
    if alive(PR_PANEL_DIR):
        return txt_run(PR_PANEL_DIR, script, timeout, "Premiere")
    if not os.path.isdir(PR_DIR) or not alive_mcp():
        raise LiveError("Open the QC Review panel in Premiere: Window > Extensions > QC Review.")
    with _LOCKS["pr"]:
        return _mcp_run(script, timeout)


def _mcp_run(script, timeout):
    i = uuid.uuid4().hex
    cmd = os.path.join(PR_DIR, f"command-{i}.json")
    with open(cmd + ".tmp", "w", encoding="utf-8") as f:
        json.dump({"id": i, "script": script, "timeoutMs": timeout * 1000}, f)
    os.replace(cmd + ".tmp", cmd)
    resp = os.path.join(PR_DIR, f"response-{i}.json")
    end = time.time() + timeout
    while time.time() < end:
        if os.path.exists(resp):
            for _ in range(10):
                try:
                    with open(resp, encoding="utf-8") as f:
                        r = json.load(f)
                    break
                except (ValueError, OSError):
                    time.sleep(0.05)
            else:
                raise LiveError("bad bridge response")
            try:
                os.remove(resp)
            except OSError:
                pass
            if not r.get("success"):
                raise LiveError(r.get("error", "Premiere script failed"))
            return r.get("result")
        time.sleep(0.03)
    try:
        os.remove(cmd)
    except OSError:
        pass
    raise LiveError("Premiere did not answer. Open the QC Review panel in Premiere: Window > Extensions > QC Review.")


def alive_mcp():
    hb = os.path.join(PR_DIR, "bridge-heartbeat.json")
    return os.path.exists(hb) and time.time() - os.path.getmtime(hb) < 30


# ExtendScript (ES3): playhead + timebase of the active sequence. pos = 'program' or 'source'.
_PR_STATE = (
    "var s = app.project.activeSequence; var out;"
    " if (!s) { out = 'ERR|no active sequence'; } else {"
    "  var df = -1, zp = '0', cti = '', pos = '0', loaded = 'yes';"
    "  try { df = s.getSettings().videoDisplayFormat; } catch (e1) {}"
    "  try { zp = String(s.zeroPoint); } catch (e2) {}"
    "  try { app.enableQE(); var q = qe.project.getActiveSequence(); if (q) { cti = q.CTI.timecode; } } catch (e3) {}"
    "  %s"
    "  out = ['OK', encodeURIComponent(app.project.path), encodeURIComponent(s.name), encodeURIComponent(s.sequenceID),"
    "   pos, s.timebase, s.end, s.frameSizeHorizontal, s.frameSizeVertical, df, zp, encodeURIComponent(cti), loaded].join('|');"
    " } out;")
_PR_POS_PROGRAM = "pos = String(s.getPlayerPosition().ticks);"
# The Source Monitor must hold ONLY this sequence: with other clips loaded, jumps change the display
# but playback starts from the old position. So if it isn't the only item, reload it.
_PR_POS_SOURCE = (
    "var c = app.sourceMonitor.getProjectItem(); var sq = null; try { sq = qe.source.clip; } catch (e4) {}"
    " var ok = c && c.nodeId === s.projectItem.nodeId && sq && sq.name === s.name;"
    " if (!ok) { app.sourceMonitor.closeAllClips(); app.sourceMonitor.openProjectItem(s.projectItem); loaded = 'reloaded'; }"
    " else { pos = String(app.sourceMonitor.getPosition().ticks); } cti = '';")


def _pr_parse(r, monitor):
    p = str(r).split("|")
    if p[0] == "ERR":
        raise LiveError(p[1] if len(p) > 1 else "Premiere error")
    if p[0] != "OK" or len(p) < 13:
        raise LiveError("unexpected answer from Premiere: " + str(r)[:120])
    _, proj, seq, sid, ticks, tb, end, w, h, df, zp, cti, loaded = p[:13]
    tb = int(float(tb))
    try:
        df = int(float(df))
    except ValueError:
        df = -1
    start = int(round(int(float(zp or 0)) / tb)) if tb else 0
    tbase = qtc.make_timebase(TPS / tb, df in DROP_FORMATS, start, tb)
    st = {"app": "premiere", "project": unquote(proj), "name": unquote(seq), "id": unquote(sid),
          "fps": tbase["fps"], "frame": int(round(int(float(ticks or 0)) / tb)), "total": int(round(int(float(end)) / tb)),
          "width": int(float(w or 1920)), "height": int(float(h or 1080)), "tb": tb, "timebase": tbase,
          "display_format": df, "tc_app": unquote(cti)}
    if monitor == "source":
        st["monitor"] = "source"
        st["loaded"] = loaded
    st["tc"] = qtc.tc(st["frame"], tbase)
    return st


def pr_state():
    return _pr_parse(pr_run(_PR_STATE % _PR_POS_PROGRAM), "program")


def tc_of(frame, fps):
    """Old helper (non-drop, no start offset). Kept for scripts that import it; new code uses qc_timecode."""
    return qtc.frames_to_tc(frame, fps, False)


def _seq_tc(st, frame):
    """Timecode string Premiere itself would show for this frame (start offset + drop-frame)."""
    tb = st.get("timebase") or qtc.make_timebase(st["fps"])
    return qtc.tc(frame, tb)


def _grab_tc_expr(st):
    # Program monitor: grab exactly what the playhead shows, by Premiere's own timecode string (handles
    # start offset and drop-frame by itself). Source Monitor mode: the sequence frame at the source position.
    if st.get("monitor") == "source":
        return js_str(_seq_tc(st, st["frame"]))
    return "q.CTI.timecode"


def pr_grab(st):
    stem = new_grab_stem("pr", st["frame"])
    pr_run("app.enableQE(); var q = qe.project.getActiveSequence(); q.exportFramePNG(%s, %s); 'ok'"
           % (_grab_tc_expr(st), js_str(stem)), 30)
    return wait_file(stem + ".png")


def pr_grab_jpg(st):
    """Smaller still for sending over the internet (live share): ~0.8 MB JPEG instead of ~3 MB PNG."""
    stem = new_grab_stem("prj", st["frame"])
    pr_run("app.enableQE(); var q = qe.project.getActiveSequence(); q.exportFrameJPEG(%s, %s); 'ok'"
           % (_grab_tc_expr(st), js_str(stem)), 30)
    return wait_file(stem + ".jpg")


def pr_seek(st, frame):
    pr_run("app.project.activeSequence.setPlayerPosition(%s); 'ok'" % js_str(str(int(frame) * int(st["tb"]))))


# ---------- After Effects ----------
def ae_run(script, timeout=15):
    if not alive(AE_DIR, 20):
        raise LiveError("Open the QC Review panel in After Effects: Window > Extensions > QC Review.")
    return txt_run(AE_DIR, script, timeout, "After Effects")


def ae_state():
    # activeItem goes null when the QC panel has focus, so keep the last comp the user had open
    r = ae_run("var c = app.project.activeItem; if (c && c instanceof CompItem) { $.global.__qcLastComp = c.id; } "
               "else { c = null; try { if ($.global.__qcLastComp) { c = app.project.itemByID($.global.__qcLastComp); } } catch (e) { c = null; } } "
               "var dfr = 0; try { dfr = (c && c.dropFrame) ? 1 : 0; } catch (e2) {} "
               "(c && c instanceof CompItem) ? ['OK', encodeURIComponent(app.project.file ? app.project.file.fsName : ''), "
               "encodeURIComponent(c.name), c.id, c.time, c.frameRate, c.duration, c.width, c.height, c.displayStartTime, dfr].join('|') "
               ": 'ERR|open a comp in the viewer'")
    p = str(r).split("|")
    if p[0] == "ERR":
        raise LiveError(p[1] if len(p) > 1 else "After Effects error")
    if p[0] != "OK" or len(p) < 11:
        raise LiveError("unexpected answer from After Effects: " + str(r)[:120])
    _, proj, name, cid, t, fps, dur, w, h, dst, dfr = p[:11]
    fps = float(fps)
    tbase = qtc.make_timebase(fps, dfr == "1", int(round(float(dst or 0) * fps)))
    st = {"app": "ae", "project": unquote(proj), "name": unquote(name), "id": cid, "fps": round(fps, 3),
          "frame": int(round(float(t) * fps)), "total": int(round(float(dur) * fps)),
          "width": int(float(w)), "height": int(float(h)), "start": float(dst or 0), "timebase": tbase}
    st["tc"] = qtc.tc(st["frame"], tbase)
    return st


def ae_grab(st):
    stem = new_grab_stem("ae", st["frame"])
    ae_run("var c = app.project.itemByID(%d); c.saveFrameToPng((%d + 0.5) / c.frameRate, new File(%s)); 'ok'"
           % (int(st["id"]), int(st["frame"]), js_str(stem + ".png")), 60)
    return wait_file(stem + ".png", 60)


def ae_seek(st, frame):
    ae_run("var c = app.project.itemByID(%d); c.time = %d / c.frameRate; 'ok'" % (int(st["id"]), int(frame)))


# ---------- shared ----------
def new_grab_stem(app, frame):
    os.makedirs(GRAB_DIR, exist_ok=True)
    old = sorted(glob.glob(os.path.join(GRAB_DIR, "*.png")) + glob.glob(os.path.join(GRAB_DIR, "*.jpg")), key=os.path.getmtime)
    for f in old[:-40]:
        try:
            os.remove(f)
        except OSError:
            pass
    return os.path.join(GRAB_DIR, f"{app}_{int(frame)}_{uuid.uuid4().hex[:6]}")


def wait_file(p, timeout=20):
    end, last = time.time() + timeout, -1
    while time.time() < end:
        if os.path.exists(p):
            n = os.path.getsize(p)
            if n > 0 and n == last:
                return p
            last = n
        time.sleep(0.1)
    raise LiveError("frame grab timed out")


def _safe(s):
    return re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", str(s)).strip(" .") or "untitled"


def _atomic_json(path, obj):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=1, ensure_ascii=False)
    os.replace(tmp, path)


_KEY_LOCK = threading.Lock()


def notes_key(st):
    """Where the notes for this sequence / comp live: next to the project in _qc_live/.

    The file is picked by the sequence / comp ID (kept in _qc_live/_ids.json), so renaming a sequence keeps its
    notes. A sequence seen for the first time gets '<project> - <app> - <name>.live' (the old naming, so notes
    made with the original version are picked up).
    """
    proj = st.get("project") or ""
    base = os.path.join(os.path.dirname(proj), "_qc_live") if proj else os.path.join(HERE, "_qc_live")
    pname = os.path.splitext(os.path.basename(proj))[0] if proj else "unsaved"
    os.makedirs(base, exist_ok=True)
    by_name = os.path.join(base, _safe(f"{pname} - {st['app']} - {st['name']}") + ".live")
    if not st.get("id"):
        return by_name
    ident = f"{pname}|{st['app']}|{st['id']}"
    idx_path = os.path.join(base, "_ids.json")
    with _KEY_LOCK:
        try:
            with open(idx_path, encoding="utf-8") as f:
                idx = json.load(f)
        except (OSError, ValueError):
            idx = {}
        known = idx.get(ident)
        if known:
            return os.path.join(base, known)
        idx[ident] = os.path.basename(by_name)
        try:
            _atomic_json(idx_path, idx)
        except OSError:
            pass
    return by_name


def pr_play(st, on):
    # the sequence player works whatever panel has focus; qe.startPlayback() only plays the focused monitor
    pr_run("app.enableQE(); var p = qe.project.getActiveSequence().player; "
           "if (p && typeof p.play === 'function') { %s } else { qe.%s(); } 'ok'"
           % ("p.play(1.0);" if on else "p.stop();", "startPlayback" if on else "stopPlayback"))


def ae_play(st, on):
    # AE has one toggle (same as Space): Composition > Preview > Play Current Preview
    ae_run("var c = app.project.itemByID(%d); if (c) { c.openInViewer(); } app.executeCommand(10314); 'ok'" % int(st["id"]))


# ---------- Premiere Source Monitor = separate QC monitor ----------
# The sequence is loaded into the Source Monitor and played there, so the Program Monitor and the
# timeline playhead never move. Frames are still taken from the sequence itself (by timecode).
def _tc_to_frame(tc, fps):
    """Old helper kept for compatibility (non-drop)."""
    return qtc.tc_to_frames(tc, fps, False)


def src_state():
    return _pr_parse(pr_run(_PR_STATE % _PR_POS_SOURCE), "source")


def src_seek(st, frame):
    pr_run("app.enableQE(); qe.source.player.scrubTo(%s); 'ok'" % js_str(_seq_tc(st, int(frame))))


def src_play(st, on):
    pr_run("app.sourceMonitor.play(1.0); 'ok'" if on else "app.enableQE(); qe.source.player.stop(); 'ok'")


APPS = {"premiere": (pr_state, pr_grab, pr_seek), "ae": (ae_state, ae_grab, ae_seek),
        "prsrc": (src_state, pr_grab, src_seek)}
PLAY = {"premiere": pr_play, "ae": ae_play, "prsrc": src_play}
SHARE_GRAB = {"premiere": pr_grab_jpg, "ae": ae_grab, "prsrc": pr_grab_jpg}
