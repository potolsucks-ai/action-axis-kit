"""transcribe.py -> data/<clip>.json (faster-whisper large-v3, CPU int8; Premiere is open so no CUDA) + data/<clip>_rms10ms.npy.
Word times are SOURCE seconds of each footage file (full file, not just the used range)."""
import sys, os, json, subprocess, time, numpy as np
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"
DATA = ROOT + "/_pipeline/data/"
CLIPS = ["2026-10-11 22-36-43", "2026-10-11 22-58-26"]
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
for name in CLIPS:
    src = ROOT + "/footage/" + name + ".mp4"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32); print(name, "audio", len(x) / 16000, "s", flush=True)
    n = len(x) // 160
    rms = np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12)
    np.save(DATA + name + "_rms10ms.npy", (20 * np.log10(rms)).astype(np.float32))
    t0 = time.time()
    segs, info = m.transcribe(x, language="en", beam_size=5, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=250, speech_pad_ms=120),
                              word_timestamps=True, condition_on_previous_text=False,
                              initial_prompt="Um, so, uh, cash flow for business owners. Profit, revenue, expenses, accounts receivable, payroll, runway.")
    out = []
    for sg in segs:
        out.append(dict(start=round(sg.start, 3), end=round(sg.end, 3), text=sg.text.strip(),
                        words=[dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in (sg.words or [])]))
        if len(out) % 20 == 0: print(name, "segments", len(out), "t=%.0f" % sg.end, "elapsed %.0f" % (time.time() - t0), flush=True)
    json.dump(dict(segments=out), open(DATA + name + ".json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    print("DONE", name, len(out), "segments", "%.0f s" % (time.time() - t0), flush=True)
