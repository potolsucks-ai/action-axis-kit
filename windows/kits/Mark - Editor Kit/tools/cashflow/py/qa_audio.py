"""Render the keep list as audio (data/qa_edit.wav), re-transcribe (small.en, CPU), diff against intended text -> data/qa_diff.txt"""
import json, subprocess, difflib, re, sys, numpy as np
ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"; DATA = ROOT + "/_pipeline/data/"
k = json.load(open(DATA + "keep.json", encoding="utf-8")); FPS = k["fps"]
if "norender" not in sys.argv:
    src = {}
    for name in ["2026-10-11 22-36-43", "2026-10-11 22-58-26"]:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "/footage/" + name + ".mp4", "-vn", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout
        src[name] = np.frombuffer(raw, np.float32)
    parts = []
    for o in k["items"]:
        a, b = o["src_in"] * 48000 // FPS, o["src_out"] * 48000 // FPS
        seg = src[o["clip"]][a:b].copy()
        f = min(48, len(seg) // 2); seg[:f] *= np.linspace(0, 1, f); seg[-f:] *= np.linspace(1, 0, f)   # 1 ms de-click
        parts.append(seg)
    y = np.concatenate(parts)
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", "48000", "-ac", "1", "-i", "-", DATA + "qa_edit.wav"], input=y.tobytes())
    print("rendered", len(y) / 48000, "s")
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=12)
segs, _ = m.transcribe(DATA + "qa_edit.wav", language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False, initial_prompt="Um, uh, so, I mean, the the, you know.")
hw = [(w.word.strip(), w.start) for s in segs for w in s.words]
n = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
ref = [n(w) for o in k["items"] for w in o["text"].split() if n(w)]
hyp = [n(w) for w, _ in hw if n(w)]
ht = [t for w, t in hw if n(w)]
sm = difflib.SequenceMatcher(None, ref, hyp, autojunk=False)
out = [f"similarity {sm.ratio():.3f} ref {len(ref)} hyp {len(hyp)}"]
for op, a, b, c, d in sm.get_opcodes():
    if op == "equal": continue
    t = ht[c] if c < len(ht) else ht[-1]
    out.append(f"{int(t // 60):02d}:{t % 60:05.2f} {op:7s} REF[{' '.join(ref[max(0,a-3):b+3])}]  HYP[{' '.join(hyp[max(0,c-3):d+3])}]")
open(DATA + "qa_diff.txt", "w", encoding="utf-8").write("\n".join(out))
print(out[0], len(out) - 1, "diffs")
