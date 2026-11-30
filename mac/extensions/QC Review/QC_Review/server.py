"""Local QC review server (Frame.io-style, just for the editor on this PC).

Run:  python -I server.py   (or double-click QC Review.bat)  -> http://localhost:8765

Notes are saved next to the video (video-file mode) or next to the project in _qc_live/ (live mode):
  <video>.qc.json        every note (frame, timecode, seconds, ticks, range, pin x/y, drawing, status, author)
  <video>.qc.json.bak    the version before the last save (restore by renaming)
  <video>.qc.md          the same, easy to read
  <video>_qc/NNN_<tc>_<rand>.png  the frame with the drawing/pin burned in
  <video>_qc/history/<date>.json  the notes as they were at the last save of each day (30 days kept)
For Claude / the Action Axis pipeline every save also writes
  <project folder>/_axis/review/notes_<sequence>.json (+ .md)   schema "qc-review-notes/1" (see README)
and a pointer to the last reviewed item in latest.json next to this file.
"""
import json, os, re, sys, base64, subprocess, string, mimetypes, datetime, threading, time, shutil, uuid
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import live  # noqa: E402
import share  # noqa: E402
import qc_timecode as qtc  # noqa: E402
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("QC_PORT", "8765"))
VIDEO_EXT = {".mp4", ".mov", ".m4v", ".webm", ".mkv"}
IMAGE_EXT = {".png", ".jpg", ".jpeg"}
LATEST = os.path.join(HERE, "latest.json")
LINKS = os.path.join(HERE, "links.json")
SCHEMA = "qc-review-notes/1"
MAX_BODY = 200_000_000            # one save with many frame grabs
MAX_TRASH = 500
try:
    VERSION = open(os.path.join(HERE, "VERSION.txt"), encoding="utf-8").read().strip()
except OSError:
    VERSION = "dev"
LIVE_LOCKS = {"premiere": threading.Lock(), "ae": threading.Lock()}
LIVE_LOCKS["prsrc"] = LIVE_LOCKS["premiere"]   # Source Monitor mode talks to the same Premiere
# Every read-modify-write of a notes file (editor page, second window, lead's live-share notes) goes through
# this lock, so two saves at the same moment can never drop each other's notes.
NOTES_LOCK = threading.RLock()
ALLOWED_HOSTS = {f"localhost:{PORT}", f"127.0.0.1:{PORT}", f"[::1]:{PORT}"}
ALLOWED_ORIGINS = {f"http://{h}" for h in ALLOWED_HOSTS}


class NotesUnreadable(Exception):
    pass


def now_iso():
    return datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"


def drives():
    if os.name != "nt":
        vols = ["/Volumes/" + v for v in sorted(os.listdir("/Volumes"))] if os.path.isdir("/Volumes") else []
        return ["/", os.path.expanduser("~")] + vols
    # GetLogicalDrives is instant; os.path.exists on a disconnected network / card-reader drive can hang
    try:
        import ctypes
        mask = ctypes.windll.kernel32.GetLogicalDrives()
        return [f"{d}:\\" for i, d in enumerate(string.ascii_uppercase) if mask >> i & 1]
    except Exception:
        return [f"{d}:\\" for d in string.ascii_uppercase if os.path.exists(f"{d}:\\")]


def open_url(url):
    try:
        if os.name == "nt":
            os.startfile(url)
        else:
            import webbrowser
            webbrowser.open(url)
    except Exception:
        pass


def qc_paths(video):
    base, _ = os.path.splitext(video)
    return base + ".qc.json", base + ".qc.md", base + "_qc"


def probe(video):
    info = {"fps": 25.0, "duration": None, "width": None, "height": None}
    tag_tc = None
    try:
        out = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
             "stream=r_frame_rate,width,height:stream_tags=timecode:format=duration:format_tags=timecode", "-of", "json", video],
            capture_output=True, text=True, timeout=20).stdout
        j = json.loads(out)
        s = j["streams"][0]
        n, d = s["r_frame_rate"].split("/")
        info["fps"] = round(float(n) / float(d), 3)
        info["width"], info["height"] = s.get("width"), s.get("height")
        info["duration"] = float(j["format"]["duration"])
        tag_tc = (s.get("tags") or {}).get("timecode") or (j["format"].get("tags") or {}).get("timecode")
    except Exception as e:
        info["probe_error"] = str(e)
    try:
        drop = bool(tag_tc and ";" in tag_tc)
        info["timebase"] = qtc.make_timebase(info["fps"], drop, qtc.tc_to_frames(tag_tc, info["fps"]) if tag_tc else 0)
    except Exception:
        info["timebase"] = qtc.make_timebase(info["fps"])
    return info


