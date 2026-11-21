"""edit_words.py -> data/edit_words.json: every kept word with EDIT seconds (through data/timeline.json = the placed V1 clips) + data/edit_words.txt."""
import json
D = r"F:/Adobe PR X Claude/template/_pipeline/data/"
T = json.load(open(D + "timeline.json", encoding="utf-8"))["aroll"]   # [name, start, end, inPoint]
W = json.load(open(D + "words_flat.json", encoding="utf-8"))
out = []
for w in W:
    m = (w["s"] + w["e"]) / 2
    for nm, a, b, i0 in T:
        if i0 - 0.001 <= m <= i0 + (b - a) + 0.001:
            out.append(dict(id=w["id"], w=w["w"], s=round(a + max(0, w["s"] - i0), 3), e=round(a + min(b - a, w["e"] - i0), 3)))
            break
json.dump(out, open(D + "edit_words.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
open(D + "edit_words.txt", "w", encoding="utf-8").write("\n".join("%7.2f %7.2f %5d %s" % (x["s"], x["e"], x["id"], x["w"]) for x in out))
print(len(out), "words")
