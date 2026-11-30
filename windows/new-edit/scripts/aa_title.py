"""The video's TITLE = the Premiere sequence name (editor rule 2026-11-30: never "Main").
usage:
  python aa_title.py find <project>            title candidates from the SCRIPT (docx / pdf / txt / md / rtf / Google Docs export in the
                                               project folder) + the opening of the transcript, for Claude to decide
  python aa_title.py set  <project> "<Title>"  writes it as project.json seq.name (+ "title"), cleaned for Premiere
Order: run `find` after transcription (Phase 1) and BEFORE aa_plan.py / the Premiere build.
  1. The script has a title (a "Title:" line, the document's first heading, or the file name of the script) -> use it, word for word.
  2. No script / no title in it -> Claude writes one from the transcript: what the video is about, in the client's own words,
     like a YouTube title (max ~70 characters, no clickbait the client wouldn't say, no emojis), then `set`.
"""
import glob
import os
import re
import sys
import zipfile

from aa_common import SKIP_DIRS, load, save, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

DOC_EXT = (".docx", ".pdf", ".txt", ".md", ".rtf")
SCRIPTY = re.compile(r"script|draft|outline|brief|copy|vsl|title", re.I)


def docs(project):
    out = []
    for root, dirs, names in os.walk(project):
        dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and d.lower() not in ("proxies", "_axis") and not d.startswith(".")]
        for n in names:
            if n.lower().endswith(DOC_EXT) and not n.startswith("~$"):
                out.append(os.path.join(root, n))
    # script-looking names first, then the biggest text
    return sorted(out, key=lambda p: (not SCRIPTY.search(os.path.basename(p)), -os.path.getsize(p)))


def text_of(path):
    ext = os.path.splitext(path)[1].lower()
    try:
        if ext == ".docx":
            x = zipfile.ZipFile(path).read("word/document.xml").decode("utf-8", "replace")
            paras = []
            for p in re.findall(r"<w:p[ >].*?</w:p>", x, flags=re.S):
                style = re.search(r'<w:pStyle w:val="([^"]+)"', p)
                t = "".join(re.findall(r"<w:t[^>]*>(.*?)</w:t>", p, flags=re.S)).strip()
                if t:
                    paras.append(("# " if style and re.search(r"title|heading", style.group(1), re.I) else "") + t)
            return "\n".join(paras)
        if ext == ".pdf":
            try:
                import fitz  # pymupdf (in the kit's requirements)
                d = fitz.open(path)
                return "\n".join(d[i].get_text() for i in range(min(2, len(d))))
            except Exception:  # noqa: BLE001
                return ""
        raw = open(path, encoding="utf-8", errors="replace").read()
        if ext == ".rtf":
            raw = re.sub(r"\\[a-z]+-?\d* ?|[{}]", "", raw)
        return raw
    except Exception:  # noqa: BLE001
        return ""


def candidates(text, fname):
    c = []
    for line in text.splitlines()[:60]:
        s = line.strip().lstrip("#").strip()
        m = re.match(r"^(video\s+)?title\s*[:\-–]\s*(.+)$", s, re.I)
        if m:
            c.append(("title line", m.group(2).strip()))
    for line in text.splitlines()[:15]:
        if line.startswith("# ") and 3 <= len(line[2:].split()) <= 16:
            c.append(("first heading", line[2:].strip()))
            break
    if not c:
        first = next((l.strip() for l in text.splitlines() if l.strip()), "")
        if 3 <= len(first.split()) <= 14 and not first.endswith((".", ",")):
            c.append(("first line", first))
    stem = os.path.splitext(fname)[0]
    stem = re.sub(r"(?i)\b(script|final|draft|v\d+|copy)\b|[_]+", " ", stem).strip(" -")
    if len(stem.split()) >= 3:
        c.append(("file name", stem))
    return c


def clean(title):
    t = re.sub(r'[\\/:*?"<>|]+', " ", title)
    t = re.sub(r"\s+", " ", t).strip(" .-")
    return t[:80].rstrip() or "Edit"


def find(project):
    found = []
    for p in docs(project)[:8]:
        for how, t in candidates(text_of(p), os.path.basename(p)):
            found.append((p, how, t))
    print("SCRIPT TITLE CANDIDATES:" if found else "NO SCRIPT TITLE FOUND (no script document, or it has no title)")
    for p, how, t in found[:10]:
        print(f"  [{how}] \"{t}\"   <- {os.path.relpath(p, project)}")
    W = load(os.path.join(work(project), "cut_words.json")) or {}
    words = W.get("words") or []
    if not words:
        for tr in sorted(glob.glob(os.path.join(work(project, "transcripts"), "*.json"))):
            T = load(tr) or {}
            words = [[w[0], w[1], w[2]] for w in (T.get("words") or [])]
            if words:
                break
    opening = "".join(w[2] for w in words[:220]).strip()
    print("\nTRANSCRIPT OPENING (the hook usually states the topic):")
    print("  " + (opening[:1400] or "(no transcript yet - run after aa_transcribe.py)"))
    print("\nDecide: script title if there is one, else write one from the transcript (<= 70 chars, the client's own words, no emojis),"
          " then:  aa_title.py set \"PROJ\" \"<Title>\"")


def set_title(project, title):
    t = clean(title)
    P = load(os.path.join(work(project), "project.json"), {}) or {}
    P["title"] = t
    P.setdefault("seq", {})["name"] = t
    P["seq_name_from"] = "title"
    save(os.path.join(work(project), "project.json"), P)
    print(f"sequence name = \"{t}\"  (project.json seq.name; aa_plan.py and the Premiere build use it)")


if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in ("find", "set"):
        sys.exit(__doc__)
    proj = os.path.abspath(sys.argv[2])
    if sys.argv[1] == "find":
        find(proj)
    else:
        if len(sys.argv) < 4:
            sys.exit('usage: aa_title.py set <project> "<Title>"')
        set_title(proj, " ".join(sys.argv[3:]))
