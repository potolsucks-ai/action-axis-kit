"""sync_timeline.py - adopt the A-roll exactly as it is in Premiere (data/timeline_now.json, exported from Main_v2 V1)
after the user edited it by hand. Rewrites data/keep.json, data/edit_words.json and ppro/plan.jsx from the live timeline,
so graphics/SFX are re-timed to the user's cut and a later rebuild never reverts it.
Words are carried through their own clip (same clip order): a word stays if its source position is still inside the
clip's (possibly trimmed) source range, at edit time = new clip start + (source position - new source in)."""
import json, shutil, math, os
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
P = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/ppro/"
TPS, FPS = 254016000000, 25
for f in ("keep.json", "edit_words.json"):   # first run only: keep my pre-edit version
    if not os.path.exists(D + f.replace(".json", "_before_user_edit.json")): shutil.copy(D + f, D + f.replace(".json", "_before_user_edit.json"))
if not os.path.exists(P + "plan_before_user_edit.jsx"): shutil.copy(P + "plan.jsx", P + "plan_before_user_edit.jsx")
now = json.load(open(D + "timeline_now.json"))["aroll"]
K0 = json.load(open(D + "keep.json")); E0 = json.load(open(D + "edit_words.json"))
assert len(now) == len(K0), "clip count changed (%d -> %d): clips were added/removed, map by source instead" % (len(K0), len(now))
keep, ew, plan, lost = [], [], [], []
for k, (st, en, si, so) in enumerate(now):
    n = int(round((en - st) * FPS)); dur = n / FPS
    # Premiere reports in-points on the 25 fps grid: for a clip the user did not trim keep my exact source in-point
    if abs(dur - K0[k]["frames"] / FPS) <= 0.02 and abs(si - K0[k]["src_in"]) <= 0.045: si = K0[k]["src_in"]
    words = []
    for w in [x for x in E0 if x["k"] == k]:
        sp = K0[k]["src_in"] + (w["t"] - K0[k]["edit_in"])          # source position of the word onset
        edited = abs(dur - K0[k]["frames"] / FPS) > 0.02 or abs(si - K0[k]["src_in"]) > 0.02   # the user trimmed this clip
        if not edited or si - 0.3 <= sp < si + dur - 0.02:   # only words outside a trimmed clip's new range are gone
            words.append(dict(w, t=round(st + (sp - si), 3), te=round(min(st + dur, st + (sp - si) + (w["te"] - w["t"])), 3)))
        else: lost.append(w["w"])
    ew += words
    keep.append(dict(K0[k], src_in=round(si, 4), src_out=round(si + dur, 4), edit_in=round(st, 4), frames=n,
                     text=" ".join(w["w"] for w in words) or "(untranscribed)"))
    a = round(si * TPS); so_t = math.ceil(round((si + dur) * 30, 6)) / 30
    plan.append("[%d,%d,%d]" % (a, round(so_t * TPS), int(round(st * FPS))))
json.dump(keep, open(D + "keep.json", "w", encoding="utf-8"), indent=0)
json.dump(ew, open(D + "edit_words.json", "w", encoding="utf-8"), indent=0)
open(P + "plan.jsx", "w").write("PLAN = [" + ",\n".join(plan) + "];\n")
print("clips", len(keep), "words", len(ew), "| words the user's edit removed:", " ".join(lost))
