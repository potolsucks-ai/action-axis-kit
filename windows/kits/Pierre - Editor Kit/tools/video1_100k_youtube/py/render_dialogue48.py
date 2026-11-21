"""Render the edit's camera-mic dialogue at 48 kHz stereo from keep_v1.json (for loudness planning).
usage: render_dialogue48.py <keep.json> <workdir> <out.wav>"""
import sys, json, os, subprocess

keep, work, out = sys.argv[1], sys.argv[2], sys.argv[3]
FOOT = r"F:/Adobe PR X Claude/allegory1/Footage/"
CLIPS = {"C0170": ("C0170.MP4", 0.0), "C0171": ("C0171.mp4", 1133.76), "C0172": ("C0172.MP4", 4950.0)}
os.makedirs(work, exist_ok=True)
for k, (fn, off) in CLIPS.items():
    w = f"{work}/{k}_48k.wav"
    if not os.path.exists(w):
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", FOOT + fn, "-map", "0:a:0", "-c:a", "pcm_s16le", w], check=True)
items = json.load(open(keep, encoding="utf-8"))["items"]
lst = []
for it in items:
    if it["type"] == "gap":
        lst.append(f"file '{work}/silence.wav'\noutpoint {it['frames'] / 25:.4f}")
        continue
    fn, off = CLIPS[it["clip"]]
    a, b = it["seq_in"] / 25 - off, it["seq_out"] / 25 - off
    lst.append(f"file '{work}/{it['clip']}_48k.wav'\ninpoint {a:.4f}\noutpoint {b:.4f}")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo", "-t", "5", "-c:a", "pcm_s16le", f"{work}/silence.wav"], check=True)
open(f"{work}/concat.txt", "w").write("\n".join(lst))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{work}/concat.txt", "-c:a", "pcm_s16le", out], check=True)
print("ok", out)
