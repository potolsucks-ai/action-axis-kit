# BODY scenes (exec'd by gen_spec.py before writing spec.json; uses its helpers find/norm/snap/scene/W)
def at(phrase, after=0):
    return find(phrase, after)[0]
def seqw(tokens, after, window=40):
    """time of each token, matched in order as the next occurrence after the previous one"""
    out, t = [], after - 0.05
    for tok in tokens:
        nt = norm(tok)
        hit = next((w["t"] for w in W if w["t"] > t and w["t"] < after + window and norm(w["w"]) and (norm(w["w"]) == nt or norm(w["w"]).startswith(nt))), None)
        if hit is None: raise SystemExit(f"seqw miss '{tok}' after {after} in {tokens}")
        out.append(hit); t = hit
    return out
def cw(disp, spoken, t0, after, colors=None):
    tt = seqw(spoken, after); colors = colors or {}
    return [[d, snap(x - t0), colors.get(d)] for d, x in zip(disp, tt)], tt
PEOPLE = "F:/Adobe PR X Claude/Joanna/assets/people/"

# B01 billboard
a = at("and the billboard said all agencies suck"); t0 = a - 0.1
ws1, tt1 = cw(["ALL", "AGENCIES", "SUCK."], ["all", "agencies", "suck"], t0, a + 0.5)
ws2, tt2 = cw(["OURS", "JUST", "SUCKS", "LESS."], ["ours", "just", "sucks", "less"], t0, tt1[-1])
scene("B01_billboard", t0, tt2[-1] + 1.3, [
    dict(type="rect", w=2600, h=1120, x=1920, y=1000, fill="dark", r=24, t=0.0),
    dict(type="rect", w=60, h=420, x=1920, y=1770, fill="dark", r=0, t=0.0),
    dict(type="line", words=ws1, x=1920, y=920, size=190, color="white"),
    dict(type="line", words=ws2, x=1920, y=1200, size=150, color="white")])

# B02 two things
a = at("there are two things every single business"); t0 = a - 0.1
ws, tt = cw(["2", "THINGS", "EVERY", "BUSINESS", "WANTS"], ["two", "things", "every", "business", "wants"], t0, a)
tl_, tr_, tb_ = seqw(["leads"], tt[-1])[0], seqw(["revenue"], tt[-1])[0], seqw(["both"], tt[-1])[0]
scene("B02_two_things", t0, tb_ + 1.4, [
    dict(type="line", words=ws, x=1920, y=640, size=130),
    dict(type="pill", label="LEADS", x=1920 - 560, y=1200, size=130, minW=900, fill="blue", t=snap(tl_ - t0)),
    dict(type="pill", label="REVENUE", x=1920 + 560, y=1200, size=130, minW=900, fill="blue", t=snap(tr_ - t0)),
    dict(type="text", str="or both", x=1920, y=1640, size=150, color="blue", font="serifIt", t=snap(tb_ - t0))])

# B03 what they do not want
a = at("what they do not want is views"); t0 = a - 0.1
ws, tt = cw(["WHAT", "THEY", "DO", "NOT", "WANT"], ["what", "they", "do", "not", "want"], t0, a, {"NOT": "red"})
items = ["views", "subscribers", "followers", "clicks", "opens"]
ti = seqw(items, tt[-1]); tc = seqw(["crap"], ti[-1])[0]
els = [dict(type="line", words=ws, x=1920, y=640, size=140)]
pos = [(1920 - 1150, 1120), (1920, 1120), (1920 + 1150, 1120), (1920 - 575, 1480), (1920 + 575, 1480)]
for k, (lab, (x, y)) in enumerate(zip(items, pos)):
    els.append(dict(type="pill", label=lab.upper(), x=x, y=y, size=100, minW=900, t=snap(ti[k] - t0), recolor=[[snap(tc - t0), "red"]]))
    els.append(dict(type="strike", x0=x - 380, x1=x + 380, y=y, t=snap(tc - t0 + k*2/FPS), sw=14, color="dark"))
scene("B03_not_want", t0, tc + 1.3, els)

