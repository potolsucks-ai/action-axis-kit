"""transcribe.py -> data/src.json (faster-whisper large-v3, CPU int8: Premiere/AE are open, no CUDA) + data/src_rms10ms.npy + data/src16k.f32.
Word times are SOURCE seconds of the single footage file."""
import sys, os, json, subprocess, time, numpy as np
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/7 years if brutal trading"
DATA = ROOT + "/_pipeline/data/"
SRC = ROOT + "/Footage/2026-10-17 10-45-55.mp4"
if os.path.exists(DATA + "src16k.f32"):
    x = np.fromfile(DATA + "src16k.f32", np.float32)
else:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy(); x.tofile(DATA + "src16k.f32")
    n = len(x) // 160
    rms = np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12)
    np.save(DATA + "src_rms10ms.npy", (20 * np.log10(rms)).astype(np.float32))
print("audio", len(x) / 16000, "s", flush=True)
# large-v3 on CPU ran at 0.3x realtime (~3 h for this file) -> small.en (cached) by default; word edges are refined from the RMS envelope later
m = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "small.en", device="cpu", compute_type="int8", cpu_threads=int(sys.argv[2]) if len(sys.argv) > 2 else 6)
t0 = time.time()
segs, info = m.transcribe(x, language="en", beam_size=5, vad_filter=True, vad_parameters=dict(min_silence_duration_ms=250, speech_pad_ms=120),
                          word_timestamps=True, condition_on_previous_text=False,
                          initial_prompt="Um, so, uh, like, trading advice. Prop firm, resets, risk to reward, ICT, SMC, Bollinger bands, payouts.")
out = []
for sg in segs:
    out.append(dict(start=round(sg.start, 3), end=round(sg.end, 3), text=sg.text.strip(),
                    words=[dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in (sg.words or [])]))
    if len(out) % 20 == 0:
        print("segments", len(out), "t=%.0f" % sg.end, "elapsed %.0f" % (time.time() - t0), flush=True)
        json.dump(dict(segments=out), open(DATA + "src_partial.json", "w", encoding="utf-8"), ensure_ascii=False)
json.dump(dict(segments=out), open(DATA + "src.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", "%.0f s" % (time.time() - t0), flush=True)
