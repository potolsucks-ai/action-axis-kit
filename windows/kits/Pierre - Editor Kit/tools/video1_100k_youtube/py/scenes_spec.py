"""scenes_spec.py : final scene plan for the CURRENT timeline (after the user's hook, t >= 30 s).
Inputs: data/spec_remapped.json (old graphics mapped onto the new cut), data/words_now.json, user windows (board / own B-roll / own AE comps).
Output: data/scenes_final.json + data/scenes_report.txt.   mode 'scene' = full-screen dark scene with host portrait (V10), 'overlay' = over the A-roll (V6)."""
import json, re, math
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
NW = [norm(w["w"]) for w in W]
BOARD = [(29.1, 42.2), (165.1, 207.0), (909.5, 1210.7), (1481.8, 1624.1)]
USER = [(72.7, 76.2), (208.4, 215.4), (402.5, 418.0), (787.1, 798.7), (1246.4, 1259.0)]      # user B-roll / YouTube clips / own AE comps
T_END = 1827.7

def find(phrase, near, win=9.0):
    """-> (times of each word, end of last word) for the contiguous phrase nearest to `near`; raises if absent."""
    toks = [norm(t) for t in phrase.split()]
    best = None
    for i in range(len(W) - len(toks) + 1):
        if abs(W[i]["s"] - near) > win: continue
        if all(NW[i + k] == toks[k] or (k == 0 and NW[i + k].startswith(toks[k]) and len(toks[k]) >= 3) for k in range(len(toks))):
            if best is None or abs(W[i]["s"] - near) < abs(W[best]["s"] - near): best = i
    if best is None: raise SystemExit("phrase not found: %r near %s" % (phrase, near))
    return [W[best + k]["s"] for k in range(len(toks))], W[best + len(toks) - 1]["e"]

def t_at(phrase, near): return find(phrase, near)[0][0]

OUT = []
def add(**k): OUT.append(k)

# ---------------------------------------------------------------- 1. carry over the remapped graphics (68)
old = json.load(open(D + "spec_remapped.json", encoding="utf-8"))
SCENE_TPL = {"STEP": "STEP", "PILLS": "LIST", "LEVELS": "LIST", "MAP3": "MAP3", "NODES": "FLOW", "TIMELINE": "TIMELINE", "SPLIT": "SPLIT",
             "GRID": "GRID", "COUNTER": "COUNTER", "FILTER": "FILTER", "CHART": "CHART"}
OVER_TPL = {"KINETIC": "CAP", "METRIC": "METRIC", "LOWER3": "LOWER3", "TYPE": "TYPE"}
for s in old:
    tpl = s["tpl"]; n = dict(name=s["name"].replace("IMPACT", "I"), src=s["name"], beats=s["beats"], t0=s["t0"], t1=s["t1"], old=True)
    if tpl in SCENE_TPL:
        n.update(mode="scene", tpl=SCENE_TPL[tpl], title=s.get("label") or s.get("title") or "", items=s.get("items") or [], rows=s.get("rows"), tags=s.get("tags"),
                 segs=s.get("segs"), num=s.get("num"), up=s.get("up"), flat=s.get("flat"), n=s.get("n"), lit=s.get("lit"), note=s.get("note"), marks=s.get("marks"),
                 value=s.get("value"), sub=s.get("sub"), label=s.get("label"))
    else:
        n.update(mode="overlay", tpl=OVER_TPL[tpl], head=s.get("head"), pill=s.get("pill"), sub=s.get("sub"), strike=s.get("strike"), label=s.get("label"),
                 big=s.get("big"), tag=s.get("tag"), text=s.get("text"))
    OUT.append(n)

# STEP 01 (was dropped by the remap: it sits right after the user's wipe at 41.8-42.7)
add(name="STEP01", src="STEP01_Card", mode="scene", tpl="STEP", num=1, title="Define your ICP", beats=[42.30], t0=42.30, t1=44.65, minlen=2.3, old=False)
for o in OUT:
    if o["tpl"] == "STEP" and isinstance(o.get("num"), str): o["num"] = int(re.search(r"(\d+)", o["num"]).group(1))   # old specs carried "STEP 02"
    if o["tpl"] == "STEP" and o.get("num") is None:
        o["num"] = int(re.search(r"STEP0(\d)", o["src"]).group(1)); o["title"] = {2: "The 3-6 month lag", 3: "What content should you make", 5: "A conversion machine", 6: "Iterate faster than you plan"}[o["num"]]
        o["t1"] = o["t0"] + 3.2; o["minlen"] = 3.2

