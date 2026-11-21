import sys; sys.path.insert(0, r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/py")
from cutlist import *
words, segs, env = load()
first = {s["ids"][0] for s in segs}
def vf(w):
    db, thr = env[w["clip"]]; a, b = int(w["s"]*100), int(w["e"]*100)
    return float((db[a:max(b,a+1)] > thr).mean())
n = 0
for i in range(len(words)-1):
    w, x = words[i], words[i+1]
    if w["clip"] != x["clip"]: continue
    g = x["s"] - w["e"]
    if g > 0.6:
        n += 1
        if n < 45: print(f"{i} '{w['w']}' {w['s']:.2f}-{w['e']:.2f} vf={vf(w):.2f} first={i in first} | next '{x['w']}' {x['s']:.2f} vf={vf(x):.2f} gap {g:.1f}")
for name in env: db, thr = env[name]; print(name, "thr", thr, "p50", np.percentile(db,50), "p90", np.percentile(db,90))
