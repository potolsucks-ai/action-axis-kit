"""envelope.py <wav48k> <out_prefix> : 10 ms RMS envelope (dBFS) + noise floor + pause list. Read-only on the wav."""
import sys, json, numpy as np, subprocess
wav, out = sys.argv[1], sys.argv[2]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", wav, "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
H = 480  # 10 ms
n = len(x) // H
fr = x[: n * H].reshape(n, H)
rms = np.sqrt((fr.astype(np.float64) ** 2).mean(1) + 1e-12)
db = 20 * np.log10(rms)
pk = 20 * np.log10(np.abs(fr).max(1) + 1e-9)
np.save(out + "_env_db.npy", db.astype(np.float32)); np.save(out + "_env_pk.npy", pk.astype(np.float32))
floor = float(np.percentile(db, 5)); speech = float(np.percentile(db, 75))
thr = floor + 0.35 * (speech - floor)
print("frames %d  floor(p5) %.1f dB  p50 %.1f  p75 %.1f  thr %.1f" % (n, floor, np.percentile(db, 50), speech, thr))
# pauses: runs below thr longer than 150 ms (smoothed 30 ms)
sm = np.convolve(db, np.ones(3) / 3, mode="same")
low = sm < thr
P = []; i = 0
while i < n:
    if low[i]:
        j = i
        while j < n and low[j]: j += 1
        if (j - i) >= 15: P.append([round(i * 0.01, 2), round(j * 0.01, 2)])
        i = j
    else: i += 1
json.dump(dict(floor=floor, p75=speech, thr=thr, pauses=P), open(out + "_pauses.json", "w"))
L = np.array([b - a for a, b in P])
print("pauses >=0.15 s: %d, total %.0f s; >0.5 s: %d (%.0f s); >1 s: %d (%.0f s); >3 s: %d (%.0f s)" % (
    len(P), L.sum(), (L > .5).sum(), L[L > .5].sum(), (L > 1).sum(), L[L > 1].sum(), (L > 3).sum(), L[L > 3].sum()))
