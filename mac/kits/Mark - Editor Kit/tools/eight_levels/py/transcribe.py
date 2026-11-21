"""transcribe.py (GPU) -> data/words.json + data/rms10ms.npy
whisperx is not installed after the PC reset (it would pull torch 2.8), so: faster-whisper large-v3 batched (int8_float16, batch 4)
+ torchaudio MMS_FA wav2vec2 forced alignment per segment for exact word times. Same output format as the 9 Ways words.json.
Times = SOURCE seconds of Footage/2026-10-23 16-53-13.mp4."""
import json, re, subprocess, time, numpy as np, torch, torchaudio   # torch first: puts its CUDA DLLs on the path for ctranslate2
from faster_whisper import WhisperModel, BatchedInferencePipeline
ROOT = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/"
D = ROOT + "_pipeline/data/"
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", ROOT + "Footage/2026-10-23 16-53-13.mp4", "-vn", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32).copy(); print("audio %.1f s" % (len(x) / 16000), flush=True)
n = len(x) // 160
np.save(D + "rms10ms.npy", (20 * np.log10(np.sqrt(np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1) + 1e-12))).astype(np.float32))
t0 = time.time()
m = WhisperModel("large-v3", device="cuda", compute_type="int8_float16")
segs, _ = BatchedInferencePipeline(m).transcribe(x, language="en", batch_size=4, word_timestamps=True,
    initial_prompt="Um, so, uh. Business levels, EBITDA, SDE, seller discretionary earnings, CPA, SOPs, CRM, lower middle market, goodwill, enterprise value.")
segs = list(segs); print("asr %.0f s, %d segments" % (time.time() - t0, len(segs)), flush=True)
del m; torch.cuda.empty_cache()

B = torchaudio.pipelines.MMS_FA
am = B.get_model().to("cuda"); tok = B.get_tokenizer(); al = B.get_aligner()
X = torch.from_numpy(x)
def norm(w): return re.sub(r"[^a-z']", "", w.lower().replace("$", "dollar").replace("%", "percent"))
out = []
for s in segs:
    ws = [dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3), p=round(w.probability, 3)) for w in s.words]
    toks = [norm(w["w"]) for w in ws]
    a0, a1 = max(0.0, s.start - 0.15), min(len(x) / 16000, s.end + 0.15)
    idx = [i for i, t in enumerate(toks) if t]   # words with no letters (digits) keep their whisper times
    if idx and a1 - a0 < 60:
        try:
            with torch.inference_mode():
                em, _ = am(X[int(a0 * 16000):int(a1 * 16000)].unsqueeze(0).to("cuda"))
            spans = al(em[0], tok([toks[i] for i in idx]))
            r = (a1 - a0) / em.shape[1]
            for i, sp in zip(idx, spans):
                ws[i]["s"], ws[i]["e"] = round(a0 + sp[0].start * r, 3), round(a0 + sp[-1].end * r, 3)
                ws[i]["p"] = round(float(np.mean([t.score for t in sp])), 3)
        except Exception as ex:
            print("align skip %.1f: %s" % (s.start, ex), flush=True)
    out.append(dict(start=round(s.start, 3), end=round(s.end, 3), text=s.text.strip(), words=ws))
json.dump(dict(segments=out), open(D + "words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE", len(out), "segments", sum(len(s["words"]) for s in out), "words", "%.0f s" % (time.time() - t0), flush=True)
