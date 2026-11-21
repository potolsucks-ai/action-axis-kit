"""face_track.py <video> <out.json> [fps]
Cheap face locator (no OpenCV here): skin-colour mask (YCbCr) in the upper 60 % of a 384x216 frame, largest blob in the
head zone -> face centre x, face top/bottom y (in 1920x1080 pixels). Sampled at `fps` (default 2). Read-only on the video."""
import sys, json, subprocess, numpy as np
from scipy import ndimage
src, out = sys.argv[1], sys.argv[2]
fps = float(sys.argv[3]) if len(sys.argv) > 3 else 2.0
W, H = 384, 216; K = 1920 / W
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", "fps=%g,scale=%d:%d" % (fps, W, H), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
                     stdout=subprocess.PIPE)
R = []; i = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    f = np.frombuffer(b, np.uint8).reshape(H, W, 3).astype(np.float32)
    r, g, bl = f[..., 0], f[..., 1], f[..., 2]
    y = 0.299 * r + 0.587 * g + 0.114 * bl
    cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * bl
    cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * bl
    m = (cr > 135) & (cr < 175) & (cb > 85) & (cb < 128) & (y > 45)
    m[int(H * 0.62):, :] = False
    m[:, :int(W * 0.25)] = False; m[:, int(W * 0.78):] = False   # shelves/lamp at the sides
    m = ndimage.binary_opening(m, iterations=1)
    lab, n = ndimage.label(m)
    t = i / fps; rec = dict(t=round(t, 2))
    if n:
        sizes = ndimage.sum(m, lab, range(1, n + 1))
        # prefer big blobs whose top is in the upper 40 % (the face, not a hand)
        best, bs = None, 0
        for k in range(n):
            if sizes[k] < 120: continue
            ys, xs = np.nonzero(lab == k + 1)
            score = sizes[k] * (1.5 if ys.min() < H * 0.4 else 0.6)
            if score > bs: bs, best = score, (ys, xs)
        if best is not None:
            ys, xs = best
            y0, y1 = ys.min(), ys.max()
            band = (ys >= y0 + 4) & (ys < y0 + 30)   # forehead..nose rows only (the open collar/hands sit lower)
            rec.update(x=round(float(np.median(xs[band] if band.any() else xs)) * K, 1), top=round(y0 * K, 1), bot=round(y1 * K, 1), area=int(len(xs)))
    R.append(rec); i += 1
    if i % 600 == 0: print("t=%.0f" % t, flush=True)
json.dump(R, open(out, "w"))
xs = np.array([r["x"] for r in R if "x" in r]); tops = np.array([r["top"] for r in R if "top" in r])
print("frames %d found %d  x median %.0f p5 %.0f p95 %.0f  top median %.0f p5 %.0f p95 %.0f" % (
    len(R), len(xs), np.median(xs), np.percentile(xs, 5), np.percentile(xs, 95), np.median(tops), np.percentile(tops, 5), np.percentile(tops, 95)))
