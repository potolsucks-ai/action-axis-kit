"""Client review notes intake (Frame.io PDF export, or pasted text). usage:
  python aa_notes.py <project> <notes.pdf|notes.txt> [--rev 2] [--fps 23.976]
Writes _axis/notes/rev<N>/: notes.json [{n, tc, seconds, text, page}], notes.txt, and page_<k>.png for every PDF page -
LOOK at the page images: Frame.io drawings (circles, arrows, crossed-out text) are only in the pictures, not in the text.
Timecodes: HH:MM:SS:FF or MM:SS:FF or MM:SS. Frames convert with the REAL rate: at 23.976 / 29.97 the sequence frame count
is the truth (seconds = total_frames * 1001 / (fps_base * 1000)), never "frames / 24".
Then: apply ONLY what each note asks (scope exactly), tick it off in notes.txt, and log new rules to the kit (aa_kit_note.py).
"""
import os
import re
import sys

from aa_common import load, save, work

project, src = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
P = load(os.path.join(work(project), "project.json"), {}) or {}
fps = float(sys.argv[sys.argv.index("--fps") + 1]) if "--fps" in sys.argv else float((P.get("seq") or {}).get("fps") or 25)
old = [d for d in os.listdir(work(project, "notes")) if d.startswith("rev")]
rev = sys.argv[sys.argv.index("--rev") + 1] if "--rev" in sys.argv else str(len(old) + 1)
out = work(project, "notes", f"rev{rev}")

pages = []
if src.lower().endswith(".pdf"):
    try:
        import fitz  # PyMuPDF
    except ImportError:
        sys.exit("pip install pymupdf")
    doc = fitz.open(src)
    for k, pg in enumerate(doc, 1):
        pages.append(pg.get_text())
        pg.get_pixmap(dpi=110).save(os.path.join(out, f"page_{k}.png"))
else:
    pages = [open(src, encoding="utf-8", errors="replace").read()]

base = round(fps * 1.001)
ntsc = abs(fps - base * 1000 / 1001) < 0.005 and abs(fps - round(fps)) > 0.005
rate = base if ntsc else round(fps)


def secs(t):
    p = [int(x) for x in re.split(r"[:;]", t)]
    if len(p) == 4:
        h, m, s, f = p
    elif len(p) == 3:
        h, (m, s, f) = 0, p
    else:
        h, m, s, f = 0, p[0], p[1], 0
    frames = ((h * 60 + m) * 60 + s) * rate + f
    return frames * 1001 / (base * 1000) if ntsc else frames / fps


TC = re.compile(r"(?<![\d:])(\d{1,2}:\d{2}(?:[:;]\d{2}){0,2})(?![\d:])")
notes = []
for k, text in enumerate(pages, 1):
    hits = list(TC.finditer(text))
    for i, m in enumerate(hits):
        body = text[m.end():hits[i + 1].start() if i + 1 < len(hits) else len(text)].strip()
        body = re.sub(r"\s+", " ", body)
        if body:
            notes.append({"n": len(notes) + 1, "tc": m.group(1), "seconds": round(secs(m.group(1)), 3), "text": body[:600], "page": k})
save(os.path.join(out, "notes.json"), notes)
with open(os.path.join(out, "notes.txt"), "w", encoding="utf-8") as f:
    for n in notes:
        f.write(f"[ ] #{n['n']:02d} {n['tc']} ({n['seconds']:.2f} s) p{n['page']}: {n['text']}\n")
print(f"rev{rev}: {len(notes)} timecoded notes, {len(pages)} page(s) -> _axis/notes/rev{rev}/ (look at the page images for drawings)")
