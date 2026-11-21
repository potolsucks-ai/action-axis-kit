"""transcribe_timeline.py <wav> <out.json>  -> word timings ON THE CURRENT TIMELINE (faster-whisper large-v3, CUDA). Read-only on the wav."""
import sys, os, json, subprocess, numpy as np
import torch
os.add_dll_directory(os.path.join(os.path.dirname(torch.__file__), "lib"))
from faster_whisper import WhisperModel
wav, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32); print("audio", len(x) / 16000, "s", flush=True)
m = WhisperModel("large-v3", device="cuda", compute_type="float16")
segs, info = m.transcribe(x, language="en", beam_size=5, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=250, speech_pad_ms=120),
                          word_timestamps=True, condition_on_previous_text=False,
                          initial_prompt="YouTube strategy for business owners: ICP, MQLs, TAM, TOFU MOFU BOFU, Jeremy Haynes, Paddy Galloway, Alex Hormozi, Leila Hormozi, Sharran Srivatsaa.")
words = []; n = 0
for sg in segs:
    for w in (sg.words or []):
        words.append(dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)))
    n += 1
    if n % 25 == 0: print("segments", n, "t=%.0f" % sg.end, flush=True)
json.dump(words, open(out, "w", encoding="utf-8"), ensure_ascii=False)
print("DONE words", len(words), flush=True)
