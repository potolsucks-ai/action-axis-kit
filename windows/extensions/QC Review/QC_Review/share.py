"""Live share for the lead editor (Frame.io-style link, no export, no upload).

Two ports:
  8765  local only (127.0.0.1): the editor's QC page + the sender tab that pushes the Program Monitor stream.
  8766  share port: ONLY /s/<token>/... is served here, and only this port goes out through a
        Cloudflare quick tunnel (bin/cloudflared.exe). Nothing on 8766 can read files, list drives or
        run scripts: the lead can watch the stream, play / pause / seek the app's playhead, read the
        notes of the shared sequence and add notes. That's all.

Video path: sender tab (editor's Chrome) captures the screen + system audio, crops it to the Program
Monitor, records 0.5 s WebM chunks and POSTs them to 8765. Viewers long-poll the chunks from 8766 and
play them with Media Source Extensions (about 1-2 s behind). A viewer that joins asks the sender to
start a fresh recording ("generation") so it gets a clean WebM header.
"""
import base64, json, os, re, secrets, shutil, subprocess, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs

import live
import qc_timecode as qtc

HERE = os.path.dirname(os.path.abspath(__file__))
PORT = int(os.environ.get("QC_SHARE_PORT", "8766"))
CLOUDFLARED = os.path.join(HERE, "bin", "cloudflared.exe" if os.name == "nt" else "cloudflared")
if not os.path.exists(CLOUDFLARED):          # macOS: brew install cloudflared
    CLOUDFLARED = shutil.which("cloudflared") or CLOUDFLARED
MAX_CHUNKS = 120          # last ~60 s of 0.5 s chunks (+ the header chunk) kept in memory
MAX_NOTE_BYTES = 6_000_000
MAX_NOTES = 1000          # a share link can never fill the disk with notes

# filled in by server.py (avoids a circular import)
HOOKS = {"load_notes": None, "save_notes": None, "qc_paths": None, "links": None, "lock": threading.RLock(),
         "write_image": None, "now": None}


