import sys, json
W = []
for sg in json.load(open(r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/src.json", encoding="utf-8"))["segments"]:
    for w in sg["words"]:
        if w["w"]: W.append(w)
for a in sys.argv[1:]:
    i0, i1 = map(int, a.split("-"))
    print(a, " ".join("%d:%s" % (i, W[i]["w"]) for i in range(i0, i1 + 1)))
