# verify_retakes.py -- strict re-check of every retake candidate for the muffled sentences AFTER the hook:
# exact word alignment, must be a DIFFERENT delivery (no overlap with the sentence's own source), mic measured on the aligned
# words only (vs the clean speech around the muffled stretch). Prints everything; writes data/retakes_strict.json.
import json, wave, re, difflib, numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "src48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 2048; H = 512; win = np.hanning(N).astype(np.float32); fr = np.fft.rfftfreq(N, 1 / sr); nfr = (len(x) - N) // H
V = (fr >= 100) & (fr < 2000); REF = (fr >= 400) & (fr < 1200); HF = (fr >= 4000) & (fr < 9000)
Ev = np.zeros(nfr, np.float32); R = np.zeros(nfr, np.float32); Hh = np.zeros(nfr, np.float32)
for a in range(0, nfr, 4000):
    b = min(nfr, a + 4000); idx = np.arange(a, b)[:, None] * H + np.arange(N)[None, :]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2; Ev[a:b] = S[:, V].sum(1); R[a:b] = S[:, REF].sum(1); Hh[a:b] = S[:, HF].sum(1)
thr = np.percentile(Ev, 50)
def tilt(a, b):
    i0, i1 = int(a * sr / H), int(b * sr / H); m = Ev[i0:i1] > thr
    if m.sum() < 4: return None
    return float(10 * np.log10(Hh[i0:i1][m].sum() / (R[i0:i1][m].sum() + 1e-20)))
W = json.load(open(D + "words.json", encoding="utf-8"))
def norm(s): return re.sub(r"[^a-z0-9' ]", "", s.lower().replace("-", " ")).strip()
toks = [norm(w["w"]) for w in W]
EW = json.load(open(D + "edit_words.json", encoding="utf-8")); RT = json.load(open(D + "retakes.json", encoding="utf-8"))
out = []
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d:%02d" % (f2 // 90000, (f2 // 1500) % 60, (f2 // 25) % 60, f2 % 25)
for r in RT:
    if r["ts"] < 97.4: continue
    sent = [w for w in EW if r["ts"] - 0.005 <= w["s"] <= r["te"]]; q = [norm(w["w"]) for w in sent]
    own = [W[w["i"]] for w in sent]; os_, oe = min(w["s"] for w in own), max(w["e"] for w in own)
    a0, b0 = r["muffled"]
    # good reference = clean speech around the sentence's source
    goodref = max([v for v in (tilt(max(0, os_ - 15), os_ - 0.2), tilt(oe + 0.2, oe + 15)) if v is not None])
    here = tilt(os_, oe)
    best = []
    for k0 in range(len(toks)):
        if toks[k0] != q[0]: continue
        lo, hi = k0, min(len(W), k0 + int(len(q) * 1.4) + 3)
        sm = difflib.SequenceMatcher(None, q, toks[lo:hi], autojunk=False); bl = [b for b in sm.get_matching_blocks() if b.size]
        if not bl or bl[0].a != 0: continue
        z = bl[-1]; e_k = lo + z.b + z.size - 1; cov = sum(b.size for b in bl) / len(q)
        if cov < 0.85: continue
        s2, e2 = W[k0]["s"], W[e_k]["e"]
        if not (e2 < os_ - 0.1 or s2 > oe + 0.1): continue   # same delivery
        t2 = tilt(s2, e2); rw = W[k0:e_k + 1]; gaps = [rw[j + 1]["s"] - rw[j]["e"] for j in range(len(rw) - 1)]
        best.append({"s": round(s2, 2), "e": round(e2, 2), "cov": round(cov, 2), "mic": None if t2 is None else round(t2 - goodref, 1), "maxgap": round(max(gaps) if gaps else 0, 2),
                     "extra": len(rw) - len(q), "text": " ".join(w["w"] for w in rw)})
    best.sort(key=lambda z: (-(z["mic"] if z["mic"] is not None else -99)))
    out.append({"ts": r["ts"], "te": r["te"], "here_mic": None if here is None else round(here - goodref, 1), "sentence": " ".join(w["w"] for w in sent), "retakes": best})
    print("%s  here %+5s dB  %s" % (tc(r["ts"]), out[-1]["here_mic"], out[-1]["sentence"][:110]))
    for b in best[:4]: print("     src %7.2f  cov %.2f  mic %+5s  gap %.2f  extra %+d  %s" % (b["s"], b["cov"], b["mic"], b["maxgap"], b["extra"], b["text"][:110]))
json.dump(out, open(D + "retakes_strict.json", "w"), indent=1)
