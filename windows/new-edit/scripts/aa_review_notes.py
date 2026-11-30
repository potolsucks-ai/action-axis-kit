"""Review notes the editor / owner left in Premiere or After Effects with the QC Review panel - no copy-paste.

usage:
  python aa_review_notes.py <project> [--sequence NAME] [--open-only] [--json] [--done ID[,ID...] --sequence NAME]

Prints every note as one line, in timeline order:
  HH:MM:SS:FF  [open]  note text  (author)
HH:MM:SS:FF is the timecode the app shows (start timecode included, ';' before the frames = drop-frame).
For maths use the note's "seconds" (from the first frame of the sequence, real time) or "frame" in --json.

Where the notes come from (first found wins per sequence / video; newest 'updated' wins on duplicates):
  1. <project>/_axis/review/notes_<sequence>.json   (QC Review 2026.11.30-axis1+, schema "qc-review-notes/1")
  2. any other _axis/review/notes_*.json under the project (prproj in a sub folder)
  3. older QC Review files under the project: _qc_live/*.live.qc.json (live notes) and <video>.qc.json (notes on
     an exported video), plus ~/QC_Review/latest.json when it points into the project
QC Review keeps no Premiere markers (it never edits the project), so there is no marker fallback.

--sequence NAME   only this sequence / comp / video (exact name, else a unique case-insensitive part of it)
--open-only       hide notes marked done
--json            machine-readable: a list of sheets [{source, timebase, counts, notes[...]}]
--done ID,...     mark those notes done after fixing them (needs --sequence; writes the QC Review notes file
                  atomically with a .bak, the panel shows them green on its next refresh)
"""
import datetime
import glob
import json
import os
import shutil
import sys

from aa_common import load, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

SCHEMA = "qc-review-notes/1"
SKIP = {"node_modules", ".git", "adobe premiere pro auto-save", "adobe premiere pro audio previews",
        "adobe premiere pro video previews", "_cache", "backups", "backup"}


