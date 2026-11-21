"""Client SOP and banned-word scan. usage:
  python aa_sop.py extract <project> [file ...]   text of the client's SOP / brief / guideline documents -> _axis/sop.txt
  python aa_sop.py scan <project>                 banned words against the final transcript and on-screen text -> _axis/banned_report.txt
With no files, extract looks in the project (2 levels deep) and the client kit for .docx/.pdf/.txt/.md whose name says sop, guideline, brief,
instruction, rules or style. Claude reads sop.txt and writes _axis/banned.json:
  {"banned": [{"pattern": "pounds?", "why": "USD only"}], "checks": ["No OST unless given", "Max 3 animations per 60 s"]}
pattern = case-insensitive regex. The kit's kit.json "banned" list is added. "checks" go into every QC checklist (aa_checklist.py).
Scan exit code 0 = clean.
"""
import glob
import os
import re
import sys
import zipfile
from xml.etree import ElementTree

from aa_common import load, tc, timeline, work

cmd, project = sys.argv[1], os.path.abspath(sys.argv[2])
P = load(os.path.join(work(project), "project.json"), {}) or {}
kit = P.get("client_kit")
NAME = re.compile(r"sop|guideline|brief|instruction|rules|style.?guide", re.I)


def read(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".docx":
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        root = ElementTree.fromstring(zipfile.ZipFile(path).read("word/document.xml"))
        return "\n".join("".join(t.text or "" for t in p.iter(ns + "t")) for p in root.iter(ns + "p"))
    if ext == ".pdf":
        try:
            import pymupdf as fitz
        except ImportError:
            import fitz
        return "\n".join(pg.get_text() for pg in fitz.open(path))
    return open(path, encoding="utf-8", errors="replace").read()


if cmd == "extract":
    files = [os.path.abspath(f) for f in sys.argv[3:]]
    if not files:
        for base in [project] + ([kit] if kit else []):
            for depth in ("", "*", os.path.join("*", "*")):
                for ext in ("docx", "pdf", "txt", "md"):
                    for f in glob.glob(os.path.join(base, depth, "*." + ext)):
                        low = f.lower()
                        if NAME.search(os.path.basename(f)) and "_axis" not in low and ".claude" not in low and "start here" not in low:
                            files.append(f)
    out = os.path.join(work(project), "sop.txt")
    with open(out, "w", encoding="utf-8") as f:
        for p in sorted(set(files)):
            try:
                body = read(p)
            except Exception as e:  # noqa: BLE001
                body = f"(could not read: {e})"
            f.write(f"\n===== {p}\n{body}\n")
    print(f"{len(set(files))} document(s) -> {out}" + ("" if files else " (none found: no SOP for this project)"))
    for p in sorted(set(files)):
        print("  " + os.path.basename(p))
    sys.exit(0)

rules = (load(os.path.join(work(project), "banned.json"), {}) or {}).get("banned", [])
if kit:
    rules = rules + [r if isinstance(r, dict) else {"pattern": r, "why": "kit.json"} for r in (load(os.path.join(kit, "kit.json"), {}) or {}).get("banned", [])]
W = load(os.path.join(work(project), "cut_words.json"), {}) or {}
words = W.get("words", [])
fps = W.get("fps", 25)
cut = load(os.path.join(work(project), "cut.json"), {}) or {}
clips = timeline(cut) if cut else []


def source(t):
    f = t * fps
    for c in clips:
        if c["start_f"] <= f < c["start_f"] + c["frames"]:
            return os.path.splitext(os.path.basename(c["file"]))[0], c["in"] + (f - c["start_f"]) / fps
    return "?", 0.0


cues = load(os.path.join(work(project), "cues.json"), []) or []
cues = cues.get("cues", []) if isinstance(cues, dict) else cues


def strings(v):
    if isinstance(v, str):
        yield v
    elif isinstance(v, dict):
        for x in v.values():
            yield from strings(x)
    elif isinstance(v, list):
        for x in v:
            yield from strings(x)


text, pos = "", []
for w in words:
    tok = w[2].strip() + " "
    pos += [w[0]] * len(tok)
    text += tok
hits = []
for r in rules:
    try:
        rx = re.compile(r["pattern"], re.I)
    except re.error as e:
        hits.append(f"BAD PATTERN  {r['pattern']}: {e}")
        continue
    for m in rx.finditer(text):
        t = pos[m.start()] if m.start() < len(pos) else 0
        f, st = source(t)
        hits.append(f"SPOKEN   {tc(t, fps)}  '{m.group(0)}' ({r.get('why', '')}): ...{text[max(0, m.start() - 50):m.end() + 40]}...\n    edits.json: {{\"file\": \"{f}\", \"start\": {st - 0.05:.2f}, \"end\": {st + 1:.2f}, \"why\": \"banned\"}}")
    for c in cues:
        for s in strings({k: v for k, v in c.items() if k not in ("line", "start", "end", "id", "tpl", "device", "entrance", "camera", "kind")}):
            for m in rx.finditer(s):
                hits.append(f"ON SCREEN {c.get('id', '?')}  '{m.group(0)}' ({r.get('why', '')}): {s[:90]}")
out = os.path.join(work(project), "banned_report.txt")
with open(out, "w", encoding="utf-8") as f:
    f.write(f"{len(rules)} banned patterns, {len(words)} words, {len(hits)} hits\n\n" + "\n".join(hits) + "\n")
print(f"{len(rules)} banned patterns, {len(hits)} hits -> {out}")
sys.exit(1 if hits else 0)
