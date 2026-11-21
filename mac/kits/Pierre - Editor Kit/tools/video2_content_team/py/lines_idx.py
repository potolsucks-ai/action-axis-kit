"""lines_idx.py L1 L2 ... : print lines with GLOBAL word indices (for W<i>-<j> paper-edit ranges)"""
import sys, json
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
W = json.load(open(D + "words.json", encoding="utf-8")); L = json.load(open(D + "lines.json", encoding="utf-8"))
for a in sys.argv[1:]:
    if "-" in a: x, y = a.lstrip("L").split("-L"); rng = range(int(x), int(y) + 1)
    else: rng = [int(a.lstrip("L"))]
    for n in rng:
        l = L[n - 1]; print("L%03d %d-%d: %s" % (n, l["words"][0], l["words"][-1], " ".join("%d:%s" % (i, W[i]["w"]) for i in l["words"])))
