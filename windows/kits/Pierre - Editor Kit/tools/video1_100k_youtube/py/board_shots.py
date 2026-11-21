"""Group the board footage used in the edit into distinct 'board shots' (views) and make a labelled contact sheet.
usage: board_shots.py <edit_plan.jsx> <outdir>"""
import sys, re, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw

plan_js, outd = sys.argv[1], sys.argv[2]
os.makedirs(outd, exist_ok=True)
FOOT = "F:/Adobe PR X Claude/allegory1/Footage/"
plan = [dict(t=float(m[0]), src=m[1], i=float(m[2]), o=float(m[3])) for m in
        re.findall(r'\{t:([\d.]+),trk:"MIRO",src:"([^"]+)",i:([\d.]+),o:([\d.]+)', open(plan_js, encoding="utf-8").read())]
samples = []
for p in plan:
    d = p["o"] - p["i"]; k = 0.0
    while k < d:
        samples.append((p["t"] + k, p["src"], p["i"] + k)); k += 5.0
def grab(src, t, w=160, h=90):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", FOOT + src, "-frames:v", "1", "-vf", f"crop=1476:830:240:200,scale={w}:{h},format=rgb24", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.uint8).reshape(h, w, 3)
sig = []
for et, src, st in samples:
    sig.append(grab(src, st, 64, 36).astype(np.float32))
shots = []
for idx, (s, (et, src, st)) in enumerate(zip(sig, samples)):
    if shots and np.abs(s - sig[shots[-1]["last"]]).mean() < 6.0:
        shots[-1]["end"] = et + 5; shots[-1]["last"] = idx
    else:
        shots.append(dict(start=et, end=et + 5, src=src, st=st, first=idx, last=idx))
json.dump([{k: v for k, v in s.items()} for s in shots], open(outd + "/board_shots.json", "w"), indent=0)
cols, tw, th = 5, 384, 216
rows = (len(shots) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 18)), (30, 30, 30)); d = ImageDraw.Draw(sheet)
def tc(t): m, s = divmod(int(t), 60); return f"{m:02d}:{s:02d}"
for i, s in enumerate(shots):
    im = Image.fromarray(grab(s["src"], s["st"] + 1.0, tw, th)); x, y = (i % cols) * tw, (i // cols) * (th + 18)
    sheet.paste(im, (x, y + 18)); d.text((x + 4, y + 3), f"#{i} edit {tc(s['start'])}-{tc(s['end'])}", fill=(255, 255, 0))
sheet.save(outd + "/board_shots.jpg", quality=80)
print(len(samples), "samples ->", len(shots), "shots")
for i, s in enumerate(shots): print(f"#{i} {tc(s['start'])}-{tc(s['end'])}")
