# Rev 5 replacements (user notes): literal visuals for what she says. Exec'd by gen_spec3.py after body/illus/ui scenes.
import json as _json
# --- B01: the agency truck with a billboard on its side (she describes it) - billboard copy lands on her words
a = at("one of those trucks that has like a billboard"); t0 = a - 0.1
TJ = _json.load(open(r"F:\Adobe PR X Claude\Joanna\assets\illus\out\truck.json"))
k_ = 1080 / TJ["h"]; tw_ = TJ["w"] * k_; tl_ = 1920 - tw_ / 2; tt_ = 1320 - 540
bx0, by0, bx1, by1 = [tl_ + TJ["box"][0] * k_, tt_ + TJ["box"][1] * k_, tl_ + TJ["box"][2] * k_, tt_ + TJ["box"][3] * k_]
bcx, bcy, bw, bh = (bx0 + bx1) / 2, (by0 + by1) / 2, (bx1 - bx0) * 1.0, (by1 - by0) * 0.98
ab = at("and the billboard said all agencies suck", t0)
tbb = seqw(["billboard"], a)[0]   # first "billboard": the truck parks as she says it
ws1, tt1 = cw(["ALL", "AGENCIES", "SUCK."], ["all", "agencies", "suck"], t0, ab + 0.5)
ws2, tt2 = cw(["OURS", "JUST", "SUCKS", "LESS."], ["ours", "just", "sucks", "less"], t0, tt1[-1], {"LESS.": "blue"})
scene("B01_billboard", t0, tt2[-1] + 1.4, [
    dict(type="rect", w=3600, h=10, x=1920, y=1905, fill="ghost", r=0),
    dict(type="group", id="truck", dx=-3300, t=0.0, frames=max(44, int((tbb - t0) * FPS))),
    dict(type="image", path=IL + "shadow.png", x=1920, y=1880, h=200, grp="truck"),
    dict(type="image", path=IL + "truck.png", x=1920, y=1320, h=1080, grp="truck"),
    dict(type="rect", w=bw, h=bh, x=bcx, y=bcy, fill="card", r=8, grp="truck"),
    dict(type="rect", w=bw + 50, h=bh + 50, x=bcx, y=bcy, fill=False, stroke="blue", sw=16, r=20, t=snap(tbb - t0), fade=True, grp="truck"),
    dict(type="pill", label="BILLBOARD", x=bcx, y=by0 - 120, size=80, fill="blue", t=snap(tbb - t0 + 0.1), grp="truck"),
    dict(type="line", words=ws1, x=bcx, y=bcy - 40, size=125, grp="truck"),
    dict(type="line", words=ws2, x=bcx, y=bcy + 120, size=125, grp="truck")], keep=True)

# --- B05: "don't say on your website we serve course creators" -> her rewrite, inside a website window
a = at("dont say on your website"); t0 = a - 0.1
w1, t1 = cw(["WE", "SERVE", "COURSE", "CREATORS."], ["we", "serve", "course", "creators"], t0, a + 0.8)
w2, t2 = cw(["WE", "HELP", "COURSE", "CREATORS"], ["we", "help", "course", "creators"], t0, t1[-1])
w3, t3 = cw(["GET", "MORE", "LEADS"], ["get", "more", "leads"], t0, t2[-1], {"LEADS": "blue"})
scene("B05_niche_line", t0, t3[-1] + 1.6, [
    dict(type="browser", x=1920, y=1130, w=3000, h=1640, url="youragency.com", t=0.0),
    dict(type="line", words=w1, x=1920, y=820, size=140),
    dict(type="strike", x0=1920 - 1120, x1=1920 + 1120, y=770, t=snap(t2[1] - t0), color="red"),
    dict(type="line", words=w2, x=1920, y=1180, size=170),
    dict(type="line", words=w3, x=1920, y=1350, size=170),
    dict(type="pill", label="BOOK A CALL", x=1920, y=1640, size=70, fill="blue", t=snap(t3[-1] - t0 + 0.2))], keep=True)

