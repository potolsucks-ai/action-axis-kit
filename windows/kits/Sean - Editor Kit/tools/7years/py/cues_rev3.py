# ================= REVISION 3 (user 2026-10-18: "we need more animations, many times he is just talking with no animations")
# Exec'd at the end of cues.py. Fills every stretch of plain talking > ~12 s outside the screen-share demos.
# gfx.py renumbers all cues in time order.
def over(base, typ, anchor, end_phrase, after, line="", **kw):   # practical overlay on the A-roll (V3)
    a = find(anchor, after); e = find(end_phrase, a[0]["t"] - 0.01); t0 = S(a)
    q = dict(name=nm(base), type=typ, start=t0, dur=E(e, 8) - t0)
    for k, v in kw.items(): q[k] = v(t0) if callable(v) else v
    if "text" in q and "times" not in q:
        q["times"] = text_times([w for w in EW if t0 - 0.01 <= w["t"] <= e[-1]["t"] + 0.01], q["text"].replace("\n", " "), t0)
    add(q, line or " ".join(w["w"] for w in EW if t0 - 0.01 <= w["t"] <= e[-1]["t"] + 0.01), 3)
    return q

def gauge3(base, anchor, end_phrase, after, **kw):   # overlay gauge (left third)
    return over(base, "gauge", anchor, end_phrase, after, x=380, y=600, **kw)

def resolve(q, key):   # list entries whose "t" is a phrase resolver -> seconds relative to the cue start
    q[key] = [dict(it, t=it["t"](q["start"]) if callable(it["t"]) else it["t"]) for it in q[key]]
    return q

# --- L1
caption("L1_Sub_NoConsistency", "There is no way that you can be consistent", "There is no way that you can be consistent", 50)
scene("L1_Golf_40Swings", "fan", "If you were to try playing golf", "Can you master the sport?", 58, kicker="Learning golf, 40 ways", ky=150,
      n=40, label="different ways to swing", tStart=R("40 different ways"))
over("L1_Bubble_ICT", "bubble", "people say, if you don't trade ICT,", "going to fail.", 98, who="Online", text="If you don't trade ICT,\nyou're going to fail.")
scene("L1_Curve_StickWithIt", "curve", "It doesn't matter what strategy you choose.", "to become consistent.", 105, kicker="What actually matters", ky=150,
      xLabel="time with ONE strategy", yLabel="results", label="consistency", tDraw=R("how long you stick"), drawF=50)
resolve(scene("L1_Cycle_Switching", "cycle", "they try one strategy and then it didn't work.", "into the next strategy.", 112, kicker="The switching loop", ky=130,
              center="repeat", nodes=[dict(text="Try a strategy", t=R("try one strategy")), dict(text="It doesn't work", t=R("didn't work.")),
                                      dict(text="Switch", t=R("next strategy."))]), "nodes")
caption("L1_Sub_DontJump", "Don't jump to the next system", "Don't jump to the next system.", 128)

# --- L2
over("L2_Bubble_TryTrading", "bubble", "I want to try trading because I want to know if it's good for me,", "good for me,", 432, who="On a call",
     text="I want to try trading,\nto know if it's good for me.")
scene("L2_Expectation_Reality", "expect", "Every single time that I've had somebody", "No one ever is.", 438, kicker="Just trying it", ky=150,
      tA=R("in their eyes,"), tB=R("not going to be successful right away."), drawF=60)
gauge3("L2_Gauge_Commitment", "What they meant was that they didn't want to fully commit.", "then I'll be happy.", 458,
       value=20, max=100, post="%", label="Commitment", lo="a shot", hi="all in", tV=R("give it a shot."))
gauge3("L2_Gauge_FullPort", "Instead, he just jumped straight in", "his way into failure.", 488,
       value=100, max=100, post="%", label="of his account in", lo="0", hi="100", tV=R("full ported"))
