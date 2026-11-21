"""Frame-accurate word onsets: CTC forced alignment (torchaudio MMS_FA, CPU) of the transcript against the final timeline
audio (_work/cut/premiere_16k.wav). Input words_tl.json (Whisper times) -> words_tl_fa.json (same list, 't'/'d' refined,
'tw' = original whisper time). Chunks of ~12 s; tokens the model can't spell (digits, %) become the wildcard '*'."""
import json, re, torch, torchaudio, soundfile as sf, numpy as np
from torchaudio.pipelines import MMS_FA as bundle
torch.set_num_threads(8)
D = r"F:\Adobe PR X Claude\Joanna\_work"
W = json.load(open(D + r"\gfx\words_tl.json", encoding="utf-8"))
audio, sr = sf.read(D + r"\cut\premiere_16k.wav", dtype="float32")
if audio.ndim > 1: audio = audio.mean(1)
model = bundle.get_model(with_star=True).eval(); tok = bundle.get_tokenizer(); aligner = bundle.get_aligner()
DICT = bundle.get_dict(star="*")
def norm(w):
    s = re.sub(r"[^a-z']", "", w.lower().replace("’", "'"))
    s = "".join(ch for ch in s if ch in DICT)
    return s if s else "*"
out = [dict(w) for w in W]
i = 0; n = len(W); done = 0
while i < n:
    j = i
    while j + 1 < n and W[j + 1]["t"] - W[i]["t"] < 12.0: j += 1
    t0 = max(0.0, W[i]["t"] - 0.4); t1 = min(len(audio) / sr, W[j]["t"] + W[j].get("d", 0.3) + 0.6)
    seg = torch.from_numpy(audio[int(t0 * sr):int(t1 * sr)]).unsqueeze(0)
    words = [norm(W[k]["w"]) for k in range(i, j + 1)]
    try:
        with torch.inference_mode():
            em, _ = model(seg)
            spans = aligner(em[0], tok(words))
        ratio = seg.shape[1] / em.shape[1] / sr
        for k, sp in zip(range(i, j + 1), spans):
            s = t0 + sp[0].start * ratio; e = t0 + sp[-1].end * ratio
            if abs(s - W[k]["t"]) < 0.8:            # trust only plausible moves
                out[k]["tw"] = W[k]["t"]; out[k]["t"] = round(s, 3); out[k]["d"] = round(max(0.04, e - s), 3)
    except Exception as ex:
        print("chunk fail", round(t0, 1), ex)
    done += j - i + 1; i = j + 1
    if done % 1000 < (j - i + 2): print("aligned", done, "/", n, flush=True)
json.dump(out, open(D + r"\gfx\words_tl_fa.json", "w", encoding="utf-8"), indent=0)
d = np.array([o["t"] - o["tw"] for o in out if "tw" in o])
print("moved", len(d), "median shift %.3f  p10 %.3f  p90 %.3f  |>0.1s| %d" % (np.median(d), np.percentile(d, 10), np.percentile(d, 90), (np.abs(d) > 0.1).sum()))
