"""Hard-rule gates (owner rules 2026-12-03). Each gate writes _axis/gates.json; `check` commands exit 1 = STOP, do not go on.

usage:
  python aa_gates.py instructions <project> --answer "<editor's words>"   intake Part B answered (client instructions / reference / Viewz shoot notes; "none" is fine)
  python aa_gates.py proxies  <project>                       does the footage need proxies? tells the EDITOR how (Claude never makes them)
  python aa_gates.py assets   <project>                       after transcription: inventory + every line that needs an asset -> _axis/assets_needed.md
  python aa_gates.py assets   <project> --sent "<note>"       the editor confirmed the asset list went to the client (or "nothing missing")
  python aa_gates.py aroll    <project> --claude <snap.tsv>   Claude's A-roll is built: record it, editor review now REQUIRED
  python aa_gates.py aroll    <project> --editor <snap.tsv>   after the editor's cut fixes: compare -> _axis/aroll_review.md + kit cut lessons
  python aa_gates.py aroll    <project> --approved "<note>"   the editor said in chat the A-roll review is done
  python aa_gates.py coverage <project> [--snapshot <tsv>]    animation share: 10 % overlay + 30 % full screen (= 40 %) of the runtime
  python aa_gates.py hookstyle <project> <claude.json> <editor.json>   what the editor changed in the hook -> _axis/hook_style.md (apply to the body)
  python aa_gates.py weight   <project> [<prproj>]            how heavy the project is, and what makes it lighter
  python aa_gates.py check    <project> <gate>                exit 0 only when the gate is passed: instructions | assets | aroll | hookstyle | coverage | prerender
"""
import datetime
import gzip
import json
import os
import re
import subprocess
import sys

from aa_common import SKIP_DIRS, VIDEO_EXT, ffprobe, load, save, tc, transcript_words, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

TPS = 254016000000
IMG = (".png", ".jpg", ".jpeg", ".webp", ".gif", ".psd", ".ai", ".svg", ".tif", ".tiff", ".heic")
AUD = (".wav", ".mp3", ".m4a", ".aif", ".aiff", ".flac")
DOC = (".pdf", ".docx", ".doc", ".txt", ".md", ".pptx", ".key", ".xlsx", ".csv")
NOW = lambda: datetime.datetime.now().isoformat(timespec="seconds")  # noqa: E731


def args():
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    return a[0], os.path.abspath(a[1]), a[2:]


def opt(rest, k, d=None):
    return rest[rest.index(k) + 1] if k in rest and rest.index(k) + 1 < len(rest) else d


def gates(project):
    return load(os.path.join(work(project), "gates.json"), {}) or {}


def set_gate(project, name, **kv):
    g = gates(project)
    g.setdefault(name, {}).update(kv, updated=NOW())
    save(os.path.join(work(project), "gates.json"), g)
    return g[name]


def pj(project):
    return load(os.path.join(work(project), "project.json"), {}) or {}


def kit_dir(project):
    k = pj(project).get("client_kit")
    return k if k and os.path.isdir(k) else None


