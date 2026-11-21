# tilt over the source in 10 s windows (speech frames): HF 4-10k vs 500-1k, minus the global value
import json, wave, numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
f = wave.open(D + "src48k.wav"); sr = f.getframerate(); x = np.frombuffer(f.readframes(f.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
N = 4096; H = 1024; win = np.hanning(N).astype(np.float32); fr = np.fft.rfftfreq(N, 1 / sr); nfr = (len(x) - N) // H
REF = (fr >= 500) & (fr < 1000); HF = (fr >= 4000) & (fr < 10000)
E = np.zeros(nfr, np.float32); R = np.zeros(nfr, np.float32); Hh = np.zeros(nfr, np.float32)
for a in range(0, nfr, 3000):
    b = min(nfr, a + 3000); idx = np.arange(a, b)[:, None] * H + np.arange(N)[None, :]
    S = np.abs(np.fft.rfft(x[idx] * win, axis=1)) ** 2; E[a:b] = S.sum(1); R[a:b] = S[:, REF].sum(1); Hh[a:b] = S[:, HF].sum(1)
thr = np.percentile(E, 55); G = 10 * np.log10(Hh[E > thr].sum() / R[E > thr].sum())
step = int(10 * sr / H); rows = []
for a in range(0, nfr, step):
    m = E[a:a + step] > thr
    if m.sum() < 20: continue
    rows.append((a * H / sr, 10 * np.log10(Hh[a:a + step][m].sum() / R[a:a + step][m].sum()) - G))
np.save(D + "tilt10s.npy", np.array(rows))
for t, d in rows: print("%6.0f s %+6.1f %s" % (t, d, ("#" * int(max(0, -d)))))