over("L2_Bubble_ITried", "bubble", "Then he ended up coming back to me", "it didn't work.", 495, who="Him, later", text="I tried,\nit didn't work.")
scene("L2_Gauge_Fastball", "gauge", "That is like saying that you wanted to go play baseball", "fastball at them.", 508, kicker="\"Just trying\" baseball", ky=150,
      value=90, max=100, post=" mph", label="first time at bat", lo="0", hi="100", tV=R("90 mile an hour"))
caption("L2_Sub_DeepEnd", "It will throw you into the deep end", "It will throw you into the deep end", 525)
caption("L2_Sub_LoveTheGame", "Love the difficulty of the game", "love for the difficulty of the game.", 536)
scene("L2_Clock_OneHour", "clock", "I have made hundreds of thousands of dollars", "didn't happen right away.", 552, kicker="My trading day", ky=150,
      big="1 hour", sub="a day, on my computer", note="freedom for the rest of my life", tArc=R("one hour a day"), tNote=R("freedom"), hours=1, startHour=14)
scene("L2_Curve_Devoted", "curve", "I was devoted and I loved the craft", "as time went on.", 576, kicker="Devoted to the craft", ky=150,
      xLabel="time", yLabel="skill", label="it compounds", tDraw=0.3, drawF=110)
scene("L2_Habit_EveryDay", "habit", "And when you put your effort towards it every single day,", "better over time.", 590, kicker="Effort, every single day", ky=170,
      n=28, cols=7, mode="fill", tStart=R("every single day,"), tEnd=R("over time."), label="you get better over time", tLabel=R("better over time."))

# --- L3
over("L3_Bubble_CopyMe", "bubble", "you copy me forever and you'll just be rich.", "just be rich.", 634, who="Signal seller", text="Copy me forever\nand you'll just be rich.")
over("L3_PriceTag_20k", "pricetag", "People are actually charging $20 ,000", "never going to work.", 643, price="$20,000", count=20000, pre="$",
     label="just to copy\nsomeone's trades", tPrice=R("$20 ,000"))
resolve(scene("L3_Phone_Signals", "phone", "instead he went out and got trading signals", "trades every day.", 655, kicker="My friend's phone", ky=130,
              notes=[dict(text="BUY  NQ  @ 18,250", t=R("trading signals")), dict(text="Payment  -$5,000", t=R("$5 ,000 a month without")),
                     dict(text="SELL  ES  @ 5,120", t=R("every single month")), dict(text="BUY  GC  @ 2,410", t=R("copying someone else's"))],
              side="-$5,000", sideCount=5000, sidePre="-$", sideSub="every single month", tSide=R("$5 ,000 a month every"), sideColor="off"), "notes")
caption("L3_Sub_50Grand", "I've paid over 50 grand into my own education", "I've paid, you know, over 50 grand into my own education.", 678)
scene("L3_Balance_Friend20k", "balance", "my friend that tried that wasted 20 grand,", "on top of it", 685, kicker="My friend, on signals", ky=170,
      label="-$20,000", to=20000, sub="copying someone else's trades", zeroLabel="start", tDraw=0.0, drawF=60)
resolve(scene("L3_Phone_FlashyFeed", "phone", "And the majority of the people that you see on social media", "you possibly can see.", 706, kicker="What they post", ky=130,
              notes=[dict(text="Join my coaching", t=R("some type of coaching,")), dict(text="New Lambo", t=R("Lambos,")), dict(text="McLaren weekend", t=R("McLarens,")),
                     dict(text="Trading from the beach", t=R("on vacations"))],
              side="Lifestyle", sideSize=110, sideSub="not trading results", tSide=R("flashy they can be,")), "notes")
scene("L3_Flow_FundLifestyle", "flow", "That way you can invest into them", "fund their lifestyle.", 730, kicker="Where your money goes", ky=150,
      fromLabel="Your money", toLabel="Their lifestyle", fromIcon="person", toIcon="car", tFlow=R("invest into them"))
