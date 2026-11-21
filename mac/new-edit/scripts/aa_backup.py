"""Backup before every revision. usage: python aa_backup.py <project> <label>   e.g.  aa_backup.py "D:\\Proj" rev2_before_notes
Copies the newest .prproj, every .aep (project folder + AE/ sub-folders) and the small _axis files (json/txt/tsv/csv/jsx, no
audio cache) to <project>/Backups/<date>_<label>/. Read-only on the originals - safe while the apps are open.
"""
import datetime
import glob
import os
import shutil
import sys

project, label = os.path.abspath(sys.argv[1]), sys.argv[2] if len(sys.argv) > 2 else "backup"
dst = os.path.join(project, "Backups", f"{datetime.date.today().isoformat()}_{label}")
if os.path.exists(dst):
    dst += datetime.datetime.now().strftime("_%H%M")
os.makedirs(dst)
skip = {"backups", "_axis", "adobe premiere pro auto-save", "adobe premiere pro video previews", "adobe premiere pro audio previews"}
n = 0
prs = []
for root, dirs, files in os.walk(project):
    dirs[:] = [d for d in dirs if d.lower() not in skip]
    for f in files:
        p = os.path.join(root, f)
        if f.lower().endswith(".prproj"):
            prs.append(p)
        elif f.lower().endswith(".aep"):
            rel = os.path.relpath(p, project)
            os.makedirs(os.path.join(dst, os.path.dirname(rel)), exist_ok=True)
            shutil.copy2(p, os.path.join(dst, rel))
            n += 1
for p in sorted(prs, key=os.path.getmtime)[-1:]:
    shutil.copy2(p, os.path.join(dst, os.path.basename(p)))
    n += 1
ax = os.path.join(project, "_axis")
for p in glob.glob(os.path.join(ax, "**", "*"), recursive=True):
    if os.path.isfile(p) and os.path.splitext(p)[1].lower() in {".json", ".txt", ".tsv", ".csv", ".jsx", ".md"}:
        rel = os.path.relpath(p, project)
        os.makedirs(os.path.join(dst, os.path.dirname(rel)), exist_ok=True)
        shutil.copy2(p, os.path.join(dst, rel))
        n += 1
print(f"backup: {n} files -> {dst}")
