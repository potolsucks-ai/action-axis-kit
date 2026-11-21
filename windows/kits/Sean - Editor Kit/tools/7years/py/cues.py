# Cue sheet for "7 Years of Brutal Trading" (exec'd by gfx.py; find / add / text_times / fl / ce come from there).
# Cue starts are written on the anchor word; gfx.py then moves every start back to the A-roll cut where that footage
# clip begins (user rule) and shifts the cue's inner times so word builds still land on the spoken words.
# V2 = full-screen scenes + chapter cards (they replace the A-roll picture; audio continues), V3 = overlays on the A-roll.
# No full-screen scene inside the screen-share ranges of the recording (strategy walkthrough, payouts, Instagram, prop dashboards).
# User rule (2026-10-18): practical visuals (charts, meters, grids, receipts...) instead of number cards / text statements.
F = 1.0 / FPS
def S(ws): return fl(ws[0]["t"])
def E(ws, pad=3): return ce(ws[-1]["te"]) + pad * F
def rel(ws, t0): return round(max(0.0, ws[0]["t"] - t0), 3)
N = [0]
def nm(base):
    N[0] += 1; return "%02d_%s" % (N[0], base)

def chapter(base, n, title, anchor, title_words, end_phrase, after, size=84, line=""):
    a = find(anchor, after); tw = find(title_words, a[0]["t"] - 0.01); e = find(end_phrase, tw[0]["t"] - 0.01)
    t0 = S(a)
    spoken = [w for w in EW if tw[0]["t"] - 0.01 <= w["t"] <= e[-1]["t"] + 0.01]
    # +10 frames: the last title word needs a moment on screen before the cut back (audio runs on underneath)
    add(dict(name=nm(base), type="chapter", start=t0, dur=E(e, 12) - t0, n=n, title=title, size=size,
             times=text_times(spoken, title.replace("\n", " "), t0)), line or " ".join(w["w"] for w in a + spoken), 2)
    return E(e, 2)

def caption(base, text, phrase, after, hi=(), size=60, pad=6):
    ws = find(phrase, after); t0 = S(ws)
    add(dict(name=nm(base), type="caption", start=t0, dur=E(ws, pad) - t0, text=text, size=size, hi=list(hi),
             times=text_times(ws, text, t0)), " ".join(w["w"] for w in ws), 3)

def stat(base, kicker, a, b, pre, post, sub, num_phrase, end_phrase, after, sub_phrase=None):
    nw = find(num_phrase, after); e = find(end_phrase, nw[0]["t"] - 0.01); t0 = S(nw)
    q = dict(name=nm(base), type="stat", start=t0, dur=E(e, 5) - t0, kicker=kicker, a=a, b=b, pre=pre, post=post, sub=sub, tNum=0.0)
    if sub_phrase: q["tSub"] = rel(find(sub_phrase, nw[0]["t"] - 0.01), t0)
    add(q, " ".join(w["w"] for w in EW if t0 - 0.01 <= w["t"] <= e[-1]["t"]), 3)


def R(ph):   # relative time of a phrase, resolved against the cue start
    return lambda t0: rel(find(ph, t0 - 0.01), t0)
def scene(base, typ, anchor, end_phrase, after, pad=2, line="", **kw):
    a = find(anchor, after); e = find(end_phrase, a[0]["t"] - 0.01); t0 = S(a)
    q = dict(name=nm(base), type=typ, start=t0, dur=E(e, pad) - t0)
    for k, v in kw.items(): q[k] = v(t0) if callable(v) else v
    if "title" in q and "titleTimes" not in q:
        q["titleTimes"] = text_times([w for w in EW if t0 - 0.01 <= w["t"] <= e[-1]["t"] + 0.01], q["title"], t0)
    add(q, line or " ".join(w["w"] for w in EW if t0 - 0.01 <= w["t"] <= e[-1]["t"] + 0.01), 2)
    return q

