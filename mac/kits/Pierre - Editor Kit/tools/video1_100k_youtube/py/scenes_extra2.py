"""scenes_extra2.py : wave 2 - break up the remaining host-only stretches (>= 9 s with nothing but the host on screen) + retime the tracking-link card.
Same spec format as scenes_final.json / scenes_extra.json; ids continue at 111.  Output: data/scenes_extra2.json.  Existing ids untouched.
Rules kept: no commas / full stops, host words only, claim numbers (30 %, 99 %, 5 %, 45 minutes, 2-3 weeks, 100 % ...) NOT on screen."""
import json, re
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
NW = [norm(w["w"]) for w in W]
FINAL = json.load(open(D + "scenes_final.json", encoding="utf-8")) + json.load(open(D + "scenes_extra.json", encoding="utf-8"))
USER = [(72.7, 76.2), (184.3, 185.35), (208.4, 215.4), (402.5, 418.0), (787.1, 798.7), (1246.4, 1259.0), (1535.9, 1536.95)]
BOARD_VISIBLE = [(29.1, 42.2), (165.1, 184.85), (909.5, 1210.7), (1481.8, 1536.45)]
T_END = 1827.7

def find(phrase, near, win=5.0):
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
def cap(name, phrase, near, hl, tmax=None):
    ts, e = find(phrase, near)
    t0 = round(ts[0] - 0.14, 3); t1 = max(e + 1.5, ts[0] + 2.6)
    if tmax is not None: t1 = min(t1, tmax)
    add(name=name, mode="overlay", tpl="CAP", words=phrase.split(), wt=ts, hl=hl, sub=None, beats=[ts[0]], t0=t0, t1=round(t1, 3), old=False, wipe=False)
def lower3(name, tag, text, phrase, near, dur=4.0, tmax=None):
    t = t_at(phrase, near); t1 = t - 0.2 + dur
    if tmax is not None: t1 = min(t1, tmax)
    add(name=name, mode="overlay", tpl="LOWER3", tag=tag, text=text, beats=[t], t0=round(t - 0.2, 3), t1=round(t1, 3), old=False, wipe=False)
def metric(name, label, big, phrase, near, dur=3.8, tmax=None):
    t = t_at(phrase, near); t1 = t + dur
    if tmax is not None: t1 = min(t1, tmax)
    add(name=name, mode="overlay", tpl="METRIC", label=label, big=big, sub=None, beats=[t], t0=round(t - 0.25, 3), t1=round(t1, 3), old=False, wipe=False)