# --- B08: positioning consultant's pitch: positioning -> sales pitch -> revenue (what she says, in order)
a = at("we help your team get the right sales pitch in place"); t0 = a - 0.1
w1, t1 = cw(["WE", "HELP", "YOUR", "TEAM", "GET"], ["we", "help", "your", "team", "get"], t0, a)
w2, t2 = cw(["THE", "RIGHT", "SALES", "PITCH"], ["the", "right", "sales", "pitch"], t0, t1[-1], {"SALES": "blue", "PITCH": "blue"})
tpos = seqw(["positioning"], t2[-1])[0]; trv = seqw(["revenue"], tpos)[0]
X3 = [760, 1920, 3080]
scene("B08_positioning", t0, trv + 1.6, [
    dict(type="line", words=w1, x=1920, y=330, size=120), dict(type="line", words=w2, x=1920, y=438, size=120),
    dict(type="pill", label="THE RIGHT SALES PITCH", x=X3[0], y=1150, size=72, minW=900, t=snap(t2[-1] - t0)),
    dict(type="string", pts=[[X3[0] + 470, 1150], [X3[1] - 470, 1150]], t0=snap(tpos - t0 - 0.2), t1=snap(tpos - t0 + 0.2), sw=12),
    dict(type="pill", label="THE RIGHT POSITIONING", x=X3[1], y=1150, size=72, minW=900, t=snap(tpos - t0)),
    dict(type="string", pts=[[X3[1] + 470, 1150], [X3[2] - 470, 1150]], t0=snap(trv - t0 - 0.3), t1=snap(trv - t0 + 0.1), sw=12),
    dict(type="pill", label="REVENUE", x=X3[2], y=1150, size=90, minW=900, fill="blue", t=snap(trv - t0)),
    dict(type="text", str="ties directly to revenue", x=X3[2], y=1500, size=100, color="blue", font="serifIt", t=snap(trv - t0 + 0.3))], keep=True)

# --- I04: "should I niche?" - a row of people; on "niche" one is picked (blue floor disc), the rest step back
a = at("should i niche", 135); t0 = a - 0.1
wn, tn = cw(["SHOULD", "I", "NICHE?"], ["should", "i", "niche"], t0, a, {"NICHE?": "blue"})
tnich = snap(tn[-1] - t0)
row = [("B_fig", 720), ("J_fig", 1320), ("C_fig", 1920), ("A_fig", 2520), ("climber", 3120)]
els = [dict(type="line", words=wn, x=1920, y=330, size=150),
       dict(type="image", path=IL + "G_obj.png", x=1920, y=1985, h=200, t=tnich)]
for f, x in row:
    els.append(dict(type="image", path=FIG(f), x=x, y=1440, h=1100, dim=None if f == "C_fig" else [tnich, 28]))
scene("I04_should_i_niche", t0, tn[-1] + 2.6, els, keep=True)

# --- I06: an Instagram agency posting two reels a day - two real Reels phones
a = at("you post two reels a day for your client", 300); t0 = a - 0.1
w1, t1 = cw(["YOU", "POST", "TWO", "REELS"], ["you", "post", "two", "reels"], t0, a, {"TWO": "blue", "REELS": "blue"})
w2, t2 = cw(["A", "DAY", "FOR", "YOUR", "CLIENT"], ["a", "day", "for", "your", "client"], t0, t1[-1])
scene("I06_two_reels", t0, t2[-1] + 1.6, [
    dict(type="line", words=w1, x=1920, y=300, size=130), dict(type="line", words=w2, x=1920, y=417, size=130),
    dict(type="card", path=UI + "ig_phone.png", x=1500, y=1300, w=600, t=0.0),
    dict(type="card", path=UI + "ig_phone.png", x=2340, y=1300, w=600, t=snap(t1[2] - t0)),
    dict(type="pill", label="2X / DAY", x=1920, y=2000, size=80, fill="blue", t=snap(t2[1] - t0))], keep=True)

# --- U04: link in bio - a real creator link-in-bio page on a phone
a = at("go to our link in bio", 360); t0 = a - 0.12
scene("U04_link_in_bio", t0, a + 2.8, [dict(type="card", path=UI + "stan_phone.png", x=1920, y=1080, w=1500, t=0.0),
    dict(type="pill", label="LINK IN BIO", x=1920, y=1960, size=80, fill="blue", t=snap(0.4))], push=3.0, keep=True)

