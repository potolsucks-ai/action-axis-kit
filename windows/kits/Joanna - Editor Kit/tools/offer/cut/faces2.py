"""YuNet face track on a proxy at 2 fps, only over the kept ranges in cuts.json.
-> faces2_<cam>.json  list indexed by source half-seconds: [t, x, y, w, h, score, yaw] / [t] / null (not sampled)
x,y,w,h normalised 0-1; yaw = nose offset from eye midpoint / eye distance (0 = facing camera)."""
import sys, json, subprocess, numpy as np, cv2
src, cam = sys.argv[1], sys.argv[2]
IN = {"A": 13.8471666667, "B": 21.4797916667}[cam]
W, H = 640, 360
det = cv2.FaceDetectorYN.create(r"F:\Adobe PR X Claude\_cache\models\yunet.onnx", "", (W, H), 0.6, 0.3, 5)
cuts = json.load(open(r"F:\Adobe PR X Claude\Joanna\_work\cut\cuts.json"))
out = [None] * int(6400 * 2)
n = 0
for c in cuts:
    s0 = c["in"] + IN; dur = c["out"] - c["in"]
    s0 = np.floor(s0 * 2) / 2
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", f"{s0:.3f}", "-i", src, "-t", f"{dur + 0.6:.3f}",
                          "-vf", f"fps=2,scale={W}:{H}", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], stdout=subprocess.PIPE)
    k = 0
    while True:
        buf = p.stdout.read(W * H * 3)
        if len(buf) < W * H * 3: break
        img = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
        _, faces = det.detect(img)
        t = float(s0 + k / 2); idx = int(round(t * 2))
        if faces is not None and len(faces):
            f = max(faces, key=lambda r: r[2] * r[3])
            x, y, w, h = [float(v) for v in f[:4]]
            rex, rey, lex, ley, nx, ny = [float(v) for v in f[4:10]]
            yaw = (nx - (rex + lex) / 2) / max(abs(lex - rex), 1e-3)
            out[idx] = [t, round(x/W, 3), round(y/H, 3), round(w/W, 3), round(h/H, 3), round(float(f[14]), 2), round(yaw, 2)]
        else:
            out[idx] = [t]
        k += 1; n += 1
    p.wait()
json.dump(out, open(rf"F:\Adobe PR X Claude\Joanna\_work\cut\faces2_{cam}.json", "w"))
print(cam, "done", n, flush=True)
