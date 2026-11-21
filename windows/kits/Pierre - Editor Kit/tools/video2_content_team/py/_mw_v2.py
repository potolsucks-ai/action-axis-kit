# muffle_words2.py -- word-level HF tilt for every word of the EDIT (via its source word), smoothed over 9 words,
# -> muffled episodes on the edit timeline. Writes data/muffle_episodes_v2.json.
import json, wave, numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "v2_48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 2048; H = 512; win = np.hanning(N).astype(np.float32); fr = np.fft.rfftfreq(N, 1 / sr); nfr = (len(x) - N) // H
REF = (fr >= 300) & (fr < 1500); HF = (fr >= 3500) & (fr < 9000)
E = np.zeros(nfr, np.float32); R = np.zeros(nfr, np.float32); Hh = np.zeros(nfr, np.float32)
for a in range(0, nfr, 4000):
    b = min(nfr, a + 4000); idx = np.arange(a, b)[:, None] * H + np.arange(N)[None, :]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2; E[a:b] = S.sum(1); R[a:b] = S[:, REF].sum(1); Hh[a:b] = S[:, HF].sum(1)
src = {w["i"]: w for w in json.load(open(D + "words.json", encoding="utf-8"))}
ew = json.load(open(D + "edit_words.json", encoding="utf-8"))
tl = json.load(open(D + "timeline_actual.json", encoding="utf-8"))["a"]
rows = []
for w in ew:
    s = src.get(w["i"])
    if not s: continue
    a, b = int(s["s"] * sr / H), int(s["e"] * sr / H) + 1
    if b - a < 2: continue
    rows.append([w["s"], w["e"], s["s"], s["e"], float(Hh[a:b].sum()), float(R[a:b].sum()), w["w"]])
# smoothed tilt: sum of energies over a 9-word window (energy-weighted, robust to single sibilant words)
Hs = np.array([r[4] for r in rows]); Rs = np.array([r[5] for r in rows]); n = len(rows); K = 4
sm = np.array([10 * np.log10(Hs[max(0, i - K):i + K + 1].sum() / (Rs[max(0, i - K):i + K + 1].sum() + 1e-20)) for i in range(n)])
ref = np.percentile(sm, 70)   # "good mic" level
dev = sm - ref
print("ref %.1f dB; dev percentiles 10/50/90: %.1f %.1f %.1f" % (ref, np.percentile(dev, 10), np.percentile(dev, 50), np.percentile(dev, 90)))
# episodes: runs of words with dev < -7 (allow 1-word gaps), at least 3 words
eps = []; cur = None
for i in range(n):
    bad = dev[i] < -7
    if bad:
        if cur and i - cur["last"] <= 2: cur["last"] = i
        else:
            if cur: eps.append(cur)
            cur = {"first": i, "last": i}
if cur: eps.append(cur)
out = []
for e in eps:
    i0, i1 = e["first"], e["last"]
    if i1 - i0 < 2: continue
    out.append({"ts": rows[i0][0], "te": rows[i1][1], "src": [rows[i0][2], rows[i1][3]], "dev": round(float(dev[i0:i1 + 1].min()), 1), "mean": round(float(dev[i0:i1 + 1].mean()), 1), "text": " ".join(r[6] for r in rows[i0:i1 + 1])})
json.dump({"ref": float(ref), "episodes": out, "dev": [[r[0], float(d)] for r, d in zip(rows, dev)]}, open(D + "muffle_episodes_v2.json", "w"), indent=0)
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d" % (f2 // 1500, (f2 // 25) % 60, f2 % 25)
tot = sum(o["te"] - o["ts"] for o in out)
print("episodes %d, total %.0f s of %.0f s" % (len(out), tot, rows[-1][1]))
for o in out: print("%s-%s  mean %+5.1f  min %+5.1f  %s" % (tc(o["ts"]), tc(o["te"]), o["mean"], o["dev"], o["text"][:90]))