# ================= HOOK
caption("Hook_Title", "This is 7 years of brutal trading advice", "This is seven years of brutal trading advice", 0, hi=[3, 4], size=64)
scene("Hook_WeekPnL", "weekbars", "$10 ,000 per week", "as a day trader", 0, kicker="My week, day trading", ky=170,
      days=["Mon", "Tue", "Wed", "Thu", "Fri"], values=[1800, 2600, 1200, 2900, 1500], total=10000, totalY=300, tStart=0.0)
scene("Hook_Students", "avatars", "dozens of the traders", "every single month.", 0, title="Dozens of traders I coach", ty=250,
      tag="+$10K / mo", tStart=0.0, tTags=R("$10 ,000 or more"))
a = find("98 % of people who try trading", 10); e = find("never make it.", a[0]["t"])
t0 = S(find("The brutal reality", 10))
add(dict(name=nm("Hook_98pct"), type="dots", start=t0, dur=E(e, 2) - t0, label="never make it", tNum=rel(a, t0),
         tGrid=0.0, tTwo=rel(find("never", a[0]["t"]), t0), tLabel=rel(find("never", a[0]["t"]), t0)),
    "The brutal reality is that 98% of people who try trading never make it.", 2)
a = find("all nine from picking", 15); e = find("anything else.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("Hook_Roadmap"), type="roadmap", start=t0, dur=E(e, 2) - t0, title="9 lessons",
         titleTimes=[0.0, rel(find("nine", a[0]["t"] - 0.01), t0)], tNodes=0.0,
         chips=[dict(text="Picking a strategy", t=rel(find("picking a strategy", t0), t0)),
                dict(text="How much to risk", t=rel(find("how much to risk", t0), t0)),
                dict(text="The first 2 years", t=rel(find("the first two years", t0), t0))]),
    "I'm going to go through all nine from picking a strategy to how much to risk... the first two years...", 2)

# ================= LESSON 1
end1 = chapter("L1_Card", 1, "Every strategy works", "Lesson one is that", "every single trading strategy works", "strategy works.", 25)
scene("L1_StrategyHopping", "hop", "over 40 different strategies", "tried every single one.", 35, kicker="One trader, one year", ky=170,
      title="A new strategy every few days", ty=260, titleTimes=[0.0] * 6, label="strategies in 12 months", n=40, stepF=2, tStart=R("40"))
scene("L1_Indicators_Chart", "indicators", "trying to learn ICT", "inevitable to fail.", 70, kicker="Everything people chase", ky=150,
      marks=dict(ict=0.0), revealF=16)
CUES[-1]["marks"] = {k: rel(find(p, CUES[-1]["start"] - 0.01), CUES[-1]["start"]) for k, p in
                     (("ict", "ICT"), ("bb", "Bollinger"), ("rsi", "RSI"), ("sr", "resistance"), ("sd", "supply and demand"))}
caption("L1_Sub_AllWork", "Every single strategy works", "Every single strategy works, guys.", 90, hi=[5])
a = find("use one system every single day for a full year", 130); b = find("switch strategies", a[0]["t"]); e = find("wrong.", b[0]["t"]); t0 = S(a)
add(dict(name=nm("L1_Timeline_OneYear"), type="timeline", start=t0, dur=E(e, 2) - t0, title="One system. Every day. One year.",
         titleTimes=text_times(a, "One system. Every day. One year.", t0), labelA="Switching every few months", tA=rel(b, t0),
         labelB="One system, every day", tB=rel(find("every single day", t0), t0)),
    "if you were to use one system every single day for a full year... than if you were just trying to switch strategies", 2)

# ================= LESSON 2
chapter("L2_Card", 2, "There's no such thing as\n\"trying\" trading", "Lesson two is there", "there is no such thing as trying trading", "trying trading.", 400)
scene("L2_Balance_40k", "balance", "$40 ,000.", "actually give it time.", 470, kicker="One trader who \"tried\"", ky=170,
      label="-$40,000", to=40000, sub="lost by just giving it a shot", zeroLabel="start", tDraw=0.0, drawF=40)
