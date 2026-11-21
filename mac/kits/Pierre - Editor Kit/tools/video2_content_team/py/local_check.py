# local_check.py <wav> <episodes.json> -- rebuild the edit's dialogue from a source wav (timeline_actual clips, butt joins) and,
# for every flagged episode after the hook, compare its top end with the clean speech within 8 s around it (voice-band frames,
# same match-EQ measure as the restoration). Prints the local deficit per episode.
import sys, json, wave, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import restore_lib as R
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
w = wave.open(D + sys.argv[1]); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
TL = json.load(open(D + "timeline_actual.json"))["a"]; SR = 48000
ed = np.zeros(int(TL[-1][1] * SR) + SR)
for ts, te, si in TL: n = int(round((te - ts) * SR)); ed[int(round(ts * SR)):int(round(ts * SR)) + n] = x[int(round(si * SR)):int(round(si * SR)) + n]
np.save(D + "_edit_" + sys.argv[1].replace(".wav", ".npy"), ed.astype(np.float32))
eps = json.load(open(D + sys.argv[2]))["episodes"]
def tilt(L): return 10 * np.log10(L[(R.FR >= 4000) & (R.FR < 9000)].mean() / L[(R.FR >= 400) & (R.FR < 1200)].mean())
def tc(s): f2 = round(s * 25); return "%02d:%02d:%02d" % (f2 // 1500, (f2 // 25) % 60, f2 % 25)
res = []
for e in eps:
    if e["ts"] < 97.4: continue
    a, b = int(e["ts"] * SR), int(e["te"] * SR)
    if b - a < R.N * 3: continue
    around = np.concatenate([ed[max(0, a - 8 * SR):a - int(0.2 * SR)], ed[b + int(0.2 * SR):b + 8 * SR]])
    d = tilt(R.ltas(ed[a:b])) - tilt(R.ltas(around)); res.append((d, e["ts"], e["te"], e["text"]))
res.sort()
print("episodes %d | local deficit <= -6: %d | -4..-6: %d | > -4: %d" % (len(res), sum(r[0] <= -6 for r in res), sum(-6 < r[0] <= -4 for r in res), sum(r[0] > -4 for r in res)))
for d, ts, te, t in res[:20]: print("%+5.1f  %s-%s  %s" % (d, tc(ts), tc(te), t[:70]))