# B04 implied promise
a = at("the promise implied to your client is always"); t0 = a - 0.1
w1, t1 = cw(["IF", "YOU", "HIRE", "US,"], ["if", "you", "hire", "us"], t0, a)
w2, t2 = cw(["YOU", "WILL", "GET", "MORE", "LEADS,"], ["you", "will", "get", "more", "leads"], t0, t1[-1], {"LEADS,": "blue"})
w3, t3 = cw(["MORE", "REVENUE,", "OR", "BOTH."], ["more", "revenue", "or", "both"], t0, t2[-1], {"REVENUE,": "blue"})
scene("B04_implied_promise", t0, t3[-1] + 1.4, [
    dict(type="text", str="the promise implied", x=1920, y=640, size=130, color="blue", font="serifIt", t=0.05),
    dict(type="line", words=w1, x=1920, y=1000, size=150), dict(type="line", words=w2, x=1920, y=1200, size=150),
    dict(type="line", words=w3, x=1920, y=1400, size=150)])

# B05 niche: website line rewritten
a = at("dont say on your website"); t0 = a - 0.1
w1, t1 = cw(["WE", "SERVE", "COURSE", "CREATORS."], ["we", "serve", "course", "creators"], t0, a + 1.0)
w2, t2 = cw(["WE", "HELP", "COURSE", "CREATORS"], ["we", "help", "course", "creators"], t0, t1[-1])
w3, t3 = cw(["GET", "MORE", "LEADS"], ["get", "more", "leads"], t0, t2[-1], {"LEADS": "blue"})
scene("B05_niche_line", t0, t3[-1] + 1.6, [
    dict(type="rect", w=2900, h=1500, x=1920, y=1100, fill="card", r=40, t=0.0),
    dict(type="line", words=w1, x=1920, y=820, size=120),
    dict(type="strike", x0=1920 - 900, x1=1920 + 900, y=780, t=snap(t2[0] - t0), sw=16),
    dict(type="line", words=w2, x=1920, y=1230, size=140), dict(type="line", words=w3, x=1920, y=1420, size=140)])

# B06 celebrities (people)
a = at("dragonfruit which has made celebrities"); t0 = a - 0.1
ws, tt = cw(["MADE", "CELEBRITIES", "OUT", "OF"], ["made", "celebrities", "out", "of"], t0, a, {"CELEBRITIES": "blue"})
ta, td, tcz = seqw(["ali"], a)[0], seqw(["dan"], a)[0], seqw(["cody"], a)[0]
scene("B06_celebrities", t0, tcz + 2.2, [
    dict(type="line", words=ws, x=1920, y=420, size=120),
    dict(type="person", png=PEOPLE + "aliabdaal_cut_bw.png", name="ALI ABDAAL", role="YOUTUBER & AUTHOR", x=780, y=1180, h=1120, t=snap(ta - t0)),
    dict(type="person", png=PEOPLE + "DanMartell_cut_bw.png", name="DAN MARTELL", role="SAAS COACH", x=1920, y=1180, h=1120, t=snap(td - t0)),
    dict(type="person", png=PEOPLE + "CodieSanchezCT_cut_bw.png", name="CODIE SANCHEZ", role="INVESTOR & CREATOR", x=3060, y=1180, h=1120, t=snap(tcz - t0))])

# B07 celebrity needs proof
a = at("the only way to sell celebrity"); t0 = a - 0.1
w1, t1 = cw(["THE", "ONLY", "WAY", "TO", "SELL", "CELEBRITY"], ["the", "only", "way", "to", "sell", "celebrity"], t0, a)
w2, t2 = cw(["IS", "WITH", "PROOF"], ["is", "with", "proof"], t0, t1[-1], {"PROOF": "blue"})
scene("B07_proof", t0, t2[-1] + 1.6, [dict(type="line", words=w1, x=1920, y=980, size=150), dict(type="line", words=w2, x=1920, y=1240, size=190)])

