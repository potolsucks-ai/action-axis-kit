# alt_takes.py -- for every muffled episode of the edit, look for another take of the same words in the source and rate its mic.
# Tilt = HF 4-9 kHz vs 400-1200 Hz on voice-band-selected frames of the ORIGINAL source; "clean" = within 3 dB of the episode's
# own good surroundings. Writes data/alt_takes.json + prints a table.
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
words = json.load(open(D + "words.json", encoding="utf-8"))
def norm(s): return re.sub(r"[^a-z0-9' ]", "", s.lower().replace("-", " ")).strip()
toks = [norm(w["w"]) for w in words]
eps = json.load(open(D + "muffle_episodes.json", encoding="utf-8"))["episodes"]
out = []
for e in eps:
    a, b = e["src"]; here = tilt(a, b); around = tilt(max(0, a - 15), a - 0.2); after = tilt(b + 0.2, b + 15)
    goodref = max([v for v in (around, after) if v is not None] or [None])
    m = [k for k, w in enumerate(words) if w["s"] >= a - 0.05 and w["e"] <= b + 0.05]
    q = [toks[k] for k in m]; L = len(q); best = []
    for k0 in range(0, len(toks) - L + 1):
        if abs(words[k0]["s"] - a) < 2: continue
        r = difflib.SequenceMatcher(None, q, toks[k0:k0 + L]).ratio()
        if r >= 0.8:
            s2, e2 = words[k0]["s"], words[k0 + L - 1]["e"]; t2 = tilt(s2, e2)
            best.append({"s": round(s2, 2), "e": round(e2, 2), "sim": round(r, 2), "tilt_vs_good": None if (t2 is None or goodref is None) else round(t2 - goodref, 1), "text": " ".join(words[j]["w"] for j in range(k0, k0 + L))})
    best.sort(key=lambda z: (-z["sim"], -(z["tilt_vs_good"] if z["tilt_vs_good"] is not None else -99)))
    rec = dict(e); rec["here_vs_good"] = None if (here is None or goodref is None) else round(here - goodref, 1); rec["alts"] = best[:4]
    rec["clean_alt"] = next((z for z in best if z["tilt_vs_good"] is not None and z["tilt_vs_good"] > -3 and z["sim"] >= 0.85), None)
    out.append(rec)
json.dump(out, open(D + "alt_takes.json", "w"), indent=1)
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d" % (f2 // 1500, (f2 // 25) % 60, f2 % 25)
n_alt = 0
for r in out:
    c = r["clean_alt"]; n_alt += 1 if c else 0
    print("%s-%s %+6s dB  %-58s  %s" % (tc(r["ts"]), tc(r["te"]), r["here_vs_good"], r["text"][:58], ("ALT src %.2f (%+.1f dB, sim %.2f)" % (c["s"], c["tilt_vs_good"], c["sim"])) if c else "-"))
print("episodes with a clean alternate take: %d of %d" % (n_alt, len(out)))
