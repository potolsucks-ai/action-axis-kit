"""body_spec.py -> data/body_spec.json for ae/build_body.jsx.
Cue sheet of the body animations; every time is a spoken-phrase anchor resolved against data/body_words.json
(forced-aligned words ON THE EDIT, sequence Cashflow). at("phrase") = start of the first match after the previous anchor."""
import json, re, sys
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
W = [w for w in json.load(open(D + "body_words.json", encoding="utf-8")) if w["s"] is not None]
# body_words.json was aligned on the v3 edit (keep_v3.json); map its times onto the current keep.json via source time
KO, KN = json.load(open(D + "keep_v3.json")), json.load(open(D + "keep.json"))
def remap(t):
    f = t * 60
    for o in KO["items"]:
        if o["edit_in"] <= f < o["edit_in"] + o["frames"]:
            src = o["src_in"] + f - o["edit_in"]
            for q in KN["items"]:
                if q["clip"] == o["clip"] and q["src_in"] <= src < q["src_out"]: return (q["edit_in"] + src - q["src_in"]) / 60
            return None
    return t
for w in W: w["s"] = remap(w["s"])
W = [w for w in W if w["s"] is not None]
END = KN["total_frames"] / 60
def n(t): return re.sub(r"[^a-z0-9]", "", t.lower())
TOK = [n(w["w"]) for w in W]
CUR = [0]      # search cursor (word index): cues are written in timeline order
MISS = []
def find(phrase, frm=None):
    p = [n(x) for x in phrase.split() if n(x)]
    i0 = CUR[0] if frm is None else frm
    for i in range(i0, len(W) - len(p) + 1):
        if TOK[i:i + len(p)] == p: return i
    MISS.append(phrase); return None
def at(phrase, move=True):
    i = find(phrase)
    if i is None: return -1.0
    if move: CUR[0] = i
    return W[i]["s"]
def words(phrase):   # (text as spoken, word start times)
    i = find(phrase)
    if i is None: return [phrase, [0.0]]
    k = len([x for x in phrase.split() if n(x)])
    CUR[0] = i
    return [" ".join(W[j]["w"] for j in range(i, i + k)), [W[j]["s"] for j in range(i, i + k)]]
def until(phrase):   # end time = start of phrase (does not move the cursor)
    t = at(phrase, move=False); return t - 0.02

S = []
HOLD = {"metric": 4.0, "stat": 3.5, "list": 3.5, "calc": 4.0, "line": 1.0, "chapter": 0, "recap": 0, "end": 0}   # overlays leave this long after their last build
def times(v):
    if isinstance(v, bool): return []
    if isinstance(v, (int, float)): return [v]
    if isinstance(v, list): return [x for e in v for x in times(e)]
    if isinstance(v, dict): return [x for k, e in v.items() if k not in ("dur", "n", "size") for x in times(e)]
    return []
def cue(d, end):
    if HOLD[d["type"]]:
        tt = times(d); tt.remove(d["t0"])
        if d["type"] != "line" and tt and min(tt) - d["t0"] > 3.0: d["t0"] = min(tt) - 0.3   # no empty card waiting for its first build
        end = min(end, max(times(d)) + HOLD[d["type"]])
    if d["type"] == "chapter": end = min(end, d["t0"] + 3.2)
    if S and S[-1]["t0"] + S[-1]["dur"] > d["t0"] - 0.017: S[-1]["dur"] = round(d["t0"] - 0.017 - S[-1]["t0"], 3)
    d["dur"] = round(end - d["t0"], 3); d["t0"] = round(d["t0"], 3); S.append(d)