# B08 positioning -> revenue
a = at("we help your team get the right sales pitch in place"); t0 = a - 0.1
w1, t1 = cw(["WE", "HELP", "YOUR", "TEAM", "GET"], ["we", "help", "your", "team", "get"], t0, a)
w2, t2 = cw(["THE", "RIGHT", "SALES", "PITCH"], ["the", "right", "sales", "pitch"], t0, t1[-1], {"SALES": "blue", "PITCH": "blue"})
trv = seqw(["revenue"], t2[-1])[0]
scene("B08_positioning", t0, trv + 1.5, [
    dict(type="text", str="the positioning consultant", x=1920, y=620, size=110, color="blue", font="serifIt", t=0.05),
    dict(type="line", words=w1, x=1920, y=1000, size=140), dict(type="line", words=w2, x=1920, y=1200, size=140),
    dict(type="pill", label="TIES DIRECTLY TO REVENUE", x=1920, y=1600, size=110, fill="blue", t=snap(trv - t0))])

# B09 nobody is hiring you for 2 reels
a = at("nobody is hiring you to do two instagram reels"); t0 = a - 0.1
w1, t1 = cw(["NOBODY", "IS", "HIRING", "YOU"], ["nobody", "is", "hiring", "you"], t0, a, {"NOBODY": "red"})
w2, t2 = cw(["FOR", "2", "INSTAGRAM", "REELS", "A", "DAY"], ["to", "two", "instagram", "reels", "a", "day"], t0, t1[-1])
scene("B09_nobody_hiring", t0, t2[-1] + 1.5, [
    dict(type="logo", png="assets/logos/instagram_white.png", x=1920, y=640, d=420, t=snap(t2[2] - t0), k=0.55),
    dict(type="line", words=w1, x=1920, y=1180, size=170), dict(type="line", words=w2, x=1920, y=1420, size=130)])

# B10 linkedin ghostwriter
a = at("including like a linkedin ghostwriter"); t0 = a - 0.1
tli, tgh = seqw(["linkedin"], a)[0], seqw(["ghostwriter"], a)[0]
scene("B10_ghostwriter", t0, tgh + 1.8, [
    dict(type="text", str="this works for everyone", x=1920, y=560, size=120, color="blue", font="serifIt", t=0.05),
    dict(type="logo", png="assets/logos/linkedin_white.png", x=1920, y=1080, d=460, t=snap(tli - t0), k=0.5),
    dict(type="pill", label="GHOSTWRITER", x=1920, y=1560, size=100, t=snap(tgh - t0))])

# B11 the promise formula (her example, read out)
a = at("50 more booked appointments every month from instagram reels and stories perfect"); t0 = a - 0.5
tt = [a - 0.3] + seqw(["50", "booked", "every", "month", "instagram", "reels", "stories"], a)
scene("B11_promise_formula", t0, tt[-1] + 1.8, [
    dict(type="rect", w=3100, h=1320, x=1920, y=1080, fill="card", r=40, t=0.0),
    dict(type="text", str="WE DRIVE", x=500, y=760, size=130, just="L", t=0.0),
    dict(type="pill", label="50%", x=1960, y=715, size=110, fill="blue", minW=520, t=snap(tt[1] - t0)),
    dict(type="text", str="MORE", x=2350, y=760, size=130, just="L", t=snap(tt[1] - t0)),
    dict(type="pill", label="BOOKED APPOINTMENTS", x=1920, y=1035, size=110, fill="blue", t=snap(tt[2] - t0)),
    dict(type="text", str="EVERY", x=900, y=1360, size=130, just="L", t=snap(tt[3] - t0)),
    dict(type="pill", label="MONTH", x=2020, y=1315, size=110, fill="blue", minW=600, t=snap(tt[4] - t0)),
    dict(type="text", str="FROM", x=650, y=1640, size=130, just="L", t=snap(tt[5] - t0 - 0.2)),
    dict(type="pill", label="INSTAGRAM REELS & STORIES", x=2140, y=1595, size=100, fill="blue", t=snap(tt[5] - t0))])