# ------------------------------------------------------------------ proxies (check + tell, never make)
def proxies(project):
    P, rows, heavy = pj(project), [], []
    vids = []
    for r, ds, fs in os.walk(project):
        ds[:] = [d for d in ds if d.lower() not in set(SKIP_DIRS) | {"proxies", "proxy", "prerender", "_axis"}]
        vids += [os.path.join(r, f) for f in fs if f.lower().endswith(tuple(VIDEO_EXT))]
    for v in sorted(vids):
        try:
            info = ffprobe(v)
        except Exception:  # noqa: BLE001
            continue
        st = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
        if not st:
            continue
        w, h = int(st.get("width") or 0), int(st.get("height") or 0)
        codec, pix = (st.get("codec_name") or "").lower(), (st.get("pix_fmt") or "").lower()
        br = int((info.get("format") or {}).get("bit_rate") or 0) / 1e6
        why = []
        if max(w, h) >= 3000:
            why.append(f"{w}x{h}")
        if "422" in pix or "444" in pix:
            why.append("4:2:2 colour (" + pix + ") - the GPU cannot decode it, playback is CPU only")
        if "10" in pix or "12" in pix:
            why.append("10-bit")
        if codec in ("hevc", "h265"):
            why.append("HEVC")
        if codec in ("h264", "hevc") and br > 80:
            why.append(f"{br:.0f} Mbps long-GOP")
        rows.append((v, w, h, codec, pix, br, why))
        if why:
            heavy.append((v, why))
    out = ["# Proxies - the EDITOR makes them (Claude never does)", ""]
    if heavy:
        out += [f"**{len(heavy)} of {len(rows)} clips need proxies for smooth playback:**", ""]
        out += [f"- `{os.path.relpath(v, project)}` - {', '.join(w)}" for v, w in heavy]
        out += ["", "How (Premiere): select these clips in the Project panel > right-click > **Proxy > Create Proxies** >",
                "Format **QuickTime**, Preset **ProRes 422 Proxy** (or H.264 Low Resolution Proxy to save disk) > OK.",
                "Media Encoder makes them in the background. Then press **Toggle Proxies** in the Program Monitor",
                "(add the button with the + if it is missing). Exports always use the full-quality footage."]
    else:
        out += [f"All {len(rows)} clips play without proxies (no 4K / 4:2:2 / 10-bit / HEVC / very high bitrate)."]
    txt = "\n".join(out) + "\n"
    with open(os.path.join(work(project), "proxies_needed.md"), "w", encoding="utf-8") as f:
        f.write(txt)
    set_gate(project, "proxies", needed=len(heavy), clips=len(rows), told=False)
    print(txt)
    print("-> tell the editor this block NOW (ground rule 24.1). Never run aa_proxies.py encode.")
    return 0


# ------------------------------------------------------------------ assets the client must send
TRIGGER = re.compile(r"\b(dashboard|screenshot|screen|website|site|app|software|tool|course|program|student|client|customer|testimonial|"
                     r"message|dm|email|text(ed)?|post|tweet|video|channel|podcast|book|bank|account|revenue|profit|income|made|earn(ed)?|"
                     r"sales|results?|case study|before and after|photo|picture|logo|brand|company|business|store|shop|product|deal|"
                     r"contract|invoice|chart|graph|data|stats?|report|document|slide|deck|website|link|story|wife|husband|son|daughter|"
                     r"mentor|coach|team|partner|house|car|property|office|event|stage|interview)\b", re.I)
NUM = re.compile(r"(\$\s?\d|\d[\d,.]*\s?(k|m|million|thousand|billion|percent|%|dollars|followers|subscribers|views|students|clients))", re.I)
NAME = re.compile(r"(?<![.!?]\s)(?<!^)\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\b")
NOT_NAMES = {"I", "I'm", "I've", "I'll", "I'd", "So", "And", "But", "The", "This", "That", "Okay", "OK", "Yeah", "Now", "Then", "If",
             "When", "What", "You", "We", "They", "He", "She", "It", "My", "Our", "Your", "Monday", "Tuesday", "Wednesday", "Thursday",
             "Friday", "Saturday", "Sunday", "January", "February", "March", "April", "May", "June", "July", "August", "September",
             "October", "November", "December", "Like", "Because", "Just", "Well", "Right", "Also", "Or", "Not", "Let", "Let's"}


def sentences(project):
    W = load(os.path.join(work(project), "cut_words.json")) or {}
    words = W.get("words") or []
    if not words:   # before the cut: the raw transcript of cam 1
        P = pj(project)
        cam = ((P.get("roles") or {}).get("cam1") or [None])
        cam = cam[0] if isinstance(cam, list) else cam
        if cam:
            ws, _ = transcript_words(project, cam)
            words = [[w[0], w[1], w[2]] for w in ws]
    out, cur, t0 = [], [], None
    for w in words:
        if t0 is None:
            t0 = w[0]
        cur.append(str(w[2]).strip())
        if re.search(r"[.!?]$", cur[-1]) or len(cur) > 40:
            out.append((t0, " ".join(cur)))
            cur, t0 = [], None
    if cur:
        out.append((t0, " ".join(cur)))
    return out


