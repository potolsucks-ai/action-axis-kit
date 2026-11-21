"""transcribe.py (GPU; Premiere + AE must be CLOSED) -> data/words.json + data/rms10ms.npy
WhisperX large-v3 (int8_float16, batch 4: batch 16 fp16 ran out of the 8 GB) + wav2vec2 word alignment. Times = SOURCE seconds of Footage/A-roll.mp4."""
import json, subprocess, time, numpy as np, whisperx, torch
ROOT = r"F:/Adobe PR X Claude/9 ways/"
D = ROOT + "_pipeline/data/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "Footage/A-roll.mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); print("audio %.1f s" % (len(x) / 16000), flush=True)
n = len(x) // 160
np.save(D + "rms10ms.npy", (20 * np.log10(np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12))).astype(np.float32))
t0 = time.time()
m = whisperx.load_model("large-v3", "cuda", compute_type="int8_float16", language="en",
                        asr_options={"initial_prompt": "Um, so, uh. Taxes, QSBS, section 1202, 338(h)(10), R&D tax credit, holding company, CPA, IRS, arm's length."})
r = m.transcribe(x, batch_size=4, language="en"); print("asr %.0f s, %d segments" % (time.time() - t0, len(r["segments"])), flush=True)
del m; torch.cuda.empty_cache()
am, meta = whisperx.load_align_model(language_code="en", device="cuda")
a = whisperx.align(r["segments"], am, meta, x, "cuda", return_char_alignments=False); print("aligned %.0f s" % (time.time() - t0), flush=True)
out = []
for s in a["segments"]:
    out.append(dict(start=round(s["start"], 3), end=round(s["end"], 3), text=s["text"].strip(),
                    words=[dict(w=w["word"], s=round(w.get("start", -1), 3), e=round(w.get("end", -1), 3), p=round(w.get("score", 0), 3)) for w in s.get("words", [])]))
json.dump(dict(segments=out), open(D + "words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", sum(len(s["words"]) for s in out), "words", "%.0f s" % (time.time() - t0), flush=True)
