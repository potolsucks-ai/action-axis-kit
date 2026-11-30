"""What changed between two revisions of a timeline? A review sheet with before/after stills of every changed spot.
usage:
  python aa_changes.py <project> <before_snapshot.tsv> <after_snapshot.tsv> [--notes notes.txt] [--stills <dir>]
                       [--out <dir>] [--notes-on before|after] [--note-window 6] [--max-stills 250] [--no-audio]

  Snapshots come from AA.snapshot(path, seq) in aa_build.jsx (kind track start end in out disabled name media, ticks).
  Writes <project>/_axis/reports/changes_<before>_vs_<after>.html (+ .md summary, images in changes_<..>_img/).
  --out <dir>      write the report there instead (nothing is written into the project).
  --stills <dir>   AE stills from AX.qcFrames (<comp>__first/a/b/last.png); used for .aep / Dynamic Link clips.
  --notes <file>   client notes, one per line: "03:12 make the logo bigger", "1:03:12:05 ...", "[00:45] ...".
                   2 parts = MM:SS, 4 parts = HH:MM:SS:FF, 3 parts = HH:MM:SS if it fits the sequence else MM:SS:FF.
                   Notes are timed on the BEFORE cut by default (the client reviewed it); --notes-on after to switch.
                   Each note is attached to the nearest change within --note-window seconds; the rest are listed as
                   "no change found near this note" (so nothing the client asked for is silently missed).
Nothing is rendered from Premiere/AE: video stills come from the SOURCE media with ffmpeg, graphics from AE stills
(or a grey placeholder card). Changes: added, removed, moved, trimmed/cut (with the words removed when
_axis/transcripts/<media stem>.json exists), enabled/disabled, swapped media, moved to another track, speed. A ripple
(everything after a point shifted by the same amount) is reported once, not as hundreds of moves.
"""
import argparse
import hashlib
import html
import os
import re
import shutil
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from aa_common import load, tc  # noqa: E402

TPS = 254016000000
GFX_EXT = {".aep", ".aepx", ".mogrt"}
IMG_EXT = {".png", ".jpg", ".jpeg", ".psd", ".tif", ".tiff", ".bmp", ".gif", ".webp", ".ai"}
AUD_EXT = {".wav", ".mp3", ".m4a", ".aif", ".aiff", ".flac", ".aac", ".ogg"}
STILL_TAGS = (("first", 0.0), ("a", 1 / 3), ("b", 2 / 3), ("last", 1.0))


# ---------------------------------------------------------------- snapshot
def read_snapshot(path):
    seq, fps, rows = "", 25.0, []
    with open(path, encoding="utf-8-sig") as f:
        for i, line in enumerate(f):
            p = line.rstrip("\r\n").split("\t")
            if p[0] == "#seq":
                seq = p[1] if len(p) > 1 else ""
                try:
                    fps = TPS / float(p[2])
                except (IndexError, ValueError, ZeroDivisionError):
                    pass
                continue
            if len(p) < 9 or p[0] not in ("V", "A"):
                continue
            try:
                r = {"kind": p[0], "track": int(p[1]), "start": int(p[2]) / TPS, "end": int(p[3]) / TPS,
                     "in": int(p[4]) / TPS, "out": int(p[5]) / TPS, "off": p[6] == "1", "name": p[7], "media": p[8],
                     "id": i}
            except ValueError:
                continue
            r["mkey"] = r["media"].replace("\\", "/").lower() or ("name:" + r["name"].lower())
            r["ext"] = os.path.splitext(r["media"])[1].lower()
            if r["ext"] in GFX_EXT:  # every Dynamic Link comp shares the .aep path: the comp (clip) name tells them apart
                r["mkey"] += "|" + r["name"].lower()
            rows.append(r)
    return seq, fps, rows


def dur(r):
    return r["end"] - r["start"]


def speed(r):
    d = dur(r)
    return (r["out"] - r["in"]) / d if d > 1e-9 else 1.0


def safe_name(name):
    return re.sub(r"[^A-Za-z0-9_\-]", "_", name)


class Ctx:
    pass


C = Ctx()


def still_base(r):
    """AE still prefix for a clip if --stills has one (comp name, with or without ' Linked Comp' / extension)."""
    if not C.stills:
        return None
    cands = [r["name"], re.sub(r"\s*(Linked Comp|/.*)$", "", r["name"], flags=re.I), os.path.splitext(r["name"])[0]]
    for c in cands:
        s = safe_name(c)
        if s in C.stills:
            return s
    return None


def ctype(r):
    if r["kind"] == "A":
        return "A-roll audio" if r["mkey"] in C.v1_media or r["mkey"] in C.cams.get("cam1", ()) else ("Music" if "music" in (r["name"] + r["media"]).lower() else "Sound")
    if r["ext"] in GFX_EXT or still_base(r):
        return "Graphic"
    if r["mkey"] in C.cams.get("cam2", ()):
        return "Cam 2"
    if r["ext"] in IMG_EXT:
        return "Image"
    if not r["media"]:
        return "Nested sequence" if r["track"] == 1 else "Graphic"
    if r["track"] == 1 or r["mkey"] in C.v1_media:
        return "A-roll"
    return "B-roll"


