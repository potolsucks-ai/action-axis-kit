"""Hard checks on comp stills (AX.qcFrames writes <comp>__first/a/b/last.png). usage: python aa_still_check.py <project> <stills folder>
EMPTY FIRST FRAME: a comp's first frame must show content (transparent, or one flat colour, fails).
OVER THE FACE: overlay comps (with transparency) must not cover the host's face box from _axis/faces.json. Full-screen comps are exempt.
Writes _axis/qc/still_check.txt. Exit 0 = clean.
"""
import glob
import os
import sys

import numpy as np
from PIL import Image

from aa_common import load, work

project, folder = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
faces = load(os.path.join(work(project), "faces.json"), {}) or {}
P = load(os.path.join(work(project), "project.json"), {}) or {}
cam = next((p for p in (P.get("roles") or {}).get("cam1", []) if (faces.get(p) or {}).get("face")), None)
box = faces[cam]["face"] if cam else next((f["face"] for f in faces.values() if f.get("face")), None)
issues, n, no_alpha = [], 0, 0
for path in sorted(glob.glob(os.path.join(folder, "*.png"))):
    n += 1
    name = os.path.basename(path)
    a = np.asarray(Image.open(path).convert("RGBA"))
    h, w = a.shape[:2]
    alpha, rgb = a[..., 3], a[..., :3].astype(np.int32)
    seen = alpha > 16
    cover = seen.mean()
    if name.endswith("__first.png"):
        if cover < 0.0005:
            issues.append(f"EMPTY FIRST FRAME  {name}: nothing visible")
        else:
            dom = np.median(rgb[seen], axis=0)
            if cover > 0.98 and (np.abs(rgb - dom).max(axis=2)[seen] > 18).mean() < 0.002:
                issues.append(f"EMPTY FIRST FRAME  {name}: only a flat background")
    if alpha.min() > 250:
        no_alpha += 1
        continue  # opaque = full-screen scene, allowed to cover the host
    if box:
        x0, y0, x1, y1 = int(box[0] * w), int(box[1] * h), int(box[2] * w), int(box[3] * h)
        over = (alpha[y0:y1, x0:x1] > 32).mean() if x1 > x0 and y1 > y0 else 0
        if over > 0.03:
            issues.append(f"OVER THE FACE      {name}: covers {100 * over:.0f} % of the face box")
out = os.path.join(work(project, "qc"), "still_check.txt")
note = "" if box else " (no faces.json: face check skipped)"
with open(out, "w", encoding="utf-8") as f:
    f.write(f"{n} stills, {len(issues)} issues, {no_alpha} full-screen/opaque{note}\n\n" + "\n".join(issues) + "\n")
print(f"{n} stills, {len(issues)} issues, {no_alpha} opaque{note} -> {out}")
for i in issues[:40]:
    print("  " + i)
sys.exit(1 if issues else 0)