def read_links():
    try:
        with open(LINKS, encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def atomic_write(path, text):
    tmp = f"{path}.{uuid.uuid4().hex[:6]}.tmp"
    with open(tmp, "w", encoding="utf-8", newline="\n") as f:
        f.write(text)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp, path)


def atomic_json(path, obj, indent=2):
    atomic_write(path, json.dumps(obj, indent=indent, ensure_ascii=False))


def load_notes(video):
    """Notes of one video / live key. A broken file falls back to its .bak; if both are broken the save is refused
    (NotesUnreadable) instead of starting an empty list that would overwrite the notes."""
    jp, _, _ = qc_paths(video)
    err = None
    for p in (jp, jp + ".bak"):
        if not os.path.exists(p):
            continue
        try:
            with open(p, encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data.get("notes"), list):
                raise ValueError("no notes list")
            if p != jp:
                data["restored_from_backup"] = True
            return data
        except (ValueError, OSError) as e:
            err = e
            continue
    if os.path.exists(jp):
        raise NotesUnreadable(f"notes file is damaged and has no good backup: {jp} ({err})")
    return {"video": video, "notes": []}


def note_line(n):
    tcs = n["tc"] + (f" -> {n['tc_out']}" if n.get("tc_out") else "")
    st = "DONE" if n.get("status") == "done" else "OPEN"
    extra = []
    if n.get("pin"):
        extra.append(f"pin({n['pin']['x']:.2f},{n['pin']['y']:.2f})")
    if n.get("strokes"):
        extra.append("+drawing")
    if n.get("source"):
        extra.append(f"[{n['source']}]")
    who = f" - {n['author']}" if n.get("author") else ""
    return f"[{st}] **{tcs}** (frame {n['frame']}{', to ' + str(n['frame_out']) if n.get('frame_out') is not None else ''}){who} {' '.join(extra)}".rstrip()


def md_text(data, title):
    notes = sorted(data["notes"], key=lambda n: n["frame"])
    open_n = [n for n in notes if n.get("status") != "done"]
    tb = data.get("timebase") or {}
    lines = [f"# QC notes - {title}",
             f"Source: `{data['video']}`  |  fps {tb.get('fps', data.get('fps'))}{' DF' if tb.get('drop_frame') else ''}"
             f"  |  start {tb.get('start_tc', '00:00:00:00')}  |  {len(open_n)} open / {len(notes)} total  |  updated {data.get('updated')}", ""]
    for i, n in enumerate(notes, 1):
        lines.append(f"{i}. #{n['id']} {note_line(n)}")
        lines.append(f"   {n['text']}")
        if n.get("image"):
            lines.append(f"   frame: `{n['image']}`")
        for r in n.get("replies") or []:
            lines.append(f"   - reply ({r.get('author') or 'someone'}): {r.get('text', '')}")
        lines.append("")
    return "\n".join(lines)


def stamp_all(data):
    tb = qtc.timebase_of(data)
    data["timebase"], data["fps"] = tb, tb["fps"]
    for n in data["notes"]:
        qtc.stamp_note(n, tb)
        n.setdefault("status", "open")
        n.setdefault("created", data.get("updated") or now_iso())
        n.setdefault("updated", n.get("edited") or n["created"])
        n.setdefault("author", "")
        n.setdefault("replies", [])
    return data


def axis_target(data):
    """Where the Action Axis copy goes: <project folder>/_axis/review (live), or the nearest folder above an
    exported video that already has an _axis folder (video mode). None = no Axis copy for this file."""
    lv = data.get("live") or {}
    if lv.get("project"):
        start = os.path.dirname(lv["project"])
        name = lv.get("name") or "sequence"
    else:
        start = os.path.dirname(data["video"])
        name = os.path.splitext(os.path.basename(data["video"]))[0]
    d = start
    for _ in range(4):
        if os.path.isdir(os.path.join(d, "_axis")):
            return os.path.join(d, "_axis", "review"), name
        up = os.path.dirname(d)
        if up == d:
            break
        d = up
    if lv.get("project"):
        return os.path.join(start, "_axis", "review"), name
    return None, name