# ---------------------------------------------------------------- 2. new beats for the 22 talking-head-only gaps
def cap(name, phrase, near, hl=None, sub=None):
    ts, e = find(phrase, near)
    add(name=name, mode="overlay", tpl="CAP", words=phrase.split(), wt=ts, hl=hl, sub=sub, beats=[ts[0]], t0=ts[0] - 0.14, t1=max(e + 1.5, ts[0] + 2.6), old=False)

def lst(name, title, items, near, t0=None, tags=None, num=False, mode_tpl="LIST", lead=0.4):
    its, ts = [], []
    for it in items:
        t = t_at(it[1], it[2] if len(it) > 2 else near) if isinstance(it[1], str) else it[1]
        its.append(it[0]); ts.append(t)
    add(name=name, mode="scene", tpl=mode_tpl, title=title, items=its, beats=ts, tags=tags, num=num, t0=(t0 if t0 else ts[0] - lead), t1=max(ts[-1] + 2.8, (t0 or ts[0] - lead) + 4.8), old=False)

def map3(name, label, rows, near, t0=None):
    rs, ts = [], []
    for r in rows: rs.append([r[0], r[1]]); ts.append(t_at(r[2], r[3] if len(r) > 3 else near))
    add(name=name, mode="scene", tpl="MAP3", title=label, rows=rs, beats=ts, t0=(t0 if t0 else ts[0] - 0.5), t1=max(ts[-1] + 3.2, (t0 or ts[0] - 0.5) + 5.0), old=False)

def metric(name, label, big, near, phrase, sub=None):
    t = t_at(phrase, near)
    add(name=name, mode="overlay", tpl="METRIC", label=label, big=big, sub=sub, beats=[t], t0=t - 0.25, t1=t + 3.8, old=False)

cap("N01_clear_metrics", "clear metrics for success", 257.8, hl="metrics")
lst("N02_five_metrics", "Your five metrics", [("MQLs", 266.85), ("New subscribers", 267.15), ("Comments", 267.45), ("Views", 267.75), ("Average view duration", 268.05)], 267, t0=266.45, mode_tpl="LIST")
OUT[-1].update(minlen=2.9, t1=269.4)
cap("N03_youtube_vsl", "YouTube VSL", 293, hl="VSL")
cap("N04_made_to_convert", "made to convert", 299, hl="convert")
lst("N05_warm_up_flow", "Warm up then book", [("Other videos", "other videos", 332.5), ("Warm up the audience", "warming up the audience", 334), ("Send them to the VSL", "sent them to that", 337.5), ("Book the call", "book the call", 340)], 335, t0=331.6, mode_tpl="FLOW")
cap("N06_track_per_video", "track per video", 346, hl="track")
cap("N07_health_account", "health of your account", 383, hl="health")
metric("N08_stood_out", "WHEN SOMEONE COMMENTS", "Stood out", 421, "stood out", sub="THAT VIDEO")
cap("N09_opinion_matters", "their opinion matters", 436.3, hl="opinion")
map3("N10_views_vanity", "VIEWS", [("Right people", "More is better", "more of the right people", 474), ("Random TAM", "Vanity metric", "vanity metric", 478)], 474, t0=468.9)
cap("N11_time_spent", "time they spent with you", 505, hl="time")
cap("N12_diff_moment", "different purpose in a different moment", 531, hl="different")
lst("N13_two_parts", "Stay involved in the ideation", [("Keep a flow of ideas", "keep a flow", 594.2), ("Check the ideation", 597.6)], 594, t0=591.3)
cap("N14_unlimited", "unlimited ideas", 603.5, hl="unlimited")
cap("N15_slow_process", "YouTube is a slow process", 662, hl="slow")
lst("N16_where_lands", "Where each idea lands", [("Top of funnel", "top of funnel", 724.7), ("Middle of funnel", "middle of funnel", 726.2), ("Bottom of funnel", "bottom of funnel", 727.3), ("Aware or unaware", "aware unaware", 728.4)], 725, t0=720.3)
cap("N17_experiment", "keep that experimentation", 762.8, hl="experimentation")
cap("N18_70_20_10", "70-20-10", 767.5, hl="70-20-10")
lst("N19_views_no_sales", "More views and no sales", [("More videos", "more and more videos", 815), ("More views", "more and more views", 816.5), ("Only top of funnel", "only being top", 818), ("No sales", "not getting sales", 823)], 818, t0=814.1, mode_tpl="FLOW")
map3("N20_expectations", "SET EXPECTATIONS", [("Top of funnel", "Focus on views", "focused on the views", 864), ("Bottom of funnel", "Fewer views", "perform less in terms of views", 868)], 866, t0=862.0)
map3("N21_mobile", "ON MOBILE", [("Description", "Tap to open", "click to open the description", 1281), ("Comments", "Already there", "already there", 1288)], 1284, t0=1275.4)
lst("N22_cta_funnel", "Who sees your CTA", [("Thumbnail seen", "thumbnail on youtube", 1325.5), ("Click", "ctr", 1329), ("Watch to the end", "watching until the end", 1334), ("See the CTA", "seeing your cta", 1336.5)], 1330, t0=1324.3, mode_tpl="FLOW")
cap("N23_popup", "little pop-up on the side", 1410, hl="pop-up")
cap("N24_real_quick", "hey real quick I have a CTA", 1443.5, hl="real")
cap("N25_feel_proud", "feel proud", 1455, hl="proud")
cap("N26_dont_skip", "don't skip yet", 1478.5, hl="skip")
map3("N27_expected_real", "WHAT I EXPECTED", [("Expected", "A crazy strategy", "really crazy youtube strategy", 1651), ("Reality", "Nothing I did not know", "isn't really anything", 1662)], 1655, t0=1649.0)
cap("N28_filters", "what are the filters", 1694, hl="filters")
cap("N29_business_context", "business context", 1766, hl="context")
cap("N30_build_brand", "build a brand", 1801, hl="brand")

