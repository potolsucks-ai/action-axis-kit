"""transcribe.py -> data/nest_words.json (faster-whisper large-v3, CPU int8; Premiere is open so no CUDA) + data/nest_rms10ms.npy.
Times are NEST seconds (sequence "Main nest" = 21-55-16.mp4 0-98.817, then 20-49-30.mp4 98.817-2276.767), from audio/nest_original.wav."""
import json, subprocess, time, numpy as np
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/8 Levels"
DATA = ROOT + "/_pipeline/data/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "/audio/nest_original.wav", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); print("audio", len(x) / 16000, "s", flush=True)
n = len(x) // 160
rms = np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12)
np.save(DATA + "nest_rms10ms.npy", (20 * np.log10(rms)).astype(np.float32))
x *= 0.5   # the recording is clipped at -9 LUFS; give the model some headroom
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
t0 = time.time()
segs, info = m.transcribe(x, language="en", beam_size=5, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=250, speech_pad_ms=120),
                          word_timestamps=True, condition_on_previous_text=False,
                          initial_prompt="Um, so, uh, the 8 levels of business. Revenue, profit, cash flow, valuation, founders, EBITDA.")
out = []
for sg in segs:
    out.append(dict(start=round(sg.start, 3), end=round(sg.end, 3), text=sg.text.strip(),
                    words=[dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in (sg.words or [])]))
    if len(out) % 20 == 0: print("segments", len(out), "t=%.0f" % sg.end, "elapsed %.0f" % (time.time() - t0), flush=True)
json.dump(dict(segments=out), open(DATA + "nest_words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", "%.0f s" % (time.time() - t0), flush=True)