def inventory(project):
    P = pj(project)
    used = set()
    for v in (P.get("roles") or {}).values():
        for x in (v if isinstance(v, list) else [v]):
            if isinstance(x, str):
                used.add(os.path.normcase(os.path.abspath(x)))
    inv = {"images": [], "videos (not A-roll)": [], "audio": [], "documents": []}
    for r, ds, fs in os.walk(project):
        ds[:] = [d for d in ds if d.lower() not in (set(SKIP_DIRS) - {"assets"}) | {"proxies", "proxy", "prerender", "adobe after effects auto-save"}]
        for f in fs:
            p, e = os.path.join(r, f), os.path.splitext(f)[1].lower()
            rel = os.path.relpath(p, project)
            if e in IMG:
                inv["images"].append(rel)
            elif e in VIDEO_EXT and os.path.normcase(os.path.abspath(p)) not in used:
                inv["videos (not A-roll)"].append(rel)
            elif e in AUD and os.path.normcase(os.path.abspath(p)) not in used:
                inv["audio"].append(rel)
            elif e in DOC:
                inv["documents"].append(rel)
    return inv


def assets(project, rest):
    if "--sent" in rest:
        g = set_gate(project, "assets", status="sent", note=opt(rest, "--sent", ""))
        print(f"assets gate PASSED ({g['note']}) - mockups may start")
        return 0
    inv, sents = inventory(project), sentences(project)
    if not sents:
        sys.exit("no transcript yet - run after aa_transcribe.py (and ideally after the cut: cut_words.json)")
    hits = []
    for t, s in sents:
        names = sorted({n for n in NAME.findall(s) if n.split()[0] not in NOT_NAMES and len(n) > 2})
        why = []
        if names:
            why.append("names: " + ", ".join(names[:6]))
        if NUM.search(s):
            why.append("number / money")
        m = TRIGGER.findall(s)
        if m:
            why.append("mentions: " + ", ".join(sorted({x[0].lower() if isinstance(x, tuple) else x.lower() for x in m})[:6]))
        if why:
            hits.append((t, s, "; ".join(why)))
    L = ["# Assets needed from the client  (HARD RULE - mockups wait until the editor has sent this list)", "",
         "Claude: read every candidate line below with the transcript, then fill the table at the bottom with what the",
         "edit NEEDS and is NOT in the folder (real photo of every person named, the screens / dashboards / messages / posts",
         "shown or talked about, proof of every income or result claim, logos, client B-roll, product shots, documents).",
         "Each row: what, said at (timecode + words), why (which scene / SOP rule), where the client can get it.", "",
         "## Already in the project folder"]
    for k, v in inv.items():
        L.append(f"- **{k}** ({len(v)}): " + (", ".join(v[:40]) + (" ..." if len(v) > 40 else "") if v else "none"))
    L += ["", f"## Candidate lines ({len(hits)})"]
    L += [f"- {tc(t)}  {s}  _[{w}]_" for t, s, w in hits[:400]]
    L += ["", "## ASK THE CLIENT (Claude fills this; the editor sends it)", "",
          "| # | What we need | Said at | Why / which scene | Where from |", "|---|---|---|---|---|", "| 1 |  |  |  |  |", ""]
    path = os.path.join(work(project), "assets_needed.md")
    keep = ""
    if os.path.exists(path):   # never throw away a table Claude already filled
        old = open(path, encoding="utf-8").read()
        if "## ASK THE CLIENT" in old and "| 1 |  |" not in old:
            keep = old[old.index("## ASK THE CLIENT"):]
    txt = "\n".join(L) + "\n"
    if keep:
        txt = txt[:txt.index("## ASK THE CLIENT")] + keep
    with open(path, "w", encoding="utf-8") as f:
        f.write(txt)
    set_gate(project, "assets", status="list written - waiting for the editor", candidates=len(hits))
    print(f"{len(hits)} candidate lines, inventory: " + ", ".join(f"{k} {len(v)}" for k, v in inv.items()) + f" -> {path}")
    print("NEXT: fill the ASK THE CLIENT table, paste it to the editor as a NEED YOU: block, and wait for "
          "`aa_gates.py assets PROJ --sent \"...\"` (the editor confirms it went to the client, or that nothing is missing).")
    return 0


# ------------------------------------------------------------------ A-roll: Claude's cut vs the editor's fixes
def read_snap(path):
    rows, name = [], ""
    for line in open(path, encoding="utf-8"):
        p = line.rstrip("\n").split("\t")
        if p[0] == "#seq":
            name = p[1]
            continue
        if len(p) >= 9 and p[0] in ("V", "A"):
            rows.append({"kind": p[0], "track": int(p[1]), "start": int(p[2]) / TPS, "end": int(p[3]) / TPS, "in": int(p[4]) / TPS,
                         "out": int(p[5]) / TPS, "off": p[6] == "1", "name": p[7], "media": p[8]})
    return name, rows