# ---------------------------------------------------------------- Reason 1: cash conversion cycle
t = at("Reason number one") - 0.05
cue(dict(id="BODY_01_R1_CHAPTER", type="chapter", t0=t, n=1, icon="cycle", title="Cash conversion cycle"), until("The number of days that it takes"))
t = at("The number of days that it takes")
cue(dict(id="BODY_02_R1_DEF", type="metric", t0=t, kicker="Cash conversion cycle", title="Days for $1 of revenue\nto become cash", tTitle=t,
         pill="Worse the faster you grow", pillColor="neg", tPill=at("the faster you grow")), until("Craziest example"))
t = at("about 16 months") - 0.25
cue(dict(id="BODY_03_R1_16MO", type="stat", t0=t, kicker="Construction client", big="16 months", tBig=at("16 months"), sub="to build and deliver"), until("They would collect"))
t = at("was over 180") - 0.2
cue(dict(id="BODY_04_R1_180D", type="stat", t0=t, kicker="Their cash conversion cycle", big="180+ days", tBig=at("180 days"), color="neg",
         sub="to turn profit into cash"), until("There's a simple way"))
t0 = at("Your timeline starts")
r1, r2 = at("30-day process"), at("another 30 days")
s60 = at("now at 60 days")
r3 = at("net 45"); s15 = at("15-day cycle"); r4 = at("equated to 10"); s5 = at("five-day cash cycle")
cue(dict(id="BODY_05_R1_TIMELINE", type="calc", t0=t0, kicker="Cash cycle, day 0 = signed deal", rows=[
    ["Days in WIP", "+30 days", r1], ["Days to get paid", "+30 days", r2], ["Net-45 vendor terms", "\u221245 days", r3, "acc"], ["Deposit up front", "\u221210 days", r4, "acc"]],
    result=dict(label="Cash cycle", steps=[["60 days", s60, "neg"], ["15 days", s15], ["5 days", s5]]),
    note="Shorter is better", tNote=at("as short as possible")), until("So as you're trying to figure this out"))
t = at("two numbers that I want you to watch")
cue(dict(id="BODY_06_R1_NUMBERS", type="list", t0=t, kicker="Two numbers to watch", items=[
    ["Cash conversion\ncycle days", at("cash conversion cycle days")], ["Working capital\nto revenue ratio", at("working capital to revenue ratio")]]), until("So if we take all these numbers"))
t = at("400,000 in accounts receivable") - 0.3
ar, inv, pay, nwc = at("400,000 in accounts receivable"), at("100,000 in inventory"), at("50,000 in payables"), at("450,000 net working capital")
cue(dict(id="BODY_07_R1_WORKCAP", type="calc", t0=t, kicker="Working capital to revenue", rows=[
    ["Accounts receivable", "$400K", ar], ["Inventory", "+$100K", inv], ["Payables", "\u2212$50K", pay, "acc"]],
    result=dict(label="Working capital", steps=[["$450K", nwc]]),
    note="\u2248 10% of revenue", tNote=at("roughly 10%")), until("This is the actual target"))
t = at("This is the actual target")
cue(dict(id="BODY_08_R1_TARGET", type="metric", t0=t, kicker="The target", title="Stay at or under\n10% of revenue", tTitle=t,
         sub="Most banks lend about 10% of\nannual sales as a working capital line", tSub=at("a lot of them will go off"),
         pill="Finance it through a bank", tPill=at("through a bank instead")), until("If you had a major cash cycle problem"))
t = at("the first thing that I would focus on fixing")
cue(dict(id="BODY_09_R1_FIX", type="list", t0=t, kicker="First thing to fix", title="Your collections process", tTitle=at("your collections process"), items=[
    ["Fix your terms", at("fix your terms")], ["Get paid on time", at("get paid on time")], ["Don't mess around\nwith collecting cash", at("don't mess around")]]),
    until("The second most common cause"))
# ---------------------------------------------------------------- Reason 2: seasonality
t = at("The second most common cause") - 0.05
cue(dict(id="BODY_10_R2_CHAPTER", type="chapter", t0=t, n=2, icon="wave", title="Seasonality"), until("So with seasonality"))
t = at("sold scuba diving equipment") - 1.2
cue(dict(id="BODY_11_R2_SCUBA", type="stat", t0=t, kicker="Scuba diving retailer", big="60%", tBig=at("60% of their revenue"), sub="of revenue in one single month",
         pill="70% of the year in one quarter", tPill=at("70% of the year")), until("This is because most people"))
