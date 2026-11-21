"""probe_now.py t0 t1 "text" ...: on data/edit_now.wav (NOW time) -> large-v3 window transcript + wav2vec2 alignment of the given text + 10 ms energy map"""
import sys, subprocess, numpy as np, whisperx
from faster_whisper import WhisperModel
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", D + "edit_now.wav", "-f", "f32le", "-"], capture_output=True).stdout
X = np.frombuffer(raw, np.float32); SR = 16000
m = WhisperModel("large-v3", device="cpu", compute_type="int8", cpu_threads=12)
am, meta = whisperx.load_align_model(language_code="en", device="cpu")
a = sys.argv[1:]
for i in range(0, len(a), 3):
    t0, t1, txt = float(a[i]), float(a[i + 1]), a[i + 2]
    x = X[int(t0 * SR):int(t1 * SR)]
    segs, _ = m.transcribe(x, language="en", beam_size=5, word_timestamps=True, condition_on_previous_text=False, vad_filter=False, initial_prompt="Um, uh, the the, and and, so so.")
    print(f"== {t0}-{t1}\n  whisper: " + "  ".join(f"{w.word.strip()}@{t0 + w.start:.2f}" for s in segs for w in s.words))
    r = whisperx.align([dict(start=0.0, end=t1 - t0, text=txt)], am, meta, x, "cpu")
    print("  aligned: " + "  ".join(f"{w['word']}@{t0 + w['start']:.2f}-{t0 + w['end']:.2f}" if "start" in w else w["word"] + "@?" for s in r["segments"] for w in s["words"]))
    n = len(x) // 160; db = 20 * np.log10(np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1)) + 1e-9)
    print("  energy : " + "".join("#" if v > -32 else ("+" if v > -45 else ".") for v in db))