caption("L2_Sub_CannotTry", "You cannot try as a trader", "you cannot try as a trader.", 520, hi=[2, 3])
scene("L2_Education_Progress", "progress", "$50 ,000 on my education", "every single day.", 560, kicker="Invested in my own education", ky=330,
      max=50000, steps=5, plus=True, tStart=0.0, fillF=34)
caption("L2_Sub_DontQuit", "Do not quit if it's hard", "Do not quit if it's hard", 590, hi=[2, 3])

# ================= LESSON 3
chapter("L3_Card", 3, "The most underrated move:\nget a coach", "That brings us to lesson number three", "most underrated", "get a coach.", 600)
scene("L3_Signals_Subscription", "subscription", "$5 ,000 a month.", "just be successful.", 615, kicker="Signal group: $5,000 / month to copy trades", ky=230,
      each="$5K", total=60000, totalLabel="$60,000 a year", tStart=0.0, stepF=3)
a = find("trading signals don't work", 690); r = find("accountability.", a[0]["t"]); e = find("keep you on track.", r[0]["t"]); t0 = S(a)
add(dict(name=nm("L3_Versus_Accountability"), type="versus", start=t0, dur=E(e, 2) - t0, title="What actually works",
         titleTimes=[0.0] * 3, vs="vs",
         left=dict(kick="Signal groups", title="Copy trades", sub="you never learn the skill", t=0.0, markT=rel(find("don't work", t0), t0) + 0.3),
         right=dict(kick="A real coach", title="Accountability", sub="1-on-1, every single day", t=rel(r, t0), win=True, markT=rel(find("one -on -one", r[0]["t"]), t0))),
    "trading signals don't work... What you actually need is accountability... one-on-one every single day", 2)
caption("L3_Sub_Lifestyle", "You are buying a lifestyle", "you are buying a lifestyle", 740, hi=[5])
a = find("make sure they're a good coach", 770); p = find("actual payouts", a[0]["t"]); e = find("bank account,", p[0]["t"]); t0 = S(a)
add(dict(name=nm("L3_Checklist_Coach"), type="list", start=t0, dur=E(e, 2) - t0, title="Before you pay a coach",
         titleTimes=[0.0] * 5, tsize=64, x0=600,
         items=[dict(text="A good coach, not a lifestyle", t=0.0, mark="check"),
                dict(text="What they say makes sense", t=rel(find("makes sense.", t0), t0), mark="check"),
                dict(text="Works with you 1-on-1", t=rel(find("accountability.", t0), t0), mark="check"),
                dict(text="Shows real payouts", t=rel(p, t0), mark="check")]),
    "make sure they're a good coach, make sure what they say makes sense... accountability... showing their actual payouts", 2)

# ================= LEAD MAGNET
a = find("first link in the description and apply", 900); e = find("apply to work with me directly.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("CTA_Coaching"), type="cta", start=t0, dur=E(e, 4) - t0, l1="1-on-1 coaching with Sean", l2="Apply: first link in the description"),
    "go into the first link in the description and apply to join the program... apply to work with me directly.", 3)

# ================= LESSON 4
chapter("L4_Card", 4, "Trading will test something\nyou don't know you have", "Now lesson number four", "trading will test something", "have a problem with.", 925, size=76)
a = find("98 % of people fail as day traders.", 935); two = find("Only 2 %", a[0]["t"]); t0 = S(a)
add(dict(name=nm("L4_98pct_Callback"), type="dots", start=t0, dur=E(find("successful statistically.", two[0]["t"]), 2) - t0, label="fail as day traders",
         tNum=0.0, tGrid=0.0, tTwo=rel(two, t0), tLabel=rel(find("fail", t0), t0)), "98% of people fail as day traders. Only 2% are successful statistically.", 2)
scene("L4_Split_80pct", "split", "80 % of people", "first two years.", 945, kicker="Of the traders who fail", ky=330,
      a=80, labelA="fail in the first 2 years", labelB="fail later", tStart=0.0, tLabel=R("first two years"))