t = at("non seasonal business") - 0.4
cue(dict(id="BODY_12_R2_HUMPS", type="list", t0=t, kicker="Cash flow humps per year", items=[
    ["Non-seasonal: 4 or more", at("non seasonal business")], ["Dual seasonality: 2", at("dual seasonality")], ["Single seasonality: 1", at("single seasonality")]], lastNeg=True),
    until("So this number that I'm going to tell you"))
t = at("So this number that I'm going to tell you")
cue(dict(id="BODY_13_R2_METRIC", type="metric", t0=t, title="Max cash flow dip", tTitle=at("max cash flow dip"),
         sub="Cash you burn from your\nhigh point to your low point", tSub=at("how much cash you're going to burn")), until("So let's talk about how to calculate"))
t = at("So let's talk about how to calculate")
oh, mo, s400, inv, s14 = at("$50,000 of monthly overhead"), at("eight months and that"), at("$400,000 to finance"), at("million dollars of inventory"), at("1.4 million")
cue(dict(id="BODY_14_R2_DIP", type="calc", t0=t, kicker="Max cash flow dip", rows=[
    ["Monthly overhead", "$50K", oh], ["Slow-season months", "\u00d7 8", mo], ["Inventory build-up", "+$1M", inv]],
    result=dict(label="Cash flow dip", steps=[["$400K", s400, "neg"], ["$1.4M", s14, "neg"]])), until("And there's really only a couple of ways"))
t = at("there's really only a couple of ways")
cue(dict(id="BODY_15_R2_FINANCE", type="list", t0=t, kicker="Ways to finance the dip", items=[
    ["Sales offset", at("sales offset")], ["Payables financing", at("also use payables")], ["Variable costs", at("fixed costs to variable costs")],
    ["Cash or a bank partner", at("held in cash on the balance sheet")]]), until("And if I was running a seasonal business"))
t = at("if I was running a seasonal business")
cue(dict(id="BODY_16_R2_PLAYBOOK", type="list", t0=t, kicker="If I ran a seasonal business", items=[
    ["More variable costs", at("more variable cost structure")], ["Year-round offers", at("tax planning during")], ["Surge staffing", at("surge staffing")],
    ["A strong balance sheet", at("strong enough to deal")]]), until("So number three"))
# ---------------------------------------------------------------- Reason 3: CapEx
t = at("So number three") - 0.05
cue(dict(id="BODY_17_R3_CHAPTER", type="chapter", t0=t, n=3, icon="truck", title="CapEx"), until("and capital expenditures"))
t = at("and capital expenditures")
cue(dict(id="BODY_18_R3_DEF", type="metric", t0=t, kicker="Capital expenditures", title="Spend that hits the\nbalance sheet, not the P&L", tTitle=at("goes to the balance sheet"),
         pill="Sneaks up on founders", pillColor="neg", tPill=at("sneaks up on a lot of founders")), until("As an example"))
t = at("it looked like the company would be very profitable") - 0.3
cue(dict(id="BODY_19_R3_DUMPSTER", type="calc", t0=t, kicker="Dumpster rental forecast", rows=[
    ["On paper", "Very profitable", at("very profitable"), "acc"], ["Free cash flow", "$0", at("a single dollar of free cash flow"), "neg"]],
    result=dict(label="For at least", steps=[["5 years", at("five years"), "neg"]])), until("This can be a really sneaky"))
t = at("The number that you want to watch here is your free cash flow")
cue(dict(id="BODY_20_R3_METRIC", type="metric", t0=t, title="Free cash flow", tTitle=at("free cash flow"),
         sub="Cash flow from operations\n\u2212 capital expenditures", tSub=at("subtract your capital expenditures"),
         pill="Pay for CapEx out of profit", tPill=at("paying for your capital expenditures")), until("And the reason that you want to do that"))