def label(r):
    t = ctype(r)
    nm = os.path.splitext(r["name"])[0] if t in ("Graphic", "Image", "Sound", "Music", "B-roll") else ""
    nm = re.sub(r"\s*Linked Comp.*$", "", nm, flags=re.I)
    return f"{t} '{nm[:48]}'" if nm else t


def trk(r):
    return "{TR}"  # filled in per row, so the same change on several tracks (multicam copies) reads as one line


def trk_real(r):
    return f"{r['kind']}{r['track']}"


# ---------------------------------------------------------------- ripple
def build_ripples(pairs, fps):
    """pairs = exact (old, new) matches. Piecewise-constant shift of the spine (V1, else busiest track) over old time."""
    by_track = {}
    for o, n in pairs:
        if o["kind"] == "V":
            by_track.setdefault(o["track"], []).append((o, n))
    if not by_track:
        return []
    spine = by_track.get(1) if len(by_track.get(1, [])) >= 3 else max(by_track.values(), key=len)
    spine = sorted(spine, key=lambda p: p[0]["start"])
    d = [round((n["start"] - o["start"]) * fps) for o, n in spine]
    runs = []  # [delta_frames, first_index, count]
    for i, x in enumerate(d):
        if runs and runs[-1][0] == x:
            runs[-1][2] += 1
        else:
            runs.append([x, i, 1])
    # a single clip whose delta differs from both neighbours (that agree) is a moved clip, not a ripple
    clean = []
    for k, r in enumerate(runs):
        if r[2] == 1 and 0 < k < len(runs) - 1 and runs[k - 1][0] == runs[k + 1][0]:
            continue
        if clean and clean[-1][0] == r[0]:
            clean[-1][2] += r[2]
        else:
            clean.append(list(r))
    pts, prev = [], 0
    for x, i, cnt in clean:
        if x != prev:
            o, n = spine[i]
            pts.append({"old": o["start"], "new": n["start"], "frames": x, "delta": x / fps, "step": (x - prev) / fps})
        prev = x
    return pts


def shift_old(t, ripples):
    s = 0.0
    for p in ripples:
        if t >= p["old"] - 1e-6:
            s = p["delta"]
    return s


def shift_new(t, ripples):
    s = 0.0
    for p in ripples:
        if t >= p["new"] - 1e-6:
            s = p["delta"]
    return s


# ---------------------------------------------------------------- transcript words for trims
def words_for(media):
    if media in C.words_cache:
        return C.words_cache[media]
    stem = os.path.splitext(os.path.basename(media.replace("\\", "/")))[0]
    T = load(os.path.join(C.project, "_axis", "transcripts", stem + ".json")) if stem else None
    w = (T or {}).get("words") or []
    al = (T or {}).get("aligned") or []
    out = []
    for i, x in enumerate(w):
        a = al[i] if i < len(al) and al[i] else None
        out.append(((a or x)[0], (a or x)[1], str(x[2]).strip()))
    C.words_cache[media] = out
    return out


def words_in(media, a, b):
    ws = [w[2] for w in words_for(media) if a <= (w[0] + w[1]) / 2 < b]
    if not ws:
        return ""
    s = " ".join(ws)
    return s if len(s) <= 70 else s[:67].rsplit(" ", 1)[0] + "..."


def subtract(rng, parts):
    """[a,b] minus union of parts -> list of [a,b]."""
    out = [list(rng)]
    for p0, p1 in sorted(parts):
        nxt = []
        for a, b in out:
            if p1 <= a or p0 >= b:
                nxt.append([a, b])
                continue
            if p0 > a:
                nxt.append([a, p0])
            if p1 < b:
                nxt.append([p1, b])
        out = nxt
    return out