class Share:
    def __init__(self):
        self.cv = threading.Condition()
        self.token = None
        self.app = "premiere"
        self.url = None
        self.tunnel = None
        self.tunnel_url = None
        self.tunnel_err = None
        self.gen = 0
        self.chunks = []           # [(seq, bytes)] for self.gen; seq 0 = WebM header chunk
        self.mime = "video/webm; codecs=\"vp8,opus\""
        self.restart = False
        self.sender_seen = 0
        self.viewers = {}          # viewer id -> (name, last seen)
        self.st_cache = (0, None)
        self.started = 0

    # ---------- life cycle ----------
    def start(self, app):
        with self.cv:
            if not self.token:
                self.token = secrets.token_urlsafe(18)
                self.started = time.time()
            self.app = app
        self.ensure_tunnel()
        return self.status()

    def stop(self):
        with self.cv:
            self.owner = None
            self.diags = {}
            self.token = None
            self.url = None
            self.chunks = []
            self.viewers = {}
            self.gen += 1
            self.cv.notify_all()
        if self.tunnel and self.tunnel.poll() is None:
            self.tunnel.terminate()
        self.tunnel = None
        self.tunnel_url = None
        if getattr(self, "creds_file", None):   # the tunnel secret is not kept after sharing stops
            try:
                os.remove(self.creds_file)
            except OSError:
                pass
            self.creds_file = None

    def ensure_tunnel(self):
        if self.tunnel and self.tunnel.poll() is None and self.tunnel_url:
            self.url = f"{self.tunnel_url}/s/{self.token}/"
            return
        if not os.path.exists(CLOUDFLARED):
            self.tunnel_err = "cloudflared missing (QC_Review/bin, or brew install cloudflared on a Mac)"
            return
        self.tunnel_err = None
        self.tunnel_url = None
        flags = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
        # Ask for the quick tunnel ourselves: on some PCs a firewall resets cloudflared's own request
        # while normal HTTPS works. Then run cloudflared with those credentials.
        creds = None
        self.api_err = None
        import urllib.request, socket
        # IPv6 routes to Cloudflare drop requests on some connections (2 of 5 here, IPv4 5 of 5): ask over IPv4
        _gai = socket.getaddrinfo
        socket.getaddrinfo = lambda *a, **k: [r for r in _gai(*a, **k) if r[0] == socket.AF_INET] or _gai(*a, **k)
        for attempt in range(6):        # the free quick-tunnel API sometimes drops a request: retry
            try:
                req = urllib.request.Request("https://api.trycloudflare.com/tunnel", data=b"", method="POST",
                                             headers={"User-Agent": "cloudflared/2026.11.0", "Content-Type": "application/json"})
                with urllib.request.urlopen(req, timeout=15) as r:
                    creds = json.load(r)["result"]
                break
            except Exception as e:
                self.api_err = repr(e)[:200]
                time.sleep(1.0 * (attempt + 1))
        socket.getaddrinfo = _gai
        if creds:
            cf = os.path.join(os.environ.get("TEMP", HERE), f"qc_tunnel_{creds['id']}.json")
            with open(cf, "w", encoding="utf-8") as f:
                json.dump({"AccountTag": creds["account_tag"], "TunnelSecret": creds["secret"], "TunnelID": creds["id"]}, f)
            self.creds_file = cf
            self.tunnel = subprocess.Popen([CLOUDFLARED, "tunnel", "--no-autoupdate", "--edge-ip-version", "4", "--credentials-file", cf,
                                            "--url", f"http://127.0.0.1:{PORT}", "run", creds["id"]],
                                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, creationflags=flags)
            host = f"https://{creds['hostname']}"
            got = threading.Event()

            def read_run():
                for line in self.tunnel.stdout:
                    if "Registered tunnel connection" in line and not self.tunnel_url:
                        self.tunnel_url = host
                        got.set()
            threading.Thread(target=read_run, daemon=True).start()
            got.wait(25)
            if self.tunnel_url and self.token:
                self.url = f"{self.tunnel_url}/s/{self.token}/"
            elif not self.tunnel_url:
                self.tunnel_err = "tunnel did not connect (no internet, or Cloudflare busy) - try Share again"
            return
        self.tunnel = subprocess.Popen([CLOUDFLARED, "tunnel", "--no-autoupdate", "--edge-ip-version", "4", "--url", f"http://127.0.0.1:{PORT}"],
                                       stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, creationflags=flags)
        got = threading.Event()

        def read():
            for line in self.tunnel.stdout:
                for u in re.findall(r"https://([a-z0-9-]+)\.trycloudflare\.com", line):
                    if u != "api" and "-" in u and not self.tunnel_url:   # the random quick-tunnel name, not the API host
                        self.tunnel_url = f"https://{u}.trycloudflare.com"
                        got.set()
        threading.Thread(target=read, daemon=True).start()
        got.wait(25)
        if self.tunnel_url and self.token:
            self.url = f"{self.tunnel_url}/s/{self.token}/"
        elif not self.tunnel_url:
            self.tunnel_err = "tunnel did not start (no internet, or Cloudflare busy) - try Share again" + \
                (f" [{getattr(self, 'api_err', '')}]" if getattr(self, "api_err", None) else "")

    def status(self):
        now = time.time()
        d = dict((getattr(self, "diags", None) or {}).get(getattr(self, "owner", None)) or getattr(self, "diag", None) or {})
        if d.get("at"):
            d["age_s"] = round(now - d.pop("at"), 1)
        return {"active": bool(self.token), "url": self.url, "error": self.tunnel_err, "app": self.app, "sender_health": d,
                "sender": now - self.sender_seen < 5, "gen": self.gen,
                "viewers": [v[0] for v in self.viewers.values() if now - v[1] < 6]}

    # ---------- stream ----------
    def new_gen(self, mime=None, sid=None):
        with self.cv:
            if sid:
                self.owner = sid          # the newest share tab owns the stream; older tabs are told to stop
            elif getattr(self, "owner", None):
                return self.gen           # an old tab without an id may not restart the owner's stream
            if mime:
                self.mime = str(mime)[:80]
            self.gen += 1
            self.chunks = []
            self.restart = False
            self.cv.notify_all()
            return self.gen

    def push(self, gen, data, sid=None):
        with self.cv:
            if getattr(self, "owner", None) and sid != self.owner:
                return {"superseded": True, "active": bool(self.token), "restart": False, "gen": self.gen}
            self.sender_seen = time.time()
            if gen == self.gen and self.token:
                seq = self.chunks[-1][0] + 1 if self.chunks else 0
                self.chunks.append((seq, data))
                if len(self.chunks) > MAX_CHUNKS:   # keep the header chunk
                    del self.chunks[1:len(self.chunks) - MAX_CHUNKS + 1]
                self.cv.notify_all()
            return {"restart": self.restart, "gen": self.gen, "active": bool(self.token)}

    def join(self):
        with self.cv:
            if not self.restart:
                self.restart = True
            return self.gen + 1

    def pull(self, gen, seq, timeout=8):
        end = time.time() + timeout
        with self.cv:
            while True:
                if gen != self.gen:
                    if gen > self.gen:          # waiting for the restart the viewer asked for
                        if time.time() >= end:
                            return gen, seq, b""
                        self.cv.wait(end - time.time())
                        continue
                    return self.gen, -1, b""    # old generation: viewer must re-join
                if 0 < seq and len(self.chunks) > 1 and seq < self.chunks[1][0]:
                    return self.gen, -1, b""    # fell too far behind the kept chunks: re-join
                ready = [c for c in self.chunks if c[0] >= seq]
                if ready:
                    return gen, ready[-1][0] + 1, b"".join(c[1] for c in ready)
                if time.time() >= end:
                    return gen, seq, b""
                self.cv.wait(end - time.time())

    # ---------- app ----------
    def state(self):
        t, st = self.st_cache
        if time.time() - t < 0.3 and st:
            return st
        st = live.APPS[self.app][0]()
        self.st_cache = (time.time(), st)
        return st

    def note_key(self, st):
        lk = (HOOKS["links"]() or {}).get(st["id"])
        return lk or live.notes_key(st)


