"""inspect_word.py i [i ...] : for each word index: repaired timings of the word and its neighbours, the cut boundaries
(data/cut.json) within 1 s, and the voiced runs (10 ms envelope) around it. Read-only."""
import sys, json
g = {"__name__": "inspect"}
exec(open("F:/Adobe PR X Claude/allegory1/V 2/_pipeline/py/build_cut.py", encoding="utf-8").read(), g)
W, DB, THR = g["W"], g["DB"], g["THR"]
g["repair"]()
for l in open(g["D"] + "paper_edit.txt", encoding="utf-8"):      # same @FIX overrides as the cut
    l = l.split("#", 1)[0].strip()
    if l.startswith("@FIX"): _, i, a, b = l.split(); W[int(i)]["s"] = float(a); W[int(i)]["e"] = float(b)
C = json.load(open(g["D"] + "cut.json", encoding="utf-8")); keep = set(C["words"])
for a in sys.argv[1:]:
    i = int(a); w = W[i]; t0, t1 = w["s"] - 1.0, w["e"] + 1.0
    print("=== %d '%s'" % (i, w["w"]))
    print("   words: " + "  ".join("%s%s[%d]%.2f-%.2f" % ("" if W[k]["i"] in keep else "x", W[k]["w"], k, W[k]["s"], W[k]["e"]) for k in range(max(0, i - 3), min(len(W), i + 4))))
    for p in C["pieces"]:
        for side, t in (("IN ", p["src_in"]), ("OUT", p["src_out"])):
            if t0 <= t <= t1: print("   piece %d %s at %.2f   (%s)" % (p["n"], side, t, p["text"][:40] if side == "IN " else "..." + p["text"][-40:]))
    k0, k1 = int(t0 * 100), int(t1 * 100); v = DB[k0:k1] > THR + 10; runs = []; k = 0
    while k < len(v):
        if v[k]:
            j = k
            while j < len(v) and v[j]: j += 1
            runs.append("%.2f-%.2f" % ((k0 + k) / 100, (k0 + j) / 100)); k = j
        else: k += 1
    print("   voiced(>thr+10): " + "  ".join(runs))
