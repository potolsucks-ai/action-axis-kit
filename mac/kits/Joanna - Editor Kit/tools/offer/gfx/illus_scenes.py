# Illustration scenes (exec'd by gen_spec.py after body.py, before captions.py). Ref style: charcoal photo-figures + one
# shaded blue paper/crayon object; small two-line title top-centre. Parts: _work/illus (charcoal.py, blue3d.py).
IL = "assets/illus/out/"

# I01 "how do I graduate to the next level"  (39:05) - climber steps up the blue paper stairs, arrow rises on "level"
a = at("how do i graduate to the next level"); t0 = a - 0.1
w1, t1 = cw(["HOW", "DO", "I", "GRADUATE", "TO"], ["how", "do", "i", "graduate", "to"], t0, a)
w2, t2 = cw(["THE", "NEXT", "LEVEL"], ["the", "next", "level"], t0, t1[-1], {"NEXT": "blue", "LEVEL": "blue"})
scene("I01_next_level", t0, t2[-1] + 2.2, [
    dict(type="image", path=IL + "arrow_paper.png", x=2420, y=1075, h=750, slide=[0, 560], t=snap(t2[2] - t0), frames=22),
    dict(type="image", path=IL + "steps_paper.png", x=1920, y=860 + 620, h=1240),
    dict(type="image", path=IL + "climber.png", x=1710, y=975, h=900, move=[-560, 260, snap(t2[1] - t0), 22]),
    dict(type="line", words=w1, x=1920, y=300, size=140),
    dict(type="line", words=w2, x=1920, y=426, size=140)])

# I02 "make sure they do not dread meeting with you"  (31:47) - client slumped behind the blue desk
a = at("make sure they do not dread meeting with you"); t0 = a - 0.1
w1, t1 = cw(["MAKE", "SURE", "THEY", "DO", "NOT"], ["make", "sure", "they", "do", "not"], t0, a)
w2, t2 = cw(["DREAD", "MEETING", "WITH", "YOU"], ["dread", "meeting", "with", "you"], t0, t1[-1], {"DREAD": "red"})
scene("I02_dread_meeting", t0, t2[-1] + 1.0, [
    dict(type="image", path=IL + "client.png", x=1920, y=1300, h=1450, move=[0, -26, snap(t2[0] - t0), 36]),
    dict(type="image", path=IL + "desk3d.png", x=1950, y=1928, h=820),
    dict(type="pill", label="MONTHLY REVIEW", x=3050, y=900, size=84, fill="dark", t=snap(t2[1] - t0)),
    dict(type="line", words=w1, x=1920, y=300, size=140),
    dict(type="line", words=w2, x=1920, y=426, size=140)])

# ---------------- batch 2 (A-K): standing figures ground at y 2000 on a charcoal smudge, objects reveal on their word
def ill(name, phrase, l1, l2, els_fn, colors=None, tail=1.4, after=0):
    a = at(phrase, after); t0 = a - 0.1
    w1, t1 = cw([x[0] for x in l1], [x[1] for x in l1], t0, a, colors)
    w2, t2 = cw([x[0] for x in l2], [x[1] for x in l2], t0, t1[-1], colors)
    T = lambda tok, base=t0: snap(seqw([tok], a - 0.05)[0] - base)
    scene(name, t0, t2[-1] + tail, els_fn(T) + [dict(type="line", words=w1, x=1920, y=300, size=140), dict(type="line", words=w2, x=1920, y=426, size=140)])
SH = dict(type="image", path=IL + "shadow.png", x=1920, y=2000, h=160)
def shadow(x, w=1.0): return dict(SH, x=x, h=int(160 * w))
P = lambda pairs: [tuple(p.split("|")) if "|" in p else (p.upper().replace("'", "'"), p) for p in pairs]
def L(*ws): return [(d, s) for d, s in ws]

ill("I03_shies_away", "every agency shies away from promising results",
    L(("EVERY", "every"), ("AGENCY", "agency"), ("SHIES", "shies"), ("AWAY", "away")), L(("FROM", "from"), ("PROMISING", "promising"), ("RESULTS", "results")),
    lambda T: [shadow(1500), shadow(2380, 0.8),
               dict(type="image", path=IL + "A_obj.png", x=2380, y=1375, h=1250, t=T("results")),
               dict(type="image", path=IL + "A_fig.png", x=1500, y=1325, h=1350, move=[90, 0, T("shies"), 30])], {"RESULTS": "blue"}, after=70)
ill("I04_should_i_niche", "should i niche",
    L(("SHOULD", "should"), ("I", "i")), L(("NICHE?", "niche"),),
    lambda T: [shadow(1550), shadow(2350, 0.7),
               dict(type="image", path=IL + "B_fig.png", x=1550, y=1325, h=1350),
               dict(type="image", path=IL + "B_obj.png", x=2350, y=1350, h=1300, t=T("niche"))], {"NICHE?": "blue"}, tail=2.8, after=135)