SHARE = Share()


class ViewerHandler(BaseHTTPRequestHandler):
    """Port 8766. Everything outside /s/<token>/ is 404."""
    def log_message(self, *a):
        pass

    def send(self, code, body=b"", ctype="application/json", headers=None):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Robots-Tag", "noindex")
        for k, v in (headers or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body)

    def js(self, obj, code=200):
        self.send(code, json.dumps(obj, ensure_ascii=False).encode("utf-8"))

    def route(self):
        u = urlparse(self.path)
        m = re.match(r"^/s/([A-Za-z0-9_-]{10,64})/(.*)$", u.path)
        tok = SHARE.token
        if not m or not tok or not secrets.compare_digest(m.group(1), tok):
            self.send(404, b"Not found", "text/plain")
            return None, None
        return m.group(2), {k: v[0] for k, v in parse_qs(u.query).items()}

    def do_GET(self):
        sub, q = self.route()
        if sub is None:
            return
        try:
            if sub in ("", "index.html"):
                with open(os.path.join(HERE, "review.html"), "rb") as f:
                    return self.send(200, f.read(), "text/html; charset=utf-8")
            if sub == "api/state":
                vid = q.get("v", "")[:40]
                if vid and (vid in SHARE.viewers or len(SHARE.viewers) < 50):
                    SHARE.viewers[vid] = (q.get("name", "Lead")[:40], time.time())
                st = SHARE.state()
                key = SHARE.note_key(st)
                jp = HOOKS["qc_paths"](key)[0]
                rev = os.path.getmtime(jp) if os.path.exists(jp) else 0
                return self.js({"name": st["name"], "fps": st["fps"], "frame": st["frame"], "total": st["total"],
                                "timebase": st.get("timebase"), "tc": st.get("tc"),
                                "width": st["width"], "height": st["height"], "notes_rev": rev,
                                "sender": time.time() - SHARE.sender_seen < 5, "app": SHARE.app})
            if sub == "api/notes":
                st = SHARE.state()
                data = HOOKS["load_notes"](SHARE.note_key(st))
                out = []
                for n in data.get("notes", []):
                    m = {k: v for k, v in n.items() if k not in ("image", "edited")}   # no local paths go out
                    m["has_image"] = bool(n.get("image"))
                    out.append(m)
                return self.js({"notes": out})
            if sub == "api/noteimg":
                st = SHARE.state()
                data = HOOKS["load_notes"](SHARE.note_key(st))
                n = next((x for x in data.get("notes", []) if x.get("id") == q.get("id")), None)
                if not n or not n.get("image") or not os.path.isfile(n["image"]):
                    return self.send(404, b"", "text/plain")
                with open(n["image"], "rb") as f:
                    return self.send(200, f.read(), "image/png")
            if sub == "api/hq":
                # only grab a still when playback has really stopped (GPU-heavy work, one at a time)
                fn = live.APPS[SHARE.app][0]
                a1 = fn(); time.sleep(0.3); st = fn()
                if a1["frame"] != st["frame"]:
                    return self.js({"error": "still playing"}, 409)
                p = live.SHARE_GRAB[SHARE.app](st)
                with open(p, "rb") as f:
                    return self.send(200, f.read(), "image/jpeg" if p.endswith(".jpg") else "image/png", {"X-Frame": str(st["frame"])})
            if sub == "api/stream":
                gen, nxt, data = SHARE.pull(int(q.get("gen", "0")), int(q.get("seq", "0")))
                return self.send(200, data, "application/octet-stream", {"X-Gen": str(gen), "X-Next": str(nxt), "X-Mime": SHARE.mime})
            self.send(404, b"Not found", "text/plain")
        except live.LiveError as e:
            self.js({"error": str(e)}, 503)
        except (ConnectionResetError, BrokenPipeError, ConnectionAbortedError):
            pass
        except Exception as e:
            self.js({"error": "server error"}, 500)

    def do_POST(self):
        sub, q = self.route()
        if sub is None:
            return
        try:
            n = int(self.headers.get("Content-Length", 0))
            if n > MAX_NOTE_BYTES:
                return self.js({"error": "too big"}, 413)
            b = json.loads(self.rfile.read(n).decode("utf-8")) if n else {}
            if sub == "api/join":
                return self.js({"gen": SHARE.join()})
            if sub == "api/control":
                st = SHARE.state()
                a = b.get("a")
                if a == "play":
                    live.PLAY[SHARE.app](st, True)
                elif a == "pause":
                    live.PLAY[SHARE.app](st, False)
                elif a == "seek":
                    live.APPS[SHARE.app][2](st, max(0, min(st["total"] - 1, int(b.get("frame", 0)))))
                else:
                    return self.js({"error": "unknown"}, 400)
                SHARE.st_cache = (0, None)
                return self.js({"ok": True})
            if sub == "api/note":
                return self.js(self.add_note(b))
            self.send(404, b"Not found", "text/plain")
        except live.LiveError as e:
            self.js({"error": str(e)}, 503)
        except Exception:
            self.js({"error": "bad request"}, 400)

    def add_note(self, b):
        st = SHARE.state()
        key = SHARE.note_key(st)
        tb = st.get("timebase") or qtc.make_timebase(st["fps"])
        f = max(0, min(st["total"] - 1, int(b.get("frame", st["frame"]))))
        fo = b.get("frame_out")
        fo = max(f, min(st["total"] - 1, int(fo))) if fo not in (None, "") else None
        author = str(b.get("author") or "Lead")[:40]
        text = str(b.get("text", ""))[:4000]
        if not text.strip():
            return {"error": "empty note"}
        with HOOKS["lock"]:                  # same lock as the editor's saves: nobody's note is lost
            data = HOOKS["load_notes"](key)
            notes = data.get("notes", [])
            if len(notes) >= MAX_NOTES:
                return {"error": "too many notes on this sequence"}
            nid = f"{max([int(x['id']) for x in notes if str(x.get('id', '')).isdigit()] + [0]) + 1:03d}"
            now = HOOKS["now"]() if HOOKS.get("now") else time.strftime("%Y-%m-%dT%H:%M:%S")
            note = qtc.stamp_note({"id": nid, "frame": f, "frame_out": fo, "snapshot_frame": f,
                                   "text": text, "pin": clean_pin(b.get("pin")), "strokes": clean_strokes(b.get("strokes")),
                                   "status": "open", "author": author, "source": f"Live share ({author})",
                                   "created": now, "updated": now, "replies": []}, tb)
            img = b.get("image") or ""
            if img.startswith("data:image/png;base64,") and HOOKS.get("write_image"):
                p = HOOKS["write_image"](HOOKS["qc_paths"](key)[2], note, img)
                if p:
                    note["image"] = p
            data["notes"] = sorted(notes + [note], key=lambda x: x["frame"])
            data["video"] = key
            data["timebase"] = tb
            data["live"] = {"app": SHARE.app if SHARE.app != "prsrc" else "premiere", "project": st.get("project"),
                            "name": st["name"], "id": st.get("id")}
            HOOKS["save_notes"](data)
        return {"ok": True, "id": nid}


def clean_pin(p):
    try:
        return {"x": min(1, max(0, float(p["x"]))), "y": min(1, max(0, float(p["y"]))), "c": clean_color(p.get("c"))}
    except Exception:
        return None


def clean_color(c):
    c = str(c or "")
    return c if re.fullmatch(r"#[0-9a-fA-F]{3,8}", c) else "#ff4d4f"


def clean_strokes(s):
    out = []
    for k in (s or [])[:50]:
        try:
            if k.get("t") not in ("pen", "arrow", "box"):
                continue
            pts = [[min(1, max(0, float(x))), min(1, max(0, float(y)))] for x, y in k.get("p", [])[:2000]]
            out.append({"t": k["t"], "c": clean_color(k.get("c")), "p": pts})
        except Exception:
            continue
    return out


def serve_viewer():
    ThreadingHTTPServer.allow_reuse_address = False
    srv = ThreadingHTTPServer(("127.0.0.1", PORT), ViewerHandler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv
