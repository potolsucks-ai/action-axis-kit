"""hook_spec.py -> data/hook_spec.json: the hook scenes (0:00 - "let's jump in here.") with edit-time cues, for ae/build_hook.jsx.
Edit times come from the A-roll as placed: data/timeline.json (ppro/export_timeline.jsx) when it exists, else the cut plan (data/keep.json).
Every scene starts and ends on an A-roll cut (house rule); word cues inside land on the spoken word."""
import json, os, re
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
if os.path.exists(D + "timeline.json"):
    T = json.load(open(D + "timeline.json")); AR = [(a[1], a[2], a[3]) for a in T["aroll"]]
else:
    AR = [(st / 25, (st + du) / 25, fi / 25) for fi, du, st in json.load(open(D + "keep.json"))["plan"]]
W = json.load(open(D + "words_flat.json", encoding="utf-8"))
def edit(s):
    for a, b, i in AR:
        if i - 0.02 <= s < i + (b - a): return round(a + (s - i), 3)
    return None
E = [dict(w=w["w"], t=edit((w["s"] + w["e"]) / 2 - (w["e"] - w["s"]) / 2), id=w["id"]) for w in W]
E = [e for e in E if e["t"] is not None]
norm = lambda s: re.sub(r"[^a-z0-9$%]", "", s.lower())
cur = [0]
def at(phrase):   # edit time of the first word of phrase, searching forward
    p = [norm(x) for x in phrase.split()]
    for i in range(cur[0], len(E) - len(p) + 1):
        if [norm(E[i + k]["w"]) for k in range(len(p))] == p: cur[0] = i + 1; return E[i]["t"]
    raise SystemExit("not found: " + phrase)
def words(phrase):  # [text, [edit time of each word]]
    p = phrase.split(); t0 = at(phrase); i = cur[0] - 1
    return [phrase, [E[i + k]["t"] for k in range(len(p))]]
def cut_at(t):      # nearest A-roll cut at or before t
    return max(a for a, b, i in AR if a <= t + 1e-6)
def cut_after(t):   # nearest A-roll cut at or after t
    return min(b for a, b, i in AR if b >= t - 1e-6)
S = []
# H01 host open, caption line (opens on the host - house rule)
c1 = words("Your business today is at one of eight levels,")
t_lvl = at("and the level that")
S.append(dict(id="HOOK_01_OPEN", type="host", t0=0.0, t1=cut_at(t_lvl), caps=[c1]))
# H02 the 8-step staircase: can't sell at level 1, millions at level 8
cur[0] -= 1
S.append(dict(id="HOOK_02_LADDER", type="ladder", t0=cut_at(t_lvl), tLevel=at("and the level"), tDecides=at("decides"), tAtAll=at("sell it at all,"),
              tMillions=at("millions of dollars.")))
t_me = at("If you don't know me"); S[-1]["t1"] = cut_at(t_me)
# H03 who's talking: CPA licence card (live host photo), 200+ M&A deal folders, buyers + sellers
cur[0] -= 1
S.append(dict(id="HOOK_03_NAMETAG", type="nametag", t0=cut_at(t_me), tName=at("my name is Mark"), tCPA=at("I'm a CPA,"), tDeals=at("over 200"),
              tMA=at("deals"), tBuyers=at("buyers"), tSellers=at("sellers.")))
t_walk = at("So today I'm going to walk"); S[-1]["t1"] = cut_at(t_walk)
# H04 roadmap: 8 level cards (names blurred) + what every level covers (looks like / worth / blocker)
cur[0] -= 1
S.append(dict(id="HOOK_04_ROADMAP", type="roadmap", t0=cut_at(t_walk), tEight=at("eight levels of small business."), tLook=at("look like at each stage."),
              tWorth=at("really worth"), tNumbers=at("your numbers"), tBlocker=at("biggest blocker"), tNext=at("next level.")))
t_rem = at("As a reminder"); S[-1]["t1"] = cut_at(t_rem)
# H05 disclaimer: host + small disclaimer sheet (left), one line ticked per sentence
cur[0] -= 1
S.append(dict(id="HOOK_05_DISCLAIMER", type="host", t0=cut_at(t_rem), tEdu=at("general education,"), tAdv=at("not financial or tax advice."),
              tClient=at("does not make you my client."), tPro=at("Talk to a professional"), tBuy=at("before you buy or sell")))
t_cta = at("If you want to work with me"); S[-1]["t1"] = cut_at(t_cta)
# H06 work with me: host + link pill with a bobbing arrow to the description
cur[0] -= 1
S.append(dict(id="HOOK_06_CTA", type="host", t0=cut_at(t_cta), tWork=at("work with me directly,"), tBelow=at("more info below.")))
t_jump = at("right, so let's jump in"); S[-1]["t1"] = cut_at(t_jump)
# H07 back to the roadmap: level 01 unblurs + amber + red-pen circle on "jump in"
cur[0] -= 1
S.append(dict(id="HOOK_07_JUMP", type="roadmap", t0=cut_at(t_jump), tJump=at("jump in here.")))
t_l1 = at("So level one is the idea stage."); S[-1]["t1"] = cut_at(t_l1)
for s in S: s["dur"] = round(s["t1"] - s["t0"], 3)
json.dump(S, open(D + "hook_spec.json", "w", encoding="utf-8"), indent=1)
for s in S: print(s["id"], s["t0"], "->", s["t1"], "(%.2f s)" % s["dur"], {k: v for k, v in s.items() if k.startswith("t") and k not in ("t0", "t1", "type")})
