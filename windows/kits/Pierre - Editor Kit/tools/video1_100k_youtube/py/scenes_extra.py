"""scenes_extra.py : extra scenes for the stretches where the user's cut shows the host full-frame although the Miro clips run underneath
(V3 host circle ends at 184.84 and at 1536.44: board NOT visible there).  Same spec format as scenes_final.json, ids continue at 099 (existing ids untouched).
Output: data/scenes_extra.json (+ report).  Never touches scenes_final.json."""
import json, re
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
NW = [norm(w["w"]) for w in W]
FINAL = json.load(open(D + "scenes_final.json", encoding="utf-8"))
USER = [(72.7, 76.2), (184.3, 185.35), (208.4, 215.4), (402.5, 418.0), (787.1, 798.7), (1246.4, 1259.0), (1535.9, 1536.95)]   # user B-roll / own comps / own wipes
BOARD_VISIBLE = [(29.1, 42.2), (165.1, 184.85), (909.5, 1210.7), (1481.8, 1536.45)]

def find(phrase, near, win=6.0):
    toks = [norm(t) for t in phrase.split()]
    best = None
    for i in range(len(W) - len(toks) + 1):
        if abs(W[i]["s"] - near) > win: continue
        if all(NW[i + k] == toks[k] for k in range(len(toks))):
            if best is None or abs(W[i]["s"] - near) < abs(W[best]["s"] - near): best = i
    if best is None: raise SystemExit("phrase not found: %r near %s" % (phrase, near))
    return [W[best + k]["s"] for k in range(len(toks))], W[best + len(toks) - 1]["e"]
def t_at(phrase, near): return find(phrase, near)[0][0]

OUT = []
def add(**k): OUT.append(k)
def cap(name, phrase, near, hl, sub=None):
    ts, e = find(phrase, near)
    add(name=name, mode="overlay", tpl="CAP", words=phrase.split(), wt=ts, hl=hl, sub=sub, beats=[ts[0]], t0=round(ts[0] - 0.14, 3), t1=round(max(e + 1.5, ts[0] + 2.6), 3), old=False, wipe=False)
def scene(name, tpl, t0, t1, beats, wipe=False, **k):
    add(name=name, mode="scene", tpl=tpl, beats=beats, t0=t0, t1=t1, old=False, wipe=wipe, **k)

# ---- stretch 1: 184.84 - 207 (host full-frame; "more views is not more sales yet ... 3-6 months")
scene("N31_views_vs_sales", "MAP3", 185.45, 195.6, [t_at("sales yet", 187.0) if False else 187.0, 189.4, 194.5], title="MORE VIEWS",
      rows=[["More views", "Not more sales yet"], ["Strategy", "Still works"], ["Changing strategy", "Not needed"]])
scene("N32_why_months", "LIST", 195.9, 207.0, [196.5, 198.0, t_at("three to six months", 203.4)], title="Why it takes months",
      items=["New people", "They do not know you", "3-6 months to convert"], num=False, tags=None)

# ---- stretch 2: 1536.44 - 1624.1 (the VSL talk, host full-frame)
scene("N34_every_video", "FLOW", 1537.0, 1546.4, [1537.0, 1538.6, 1541.2, 1543.5], title="Send viewers to the VSL",
      items=["Every video", "Link in the description", "CTA in the video", "The VSL"], num=False)
cap("N33_check_out", "go check out this video", 1553.0, hl="check")
scene("N35_why_it_took_off", "FLOW", 1558.4, 1570.2, [1559.0, 1560.9, 1564.6, 1568.3], wipe=True, title="Why it took off",
      items=["Super high TAM", "Audience wants it", "Every video sends them", "Big boost"], num=False)
scene("N36_the_cta", "LIST", 1570.5, 1578.3, [1571.3, 1572.7, 1573.8, 1575.5], title="The CTA",
      items=["Super natural", "Super short", "Not an ad", "Gives value"], num=False, tags=None)
scene("N37_the_vsl", "MAP3", 1579.5, 1591.7, [1581.7, 1588.5], title="THE VSL VIDEO",
      rows=[["Technical guide", "Not this"], ["Pure VSL", "Objection handling"]])
cap("N38_speaking_directly", "speaking directly to the audience", 1592.6, hl="directly")
cap("N39_know_icp", "extremely well your ICP", 1596.2, hl="ICP")
t = t_at("six months", 1606.7)
add(name="N40_keep_it", mode="overlay", tpl="METRIC", label="HOW LONG TO KEEP IT", big="Six months to a year", sub=None, beats=[t], t0=round(t - 0.25, 3), t1=round(t + 3.8, 3), old=False, wipe=False)
t = t_at("tracking link", 1614.2)
add(name="N41_track_it", mode="overlay", tpl="LOWER3", tag="TRACK IT", text="Tracking link shows the sales", beats=[t], t0=round(t - 0.2, 3), t1=round(t + 3.8, 3), old=False, wipe=False)
cap("N42_best_converting", "best converting video", 1619.3, hl="converting")

# ---- validate: inside user windows? overlapping existing items? board visible?
hits = lambda a0, a1, wins, pad=0.0: [w for w in wins if a0 < w[1] - pad and a1 > w[0] + pad]
OUT.sort(key=lambda o: o["t0"])
for i, o in enumerate(OUT): o["id"] = "%03d_%s" % (99 + i, o["name"])
problems = []
for o in OUT:
    if hits(o["t0"], o["t1"], USER): problems.append((o["id"], "user window", hits(o["t0"], o["t1"], USER)))
    if hits(o["t0"], o["t1"], BOARD_VISIBLE): problems.append((o["id"], "visible board", hits(o["t0"], o["t1"], BOARD_VISIBLE)))
    for p in FINAL:
        if p["mode"] == o["mode"] and o["t0"] < p["t1"] + 0.12 and o["t1"] > p["t0"] - 0.12: problems.append((o["id"], "overlaps existing", p["id"]))
for a, b in zip(OUT, OUT[1:]):
    if a["mode"] == b["mode"] and b["t0"] < a["t1"] + 0.05: problems.append((a["id"], "overlaps", b["id"]))
    if a["mode"] != b["mode"] and a["mode"] == "scene" and b["t0"] < a["t1"]: problems.append((a["id"], "overlay inside scene", b["id"]))
json.dump(OUT, open(D + "scenes_extra.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tc = lambda x: "%d:%05.2f" % (x // 60, x % 60)
for o in OUT: print("%-30s %-8s %-7s %s-%s (%.1fs)%s" % (o["id"], o["mode"], o["tpl"], tc(o["t0"]), tc(o["t1"]), o["t1"] - o["t0"], " WIPE" if o["wipe"] else ""))
print("problems:", problems)
