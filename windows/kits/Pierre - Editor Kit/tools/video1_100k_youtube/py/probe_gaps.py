"""Transcribe specific source regions (sequence time) with a filler-aware prompt to see what untranscribed audio contains.
usage: probe_gaps.py <wavdir> start1-end1 start2-end2 ...   (sequence seconds)"""
import sys, os, numpy as np, wave
import torch  # loads the CUDA/cuBLAS DLLs that ctranslate2 needs
os.add_dll_directory(os.path.join(os.path.dirname(torch.__file__), "lib"))
from faster_whisper import WhisperModel

CLIPS = [("C0170", 0.0, 1133.76), ("C0171", 1133.76, 4875.36), ("C0172", 4950.0, 5140.56)]
wavdir = sys.argv[1]
audio = {}
for n, off, end in CLIPS:
    w = wave.open(f"{wavdir}/{n}.wav"); audio[n] = (np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768, off)
m = WhisperModel("large-v3", device="cuda", compute_type="float16")
for r in sys.argv[2:]:
    a, b = map(float, r.split("-"))
    n = next(c for c, off, end in CLIPS if off <= a < end)
    x, off = audio[n]
    seg = x[int((a - off) * 16000):int((b - off) * 16000)]
    out, _ = m.transcribe(seg, language="en", vad_filter=False, word_timestamps=True, condition_on_previous_text=False,
                          initial_prompt="Umm, uh, so, like, you know. Hmm.")
    words = [f"{w.word.strip()}@{a + w.start:.2f}" for s in out for w in (s.words or [])]
    print(f"{a:.2f}-{b:.2f}: {' '.join(words) if words else '(nothing)'}")
