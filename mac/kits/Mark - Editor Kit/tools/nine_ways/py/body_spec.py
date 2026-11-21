"""body_spec.py -> data/body_spec.json: every body graphic (after the hook) for ae/build_body.jsx. Medium effort (user 2026-10-19: low-priority
delivery): each scene = one data-driven template (roadmap / compare / bars / flow / checklist / timeline / overlay / caption / outro).
Edit times from the A-roll as placed (data/timeline.json; PLAN=1 = dry run on the cut plan). House rules: a graphic starts on the A-roll cut
that contains its first word; a full-screen scene goes back to the host ~3 s after its last reveal; roadmap beat at every "Strategy number N";
lemon green accent, red only for negatives; no shadows; minimal text reveals.
In "data", any string that is a cue name (key of "cues") is replaced by that cue's edit time."""
import json, os, re
D = r"F:/Adobe PR X Claude/9 ways/_pipeline/data/"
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
HOOK_END = 38.56
G, K, X, N = "lime", "check", "x", None
SC = [
 # ===== 1 entity design
 dict(id="B01_ROADMAP", type="roadmap", focus=1, start="Strategy number one", end="entity design."),
 dict(id="B02_ONE_ENTITY", type="compare", start="Most business owners assume", end="a great idea for a business.",
      cues=dict(a="one single legal entity", b="what entity type", c="for legal and for tax", d="multi-entity strategy"),
      data=dict(kicker="Entity design", title="One entity, or several?",
                left=dict(head="One entity", t="a", mark=None, rows=[["Everything runs through it", "a"], ["Which type? LLC, S, C?", "b"]]),
                right=dict(head="Multi-entity", t="c", mark=K, rows=[["Legal reasons", "c"], ["Tax reasons", "c"], ["Often a great idea", "d"]]))),
 dict(id="B03_ENTITY_MAP", type="flow", start="There's basically four categories", end="ownership under one portfolio.",
      cues=dict(a="four categories", op="your operating company", pr="property company", mg="management company", hd="holding company", hd2="consolidate"),
      data=dict(kicker="4 types of company", title="The multi-entity map",
                nodes=[["hold", "Holding co.", "Owns all of them", 650, 400, "hd"], ["op", "Operating co.", "Revenue, employees", 300, 720, "op"],
                       ["prop", "Property co.", "Real estate, equipment", 650, 720, "pr"], ["mgmt", "Management co.", "Paid a fee to run them", 1000, 720, "mg"]],
                edges=[["hold", "op", "", "hd2", N], ["hold", "prop", "", "hd2", N], ["hold", "mgmt", "", "hd2", N]])),
 dict(id="B04_MA_CAP", type="caption", start="Now we deal with a lot", end="investors and bankers.", data=dict(text="M&A deals need these structures")),
 dict(id="B05_WEB", type="checklist", start="But we also see a lot of people", end="protect the assets that you already have.",
      cues=dict(a="overkill level", b="giant web of entities", c="tax filings", d="legal documents", e="add value"),
      data=dict(kicker="Don't overbuild it", title="A giant web of LLCs costs you",
                rows=[["An LLC for everything, no business yet", "b", X], ["Tax filings for every entity", "c", X], ["Legal documents for every entity", "d", X],
                      ["Only add one if it adds value", "e", K]])),
 dict(id="B06_LEVER", type="overlay", start="But when you do this right", end="entity design put together.",
      cues=dict(a="massive lever", b="the first thing that we do", c="proper entity design"),
      data=dict(kicker="Step 1 for every client", lines=[["A massive tax lever", "a"], ["Map every activity", "b"], ["Design the entities", "c"]])),
 # ===== 2 flow of funds
 dict(id="B07_ROADMAP", type="roadmap", focus=2, start="Tax strategy number two", end="flow of funds."),
 dict(id="B08_FLOW", type="flow", start="This is really where the multi-entity", end="distributions up to your holding company.",
      cues=dict(a="comes to life", rent="paying rent", fee="management fees to you", dist="distributions up"),
      data=dict(kicker="Flow of funds", title="Money moves between your companies",
                nodes=[["hold", "Holding co.", "", 420, 390, "a"], ["op", "Operating co.", "", 420, 650, "a"], ["prop", "Property co.", "", 1040, 650, "a"],
                       ["you", "You", "", 420, 910, "fee"]],
                edges=[["op", "prop", "Rent", "rent", G], ["op", "you", "Management fees", "fee", G], ["op", "hold", "Distributions", "dist", G]])),
 dict(id="B09_500K", type="flow", start="But the thing is that you can't", end="compliance with the IRS.",
      cues=dict(a="you can't just move", b="opco is going to pay", c="$500,000.", f="can't just do that"),
      data=dict(kicker="What you can't do", title="Move money just because the math works",
                nodes=[["op", "Operating co.", "Expense  -$500,000", 330, 620, "b"], ["prop", "Property co.", "Income  +$500,000", 990, 620, "b"]],
                edges=[["op", "prop", "$500,000", "c", G]], stamp=["Not without IRS compliance", "f"])),
 dict(id="B10_ARMS", type="checklist", start="The reason for this is", end="no financial interest with.",
      cues=dict(a="arm's length rules", b="Every contract and transfer", c="legitimate business transaction", d="fair market rates", e="somebody who owned"),
      data=dict(kicker="IRS arm's length rules", title="Pay your own company a fair market rate",
                rows=[["Every deal between your companies", "b", K], ["Must look like a real business deal", "c", K], ["Done at fair market rates", "d", K],
                      ["Same rent a stranger would charge", "e", K]])),
 dict(id="B11_TEAM", type="overlay", start="But when you set this up properly", end="all under one roof.",
      cues=dict(a="radically change", b="a CPA and an attorney", c="under one roof"),
      data=dict(kicker="Set it up properly", lines=[["Changes your tax bill every year", "a"], ["CPA + tax attorney", "b"], ["Under one roof", "c"]])),
 # ===== 3 tax elections
 dict(id="B12_ROADMAP", type="roadmap", focus=3, start="Now, strategy number three", end="tax elections."),
 dict(id="B13_QSBS", type="bars", start="And if you do this well", end="have to have early.",
      cues=dict(a="completely tax-free", b="QSBS", c="little to no capital gains", e="have to have early"),
      data=dict(kicker="QSBS \u00b7 Section 1202", title="Qualified small business stock",
                rows=[["Capital gains tax, normal sale", "$$$", 0.9, "neg", "b"], ["Capital gains tax with QSBS", "~$0", 0.04, G, "c"]],
                note=["Plan it years before you sell", "e"])),
 dict(id="B41_BUYSIDE", type="caption", start="The other side of the deal", end="ownership of the company after closing.", data=dict(text="Buying? Plan the tax elections first.")),   # host + caption until the compare has content (user 2026-10-19: no near-empty screens)
 dict(id="B14_ASSET_STOCK", type="compare", start="And the big distinction for business buyers", end="buy the stock of the company.",
      cues=dict(b="buying the asset or the stock", c="most deals are done", d="for legal purposes", e="buy the stock"),
      data=dict(kicker="Buying a company", title="Buy the assets or the stock?",
                left=dict(head="Asset purchase", t="b", mark=K, rows=[["Most deals", "c"], ["Most tax efficient", "c"]]),
                right=dict(head="Stock purchase", t="b", mark=None, rows=[["Contracts and licenses", "d"], ["Sometimes required", "e"]]))),
 dict(id="B15_338", type="compare", start="And when that happens,", end="bought assets instead.",
      cues=dict(a="can't write off", b="only depreciate", c="fully depreciated", d="338 H 10", e="bought assets instead"),
      data=dict(kicker="Buy-side election", title="Section 338(h)(10)",
                left=dict(head="Stock purchase", t="a", mark=X, rows=[["Can't write off the basis", "a"], ["Only depreciate what's inside", "b"], ["Often fully depreciated", "c"]]),
                right=dict(head="338(h)(10) election", t="d", mark=K, rows=[["Treated like an asset purchase", "e"], ["Write-offs unlocked", "e"]]))),
 dict(id="B16_STEPUP", type="bars", start="And we've helped our clients", end="absolutely mind boggling.",
      cues=dict(a="$10 million company", c="$3.7 million", d="mind boggling"),
      data=dict(kicker="Example", title="The step-up on a $10M purchase",
                rows=[["Purchase price", "$10M", 1.0, "deep", "a"], ["Extra tax deductions", "$3.7M", 0.37, G, "c"]], note=["Over the life of your ownership", "c"])),
 # ===== 4 credits
 dict(id="B17_ROADMAP", type="roadmap", focus=4, start="Strategy number four is", end="instead of deductions."),
 dict(id="B18_CREDIT", type="bars", start="And to understand why this is so powerful", end="treated as a deduction.",
      cues=dict(a="difference between a tax credit", c="37 cents", e="full dollar", f="almost triple"),
      data=dict(kicker="Credit vs deduction", title="What $1 saves you (top bracket)",
                rows=[["$1 deduction (marketing)", "37\u00a2", 0.37, "deep", "c"], ["$1 tax credit", "$1.00", 1.0, G, "e"]], note=["Almost 3x the savings", "f"])),
 dict(id="B19_RD", type="checklist", start="There's a lot of different", end="every single dollar that you qualify for.",
      cues=dict(a="R&D tax credit", b="developing technology", c="manufacturing capabilities", d="research and development", e="not the main activity", f="percentage of what you spend"),
      data=dict(kicker="The R&D tax credit", title="You may qualify if you are",
                rows=[["Developing technology", "b", K], ["Building manufacturing capabilities", "c", K], ["Doing anything that counts as R&D", "d", K],
                      ["Even if it's not your main activity", "e", K]], pill=["Credit = % of qualified spend", "f"])),
 # ===== 5 asset purchases
 dict(id="B20_ROADMAP", type="roadmap", focus=5, start="the next strategy that we look at", end="asset purchase strategy."),
 dict(id="B21_RE_VS_STOCK", type="compare", start="And this is the main reason", end="something like Apple stock.",
      cues=dict(a="real estate is so popular", b="buying real estate", c="Apple stock."),
      data=dict(kicker="Asset purchases", title="Real estate vs Apple stock",
                left=dict(head="Building / equipment", t="b", mark=K, rows=[["Write off what you paid", "b"]]),
                right=dict(head="Apple stock", t="c", mark=None, rows=[["No write-off", "c"]]))),
 dict(id="B22_DEPREC", type="bars", start="So when you buy a piece of real estate", end="lay out in cash.",
      cues=dict(a="million dollars", b="write off the basis", c="cents for each dollar", d="with debt"),
      data=dict(kicker="Example: a $1M building", title="Write-offs vs the cash you put in",
                rows=[["Purchase price", "$1,000,000", 1.0, "deep", "a"], ["Written off over time", "$1,000,000", 1.0, G, "b"], ["Your cash in (with debt)", "less", 0.25, "slot", "d"]],
                note=["~37\u00a2 saved per $1, top bracket", "c"])),
 dict(id="B23_STOCK", type="checklist", start="Now, if you compare this", end="in the meantime.",
      cues=dict(b="great financial return", c="you can't deduct", e="gets taxed", f="any write offs"),
      data=dict(kicker="Buying stock", title="Every $1 in stock just sits there",
                rows=[["Could be a great return", "b", K], ["Can't deduct the purchase", "c", X], ["Taxed when you sell", "e", X], ["No write-offs in the meantime", "f", X]])),
 dict(id="B42_TWICE", type="caption", start="This is also where", end="sell that down the road.", data=dict(text="Write it off now. Don't pay tax twice later.")),
 dict(id="B24_CCORP", type="flow", start="So, for example,", end="dividend tax, on that sale.",
      cues=dict(c="taxed as a C-corp", r="real estate that you", s="sell that property", d="distribute those funds", e="second tax"),
      data=dict(kicker="The problem", title="Real estate inside a C-corp",
                nodes=[["cc", "C-corp", "Operating company", 330, 480, "c"], ["re", "Real estate", "Owned by the C-corp", 330, 800, "r"],
                       ["sale", "Sale", "Tax #1: corporate", 1010, 800, "s"], ["you", "You", "Tax #2: dividend", 1010, 480, "d"]],
                edges=[["cc", "re", "", "r", N], ["re", "sale", "Sell", "s", G], ["sale", "you", "Distribute", "d", G]], stamp=["Taxed twice on the same sale", "e"])),
 dict(id="B44_CCORP_FIX", type="flow", start="So what a lot of people do", end="you personally.",
      cues=dict(c="C Corp operating company", f="an LLC to own", g="would pay rent", h="flow through to"),
      data=dict(kicker="The fix", title="Keep the property out of the C-corp",
                nodes=[["cc", "C-corp", "Operating company", 330, 560, "c"], ["llc", "LLC", "Owns the real estate", 1010, 560, "f"],
                       ["you", "You", "Deductions flow through", 1010, 860, "h"]],
                edges=[["cc", "llc", "Rent", "g", G], ["llc", "you", "", "h", G]], stamp=["Taxed once", "h", "lime"])),
 # ===== 6 capital gains
 dict(id="B25_ROADMAP", type="roadmap", focus=6, start="Strategy number six", end="capital gain planning."),
 dict(id="B26_SALE", type="bars", start="This is really all about", end="conduct a QSBS strategy.",
      cues=dict(a="sell a property or sell your company", b="biggest tax event", d="another strategy"),
      data=dict(kicker="Capital gains planning", title="The biggest tax event of your life",
                rows=[["Gain on the sale", "$$$$", 1.0, "deep", "a"], ["Capital gains tax", "$$", 0.4, "neg", "b"]], note=["QSBS, or another strategy", "d"])),
 dict(id="B27_OFFSET", type="timeline", start="some ways that we see people", end="receive those funds.",
      cues=dict(a="offsetting losses", b="installment note", c="spread the payments", d="recognize the taxes", f="lower the net bracket"),
      data=dict(kicker="Two ways to cut it", title="Offset losses or spread the sale",
                ticks=[["Year 1", "b"], ["Year 2", "c"], ["Year 3", "c"], ["Year 4", "c"], ["Year 5", "c"]],
                marks=[[0, "Losses offset the gain", "a"], [2, "Tax as you're paid", "d"], [4, "Lower bracket", "f"]])),
 dict(id="B28_YEARS", type="timeline", start="You should also keep in mind", end="multiple years in advance.",
      cues=dict(a="several years in advance", c="before a sale", d="designed multiple years"),
      data=dict(kicker="Plan it early", title="Years before the sale, not weeks",
                ticks=[["-3 yrs", "a"], ["-2 yrs", "a"], ["-1 yr", "a"], ["Sale", "c"]],
                marks=[[0, "Design the plan", "a"], [1, "Build the losses", "d"], [3, "Too late to start", "c"]])),
 # ===== 7 trusts & estate
 dict(id="B29_ROADMAP", type="roadmap", focus=7, start="Strategy number seven", end="trust and estate planning."),
 dict(id="B30_TRUST", type="checklist", start="And this becomes super relevant", end="for multiple generations.",
      cues=dict(a="$10 million or more", b="reduce your income taxes", c="protect you from estate taxes", e="generational wealth"),
      data=dict(kicker="Trusts and estate planning", title="What a trust is really for",
                rows=[["Relevant once you're worth ~$10M+", "a", K], ["Not for cutting income tax", "b", X], ["Protects you from estate tax", "c", K],
                      ["Passes wealth to the next generations", "e", K]])),
 dict(id="B31_VALUATION", type="flow", start="This is also going to require", end="is a great idea.",
      cues=dict(b="privately held properties", c="into the trust", d="valuation expert"),
      data=dict(kicker="Getting it into the trust", title="Value it first, then transfer",
                nodes=[["val", "Value the assets", "Private property + stock", 330, 600, "b"], ["trust", "The trust", "What gets taxed?", 990, 600, "c"]],
                edges=[["val", "trust", "Transfer", "c", G]], stamp=["Valuation expert + tax strategist", "d", "lime"])),
 # ===== 8 business objective
 dict(id="B32_ROADMAP", type="roadmap", focus=8, start="Now, strategy number eight", end="objective planning.", cues=dict(miss="95 to 99%"),
      data=dict(pill=["95-99% of tax planners miss this", "miss"])),
 dict(id="B33_PLAN", type="caption", start="And to put this simply", end="aside from taxes.", data=dict(text="Plan the business first. Then the taxes.")),
 dict(id="B34_TWO", type="compare", start="Let's go over two examples.", end="sell it in five years.",
      cues=dict(a="The first example", b="service business", d="no plan to sell", e="hand it off", f="the second company", h="3 million revenue", i="raise equity", j="50 million"),
      data=dict(kicker="Two owners", title="Same taxes? Not even close",
                left=dict(head="Owner A", t="a", mark=None, rows=[["100% owner, service business", "b"], ["No assets, no plan to sell", "d"], ["Hand it off or shut it down", "e"]]),
                right=dict(head="Company B", t="f", mark=None, rows=[["Products, $3M revenue", "h"], ["Raising equity", "i"], ["$50M, sell in 5 years", "j"]]))),
 dict(id="B35_GENERIC", type="compare", start="These two businesses need", end="each different kind of business owner.",
      cues=dict(b="generic tax strategies", c="more deductions", d="the number one thing", e="tax strategy fit"),
      data=dict(kicker="Generic vs planned", title="Two businesses, two tax plans",
                left=dict(head="Generic CPA plan", t="b", mark=X, rows=[["Find more deductions", "c"], ["Minimize taxable income", "c"]]),
                right=dict(head="Our plan", t="d", mark=K, rows=[["Starts with your objectives", "d"], ["Strategy fits the business", "e"]]))),
 dict(id="B36_QUARTERLY", type="timeline", start="And the tough thing is that", end="best tax strategy is for you.",
      cues=dict(a="hundred different variations", c="annual and quarterly", d="new decision"),
      data=dict(kicker="Plans change", title="Review it every quarter",
                ticks=[["Q1", "c"], ["Q2", "c"], ["Q3", "c"], ["Q4", "c"]], marks=[[0, "New decision?", "d"], [3, "Annual plan", "c"]])),
 # ===== 9 everyday write-offs
 dict(id="B37_ROADMAP", type="roadmap", focus=9, start="And the last strategy", end="tax deduction."),
 dict(id="B38_WRITEOFFS", type="checklist", start="So you want to make sure that you capture", end="important to get this right.",
      cues=dict(b="pay for everything", c="home office", d="your internet", e="your insurance", f="your vehicle", g="tax 101"),
      data=dict(kicker="Everyday write-offs", title="Capture every eligible expense",
                rows=[["Pay business costs from business accounts", "b", K], ["Home office", "c", K], ["Internet", "d", K], ["Insurance", "e", K],
                      ["Vehicle used for business", "f", K]], pill=["Tax 101, still worth every dollar", "g"])),
 dict(id="B39_BOOKS", type="compare", start="And the one habit", end="when your taxes are due.",
      cues=dict(b="clean books", c="optimize your deductions", d="done on time", e="rushing"),
      data=dict(kicker="The one habit", title="Clean books, done on time",
                left=dict(head="Messy books", t="c", mark=X, rows=[["Missed deductions", "c"], ["Rushing at tax time", "e"]]),
                right=dict(head="Clean books", t="b", mark=K, rows=[["Every expense in one place", "c"], ["Done on time", "d"]]))),
 # ===== outro
 dict(id="B40_OUTRO", type="outro", start="So those are the nine legal ways", end=None, cues=dict(a="nine legal ways", b="links below"),
      data=dict(pill=["Links below", "b"])),
 dict(id="B43_CTA", type="cta", start="If you wanna learn more", end=None, cues=dict(a="links below"),
      data=dict(kicker="Want to learn more?", text="Check the links below", t="a")),
]
def resolve(v, cues):
    if isinstance(v, str) and v in cues: return cues[v]
    if isinstance(v, list): return [resolve(x, cues) for x in v]
    if isinstance(v, dict): return {k: resolve(x, cues) for k, x in v.items()}
    return v
