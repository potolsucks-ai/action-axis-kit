"""retx_clip.py t0 t1 [t0 t1 ...] : re-transcribe short source windows (beam 5, word times) to check what was really said."""
import sys, os, json, subprocess, numpy as np
os.environ["HF_HUB_OFFLINE"] = "1"
from faster_whisper import WhisperModel
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=10)
a = sys.argv[1:]
for k in range(0, len(a), 2):
    t0, t1 = float(a[k]), float(a[k + 1])
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(t1 - t0), "-i", os.environ.get("SRCWAV", "src16k.wav"), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    segs, _ = m.transcribe(x, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False,
                           initial_prompt="Umm, uh, so, like... I mean, okay.")
    print("== %.2f-%.2f" % (t0, t1))
    for s in segs: print("   " + " ".join("%s@%.2f" % (w.word.strip(), w.start + t0) for w in s.words))