def v1(rows):
    return sorted([r for r in rows if r["kind"] == "V" and r["track"] == 1 and not r["off"]], key=lambda r: r["start"])


def ranges(clips):
    by = {}
    for c in clips:
        by.setdefault(os.path.normcase(c["media"]), []).append((c["in"], c["out"]))
    for k in by:
        m = []
        for a, b in sorted(by[k]):
            if m and a <= m[-1][1] + 1e-3:
                m[-1] = (m[-1][0], max(m[-1][1], b))
            else:
                m.append((a, b))
        by[k] = m
    return by


def minus(A, B):
    out = []
    for a, b in A:
        cur = [(a, b)]
        for c, d in B:
            nxt = []
            for x, y in cur:
                if d <= x or c >= y:
                    nxt.append((x, y))
                else:
                    if c > x:
                        nxt.append((x, c))
                    if d < y:
                        nxt.append((d, y))
            cur = nxt
        out += [(x, y) for x, y in cur if y - x >= 0.02]
    return out


def words_in(project, media, a, b):
    ws, _ = transcript_words(project, media)
    return " ".join(str(w[2]).strip() for w in ws if min(b, w[1]) - max(a, w[0]) > 0.5 * max(0.01, w[1] - w[0]))


def aroll(project, rest):
    if "--claude" in rest:
        snap = os.path.abspath(opt(rest, "--claude"))
        dst = os.path.join(work(project, "aroll_review"), "claude.tsv")
        with open(snap, encoding="utf-8") as f, open(dst, "w", encoding="utf-8") as g:
            g.write(f.read())
        set_gate(project, "aroll", status="waiting for the editor's A-roll review", claude=dst, editor=None, approved=False)
        print("A-roll recorded. STOP: the editor now checks the A-roll and fixes the cuts. Do NOT start the next phase until "
              "`aa_gates.py aroll PROJ --editor <snapshot>` and `--approved` are done (ground rule 24.2).")
        return 0
    if "--approved" in rest:
        g = gates(project).get("aroll") or {}
        if not g.get("claude"):
            sys.exit("no Claude A-roll recorded (run --claude <snapshot> after the build first)")
        if not g.get("editor"):
            sys.exit("compare first: AA.snapshot the editor's timeline, then aa_gates.py aroll PROJ --editor <snapshot>")
        set_gate(project, "aroll", status="approved", approved=True, note=opt(rest, "--approved", ""))
        print("A-roll gate PASSED - the next phase may start")
        return 0
    if "--editor" not in rest:
        sys.exit(__doc__)
    g = gates(project).get("aroll") or {}
    if not g.get("claude") or not os.path.exists(g["claude"]):
        sys.exit("no Claude A-roll recorded: aa_gates.py aroll PROJ --claude <built snapshot> first")
    snap = os.path.abspath(opt(rest, "--editor"))
    _, C = read_snap(g["claude"])
    _, E = read_snap(snap)
    c1, e1 = v1(C), v1(E)
    cl = (c1[-1]["end"] if c1 else 0)
    el = (e1[-1]["end"] if e1 else 0)
    RC, RE = ranges(c1), ranges(e1)
    removed, restored = [], []
    for m in set(RC) | set(RE):
        media = next((c["media"] for c in c1 + e1 if os.path.normcase(c["media"]) == m), m)
        for a, b in minus(RC.get(m, []), RE.get(m, [])):
            removed.append((a, b, media, words_in(project, media, a, b)))
        for a, b in minus(RE.get(m, []), RC.get(m, [])):
            restored.append((a, b, media, words_in(project, media, a, b)))
    removed.sort()
    restored.sort()
    pause_cuts = [x for x in removed if not x[3]]
    line_cuts = [x for x in removed if x[3]]
    edge_back = [x for x in restored if not x[3] or x[1] - x[0] < 0.25]
    lines_back = [x for x in restored if x[3] and x[1] - x[0] >= 0.25]
    lessons = []
    if pause_cuts:
        avg = sum(b - a for a, b, _, _ in pause_cuts) / len(pause_cuts)
        lessons.append(f"Editor cut {len(pause_cuts)} more pauses / air (avg {avg:.2f} s) - Claude left the cut too loose there.")
    if line_cuts:
        lessons.append(f"Editor removed {len(line_cuts)} spoken bits Claude kept (repeats / weak lines / fumbles) - see list.")
    if edge_back:
        lessons.append(f"Editor gave back {len(edge_back)} short edges (<0.25 s) - Claude clipped word starts / ends or breaths there.")
    if lines_back:
        lessons.append(f"Editor restored {len(lines_back)} lines Claude cut - Claude cut content the editor wanted.")
    if not (removed or restored):
        lessons.append("No difference: the editor kept Claude's A-roll as it was.")
    nC, nE = len(c1), len(e1)
    L = [f"# A-roll review: Claude's cut vs the editor's fixes ({NOW()})", "",
         f"- Claude: {nC} clips, {tc(cl)}  |  Editor: {nE} clips, {tc(el)}  |  change {el - cl:+.1f} s", "", "## Lessons"]
    L += [f"- {x}" for x in lessons]

    def block(title, items):
        if not items:
            return []
        out = ["", f"## {title} ({len(items)})"]
        for a, b, media, w in items[:200]:
            out.append(f"- {os.path.basename(media)} {tc(a)}-{tc(b)} ({b - a:.2f} s): {w or '(no words: pause / breath / air)'}")
        return out
    L += block("Editor CUT (Claude had kept it)", removed)
    L += block("Editor RESTORED (Claude had cut it)", restored)
    txt = "\n".join(L) + "\n"
    with open(os.path.join(work(project), "aroll_review.md"), "w", encoding="utf-8") as f:
        f.write(txt)
    kd = kit_dir(project)
    if kd and (removed or restored):
        lp = os.path.join(kd, "references", "cut-lessons.md")
        os.makedirs(os.path.dirname(lp), exist_ok=True)
        title = (pj(project).get("seq") or {}).get("name") or os.path.basename(project)
        with open(lp, "a", encoding="utf-8") as f:
            f.write(f"\n## {datetime.date.today()} - {title}\n" + "\n".join(f"- {x}" for x in lessons) + "\n"
                    + "".join(f"- cut by editor: \"{w[:120]}\"\n" for _, _, _, w in line_cuts[:15])
                    + "".join(f"- restored by editor: \"{w[:120]}\"\n" for _, _, _, w in lines_back[:15]))
    set_gate(project, "aroll", status="compared - waiting for the editor's OK", editor=snap, removed=len(removed), restored=len(restored))
    print(txt[:3000])
    print(f"-> _axis/aroll_review.md" + (f"; lessons appended to {kd}\\references\\cut-lessons.md" if kd and (removed or restored) else ""))
    print("Read the lessons before the next A-roll cut of this client. Gate passes only with --approved after the editor says the review is done.")
    return 0