ill("I05_consultant", "theres a positioning consultant in the room",
    L(("THERE'S", "theres"), ("A", "a")), L(("POSITIONING", "positioning"), ("CONSULTANT", "consultant")),
    lambda T: [shadow(1600), shadow(2350, 0.7),
               dict(type="image", path=IL + "C_obj.png", x=2350, y=1325, h=1350),
               dict(type="pill", label="LEADS? REVENUE?", x=2350, y=1000, size=70, fill="dark", t=T("room")),
               dict(type="image", path=IL + "C_fig.png", x=1600, y=1300, h=1400, t=T("consultant"))], {"POSITIONING": "blue"}, tail=1.8, after=228)
ill("I06_two_reels", "you post two reels a day for your client",
    L(("YOU", "you"), ("POST", "post"), ("TWO", "two"), ("REELS", "reels")), L(("A", "a"), ("DAY", "day"), ("FOR", "for"), ("YOUR", "your"), ("CLIENT", "client")),
    lambda T: [shadow(1920, 1.3), dict(type="image", path=IL + "D_fig.png", x=1920, y=1375, h=1250, move=[0, 30, 0.2, 30])], {"TWO": "blue", "REELS": "blue"}, after=305)
ill("I07_aware", "aware of whats going on for your client outside",
    L(("AWARE", "aware"), ("OF", "of"), ("WHAT'S", "whats"), ("GOING", "going"), ("ON", "on")), L(("FOR", "for"), ("YOUR", "your"), ("CLIENT", "client")),
    lambda T: [shadow(1920, 0.9), dict(type="image", path=IL + "E_obj.png", x=1920, y=1250, h=1500),
               dict(type="image", path=IL + "E_fig.png", x=1830, y=1250, h=1000, t=T("going"))], {"CLIENT": "blue"}, tail=1.8, after=470)
ill("I08_sheet_of_paper", "grab a sheet of paper just map the thing out",
    L(("GRAB", "grab"), ("A", "a"), ("SHEET", "sheet"), ("OF", "of"), ("PAPER", "paper")), L(("JUST", "just"), ("MAP", "map"), ("THE", "the"), ("THING", "thing"), ("OUT", "out")),
    lambda T: [dict(type="image", path=IL + "F_fig.png", x=1820, y=950, h=1000, move=[0, 20, 0.3, 40]),
               dict(type="image", path=IL + "F_obj.png", x=1920, y=1650, h=700)], {"MAP": "blue"}, after=585)
ill("I09_wonderful_moment", "its a wonderful moment",
    L(("IT'S", "its"), ("A", "a")), L(("WONDERFUL", "wonderful"), ("MOMENT", "moment")),
    lambda T: [dict(type="image", path=IL + "G_obj.png", x=1920, y=1985, h=300, t=0.0),
               dict(type="image", path=IL + "G_fig.png", x=1920, y=1290, h=1400)], {"WONDERFUL": "blue", "MOMENT": "blue"}, tail=1.8, after=1030)
ill("I10_invoice", "they get an invoice they get a bunch of administrative work to do",
    L(("THEY", "they"), ("GET", "get"), ("AN", "an"), ("INVOICE", "invoice")), L(("AND", "bunch"), ("ADMIN", "administrative"), ("WORK", "work")),
    lambda T: [shadow(1960, 1.0), dict(type="image", path=IL + "H_obj.png", x=1990, y=1720, h=600, slide=[0, 160], t=T("bunch"), frames=16),
               dict(type="image", path=IL + "H_fig.png", x=1920, y=1335, h=1350)], {"ADMIN": "red", "WORK": "red"}, tail=0.2, after=1420)
ill("I11_two_hours", "film with you for two hours every single week",
    L(("FILM", "film"), ("WITH", "with"), ("YOU", "you"), ("FOR", "for")), L(("TWO", "two"), ("HOURS", "hours"), ("EVERY", "every"), ("SINGLE", "single"), ("WEEK", "week")),
    lambda T: [shadow(2400, 0.9), shadow(1350, 0.6),
               dict(type="image", path=IL + "I_legs.png", x=1350, y=1640, h=900),
               dict(type="image", path=IL + "I_obj.png", x=1350, y=1050, h=280),
               dict(type="image", path=IL + "I_fig.png", x=2400, y=1300, h=1400)], {"TWO": "blue", "HOURS": "blue"}, after=1470)
ill("I12_take_a_while", "your client doesnt care that it will take a while",
    L(("YOUR", "your"), ("CLIENT", "client"), ("DOESN'T", "doesnt"), ("CARE", "care")), L(("IT", "it"), ("WILL", "will"), ("TAKE", "take"), ("A", "a"), ("WHILE", "while")),
    lambda T: [shadow(2350, 0.6), dict(type="image", path=IL + "J_obj.png", x=1500, y=1150, h=1000, t=T("while")),
               dict(type="image", path=IL + "J_fig.png", x=2350, y=1300, h=1400)], {"DOESN'T": "red"}, after=1750)
ill("I13_celebration_box", "send a celebration box when something cool happens",
    L(("SEND", "send"), ("A", "a"), ("CELEBRATION", "celebration"), ("BOX", "box")), L(("WHEN", "when"), ("SOMETHING", "something"), ("COOL", "cool"), ("HAPPENS", "happens")),
    lambda T: [dict(type="image", path=IL + "K_fig.png", x=1920, y=1350, h=1650, move=[0, 60, 0.0, 30])], {"CELEBRATION": "blue", "BOX": "blue"}, after=1940)