def axis_export(data, jp):
    """Machine-readable copy for Claude: notes_<sequence>.json (+ .md). Derived from the .qc.json, rewritten on every save."""
    folder, name = axis_target(data)
    if not folder:
        return None
    os.makedirs(folder, exist_ok=True)
    lv = data.get("live") or {}
    kind = lv.get("app") or "video"
    stem = "notes_" + re.sub(r'[<>:"/\\|?*\x00-\x1f]+', "_", name).strip(" .")[:120]
    idx_p = os.path.join(folder, "index.json")
    try:
        with open(idx_p, encoding="utf-8") as f:
            idx = json.load(f)
    except (OSError, ValueError):
        idx = {}
    old = idx.get(jp)
    if old and old != stem:      # sequence renamed: drop the stale derived copy
        for ext in (".json", ".md"):
            try:
                os.remove(os.path.join(folder, old + ext))
            except OSError:
                pass
    notes = []
    for n in sorted(data["notes"], key=lambda n: n["frame"]):
        e = {k: n.get(k) for k in ("id", "tc", "tc_out", "frame", "frame_out", "seconds", "seconds_out",
                                   "ticks", "ticks_out", "author", "text", "status", "created", "updated",
                                   "image", "pin", "source")}
        e["sequence"] = lv.get("name") or name
        e["has_drawing"] = bool(n.get("strokes"))
        e["replies"] = [{k: r.get(k) for k in ("id", "author", "text", "created")} for r in n.get("replies") or []]
        notes.append(e)
    out = {"schema": SCHEMA, "tool": "QC Review", "tool_version": VERSION, "updated": data.get("updated"),
           "source": {"kind": kind, "project": lv.get("project"), "sequence": lv.get("name") if lv else None,
                      "sequence_id": lv.get("id"), "video": None if lv else data["video"], "notes_file": jp},
           "timebase": data["timebase"],
           "counts": {"open": sum(1 for n in notes if n["status"] != "done"), "done": sum(1 for n in notes if n["status"] == "done"),
                      "total": len(notes)},
           "notes": notes}
    out_p = os.path.join(folder, stem + ".json")
    atomic_json(out_p, out)
    atomic_write(os.path.join(folder, stem + ".md"), md_text(data, name))
    if idx.get(jp) != stem:
        idx[jp] = stem
        atomic_json(idx_p, idx)
    return out_p


def save_notes(data):
    """Write the notes (call with NOTES_LOCK held when it was read-modify-write). Atomic: temp file + rename;
    the previous version is kept as .bak and as a daily snapshot."""
    jp, mp, imgdir = qc_paths(data["video"])
    data["updated"] = now_iso()
    data.pop("restored_from_backup", None)
    stamp_all(data)
    data["notes"].sort(key=lambda n: (n["frame"], str(n["id"])))
    data["schema"] = "qc-review/2"
    if os.path.exists(jp):
        try:
            shutil.copy2(jp, jp + ".bak")
        except OSError:
            pass
    atomic_json(jp, data)
    try:
        hist = os.path.join(imgdir, "history")
        os.makedirs(hist, exist_ok=True)
        shutil.copy2(jp, os.path.join(hist, datetime.date.today().isoformat() + ".json"))
        for old in sorted(f for f in os.listdir(hist) if f.endswith(".json"))[:-30]:
            os.remove(os.path.join(hist, old))
    except OSError:
        pass
    title = (data.get("live") or {}).get("name") or os.path.basename(data["video"])
    atomic_write(mp, md_text(data, title))
    axis = None
    try:
        axis = axis_export(data, jp)
    except Exception as e:      # never lose the save because the Axis copy failed
        print("axis export failed:", e)
    open_count = sum(1 for n in data["notes"] if n.get("status") != "done")
    try:
        atomic_json(LATEST, {"video": data["video"], "notes_json": jp, "notes_md": mp, "axis_json": axis,
                             "open": open_count, "total": len(data["notes"]), "updated": data["updated"],
                             "live": data.get("live")})
    except OSError:
        pass
    return axis


def safe_id(i):
    return re.sub(r"[^0-9A-Za-z_-]", "", str(i))[:40] or "note"