# --- M01/M02: the client money map from her board (2 reels/day -> ManyChat -> booked appts -> in-house tech; link in bio -> revenue -> marketer)
def mm(name, a, tA, tB, t_end, with_left_done):
    t0 = a - 0.1; R_ = lambda x: snap(max(0.0, x - t0)) if x is not None else 0.0
    els = [dict(type="text", str="THE CLIENT MONEY MAP", x=1920, y=260, size=100),
           dict(type="pill", label="2 REELS / DAY", x=1920, y=560, size=80, minW=820),
           dict(type="string", pts=[[1920, 640], [1920, 760], [1100, 760], [1100, 900]], t0=0.0 if with_left_done else R_(tA[0]) - 0.3, t1=0.01 if with_left_done else R_(tA[0]), sw=10),
           dict(type="pill", label="MANYCHAT", x=1100, y=980, size=80, minW=820, t=0.0 if with_left_done else R_(tA[0])),
           dict(type="string", pts=[[1100, 1060], [1100, 1300]], t0=0.0 if with_left_done else R_(tA[1]) - 0.3, t1=0.01 if with_left_done else R_(tA[1]), sw=10),
           dict(type="pill", label="BOOKED APPTS", x=1100, y=1380, size=80, minW=820, fill="blue", t=0.0 if with_left_done else R_(tA[1])),
           dict(type="string", pts=[[1100, 1460], [1100, 1660]], t0=0.0 if with_left_done else R_(tA[2]) - 0.3, t1=0.01 if with_left_done else R_(tA[2]), sw=10),
           dict(type="pill", label="IN-HOUSE TECH", x=1100, y=1740, size=70, minW=820, t=0.0 if with_left_done else R_(tA[2]))]
    if tB:
        els += [dict(type="string", pts=[[1920, 760], [2740, 760], [2740, 900]], t0=R_(tB[0]) - 0.3, t1=R_(tB[0]), sw=10),
                dict(type="pill", label="LINK IN BIO", x=2740, y=980, size=80, minW=820, t=R_(tB[0])),
                dict(type="string", pts=[[2740, 1060], [2740, 1300]], t0=R_(tB[1]) - 0.3, t1=R_(tB[1]), sw=10),
                dict(type="pill", label="REVENUE", x=2740, y=1380, size=80, minW=820, fill="blue", t=R_(tB[1])),
                dict(type="string", pts=[[2740, 1460], [2740, 1660]], t0=R_(tB[2]) - 0.3, t1=R_(tB[2]), sw=10),
                dict(type="pill", label="MARKETER", x=2740, y=1740, size=70, minW=820, t=R_(tB[2]))]
    scene(name, t0, t_end, els, maxdur=13.0)
try:
    a1 = at("measured by booked appointments", 370)
    tA = [seqw(["many"], a1 - 3)[0], seqw(["booked"], a1)[0], seqw(["technical"], a1)[0]]
    mm("M01_money_map", tA[0] - 0.6, tA, None, tA[2] + 1.4, False)
    a2 = at("how is your client measuring a link in bio", tA[2])
    tB = [a2 + 0.6, seqw(["revenue"], a2)[0], seqw(["marketer"], a2 + 5)[0]]
    mm("M02_money_map", a2 - 0.6, tA, tB, tB[2] + 1.6, True)
except SystemExit as ex:
    print("money map skipped:", ex)

# --- I08c (rev 8, user: only "grab a sheet of paper", every word on her exact timing)
try:
    tg = at("grab a sheet of paper just map the thing out", 560); t0 = tg - 0.12
    R8 = lambda x: snap(x - t0)
    tw = seqw(["grab", "a", "sheet", "of", "paper"], tg - 0.05)
    tmap = seqw(["map", "the", "thing", "out", "as", "you", "know", "it", "to", "be", "true"], tw[-1])
    ta = seqw(["ask"], tmap[-1])[0]; tcl = seqw(["clients"], ta)[0]
    els = [dict(type="line", words=[[w, R8(x), "blue" if w == "PAPER" else None] for w, x in zip(["GRAB", "A", "SHEET", "OF", "PAPER"], tw)], x=1920, y=330, size=130),
           dict(type="rect", w=2600, h=1420, x=1920, y=1190, fill="card", stroke="rim", sw=6, r=24, t=R8(tw[2]), slide=[0, 220], frames=18)]
    X0 = 1920
    nodes = [("2 REELS / DAY", X0, 760, None, tmap[0]), ("MANYCHAT", X0 - 700, 1130, None, tmap[3]), ("LINK IN BIO", X0 + 700, 1130, None, tmap[5]),
             ("BOOKED APPTS", X0 - 700, 1530, "blue", tmap[8]), ("REVENUE", X0 + 700, 1530, "blue", tmap[10])]
    links = [([X0, 840], [X0 - 700, 1050], tmap[3]), ([X0, 840], [X0 + 700, 1050], tmap[5]), ([X0 - 700, 1210], [X0 - 700, 1450], tmap[8]), ([X0 + 700, 1210], [X0 + 700, 1450], tmap[10])]
    for a_, b_, tt_ in links:
        els.append(dict(type="string", pts=[a_, b_], t0=R8(tt_) - 0.25, t1=R8(tt_), sw=10))
    for lab, x_, y_, f_, tt_ in nodes:
        els.append(dict(type="pill", label=lab, x=x_, y=y_, size=74, minW=820, fill=f_ or "dark", t=R8(tt_)))
    els.append(dict(type="text", str="ask your clients", x=X0, y=2060, size=120, color="blue", font="serifIt", t=R8(ta)))
    scene("I08c_sheet_of_paper", t0, tcl + 1.2, els, keep=True)