# ---------------------------------------------------------------- diff
def diff(old, new, fps):
    hf = 0.5 / fps
    fr = lambda t: round(t * fps)  # noqa: E731
    chg = []
    # 1) exact: same kind/track/media/in+out frames (trims go to pass 2 so razor-cut parts are seen together)
    pool = {}
    for r in new:
        pool.setdefault((r["kind"], r["track"], r["mkey"], fr(r["in"]), fr(r["out"])), []).append(r)
    pairs, lo = [], []
    for o in sorted(old, key=lambda r: r["start"]):
        c = pool.get((o["kind"], o["track"], o["mkey"], fr(o["in"]), fr(o["out"])))
        if c:
            n = min(c, key=lambda r: abs(r["start"] - o["start"]))
            c.remove(n)
            pairs.append((o, n))
        else:
            lo.append(o)
    ln = [r for c in pool.values() for r in c]
    ripples = build_ripples(pairs, fps)

    def ev(t, o=None, n=None, **k):
        e = {"type": t, "o": o, "n": n}
        e.update(k)
        chg.append(e)
        return e

    def check_pair(o, n, moved_ok=True):
        exp = o["start"] + shift_old(o["start"], ripples)
        rel = n["start"] - exp
        src_same = abs(o["in"] - n["in"]) <= hf and abs(o["out"] - n["out"]) <= hf
        if not src_same or abs(dur(o) - dur(n)) > hf:
            trim(o, [n])
        elif moved_ok and abs(rel) > hf:
            ev("moved", o, n, rel=rel, rides=abs(n["start"] - o["start"]) > hf)
        if o["off"] != n["off"]:
            ev("disabled" if n["off"] else "enabled", o, n)

    def trim(o, parts):
        rem = subtract((o["in"], o["out"]), [(p["in"], p["out"]) for p in parts])
        add = []
        for p in parts:
            add += subtract((p["in"], p["out"]), [(o["in"], o["out"])])
        rem = [x for x in rem if x[1] - x[0] > hf * speed(o)]
        add = [x for x in add if x[1] - x[0] > hf]
        if not rem and not add:
            ev("speed", o, parts[0])
            return
        ev("trimmed", o, parts[0], parts=parts, rem=rem, add=add)

    for o, n in pairs:
        check_pair(o, n)

    # 2) trims / razor cuts: same kind/track/media, overlapping source range, near in time
    claimed = set()
    rest_o = []
    for o in lo:
        exp = o["start"] + shift_old(o["start"], ripples)
        cands = [n for n in ln if n["id"] not in claimed and n["kind"] == o["kind"] and n["track"] == o["track"]
                 and n["mkey"] == o["mkey"] and n["in"] < o["out"] - hf and o["in"] < n["out"] - hf
                 and abs(n["start"] - exp) <= dur(o) + 2.0]
        if not cands:
            rest_o.append(o)
            continue
        for n in cands:
            claimed.add(n["id"])
        cands.sort(key=lambda r: r["start"])
        trim(o, cands)
        if o["off"] != cands[0]["off"]:
            ev("disabled" if cands[0]["off"] else "enabled", o, cands[0])
    rest_n = [n for n in ln if n["id"] not in claimed]

    # 3) moved to another track (same media + in-point)
    claimed = set()
    rest_o2 = []
    for o in rest_o:
        c = [n for n in rest_n if n["id"] not in claimed and n["kind"] == o["kind"] and n["mkey"] == o["mkey"]
             and fr(n["in"]) == fr(o["in"])]
        if c:
            n = min(c, key=lambda r: abs(r["start"] - o["start"]))
            claimed.add(n["id"])
            ev("track", o, n)
            check_pair(o, n, moved_ok=False)
        else:
            rest_o2.append(o)
    rest_n = [n for n in rest_n if n["id"] not in claimed]

    # 4) swapped media: same kind/track, mostly the same timeline span
    claimed = set()
    removed = []
    for o in rest_o2:
        exp0 = o["start"] + shift_old(o["start"], ripples)
        exp1 = exp0 + dur(o)
        best, bo = None, 0.0
        for n in rest_n:
            if n["id"] in claimed or n["kind"] != o["kind"] or n["track"] != o["track"]:
                continue
            ov = min(exp1, n["end"]) - max(exp0, n["start"])
            if ov > 0.5 * max(dur(o), dur(n)) and ov > bo:
                best, bo = n, ov
        if best:
            claimed.add(best["id"])
            ev("swapped", o, best)
        else:
            removed.append(o)
    for o in removed:
        ev("removed", o, None)
    for n in rest_n:
        if n["id"] not in claimed:
            ev("added", None, n)

    # moves that only follow the ripple are not changes
    chg = [e for e in chg if not (e["type"] == "moved" and abs(e["rel"]) <= hf)]
    for p in ripples:
        p["riders"] = sum(1 for o, n in pairs if abs(n["start"] - o["start"]) > hf and o["start"] >= p["old"] - hf)
    return chg, ripples, len(pairs)


# ---------------------------------------------------------------- describe / place
def fmt_s(x):
    return f"{x:.2f}".rstrip("0").rstrip(".") + " s"