resolve(scene("L3_List_DontTrade", "list", "A lot of people that you are actually working with", "when you join them.", 736, title="What many \"mentors\" don't do",
              titleTimes=[0.0] * 6, tsize=60, x0=620,
              items=[dict(text="Actually trade", t=R("don't trade."), mark="cross"), dict(text="Do what they advertise", t=R("advertise"), mark="cross"),
                     dict(text="Work with you 1-on-1", t=R("one -on -one when"), mark="cross")]), "items")
resolve(scene("L3_Icons_NotFlashy", "icons", "The one thing that you guys see from me", "successful as a trader.", 752, kicker="What I show you", ky=170,
              items=[dict(icon="car", text="No Lambos", t=R("Lamborghinis.")), dict(icon="house", text="No mansions", t=R("multimillion dollar houses.")),
                     dict(icon="chart", text="Your results", t=R("successful as a trader."))]), "items")
caption("L3_Sub_NotFlashy", "Find somebody who is not flashy", "find somebody who is not flashy,", 765)
caption("L3_Sub_ShowingMoney", "Make sure they're actually showing you the money", "make sure that they're actually showing you the money.", 886)
resolve(scene("L3_List_HowICoach", "list", "I coach people one -on -one every single day.", "real world for trading.", 890, title="How I coach", titleTimes=[0.0] * 3,
              tsize=64, x0=620, items=[dict(text="1-on-1, every single day", t=R("one -on -one every"), mark="check"), dict(text="Every payout shown", t=R("payouts"), mark="check"),
                                       dict(text="Every trade shown", t=R("every trade."), mark="check"), dict(text="Everything live", t=R("everything live."), mark="check")]), "items")

# --- L4
scene("L4_Gauge_Attachment", "gauge", "so the one thing that you have to understand going into trading", "not to lose any money", 985, kicker="The real problem", ky=150,
      value=95, max=100, post="%", label="attachment to money", lo="healthy", hi="blow-ups", tV=R("attachment to money is the reason"))
scene("L4_Curve_Process", "curve", "if you understand that everything is a process", "much better trader.", 1036, kicker="Enjoy the process", ky=150,
      xLabel="the process", yLabel="you as a trader", label="the best trader possible", tDraw=0.3, drawF=150)
caption("L4_Sub_Journey", "Focus on the journey, not the destination", "you need to focus so much on the journey and not on the destination", 1054)
resolve(scene("L4_List_NotWinsLosses", "list", "make trading not about either of them", "best version of yourself as a trader", 1060, title="What trading is about",
              titleTimes=[0.0] * 4, tsize=64, x0=620,
              items=[dict(text="The wins", t=R("not about wins"), mark="cross"), dict(text="The losses", t=R("not about losses"), mark="cross"),
                     dict(text="The best version of you", t=R("best version"), mark="check")]), "items")

# --- L5
over("L5_Spark_StudentUp", "spark", "They had joined my program", "very successful very quickly.", 1085, kicker="Student account", label="growing fast", tDraw=0.2, drawF=70)
scene("L5_Risk_SizedUp", "riskbar", "they sized up aggressively", "as much money as possible.", 1090, kicker="He sized up", ky=170,
      pct=25, zoom=1, account="his account", riskLabel="on one trade", note="trying to make as much as possible", tRisk=R("sized up aggressively"), tNote=R("as much money"))
scene("L5_Week_Inauguration", "week", "so when the transition happened from Joe Biden to Donald Trump,", "the exact time.", 1100, kicker="Inauguration week", ky=170,
      pin="Inauguration", pinDay=0, tPin=R("inauguration"), tBar=R("money in the market"), barLabel="his money in the market")
gauge3("L5_Gauge_Confidence", "he was getting really confident", "he upped his size.", 1112,
       value=95, max=100, post="%", label="Confidence", lo="low", hi="high", tV=R("really confident"))
resolve(scene("L5_Shocks_Events", "shocks", "Because at any point in time, anything can break out.", "can change the market.", 1158, kicker="The market doesn't care", ky=150,
              events=[dict(text="Breaking news", t=R("anything can break out.")), dict(text="War", t=R("war can")), dict(text="Tweet", t=R("tweet can"))]), "events")
scene("L5_Chart_ElonTweet", "chart", "I've seen Elon Musk put one tweet out", "different direction.", 1166, kicker="One tweet, Tesla", tDraw=0.0, drawF=40,
      tTweet=R("one tweet"), tDrop=R("all of a sudden"), tLabel=R("3000 points"), label="3,000 pts", points=3000, pre="", post=" pts", tweet="1 tweet")
scene("L5_Risk_KnowYourRisk", "riskbar", "The way to fix this is that you need to understand your risk", "sized appropriately.", 1184, kicker="The fix", ky=170,
      pct=1, zoom=6, account="your account", riskLabel="the risk you accept up front", note="sized appropriately, every trade",
      tRisk=R("understand your risk"), tNote=R("sized appropriately, no matter"))
scene("L5_Stop_NormalPrice", "stop", "And when that loss happened,", "at a normal price.", 1200, kicker="With his risk accepted", ky=150,
      tDraw=0.2, tStop=R("stopped out"), stopText="stopped out at a normal price", ghostText="no stop: -5,000 pts")
caption("L5_Sub_NoClue", "Do not imagine that you know where the market's going", "Do not imagine that you know where the market's going to go", 1230)

# --- L6
scene("L6_Pie_AllIn", "pie", "I put thousands of dollars into every single position.", "over and over again.", 1250, kicker="My first 2 years", ky=150,
      pct=100, tFill=R("full port every trade."), big="ALL IN", sub="whole portfolio, every trade", tBig=R("going all in."))
caption("L6_Sub_37kOwnMoney", "$37,000 of my own blood, sweat, and tears", "$37 ,000 of my own blood, sweat, and tears", 1274)
caption("L6_Sub_AsMuchAsPossible", "I was trying to make as much money as possible", "I was trying to make as much money as possible.", 1286)
resolve(scene("L6_Phone_SocialMedia", "phone", "This is what social media does to you.", "I can get there too.", 1290, kicker="What you see", ky=130,
              notes=[dict(text="+$12,480 today", t=R("clouds your entire brain")), dict(text="+$40,000 this month", t=R("$40 ,000 in the green"), good=True),
                     dict(text="Another green day", t=R("you see this"))],
              side="\"I can get there too\"", sideSize=58, sideSub="", tSide=R("I can get there too."), sideColor="off"), "notes")
scene("L6_Balance_LoseItAll", "balance", "you put thousands of dollars up", "all of your money.", 1305, kicker="Copying the highlight reel", ky=170,
      label="-100%", to=100, pre="-", sub="all of your money", zeroLabel="start", tDraw=0.0, drawF=60)
scene("L6_Spike_LuckyStreak", "spike", "You may catch a lucky streak.", "in the long term.", 1315, kicker="A lucky streak", ky=150,
      tPeak=R("20 grand, right?"), tFall=R("not continue"), peak="+$20K lucky streak", afterText="it doesn't repeat")
over("L6_Video_LinkEnd", "videocard", "I'm going to link a video at the end of the video.", "click that video at the end.", 1354, x=380, y=480,
     title="Rules, risk & A+ setups", sub="linked at the end")
resolve(scene("L6_Icons_LongTerm", "icons", "imagine a world of freedom,", "take care of your family.", 1366, kicker="What the long term looks like", ky=170,
              items=[dict(icon="sun", text="Freedom", t=R("freedom,")), dict(icon="palm", text="Retirement", t=R("retirement,")),
                     dict(icon="family", text="Your family", t=R("family."))]), "items")
scene("L6_Curve_10Years", "curve", "you need to look 10 years into the future", "so much more successful.", 1378, kicker="Look 10 years ahead", ky=150,
      xLabel="10 years", yLabel="results", label="long-term", tDraw=0.3, drawF=90)

