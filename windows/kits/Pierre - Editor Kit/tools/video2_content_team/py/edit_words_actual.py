"""edit_words_actual.py : re-time every kept word against the ACTUAL Premiere timeline (data/timeline_actual.json, read from
the sequence -- includes the user's own hook trims) -> data/edit_words.json (+ _transcript_edit_TC.md). Words the user trimmed out are dropped."""
import json, re
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
W = json.load(open(D + "words.json", encoding="utf-8")); C = json.load(open(D + "cut.json", encoding="utf-8"))
for l in open(D + "paper_edit.txt", encoding="utf-8"):   # same @FIX timings as the cut
    l = l.split("#", 1)[0].strip()
    if l.startswith("@FIX"): _, i, a, b = l.split(); W[int(i)]["s"] = float(a); W[int(i)]["e"] = float(b)
T = json.load(open(D + "timeline_actual.json")); V = T["v"]
sec = {}
for p in C["pieces"]:
    for i in range(p["w0"], p["w1"] + 1): sec[i] = p["sec"]


def tc(s):
    f = int(round(s * 25)); h, f = divmod(f, 90000); m, f = divmod(f, 1500); x, f = divmod(f, 25)
    return "%02d:%02d:%02d:%02d" % (h, m, x, f)


EW, dropped = [], 0
for i in C["words"]:
    w = W[i]; mid = (w["s"] + w["e"]) / 2
    clip = next((v for v in V if v[2] - 0.01 <= mid < v[3] + 0.01), None)
    if not clip: dropped += 1; continue
    s = clip[0] + max(0, w["s"] - clip[2]); e = clip[0] + min(clip[3], w["e"]) - clip[2]
    EW.append(dict(i=i, w=w["w"], s=round(s, 3), e=round(e, 3), sec=sec.get(i, "?")))
EW.sort(key=lambda x: x["s"])
json.dump(EW, open(D + "edit_words.json", "w", encoding="utf-8"), ensure_ascii=False)
out = ["# Edited dialogue — Pierre_500KContentTeam_02_EDIT as it is in Premiere (%s, %d clips, incl. the user's hook trims)" % (tc(T["end"]), len(V)), ""]
cur, s0 = [], None
for w in EW:
    if s0 != w["sec"]:
        if cur: out.append("%s  [%d]  %s" % (tc(cur[0]["s"]), cur[0]["i"], " ".join(x["w"] for x in cur))); cur = []
        s0 = w["sec"]; out.append("\n## " + s0)
    cur.append(w)
    if re.search(r"[.?!]$", w["w"]) or len(cur) > 40: out.append("%s  [%d]  %s" % (tc(cur[0]["s"]), cur[0]["i"], " ".join(x["w"] for x in cur))); cur = []
if cur: out.append("%s  [%d]  %s" % (tc(cur[0]["s"]), cur[0]["i"], " ".join(x["w"] for x in cur)))
open(ROOT + "_transcript_edit_TC.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
print("words %d, dropped by the user's trims %d, last %.2f" % (len(EW), dropped, EW[-1]["e"]))
