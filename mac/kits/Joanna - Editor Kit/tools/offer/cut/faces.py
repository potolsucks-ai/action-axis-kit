"""Frontal-face track on a proxy at 2 fps -> faces_<cam>.json  [[src_t, x, y, w, h] or [src_t]]
Coordinates normalised 0-1. Usage: faces.py <proxy> <cam>"""
import sys, json, subprocess, numpy as np, cv2
src, cam = sys.argv[1], sys.argv[2]
W, H = 480, 270
casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-vf", f"fps=2,scale={W}:{H},format=gray",
                      "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
out, k = [], 0
while True:
    buf = p.stdout.read(W * H)
    if len(buf) < W * H: break
    g = np.frombuffer(buf, np.uint8).reshape(H, W)
    f = casc.detectMultiScale(g, 1.1, 5, minSize=(24, 24))
    t = round(k / 2, 2)
    if len(f):
        x, y, w, h = max(f, key=lambda r: r[2] * r[3])
        out.append([t, round(x/W, 3), round(y/H, 3), round(w/W, 3), round(h/H, 3)])
    else:
        pf = prof.detectMultiScale(g, 1.1, 5, minSize=(24, 24))
        if not len(pf): pf = prof.detectMultiScale(cv2.flip(g, 1), 1.1, 5, minSize=(24, 24))
        out.append([t, "profile"] if len(pf) else [t])
    k += 1
    if k % 2000 == 0: print(cam, k, flush=True)
json.dump(out, open(rf"F:\Adobe PR X Claude\Joanna\_work\cut\faces_{cam}.json", "w"))
print(cam, "done", k)
