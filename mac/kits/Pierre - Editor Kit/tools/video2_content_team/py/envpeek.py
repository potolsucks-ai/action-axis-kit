"""envpeek.py t0 t1 [t0 t1 ...] : voiced runs (10 ms envelope above the speech threshold, gaps < 120 ms merged) and the aligned words in each window."""
import sys, json, numpy as np
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
db = np.load(D + "src_env_db.npy"); thr = json.load(open(D + "src_pauses.json"))["thr"]
W = json.load(open(D + "words.json", encoding="utf-8"))
a = sys.argv[1:]
for k in range(0, len(a), 2):
    t0, t1 = float(a[k]), float(a[k + 1]); i0, i1 = int(t0 * 100), int(t1 * 100)
    v = db[i0:i1] > thr; runs = []; i = 0
    while i < len(v):
        if v[i]:
            j = i
            while j < len(v) and v[j]: j += 1
            if runs and (i0 + i) / 100 - runs[-1][1] < 0.12: runs[-1][1] = (i0 + j) / 100
            else: runs.append([(i0 + i) / 100, (i0 + j) / 100])
            i = j
        else: i += 1
    print("== %.2f-%.2f voiced: %s" % (t0, t1, "  ".join("%.2f-%.2f" % (p, q) for p, q in runs)))
    print("   words: " + "  ".join("%s[%d]@%.2f-%.2f" % (w["w"], w["i"], w["s"], w["e"]) for w in W if w["e"] > t0 and w["s"] < t1))
