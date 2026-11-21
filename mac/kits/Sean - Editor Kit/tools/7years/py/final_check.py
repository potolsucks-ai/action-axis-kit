"""final_check.py - final pass: very short A-roll clips, short A-roll flashes between graphics, brand colours in the stills
(dominant colours must be a brand colour or a blend of two brand colours: anti-aliasing, opacity, the stage gradient)."""
import json, glob, os, numpy as np
from PIL import Image
D = "data/"
K = json.load(open(D + "keep.json")); S = json.load(open(D + "gfx_spec.json"))["cues"]
fmt = lambda t: "%d:%05.2f" % (t // 60, t % 60)
short = [(fmt(k["edit_in"]), k["frames"], k["text"][:40]) for k in K if k["frames"] < 8]
print("V1 clips < 8 frames:", len(short))
for s in short: print("  ", s)
V2 = [c for c in S if c["track"] == 2]
for a, b in zip(V2, V2[1:]):
    g = b["start"] - (a["start"] + a["dur"])
    if 0 < g < 0.6: print("short A-roll flash between", a["name"], b["name"], "%.2fs" % g)
P = [(10, 11, 10), (28, 32, 28), (23, 61, 24), (82, 231, 0), (243, 244, 239)]
pal = np.array(P, float); T = np.linspace(0, 1, 21)
blends = np.array([pal[i] + t * (pal[j] - pal[i]) for i in range(5) for j in range(5) for t in T])
bad = {}
for f in sorted(glob.glob("review/[0-9][0-9]_*_0.png")):
    im = np.array(Image.open(f).convert("RGBA")).reshape(-1, 4).astype(float)
    im = im[im[:, 3] > 250][:, :3]
    if not len(im): continue
    q = (im // 8 * 8) + 4; u, c = np.unique(q, axis=0, return_counts=True)
    for col, n in zip(u[np.argsort(-c)[:12]], np.sort(c)[::-1][:12]):
        d = np.min(np.linalg.norm(blends - col, axis=1))
        if d > 18 and n > 200: bad.setdefault(os.path.basename(f), []).append((tuple(int(x) for x in col), int(n), round(float(d))))
print("stills with off-palette dominant colours:", len(bad))
for k, v in bad.items(): print("  ", k, v[:4])