caption("L4_Sub_Money", "your relationship to money", "your relationship to money.", 980, hi=[2, 3, 4])
scene("L4_ProspectTheory_Scale", "scale", "There's one study called the prospect theory", "any type of wind that you have.", 1000,
      kicker="Prospect theory", ky=170, title="A loss and a win of the same size", ty=260, lossText="-$500", winText="+$500",
      tLoss=R("experience a loss"), tWin=R("in trading, that loss"), tTilt=R("weigh"), note="The loss weighs more")

# ================= LESSON 5
chapter("L5_Card", 5, "Nobody knows where\nthe market is going", "lesson number five", "nobody", "including myself.", 1060)
a = find("So what ended up happening was Trump", 1120); tw = find("tweet.", a[0]["t"]); fz = find("ridiculous frenzy", a[0]["t"]); m = find("$7 ,000", a[0]["t"])
e = find("month of profit.", m[0]["t"]); t0 = S(a)
add(dict(name=nm("L5_Chart_Tweet"), type="chart", start=t0, dur=E(e, 2) - t0, tDraw=0.0, drawF=60, tTweet=rel(tw, t0) - 0.2, tweet="1 tweet",
         tDrop=rel(fz, t0), tLabel=rel(m, t0), label="-$7,000", points=7000, pre="-$", post="", kicker="One position, one tweet"),
    "Trump decided that he wanted to make a tweet... ridiculous frenzy... losing $7,000 that day from just one position", 2)
caption("L5_Sub_Random", "The market is inherently random", "the market is inherently random.", 1150, hi=[4, 5])
caption("L5_Sub_AcceptRisk", "Accept your risk before every trade", "accept your risk before every trade,", 1215, hi=[1, 2, 3])

# ================= LESSON 6
chapter("L6_Card", 6, "Stop trying to make\nas much money as you can", "Lesson number six is", "stop trying to make", "you possibly can,", 1235, size=80)
scene("L6_Balance_37k", "balance", "$37 ,000 in total.", "story videos,", 1270, kicker="Before I made a single dollar", ky=170,
      label="-$37,000", to=37000, sub="full-porting every trade", zeroLabel="$0", tDraw=0.0, drawF=30)
a = find("what needs to be your goal", 1335); b = find("best trader possible.", a[0]["t"]); e = find("on your process.", b[0]["t"]); t0 = S(a)
add(dict(name=nm("L6_Versus_Goal"), type="versus", start=t0, dur=E(e, 2) - t0, title="Your real goal", titleTimes=[0.0] * 3, vs="not",
         left=dict(kick="Wrong goal", title="The most\nmoney ever", sub="forced, short-term", t=0.0, markT=rel(b, t0)),
         right=dict(kick="Right goal", title="The best\ntrader possible", sub="100% locked in on the process", t=rel(b, t0), win=True, markT=rel(find("locked in", t0), t0))),
    "what needs to be your goal is to become the best trader possible... be 100% locked in on your process.", 2)
a = find("have your rules in place", 1340); e = find("setup looks like.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("L6_List_Rules"), type="list", start=t0, dur=E(e, 2) - t0, title="Your rules in place", titleTimes=[0.0] * 4, tsize=64, x0=620,
         items=[dict(text="Understand your risk", t=rel(find("understand your risk", t0), t0), mark="check"),
                dict(text="Max trades per day", t=rel(find("how many trades", t0), t0), mark="check"),
                dict(text="Your A+ setup", t=rel(find("A plus setup", t0), t0), mark="check")]),
    "have your rules in place: understand your risk, how many trades per day, what your A plus setup looks like.", 2)

# ================= LESSON 7
chapter("L7_Card", 7, "Stop chasing huge wins\non every trade", "Lesson number seven is", "stop chasing huge wins", "every single trade.", 1385)
q = scene("L7_LosingStreak", "streak", "you can have 39 losses in a row", "stomach that last win?", 1450, kicker="The 40 : 1 promise", ky=170,
          tStart=R("39 losses"), tWin=R("winner."))
