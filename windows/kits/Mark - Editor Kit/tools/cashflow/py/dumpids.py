import sys; sys.path.insert(0, r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/py")
from cutlist import *
words, segs, env = load()
out = []; line = []
for i, w in enumerate(words):
    if i and words[i-1]["clip"] == w["clip"]:
        p = words[i-1]; g = w["s"] - p["e"]
        if g > 0.6:
            db, thr = env[w["clip"]]; a, b = int((p["e"]+0.05)*100), int((w["s"]-0.05)*100)
            v = float((db[a:b] > thr).sum())/100
            line.append(f"[{g:.1f}s v{v:.1f}]")
    elif i: line.append("[[CLIP2]]")
    if not line or len(line) > 22 and line[-1][-1:] in ".?!":
        if line: out.append(" ".join(line))
        line = [f"\n@{tc(w['tl'])}"]
    line.append(f"{w['w']}·{i}" if i % 1 == 0 else w["w"])
out.append(" ".join(line))
open(DATA + "transcript_ids.txt", "w", encoding="utf-8").write("\n".join(out))
print(len(words))
