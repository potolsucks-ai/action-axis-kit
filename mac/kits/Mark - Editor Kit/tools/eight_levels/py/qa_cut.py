"""qa_cut.py (GPU only while Adobe apps are closed, else pass cpu) -> data/edit.wav + data/qa_cut.txt
Renders the plan's audio offline (exactly the source ranges Premiere will get), re-transcribes it and compares with the kept words:
missing / extra / changed words around each join = clipped word or leftover retake."""
import json, subprocess, sys, re, difflib, numpy as np, torch
from faster_whisper import WhisperModel
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
dev = sys.argv[1] if len(sys.argv) > 1 else "cuda"
x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/Footage/2026-10-23 16-53-13.mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
P = json.load(open(D + "keep.json"))["plan"]; y = []; joins = []
for fin, dur, st in P:
    a = int(round(fin / 25 * 16000)); n = int(round(dur / 25 * 16000)); y.append(x[a:a + n]); joins.append(st / 25)
y = np.concatenate(y); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", "16000", "-ac", "1", "-i", "-", D + "edit.wav"], input=y.tobytes())
m = WhisperModel("large-v3", device=dev, compute_type="int8_float16" if dev == "cuda" else "int8")
segs, _ = m.transcribe(y, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=True)
got = [(w.word.strip(), w.start) for s in segs for w in s.words]
W = json.load(open(D + "words_flat.json", encoding="utf-8"))
drop = set()
for ln in open(D + "drops.txt", encoding="utf-8"):
    ln = ln.split("#")[0].strip()
    if ln: a, b = ln.split("-") if "-" in ln else (ln, ln); drop.update(range(int(a), int(b) + 1))
exp = [w["w"] for w in W if w["id"] not in drop]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
A = [norm(w) for w in exp]; B = [norm(w) for w, t in got]
out = []
for op, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
    if op == "equal": continue
    t = got[min(j1, len(got) - 1)][1]
    out.append("%7.2f %-7s expected [%s] heard [%s]" % (t, op, " ".join(exp[i1:i2]), " ".join(w for w, _ in got[j1:j2])))
open(D + "qa_cut.txt", "w", encoding="utf-8").write("\n".join(out))
print(len(out), "differences | edit %.1f s | words expected %d heard %d" % (len(y) / 16000, len(exp), len(got)))
