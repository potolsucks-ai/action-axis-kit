"""Speaker check: ECAPA embeddings on 1.5 s windows, classify Jo vs producer.
Flags producer windows that fall inside kept pieces (cuts.json)."""
import os, json, numpy as np, soundfile as sf, torch
os.environ.setdefault("HF_HOME", r"F:\Adobe PR X Claude\_cache\hf")
from speechbrain.inference.speaker import EncoderClassifier
from speechbrain.utils.fetching import LocalStrategy
W = r"F:\Adobe PR X Claude\Joanna\_work"; IN = 13.847
enc = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb",
        savedir=r"F:\Adobe PR X Claude\_cache\hf\ecapa", run_opts={"device": "cpu"}, local_strategy=LocalStrategy.COPY)
a, sr = sf.read(W + r"\audio\C0756.wav", dtype="float32")
segs = json.load(open(W + r"\tx\C0756.json", encoding="utf-8"))
words = [(w["s"]-IN, w["e"]-IN, w["w"].strip()) for s in segs for w in s["words"]]

def emb(spans):
    batch = [torch.tensor(a[int((t0+IN)*sr):int((t0+IN)*sr)+int(1.5*sr)]) for t0 in spans]
    batch = [b if len(b) == int(1.5*sr) else torch.nn.functional.pad(b, (0, int(1.5*sr)-len(b))) for b in batch]
    out = []
    for i in range(0, len(batch), 64):
        x = torch.stack(batch[i:i+64])
        with torch.no_grad(): e = enc.encode_batch(x).squeeze(1)
        out.append(torch.nn.functional.normalize(e, dim=1).cpu().numpy())
    return np.concatenate(out)

mask = np.zeros(int(len(a)/sr*100) + 200)
for s_, e_, _ in words:
    mask[max(int((s_+IN)*100), 0):max(int((e_+IN)*100), 0)] = 1
cum = np.concatenate([[0], np.cumsum(mask)])
def speech_windows(t0, t1):
    # 1.5 s windows (hop 0.5 s) whose span is mostly covered by words
    out = []
    t = t0
    while t + 1.5 <= t1 + 0.01:
        i = int((t+IN)*100)
        if (cum[i+150] - cum[i]) / 100 > 0.9: out.append(t)
        t += 0.5
    return out

# references
prod_ref, jo_ref = [], []
for s in segs:
    tx = s["text"].strip().lower(); st, en = s["start"]-IN, s["end"]-IN
    if (tx.startswith(("joe ", "so jo ", "okay, joe", "now joe")) or tx.startswith("joe")) and en-st < 9:
        prod_ref += speech_windows(st, en)
for t0, t1 in [(231, 257), (4293, 4320), (5103, 5160), (5622, 5700), (1485, 1539)]:
    jo_ref += speech_windows(t0, t1)
P, J = emb(prod_ref), emb(jo_ref)
cp, cj = P.mean(0), J.mean(0)
print("refs", len(P), len(J), "centroid cos", float(cp @ cj / np.linalg.norm(cp) / np.linalg.norm(cj)))
# self-check: how well refs separate
def score(E): return E @ (cj/np.linalg.norm(cj)) - E @ (cp/np.linalg.norm(cp))
print("prod-ref score p10/50/90", np.percentile(score(P), [10, 50, 90]).round(3))
print("jo-ref   score p10/50/90", np.percentile(score(J), [10, 50, 90]).round(3))


import sys
np.save(W + r"\cut\centroids.npy", np.stack([cj, cp]))
CANDS = [(2133,2165,"S6 jo takes"),(2040,2100,"S6 earlier")]
for t0,t1,name in CANDS:
    print("==",name)
    ts=[t for t in np.arange(t0,t1,0.5) if (cum[int((t+IN)*100)+150]-cum[int((t+IN)*100)])/100>0.6]
    sc=score(emb(ts))
    for t,v in zip(ts,sc):
        print(f"  {t:7.1f} {'JO ' if v>0.15 else ('PRD' if v<-0.15 else ' ? ')} {v:5.2f}  " + " ".join(w for s_,e_,w in words if s_>=t-0.05 and e_<=t+1.55))
