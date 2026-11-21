"""edit_words.py <t0> <t1> <out.json>: word timings ON THE EDIT TIMELINE (data/qa_edit.wav = current keep.json render).
faster-whisper large-v3 (CPU) for text, then wav2vec2 forced alignment (whisperx) for exact word times."""
import sys, json, subprocess, numpy as np, whisperx
from faster_whisper import WhisperModel
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
t0, t1, out = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(t1 - t0), "-i", D + "qa_edit.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
segs, _ = m.transcribe(x, language="en", beam_size=5, condition_on_previous_text=True, vad_filter=False,
                       initial_prompt="Cash flow, P&L, CPA, CapEx, debt service, cash conversion cycle, seasonality, revenue durability.")
segs = [dict(start=s.start, end=s.end, text=s.text) for s in segs]
am, meta = whisperx.load_align_model(language_code="en", device="cpu")
r = whisperx.align(segs, am, meta, x, "cpu")
words = []
for s in r["segments"]:
    for w in s["words"]:
        if "start" in w: words.append(dict(w=w["word"], s=round(t0 + w["start"], 3), e=round(t0 + w["end"], 3)))
        else: words.append(dict(w=w["word"], s=None, e=None))
json.dump(words, open(out, "w", encoding="utf-8"), indent=0)
print(" ".join(f"{w['w']}@{w['s']}" for w in words))