# ---------------------------------------------------------------- Reason 4: revenue durability
t = at("Next factor") - 0.05
cue(dict(id="BODY_21_R4_CHAPTER", type="chapter", t0=t, n=4, icon="shield", title="Revenue durability"), until("So basically what we're talking about"))
t = at("So basically what we're talking about")
cue(dict(id="BODY_22_R4_DEF", type="metric", t0=t, kicker="Revenue durability", title="How sticky is\nyour revenue?", tTitle=at("how sticky is your revenue")),
    until("As an example, let's think about a roofing"))
t = at("15 to maybe 30 years") - 1.0
cue(dict(id="BODY_23_R4_ROOFING", type="stat", t0=t, kicker="Roofing company", big="15\u201330 yrs", tBig=at("15 to maybe 30 years"), sub="between purchases from\nthe same customer"),
    until("So it's very difficult"))
t = at("But even if you do have recurring revenue")
cue(dict(id="BODY_24_R4_DISCRETION", type="list", t0=t, kicker="Recurring isn't always durable", items=[
    ["Accounting & legal:\nmandatory", at("legal or accounting services")], ["Marketing:\ndiscretionary", at("Whereas marketing")]], lastNeg=True),
    until("So anything that your customer"))
a = words("anything that your customer can easily choose to cut"); b = words("is going to be less durable")
cue(dict(id="BODY_25_R4_LINE", type="line", t0=a[1][0] - 0.1, lines=[[a[0], a[1]], [b[0], b[1], [4, 6]]]), until("number that you really want to watch"))
t = at("number that you really want to watch")
cue(dict(id="BODY_26_R4_METRIC", type="metric", t0=t, title="Operating leverage", tTitle=at("operating leverage"),
         sub="Fixed costs \u00f7 total costs", tSub=at("total amount of fixed costs"),
         pill="High = more cash risk", pillColor="neg", tPill=at("high risk")), until("If you move to a model"))
# ---------------------------------------------------------------- Reason 5: debt service
t = at("last but not least") - 0.25
cue(dict(id="BODY_27_R5_CHAPTER", type="chapter", t0=t, n=5, icon="bank", title="Debt service"), until("This is actually the most common"))
a = words("the debt service ends up being"); b = words("the straw that broke the camel's back")
cue(dict(id="BODY_28_R5_STRAW", type="line", t0=a[1][0] - 0.1, lines=[[a[0], a[1]], [b[0], b[1], [1, 7]]]), until("This is super common"))
t = at("you can picture this all stacked together")
cue(dict(id="BODY_29_R5_STACK", type="list", t0=t, kicker="All stacked together", items=[
    ["Seasonal + long\ncash cycle", at("may be seasonal")], ["Buying equipment\nas you grow", at("equipment as you grow")],
    ["$30K fixed debt\nservice every month", at("fixed debt service every month")]], lastNeg=True), until("If this is you"))
t = at("The number to watch here is your debt service")
cue(dict(id="BODY_30_R5_METRIC", type="metric", t0=t, title="Debt service\ncoverage ratio", tTitle=at("debt service coverage ratio"),
         pill="DSCR", tPill=at("or DSCR"), sub="EBITDA ÷ debt service\n(principal + interest)", tSub=at("take your EBITDA")), until("And the interesting thing here"))
t = at("most banks doing an underwriting")
cue(dict(id="BODY_31_R5_TARGETS", type="calc", t0=t, kicker="DSCR", rows=[
    ["Banks tolerate", "1.25\u20131.5\u00d7", at("one and a quarter")], ["I recommend", "2\u20133\u00d7", at("two times to even three times"), "acc"],
    ["Debt service", "$30K / mo", at("30 grand a month")]],
    result=dict(label="Cash flow", steps=[["\u2265 $60K / mo", at("60k a month")]])), until("If I was going to fix one thing"))