def describe(e, fps):
    o, n, t = e["o"], e["n"], e["type"]
    r = n or o
    lab, tr = label(r), trk(r)
    if t == "added":
        return f"{lab} added on {tr} ({fmt_s(dur(n))})" + (" - disabled" if n["off"] else "")
    if t == "removed":
        return f"{lab} removed from {tr} ({fmt_s(dur(o))})"
    if t == "moved":
        if not e.get("rides"):
            return f"{lab} on {tr} did NOT move with the ripple - now {fmt_s(abs(e['rel']))} " + \
                ("later" if e["rel"] > 0 else "earlier") + " than the picture under it"
        return f"{lab} on {tr} moved {'+' if e['rel'] > 0 else '-'}{fmt_s(abs(e['rel']))}: {tc(o['start'], fps)} -> {tc(n['start'], fps)}"
    if t == "disabled":
        return f"{lab} on {tr} disabled"
    if t == "enabled":
        return f"{lab} on {tr} enabled again"
    if t == "track":
        return f"{lab} moved from {trk_real(o)} to {trk_real(n)}"
    if t == "swapped":
        return f"{trk(o)}: {label(o)} swapped for {label(n)}"
    if t == "speed":
        return f"{lab} on {tr} speed changed ({fmt_s(dur(o))} -> {fmt_s(dur(n))})"
    if t == "trimmed" and len(e["parts"]) == 1:
        p, sp, hf = e["parts"][0], max(speed(o), 1e-6), 0.5 / fps
        head, tail = (p["in"] - o["in"]) / sp, (p["out"] - o["out"]) / sp
        if abs(head) > hf and abs(head - tail) <= hf:
            return f"{lab} on {tr} slipped {'+' if head > 0 else '-'}{fmt_s(abs(head))} in the source (same length)"
        bits = []

        def said(a, b):
            w = words_in(o["media"], a, b)
            return f" ('{w}')" if w else ""
        if head > hf:
            bits.append(f"start trimmed {fmt_s(head)}{said(o['in'], p['in'])}")
        elif head < -hf:
            bits.append(f"start extended {fmt_s(-head)}{said(p['in'], o['in'])}")
        if tail < -hf:
            bits.append(f"end trimmed {fmt_s(-tail)}{said(p['out'], o['out'])}")
        elif tail > hf:
            bits.append(f"end extended {fmt_s(tail)}{said(o['out'], p['out'])}")
        return f"{lab} on {tr}: " + ", ".join(bits or ["re-trimmed"])
    if t == "trimmed":
        bits = []
        for a, b in e["rem"]:
            w = words_in(o["media"], a, b)
            where = "start" if abs(a - o["in"]) < 1e-3 else ("end" if abs(b - o["out"]) < 1e-3 else "middle")
            bits.append((f"'{w}' removed" if w else f"{fmt_s((b - a) / max(speed(o), 1e-6))} cut") +
                        (f" from the {where}" if not w else "") + (f", {fmt_s((b - a) / max(speed(o), 1e-6))}" if w else ""))
        for a, b in e["add"]:
            w = words_in(o["media"], a, b)
            bits.append(f"'{w}' added back, {fmt_s(b - a)}" if w else f"{fmt_s(b - a)} extended")
        verb = "cut" if len(e["parts"]) > 1 else ("trimmed" if e["rem"] and not e["add"] else
                                                  "extended" if e["add"] and not e["rem"] else "re-trimmed")
        return f"{lab} {verb} on {tr}: " + "; ".join(bits)
    return f"{lab} {t}"


def place(e, fps, ripples):
    """(t_before, t_after) timeline times for the stills + the focus clips."""
    o, n, t = e["o"], e["n"], e["type"]
    f1 = 1.0 / fps

    def inside(r):
        d = dur(r)
        return r["start"] + (d / 3 if ctype(r) == "Graphic" else min(d / 3, 1.5))

    if t == "added":
        ta = inside(n)
        return ta - shift_new(ta, ripples), ta, n["start"] - shift_new(n["start"], ripples), n["start"]
    if t == "removed":
        tb = inside(o)
        return tb, tb + shift_old(tb, ripples), o["start"], o["start"] + shift_old(o["start"], ripples)
    if t == "trimmed":
        segs = e["rem"] or e["add"]
        a, b = segs[0]
        sp = max(speed(o), 1e-6)
        if e["rem"]:
            tb = o["start"] + (a - o["in"]) / sp + f1
            prev = [p for p in e["parts"] if abs(p["out"] - a) < 2 * f1]
            nxt = [p for p in e["parts"] if abs(p["in"] - b) < 2 * f1]
            ta = prev[0]["end"] + 0.5 * f1 if prev else (nxt[0]["start"] + 0.5 * f1 if nxt else tb + shift_old(tb, ripples))
        else:
            p = e["parts"][0]
            ta = p["start"] + max(0.0, (a - p["in"]) / max(speed(p), 1e-6)) + f1
            tb = min(max(o["start"], ta - shift_new(ta, ripples)), o["end"] - f1)
        return tb, ta, tb - f1, ta - 0.5 * f1
    return inside(o), inside(n), o["start"], n["start"]


# ---------------------------------------------------------------- stills
def covering(rows, t):
    return [r for r in rows if r["kind"] == "V" and r["start"] - 1e-6 <= t < r["end"] and not r["off"]]


def svg_card(path, title, sub=""):
    t, s = html.escape(title[:40]), html.escape(sub[:60])
    with open(path, "w", encoding="utf-8") as f:
        f.write('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">'
                '<rect width="640" height="360" fill="#d9d9d9"/>'
                '<text x="320" y="176" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" '
                f'font-size="28" font-weight="600" fill="#444">{t}</text>'
                '<text x="320" y="214" text-anchor="middle" font-family="Segoe UI,Helvetica,Arial,sans-serif" '
                f'font-size="18" fill="#666">{s}</text></svg>')


