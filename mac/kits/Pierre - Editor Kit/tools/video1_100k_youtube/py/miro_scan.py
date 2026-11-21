"""Classify Miro screen-recording keyframes as BOARD vs OTHER using the fixed Miro logo panel (top-left).
usage: miro_scan.py <video> <seq_offset> <out.json>"""
import sys, json, subprocess, numpy as np

video, off, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
W, H = 95, 14  # downscaled crop of logo panel x172..552, y142..198
ts = subprocess.run(["ffprobe", "-v", "error", "-skip_frame", "nokey", "-select_streams", "v:0", "-show_entries", "frame=pts_time",
                     "-of", "csv=p=0", video], capture_output=True, text=True).stdout.split()
ts = [float(t.strip(",")) for t in ts if t.strip(",").strip()]
raw = subprocess.run(["ffmpeg", "-v", "error", "-skip_frame", "nokey", "-i", video, "-vf", f"crop=380:56:172:142,scale={W}:{H},format=gray",
                      "-fps_mode", "passthrough", "-f", "rawvideo", "-"], capture_output=True).stdout
n = len(raw) // (W * H)
fr = np.frombuffer(raw[:n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.float32)
ts = ts[:n]
ref = np.median(fr, axis=0)  # the logo panel is on screen most of the time
def corr(a, b):
    a = a - a.mean(); b = b - b.mean(); d = np.sqrt((a * a).sum() * (b * b).sum()) + 1e-6
    return float((a * b).sum() / d)
res = [dict(t=round(t, 2), seq=round(t + off, 2), c=round(corr(f, ref), 3)) for t, f in zip(ts, fr)]
json.dump(res, open(out, "w"), indent=0)
bad = [r for r in res if r["c"] < 0.6]
print(f"{video}: {n} keyframes, interval ~{np.median(np.diff(ts)):.2f}s, other(<0.6): {len(bad)}")
# print contiguous OTHER spans in sequence time
spans = []
for r in bad:
    if spans and r["seq"] - spans[-1][1] < 12: spans[-1][1] = r["seq"]
    else: spans.append([r["seq"], r["seq"]])
for a, b in spans: print(f"  OTHER seq {a:.1f}-{b:.1f}")