# ------------------------------------------------------------------ coverage: 10 % overlay + 30 % full screen
def union(iv):
    tot, cur = 0.0, None
    for a, b in sorted(iv):
        if cur and a <= cur[1]:
            cur[1] = max(cur[1], b)
        else:
            if cur:
                tot += cur[1] - cur[0]
            cur = [a, b]
    return tot + (cur[1] - cur[0] if cur else 0)


def coverage(project, rest):
    P = pj(project)
    kitj = load(os.path.join(kit_dir(project), "kit.json"), {}) if kit_dir(project) else {}
    tgt = {"overlay": 10.0, "full": 30.0, "tol": 3.0}
    tgt.update((kitj or {}).get("coverage") or {})
    tgt.update(P.get("coverage") or {})
    W = load(os.path.join(work(project), "cut_words.json")) or {}
    length = (W.get("words") or [[0, 0]])[-1][1]
    cues = load(os.path.join(work(project), "cues.json")) or []
    cues = cues.get("cues", cues) if isinstance(cues, dict) else cues
    kind = {str(c.get("id")): ("full" if str(c.get("kind", "")).lower().startswith("full") else "overlay") for c in cues if isinstance(c, dict)}
    iv = {"full": [], "overlay": []}
    src = "cues.json (planned)"
    if "--snapshot" in rest:
        _, rows = read_snap(os.path.abspath(opt(rest, "--snapshot")))
        v = [r for r in rows if r["kind"] == "V"]
        length = max([r["end"] for r in v if r["track"] == 1] or [length])
        pre = [r for r in v if r["track"] >= 4 and not r["off"] and not re.search(r"adjust|grade|lumetri", r["name"], re.I)]
        for r in pre:
            base = re.sub(r"\.(mov|mp4)$", "", r["name"], flags=re.I)
            k = kind.get(base) or ("full" if re.search(r"full|scene|fs_", base, re.I) else "overlay")
            iv[k].append((r["start"], r["end"]))
        src = "timeline snapshot (built)"
    else:
        for c in cues:
            if isinstance(c, dict):
                iv[kind.get(str(c.get("id")), "overlay")].append((float(c.get("start", 0)), float(c.get("end", 0))))
    if not length:
        sys.exit("no runtime: needs _axis/cut_words.json (or --snapshot)")
    full = union(iv["full"]) / length * 100
    ov = (union(iv["full"] + iv["overlay"]) - union(iv["full"])) / length * 100
    tol = float(tgt["tol"])
    ok_f, ok_o = abs(full - tgt["full"]) <= tol, abs(ov - tgt["overlay"]) <= tol
    print(f"coverage from {src}, runtime {tc(length)}:")
    print(f"  full screen  {full:5.1f} %  (target {tgt['full']:.0f} % +-{tol:.0f})  {'ok' if ok_f else 'FIX'}")
    print(f"  on the A-roll {ov:5.1f} %  (target {tgt['overlay']:.0f} % +-{tol:.0f})  {'ok' if ok_o else 'FIX'}")
    print(f"  total        {full + ov:5.1f} %  (target {tgt['full'] + tgt['overlay']:.0f} %)   clean A-roll {100 - full - ov:.1f} %")
    if not (ok_f and ok_o):
        need_f = (tgt["full"] - full) / 100 * length
        need_o = (tgt["overlay"] - ov) / 100 * length
        print(f"  -> {'add' if need_f > 0 else 'remove'} ~{abs(need_f):.0f} s of full-screen and {'add' if need_o > 0 else 'remove'} "
              f"~{abs(need_o):.0f} s of on-A-roll animation (front-load the first 3 minutes; important lines only)")
    set_gate(project, "coverage", full=round(full, 1), overlay=round(ov, 1), ok=ok_f and ok_o, source=src)
    return 0 if ok_f and ok_o else 1


