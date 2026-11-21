"""body_spec.py -> data/body_spec.json: every body graphic (after the hook) for ae/build_body.jsx. 8 Levels (Mark Edler), medium effort:
each scene = one data-driven template (level roadmap / price scale / pyramid / grid / compare / bars / flow / checklist / overlay / cta / outro).
Edit times from the A-roll as placed (data/timeline.json; PLAN=1 = dry run on the cut plan). House rules: a graphic starts on the A-roll cut
that contains its first word; a full-screen scene goes back to the host ~3 s after its last reveal; roadmap beat at every "Level N is";
lamp amber accent, red pen for negatives; no shadows; minimal text reveals. Every multiple / dollar on screen = what he says.
In "data", any string that is a cue name (key of "cues") is replaced by that cue's edit time."""
import json, os, re
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
if os.environ.get("PLAN"):
    AR = [(st / 25, (st + du) / 25, fi / 25) for fi, du, st in json.load(open(D + "keep.json"))["plan"]]
else:
    T = json.load(open(D + "timeline.json")); AR = [(a[1], a[2], a[3]) for a in T["aroll"]]
W = json.load(open(D + "words_flat.json", encoding="utf-8"))
def edit(s):
    for a, b, i in AR:
        if i - 0.02 <= s < i + (b - a): return round(a + (s - i), 3)
    return None
E = []
for w in W:
    s, e = w["s"], w["e"]
    if e - s > 0.8: s = e - 0.4   # stretched alignment (spans a pause): the word sits at the end
    t = edit(s); te = edit(max(s, e - 0.02))
    if t is not None: E.append(dict(w=w["w"], t=t, te=te if te is not None else t + 0.2))
norm = lambda s: re.sub(r"[^a-z0-9$%]", "", s.lower())
def find(phrase, frm):
    p = [norm(x) for x in phrase.split()]
    for i in range(frm, len(E) - len(p) + 1):
        if [norm(E[i + k]["w"]) for k in range(len(p))] == p: return i
    raise SystemExit("not found: " + phrase)