a = words("switching from a growth mindset to a margin mindset")
cue(dict(id="BODY_32_R5_MINDSET", type="line", t0=a[1][0] - 0.1, lines=[[a[0], a[1], [7, 9]]]), until("Don't fall into the trap"))
a = words("Growth is expensive. It's hard. It's not guaranteed.")
cue(dict(id="BODY_33_R5_GROWTH", type="line", t0=a[1][0] - 0.1, lines=[[a[0], a[1], [0, 3]]]), until("And you may end up"))
t = at("I would recommend that you take the revenue")
cue(dict(id="BODY_34_R5_PLAN", type="list", t0=t, kicker="Instead", items=[
    ["Squeeze the revenue\nyou already have", at("squeeze every dollar")], ["Crush the debt balance", at("pay down your debt")],
    ["Then grow without\nthe debt burden", at("eventually you can operate")]]), until("are the five reasons that a profitable") - 0.4)
# ---------------------------------------------------------------- recap + end
tR = at("are the five reasons that a profitable") - 0.4
a = words("five reasons that a profitable business can still run out of cash")
tw = [a[1][0], a[1][1]] + a[1][3:]
cue(dict(id="BODY_35_RECAP", type="recap", t0=tR, title="5 reasons a profitable business\ncan still run out of cash", titleWords=tw),
    until("If you want to know where"))
t = at("If you want to know where")
cue(dict(id="BODY_36_END", type="end", t0=t, l1="NEXT: THE 8 LEVELS OF BUSINESS", l2="Where your business stands and what it's worth"), END)

bad = [s for s in S if s["dur"] <= 0.3 or s["t0"] < 0]
for i in range(1, len(S)):
    if S[i]["t0"] < S[i - 1]["t0"] + S[i - 1]["dur"] - 0.01: bad.append({"overlap": S[i - 1]["id"] + " / " + S[i]["id"]})
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(S), "cues;", "MISSING:", MISS, "BAD:", [b.get("id", b) for b in bad])
for s in S: print(f"{s['t0']:8.2f} +{s['dur']:6.2f}  {s['id']}")

# ---------------------------------------------------------------- 2026-10-16 user note: "70% full screen animation, 30% card"
FULL = {"BODY_02_R1_DEF", "BODY_03_R1_16MO", "BODY_04_R1_180D", "BODY_05_R1_TIMELINE", "BODY_06_R1_NUMBERS", "BODY_07_R1_WORKCAP", "BODY_08_R1_TARGET",
        "BODY_11_R2_SCUBA", "BODY_12_R2_HUMPS", "BODY_13_R2_METRIC", "BODY_14_R2_DIP", "BODY_15_R2_FINANCE", "BODY_18_R3_DEF", "BODY_19_R3_DUMPSTER",
        "BODY_20_R3_METRIC", "BODY_23_R4_ROOFING", "BODY_26_R4_METRIC", "BODY_29_R5_STACK", "BODY_30_R5_METRIC", "BODY_31_R5_TARGETS"}
PIP_MIN = 7.0   # full-screen scenes longer than this keep the host in a facecam PiP
for s in S:
    if s["id"] in FULL: s["full"] = True; s["pip"] = s["dur"] > PIP_MIN
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
H = [dict(id="HOOK_02_PROFIT", type="bars", full=True, pip=False, t0=3.40, dur=5.00),
     dict(id="HOOK_06_PNL", type="calc", full=True, pip=True, t0=29.30, dur=13.45, kicker="Profit & Loss \u00b7 full year",
          rows=[["Revenue", "$4,500,000", 29.80], ["Expenses", "\u2212$4,100,000", 30.05]],
          result=dict(label="Net income", steps=[["+$400,000", 31.62], ["\u2212$120,000", 32.78, "neg"], ["+$400,000", 41.70]]),
          notes=[["Fix this first", 34.50, 37.62, "neg"], ["Cash can still run out", 40.00, 0, "deep"]])]
