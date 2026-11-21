"""report.py -> data/v1cut_report.txt: every piece of "8 Levels - v1 cut (looser)" with its words (nest seconds) and the problems at its edges.
Flags: IN_MID / OUT_MID = cut inside a word, IN_HOT / OUT_HOT = cut while the voice is still sounding (10 ms RMS > -38 dB),
HEAD / TAIL = dead air at the edge (s), PAUSE = silence inside the piece > 0.45 s, NOEND = last word has no sentence end.
Context shows the 3 source words before the in-point and after the out-point."""
import json, csv, numpy as np
D = r"F:/Adobe PR X Claude/8 Levels/_pipeline/data/"
W = [w for s in json.load(open(D + "nest_words.json", encoding="utf-8"))["segments"] for w in s["words"]]
R = np.load(D + "nest_rms10ms.npy")
P = [list(map(float, r[:4])) for r in csv.reader(open(D + "v1cut_ppro.csv"))]
def hot(t): i = int(round(t * 100)); return float(R[max(0, i - 1):i + 2].max()) if 0 <= i < len(R) else -99
out = []
for n, (s, e, a, b) in enumerate(P):
    inn = [w for w in W if w["e"] > a + 0.02 and w["s"] < b - 0.02]
    fl = []
    for w in W:
        if w["s"] + 0.03 < a < w["e"] - 0.03: fl.append("IN_MID(%s)" % w["w"])
        if w["s"] + 0.03 < b < w["e"] - 0.03: fl.append("OUT_MID(%s)" % w["w"])
    if hot(a) > -38: fl.append("IN_HOT %.0f" % hot(a))
    if hot(b) > -38: fl.append("OUT_HOT %.0f" % hot(b))
    if inn:
        if inn[0]["s"] - a > 0.3: fl.append("HEAD %.2f" % (inn[0]["s"] - a))
        if b - inn[-1]["e"] > 0.35: fl.append("TAIL %.2f" % (b - inn[-1]["e"]))
        for x, y in zip(inn, inn[1:]):
            if y["s"] - x["e"] > 0.45: fl.append("PAUSE %.2f@%.2f" % (y["s"] - x["e"], x["e"]))
        if not inn[-1]["w"].endswith((".", "?", "!")): fl.append("NOEND")
    pre = " ".join([w["w"] for w in W if w["e"] <= a + 0.02][-3:])
    post = " ".join([w["w"] for w in W if w["s"] >= b - 0.02][:3])
    out.append("#%03d seq %.2f-%.2f nest %.3f-%.3f (%.2f s) %s\n   [..%s] %s [%s..]" % (n, s, e, a, b, b - a, " ".join(fl), pre, " ".join(w["w"] for w in inn), post))
open(D + "v1cut_report.txt", "w", encoding="utf-8").write("\n".join(out))
import collections
c = collections.Counter(f.split("(")[0].split(" ")[0] for l in out for f in l.split("\n")[0].split(") ")[-1].split() if f.isupper() or "(" in f)
print(len(P), "pieces", dict(c))
