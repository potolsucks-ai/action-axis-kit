"""silence_scan.py: quiet stretches in the CURRENT edit (data/timeline.json A-roll pieces + data/rms10ms.npy). Prints counts per threshold
and the longest stretches (edit seconds) so remaining pauses can be removed across all tracks."""
import json, sys, numpy as np
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
R = np.load(D + "rms10ms.npy")
T = json.load(open(D + "timeline.json"))
env = []   # rms per 10 ms of edit time
for name, a, b, i in T["aroll"]:
    n = int(round((b - a) * 100)); s0 = int(round(i * 100))
    env.extend(R[s0:s0 + n])
env = np.array(env)
def runs(th, mn):
    out, st = [], None
    for k, v in enumerate(np.append(env, 0 if th > 0 else -999)):
        q = v < th
        if q and st is None: st = k
        if not q and st is not None:
            if (k - st) / 100 >= mn: out.append((st / 100, k / 100))
            st = None
    return out
for th in (-52, -48, -45, -42):
    r = runs(th, 0.25); tot = sum(b - a for a, b in r)
    print("rms < %d dB, >= 0.25 s: %d stretches, %.1f s total" % (th, len(r), tot))
TH = float(sys.argv[1]) if len(sys.argv) > 1 else -48
r = runs(TH, 0.25)
print("\nlongest at %d dB:" % TH)
for a, b in sorted(r, key=lambda x: x[0] - x[1])[:25]: print("  %7.2f-%7.2f  %.2f s" % (a, b, b - a))
json.dump(r, open(D + "silences_edit.json", "w"))
