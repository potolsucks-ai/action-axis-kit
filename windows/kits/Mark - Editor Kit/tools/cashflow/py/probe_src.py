"""probe_src.py <clip-suffix> <t0> <t1> [...]: re-transcribe exact source ranges (large-v3 CPU) with word times."""
import sys, subprocess, numpy as np
from faster_whisper import WhisperModel
ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"
CL = {"a": "2026-10-11 22-36-43", "b": "2026-10-11 22-58-26"}
m = WhisperModel(sys.argv[1] if sys.argv[1] in ("small.en", "large-v3", "medium.en") else "large-v3", device="cpu", compute_type="int8", cpu_threads=12)
args = sys.argv[2:] if sys.argv[1] in ("small.en", "large-v3", "medium.en") else sys.argv[1:]
for i in range(0, len(args), 3):
    c, t0, t1 = CL[args[i]], float(args[i + 1]), float(args[i + 2])
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(t1 - t0), "-i", ROOT + "/footage/" + c + ".mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32)
    segs, _ = m.transcribe(x, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False,
                           initial_prompt="Um, uh, so, so, I, I mean, the the, go go.")
    print(f"== {args[i]} {t0}-{t1}")
    print("  ".join(f"{w.word.strip()}@{t0 + w.start:.2f}-{t0 + w.end:.2f}" for s in segs for w in s.words))
