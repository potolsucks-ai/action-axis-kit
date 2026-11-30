"""Notes writer / reader round trip, merge, concurrency, backups, security - no Premiere needed.
  python -I tests/test_server.py [--serve]      (--serve keeps the test server up on :18765 for a browser check)
Everything happens in a temp folder; the Premiere link is replaced by a fake sequence state."""
import base64, json, os, shutil, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
os.environ["QC_PORT"], os.environ["QC_SHARE_PORT"] = "18765", "18766"
sys.path.insert(0, os.path.join(HERE, "..", "QC_Review"))
import server, share, live, qc_timecode as qtc  # noqa: E402
from http.server import ThreadingHTTPServer  # noqa: E402

READER = os.path.join(os.path.expanduser("~"), ".claude", "skills", "new-edit", "scripts", "aa_review_notes.py")
TMP = tempfile.mkdtemp(prefix="qc_review_test_")
server.LATEST = os.path.join(TMP, "latest.json")
server.LINKS = os.path.join(TMP, "links.json")
share.HOOKS.update(load_notes=server.load_notes, save_notes=server.save_notes, qc_paths=server.qc_paths,
                   links=server.read_links, lock=server.NOTES_LOCK, write_image=server.write_image, now=server.now_iso)
srv = ThreadingHTTPServer(("127.0.0.1", 18765), server.H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = "http://127.0.0.1:18765"
fails = 0


def ok(cond, what):
    global fails
    if not cond:
        fails += 1
    print(("  ok   " if cond else "  FAIL ") + what)


def req(path, body=None, headers=None):
    h = {"Content-Type": "application/json", "Origin": "http://localhost:18765"} if body is not None else {}
    h.update(headers or {})
    r = urllib.request.Request(BASE + path, data=json.dumps(body).encode() if body is not None else None, headers=h,
                               method="POST" if body is not None else "GET")
    try:
        with urllib.request.urlopen(r, timeout=10) as resp:
            raw = resp.read()
            return resp.status, (json.loads(raw) if raw[:1] in (b"{", b"[") else raw)
    except urllib.error.HTTPError as e:
        return e.code, e.read()


PNG = "data:image/png;base64," + base64.b64encode(bytes.fromhex(
    "89504e470d0a1a0a0000000d4948445200000001000000010806000000" "1f15c4890000000d49444154789c6360000002000154a24f5d0000000049454e44ae426082")).decode()
proj = os.path.join(TMP, "Client Proj")
os.makedirs(os.path.join(proj, "_axis"))
os.makedirs(os.path.join(proj, "PR"))
prproj = os.path.join(proj, "PR", "Edit_V3.prproj")
open(prproj, "w").close()
TB = qtc.make_timebase(29.97, True, 107892, 8475667200)          # 29.97 DF sequence starting at 01:00:00;00
ST = {"app": "premiere", "project": prproj, "name": "Main v2", "id": "seq-guid-1", "fps": 29.97, "frame": 1800,
      "total": 20000, "width": 1920, "height": 1080, "tb": 8475667200, "timebase": TB}
key = live.notes_key(ST)
LIVE = {"app": "premiere", "project": prproj, "name": "Main v2", "id": "seq-guid-1"}
XSS = '<img src=x onerror="window.__xss=1"> fix the title </div><script>window.__xss=2</script>'


def note(i, frame, text, updated="2026-11-30T10:00:00.000Z", **kw):
    n = {"id": i, "frame": frame, "frame_out": None, "text": text, "status": "open", "author": "Owner",
         "created": updated, "updated": updated, "replies": []}
    n.update(kw)
    return n


print("1. save + Axis export")
st, r = req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": [], "images": {"001": PNG},
                          "notes": [note("001", 1800, XSS), note("002", 30, "cut the pause", frame_out=60)]})
ok(st == 200 and r.get("ok"), f"save answered ok ({st})")
jp = server.qc_paths(key)[0]
data = json.load(open(jp, encoding="utf-8"))
n1 = next(n for n in data["notes"] if n["id"] == "001")
ok(n1["tc"] == "01:01:00;02", f"DF tc with 01:00:00;00 start: {n1['tc']}")
ok(n1["ticks"] == 1800 * 8475667200 and abs(n1["seconds"] - 60.06) < 0.001, f"ticks/seconds {n1['ticks']} {n1['seconds']}")
ok(n1["text"] == XSS, "note text stored verbatim (escaping is the page's job)")
ok(os.path.isfile(n1.get("image", "")) and os.path.dirname(n1["image"]) == server.qc_paths(key)[2], "frame grab PNG written in _qc folder")
axis = os.path.join(proj, "_axis", "review", "notes_Main v2.json")
ok(os.path.isfile(axis) and r.get("axis_json") == axis, f"Axis copy at {axis}")
ax = json.load(open(axis, encoding="utf-8"))
ok(ax["schema"] == "qc-review-notes/1" and ax["source"]["sequence"] == "Main v2" and ax["counts"] == {"open": 2, "done": 0, "total": 2},
   "Axis schema / source / counts")