def write_image(imgdir, note, data_url):
    if not isinstance(data_url, str) or not data_url.startswith("data:image/png;base64,"):
        return None
    os.makedirs(imgdir, exist_ok=True)
    p = os.path.join(imgdir, f"{safe_id(note['id'])}_{re.sub(r'[^0-9]', '-', note.get('tc', ''))}_{uuid.uuid4().hex[:4]}.png")
    with open(p + ".tmp", "wb") as f:
        f.write(base64.b64decode(data_url.split(",", 1)[1]))
    os.replace(p + ".tmp", p)
    return p


def merge_notes(disk, incoming, known, deleted):
    """Merge the page's list into the file. Per note the newer 'updated' wins (so a stale second window cannot
    undo an edit); notes the page never saw are kept (lead's live-share notes); notes the page deleted go to trash."""
    by_disk = {n["id"]: n for n in disk.get("notes", [])}
    mine = {n["id"] for n in incoming}
    known = set(known) if known is not None else set(mine)
    deleted = set(deleted or [])
    out, trash = [], disk.get("trash") or []
    used = {int(i) for i in list(mine) + list(by_disk) if str(i).isdigit()}
    for n in incoming:
        d = by_disk.get(n["id"])
        if d is not None and n["id"] in known and d.get("updated") and n.get("updated") and d["updated"] > n["updated"]:
            out.append(d)            # disk copy was edited after the page loaded it
        else:
            out.append(n)
    for i, d in by_disk.items():
        if i in mine and i in known:
            continue
        if i in mine and i not in known:     # same id taken twice: give theirs the next free number
            k = max(used | {0}) + 1
            used.add(k)
            d = dict(d, id=f"{k:03d}")
            out.append(d)
            continue
        if i in known or i in deleted:       # the page saw it and removed it: a real delete -> trash
            trash.append(dict(d, deleted_at=now_iso()))
            continue
        out.append(d)                        # added elsewhere meanwhile: keep
    return out, trash[-MAX_TRASH:]