def src_frame(r, t):
    """Job for a video/image frame of clip r at timeline time t -> (key, kind, args)."""
    s = r["in"] + max(0.0, t - r["start"]) * speed(r)
    if not r["media"] or not os.path.exists(r["media"]):
        return None
    if r["ext"] in IMG_EXT:
        s = 0.0
    key = hashlib.md5(f"{r['mkey']}|{round(s * C.fps)}".encode("utf-8")).hexdigest()[:12]
    return key, r["media"], s


def gfx_still(r, t):
    b = still_base(r)
    if not b:
        return None
    frac = (t - r["start"]) / max(dur(r), 1e-6)
    tags = [x for x in STILL_TAGS if os.path.exists(os.path.join(C.stills_dir, f"{b}__{x[0]}.png"))]
    if not tags:
        return None
    tag = min(tags, key=lambda x: abs(x[1] - frac))[0]
    return os.path.join(C.stills_dir, f"{b}__{tag}.png")


def plan_still(rows, t, focus):
    """-> dict describing the picture: base video frame + optional graphic overlay, or a placeholder."""
    stack = covering(rows, t)
    if focus is not None and not focus["off"] and focus["kind"] == "V" and focus["start"] - 1e-6 <= t < focus["end"] + 1e-6:
        gfx = focus if ctype(focus) in ("Graphic", "Nested sequence") and focus["track"] > 1 else None
        base = None if gfx else focus
        if base is not None:  # a video focus still shows the graphic the viewer sees on top of it
            gs = [r for r in stack if ctype(r) == "Graphic" and r["track"] > base["track"]]
            gfx = max(gs, key=lambda r: r["track"]) if gs else None
    else:
        gs = [r for r in stack if ctype(r) == "Graphic"]
        gfx = max(gs, key=lambda r: r["track"]) if gs else None
        base = None
    if base is None:
        vs = sorted([r for r in stack if ctype(r) not in ("Graphic",)], key=lambda r: r["track"])
        base = vs[0] if vs else None
    return {"base": base, "gfx": gfx, "t": t}


def run_ffmpeg(job):
    key, media, s, dst = job
    if os.path.exists(dst):
        return True
    cmd = [C.ffmpeg, "-v", "error", "-y"]
    if os.path.splitext(media)[1].lower() not in IMG_EXT:
        cmd += ["-ss", f"{s:.3f}"]
    cmd += ["-i", media, "-frames:v", "1", "-vf", "scale=640:-2", "-q:v", "4", dst]
    try:
        subprocess.run(cmd, capture_output=True, timeout=90)
    except Exception:
        return False
    return os.path.exists(dst)


def render_stills(items, img_dir, rel):
    """items: list of (slot_key, plan). Returns {slot_key: relative image path}."""
    jobs, out = {}, {}
    for _, p in items:
        if p["base"] is not None and C.ffmpeg:
            j = src_frame(p["base"], p["t"])
            if j:
                p["job"] = j[0]
                jobs[j[0]] = (j[0], j[1], j[2], os.path.join(img_dir, f"src_{j[0]}.jpg"))
    with ThreadPoolExecutor(max_workers=4) as ex:
        ok = dict(zip(jobs.keys(), ex.map(run_ffmpeg, jobs.values())))
    try:
        from PIL import Image
    except ImportError:
        Image = None
    for slot, p in items:
        base = jobs[p["job"]][3] if p.get("job") and ok.get(p["job"]) else None
        g = p["gfx"]
        gpng = gfx_still(g, p["t"]) if g else None
        name = None
        if g and gpng:
            name = f"{slot}.jpg"
            dst = os.path.join(img_dir, name)
            if Image:
                try:
                    im = Image.open(gpng).convert("RGBA")
                    w = 640
                    im = im.resize((w, max(1, round(im.height * w / im.width))))
                    bg = Image.open(base).convert("RGBA").resize(im.size) if base else Image.new("RGBA", im.size, (40, 40, 40, 255))
                    bg.alpha_composite(im)
                    bg.convert("RGB").save(dst, quality=85)
                except Exception:
                    name = f"{slot}.png"
                    shutil.copyfile(gpng, os.path.join(img_dir, name))
            else:
                name = f"{slot}.png"
                shutil.copyfile(gpng, os.path.join(img_dir, name))
        elif g:
            name = f"{slot}.svg"
            nm = re.sub(r"\s*Linked Comp.*$", "", os.path.splitext(g["name"])[0], flags=re.I)
            svg_card(os.path.join(img_dir, name), nm or "Graphic", f"graphic on {trk_real(g)} - no AE still")
        elif base:
            name = os.path.basename(base)
        else:
            name = f"{slot}.svg"
            b = p["base"]
            if b is None:
                svg_card(os.path.join(img_dir, name), "Empty", "no picture on the timeline here")
            elif not b["media"]:
                svg_card(os.path.join(img_dir, name), b["name"] or "Nested", "nested sequence - no source frame")
            else:
                svg_card(os.path.join(img_dir, name), os.path.basename(b["media"].replace("\\", "/")), "media offline")
        out[slot] = rel + "/" + name
    return out