# --- L7 (Instagram talk: Sean is on camera with his phone -> overlays only)
over("L7_Post_40to1", "post", "go 40 to one risk to reward", "$50 ,000 in one trade", 1400, x=390, y=520, big="40 : 1", label="+$50,000 in one trade", tBig=0.2)
over("L7_Post_120to1", "post", "15 to 120 to one", "scrolling on my Instagram", 1420, x=390, y=520, big="120 : 1", label="\"risk basically nothing\"", tBig=0.2,
     handle="@richtrader")
over("L7_Post_StayAway", "post", "So you have to try to stay away from what you're seeing online,", "risk to reward trades.", 1440, x=390, y=520, big="40 : 1",
     label="what you see online", tBig=0.2, stamp="stay away", tStamp=R("stay away"), handle="@lambotrader")
scene("L7_Habit_Every3Weeks", "habit", "because you're trying to catch these 40 to 1", "every 3 weeks, right?", 1480, kicker="A 40:1 winner", ky=170,
      n=15, cols=5, mode="rare", wins=[14], tStart=0.3, tEnd=R("once every 3 weeks"), tWin=R("3 weeks, right?"), label="one win every 3 weeks",
      tLabel=R("3 weeks, right?"))
caption("L7_Sub_AcceptWins", "Focus on accepting your wins", "focus so much more on accepting your wins", 1488)
resolve(scene("L7_Meters_WinRateConfidence", "meters", "What needs to happen is to have a real profitable system", "I do not want that for you.", 1512,
              kicker="A real profitable system", ky=150,
              items=[dict(text="Win rate", t=R("increase your win rate"), **{"from": 30, "to": 70}),
                     dict(text="Confidence", t=R("increase your Confidence"), **{"from": 20, "to": 85})]), "items")

# --- L8 / L9
scene("L8_Flow_CompanyMoney", "flow", "Before I lost 30 to $40 ,000", "other people's money.", 1538, kicker="Trade with a company's money", ky=150,
      fromLabel="A company's money", toLabel="Your account", fromIcon="house", toIcon="person", tFlow=R("other people's money."))
scene("L8_ROI_Game", "roi", "Remember that every single thing that you're doing in prop firms is an ROI game.", "proper accounts", 1774, kicker="Prop firms", ky=150,
      tCost=R("prop firms"), tPay=R("ROI game."), tRoi=R("risk versus your reward."), roiText="ROI", roiSub="payouts vs what you spend")
over("L9_Video_EndScreen", "videocard", "Now there's a video popping up on the screen right here.", "using my strategy", 1820, x=1540, y=470,
     title="My full trading strategy", sub="watch next")

# --- last 10-14 s gaps after trimming
caption("L2_Sub_Rewarding", "Trading is one of the most rewarding things I've ever done", "trading is one of the most rewarding things that I've ever done.", 545)
resolve(scene("L4_List_First2Years", "list", "This is because trading in the first two years,", "entire life.", 950, title="The first 2 years", titleTimes=[0.0] * 4,
              tsize=64, x0=620, items=[dict(text="Blow accounts", t=R("blow accounts."), mark="dot"), dict(text="Revenge trade", t=R("revenge trade,"), mark="dot"),
                                       dict(text="Lose thousands of dollars", t=R("lose thousands"), mark="dot"), dict(text="Your biggest mistakes", t=R("biggest mistakes"), mark="dot")]), "items")
caption("L4_Sub_LossLarger", "You're going to feel the loss significantly larger", "you're going to feel the loss significantly larger.", 1025)
caption("L6_Sub_RandomAccepted", "You haven't accepted the market is inherently random", "you haven't accepted the market is inherently random", 1325)
caption("L7_Sub_Drains", "Chasing them slowly drains the one thing you need", "chasing them slowly drains the one thing that you actually need", 1390)
caption("L7_Sub_StomachWin", "After 39 losses in a row, could you stomach that last win?", "after 39 losses in a row, you will be able to actually stomach that last win?", 1460)