def cut_at(t): return max(a for a, b, i in AR if a <= t + 1e-6)
def cut_after(t): return min(b for a, b, i in AR if b >= t - 1e-6)
HOOK_END = 37.24
G, K, X, N = "lime", "check", "x", None
SC = [
 # ===== level 1 idea stage
 dict(id="B01_L1", type="level", focus=1, start="So level one is the idea stage.", end="this is you.", cues=dict(p="If you've done less"),
      data=dict(pill=["Under $10K in sales so far", "p"])),
 dict(id="B02_L1_SOLO", type="pyramid", start="This is kind of like the guy", end="decided to start it.", cues=dict(a="guy on a laptop", b="nothing to the business"),
      data=dict(kicker="What it looks like", title="The business is just you", layers=[["You + the idea", "a", 1]], note=["Laptop or truck, nothing else yet", "b"])),
 dict(id="B03_ZERO_EMP", type="grid", start="And here's the thing.", end="right at this stage.", cues=dict(a="Almost", b="zero employees.", c="Most of them"),
      data=dict(kicker="Zero-employee businesses", title="Almost 30 million in America", n=60, cols=12, hi=60, hiCol="acc", tAll="a", tHi="b",
                label=["1 icon = 500,000 solo businesses", "c"])),
 dict(id="B04_PROVING", type="overlay", start="At this point, you're proving one thing,", end="road ahead of you.",
      cues=dict(a="proving one thing,", b="still figuring out your offer.", c="experimenting with your pricing", d="road ahead of you."),
      data=dict(kicker="You're proving one thing", title="Will someone pay for it?",
                rows=[["Somebody pays for what you do", "a", K], ["Still figuring out the offer", "b", X], ["Still testing your pricing", "c", X],
                      ["A long road in every area", "d", X]])),
 dict(id="B05_L1_WORTH", type="price", start="So what is your business worth", end="zero value at this point.",
      cues=dict(a="worth at the idea stage?", b="absolutely nothing.", c="super unique technology", d="intellectual property"),
      data=dict(kicker="What it's worth", title="Usually nothing", basis=None, lo=0, hi=0, max=10, tB="a", tR="b",
                calc=["99% of the time: $0", "b"], note=["Unless: unique tech or IP", "c"])),
 dict(id="B06_FEAR", type="compare", start="But the big question is why", end="never make that jump.",
      cues=dict(a="why do so many people", b="fear of what comes next,", c="quit your job", d="job security", e="deep end,"),
      data=dict(kicker="Why owners get stuck", title="Fear of what comes next",
                left=dict(head="Keep the job", t="d", mark=N, rows=[["The security you know", "d"]]),
                right=dict(head="Go full-time", t="c", mark=X, rows=[["Quit your job", "c"], ["Jump into the deep end", "e"]]))),
 dict(id="B07_TO_L2", type="flow", start="To get to level two,", end="book of clients.",
      cues=dict(a="stop experimenting", b="side hustle", c="list of real customers.", d="book of clients."),
      data=dict(kicker="How to reach level 2", title="Build a book of clients",
                nodes=[["side", "Side hustle", "Experimenting", 420, 600, "b"], ["book", "Real customers", "A book of clients", 1180, 600, "c"]],
                edges=[["side", "book", "Stop experimenting", "a", G]])),
 # ===== level 2 freelancer
 dict(id="B08_L2", type="level", focus=2, start="So once you've proven", end="in revenue.", cues=dict(p="roughly 100K"), data=dict(pill=["About $100K in revenue", "p"])),
 dict(id="B09_L2_LOOK", type="overlay", start="And at this level, you're still pretty much", end="or nowhere at all.",
      cues=dict(a="proven concept", b="one contractor", c="85 to 100", d="light website"),
      data=dict(kicker="What it looks like", title="Still doing almost everything",
                rows=[["A proven offer, multiple clients", "a", K], ["One contractor or an offshore assistant", "b", K],
                      ["85-100% of the work is still you", "c", X], ["A light website, a spreadsheet", "d", K]])),
 dict(id="B10_L2_WORTH", type="price", start="At level two, believe it or not,", end="how recurring your revenue is.",
      cues=dict(a="sellable business.", b="customer list", c="competitor,", d="one half to one and a half times revenue.", e="how recurring"),
      data=dict(kicker="What it's worth", title="You're selling your customer list", basis="Revenue", lo=0.5, hi=1.5, max=10, tB="b", tR="d",
                calc=["$100K revenue = $50K-$150K", "d"], note=["Industry + recurring revenue move it", "e"])),
 dict(id="B11_PYRAMID1", type="pyramid", start="To graduate from this level,", end="leverage pyramid.",
      cues=dict(a="adding people", b="the manager of the business", c="first layer"),
      data=dict(kicker="How to reach level 3", title="The leverage pyramid, layer 1",
                layers=[["Your team does the work", "a", 1], ["You manage and review", "b", 1]], note=["Layer 1", "c"])),
 # ===== level 3 lifestyle business
 dict(id="B12_L3", type="level", focus=3, start="Level three is what I call", end="a million a year.", cues=dict(p="anywhere from 500K"),
      data=dict(pill=["$500K to $1M a year", "p"])),
 dict(id="B13_90", type="grid", start="And this is the level that", end="never get past.", cues=dict(a="And this is the level", b="90 %", c="never get past."),
      data=dict(kicker="The lifestyle trap", title="90% of owners never get past it", n=10, cols=10, hi=9, hiCol="neg", tAll="a", tHi="b",
                label=["9 out of 10 stay here", "c"])),
 dict(id="B14_L3_LOOK", type="overlay", start="A lifestyle business will usually", end="head of operations.",
      cues=dict(a="25 to 150 clients.", b="four to 10 people.", c="small team of staff", d="technical leader"),
      data=dict(kicker="What it looks like", title="A small team, you at the centre",
                rows=[["25-150 clients", "a", K], ["A team of 4-10 people", "b", K], ["Staff help deliver the work", "c", K],
                      ["You: technical lead + head of ops", "d", X]])),
 dict(id="B15_BREAKING", type="flow", start="The toughest thing here is", end="out of the stage.",
      cues=dict(a="pick up volume,", b="processes are still weak.", c="constantly fixing things.", d="always breaking."),
      data=dict(kicker="The toughest part", title="More volume, weak processes",
                nodes=[["vol", "More volume", "", 330, 620, "a"], ["proc", "Weak processes", "", 860, 620, "b"], ["fix", "Constant fixes", "Something always breaks", 1390, 620, "c"]],
                edges=[["vol", "proc", "", "b", N], ["proc", "fix", "", "c", "neg"]])),
 dict(id="B16_FIRM", type="bars", start="The amount of time that it takes", end="add on to our company.",
      cues=dict(a="sales and marketing abilities.", b="first year", c="second year.", d="all organic", e="social media", f="buy two more firms"),
      data=dict(kicker="Mark's own firm", title="Sales and marketing set the pace",
                rows=[["Year 1 sales", "$500K", 0.5, "slot", "b"], ["Year 2 sales", "$1M", 1.0, "deep", "c"]],
                note=["All organic, from social media", "e"])),
 dict(id="B17_FIRMS", type="compare", start="The first one did", end="be that size.",
      cues=dict(a="The first one", b="the second was", c="over 30 years.", d="word of mouth.", e="no sales and marketing"),
      data=dict(kicker="The two firms they bought", title="30+ years, word of mouth only",
                left=dict(head="Firm 1: $1.4M / yr", t="a", mark=N, rows=[["30+ years in business", "c"], ["Word of mouth only", "d"]]),
                right=dict(head="Firm 2: $400K / yr", t="b", mark=N, rows=[["30+ years in business", "c"], ["No sales + marketing machine", "e"]]))),
 dict(id="B18_SELL", type="overlay", start="But if you want to scale up", end="sell to new clients.",
      cues=dict(a="consistently and systematically", b="new clients."),
      data=dict(kicker="How to reach level 4", lines=[["Sell consistently", "a"], ["Win new clients systematically", "b"]])),
 dict(id="B19_L3_WORTH", type="price", start="And at this point, you're still going to be selling", end="gain some traction.",
      cues=dict(a="multiple of revenue.", b="one half to one and a half times revenue.", c="valued on profit", d="gain some traction."),
      data=dict(kicker="What it's worth", title="Still sold on revenue", basis="Revenue", lo=0.5, hi=1.5, max=10, tB="a", tR="b",
                calc=["$1M revenue = $500K-$1.5M", "b"], note=["Past $1M: valued on profit", "c"])),
 dict(id="B20_BOOK", type="cta", start="By the way,", end="get it below.", cues=dict(a="exit ready.", b="tap the link"),
      data=dict(kicker="Free guide: M&A at every level", text="Exit Ready - link below", t="b")),
 # ===== level 4 main street
 dict(id="B21_L4", type="level", focus=4, start="Level four is what I call", end="in sales.", cues=dict(p="anywhere from 1 million"),
      data=dict(pill=["$1M to $2M in sales", "p"])),
 dict(id="B22_PYRAMID2", type="pyramid", start="So at this point, you've consistently", end="leverage pyramid.",
      cues=dict(a="figured out how to get clients,", b="getting tested.", c="manager of managers.", d="another level"),
      data=dict(kicker="What it looks like", title="You manage the managers",
                layers=[["Team", "a", 0], ["Managers", "c", 1], ["You", "c", 1]], note=["Layer 2 of the pyramid", "d"])),
 dict(id="B23_BACKOFFICE", type="overlay", start="You'll have managers", end="scale up further.",
      cues=dict(a="managers in each", b="bookkeeper", c="cash flow management", d="marketing agency"),
      data=dict(kicker="The back office", title="Help you bring in at level 4",
                rows=[["A manager in each department", "a", K], ["A bookkeeper: clean financials", "b", K], ["Cash flow for a growing payroll", "c", K],
                      ["A marketing agency", "d", K]])),
 dict(id="B24_STUCK4", type="compare", start="And a lot of business owners get stuck here", end="effectively manage them.",
      cues=dict(a="natural managers", b="good at sales", c="managing all these different", d="the constraint"),
      data=dict(kicker="Why owners get stuck", title="Not natural managers",
                left=dict(head="What got you here", t="b", mark=N, rows=[["Great at sales", "b"], ["Or great at the product", "b"]]),
                right=dict(head="What level 4 needs", t="c", mark=X, rows=[["Managing many departments", "c"], ["Managing them well", "d"]]))),
 dict(id="B25_L4_WORTH", type="price", start="The good news is", end="at this stage.",
      cues=dict(a="multiple of SDE,", b="add whatever your own", c="two to three X", d="one to $3 million"),
      data=dict(kicker="What it's worth", title="Sold on SDE", basis="SDE", lo=2, hi=3, max=10, tB="a", tR="c",
                calc=["Up to $1M SDE = $1M-$3M", "d"], note=["SDE = profit + your own pay", "b"])),
 dict(id="B26_TO_L5", type="overlay", start="To graduate from here,", end="underneath of you.", cues=dict(a="stronger leader", b="management layer"),
      data=dict(kicker="How to reach level 5", lines=[["Become a stronger leader", "a"], ["Build the management layer", "b"]])),
 # ===== level 5 growing pain
 dict(id="B27_L5", type="level", focus=5, start="Level five is what I call", end="of sales.", cues=dict(p="anywhere from $2 million"),
      data=dict(pill=["$2M to $5M in sales", "p"])),
 dict(id="B28_DONTSELL", type="overlay", start="And this is actually one level", end="have to be rebuilt.",
      cues=dict(a="not selling your business.", b="messy middle,", c="fundamentally break"),
      data=dict(kicker="Level 5", rows=[["Don't sell here", "a", X], ["The messy middle", "b", X], ["Everything breaks and gets rebuilt", "c", X]])),
 dict(id="B29_PRESSURE", type="flow", start="At this point, you're trying to take the recipe", end="and scale up.",
      cues=dict(a="take the recipe", b="pressure tested by more volume.", c="manual processes", d="way more chaos"),
      data=dict(kicker="Every system gets tested", title="The $1-2M recipe stops working",
                nodes=[["rec", "Old recipe", "Built for $1-2M", 330, 620, "a"], ["vol", "More volume", "Manual processes", 860, 620, "b"], ["cha", "Chaos", "Has to be managed", 1390, 620, "d"]],
                edges=[["rec", "vol", "", "b", N], ["vol", "cha", "", "d", "neg"]])),
 dict(id="B30_SYSTEMS", type="flow", start="So at this point, you're typically going to go from working in spreadsheets", end="use it properly.",
      cues=dict(a="working in spreadsheets", b="CRM.", c="production management system.", d="getting everyone to use it"),
      data=dict(kicker="New systems", title="From spreadsheets to real systems",
                nodes=[["sh", "Spreadsheets", "", 380, 620, "a"], ["crm", "CRM", "Your clients", 1080, 470, "b"], ["pm", "Project system", "Your projects", 1080, 780, "c"]],
                edges=[["sh", "crm", "", "b", G], ["sh", "pm", "", "c", G]], stamp=["Hard part: everyone using it", "d"])),
 dict(id="B31_COSTS", type="bars", start="The difficult thing that you're going to see", end="$5 million plus.",
      cues=dict(a="cost structure", b="revenue structure.", c="significantly less profitable", d="back down", e="aggressively push"),
      data=dict(kicker="The growing pain", title="Costs grow faster than revenue",
                rows=[["Revenue growth", "Growing", 0.55, "deep", "b"], ["Cost growth", "Faster", 0.9, "neg", "a"]],
                note=["Back down to $1M, or push through to $5M+", "d"])),
 dict(id="B32_L5_WORTH", type="price", start="If you sell here,", end="all this infrastructure.",
      cues=dict(a="tend to get crushed.", b="valued off of EBITDA", c="three to five X EBITDA.", d="very small"),
      data=dict(kicker="What it's worth", title="The price gets crushed", basis="EBITDA", lo=3, hi=5, max=10, tB="b", tR="c",
                calc=["3-5x a small EBITDA", "d"], note=["Profit is going into infrastructure", "d"])),
 dict(id="B33_TO_L6", type="overlay", start="So to get out of this stage,", end="growing the company.",
      cues=dict(a="integrated.", b="your SOPs,", c="right seats", d="director of operations"),
      data=dict(kicker="How to reach level 6", title="Get everything integrated",
                rows=[["Integrated systems", "a", K], ["SOPs that work", "b", K], ["Right people, right seats", "c", K], ["A director of operations", "d", K]])),
 # ===== level 6 platform potential
 dict(id="B34_L6", type="level", focus=6, start="Once you push through,", end="revenue per year.", cues=dict(p="anywhere from 5 million"),
      data=dict(pill=["$5M to $10M a year", "p"])),
 dict(id="B35_PROFIT", type="bars", start="This is a much more attractive stage", end="into the company.",
      cues=dict(a="5 million in revenue consistently,", b="a million dollars in profit.", c="larger pool of buyers", d="raise their prices"),
      data=dict(kicker="Easiest level to sell", title="$5M revenue, often $1M profit",
                rows=[["Revenue", "$5M", 1.0, "slot", "a"], ["Profit", "$1M+", 0.2, "deep", "b"]],
                note=["Seven-figure profit = more buyers", "c"])),
 dict(id="B36_PRICING", type="compare", start="So if you're currently a company", end="you were seeing before.",
      cues=dict(a="close to $5 million", b="average client.", c="minimum prices", d="more like"),
      data=dict(kicker="How to scale through", title="Raise your minimum client size",
                left=dict(head="Before", t="b", mark=X, rows=[["$300-$1,000 per client a year", "b"]]),
                right=dict(head="Level 6", t="d", mark=K, rows=[["$5,000-$10,000 per client", "d"], ["Set a minimum price", "c"]]))),
 dict(id="B37_L6_WORTH", type="price", start="So as you start to get more selective", end="5x to 7x EBITDA.",
      cues=dict(a="more profitable.", b="seven figures in EBITDA", c="5x EBITDA.", d="growth rate.", e="5x to 7x"),
      data=dict(kicker="What it's worth", title="Seven-figure EBITDA sells well", basis="EBITDA", lo=5, hi=7, max=10, tB="b", tR="e",
                calc=["$1M EBITDA = $5M-$7M", "e"], note=["Faster growth, higher multiple", "d"])),
 dict(id="B38_TO_L7", type="overlay", start="And to get to the next stage,", end="run the business together.", cues=dict(a="hire multiple leaders", b="run the business together."),
      data=dict(kicker="How to reach level 7", lines=[["Hire multiple leaders", "a"], ["Who can run the business together", "b"]])),
 # ===== level 7 platform integration
 dict(id="B39_L7", type="level", focus=7, start="Level seven is what I call", end="running independently.", cues=dict(p="integrate"),
      data=dict(pill=["Integrate the pieces", "p"])),
 dict(id="B40_MULTI", type="pyramid", start="If you get to this stage,", end="just managers.",
      cues=dict(a="10 million to 50 million", b="single business unit", c="multi -region", d="directors and leaders", e="full set of business leaders"),
      data=dict(kicker="$10M to $50M in revenue", title="One business becomes several",
                layers=[["Teams", "b", 0], ["Managers", "b", 0], ["Business unit leaders", "d", 1], ["You", "e", 1]], note=["Multi-region, multi-unit", "c"])),
 dict(id="B41_UNITS", type="bars", start="Usually what I see is", end="20 to 30 million in revenue.",
      cues=dict(a="get to 50 million", b="four to five different business units", c="5 million to 10 million.", d="one core main business unit", e="20 to 30 million"),
      data=dict(kicker="The road to $50M", title="4-5 business units",
                rows=[["Core unit", "$20M-$30M", 1.0, "deep", "e"], ["Unit 2", "$5M-$10M", 0.3, "slot", "c"], ["Unit 3", "$5M-$10M", 0.3, "slot", "c"],
                      ["Unit 4", "$5M-$10M", 0.3, "slot", "c"]])),
 dict(id="B42_L7_WORTH", type="price", start="And in terms of valuation,", end="where we're at today.",
      cues=dict(a="valued on EBITDA", b="five X", c="10 X EBITDA", d="20 X EBITDA,", e="not where we're at"),
      data=dict(kicker="What it's worth", title="5x to 10x EBITDA", basis="EBITDA", lo=5, hi=10, max=20, tB="a", tR="c",
                calc=["Floor 5x, up to 10x", "c"], note=["20x only at near-zero rates (rare)", "d"])),
 # ===== level 8 the platform
 dict(id="B43_L8", type="level", focus=8, start="And the last level is level eight,", end="in revenue.", cues=dict(p="above 50 million"),
      data=dict(pill=["$50M up to several hundred million", "p"])),
 dict(id="B44_TOP", type="grid", start="And this is really the", end="middle market.", cues=dict(a="And this is really", b="small business owners.", c="lower middle market", d="entering the middle"),
      data=dict(kicker="Where few get to", title="About 0.1% of small business owners", n=1000, cols=50, hi=1, hiCol="acc", tAll="a", tHi="b",
                label=["Lower middle market -> middle market", "c"])),
 dict(id="B45_GLOBAL", type="overlay", start="Usually if you get here,", end="several million dollars of revenue.",
      cues=dict(a="global business", b="densely nationwide", c="enterprise level", d="A million dollars"),
      data=dict(kicker="What it takes", title="Global or enterprise customers",
                rows=[["A global business", "a", K], ["Or a dense nationwide one", "b", K], ["Enterprise-level customers", "c", K], ["$1M+ contracts each", "d", K]])),
 dict(id="B46_L8_WORTH", type="price", start="And a business like this", end="times x EBITDA.",
      cues=dict(a="anything from 10", b="15 times"),
      data=dict(kicker="What it's worth", title="10x to 15x EBITDA", basis="EBITDA", lo=10, hi=15, max=20, tB="a", tR="b",
                calc=["10-15x EBITDA", "b"], note=None)),
 # ===== outro
 dict(id="B47_OUTRO", type="outro", start="So hopefully this is helpful", end=None, cues=dict(a="leave a comment", b="subscribe"),
      data=dict(pill=["Comment your level", "a"])),
]
# ---- user 2026-10-24 on V5: "a lot of animations isn't synced to the text", "animate exactly what he says", no in-animations.
# Every enabled scene re-cued to the exact spoken word (numbers: end of the word before them); worked examples he never says are gone.
exec(open(r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/py/recue.py", encoding="utf-8").read())
for sc in SC:
    if sc["id"] in RECUE:
        o = RECUE[sc["id"]]
        for k in ("cues", "data", "type"):
            if k in o: sc[k] = o[k]
def resolve(v, cues):
    if isinstance(v, str) and v in cues: return cues[v]
    if isinstance(v, list): return [resolve(x, cues) for x in v]
    if isinstance(v, dict): return {k: resolve(x, cues) for k, x in v.items()}
    return v
out, cur = [], find("So level one is the idea stage.", 0)
for sc in SC:
    i0 = find(sc["start"], max(0, cur - 3)); t0 = cut_at(E[i0]["t"])
    def cue(ph):   # "phrase" = start of its first word; "phrase>" = END of its last word (the next word, often a number, starts there)
        if ph.endswith(">"): ph = ph[:-1]; k = find(ph, i0) + len(ph.split()) - 1; return E[k]["te"]
        return E[find(ph, i0)]["t"]
    cues = {name: cue(ph) for name, ph in sc.get("cues", {}).items()}
    if sc.get("end"):
        ie = find(sc["end"], i0) + len(sc["end"].split()) - 1; t1 = cut_after(E[ie]["te"])
    else: t1 = AR[-1][1]
    if cues and sc["type"] not in ("caption", "level", "outro", "outro_host", "overlay", "cta"): t1 = min(t1, cut_after(max(cues.values()) + 3.0))   # back to the host
    if sc["type"] == "level": t1 = min(t1, cut_after(max(cues.values()) + 2.0))   # roadmap beat: short, then the host
    out.append(dict(id=sc["id"], type=sc["type"], t0=t0, t1=round(t1, 3), focus=sc.get("focus"), cues=cues, data=resolve(sc.get("data", {}), cues))); cur = i0 + 1
for a, b in zip(out, out[1:]):
    if b["t0"] < a["t1"]: a["t1"] = b["t0"]
    elif b["t0"] - a["t1"] < 1.2: a["t1"] = b["t0"]   # no host flash between two graphics
PLACED = {q["id"]: q for q in json.load(open(D + "body_spec_placed.json"))} if os.path.exists(D + "body_spec_placed.json") else {}
for s in out:   # comps are placed (Dynamic Link + the user's timeline edits): keep their exact start / end / PiP, only the content changes
    if s["id"] in PLACED: s["t0"], s["t1"] = PLACED[s["id"]]["t0"], PLACED[s["id"]]["t1"]
for s in out:
    s["dur"] = round(s["t1"] - s["t0"], 3); s["full"] = s["type"] not in ("caption", "overlay", "cta", "outro_host")
    s["pip"] = PLACED[s["id"]]["pip"] if s["id"] in PLACED and s["full"] else (s["full"] and s["type"] not in ("level", "outro") and s["dur"] > 7)
json.dump(out, open(D + "body_spec.json", "w", encoding="utf-8"), indent=1)
gaps = [(round(a["t1"], 2), round(b["t0"] - a["t1"], 2)) for a, b in zip(out, out[1:]) if b["t0"] - a["t1"] > 0.01]
for s in out: print("%-17s %-10s %7.2f-%7.2f %5.2f s %s" % (s["id"], s["type"], s["t0"], s["t1"], s["dur"], "PIP" if s["pip"] else ""))
print("host-only gaps > 10 s:", [g for g in gaps if g[1] > 10])
cov = sum(s["dur"] for s in out); full = sum(s["dur"] for s in out if s["full"]); total = AR[-1][1] - HOOK_END
print("graphics %.0f of %.0f s body (%.0f%%); full-screen %.0f%% of graphics time" % (cov, total, 100 * cov / total, 100 * full / cov))