# ---------------------------------------------------------------- notes
def parse_tc(s, fps, seq_len):
    s = s.strip().strip("[]()@").rstrip(":-")
    parts = s.split(":")
    try:
        if len(parts) == 2:
            return int(parts[0]) * 60 + float(parts[1])
        if len(parts) == 4:
            h, m, sec, f = (int(x) for x in parts)
            return h * 3600 + m * 60 + sec + f / fps
        if len(parts) == 3:
            a, b, c = parts
            hms = int(a) * 3600 + int(b) * 60 + float(c)
            if int(a) == 0 or hms <= seq_len + 60 or float(c) >= round(fps):
                return hms
            return int(a) * 60 + int(b) + float(c) / fps
    except ValueError:
        return None
    return None


def read_notes(path, fps, seq_len):
    out = []
    for line in open(path, encoding="utf-8-sig"):
        line = line.strip()
        m = re.match(r"^\W*?(\[?\(?@?\d{1,2}(?::\d{1,2}){1,3}(?:\.\d+)?\]?\)?)\s*[-:–—]?\s*(.*)$", line)
        if not m:
            continue
        t = parse_tc(m.group(1), fps, seq_len)
        if t is not None:
            out.append({"t": t, "raw": m.group(1).strip("[]()@"), "text": m.group(2).strip() or line})
    return out


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description="before/after change sheet between two AA.snapshot TSVs")
    ap.add_argument("project")
    ap.add_argument("before")
    ap.add_argument("after")
    ap.add_argument("--notes")
    ap.add_argument("--stills")
    ap.add_argument("--out")
    ap.add_argument("--notes-on", choices=("before", "after"), default="before")
    ap.add_argument("--note-window", type=float, default=6.0)
    ap.add_argument("--max-stills", type=int, default=250, help="rows that get stills (rest are text only)")
    ap.add_argument("--no-audio", action="store_true", help="ignore audio-only changes (SFX, music)")
    a = ap.parse_args()

    C.project = os.path.abspath(a.project)
    C.words_cache = {}
    C.stills_dir = os.path.abspath(a.stills) if a.stills else None
    C.stills = set()
    if C.stills_dir and os.path.isdir(C.stills_dir):
        for f in os.listdir(C.stills_dir):
            m = re.match(r"^(.*)__(first|a|b|last)\.png$", f, re.I)
            if m:
                C.stills.add(m.group(1))
    C.ffmpeg = shutil.which("ffmpeg")
    if not C.ffmpeg:
        print("ffmpeg not found on PATH - video stills become placeholder cards")

    seq_b, fps_b, old = read_snapshot(a.before)
    seq_a, fps, new = read_snapshot(a.after)
    if abs(fps - fps_b) > 0.01:
        print(f"warning: frame rates differ ({fps_b:.3f} vs {fps:.3f}); using {fps:.3f}")
    C.fps = fps
    P = load(os.path.join(C.project, "_axis", "project.json")) or {}
    C.cams = {k: {str(x).replace("\\", "/").lower() for x in (v or [])} for k, v in (P.get("roles") or {}).items()
              if k in ("cam1", "cam2") and isinstance(v, list)}
    C.v1_media = {r["mkey"] for r in old + new if r["kind"] == "V" and r["track"] == 1 and r["media"]}

    chg, ripples, n_same = diff(old, new, fps)

    # linked audio of a video change -> folded into the video row
    hf = 0.5 / fps
    vids = [e for e in chg if (e["n"] or e["o"])["kind"] == "V"]
    for e in chg:
        r = e["n"] or e["o"]
        if r["kind"] != "A":
            continue
        for v in vids:
            vr = v["n"] or v["o"]
            if v["type"] == e["type"] and vr["mkey"] == r["mkey"] and abs(vr["start"] - r["start"]) <= hf:
                e["folded"] = True
                v["audio"] = True
                break
        if a.no_audio and ctype(r) in ("Sound", "Music"):
            e["folded"] = True
    shown = [e for e in chg if not e.get("folded")]

    # timeline position of every change + ripple rows
    for e in shown:
        e["tb"], e["ta"], e["bt"], e["at"] = place(e, fps, ripples)
        e["text"] = describe(e, fps)
        e["tracks"] = [trk_real(e["n"] or e["o"])]
    for p in ripples:
        shown.append({"type": "ripple", "o": None, "n": None, "tb": p["old"], "ta": p["new"], "bt": p["old"], "at": p["new"], "rip": p,
                      "text": f"Everything after {tc(p['new'], fps)} moved {'+' if p['step'] > 0 else '-'}{fmt_s(abs(p['step']))}"
                              f" (ripple, {p['riders']} clips rode along - not listed one by one)"})

    # group per timeline spot (after-timeline clock)
    shown.sort(key=lambda e: (e["at"], e["type"] == "ripple"))
    groups = []
    for e in shown:
        if groups and e["at"] - groups[-1][-1]["at"] <= 0.5 and not (e["type"] == "ripple") and groups[-1][0]["type"] != "ripple":
            groups[-1].append(e)
        else:
            groups.append([e])

    for gi, g in enumerate(groups):  # same change on several tracks (multicam copies) -> one line
        merged, seen = [], {}
        for e in g:
            k = (e["type"], e["text"])
            if k in seen and e["type"] != "ripple":
                m = seen[k]
                m["tracks"] += [x for x in e["tracks"] if x not in m["tracks"]]
                m["audio"] = m.get("audio") or e.get("audio")
                m.setdefault("notes", []).extend(e.get("notes", []))
                continue
            seen[k] = e
            merged.append(e)
        groups[gi] = merged
    for g in groups:
        for e in g:
            if e["type"] != "ripple":
                e["text"] = e["text"].replace("{TR}", ", ".join(e["tracks"])) + (" (with its audio)" if e.get("audio") else "")
    prio = {"Graphic": 0, "Image": 1, "B-roll": 2, "A-roll": 3, "Nested sequence": 3, "A-roll audio": 5, "Sound": 6, "Music": 7}
    for g in groups:
        g.sort(key=lambda e: (e["type"] == "ripple", prio.get(ctype(e["n"] or e["o"]), 9) if e["type"] != "ripple" else 0))

    # client notes
    seq_len = max([r["end"] for r in old + new] or [0])
    notes = read_notes(a.notes, fps, seq_len) if a.notes and os.path.exists(a.notes) else []
    unmatched = []
    for nt in notes:
        key = "bt" if a.notes_on == "before" else "at"
        best = min(groups, key=lambda g: abs(g[0][key] - nt["t"]), default=None)
        if best and abs(best[0][key] - nt["t"]) <= a.note_window:
            best[0].setdefault("notes", []).append(nt)
        else:
            unmatched.append(nt)

    # output paths
    stem = f"changes_{os.path.splitext(os.path.basename(a.before))[0]}_vs_{os.path.splitext(os.path.basename(a.after))[0]}"
    stem = re.sub(r"[^\w\-.]", "_", stem)
    out_dir = os.path.abspath(a.out) if a.out else os.path.join(C.project, "_axis", "reports")
    os.makedirs(out_dir, exist_ok=True)
    img_rel = stem + "_img"
    img_dir = os.path.join(out_dir, img_rel)
    os.makedirs(img_dir, exist_ok=True)

    items = []
    for gi, g in enumerate(groups):
        e = g[0]
        if e["type"] == "ripple" or gi >= a.max_stills:
            continue
        r = e["n"] or e["o"]
        if r["kind"] == "A":  # audio change: show the picture at that spot
            fb, fa = None, None
        else:
            fb, fa = e["o"], e["n"]
            if e["type"] == "trimmed":  # the part of the cut clip that is on screen at the after-time
                fa = next((p for p in e["parts"] if p["start"] - 1e-6 <= e["ta"] < p["end"]), None)
        items.append((f"g{gi:04d}_b", plan_still(old, e["tb"], fb)))
        items.append((f"g{gi:04d}_a", plan_still(new, e["ta"], fa)))
    imgs = render_stills(items, img_dir, img_rel)

    # counts
    cnt = {}
    for e in chg:
        if not e.get("folded"):
            cnt[e["type"]] = cnt.get(e["type"], 0) + 1
    cnt_r = len(ripples)
    order = [("added", "added"), ("removed", "removed"), ("trimmed", "trimmed / cut"), ("moved", "moved"),
             ("track", "changed track"), ("swapped", "swapped"), ("disabled", "disabled"), ("enabled", "enabled"),
             ("speed", "speed")]
    chips = [(cnt[k], lab) for k, lab in order if cnt.get(k)] + ([(cnt_r, "ripple" + ("s" if cnt_r > 1 else ""))] if cnt_r else [])

    write_html(os.path.join(out_dir, stem + ".html"), seq_b, seq_a, a, fps, groups, imgs, chips, unmatched, n_same, notes)
    write_md(os.path.join(out_dir, stem + ".md"), seq_b, seq_a, a, fps, groups, chips, unmatched)
    print(f"{len(groups)} changed spots ({sum(cnt.values())} changes, {cnt_r} ripple(s), {n_same} clips matched)")
    print(f"-> {os.path.join(out_dir, stem + '.html')}")
    if notes:
        print(f"notes: {len(notes) - len(unmatched)} matched, {len(unmatched)} with no change nearby")
    return 0


