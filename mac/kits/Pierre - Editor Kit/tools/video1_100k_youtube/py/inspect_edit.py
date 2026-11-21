"""inspect_edit.py <keep.json> <wavdir> <edit_tc|seq:a-b> ...   show keep items at edit TCs and transcribe their exact source audio."""
import sys, os, json, wave, numpy as np
import torch
os.add_dll_directory(os.path.join(os.path.dirname(torch.__file__), "lib"))
from faster_whisper import WhisperModel

CLIPS = [("C0170", 0.0, 1133.76), ("C0171", 1133.76, 4875.36), ("C0172", 4950.0, 5140.56)]
FPS, SR = 25, 16000
keep = json.load(open(sys.argv[1], encoding="utf-8"))["items"]
audio = {}
for n, off, end in CLIPS:
    w = wave.open(f"{sys.argv[2]}/{n}.wav"); audio[n] = (np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768, off)
m = WhisperModel("large-v3", device="cuda", compute_type="float16")


def tc(f):
    h, f = divmod(int(f), 3600 * FPS); mm, f = divmod(f, 60 * FPS); s, f = divmod(f, FPS)
    return f"{h:02d}:{mm:02d}:{s:02d}:{f:02d}"


def stt(a, b):
    n = next(c for c, off, end in CLIPS if off <= a < end)
    x, off = audio[n]
    seg = x[int((a - off) * SR):int((b - off) * SR)]
    out, _ = m.transcribe(seg, language="en", vad_filter=False, word_timestamps=True, condition_on_previous_text=False, initial_prompt="Umm, uh, so, like.")
    return " ".join(f"{w.word.strip()}@{a + w.start:.2f}-{a + w.end:.2f}" for s in out for w in (s.words or []))


for arg in sys.argv[3:]:
    if arg.startswith("seq:"):
        a, b = map(float, arg[4:].split("-")); print(f"== SOURCE {a:.2f}-{b:.2f}\n   {stt(a, b)}"); continue
    h, mm, s, f = map(int, arg.split(":")); ef = ((h * 60 + mm) * 60 + s) * FPS + f
    idx = next(i for i, it in enumerate(keep) if it["edit_in"] <= ef < it["edit_in"] + it["frames"])
    print(f"== EDIT {arg}")
    for i in range(max(0, idx - 1), min(len(keep), idx + 2)):
        it = keep[i]
        if it["type"] == "gap": print(f"   [{i}] GAP {it['frames']}f"); continue
        a, b = it["seq_in"] / FPS, it["seq_out"] / FPS
        print(f"   [{i}] {'>>' if i == idx else '  '} src {a:.2f}-{b:.2f} {it['flags']} | {it['text'][:120]}")
        if i == idx: print(f"        heard: {stt(a, b)}")
