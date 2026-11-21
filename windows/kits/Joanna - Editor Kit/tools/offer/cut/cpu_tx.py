import sys, json, os
os.environ.setdefault("HF_HOME", r"F:\Adobe PR X Claude\_cache\hf")
from faster_whisper import WhisperModel
m = WhisperModel("small.en", device="cpu", compute_type="int8", cpu_threads=8)
src, out = sys.argv[1], sys.argv[2]
segs, _ = m.transcribe(src, word_timestamps=True, vad_filter=False, beam_size=1, condition_on_previous_text=False)
json.dump([{"start": s.start, "end": s.end, "text": s.text, "words": [{"w": w.word, "s": w.start, "e": w.end} for w in s.words]} for s in segs], open(out, "w", encoding="utf-8"))
print("done", out)