# B12 go mode vs turbo mode price
a = at("mode is typically going to be"); t0 = a - 0.1
t8 = seqw(["8"], a)[0]; t12 = seqw(["12"], t8)[0]; t15x = seqw(["1"], a)[0]
scene("B12_go_turbo_price", t0, t12 + 1.8, [
    dict(type="rect", w=1500, h=1200, x=1920 - 860, y=1150, fill="card", r=40, t=0.0),
    dict(type="rect", w=1500, h=1200, x=1920 + 860, y=1150, fill="card", r=40, t=0.0),
    dict(type="pill", label="GO MODE", x=1920 - 860, y=760, size=100, t=0.0),
    dict(type="pill", label="TURBO MODE", x=1920 + 860, y=760, size=100, fill="blue", t=0.0),
    dict(type="text", str="1.5x the price", x=1920, y=400, size=130, color="blue", font="serifIt", t=snap(t15x - t0)),
    dict(type="count", **{"from": 0}, to=8000, t=snap(t8 - t0), dur=0.7, x=1920 - 860, y=1360, size=260, color="dark", pre="$"),
    dict(type="count", **{"from": 8000}, to=12000, t=snap(t12 - t0), dur=0.7, x=1920 + 860, y=1360, size=260, color="blue", pre="$"),
    dict(type="text", str="/ MONTH", x=1920 - 860, y=1560, size=80, t=snap(t8 - t0)),
    dict(type="text", str="/ MONTH", x=1920 + 860, y=1560, size=80, t=snap(t12 - t0))])

# B13 2x results for 1.5x price
a = at("twice the results two times the results"); t0 = a - 0.1
t2x = seqw(["two"], a)[0]; tpr = seqw(["price"], t2x)[0]
tw_ = seqw(["twice"], a - 1)[0]; t15 = seqw(["1"], t2x)[0]; tmath = seqw(["math"], tpr)[0]
R13 = lambda x: snap(x - t0); BY, H0 = 1640, 360
scene("B13_2x_for_1_5x", t0, tpr + 1.6, [   # rev 9 (user: "super flat"): live bar chart, both bars grow on her words, slow push
    dict(type="group", id="cam", keys=[[0, 0, 0, 100], [snap(tpr + 1.6 - t0) + 1.0, -77, -43, 104]]),
    dict(type="rect", w=1900, h=8, x=1920, y=BY + 4, fill="dark", r=4, grp="cam"),
    dict(type="rect", w=1900, h=5, x=1920, y=BY - H0, fill="rim", r=3, grp="cam"),
    dict(type="bar", id="results", x=1920 - 440, y=BY, w=440, h0=H0, keys=[[R13(tw_), H0], [R13(tw_) + 1.3, 2 * H0]], fill="blue", label="THE RESULTS", grp="cam"),
    dict(type="bar", id="price", x=1920 + 440, y=BY, w=440, h0=H0, keys=[[R13(t15), H0], [R13(t15) + 1.1, 1.5 * H0]], fill="dark", label="THE PRICE", grp="cam"),
    dict(type="text", str="the math is just good", x=1920, y=330, size=130, color="blue", font="serifIt", t=R13(tmath), grp="cam")])

# B14 conditions checklist
a = at("they need to already be actively investing in instagram"); t0 = a - 0.1
tt = seqw(["investing", "20", "many", "sales"], a)
rows = ["ACTIVELY INVESTING IN INSTAGRAM", "20,000+ FOLLOWERS", "MANYCHAT ALREADY IN PLACE", "SALES TEAM WON'T GET IN THE WAY"]
els = [dict(type="rect", w=2700, h=1500, x=1920, y=1100, fill="card", r=40, t=0.0),
       dict(type="text", str="WHAT HAS TO BE TRUE", x=720, y=560, size=90, color="blue", just="L", t=0.0)]
for k, (r_, tk) in enumerate(zip(rows, tt)):
    y = 860 + k*260
    els += [dict(type="ellipse", d=120, x=800, y=y - 40, fill="blue", t=snap(tk - t0)),
            dict(type="text", str="✓", x=800, y=y - 5, size=90, color="white", t=snap(tk - t0)),
            dict(type="text", str=r_, x=960, y=y, size=100, just="L", t=snap(tk - t0))]
scene("B14_conditions", t0, tt[-1] + 2.2, els)

