"""qa_win.py t1 t2 ...: re-transcribe data/edit.wav windows (t-3, t+3 edit seconds) and print what the plan intends there (kept source words)."""
import json, sys, subprocess, numpy as np, torch
from faster_whisper import WhisperModel
D = r"F:/Adobe PR X Claude/template/_pipeline/data/"
y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", D + "edit.wav", "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout, np.float32)
P = json.load(open(D + "keep.json"))["plan"]; W = json.load(open(D + "words_flat.json", encoding="utf-8"))
m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16")
for t in map(float, sys.argv[1:]):
    a, b = max(0, t - 3), t + 3
    segs, _ = m.transcribe(y[int(a * 16000):int(b * 16000)], language="en", beam_size=5, condition_on_previous_text=False)
    heard = " ".join(s.text.strip() for s in segs)
    exp = []
    for fin, dur, st in P:
        s0, e0 = st / 25, (st + dur) / 25
        if e0 < a or s0 > b: continue
        src = fin / 25
        ws = [w["w"] for w in W if src - 0.02 < (w["s"] + w["e"]) / 2 < src + dur / 25]
        exp.append("[%s]" % " ".join(ws))
    print("%7.2f heard: %s\n        plan : %s" % (t, heard, " ".join(exp)))