class H(BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(b)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(b)

    def body(self):
        n = int(self.headers.get("Content-Length", 0))
        if n > MAX_BODY:
            raise ValueError("request too big")
        return json.loads(self.rfile.read(n).decode("utf-8")) if n else {}

    def allowed(self, path, post):
        """Only this PC's own pages may use the API: blocks other web sites (CSRF) and DNS rebinding.
        Pages: the panel / browser tab on http://localhost:8765 and the sender tab. Tools without a browser
        (curl, Claude's scripts) send no Origin / Sec-Fetch headers and are allowed."""
        host = (self.headers.get("Host") or "").lower()
        if host not in ALLOWED_HOSTS:
            return False
        if path in ("/", "/index.html", "/share/sender"):
            return True               # page loads (the CEP panel frames this from file://)
        origin = self.headers.get("Origin")
        if origin and origin not in ALLOWED_ORIGINS:
            return False
        site = self.headers.get("Sec-Fetch-Site")
        if site and site not in ("same-origin", "none"):
            return False
        return True

    def deny(self):
        self.send_response(403)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        u = urlparse(self.path)
        if not self.allowed(u.path, False):
            return self.deny()
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        try:
            if u.path == "/api/ping":
                return self.send_json({"ok": True, "app": "qc-review", "version": VERSION})
            if u.path in ("/", "/index.html"):
                return self.static(os.path.join(HERE, "index.html"))
            if u.path == "/api/list":
                d = q.get("dir", "")
                if not d:
                    return self.send_json({"dir": "", "dirs": drives(), "videos": [], "recent": self.recent()})
                dirs, vids = [], []
                for e in sorted(os.scandir(d), key=lambda e: e.name.lower()):
                    try:
                        if e.is_dir():
                            if not e.name.startswith(("$", ".")) and not e.name.endswith("_qc"):
                                dirs.append(e.path)
                        elif os.path.splitext(e.name)[1].lower() in VIDEO_EXT:
                            jp = qc_paths(e.path)[0]
                            cnt = None
                            if os.path.exists(jp):
                                try:
                                    with open(jp, encoding="utf-8") as f:
                                        cnt = sum(1 for n in json.load(f)["notes"] if n.get("status") != "done")
                                except Exception:
                                    pass
                            vids.append({"path": e.path, "size": e.stat().st_size, "mtime": e.stat().st_mtime, "open_notes": cnt})
                    except OSError:
                        pass
                parent = os.path.dirname(d.rstrip("\\/")) if len(d.rstrip("\\/")) > 2 else ""
                return self.send_json({"dir": d, "parent": parent, "dirs": dirs, "videos": vids})
            if u.path == "/api/open":
                v = q["path"]
                if not os.path.isfile(v):
                    if os.path.exists(qc_paths(v)[0]):  # notes kept even if the video was renamed / deleted
                        data = load_notes(v)
                        return self.send_json({**data, "timebase": qtc.timebase_of(data), "missing_video": True})
                    return self.send_json({"error": "file not found: " + v}, 404)
                data = load_notes(v)
                data.update(probe(v))      # the video itself is the truth for fps / start timecode / drop-frame
                return self.send_json(data)
            if u.path == "/api/links":
                return self.send_json(read_links())
            if u.path == "/share/stream":       # the editor's own panel watches the share stream (local only)
                gen, nxt, data = share.SHARE.pull(int(q.get("gen", "0")), int(q.get("seq", "0")))
                self.send_response(200)
                self.send_header("Content-Type", "application/octet-stream")
                self.send_header("Content-Length", str(len(data)))
                self.send_header("Cache-Control", "no-store")
                self.send_header("X-Gen", str(gen)); self.send_header("X-Next", str(nxt)); self.send_header("X-Mime", share.SHARE.mime)
                self.end_headers(); self.wfile.write(data); return
            if u.path == "/api/share/status":
                return self.send_json(share.SHARE.status())
            if u.path == "/share/sender":
                return self.static(os.path.join(HERE, "sender.html"))
            if u.path.startswith("/api/live/"):
                return self.live(u.path.rsplit("/", 1)[1], q)
            if u.path == "/video":
                if os.path.splitext(q.get("path", ""))[1].lower() not in VIDEO_EXT:
                    return self.send_error(404)
                return self.static(q["path"], ranged=True)
            if u.path == "/img":
                if os.path.splitext(q.get("path", ""))[1].lower() not in IMAGE_EXT:
                    return self.send_error(404)
                return self.static(q["path"])
            self.send_error(404)
        except NotesUnreadable as e:
            self.send_json({"error": str(e)}, 500)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def live(self, action, q):
        app = q.get("app", "premiere")
        if app not in live.APPS:
            return self.send_json({"error": "unknown app"}, 400)
        state_fn, grab_fn, seek_fn = live.APPS[app]
        try:
            with LIVE_LOCKS[app]:
                st = state_fn()
                out = {"state": st, "key": live.notes_key(st)}
                nk = (read_links().get(st["id"]) or out["key"])
                jp = qc_paths(nk)[0]
                out["notes_rev"] = os.path.getmtime(jp) if os.path.exists(jp) else 0
                if action == "seek":
                    seek_fn(st, max(0, min(st["total"] - 1, int(q["frame"]))))
                    st = state_fn()
                    out["state"] = st
                if action == "play":
                    live.PLAY[app](st, q.get("on") == "1")
                if action == "grab" or (action == "seek" and q.get("grab")):
                    out["image"] = grab_fn(st)
                if action == "open":
                    data = load_notes(out["key"])
                    out["notes"] = data.get("notes", [])
                    out["updated"] = data.get("updated")
            return self.send_json(out)
        except live.LiveError as e:
            return self.send_json({"error": str(e)}, 503)

    def recent(self):
        try:
            with open(LATEST, encoding="utf-8") as f:
                return [json.load(f)]
        except Exception:
            return []

    def do_POST(self):
        u = urlparse(self.path)
        if not self.allowed(u.path, True):
            return self.deny()
        try:
            if u.path == "/share/push":          # raw WebM chunk from the sender tab
                n = int(self.headers.get("Content-Length", 0))
                if n > 50_000_000:
                    return self.send_json({"error": "too big"}, 413)
                data = self.rfile.read(n)
                qs = parse_qs(u.query)
                return self.send_json(share.SHARE.push(int(qs.get("gen", ["0"])[0]), data, qs.get("sid", [None])[0]))
            b = self.body()
            if u.path == "/share/diag":
                b["at"] = time.time()
                share.SHARE.diag = b
                share.SHARE.diags = getattr(share.SHARE, "diags", {}); share.SHARE.diags[b.get("sid")] = b
                return self.send_json({"ok": True})
            if u.path == "/share/join":
                return self.send_json({"gen": share.SHARE.join()})
            if u.path == "/share/newgen":
                return self.send_json({"gen": share.SHARE.new_gen(b.get("mime"), b.get("sid"))})
            if u.path == "/api/share/start":
                app = share.SHARE.app if b.get("keep_app") else b.get("app", "premiere")
                if app not in live.APPS:
                    return self.send_json({"error": "unknown app"}, 400)
                st = share.SHARE.start(app)
                if b.get("open_sender", True):
                    open_url(f"http://localhost:{PORT}/share/sender")
                return self.send_json(st)
            if u.path == "/api/share/stop":
                share.SHARE.stop()
                return self.send_json(share.SHARE.status())
            if u.path == "/api/links":
                if not isinstance(b, dict):
                    return self.send_json({"error": "bad links"}, 400)
                atomic_json(LINKS, {str(k): str(v) for k, v in b.items()})
                return self.send_json({"ok": True})
            if u.path == "/api/save":
                return self.send_json(self.save(b))
            self.send_error(404)
        except NotesUnreadable as e:
            self.send_json({"error": str(e)}, 500)
        except Exception as e:
            self.send_json({"error": str(e)}, 500)

    def save(self, b):
        # b: {video, fps, timebase, notes, images: {note_id: dataURL}, known: [ids the page loaded], deleted: [ids]}
        video = b["video"]
        if not isinstance(video, str) or not video:
            raise ValueError("no video / sequence key")
        notes = b.get("notes")
        if not isinstance(notes, list):
            raise ValueError("notes must be a list")
        for n in notes:
            if not isinstance(n, dict) or "id" not in n or "frame" not in n:
                raise ValueError("bad note")
            n["id"] = str(n["id"])[:40]
            n["text"] = str(n.get("text", ""))[:20000]
        _, _, imgdir = qc_paths(video)
        images = b.pop("images", {}) or {}
        with NOTES_LOCK:
            data = load_notes(video)
            data["video"] = video
            if b.get("timebase"):
                data["timebase"] = b["timebase"]
            elif b.get("fps") and not data.get("timebase"):
                data["fps"] = b["fps"]
            if b.get("live"):
                data["live"] = b["live"]
            for n in notes:
                if n["id"] in images:
                    p = write_image(imgdir, qtc.stamp_note(dict(n), qtc.timebase_of(data)), images[n["id"]])
                    if p:
                        n["image"] = p
            data["notes"], data["trash"] = merge_notes(data, notes, b.get("known"), b.get("deleted"))
            axis = save_notes(data)
        return {"ok": True, "notes": data["notes"], "updated": data["updated"], "axis_json": axis,
                "timebase": data["timebase"]}

    def static(self, path, ranged=False):
        if not os.path.isfile(path):
            return self.send_error(404)
        size = os.path.getsize(path)
        ctype = mimetypes.guess_type(path)[0] or "application/octet-stream"
        if path.lower().endswith((".mov", ".m4v")):
            ctype = "video/mp4"
        start, end = 0, size - 1
        rng = self.headers.get("Range") if ranged else None
        if rng:
            m = re.match(r"bytes=(\d*)-(\d*)", rng)
            if m:
                if m.group(1):
                    start = int(m.group(1))
                    if m.group(2):
                        end = min(int(m.group(2)), size - 1)
                elif m.group(2):
                    start = max(0, size - int(m.group(2)))
            if start > end or start >= size:
                self.send_response(416)
                self.send_header("Content-Range", f"bytes */{size}")
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        length = end - start + 1
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(length))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        try:
            with open(path, "rb") as f:
                f.seek(start)
                left = length
                while left > 0:
                    chunk = f.read(min(1 << 20, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass


if __name__ == "__main__":
    ThreadingHTTPServer.allow_reuse_address = False  # Windows would let a 2nd copy share the port
    try:
        srv = ThreadingHTTPServer(("127.0.0.1", PORT), H)
    except OSError:
        sys.exit(f"QC Review is already running on http://localhost:{PORT}")
    share.HOOKS.update(load_notes=load_notes, save_notes=save_notes, qc_paths=qc_paths, links=read_links,
                       lock=NOTES_LOCK, write_image=write_image, now=now_iso)
    try:
        share.serve_viewer()
    except OSError:
        print(f"share port {share.PORT} busy - live share is off")
    print(f"QC Review {VERSION} on http://localhost:{PORT}  (Ctrl+C to stop)")
    srv.serve_forever()