# ---------------------------------------------------------------- 3. scheduling: durations, collisions, report
for o in OUT:
    if o["mode"] == "scene":
        mn = o.get("minlen") or {"STEP": 3.2, "COUNTER": 4.4}.get(o["tpl"], 4.8)
        o["t1"] = max(o["t1"], o["t0"] + mn)
    elif o["tpl"] in ("METRIC",): o["t1"] = max(o["t1"], o["t0"] + 3.6)
    elif o["tpl"] == "CAP": o["t1"] = max(o["t1"], o["t0"] + 2.6)
def hits(a0, a1, wins, pad=0.0): return any(a0 < y - pad and a1 > x + pad for x, y in wins)
keep, dropped = [], []
for o in sorted(OUT, key=lambda o: o["t0"]):
    if hits(o["t0"], o["t1"], BOARD, 0.25) or hits(o["t0"], o["t1"], USER, 0.0) or o["t0"] < 30.5:
        dropped.append((o["name"], round(o["t0"], 1), "board/user window")); continue
    keep.append(o)
# resolve overlaps: scenes never overlap each other; an overlay that overlaps a scene is dropped; overlay-overlay trimmed
final = []
for o in keep:
    clash = None
    for p in final:
        if o["t0"] < p["t1"] + 0.12 and o["t1"] > p["t0"] - 0.12: clash = p; break
    if not clash: final.append(o); continue
    if o["mode"] == "scene" and clash["mode"] == "scene":
        if o["t0"] - clash["t0"] >= 3.0: clash["t1"] = o["t0"] - 0.2; final.append(o)           # shorten the earlier one
        else: dropped.append((o["name"], round(o["t0"], 1), "overlaps scene " + clash["name"]))
    elif o["mode"] == "overlay" and clash["mode"] == "overlay" and o["t0"] - clash["t0"] >= 2.0:
        clash["t1"] = o["t0"] - 0.1; final.append(o)
    elif o["mode"] == "scene" and clash["mode"] == "overlay" and o["t0"] - clash["t0"] >= 1.6:
        clash["t1"] = o["t0"] - 0.1; final.append(o)
    else: dropped.append((o["name"], round(o["t0"], 1), "overlaps " + clash["name"]))
final.sort(key=lambda o: o["t0"])
for i, o in enumerate(final): o["id"] = "%03d_%s" % (i + 1, o["name"])
# wipe flag: step openers + long scenes
for o in final: o["wipe"] = bool(o["mode"] == "scene" and (o["tpl"] == "STEP" or (o["t1"] - o["t0"]) >= 10.5))
json.dump(final, open(D + "scenes_final.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tc = lambda x: "%d:%04.1f" % (x // 60, x % 60)
rep = ["%d items (%d scenes, %d overlays); dropped %d: %s" % (len(final), sum(o["mode"] == "scene" for o in final), sum(o["mode"] == "overlay" for o in final), len(dropped), dropped)]
for o in final: rep.append("%-34s %-8s %-7s %s-%s (%.1fs)%s" % (o["id"], o["mode"], o["tpl"], tc(o["t0"]), tc(o["t1"]), o["t1"] - o["t0"], " WIPE" if o["wipe"] else ""))
open(D + "scenes_report.txt", "w", encoding="utf-8").write("\n".join(rep))
print("\n".join(rep[:1])); print("scenes by tpl:", {t: sum(1 for o in final if o["tpl"] == t and o["mode"] == "scene") for t in sorted({o['tpl'] for o in final if o['mode'] == 'scene'})})
print("overlays by tpl:", {t: sum(1 for o in final if o["tpl"] == t and o["mode"] == "overlay") for t in sorted({o['tpl'] for o in final if o['mode'] == 'overlay'})})