# ------------------------------------------------------------------ hook style: what the editor changed -> rules for the body
def flat(dump):
    out = {}
    for comp in dump:
        fps = float(comp.get("fps") or 25)
        for i, L in enumerate(comp.get("layers") or []):
            key = (comp.get("name"), L.get("name"))
            out[key] = (L, fps)
    return out


def med(xs):
    xs = sorted(xs)
    return xs[len(xs) // 2] if xs else None


def hookstyle(project, rest):
    if len(rest) < 2:
        sys.exit("usage: aa_gates.py hookstyle PROJ <claude.json> <editor.json>  (both from AX.styleDump)")
    A, B = flat(load(os.path.abspath(rest[0])) or []), flat(load(os.path.abspath(rest[1])) or [])
    changes, ratios, durs, infl, fonts, fills, moves, fx = [], {}, {}, [], [], [], [], []
    for key in A:
        if key not in B:
            changes.append(f"{key[0]} / {key[1]}: layer removed by the editor")
            continue
        (la, fps), (lb, _) = A[key], B[key]
        ta, tb = la.get("text") or {}, lb.get("text") or {}
        for k in ("font", "size", "tracking", "leading", "fill", "just", "caps"):
            if ta.get(k) != tb.get(k) and (ta.get(k) is not None or tb.get(k) is not None):
                changes.append(f"{key[0]} / {key[1]}: text {k} {ta.get(k)} -> {tb.get(k)}")
                if k == "size" and ta.get(k) and tb.get(k):
                    ratios.setdefault("text size", []).append(tb[k] / ta[k])
                if k == "font":
                    fonts.append((ta.get(k), tb.get(k)))
                if k == "fill":
                    fills.append((ta.get(k), tb.get(k)))
        pa = {p["n"]: p for p in la.get("props") or []}
        pb = {p["n"]: p for p in lb.get("props") or []}
        for n in pa:
            if n not in pb:
                continue
            a, b = pa[n], pb[n]
            short = n.split("/")[-1]
            va, vb = a.get("v"), b.get("v")
            if va != vb and va is not None and vb is not None:
                changes.append(f"{key[0]} / {key[1]}: {short} {va} -> {vb}")
                if re.search(r"Scale", n) and isinstance(va, list) and isinstance(vb, list) and va[0]:
                    ratios.setdefault("scale", []).append(vb[0] / va[0])
                if re.search(r"Position", n) and isinstance(va, list) and isinstance(vb, list):
                    moves.append((vb[0] - va[0], vb[1] - va[1] if len(va) > 1 else 0))
                if "Effect" in n or "ADBE Effect" in n:
                    fx.append(f"{short}: {va} -> {vb}")
            ka, kb = a.get("keys") or [], b.get("keys") or []
            if len(ka) >= 2 and len(kb) >= 2:
                da, db = (ka[-1]["t"] - ka[0]["t"]) * fps, (kb[-1]["t"] - kb[0]["t"]) * fps
                if abs(da - db) >= 1:
                    durs.setdefault(short, []).append(db - da)
                    changes.append(f"{key[0]} / {key[1]}: {short} move {da:.0f}f -> {db:.0f}f")
                if abs((ka[0]["t"] - kb[0]["t"]) * fps) >= 1:
                    changes.append(f"{key[0]} / {key[1]}: {short} starts {(kb[0]['t'] - ka[0]['t']) * fps:+.0f}f")
                ia = [k.get("outInf") for k in ka if k.get("outInf") is not None] + [k.get("inInf") for k in ka if k.get("inInf") is not None]
                ib = [k.get("outInf") for k in kb if k.get("outInf") is not None] + [k.get("inInf") for k in kb if k.get("inInf") is not None]
                if ia and ib and abs(med(ia) - med(ib)) >= 5:
                    infl.append(med(ib) - med(ia))
                    changes.append(f"{key[0]} / {key[1]}: {short} ease influence {med(ia):.0f} -> {med(ib):.0f}")
                if [k.get("v") for k in ka] != [k.get("v") for k in kb]:
                    changes.append(f"{key[0]} / {key[1]}: {short} key values {[k.get('v') for k in ka][:3]} -> {[k.get('v') for k in kb][:3]}")
    for key in B:
        if key not in A:
            changes.append(f"{key[0]} / {key[1]}: layer ADDED by the editor")
    rules = []
    for k, v in ratios.items():
        rules.append(f"{k}: x{med(v):.2f} (editor changed {len(v)} layers) - scale every body {k} the same way")
    for k, v in durs.items():
        rules.append(f"{k} moves: {med(v):+.0f} frames (median of {len(v)}) - make body {k} moves that much longer/shorter")
    if infl:
        rules.append(f"ease influence: {med(infl):+.0f} (median) - use it on every body key")
    for a, b in dict(fonts).items():
        rules.append(f"font {a} -> {b} everywhere")
    for a, b in fills[:6]:
        rules.append(f"text colour {a} -> {b} (same role in the body)")
    if moves:
        dx, dy = med([m[0] for m in moves]), med([m[1] for m in moves])
        if abs(dx) > 4 or abs(dy) > 4:
            rules.append(f"position: editor moved elements by about {dx:+.0f}, {dy:+.0f} px - check the body layout zones the same way")
    if fx:
        rules.append("effect changes: " + "; ".join(fx[:8]))
    if not changes:
        rules.append("The editor changed nothing in the hook - build the body in the same style as the hook.")
    L = [f"# Hook style - the editor's tweaks, to apply to the WHOLE body ({NOW()})", "", "## Rules for the body (from the editor's tweaks)"]
    L += [f"- {r}" for r in rules] + ["", f"## Every change ({len(changes)})"] + [f"- {c}" for c in changes[:400]]
    L += ["", "Also: AA.snapshot + aa_diff.py shows the editor's Premiere changes to the hook (timing, position, scale of the clips) - "
          "apply those patterns too."]
    txt = "\n".join(L) + "\n"
    with open(os.path.join(work(project), "hook_style.md"), "w", encoding="utf-8") as f:
        f.write(txt)
    set_gate(project, "hookstyle", status="done", changes=len(changes), rules=len(rules))
    print(txt[:4000])
    print("-> _axis/hook_style.md: read it before the body cue sheet and apply every rule to every body comp (ground rule 24.5)")
    return 0


# ------------------------------------------------------------------ project weight
def weight(project, rest):
    prs = [os.path.join(project, f) for f in os.listdir(project) if f.lower().endswith(".prproj")]
    pr = os.path.abspath(rest[0]) if rest else (max(prs, key=os.path.getmtime) if prs else None)
    heavy, ed = [], []
    if pr and os.path.exists(pr):
        raw = open(pr, "rb").read()
        try:
            x = gzip.decompress(raw).decode("utf-8", "replace")
        except OSError:
            x = raw.decode("utf-8", "replace")
        seqs = len(re.findall(r"<Sequence ObjectUID", x))
        lum = len(re.findall(r"Lumetri", x))
        dl = len(re.findall(r"\.aep<", x))
        print(f"{os.path.basename(pr)}: file {len(raw) / 1e6:.1f} MB, XML {len(x) / 1e6:.0f} MB, {seqs} sequences, "
              f"{lum} Lumetri refs, {dl} .aep refs")
        if len(raw) > 30e6:
            heavy.append(f"project file {len(raw) / 1e6:.0f} MB - save a slim copy: only the newest sequence + its media (File > Project Manager)")
        if seqs > 8:
            ed.append(f"{seqs} sequences - the editor can move old versions out (Project Manager copy of the final sequence)")
        if lum > 40:
            ed.append(f"Lumetri on many clips ({lum} refs) - the editor grades on ONE adjustment layer per camera instead of every clip")
    aeps = []
    for r, ds, fs in os.walk(project):
        ds[:] = [d for d in ds if "auto-save" not in d.lower()]
        aeps += [os.path.join(r, f) for f in fs if f.lower().endswith(".aep")]
    big = [(os.path.getsize(a) / 1e6, a) for a in aeps if os.path.getsize(a) > 40e6]
    for mb, a in sorted(big, reverse=True)[:6]:
        heavy.append(f"{os.path.relpath(a, project)} is {mb:.0f} MB - AX.prune superseded comps, split into small .aep per group, aa_imgfit.py big images")
    g = gates(project)
    if not (g.get("prerender") or {}).get("done"):
        heavy.append("graphics still play through Dynamic Link - finish with the twin tracks (aa_prerender.py, AA.prerenderTracks)")
    if (g.get("proxies") or {}).get("needed"):
        ed.append(f"{g['proxies']['needed']} clips need proxies - the editor makes them (_axis/proxies_needed.md)")
    print("CLAUDE fixes (project must be light, ground rule 24.9):" + ("".join(f"\n  HEAVY: {h}" for h in heavy) or " none"))
    print("EDITOR (tell them):" + ("".join(f"\n  - {e}" for e in ed) or " none"))
    set_gate(project, "weight", heavy=len(heavy), editor=len(ed))
    return 1 if heavy else 0


def instructions(project, rest):
    ans = (opt(rest, "--answer") or "").strip()
    if not ans:
        sys.exit('give the answer of the editor: --answer "<their words>" ("none" is fine) - never invent it')
    P = pj(project)
    os.makedirs(work(project), exist_ok=True)
    md = os.path.join(work(project), "instructions.md")
    with open(md, "a", encoding="utf-8") as f:
        f.write(f"\n## Intake Part B answer ({NOW()})\n{ans}\n")
    if "instructions" not in P:
        P["instructions"] = []
        save(os.path.join(work(project), "project.json"), P)
    set_gate(project, "instructions", answered=True, answer=ans[:500])
    print("instructions gate PASSED - put every rule in project.json \"instructions\" (one per item, client's words)" +
          ("" if ans.lower().strip(" .") not in ("none", "no", "nothing") else " (editor said none)"))
    return 0


def check(project, rest):
    name = rest[0] if rest else ""
    g = gates(project).get(name) or {}
    ok = {"instructions": g.get("answered") is True, "assets": g.get("status") == "sent", "aroll": g.get("approved") is True, "hookstyle": g.get("status") == "done",
          "coverage": g.get("ok") is True, "prerender": g.get("done") is True}.get(name)
    if ok is None:
        sys.exit("gate must be one of: instructions assets aroll hookstyle coverage prerender")
    print(f"{name}: {'PASSED' if ok else 'NOT PASSED - STOP'} ({g.get('status') or g})")
    return 0 if ok else 1


if __name__ == "__main__":
    cmd, proj, rest = args()
    fn = {"instructions": lambda: instructions(proj, rest), "proxies": lambda: proxies(proj), "assets": lambda: assets(proj, rest), "aroll": lambda: aroll(proj, rest),
          "coverage": lambda: coverage(proj, rest), "hookstyle": lambda: hookstyle(proj, rest), "weight": lambda: weight(proj, rest),
          "check": lambda: check(proj, rest)}.get(cmd)
    if not fn:
        sys.exit(__doc__)
    sys.exit(fn())
