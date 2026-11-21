"""render_now.py -> data/edit_now.wav: the A-roll exactly as placed on V1 now (data/timeline25.json), 16 kHz mono."""
import json, subprocess, numpy as np
R = r"F:/Adobe PR X Claude/If you dont know cash flow/"
T = json.load(open(R + "_pipeline/data/timeline25.json"))
SR = 16000; src = {}
for c in set(a[0] for a in T["aroll"]):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", R + "footage/" + c + ".mp4", "-vn", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    src[c] = np.frombuffer(raw, np.float32)
end = T["aroll"][-1][2]; y = np.zeros(int(end * SR) + SR, np.float32)
for c, a, b, i in T["aroll"]:
    n = int(round((b - a) * SR)); s0 = int(round(i * SR)); seg = src[c][s0:s0 + n]; o = int(round(a * SR)); y[o:o + len(seg)] = seg
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", R + "_pipeline/data/edit_now.wav"], input=y.tobytes())
print("rendered", end, "s")