json.dump(H, open(D + "hook_full_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
nf = sum(1 for s in S if s.get("full") or s["type"] in ("chapter", "recap")) + 3 + len(H)
print(f"full-screen {nf} / {len(S) + 8} = {100 * nf / (len(S) + 8):.0f}%  (pip: {[s['id'] for s in S if s.get('pip')]})")

# ---------------------------------------------------------------- 2026-10-16: sequence is 25 fps; the placed clips (Premiere snapped them) are the master timing
# NOW = timeline25.json (user's current timeline), REF = timeline25_ref.json (the edit all word times above are measured on);
# t0 / dur are in REF time (internal timing of the comp), t0now = where the comp starts NOW (facecam re-cut, follows ripple trims)
TL = json.load(open(D + "timeline25.json"))
try: REF = json.load(open(D + "timeline25_ref.json"))
except FileNotFoundError: REF = TL
RM = {(c, round(i, 3)): s for c, s, e, i in REF["aroll"]}
def to_ref(t):
    best = None
    for c, s, e, i in TL["aroll"]:
        if s <= t + 1e-6: best = (c, s, i)
        else: break
    if not best: return t
    k = (best[0], round(best[2], 3))
    return RM[k] + (t - best[1]) if k in RM else t
PL, LASTZ = {}, {}
for c in TL["comps"]:
    inp = c[4] if len(c) > 4 else 0.0; zero = c[1] - inp
    if c[0] not in PL: PL[c[0]] = [zero, 0.0]
    PL[c[0]][1] = max(PL[c[0]][1], c[2] - zero)
    if c[2] >= LASTZ.get(c[0], (-1, 0))[0]: LASTZ[c[0]] = (c[2], zero)
try: GAPS = json.load(open(D + "close_gaps.json"))   # py/close_gaps.py: stretch graphics to touch the next one
except FileNotFoundError: GAPS = {}
for g, v in GAPS.items():
    if g not in PL: continue
    end_now = v.get("end", PL[g][0] + PL[g][1])   # exact overrides (earlier or later)
    if "start" in v: PL[g][0] = v["start"]
    PL[g][1] = end_now - PL[g][0]
for s in S:
    if s["id"] in PL:
        zn, d = PL[s["id"]]; s["t0now"] = round(zn, 3); s["t0"] = round(to_ref(zn), 3); s["dur"] = round(d, 3)
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump([], open(D + "hook_full_spec.json", "w", encoding="utf-8"))   # HOOK_02 / HOOK_06 moved to ae/build_hook2.jsx
print("timing from timeline25:", sum(1 for s in S if s["id"] in PL), "of", len(S))

# ---------------------------------------------------------------- 2026-10-16 user: 1:13 / 1:31 / 4:14 / 5:22 were "only text" -> practical visuals (ae/viz_lib.jsx). REF seconds.
VIZ = {
    "BODY_03_R1_16MO": dict(type="months16", kicker="Construction client", sub="to build and deliver", tFill0=71.23, tFill1=72.40, tDeliver=72.98, tSub=72.55),
    "BODY_04_R1_180D": dict(type="ring180", kicker="Their cash conversion cycle", sub="to turn profit into cash", tRing0=90.47, tWait=92.64, tSub=93.87),
    "BODY_08_R1_TARGET": dict(type="gauge10", kicker="The target", title="Stay at or under 10% of revenue", tTitle=235.65, tNeedle=239.73,
                              tBank=242.92, t10=250.45, tFinance=256.78, tOwn=259.87),
    "BODY_11_R2_SCUBA": dict(type="bars60", kicker="Scuba diving retailer", tBig=320.47, tSub=321.27, tPill=322.92, pill="70% of the year in one quarter"),
}
for s in S:
    if s["id"] in VIZ:
        keep = {k: s[k] for k in ("id", "t0", "dur", "t0now", "full", "pip") if k in s}
        s.clear(); s.update(keep); s.update(VIZ[s["id"]]); s["viz"] = True
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("viz cues:", [s["id"] + ":" + s["type"] for s in S if s.get("viz")])

# ---------------------------------------------------------------- 2026-10-16: the other 7 text-only scenes -> practical visuals (ae/viz2_lib.jsx). REF seconds.
VIZ2 = {
    "BODY_02_R1_DEF": dict(type="flow02", kicker="Cash conversion cycle", title="Days for $1 of revenue to become cash", tTitle=55.04,
                           tCoin0=56.61, tCoin1=59.44, tCycle=60.65, tGrow=62.27, tPill=63.44, pill="Worse the faster you grow"),
    "BODY_13_R2_METRIC": dict(type="dip13", title="Max cash flow dip", tTitle=385.72, tLine0=389.08, tLine1=395.25, tHigh=390.04, tPeak=390.66,
                              tSlow=394.96, tDip=396.55, tLow=398.92),
    "BODY_18_R3_DEF": dict(type="capex18", kicker="Capital expenditures", title="Spend that hits the balance sheet, not the P&L", tTitle=534.26,
                           tBS=534.74, tPNL=535.90, tPill=536.67, pill="Sneaks up on founders"),
    "BODY_20_R3_METRIC": dict(type="fcf20", title="Free cash flow", tTitle=590.44, tOCF=593.09, tCap=595.06, tFCF=596.31, tPill=599.51, pill="Pay for CapEx out of profit"),
    "BODY_23_R4_ROOFING": dict(type="years23", kicker="Roofing company", tOnce=640.06, tBig=640.60, t30=642.02),
    "BODY_26_R4_METRIC": dict(type="lever26", title="Operating leverage", tTitle=694.67, tSub=696.62, tAll=700.20, tRisk=702.51, tPill=702.83, pill="High = more cash risk"),
    "BODY_30_R5_METRIC": dict(type="dscr30", tTitle=769.04, tAcr=770.92, tEbitda=774.75, tDivide=775.22, tDebt=776.04, tPrin=777.13, tInt=777.57),
}
for s in S:
    if s["id"] in VIZ2:
        keep = {k: s[k] for k in ("id", "t0", "dur", "t0now", "full", "pip") if k in s}
        s.clear(); s.update(keep); s.update(VIZ2[s["id"]]); s["viz"] = True
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("viz cues:", len([s for s in S if s.get("viz")]))

# ---------------------------------------------------------------- 2026-10-16 user: "00:01:40:24 we need an animation from here" -> BODY_05 starts at 1:40:24 (NOW; set in
# data/close_gaps.json as a start override) and becomes one continuous cash-cycle timeline (ae/viz2_lib.jsx cycle05). REF seconds.
VIZ3 = {"BODY_05_R1_TIMELINE": dict(type="cycle05", tTitle=101.12, tPin=103.75, tContract=108.06, tWip0=110.67, tWip1=113.86, tWipLabel=119.80, tWip30=122.55,
        tPaid0=128.77, tPaid1=131.18, tPaid30=134.52, t60=138.80, tRewind=141.53, tVendor=147.88, t45=150.39, t15=154.78, t10=168.98, t5=170.79,
        tShort=175.25, tNeg=177.98)}
for s in S:
    if s["id"] in VIZ3:
        keep = {k: s[k] for k in ("id", "t0", "dur", "t0now", "full", "pip") if k in s}
        s.clear(); s.update(keep); s.update(VIZ3[s["id"]]); s["viz"] = True; s["full"] = True; s["pip"] = True
json.dump(S, open(D + "body_spec.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("BODY_05:", [(s["t0"], s["t0now"], s["dur"]) for s in S if s["id"] == "BODY_05_R1_TIMELINE"])