CSS = """
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#fff;color:#1d1d1f;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:28px 20px 60px}
h1{font-size:22px;margin:0 0 4px;font-weight:650}
.sub{color:#6e6e73;margin:0 0 16px}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 24px}
.chip{border:1px solid #e3e3e6;border-radius:6px;padding:4px 10px;font-size:13px;color:#3a3a3c;background:#fafafa}
.chip b{font-variant-numeric:tabular-nums}
.row{display:grid;grid-template-columns:150px 1fr;gap:18px;padding:18px 0;border-top:1px solid #ececef}
.tc{font-weight:700;font-variant-numeric:tabular-nums;font-size:16px}
.was{color:#8e8e93;font-size:12.5px;font-variant-numeric:tabular-nums;margin-top:2px}
.what{margin:0 0 10px;padding:0;list-style:none}
.what li{margin:0 0 3px}
.what li.ripple{color:#7a4b00}
.note{background:#fff8e6;border-left:3px solid #e0a100;padding:6px 10px;margin:0 0 10px;font-size:14px}
.note b{font-weight:650}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:820px}
figure{margin:0}
figure img{width:100%;height:auto;display:block;border-radius:4px;background:#eee;border:1px solid #e5e5e5}
figcaption{font-size:12px;color:#6e6e73;margin-top:4px}
.miss{margin-top:30px;border-top:2px solid #1d1d1f;padding-top:14px}
@media (max-width:700px){.row{grid-template-columns:1fr;gap:6px}.pair{grid-template-columns:1fr 1fr}}
"""