ok([n["tc"] for n in ax["notes"]] == ["01:00:01;00", "01:01:00;02"] and ax["notes"][0]["tc_out"] == "01:00:02;00", "Axis notes sorted, tc_out")
ok(os.path.isfile(axis[:-5] + ".md") and os.path.isfile(jp[:-5] + ".md"), "human .md files")
ok(json.load(open(server.LATEST))["axis_json"] == axis, "latest.json points to the Axis copy")

print("2. lead (live share) note + editor save at the same moment, 40 times")
share.SHARE.state = lambda: dict(ST)
share.SHARE.app = "premiere"
errors = []


def lead(i):
    try:
        share.ViewerHandler.add_note(None, {"text": f"lead note {i}", "frame": 100 + i, "author": "Lead <b>"})
    except Exception as e:
        errors.append(e)


def editor(i):
    with server.NOTES_LOCK:
        cur = server.load_notes(key)
    known = [n["id"] for n in cur["notes"]]
    notes = cur["notes"] + [note(f"E{i:02d}", 500 + i, f"editor note {i}", updated=server.now_iso())]
    s, rr = req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": known, "notes": notes})
    if s != 200:
        errors.append(rr)


ths = [threading.Thread(target=f, args=(i,)) for i in range(20) for f in (lead, editor)]
[t.start() for t in ths]
[t.join() for t in ths]
data = json.load(open(jp, encoding="utf-8"))
texts = {n["text"] for n in data["notes"]}
ok(not errors, f"no errors ({errors[:2]})")
ok(all(f"lead note {i}" in texts for i in range(20)) and all(f"editor note {i}" in texts for i in range(20)),
   f"all 40 concurrent notes kept ({len(data['notes'])} notes on disk)")
ok(len({n["id"] for n in data["notes"]}) == len(data["notes"]), "ids unique")

print("3. stale second window cannot undo a newer edit; delete goes to trash")
cur = json.load(open(jp, encoding="utf-8"))["notes"]
stale = [dict(n) for n in cur]
fresh = [dict(n) for n in cur]
for n in fresh:
    if n["id"] == "002":
        n["text"], n["updated"] = "cut the pause AND the breath", server.now_iso()
req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": [n["id"] for n in fresh], "notes": fresh})
time.sleep(0.01)
stale = [n for n in stale if n["id"] != "001"]                   # stale window deletes 001 and adds a note
stale.append(note("900", 900, "from the stale window", updated=server.now_iso()))
req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": [n["id"] for n in cur], "notes": stale, "deleted": ["001"]})
data = json.load(open(jp, encoding="utf-8"))
by = {n["id"]: n for n in data["notes"]}
ok(by["002"]["text"] == "cut the pause AND the breath", "newer edit kept over the stale copy")
ok("001" not in by and any(t["id"] == "001" for t in data.get("trash", [])), "deleted note moved to trash, not lost")
ok("900" in by, "stale window's new note kept")
ok(os.path.isfile(jp + ".bak"), ".bak of the previous version")
ok(os.listdir(os.path.join(server.qc_paths(key)[2], "history")), "daily history snapshot")

print("4. damaged file")
good = open(jp, encoding="utf-8").read()
open(jp, "w").write("{ broken")
d = server.load_notes(key)
ok(d.get("restored_from_backup") and d["notes"], "damaged notes file -> reads the .bak")
shutil.copy(jp, jp + ".bak")
s, r = req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": [], "notes": [note("777", 1, "x")]})
ok(s == 500 and open(jp).read() == "{ broken", "both damaged -> save refused, nothing overwritten")
open(jp, "w", encoding="utf-8").write(good)
open(jp + ".bak", "w", encoding="utf-8").write(good)

print("5. security")
s, _ = req("/api/list", headers={"Host": "evil.example:18765"})
ok(s == 403, f"DNS-rebinding Host refused ({s})")
s, _ = req("/api/save", {"video": key, "notes": []}, headers={"Origin": "https://evil.example"})
ok(s == 403, f"cross-site POST refused ({s})")
s, _ = req("/api/live/seek?app=premiere&frame=1", headers={"Sec-Fetch-Site": "cross-site"})
ok(s == 403, f"cross-site GET (img tag CSRF) refused ({s})")
s, _ = req("/img?path=" + urllib.request.quote(jp))
ok(s == 404, f"/img only serves images ({s})")
s, r = req("/api/ping")
ok(s == 200 and r["app"] == "qc-review", "local tool without Origin still works")
s, r = req("/api/save", {"video": key, "timebase": TB, "live": LIVE, "known": None,
                         "notes": json.load(open(jp, encoding="utf-8"))["notes"] + [note("../../evil", 5, "traversal")],
                         "images": {"../../evil": PNG}})
