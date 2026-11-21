"""cut_diff.py : picture jump at every cut of data/cut.json -> data/cut_diff.json {piece index: mean abs grey difference (0-255)
of the head/torso region between the last frame before the cut and the first frame after it}. One low-res decode pass."""
import json, subprocess, numpy as np
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
SRC = ROOT + "footage/2026-10-05 21-44-30.mp4"
W, H = 192, 108
P = json.load(open(D + "cut.json", encoding="utf-8"))["pieces"]
need = {}
for k in range(1, len(P)):
    a = int(round(P[k - 1]["src_out"] * 50)) - 2   # last 25 fps frame shown before the cut (source is 50 fps)
    b = int(round(P[k]["src_in"] * 50))
    need.setdefault(a, []).append((k, 0)); need.setdefault(b, []).append((k, 1))
last = max(need)
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", SRC, "-vf", "scale=%d:%d" % (W, H), "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
got = {}; n = 0
while n <= last:
    b = p.stdout.read(W * H)
    if len(b) < W * H: break
    if n in need:
        f = np.frombuffer(b, np.uint8).reshape(H, W)[8:75, 60:132].astype(np.float32)
        for k, side in need[n]: got.setdefault(k, [None, None])[side] = f
    n += 1
p.kill()
R = {str(k): round(float(np.abs(v[0] - v[1]).mean()), 2) for k, v in got.items() if v[0] is not None and v[1] is not None}
json.dump(R, open(D + "cut_diff.json", "w"))
x = np.array(list(R.values()))
print("cuts %d  diff median %.1f  p25 %.1f  p75 %.1f  <4: %d  <6: %d" % (len(x), np.median(x), np.percentile(x, 25), np.percentile(x, 75), (x < 4).sum(), (x < 6).sum()))
