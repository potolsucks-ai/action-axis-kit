"""edit_transcript.py : the FINAL edited dialogue with edit timecodes (25 fps) -> V 2/_transcript_edit_TC.md and data/edit_words.json
(each kept word with its edit start/end; sentences split at . ? ! and at section changes)."""
import json, re
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
FPS = 25
W = json.load(open(D + "words.json", encoding="utf-8")); C = json.load(open(D + "cut.json", encoding="utf-8")); P = C["pieces"]
# apply the same @FIX overrides the cut used
for l in open(D + "paper_edit.txt", encoding="utf-8"):
    l = l.split("#", 1)[0].strip()
    if l.startswith("@FIX"): _, i, a, b = l.split(); W[int(i)]["s"] = float(a); W[int(i)]["e"] = float(b)


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return "%02d:%02d:%02d:%02d" % (h, m, sec, f)


EW = []
for p in P:
    e0 = p["edit_in"] / FPS
    for i in range(p["w0"], p["w1"] + 1):
        if i not in set(C["words"]): continue
        w = W[i]; s = e0 + max(0.0, w["s"] - p["src_in"]); e = e0 + min(p["frames"] / FPS, w["e"] - p["src_in"])
        EW.append(dict(i=i, w=w["w"], s=round(s, 3), e=round(e, 3), sec=p["sec"]))
json.dump(EW, open(D + "edit_words.json", "w", encoding="utf-8"), ensure_ascii=False)
out = ["# Edited dialogue — Pierre_500KContentTeam_02_EDIT (%s, %d pieces)" % (tc(C["frames"] / FPS), len(P)),
       "Edit timecodes (25 fps). `[n]` = global word index of the first word (anchor for scene timing).", ""]
sec, cur = None, []
def flush():
    if cur: out.append("%s  [%d]  %s" % (tc(cur[0]["s"]), cur[0]["i"], " ".join(x["w"] for x in cur)))
for w in EW:
    if w["sec"] != sec:
        flush(); cur = []; sec = w["sec"]; out.append("\n## " + sec)
    cur.append(w)
    if re.search(r"[.?!]$", w["w"]) or len(cur) > 40: flush(); cur = []
flush()
open(ROOT + "_transcript_edit_TC.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
print("edit words %d, last %.2f s" % (len(EW), EW[-1]["e"]))
