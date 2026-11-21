# retake_search.py -- for every muffled stretch of the edit, expand to the full sentence(s) and look for OTHER deliveries of that
# sentence anywhere in the 38-min source (fuzzy: token similarity >= 0.6, length +-35 %), then rate each candidate's mic
# (HF tilt vs the clean speech around the muffled stretch). Writes data/retakes.json and _review/audio_fix/retakes.md.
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
words = json.load(open(D + "words.json", encoding="utf-8")); src_by_i = {w["i"]: k for k, w in enumerate(words)}
def norm(s): return re.sub(r"[^a-z0-9' ]", "", s.lower().replace("-", " ")).strip()
toks = [norm(w["w"]) for w in words]
ew = json.load(open(D + "edit_words.json", encoding="utf-8"))
eps = [e for e in json.load(open(D + "alt_takes.json", encoding="utf-8")) if e["here_vs_good"] is not None and e["here_vs_good"] <= -6]
end_p = re.compile(r"[.?!]$")
used_src = set(w["i"] for w in ew)
out = []
for e in eps:
    # sentence(s) of the edit containing the stretch
    i0 = next(k for k, w in enumerate(ew) if w["s"] >= e["ts"] - 0.02); i1 = max(k for k, w in enumerate(ew) if w["s"] <= e["te"])
    while i0 > 0 and not end_p.search(ew[i0 - 1]["w"]): i0 -= 1
    while i1 < len(ew) - 1 and not end_p.search(ew[i1]["w"]): i1 += 1
    sent = ew[i0:i1 + 1]; q = [norm(w["w"]) for w in sent]; L = len(q)
    a0, b0 = e["src"]; goodref = max([v for v in (tilt(max(0, a0 - 15), a0 - 0.2), tilt(b0 + 0.2, b0 + 15)) if v is not None])
    own_src = [src_by_i[w["i"]] for w in sent if w["i"] in src_by_i]
    cands = []
    for Lc in sorted(set([L, int(L * 0.8), int(L * 0.9), int(L * 1.1), int(L * 1.25)])):
        if Lc < 2: continue
        for k0 in range(0, len(toks) - Lc + 1):
            if own_src and min(own_src) - 3 <= k0 <= max(own_src) + 3: continue
            if q[0] not in toks[k0:k0 + 3] and q[-1] not in toks[k0 + Lc - 3:k0 + Lc]: continue
            r = difflib.SequenceMatcher(None, q, toks[k0:k0 + Lc]).ratio()
            if r >= 0.6:
                s2, e2 = words[k0]["s"], words[k0 + Lc - 1]["e"]; t2 = tilt(s2, e2)
                cands.append({"s": round(s2, 2), "e": round(e2, 2), "sim": round(r, 2), "mic": None if t2 is None else round(t2 - goodref, 1),
                              "text": " ".join(words[j]["w"] for j in range(k0, k0 + Lc))})
    # dedupe overlapping candidates (keep best similarity)
    cands.sort(key=lambda z: -z["sim"]); keep = []
    for c in cands:
        if all(abs(c["s"] - k["s"]) > 2 for k in keep): keep.append(c)
    here = tilt(sent and words[own_src[0]]["s"] if own_src else a0, words[own_src[-1]]["e"] if own_src else b0)
    out.append({"ts": sent[0]["s"], "te": sent[-1]["e"], "muffled": [e["ts"], e["te"]], "sentence": " ".join(w["w"] for w in sent),
                "here_mic": None if here is None else round(here - goodref, 1), "lost_db": -e["here_vs_good"], "retakes": keep[:5]})
# merge sentences that appear twice (two stretches in one sentence)
uniq = []
for o in out:
    if uniq and abs(uniq[-1]["ts"] - o["ts"]) < 0.01: uniq[-1]["lost_db"] = max(uniq[-1]["lost_db"], o["lost_db"]); continue
    uniq.append(o)
json.dump(uniq, open(D + "retakes.json", "w"), indent=1)
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d:%02d" % (f2 // 90000, (f2 // 1500) % 60, (f2 // 25) % 60, f2 % 25)
good_n = 0; rows = []
for o in uniq:
    ok = [c for c in o["retakes"] if c["mic"] is not None and c["mic"] > -4]
    good_n += 1 if ok else 0
    rows.append((o, ok))
    print("%s  -%2.0f dB  %s" % (tc(o["ts"]), o["lost_db"], o["sentence"][:100]))
    for c in o["retakes"][:3]: print("      %s src %7.2f  sim %.2f  mic %+5s  %s" % ("OK " if c in ok else "   ", c["s"], c["sim"], c["mic"], c["text"][:90]))
print("\nsentences: %d   with a clean retake (mic within 4 dB of good): %d" % (len(uniq), good_n))
