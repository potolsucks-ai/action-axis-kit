"""hook_spec.py -> data/hook_spec.json: the hook scenes (0:00 - "Let's jump in.") with edit-time cues, for ae/build_hook.jsx.
Edit times come from the A-roll as placed: data/timeline.json (ppro/export_timeline.jsx) when it exists, else the cut plan (data/keep.json).
Every scene starts and ends on an A-roll cut (house rule); word cues inside land on the spoken word."""
import json, os, re
D = r"F:/Adobe PR X Claude/9 ways/_pipeline/data/"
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
# H01 host open + clean captions
c1 = words("one of the most confusing topics"); c2 = words("for business owners"); c3 = words("is how to pay less in taxes.")
t_rules = at("There are thousands")
S.append(dict(id="HOOK_01_OPEN", type="host", t0=0.0, t1=cut_at(t_rules), caps=[c1, c2, c3]))
# H02 the rulebook: cards per rule type, then "constantly changing", "more complex, not less"
cur[0] -= 1
S.append(dict(id="HOOK_02_RULES", type="rules", t0=cut_at(t_rules), tRules=at("thousands of tax rules"), tElect=at("confusing elections"), tDeduct=at("deductions,"),
              tQual=at("qualification rules"), tBrack=at("tax brackets"), tChange=at("constantly changing"), tComplex=at("more complex"), tNotLess=at("not less."),
              pip=True))
t_adv = at("And if that wasn't bad enough")
S[-1]["t1"] = cut_at(t_adv)
S.append(dict(id="HOOK_03_ADVICE", type="advice", t0=cut_at(t_adv), tBad=at("bad enough"), tMis=at("misleading advice"), tNet=at("on the internet"),
              tTik=at("TikTok influencers"), tMisg=at("misguided business owners")))
t_me = at("If you don't know me"); S[-1]["t1"] = cut_at(t_me)
S.append(dict(id="HOOK_04_NAMETAG", type="host", t0=cut_at(t_me), tName=at("my name is Mark"), tCPA=at("I'm a CPA"), tTeam=at("team of CPAs"),
              tAtty=at("tax attorneys"), tHundreds=at("hundreds of clients"), tMillions=at("millions of dollars")))
t_walk = at("I'm going to walk you through"); S[-1]["t1"] = cut_at(t_walk)
S.append(dict(id="HOOK_05_ROADMAP", type="roadmap", t0=cut_at(t_walk), tNine=at("nine foundational strategies"), tClients=at("that we use with our clients"),
              tReduce=at("To reduce taxes"), tCheap=at("cheap, aggressive"), tHacks=at("hacks that you read"), tOnline=at("online."), tJump=at("Let's jump in.")))
t_s1 = at("Strategy number one"); S[-1]["t1"] = cut_at(t_s1)
for s in S: s["dur"] = round(s["t1"] - s["t0"], 3)
json.dump(S, open(D + "hook_spec.json", "w", encoding="utf-8"), indent=1)
for s in S: print(s["id"], s["t0"], "->", s["t1"], "(%.2f s)" % s["dur"], {k: v for k, v in s.items() if k.startswith("t") and k not in ("t0", "t1", "type")})
