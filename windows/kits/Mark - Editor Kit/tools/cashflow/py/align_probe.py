"""align_probe.py <clip a|b> <t0> <t1> "<exact text>" ... : wav2vec2 forced alignment (whisperx, CPU) -> word times in source seconds"""
import sys, subprocess, numpy as np, whisperx
ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"
CL = {"a": "2026-10-11 22-36-43", "b": "2026-10-11 22-58-26"}
model, meta = whisperx.load_align_model(language_code="en", device="cpu")
a = sys.argv[1:]
for i in range(0, len(a), 4):
    c, t0, t1, txt = CL[a[i]], float(a[i+1]), float(a[i+2]), a[i+3]
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(t1 - t0), "-i", ROOT + "/footage/" + c + ".mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    r = whisperx.align([dict(start=0.0, end=(t1 - t0), text=txt)], model, meta, x, "cpu")
    print(f"== {a[i]} {t0}-{t1}")
    print("  ".join(f"{w['word']}@{t0 + w['start']:.2f}-{t0 + w['end']:.2f}" if 'start' in w else w['word'] + "@?" for s in r["segments"] for w in s["words"]))