# ---- 60-72: the "200K watch 1M" example
tA1, tA2 = t_at("dont watch videos", 65.8), t_at("a million a month", 70.5)
add(name="N50_example_200k_1m", mode="scene", tpl="LIST", title="People at 200K a month", items=["Do not watch 200K videos", "Watch videos for 1M a month"], beats=[tA1, tA2], num=False, tags=None, t0=round(t_at("people at", 64.3) - 0.1, 3), t1=72.55, old=False, wipe=False)
# ---- 215-226
cap("N51_over_two_years", "over two years imagine that", 222.9, "two", tmax=226.05)
# ---- 286-331
cap("N52_able_to_buy", "actually be able to buy from you", 290.0, "buy", tmax=296.35)
cap("N53_proportionally_more", "proportionally more MQLs", 309.1, "MQLs", tmax=315.3)
cap("N54_others_useless", "other videos are useless", 327.0, "useless", tmax=331.1)
# ---- tracking link: card retimed to the moment the URL is spoken (old SC_024 is removed in Premiere)
tU = t_at("yourwebsite.com slash", 361.5)
add(name="N55_tracking_link", mode="overlay", tpl="TYPE", label="ONE LINK PER VIDEO", text="yourwebsite.com/yt/147", beats=[tU + 0.4], t0=round(tU + 0.15, 3), t1=round(tU + 5.0, 3), old=False, wipe=False)
# ---- 426-436, 482-492
cap("N56_write_a_comment", "spending the time to write a comment", 430.0, "comment", tmax=436.3)
lower3("N57_tam", "TAM", "Total addressable market", "total addressable market", 484.0, dur=4.2, tmax=491.7)
# ---- 508-532
cap("N58_hour_long", "an hour long video", 512.8, "hour", tmax=519.0)
cap("N59_amazing_metric", "thats an amazing metric", 521.6, "amazing", tmax=525.5)
cap("N60_right_now_future", "indications right now or for the future", 529.8, "future", tmax=532.4)
# ---- 550-588
cap("N61_someone_on_team", "someone on your team", 555.0, "team", tmax=560.5)
cap("N62_doesnt_feel_like_you", "a brand that doesnt feel like you", 583.5, "feel", tmax=588.3)
# ---- 629-640
cap("N63_top_of_mind", "top of mind", 634.0, "mind", tmax=640.7)
# ---- 667-687
metric("N64_weeks_not_days", "FROM IDEA TO PUBLISHED", "Weeks not days", "three weeks maybe a month", 671.5, dur=3.9, tmax=680.0)
cap("N65_already_a_week", "might have already been a week", 683.0, "week", tmax=686.9)
# ---- 696-720
cap("N66_big_waste", "a big waste of time", 702.5, "waste", tmax=706.3)
cap("N67_so_important", "so important to be involved", 710.9, "important", tmax=714.9)
# ---- 772-787
tq1, tq2 = t_at("of what already", 773.6) + 0.5, t_at("adjacent to what", 775.8)
add(name="N68_what_to_test", mode="scene", tpl="LIST", title="What to test", items=["What already works", "Adjacent to it"], beats=[tq1, tq2], num=False, tags=None, t0=round(tq1 - 0.6, 3), t1=round(tq2 + 2.9, 3), old=False, wipe=False)
cap("N69_different_types", "different types of videos", 784.1, "types", tmax=786.9)
# ---- 846-889
cap("N70_further_down_funnel", "move people further down in the funnel", 849.0, "down", tmax=859.2)
cap("N71_most_sales", "which videos get the most sales", 879.0, "sales", tmax=881.8)
cap("N72_own_team_in_house", "your own team in-house", 883.0, "in-house", tmax=888.6)
# ---- 1225-1271
cap("N73_clicking_on_link", "people clicking on the link", 1229.0, "clicking", tmax=1238.4)
cap("N74_just_putting_link", "just putting the link there", 1266.0, "link", tmax=1270.8)
# ---- 1309-1324, 1386-1399
cap("N75_watching_the_end", "watching the end of the video", 1318.0, "end", tmax=1323.9)
cap("N76_people_click_link", "actually click that link", 1389.0, "click", tmax=1398.7)
# ---- 1424-1443, 1462-1479
cap("N77_dont_show_time", "you dont want to show the time passing", 1428.4, "dont", tmax=1437.0)
cap("N78_almost_done", "this is almost done", 1438.0, "almost", tmax=1443.0)
cap("N79_stretching_the_cta", "stretching the CTA", 1469.0, "stretching", tmax=1471.9)
cap("N80_completely_natural", "its completely natural", 1473.3, "natural", tmax=1478.3)
# ---- 1628-1640, 1723-1779, 1815-1827
cap("N81_planning_thinking", "planning and thinking", 1634.0, "planning", tmax=1639.6)
cap("N82_i_do_that_for_you", "i do that for you", 1725.0, "do", tmax=1733.9)
cap("N83_next_thumbnail", "the next thumbnail", 1764.0, "thumbnail", tmax=1767.2)
cap("N84_do_it_better", "how to do it better", 1776.0, "better", tmax=1779.3)
cap("N85_video_was_helpful", "hopefully this video was helpful", 1825.1, "helpful", tmax=1827.5)

# ---- numbering + validation
OUT.sort(key=lambda o: o["t0"])
for i, o in enumerate(OUT): o["id"] = "%03d_%s" % (111 + i, o["name"])
hits = lambda a0, a1, wins, pad=0.0: [w for w in wins if a0 < w[1] - pad and a1 > w[0] + pad]
problems = []
for o in OUT:
    if o["t1"] - o["t0"] < 2.0: problems.append((o["id"], "too short", round(o["t1"] - o["t0"], 2)))
    if hits(o["t0"], o["t1"], USER): problems.append((o["id"], "user window", hits(o["t0"], o["t1"], USER)))
    if hits(o["t0"], o["t1"], BOARD_VISIBLE): problems.append((o["id"], "visible board", hits(o["t0"], o["t1"], BOARD_VISIBLE)))
    for p in FINAL:
        if p["mode"] == o["mode"] and o["t0"] < p["t1"] + 0.12 and o["t1"] > p["t0"] - 0.12: problems.append((o["id"], "overlaps existing", p["id"]))
        if o["mode"] == "overlay" and p["mode"] == "scene" and o["t0"] < p["t1"] and o["t1"] > p["t0"]: problems.append((o["id"], "overlay inside scene", p["id"]))
        if o["mode"] == "scene" and p["mode"] == "overlay" and o["t0"] < p["t1"] and o["t1"] > p["t0"]: problems.append((o["id"], "scene over overlay", p["id"]))
for a, b in zip(OUT, OUT[1:]):
    if a["mode"] == b["mode"] and b["t0"] < a["t1"] + 0.05: problems.append((a["id"], "overlaps", b["id"]))
    elif b["t0"] < a["t1"]: problems.append((a["id"], "overlaps (mixed)", b["id"]))
json.dump(OUT, open(D + "scenes_extra2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tc = lambda x: "%d:%05.2f" % (x // 60, x % 60)
for o in OUT: print("%-30s %-8s %-7s %s-%s (%.1fs)" % (o["id"], o["mode"], o["tpl"], tc(o["t0"]), tc(o["t1"]), o["t1"] - o["t0"]))
print("items", len(OUT), "problems:", problems)
