"""Face-safe zones per camera, so no graphic ever sits on the host's head or face. usage: python aa_faces.py <project> [--every 10]

Samples one frame every N seconds of each camera file (cam1, cam2), finds the face (OpenCV frontal + profile detectors),
and writes _axis/faces.json:
  {cam_file: {"face": [x0,y0,x1,y1] (normalised 0-1, the area the head covers in 90 % of frames, + margin),
              "zones": {"left": [...], "right": [...], "top": [...], "bottom": [...]}, "best": "left"|"right"|..., "frames": n}}
Graphics: overlays go inside "best" (or another zone that fits); full-screen scenes are fine because they cover the host.
For a nested / scaled sequence the normalised boxes still apply (same framing).
"""
import os
import subprocess
import sys

import numpy as np

from aa_common import need, roles, save, work

try:
    import cv2
except ImportError:
    sys.exit("pip install opencv-python")

project = os.path.abspath(sys.argv[1])
every = float(sys.argv[sys.argv.index("--every") + 1]) if "--every" in sys.argv else 10.0
P = roles(project)
info = {r["path"]: r for r in P["files"]}
front = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
prof = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_profileface.xml")
W = 640
out = {}
for path in P["roles"]["cam1"] + P["roles"]["cam2"]:
    r = info.get(path, {})
    w0, h0 = r.get("width") or 1920, r.get("height") or 1080
    if abs(int(r.get("rotation") or 0)) == 90:  # ffmpeg auto-rotates, so frames arrive portrait
        w0, h0 = h0, w0
    H = int(round(W * h0 / w0 / 2) * 2)
    raw = subprocess.run([need("ffmpeg"), "-v", "error", "-i", path, "-vf", f"fps=1/{every},scale={W}:{H},format=gray",
                          "-f", "rawvideo", "-"], capture_output=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W) if raw else np.zeros((0, H, W), np.uint8)
    boxes = []
    for g in frames:
        found = list(front.detectMultiScale(g, 1.1, 6, minSize=(W // 16, W // 16)))
        if not found:
            found = list(prof.detectMultiScale(g, 1.1, 6, minSize=(W // 16, W // 16)))
            found += [(W - x - w, y, w, h) for x, y, w, h in prof.detectMultiScale(cv2.flip(g, 1), 1.1, 6, minSize=(W // 16, W // 16))]
        if found:
            x, y, w, h = max(found, key=lambda b: b[2] * b[3])
            boxes.append([x / W, y / H, (x + w) / W, (y + h) / H])
    if not boxes:
        out[path] = {"face": None, "frames": len(frames), "note": "no face found - check framing by eye"}
        print(f"{os.path.basename(path)}: no face found in {len(frames)} frames")
        continue
    b = np.array(boxes)
    x0, y0 = np.percentile(b[:, 0], 5), np.percentile(b[:, 1], 5)
    x1, y1 = np.percentile(b[:, 2], 95), np.percentile(b[:, 3], 95)
    mx, my = 0.06, 0.08  # margin: hair, gestures, head moves
    face = [max(0, x0 - mx), max(0, y0 - my * 1.5), min(1, x1 + mx), min(1, y1 + my * 2.5)]  # extra below: chin + shoulders
    zones = {"left": [0.04, 0.08, max(0.04, face[0] - 0.02), 0.92], "right": [min(0.96, face[2] + 0.02), 0.08, 0.96, 0.92],
             "top": [0.04, 0.04, 0.96, max(0.04, face[1] - 0.02)], "bottom": [0.04, min(0.96, face[3] + 0.02), 0.96, 0.92]}
    area = {k: max(0, z[2] - z[0]) * max(0, z[3] - z[1]) for k, z in zones.items()}
    best = max(area, key=area.get)
    out[path] = {"face": [round(v, 3) for v in face], "zones": {k: [round(v, 3) for v in z] for k, z in zones.items()},
                 "best": best, "frames": len(frames), "hits": len(boxes)}
    print(f"{os.path.basename(path)}: face x {face[0]:.2f}-{face[2]:.2f} y {face[1]:.2f}-{face[3]:.2f} | best zone {best} "
          f"({len(boxes)}/{len(frames)} frames)")
save(os.path.join(work(project), "faces.json"), out)
print("wrote _axis/faces.json")
