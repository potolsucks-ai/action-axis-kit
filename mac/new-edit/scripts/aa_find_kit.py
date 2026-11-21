"""Find the client editor kit for a project. usage: python aa_find_kit.py <project> [--add "<kit folder>"] [--alias word=Client]

Looks for "<Client> - Editor Kit" folders (the kits the senior editor sends out) in: the paths saved in ~/.claude/action-axis.json,
the session folder and its parents, Downloads, Desktop, Documents, OneDrive and every drive root (2 levels deep).
Scores each kit against the project folder name, its sub-folders and file names, and the first transcript lines.
Prints the ranked kits as JSON lines; the first line with "match": true is the pick. Found kits are remembered.
"""
import glob
import json
import os
import re
import string
import sys

from aa_common import config, load, save_config, work

project = os.path.abspath(sys.argv[1])
cfg = config()
cfg.setdefault("kits", [])
cfg.setdefault("aliases", {})
# words that point at a client (from the projects each kit was built on); editors can add their own with --alias
DEFAULT_ALIASES = {
    "mark": ["mark", "edler", "cpa", "cashflow", "cash flow", "9 ways", "pay less tax", "8 levels", "levels of business"],
    "sean": ["sean", "7 years", "brutal trading", "trading"],
    "phil": ["phil", "seattle", "neighborhood", "neighbourhood", "real estate"],
    "joanna": ["joanna", "wiebe", "offer", "copyhackers"],
    "pierre": ["pierre", "allegory"],
    "ryan": ["ryan", "template", "300 scripts"],
    "amboras": ["amboras", "esa", "product page", "store builder", "landing page"],
    "richard": ["richard", "bankruptcy", "judgment", "judgments", "debt relief", "creditor"],
}
args = sys.argv[2:]
for i, a in enumerate(args):
    if a == "--add" and i + 1 < len(args) and os.path.isdir(args[i + 1]):
        cfg["kits"].append(os.path.abspath(args[i + 1]))
    if a == "--alias" and i + 1 < len(args) and "=" in args[i + 1]:
        w, c = args[i + 1].split("=", 1)
        cfg["aliases"].setdefault(c.strip().lower(), []).append(w.strip().lower())

home = os.path.expanduser("~")
roots = [os.path.dirname(k) for k in cfg["kits"]] + [os.getcwd(), os.path.dirname(os.getcwd()), project, os.path.dirname(project)]
roots += [os.path.join(home, d) for d in ("Downloads", "Desktop", "Documents", "OneDrive", os.path.join("OneDrive", "Desktop"))]
if os.name == "nt":
    roots += [f"{d}:\\" for d in string.ascii_uppercase if os.path.exists(f"{d}:\\")]
else:
    roots += glob.glob("/Volumes/*")
kits = {os.path.abspath(k) for k in cfg["kits"] if os.path.isdir(k)}
for r in roots:
    for depth in ("", "*", os.path.join("*", "*")):
        try:
            for k in glob.glob(os.path.join(r, depth, "* - Editor Kit")):
                if os.path.isdir(k) and os.path.exists(os.path.join(k, "CLAUDE.md")):
                    kits.add(os.path.abspath(k))
        except OSError:
            pass
skills_dir = os.path.join(home, ".claude", "skills")
installed = [os.path.basename(s) for s in glob.glob(os.path.join(skills_dir, "*-channel-style"))]

# what the project looks like: folder names, file names, first transcript words
names = [os.path.basename(project)]
for rt, ds, fs in os.walk(project):
    if rt.count(os.sep) - project.count(os.sep) > 2:
        ds[:] = []
        continue
    names += ds + fs
text = " ".join(names).lower()
for t in glob.glob(os.path.join(work(project, "transcripts"), "*.txt"))[:2]:
    text += " " + open(t, encoding="utf-8", errors="replace").read(6000).lower()
text = re.sub(r"[_\-.]+", " ", text)

rows = []
for k in sorted(kits):
    client = os.path.basename(k).split(" - Editor Kit")[0].strip().lower()
    words = set(DEFAULT_ALIASES.get(client, [client])) | set(cfg["aliases"].get(client, [])) | {client}
    meta = load(os.path.join(k, "kit.json"), {}) or {}  # newer kits: {"client", "aliases": [...], "fps", "sfx_dir", ...}
    words |= {str(w).lower() for w in meta.get("aliases", [])}
    start = os.path.join(k, "START HERE.md")
    if os.path.exists(start):  # quoted video titles in the kit's START HERE
        words |= {q.lower() for q in re.findall(r'"([^"]{6,60})"', open(start, encoding="utf-8", errors="replace").read(4000))}
    hits = sorted(w for w in words if re.search(r"\b" + re.escape(w) + r"\b", text))
    skills = [os.path.basename(s) for s in glob.glob(os.path.join(k, ".claude", "skills", "*"))]
    rows.append({"kit": k, "client": client, "score": len(hits) + (2 if client in text.split() else 0), "hits": hits,
                 "skills": skills, "installed_skill": f"{client}-channel-style" in installed})
# one kit per client: the bundled copy (installed by install.ps1 into kits_home) wins over stray unzipped copies, else the newest
home_dir = os.path.normcase(cfg.get("kits_home") or "~none~")
best = {}
for r in rows:
    k = r["kit"]
    cm = os.path.join(k, "CLAUDE.md")
    rank = (os.path.normcase(k).startswith(home_dir), os.path.getmtime(cm if os.path.exists(cm) else k))
    if r["client"] not in best or rank > best[r["client"]][0]:
        best[r["client"]] = (rank, r)
rows = [v[1] for v in best.values()]
rows.sort(key=lambda r: -r["score"])
if rows and rows[0]["score"] > 0 and (len(rows) == 1 or rows[0]["score"] > rows[1]["score"]):
    rows[0]["match"] = True
cfg["kits"] = sorted(kits)
save_config(cfg)
for r in rows:
    print(json.dumps(r))
if not rows:
    print(json.dumps({"kit": None, "note": "no '<Client> - Editor Kit' folder found - ask the editor where their kit is, then --add it"}))
elif not any(r.get("match") for r in rows):
    print(json.dumps({"kit": None, "note": "no clear match - ask the editor which client this is (or none = house rules)"}))
