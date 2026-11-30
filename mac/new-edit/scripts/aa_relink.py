"""Find moved / missing media for Premiere and write the relink list. usage:
  python aa_relink.py <project> [extra search folders ...]
Reads _axis/offline.tsv (from AA.offlineList in Premiere), searches the project folder, its parent, the extra folders, then every
drive root (Windows) or /Volumes (Mac) - up to 6 levels deep - for a file with the SAME NAME. Several candidates -> prefers the one
in the same sub-folder layout, then the one with the same size as a copy of the original (if the original still exists), then
the newest. Writes _axis/relink.jsx (var AA_RELINK = [[old path, new path], ...]) for AA.relink(), and prints what was found /
not found. Never moves, copies or edits media.
"""
import glob
import json
import os
import string
import sys

from aa_common import IS_MAC, SKIP_DIRS, work

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:  # noqa: BLE001
    pass

project = os.path.abspath(sys.argv[1])
extra = [os.path.abspath(p) for p in sys.argv[2:]]
src = os.path.join(work(project), "offline.tsv")
if not os.path.exists(src):
    sys.exit("no _axis/offline.tsv - in Premiere run AA.offlineList(\"PROJ/_axis/offline.tsv\") first")
rows = [l.rstrip("\n").split("\t") for l in open(src, encoding="utf-8") if "\t" in l]
want = {}
for name, old in rows:
    want.setdefault(os.path.basename(old.replace("\\", "/")).lower(), []).append(old)
if not want:
    sys.exit("offline.tsv is empty - nothing offline")
roots = [project, os.path.dirname(project)] + extra
roots += glob.glob("/Volumes/*") if IS_MAC else [f"{d}:\\" for d in string.ascii_uppercase if os.path.exists(f"{d}:\\")]
found = {}
seen = set()
for root in roots:
    root = os.path.abspath(root)
    if root in seen or not os.path.isdir(root):
        continue
    seen.add(root)
    base_depth = root.rstrip("\\/").count(os.sep)
    for dirpath, dirs, files in os.walk(root):
        if dirpath.count(os.sep) - base_depth >= 6:
            dirs[:] = []
        dirs[:] = [d for d in dirs if not d.startswith(("$", ".")) and d.lower() not in SKIP_DIRS | {"windows", "program files", "program files (x86)", "programdata", "appdata", "proxies"}]
        for f in files:
            if f.lower() in want:
                found.setdefault(f.lower(), []).append(os.path.join(dirpath, f))
    if all(k in found for k in want):
        break  # everything found near the project: no need to scan whole drives


def pick(old, cands):
    o = old.replace("\\", "/").lower().split("/")
    def score(c):
        parts = c.replace("\\", "/").lower().split("/")
        tail = sum(1 for a, b in zip(reversed(o[:-1]), reversed(parts[:-1])) if a == b)  # same sub-folder names
        same_size = os.path.exists(old) and os.path.getsize(old) == os.path.getsize(c)
        return (tail, same_size, os.path.getmtime(c))
    return sorted(cands, key=score, reverse=True)[0]


pairs, missing = [], []
for key, olds in want.items():
    for old in olds:
        c = [p for p in found.get(key, []) if os.path.normcase(os.path.abspath(p)) != os.path.normcase(os.path.abspath(old))]
        if c:
            pairs.append([old.replace("\\", "/"), pick(old, c).replace("\\", "/")])
        else:
            missing.append(old)
with open(os.path.join(work(project), "relink.jsx"), "w", encoding="utf-8") as f:
    f.write("// written by aa_relink.py - [old media path, found file]\n$.global.AA_RELINK = " + json.dumps(pairs, indent=1) + ";\n")
print(f"{len(pairs)} of {len(pairs) + len(missing)} offline files found -> _axis/relink.jsx; then in Premiere: AA.relink()")
for o, n in pairs[:40]:
    print(f"  found  {os.path.basename(o)}  ->  {n}")
for m in missing[:40]:
    print(f"  MISSING {m}  (not on any drive by that name - ask the editor where it is)")
sys.exit(0 if not missing else 1)
