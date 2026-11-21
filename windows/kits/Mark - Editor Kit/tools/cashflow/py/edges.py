"""edge QA: out-points where audio is still above the word-tail threshold (word cut off) + longest silences left inside pieces"""
import json, numpy as np, sys
sys.path.insert(0, "."); import cutlist as C
k = json.load(open(C.DATA + "keep.json", encoding="utf-8")); F = k["fps"]
env = {}
for name, *_ in C.CLIPS:
    db = np.load(C.DATA + name + "_rms10ms.npy"); hi = float(np.percentile(db[db > -90], 10)) + 14; env[name] = (db, hi, hi - C.LO_DB)
hot_out, hot_in, sil = [], [], []
for o in k["items"]:
    db, hi, lo = env[o["clip"]]; a, b = o["src_in"] * 100 // F, o["src_out"] * 100 // F
    if db[b - 2:b].max() > hi: hot_out.append(o)
    if db[a:a + 2].max() > hi: hot_in.append(o)
    m = db[a:b] > hi; r = 0; best = 0
    for v in m:
        r = 0 if v else r + 1; best = max(best, r)
    sil.append(best / 100)
print(f"pieces {len(k['items'])} | out-points still in speech: {len(hot_out)} | in-points in speech: {len(hot_in)}")
print("max silence left inside a piece: p50 %.2f p90 %.2f max %.2f s" % tuple(np.percentile(sil, [50, 90, 100])))
for o in hot_out[:40]: print(f"  HOT-OUT [{C.tc(o['edit_in']/F)}] {o['clip'][-8:]} out {o['src_out']/F:.2f} | ...{o['text'][-60:]}")
