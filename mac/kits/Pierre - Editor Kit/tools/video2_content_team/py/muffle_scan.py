# muffle_scan.py -- find muffled stretches of the source dialogue (lost high frequencies) and map them to the edit.
# Brightness of a word = 10*log10(energy 4-10 kHz / energy 300-2500 Hz) on the ORIGINAL source audio (src48k.wav).
# Writes data/muffle_words.json (per source word) and prints per-edit-clip medians vs the global median.
import json, wave, sys
import numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "src48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 2048; H = 480; win = np.hanning(N).astype(np.float32)
freqs = np.fft.rfftfreq(N, 1 / sr); lo = (freqs >= 300) & (freqs < 2500); hi = (freqs >= 4000) & (freqs < 10000)
nfr = (len(x) - N) // H
LO = np.zeros(nfr, np.float32); HI = np.zeros(nfr, np.float32)
for a in range(0, nfr, 4000):
    b = min(nfr, a + 4000); idx = np.arange(a, b)[:, None] * H + np.arange(N)[None, :]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2
    LO[a:b] = S[:, lo].sum(1); HI[a:b] = S[:, hi].sum(1)
words = json.load(open(D + "words.json", encoding="utf-8"))
out = []
for w in words:
    a, b = int(w["s"] * sr / H), int(w["e"] * sr / H)
    if b <= a: continue
    l, h = LO[a:b], HI[a:b]
    k = l > np.percentile(l, 40)   # voiced, loud frames of the word
    if k.sum() < 2: continue
    out.append({"i": w["i"], "w": w["w"], "s": w["s"], "e": w["e"], "b": float(10 * np.log10(h[k].sum() / (l[k].sum() + 1e-12) + 1e-12))})
json.dump(out, open(D + "muffle_words.json", "w"), indent=0)
B = np.array([o["b"] for o in out]); med = np.median(B)
print("words %d  global median brightness %.1f dB  p10 %.1f  p90 %.1f" % (len(B), med, np.percentile(B, 10), np.percentile(B, 90)))
# per edit clip (timeline_actual: a = [start, end, srcIn])
t = json.load(open(D + "timeline_actual.json", encoding="utf-8"))["a"]
S = np.array([o["s"] for o in out])
rows = []
for ci, (ts, te, si) in enumerate(t):
    se = si + (te - ts); m = (S >= si) & (S < se)
    if m.sum() < 3: continue
    rows.append((np.median(B[m]) - med, ci, ts, te, si, int(m.sum()), " ".join(o["w"] for o, mm in zip(out, m) if mm)[:70]))
rows.sort()
print("\nmost muffled edit clips (median brightness vs global, dB):")
for r in rows[:40]: print("%+5.1f  clip %3d  edit %7.2f-%7.2f  src %7.2f  n=%2d  %s" % r)