img = next(n for n in r["notes"] if n["id"] == "../../evil").get("image", "")
ok(os.path.dirname(img) == server.qc_paths(key)[2] and ".." not in os.path.basename(img), f"note id cannot escape the _qc folder ({os.path.basename(img)})")
lead_n = next(n for n in r["notes"] if n.get("source", "").startswith("Live share"))
ok(lead_n["author"] == "Lead <b>", "lead author stored as text")
s, r = req("/api/save", {"video": key, "notes": [{"id": "x"}]})
ok(s == 500, "note without frame refused")

print("6. rename: same sequence id keeps the same notes file")
ok(live.notes_key(dict(ST, name="Main v3 RENAMED")) == key, "renamed sequence -> same notes file")
req("/api/save", {"video": key, "timebase": TB, "live": dict(LIVE, name="Main v3 RENAMED"), "known": None,
                  "notes": json.load(open(jp, encoding="utf-8"))["notes"]})
ok(os.path.isfile(os.path.join(proj, "_axis", "review", "notes_Main v3 RENAMED.json")) and not os.path.exists(axis),
   "Axis copy follows the new name, stale copy removed")

print("7. legacy notes (original QC Review format) next to it")
old = os.path.join(os.path.dirname(prproj), "_qc_live", "Edit_V3 - premiere - Old Seq.live.qc.json")
json.dump({"video": old[:-8], "fps": 25.0, "notes": [{"id": "001", "frame": 50, "tc": "00:00:02:00", "seconds": 2.0, "text": "old note",
                                                         "status": "open", "strokes": [], "pin": None}],
           "updated": "2026-11-15 20:00:00"}, open(old, "w", encoding="utf-8"))

print("8. Python reader (aa_review_notes.py)")


def run(*a):
    p = subprocess.run([sys.executable, READER, proj, *a], capture_output=True, text=True, encoding="utf-8",
                       cwd=os.path.dirname(READER))
    return p.returncode, p.stdout + p.stderr


rc, out = run()
print("    " + "\n    ".join(out.strip().splitlines()[:6]) + "\n    ...")
ok(rc == 0 and "01:01:00;02" not in out and "[open]  cut the pause AND the breath  (Owner)  #002" in out, "compact line format")
ok("== Main v3 RENAMED" in out and "== Old Seq" in out and "00:00:02:00  [open]  old note" in out, "Axis + legacy sheets")
ok("lead note 7  (Lead <b>)" in out, "lead notes listed with author")
rc, out = run("--json", "--sequence", "Main v3")
j = json.loads(out)
ok(len(j) == 1 and j[0]["schema"] == "qc-review-notes/1" and j[0]["timebase"]["drop_frame"] is True, "--json + --sequence")
rc, out = run("--sequence", "Main v3", "--done", "002,900")
ok("marked done: 002, 900" in out, out.strip())
rc, out = run("--open-only", "--sequence", "Main v3")
ok("cut the pause" not in out and "from the stale window" not in out and "lead note 3" in out, "--open-only hides done notes")
src = json.load(open(jp, encoding="utf-8"))
ok({n["id"]: n["status"] for n in src["notes"]}["002"] == "done", "--done wrote the QC Review source file")
# the page's stale copy (002 still open, older updated) must not reopen it
stale = [dict(n, status="open") if n["id"] == "002" else n for n in src["notes"]]
for n in stale:
    if n["id"] == "002":
        n["updated"] = "2026-11-30T09:00:00.000Z"
req("/api/save", {"video": key, "timebase": TB, "live": dict(LIVE, name="Main v3 RENAMED"), "known": [n["id"] for n in stale], "notes": stale})
ok({n["id"]: n["status"] for n in json.load(open(jp, encoding="utf-8"))["notes"]}["002"] == "done", "panel's stale copy does not undo Claude's done")

print(f"\nserver/reader tests: {'ALL PASS' if not fails else str(fails) + ' FAILED'}   (temp: {TMP})")
if "--serve" in sys.argv:
    cur = json.load(open(jp, encoding="utf-8"))["notes"]
    cur.append(note("666", 10, XSS, author='<img src=x onerror="window.__xss=3">',
                    replies=[{"id": "1", "author": "<b>x</b>", "text": '<img src=x onerror="window.__xss=4">'}]))
    req("/api/save", {"video": key, "timebase": TB, "live": dict(LIVE, name="Main v3 RENAMED"), "known": None, "notes": cur})
    with open(os.path.join(HERE, "serve_key.txt"), "w", encoding="utf-8") as f:
        f.write(key + "\n" + prproj)
    print("serving on http://localhost:18765 - key in tests/serve_key.txt", flush=True)
    while True:
        time.sleep(1)
shutil.rmtree(TMP, ignore_errors=True)
sys.exit(1 if fails else 0)
