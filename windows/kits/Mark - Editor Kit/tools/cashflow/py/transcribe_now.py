"""transcribe_now.py: large-v3 (CPU) on data/edit_now.wav, no VAD, no context carry-over (keeps repeats), filler-friendly prompt -> data/now_words.json"""
import json, numpy as np, subprocess
from faster_whisper import WhisperModel
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", D + "edit_now.wav", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
segs, _ = m.transcribe(x, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False,
                       initial_prompt="Um, uh, so, so, I, I mean, the the, you know. Cash flow, P&L, CapEx, EBITDA, DSCR.")
W = [dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for s in segs for w in (s.words or [])]
json.dump(W, open(D + "now_words.json", "w", encoding="utf-8"), indent=0)
print("words", len(W))