q["stepF"] = max(1, int((q["tWin"] - q["tStart"]) * FPS / 39))
caption("L7_Sub_Confidence", "It's going to slowly drain your confidence", "it's going to slowly drain your confidence.", 1470, hi=[5, 6, 7])
a = find("Instead for myself I risk", 1490); o = find("one to one risk reward", a[0]["t"]); tw2 = find("one to two", a[0]["t"]); f40 = find("40 to one risk reward positions", a[0]["t"])
e = find("Overly profitable, right?", f40[0]["t"]); t0 = S(a)
add(dict(name=nm("L7_RiskReward"), type="rr", start=t0, dur=E(e, 2) - t0, title="How I size every trade", titleTimes=[0.0] * 5,
         rows=[dict(label="1 : 1", rew=1, t=rel(o, t0), good=True, mark="check"),
               dict(label="1 : 2", rew=2, t=rel(tw2, t0), good=True, mark="check"),
               dict(label="1 : 40", rew=40, t=rel(f40, t0), mark="cross", note="never")]),
    "for myself I risk anywhere from one to one risk reward all the way to one to two... I never try and take 40 to one", 2)

# ================= LESSON 8
chapter("L8_Card", 8, "Trade with a company's money,\nnot your own", "Lesson number eight is", "trading with a company's money", "instead of your own", 1530, size=78)
a = find("code SOA at TPT", 1600); e = find("$100 a month.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("CTA_TPT_Code"), type="cta", start=t0, dur=E(e, 40) - t0, l1="Code SOA at TPT", l2="Link in the description"),
    "if you use code SOA at TPT you're gonna be able to get these accounts for $100 a month.", 3)
scene("L8_Resets_Receipts", "resets", "I've had months where I spend six to $10 ,000 on resets.", "in a personal account.", 1750,
      kicker="One month of resets", ky=170, each="$1,500", n=7, total=10000, sub="spent on resets in one month",
      eqText="= $10,000 lost from your own capital", tStart=R("$10 ,000 on resets"), stepF=4, tEq=R("same as losing"))

# ================= LESSON 9 (no recorded sub-hook: the card sits on "no matter what you are trading ... you need to be disciplined")
chapter("L9_Card", 9, "No matter what you trade:\nbe disciplined", "no matter what you are trading", "no matter what you are trading", "need to be disciplined.", 1785, size=80)
a = find("That is the most important word", 1795); e = find("inherently random.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("L9_List_Discipline"), type="list", start=t0, dur=E(e, 2) - t0, title="Pin it on your monitor", tsize=64, x0=620,
         titleTimes=text_times([w for w in EW if t0 <= w["t"] <= e[-1]["t"] + 0.01], "Pin it on your monitor", t0),
         items=[dict(text="Stay disciplined", t=rel(find("stay disciplined,", t0), t0), mark="check"),
                dict(text="Understand your risk", t=rel(find("understanding of your risks,", t0), t0), mark="check"),
                dict(text="The market is random", t=rel(find("inherently random.", t0), t0), mark="check")]),
    "pin that word on a sticky note... discipline, stay disciplined, stay understanding of your risks, the market is inherently random.", 2)
a = find("98 % of people fail.", 1810); two = find("2 % who are successful,", a[0]["t"]); e = find("no matter what.", two[0]["t"]); t0 = S(a)
add(dict(name=nm("L9_98pct_Be2pct"), type="dots", start=t0, dur=E(e, 2) - t0, label="fail. Be the 2%.", tNum=0.0, tGrid=0.0,
         tTwo=rel(two, t0), tLabel=rel(two, t0)), "98% of people fail. If you want to be a part of the 2% who are successful, you have to be overly disciplined", 2)

# ================= OUTRO
a = find("first link in the description also", 1830); e = find("adios.", a[0]["t"]); t0 = S(a)
add(dict(name=nm("CTA_Outro"), type="cta", start=t0, dur=E(e, 0) - t0, l1="Work with me 1-on-1", l2="First link in the description"),
    "if you want to work with me directly one-on-one first link in the description", 3)

# Revision 3 cues
exec(open(D + "../py/cues_rev3.py", encoding="utf-8").read())
