"""transcribe2.py (GPU; Adobe apps closed) -> data/words_fw.json: second, unbatched pass (faster-whisper large-v3, no carried context, VAD)
to cross-check retakes / repeated phrases that the batched WhisperX pass can merge. SOURCE seconds."""
import json, subprocess, time, numpy as np, torch   # torch first: puts its CUDA DLLs (cublas) on the path for ctranslate2
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "Footage/2026-10-23 16-53-13.mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16"); t0 = time.time()
segs, _ = m.transcribe(x, language="en", beam_size=5, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=300, speech_pad_ms=120),
                       word_timestamps=True, condition_on_previous_text=False, initial_prompt="Um, so, uh. EBITDA, SDE, CPA, SOPs, CRM.")
out = [dict(start=round(s.start, 3), end=round(s.end, 3), text=s.text.strip(), words=[dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in s.words]) for s in segs]
json.dump(dict(segments=out), open(ROOT + "_pipeline/data/words_fw.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", sum(len(s["words"]) for s in out), "words %.0f s" % (time.time() - t0))
