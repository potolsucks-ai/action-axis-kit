"""flat.py: data/words.json -> data/words_flat.json (one id per word, source seconds) + data/transcript_ids.txt (ids per line for picking drops).
Unaligned words (s < 0: numbers, symbols) get times interpolated between neighbours."""
import json
D = r"F:/Adobe PR X Claude/template/_pipeline/data/"
S = json.load(open(D + "words.json", encoding="utf-8"))["segments"]
W = []
for si, s in enumerate(S):
    for w in s["words"]:
        W.append(dict(id=len(W), w=w["w"].strip(), s=w["s"], e=w["e"], p=w["p"], seg=si))
for i, w in enumerate(W):
    if w["s"] < 0:
        pe = next((W[j]["e"] for j in range(i - 1, -1, -1) if W[j]["s"] >= 0), 0.0)
        ns = next((W[j]["s"] for j in range(i + 1, len(W)) if W[j]["s"] >= 0), pe + 0.3)
        w["s"], w["e"], w["interp"] = pe, ns, 1
json.dump(W, open(D + "words_flat.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
out = []
for si, s in enumerate(S):
    ws = [w for w in W if w["seg"] == si]
    if not ws: continue
    gap = ws[0]["s"] - (W[ws[0]["id"] - 1]["e"] if ws[0]["id"] else 0)
    out.append("%5d %7.2f (+%.2f) %s" % (ws[0]["id"], ws[0]["s"], gap, " ".join("%s|%d" % (w["w"], w["id"]) for w in ws)))
open(D + "transcript_ids.txt", "w", encoding="utf-8").write("\n".join(out))
print(len(W), "words", len(out), "lines")