# ---------- timecode (same maths as QC Review's qc_timecode.py, for older files without a stored tc) ----------
def _tc(frame, tb):
    fps = float(tb.get("fps_exact") or tb.get("fps") or 25)
    n = max(1, int(round(fps)))
    f = max(0, int(frame) + int(tb.get("start_frame") or 0))
    ntsc = abs(fps - round(fps)) > 0.005 and abs(fps - round(fps * 1.001) / 1.001) < 0.005
    drop = bool(tb.get("drop_frame")) and ntsc and n % 30 == 0
    if drop:
        d = int(round(n / 15.0))
        per10, per1 = n * 600 - d * 9, n * 60 - d
        tens, rem = divmod(f, per10)
        f += d * 9 * tens
        if rem > d:
            f += d * ((rem - d) // per1)
    s = f // n
    return "%02d:%02d:%02d%s%02d" % (s // 3600 % 24, s // 60 % 60, s % 60, ";" if drop else ":", f % n)


def _read(path):
    for p in (path, path + ".bak"):
        try:
            d = load(p)
            if isinstance(d, dict) and isinstance(d.get("notes"), list):
                return d
        except (ValueError, OSError):
            continue
    return None


def _walk(root, depth=4):
    root = os.path.abspath(root)
    base = root.rstrip(os.sep).count(os.sep)
    for d, dirs, files in os.walk(root):
        if d.count(os.sep) - base >= depth:
            dirs[:] = []
        dirs[:] = [x for x in dirs if x.lower() not in SKIP and not x.startswith(".")]
        yield d, files


def _iso(s):
    return str(s or "")


def _from_axis(path):
    d = _read(path)
    if not d or d.get("schema") != SCHEMA:
        return None
    d["_file"] = path
    return d


def _from_legacy(path):
    """Convert a QC Review .qc.json (any version) into the Axis sheet shape."""
    d = _read(path)
    if not d:
        return None
    lv = d.get("live") or {}
    tb = d.get("timebase") or {"fps": d.get("fps") or 25, "drop_frame": False, "start_frame": 0}
    video = d.get("video") or path[:-len(".qc.json")]
    name = lv.get("name") or os.path.splitext(os.path.basename(video))[0]
    if not lv and video.endswith(".live"):          # old live file without 'live': "<proj> - premiere - <seq>.live"
        parts = os.path.basename(video)[:-5].split(" - ", 2)
        if len(parts) == 3:
            lv = {"app": parts[1], "name": parts[2]}
            name = parts[2]
    notes = []
    for n in d["notes"]:
        tb2 = dict(tb, fps_exact=tb.get("fps_exact") or tb.get("fps"))
        notes.append({
            "id": str(n.get("id")), "sequence": name,
            "tc": n.get("tc"),
            "tc_out": n.get("tc_out"), "frame": n.get("frame"), "frame_out": n.get("frame_out"),
            "seconds": n.get("seconds"), "seconds_out": n.get("seconds_out"),
            "ticks": n.get("ticks"), "ticks_out": n.get("ticks_out"),
            "author": n.get("author") or "", "text": n.get("text") or "", "status": n.get("status") or "open",
            "created": n.get("created"), "updated": n.get("updated") or n.get("edited") or n.get("created"),
            "image": n.get("image"), "pin": n.get("pin"), "source": n.get("source"),
            "has_drawing": bool(n.get("strokes")),
            "replies": [{k: r.get(k) for k in ("id", "author", "text", "created")} for r in n.get("replies") or []]})
        if not notes[-1]["tc"] and n.get("frame") is not None:
            notes[-1]["tc"] = _tc(n["frame"], tb2)
    return {"schema": SCHEMA, "updated": d.get("updated"), "_file": path,
            "source": {"kind": lv.get("app") or "video", "project": lv.get("project"), "sequence": lv.get("name"),
                       "sequence_id": lv.get("id"), "video": None if lv else video, "notes_file": path},
            "timebase": tb, "notes": notes}


def find_sheets(project):
    project = os.path.abspath(project)
    sheets, seen_src = [], set()
    first = os.path.join(work(project), "review")
    axis_files = sorted(glob.glob(os.path.join(first, "notes_*.json")))
    legacy = []
    for d, files in _walk(project):
        low = d.replace("\\", "/").lower()
        if low.endswith("/_axis/review") and os.path.normcase(d) != os.path.normcase(first):
            axis_files += sorted(os.path.join(d, f) for f in files if f.startswith("notes_") and f.endswith(".json"))
        legacy += [os.path.join(d, f) for f in files if f.endswith(".qc.json")]
    latest = load(os.path.join(os.path.expanduser("~"), "QC_Review", "latest.json"), {}) or {}
    lj = latest.get("notes_json")
    if lj and os.path.normcase(os.path.abspath(lj)).startswith(os.path.normcase(project)) and lj not in legacy:
        legacy.append(lj)
    for p in axis_files:
        s = _from_axis(p)
        if s:
            sheets.append(s)
            seen_src.add(os.path.normcase(os.path.abspath(s["source"].get("notes_file") or p)))
    for p in legacy:
        if os.path.normcase(os.path.abspath(p)) in seen_src:
            continue
        s = _from_legacy(p)
        if s:
            sheets.append(s)
    # same sequence twice (renamed / old copy): keep the newest
    best = {}
    for s in sheets:
        src = s["source"]
        key = (src.get("kind"), src.get("sequence_id") or os.path.normcase(src.get("notes_file") or s["_file"]))
        if key not in best or _iso(s.get("updated")) > _iso(best[key].get("updated")):
            best[key] = s
    return sorted(best.values(), key=lambda s: _iso(s.get("updated")), reverse=True)


def title(s):
    src = s["source"]
    return src.get("sequence") or os.path.splitext(os.path.basename(src.get("video") or s["_file"]))[0]


def pick(sheets, name):
    if not name:
        return sheets
    exact = [s for s in sheets if title(s) == name]
    if exact:
        return exact
    part = [s for s in sheets if name.lower() in title(s).lower()]
    if len(part) > 1:
        sys.exit(f"--sequence '{name}' matches several: " + ", ".join(title(s) for s in part))
    return part


def mark_done(sheet, ids):
    """Set status done in the QC Review notes file (the truth) and its Axis copy. Atomic, with .bak."""
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.%f")[:-3] + "Z"
    targets = [sheet["source"].get("notes_file")]
    if sheet["_file"] not in targets:
        targets.append(sheet["_file"])
    hit = set()
    for p in targets:
        if not p or not os.path.exists(p):
            continue
        d = _read(p)
        if not d:
            continue
        for n in d["notes"]:
            if str(n.get("id")) in ids and n.get("status") != "done":
                n["status"], n["updated"] = "done", now
                hit.add(str(n.get("id")))
        if d.get("counts"):
            d["counts"]["open"] = sum(1 for n in d["notes"] if n.get("status") != "done")
            d["counts"]["done"] = len(d["notes"]) - d["counts"]["open"]
        shutil.copy2(p, p + ".bak")
        tmp = p + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(d, f, ensure_ascii=False, indent=2)
        os.replace(tmp, p)
    return sorted(hit)


def main():
    args = sys.argv[1:]
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        return
    project = args[0]
    name = args[args.index("--sequence") + 1] if "--sequence" in args else None
    open_only = "--open-only" in args
    sheets = pick(find_sheets(project), name)
    if "--done" in args:
        if len(sheets) != 1:
            sys.exit("--done needs --sequence NAME that matches exactly one sequence / video")
        ids = set(args[args.index("--done") + 1].split(","))
        print("marked done:", ", ".join(mark_done(sheets[0], ids)) or "nothing (ids not found or already done)")
        return
    if not sheets:
        print(f"no QC Review notes under {os.path.abspath(project)}" + (f" for '{name}'" if name else ""))
        return
    for s in sheets:
        s["notes"] = sorted(s["notes"], key=lambda n: (n.get("frame") or 0, str(n.get("id"))))
        if open_only:
            s["notes"] = [n for n in s["notes"] if n.get("status") != "done"]
    if "--json" in args:
        print(json.dumps([dict({k: v for k, v in s.items() if k != "_file"}, file=s["_file"]) for s in sheets],
                         ensure_ascii=False, indent=1))
        return
    for s in sheets:
        tb, src = s.get("timebase") or {}, s["source"]
        allnotes = _read(s["_file"]) or {"notes": []}
        n_open = sum(1 for n in allnotes["notes"] if n.get("status") != "done")
        print(f"== {title(s)}  ({src.get('kind')}, {tb.get('fps')} fps{' DF' if tb.get('drop_frame') else ''}, "
              f"start {tb.get('start_tc') or _tc(0, dict(tb, start_frame=tb.get('start_frame', 0)))})  "
              f"{n_open} open / {len(allnotes['notes'])} total  {s['_file']}")
        for n in s["notes"]:
            tcs = n.get("tc") or "??:??:??:??"
            if n.get("tc_out"):
                tcs += "-" + n["tc_out"]
            who = f"  ({n['author']})" if n.get("author") else ""
            text = " ".join(str(n.get("text") or "").split())
            print(f"{tcs}  [{'done' if n.get('status') == 'done' else 'open'}]  {text}{who}  #{n.get('id')}")
            for r in n.get("replies") or []:
                print(f"      reply ({r.get('author') or 'someone'}): {' '.join(str(r.get('text') or '').split())}")
            if n.get("image"):
                print(f"      frame: {n['image']}")
        print()


if __name__ == "__main__":
    main()
