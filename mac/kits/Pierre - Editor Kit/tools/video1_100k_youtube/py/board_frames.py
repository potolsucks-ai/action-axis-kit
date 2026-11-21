"""board_frames.py : extract the full-resolution Miro frame at the middle of each static run -> scratch folder + contact sheets (12 per sheet, numbered by run index)."""
import json, subprocess, sys, os
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
OUT = sys.argv[1]
runs = json.load(open(D + "board_static.json", encoding="utf-8"))
clips = []
for ln in open(D + "inv/V1.txt", encoding="utf-8"):
    p = ln.rstrip("\n").split("|")
    if len(p) >= 7 and float(p[1]) >= 29.0 and p[0].startswith("2026-"): clips.append((float(p[1]), float(p[2]), float(p[3]), p[6]))
os.makedirs(OUT, exist_ok=True)
def src(t):
    for s, e, i, mp in clips:
        if s <= t < e: return mp, i + (t - s)
    return None, None
files = []
for k, r in enumerate(runs):
    mp, st = src(r["mid"])
    f = "%s/b%02d.png" % (OUT, k)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "%.3f" % st, "-i", mp, "-frames:v", "1", "-vf", "scale=640:-2", f])
    files.append(f)
print(len(files), "frames")
for sh in range(0, len(files), 12):
    grp = files[sh:sh + 12]
    args = []; fc = ""
    for i, f in enumerate(grp): args += ["-i", f]
    cells = "".join("[%d:v]" % i for i in range(len(grp)))
    lay = "|".join("%d_%d" % ((i % 4) * 640, (i // 4) * 360) for i in range(len(grp)))
    subprocess.run(["ffmpeg", "-v", "error", "-y"] + args + ["-filter_complex", cells + "xstack=inputs=%d:layout=%s" % (len(grp), lay), "%s/sheet%d.jpg" % (OUT, sh // 12)])
print("sheets", (len(files) + 11) // 12)