def write_html(path, seq_b, seq_a, a, fps, groups, imgs, chips, unmatched, n_same, notes):
    E = html.escape
    o = ["<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>",
         f"<title>Changes {E(seq_b)} vs {E(seq_a)}</title><style>{CSS}</style></head><body><div class='wrap'>",
         f"<h1>What changed: {E(os.path.basename(a.before))} &rarr; {E(os.path.basename(a.after))}</h1>",
         f"<p class='sub'>Sequence <b>{E(seq_b)}</b> &rarr; <b>{E(seq_a)}</b> &middot; {fps:.3f} fps &middot; "
         f"{len(groups)} changed spot{'s' if len(groups) != 1 else ''} &middot; {n_same} clips unchanged in place"
         + (f" &middot; {len(notes)} client notes" if notes else "") + "</p>",
         "<div class='chips'>" + "".join(f"<span class='chip'><b>{n}</b> {E(lab)}</span>" for n, lab in chips) + "</div>"]
    if not groups:
        o.append("<p>No differences.</p>")
    for gi, g in enumerate(groups):
        e0 = g[0]
        o.append(f"<section class='row' id='c{gi + 1}'><div><div class='tc'>{tc(e0['at'], fps)}</div>"
                 f"<div class='was'>was {tc(e0['bt'], fps)}</div></div><div>")
        o.append("<ul class='what'>" + "".join(
            f"<li class='{'ripple' if e['type'] == 'ripple' else ''}'>{E(e['text'])}</li>" for e in g) + "</ul>")
        for e in g:
            for nt in e.get("notes", []):
                o.append(f"<div class='note'><b>Client note</b> ({E(nt['raw'])}): {E(nt['text'])}</div>")
        b, af = imgs.get(f"g{gi:04d}_b"), imgs.get(f"g{gi:04d}_a")
        if b and af:
            o.append("<div class='pair'>"
                     f"<figure><a href='{E(b)}'><img src='{E(b)}' alt='before' loading='lazy'></a><figcaption>Before &middot; {tc(e0['tb'], fps)}</figcaption></figure>"
                     f"<figure><a href='{E(af)}'><img src='{E(af)}' alt='after' loading='lazy'></a><figcaption>After &middot; {tc(e0['ta'], fps)}</figcaption></figure>"
                     "</div>")
        o.append("</div></section>")
    if unmatched:
        o.append("<div class='miss'><h2 style='font-size:17px;margin:0 0 8px'>Client notes with no change nearby</h2><ul>")
        o += [f"<li><b>{E(nt['raw'])}</b> {E(nt['text'])}</li>" for nt in unmatched]
        o.append("</ul></div>")
    o.append("</div></body></html>")
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(o))


def write_md(path, seq_b, seq_a, a, fps, groups, chips, unmatched):
    L = [f"# What changed: {os.path.basename(a.before)} -> {os.path.basename(a.after)}", "",
         f"Sequence **{seq_b}** -> **{seq_a}**, {len(groups)} changed spots: " + ", ".join(f"{n} {lab}" for n, lab in chips), ""]
    for g in groups:
        L.append(f"- **{tc(g[0]['at'], fps)}** (was {tc(g[0]['bt'], fps)}): " + "; ".join(e["text"] for e in g))
        for e in g:
            for nt in e.get("notes", []):
                L.append(f"  - client note ({nt['raw']}): {nt['text']}")
    if unmatched:
        L += ["", "## Client notes with no change nearby", ""] + [f"- {nt['raw']} {nt['text']}" for nt in unmatched]
    with open(path, "w", encoding="utf-8") as f:
        f.write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
    sys.exit(0)