out, cur = [], find("Strategy number one", 0)
for sc in SC:
    i0 = find(sc["start"], max(0, cur - 3)); t0 = cut_at(E[i0]["t"])
    cues = {name: E[find(ph, i0)]["t"] for name, ph in sc.get("cues", {}).items()}
    if sc.get("end"):
        ie = find(sc["end"], i0) + len(sc["end"].split()) - 1; t1 = cut_after(E[ie]["te"])
    else: t1 = AR[-1][1]
    if cues and sc["type"] not in ("caption", "roadmap", "outro", "overlay", "cta"): t1 = min(t1, cut_after(max(cues.values()) + 3.0))   # back to the host
    out.append(dict(id=sc["id"], type=sc["type"], t0=t0, t1=round(t1, 3), focus=sc.get("focus"), cues=cues, data=resolve(sc.get("data", {}), cues))); cur = i0 + 1
for a, b in zip(out, out[1:]):
    if b["t0"] < a["t1"]: a["t1"] = b["t0"]
    elif b["t0"] - a["t1"] < 1.2: a["t1"] = b["t0"]   # no host flash between two graphics
for s in out:
    s["dur"] = round(s["t1"] - s["t0"], 3); s["full"] = s["type"] not in ("caption", "overlay", "cta")
    s["pip"] = s["full"] and s["type"] not in ("roadmap", "outro") and s["dur"] > 7
json.dump(out, open(D + "body_spec.json", "w", encoding="utf-8"), indent=1)
gaps = [(round(a["t1"], 2), round(b["t0"] - a["t1"], 2)) for a, b in zip(out, out[1:]) if b["t0"] - a["t1"] > 0.01]
for s in out: print("%-17s %-10s %7.2f-%7.2f %5.2f s %s" % (s["id"], s["type"], s["t0"], s["t1"], s["dur"], "PIP" if s["pip"] else ""))
print("host-only gaps > 10 s:", [g for g in gaps if g[1] > 10])
cov = sum(s["dur"] for s in out); full = sum(s["dur"] for s in out if s["full"]); total = AR[-1][1] - HOOK_END
print("graphics %.0f of %.0f s body (%.0f%%); full-screen %.0f%% of graphics time" % (cov, total, 100 * cov / total, 100 * full / cov))