except SystemExit as ex:
    print("I08c skipped:", ex)

# --- CTA (rev 8): "pop into the description, there's a link for you to get that worksheet" -> card over A-roll
try:
    ts_ = at("so if you want to see what those are pop into the description", 800); t0 = ts_ - 0.1
    td_ = seqw(["description"], ts_)[0]; tw_ = seqw(["worksheet"], td_)[0]
    els = [dict(type="group", id="cta", dy=520, t=0.0, frames=20),
           dict(type="rect", w=1900, h=380, x=1920, y=1800, fill="card", r=40, grp="cta"),
           dict(type="line", words=[[w, None, "blue" if w == "WORKSHEET" else None] for w in "THE 8 BACK-END OFFERS WORKSHEET".split()], x=1920, y=1745, size=78, grp="cta"),
           dict(type="pill", label="LINK IN THE DESCRIPTION", x=1920, y=1880, size=74, fill="blue", t=snap(td_ - t0), grp="cta")]
    scene("CTA_worksheet", t0, tw_ + 0.9, els, bg=False, land=False, push=0, track="cap", nohalo=True, keep=True)
except SystemExit as ex:
    print("CTA skipped:", ex)

# --- T01 turbo mode (rev 9, user at 17:32): a speed dial. Needle idles at GO, revs when the CEO wants to hear about it,
# sweeps to TURBO on "dialed up", labels pulse on "this is go mode" / "turbo mode". Every word on her timing.
try:
    ti = at("if i talk to you about turbo mode", 1040); t0 = ti - 0.1
    R9 = lambda x: snap(x - t0)
    tturbo = seqw(["turbo"], ti)[0]
    tceo = seqw(["ceo", "or", "decision"], ti)
    thear = seqw(["hear"], tceo[-1])[0]; tt2 = seqw(["turbo"], thear)[0]
    td = seqw(["dialed", "up", "version", "of", "go", "mode"], tt2 + 3)
    tgo = seqw(["this", "is", "go", "mode", "turbo"], td[-1]); thy = seqw(["hey"], tgo[-1])[0]
    GO, TB = -80, 80
    # double rev: "want to HEAR about this TURBO mode" -> needle climbs in two pushes, then eases back to GO before "dialed up"
    keys = [[0, GO], [R9(thear) - 0.1, GO], [R9(thear) + 0.7, -48], [R9(tt2), -44], [R9(tt2) + 0.7, -22], [R9(tt2) + 2.2, GO],
            [R9(td[0]) - 0.1, GO], [R9(td[1]) + 0.8, TB]]
    els = [dict(type="rect", w=2500, h=1560, x=1920, y=1150, fill="card", r=40),
           dict(type="pill", label="TURBO MODE", x=1920, y=560, size=100, fill="blue", t=R9(tturbo)),
           dict(type="gauge", x=1920, y=1450, r=690, sw=70, keys=keys, blueAt=R9(td[1]) + 0.5,
                pulse=[[R9(tgo[2]), "GO"], [R9(tgo[4]), "TURBO"]]),
           dict(type="line", words=[["CEO", R9(tceo[0])], ["OR", R9(tceo[1])], ["DECISION-MAKER", R9(tceo[2])]], x=1920, y=1815, size=100, off=R9(td[0]) - 0.15),
           dict(type="line", words=[["A", R9(td[0]) - 0.1], ["DIALED-UP", R9(td[0])], ["VERSION", R9(td[2])], ["OF", R9(td[3])], ["GO", R9(td[4])], ["MODE", R9(td[5])]],
                x=1920, y=1815, size=100)]
    scene("T01_turbo_dial", t0, thy + 0.6, els, keep=True, maxdur=22.0)
except SystemExit as ex:
    print("T01 skipped:", ex)
