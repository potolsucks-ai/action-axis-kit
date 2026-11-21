"""remap_spec.py : map data/impacts_spec_v2.json (old V5 timeline) onto the CURRENT timeline by aligning words (difflib) between
data/edit_final_words.json (old) and data/words_now.json (new). Writes data/spec_remapped.json (+ report)."""
import json, re, difflib, bisect
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
old = [dict(w=w["word"], s=w["start"]) for w in json.load(open(D + "edit_final_words.json", encoding="utf-8"))["word_segments"] if "start" in w]
new = json.load(open(D + "words_now.json", encoding="utf-8"))
a = [norm(x["w"]) for x in old]; b = [norm(x["w"]) for x in new]
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
pairs = []
for blk in sm.get_matching_blocks():
    if blk.size >= 3:                       # only trust runs of >= 3 identical words
        for k in range(blk.size): pairs.append((old[blk.a + k]["s"], new[blk.b + k]["s"]))
pairs.sort(); ot = [p[0] for p in pairs]; nt = [p[1] for p in pairs]
print("matched words:", len(pairs), "of old", len(old), "new", len(new))
def mapt(t):
    """-> (new_time, trust) ; trust False when no matched words within 2.5 s on both sides"""
    i = bisect.bisect_left(ot, t)
    lo, hi = max(0, i - 1), min(len(ot) - 1, i)
    near_lo = abs(ot[lo] - t) <= 2.5; near_hi = abs(ot[hi] - t) <= 2.5
    if ot[hi] == ot[lo]: return nt[lo], near_lo
    f = (t - ot[lo]) / (ot[hi] - ot[lo]); v = nt[lo] + f * (nt[hi] - nt[lo])
    ok = near_lo and near_hi and (nt[hi] - nt[lo]) < 1.6 * (ot[hi] - ot[lo]) + 1.0
    return v, ok
spec = json.load(open(D + "impacts_spec_v2.json", encoding="utf-8"))
out, drop = [], []
for s in spec:
    t0, ok0 = mapt(s["t0"]); t1, ok1 = mapt(s["t1"]); bs = [mapt(x) for x in s["beats"]]
    if not (ok0 and ok1 and all(o for _, o in bs)) or t1 - t0 <= 0.5 or t1 - t0 > 3 * (s["t1"] - s["t0"]) + 2:
        drop.append((s["name"], round(s["t0"], 1))); continue
    n = dict(s); n["old_t0"] = s["t0"]; n["t0"] = round(t0, 3); n["t1"] = round(t1, 3); n["beats"] = [round(v, 3) for v, _ in bs]
    out.append(n)
json.dump(out, open(D + "spec_remapped.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("kept", len(out), "dropped (cut out or unmatched):", drop)
tc = lambda x: "%d:%04.1f" % (x // 60, x % 60)
for s in out: print("  %-28s %-8s old %8s -> new %8s-%8s (%.1fs)" % (s["name"], s["tpl"], tc(s["old_t0"]), tc(s["t0"]), tc(s["t1"]), s["t1"] - s["t0"]))