# B15 wrong ICP
a = at("doesnt meet those conditions is just the wrong icp"); t0 = a - 0.1
ti = seqw(["wrong", "icp"], a)
scene("B15_wrong_icp", t0, ti[-1] + 1.4, [
    dict(type="text", str="doesn't meet the conditions?", x=1920, y=760, size=120, color="dark", font="serifIt", t=0.05),
    dict(type="pill", label="WRONG ICP", x=1920, y=1240, size=170, fill="red", t=snap(ti[0] - t0))])

# B16 momentum dies
a = at("and this crap this is where momentum dies"); t0 = a - 0.1
w, tt = cw(["THIS", "IS", "WHERE", "MOMENTUM", "DIES."], ["this", "is", "where", "momentum", "dies"], t0, a + 0.4, {"DIES.": "red"})
scene("B16_momentum_dies", t0, tt[-1] + 1.4, [dict(type="line", words=w, x=1920, y=1160, size=190)])

# B17 closer to firing you
a = at("your client doesnt want to meet with"); t0 = a - 0.1
tf = seqw(["firing"], a)[0]
scene("B17_closer_to_firing", t0, tf + 1.5, [
    dict(type="text", str="every meeting they dread", x=1920, y=880, size=150, font="serifIt", t=0.05),
    dict(type="line", words=[["ONE", snap(tf - t0 - 0.6), None], ["STEP", snap(tf - t0 - 0.45), None], ["CLOSER", snap(tf - t0 - 0.3), None], ["TO", snap(tf - t0 - 0.15), None], ["FIRING", snap(tf - t0), "red"], ["YOU", snap(tf - t0 + 0.2), "red"]], x=1920, y=1300, size=170)])

# B18 back-end add-on $5K
a = at("its five grand should we add that on"); t0 = a - 0.1
t5 = seqw(["five"], a)[0]
scene("B18_5k_addon", t0, t5 + 2.6, [
    dict(type="text", str="the 24-hour add-on", x=1920, y=600, size=130, color="blue", font="serifIt", t=0.05),
    dict(type="count", **{"from": 0}, to=5000, t=snap(t5 - t0), dur=0.6, x=1920, y=1300, size=420, color="dark", pre="$"),
    dict(type="text", str="ONE-TIME · DONE-FOR-YOU SETUP KIT", x=1920, y=1620, size=90, t=snap(t5 - t0 + 0.4))])

# B19 $12K -> $22K
a = at("if turbo mode is 12k a month"); t0 = a - 0.1
t22 = seqw(["22"], a)[0]
scene("B19_12k_to_22k", t0, t22 + 2.4, [
    dict(type="pill", label="TURBO MODE", x=1920, y=640, size=100, fill="blue", t=0.0),
    dict(type="count", **{"from": 12000}, to=22000, t=snap(t22 - t0), dur=0.9, x=1920, y=1280, size=400, color="dark", pre="$"),
    dict(type="text", str="/ MONTH", x=1920, y=1540, size=100, t=0.0),
    dict(type="text", str="+ a back-end offer on top", x=1920, y=1780, size=110, color="blue", font="serifIt", t=snap(t22 - t0))])

# B20 governance $50K
a = at("at this point were looking at 50 000 a month"); t0 = a - 0.1
t50 = seqw(["50"], a)[0]; tg = seqw(["governance"], t50)[0]
scene("B20_governance_50k", t0, tg + 1.6, [
    dict(type="count", **{"from": 0}, to=50000, t=snap(t50 - t0), dur=0.8, x=1920, y=1120, size=400, color="blue", pre="$"),
    dict(type="text", str="/ MONTH", x=1920, y=1380, size=100, t=snap(t50 - t0)),
    dict(type="pill", label="GOVERNANCE", x=1920, y=1720, size=100, t=snap(tg - t0))])

# B21 new level new devil
a = at("we call this new level new devil"); t0 = a - 0.1
w, tt = cw(["NEW", "LEVEL,", "NEW", "DEVIL."], ["new", "level", "new", "devil"], t0, a, {"DEVIL.": "red"})
scene("B21_new_devil", t0, tt[-1] + 1.6, [dict(type="line", words=w, x=1920, y=1160, size=230)])
