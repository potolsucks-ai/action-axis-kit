# muffle_scan2.py -- per edit clip: high-frequency deficit (4-10 kHz vs 500-1000 Hz, speech frames, relative to the whole source).
# Also searches the source for OTHER takes of the same words and measures their deficit.
# Writes data/muffle_clips.json. Read-only on media.
import json, wave, re, difflib
import numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "src48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 4096; H = 1024; win = np.hanning(N).astype(np.float32); fr = np.fft.rfftfreq(N, 1 / sr)
nfr = (len(x) - N) // H
REF = (fr >= 500) & (fr < 1000); HF = (fr >= 4000) & (fr < 10000)
E = np.zeros(nfr, np.float32); R = np.zeros(nfr, np.float32); HFe = np.zeros(nfr, np.float32)
for a in range(0, nfr, 3000):
    b = min(nfr, a + 3000); idx = np.arange(a, b)[:, None] * H + np.arange(N)[None, :]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2
    E[a:b] = S.sum(1); R[a:b] = S[:, REF].sum(1); HFe[a:b] = S[:, HF].sum(1)
thr = np.percentile(E, 55)
def tilt(a, b):   # dB of HF relative to REF over the speech frames of [a, b)
    i0, i1 = int(a * sr / H), int(b * sr / H); m = E[i0:i1] > thr
    if m.sum() < 4: return None
    return float(10 * np.log10(HFe[i0:i1][m].sum() / (R[i0:i1][m].sum() + 1e-20)))
G = float(10 * np.log10(HFe[E > thr].sum() / R[E > thr].sum()))
words = json.load(open(D + "words.json", encoding="utf-8"))
WS = np.array([w["s"] for w in words])
def norm(s): return re.sub(r"[^a-z0-9' ]", "", s.lower().replace("-", " "))
toks = [norm(w["w"]) for w in words]
t = json.load(open(D + "timeline_actual.json", encoding="utf-8"))["a"]
out = []
for ci, (ts, te, si) in enumerate(t):
    se = si + (te - ts); d = tilt(si, se)
    m = np.where((WS >= si - 0.05) & (WS < se))[0]
    text = " ".join(words[k]["w"] for k in m)
    rec = {"clip": ci, "ts": ts, "te": te, "si": si, "se": se, "def": None if d is None else round(d - G, 1), "text": text, "alts": []}
    if d is not None and d - G < -7 and len(m) >= 2:
        q = [toks[k] for k in m]; L = len(q)
        # slide over the source: windows of the same word count with high token similarity, not overlapping this take
        for k0 in range(0, len(toks) - L):
            if abs(words[k0]["s"] - si) < 3: continue
            if toks[k0] != q[0] and toks[k0 + L - 1] != q[-1]: continue
            r = difflib.SequenceMatcher(None, q, toks[k0:k0 + L]).ratio()
            if r >= 0.75:
                a2, b2 = words[k0]["s"], words[k0 + L - 1]["e"]; d2 = tilt(a2, b2)
                rec["alts"].append({"s": round(a2, 2), "e": round(b2, 2), "sim": round(r, 2), "def": None if d2 is None else round(d2 - G, 1), "text": " ".join(words[j]["w"] for j in range(k0, k0 + L))})
        rec["alts"].sort(key=lambda z: (-z["sim"], -(z["def"] or -99)))
    out.append(rec)
json.dump(out, open(D + "muffle_clips.json", "w"), indent=1)
bad = sorted([o for o in out if o["def"] is not None and o["def"] < -7], key=lambda o: o["def"])
print("global tilt %.1f dB; clips with HF deficit < -7 dB: %d of %d" % (G, len(bad), len(out)))
for o in bad:
    print("%+5.1f clip %3d edit %7.2f-%7.2f src %7.2f  %s" % (o["def"], o["clip"], o["ts"], o["te"], o["si"], o["text"][:80]))
    for a in o["alts"][:3]: print("        alt src %7.2f-%7.2f sim %.2f def %s  %s" % (a["s"], a["e"], a["sim"], a["def"], a["text"][:70]))
