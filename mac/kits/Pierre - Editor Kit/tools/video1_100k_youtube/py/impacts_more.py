"""Second pass of impact graphics for the NON-board parts (user: animations in important parts, never where the Miro board is shown).
Beats are anchored to real word times in data/edit_final_words.json. Writes data/impacts_spec_v2.json (old spec minus board ones + new).
Text rules: host's words only, no commas/full stops, claim numbers stay off screen (only framework numbers like 70% / 10 to 20 / top 10%)."""
import json, re, sys
ROOT = "F:/Adobe PR X Claude/allegory1/_pipeline/"
D = json.load(open(ROOT + "data/edit_final_words.json", encoding="utf-8"))
WS = [w for w in D["word_segments"] if "start" in w]
BOARD = json.load(open(ROOT + "data/board_edit_ranges.json"))
OLD = json.load(open(ROOT + "data/impacts_spec.json", encoding="utf-8"))
FPS = 25

def norm(s): return re.sub(r"[^a-z0-9%]", "", s.lower())

def at(t, word, win=4.0):
    """start time of the word closest to t that starts with `word`"""
    best = None
    for w in WS:
        if abs(w["start"] - t) <= win and norm(w["word"]).startswith(norm(word)):
            if best is None or abs(w["start"] - t) < abs(best - t): best = w["start"]
    if best is None: raise SystemExit(f"anchor not found: {word!r} near {t}")
    return round(best * FPS) / FPS

def spec(name, tpl, anchors, hold=2.2, lead=0.3, min_dur=2.6, **kw):
    beats = [at(t, w) for t, w in anchors]
    t0 = round((beats[0] - lead) * FPS) / FPS
    t1 = round(max(beats[-1] + hold, t0 + min_dur) * FPS) / FPS
    d = dict(name=name, tpl=tpl, t0=t0, t1=t1, beats=beats, card="pass2")
    d.update(kw); return d

NEW = [
    spec("IMPACT21_BestCustomers", "KINETIC", [(63.55, "best"), (63.99, "customers")], head="Your best customers", pill="customers"),
    spec("IMPACT22_JeremyHaynes", "LOWER3", [(80.52, "jeremy")], hold=3.0, tag="EXAMPLE", text="Jeremy Haynes"),
    spec("IMPACT23_ProofInPractice", "MAP3", [(136.69, "imagine"), (143.49, "level"), (152.85, "third")], hold=4.0, label="PROOF IN PRACTICE",
         rows=[["Level 1", "I tell you"], ["Level 2", "A friend tells you"], ["Level 3", "You get results"]]),
    spec("IMPACT24_TrustOverTime", "KINETIC", [(248.46, "personal"), (250.44, "time")], hold=2.0, head="Trust is over time", pill="time"),
    spec("IMPACT25_WhenTheyKnowYou", "PILLS", [(258.09, "close"), (259.91, "stay"), (263.0, "better")], hold=3.0, label="WHEN THEY ALREADY KNOW YOU",
         items=["Easier close", "Stay longer", "Better results"]),
    spec("IMPACT26_CallsFromICP", "KINETIC", [(307.86, "book"), (313.53, "icp")], hold=2.4, head="Booked calls", sub="from your ICP"),
    spec("IMPACT27_LikeForLike", "MAP3", [(347.86, "top"), (350.65, "bottom")], hold=4.0, label="COMPARE LIKE FOR LIKE",
         rows=[["Top of funnel", "Views"], ["Bottom of funnel", "MQLs"]]),
    spec("IMPACT28_NewSubs", "METRIC", [(403.66, "new")], hold=4.0, label="METRIC 01", big="New subscribers", sub="NEW PEOPLE IN YOUR WORLD"),
    spec("IMPACT29_CommentLadder", "LEVELS", [(443.18, "like"), (445.36, "send"), (448.52, "commenting")], hold=3.2, label="METRIC 02  COMMENTS",
         rows=["Like", "Send to a friend", "Comment"], tags=["COMMON", "MORE", "RAREST"]),
    spec("IMPACT30_CommentAnalysis", "PILLS", [(483.91, "recurring"), (486.07, "sentiment"), (495.6, "no")], hold=2.6, label="READ THE COMMENTS",
         items=["Recurring topics", "Sentiment", "No reactions"]),
    spec("IMPACT31_Views", "METRIC", [(499.52, "views")], hold=4.2, label="METRIC 03", big="Views", sub="WHEN YOU ONLY TALK TO YOUR ICP"),
    spec("IMPACT32_AVD", "METRIC", [(532.57, "average")], hold=4.6, label="METRIC 04", big="Average view duration", sub="AND WHO REACHES 70%"),
    spec("IMPACT33_SystemizeEarly", "METRIC", [(620.92, "key")], hold=3.6, label="THE KEY MISTAKE", big="Systematize from the beginning"),
    spec("IMPACT34_IdeaFlow", "NODES", [(662.19, "you"), (663.03, "strategist"), (666.11, "format")], hold=3.0, label="KEEP A FLOW OF IDEAS",
         items=["You", "YouTube strategist", "Format"]),
    spec("IMPACT35_CaptureIdeas", "PILLS", [(676.22, "meeting"), (677.42, "voice"), (678.46, "quick"), (680.08, "direct")], hold=2.6, label="WAYS TO CAPTURE IDEAS",
         items=["Meeting notes", "Voice notes", "Phone notes", "DMs"]),
    spec("IMPACT36_ReviewIdeas", "METRIC", [(694.34, "checking")], hold=4.0, label="PART 02", big="Check the ideation", sub="10 TO 20 IDEAS PER CALL"),
    spec("IMPACT37_OneVideo", "NODES", [(742.61, "ideas"), (743.99, "scripted"), (746.99, "recorded"), (748.61, "edited")], hold=2.6, label="ONE VIDEO",
         items=["Idea", "Script", "Record", "Edit"]),
    spec("IMPACT38_IdeaIsTheLimit", "KINETIC", [(762.34, "idea"), (763.26, "limit")], hold=2.0, head="Your idea is the limit", pill="limit"),
    spec("IMPACT39_ThreeWaysVolume", "LEVELS", [(792.49, "first"), (797.64, "second")], hold=4.5, label="APPROACHING VOLUME",
         rows=["Random volume", "More of the top 10%"], tags=["WORST", "COMMON ADVICE"]),
    spec("IMPACT40_HundredVideos", "GRID", [(809.75, "100"), (823.67, "best"), (829.0, "over")], hold=1.4, label="100 VIDEOS", n=10,
         lit=[3, 17, 22, 38, 45, 51, 66, 72, 89, 94], note="SAME 10 AGAIN"),
    spec("IMPACT41_AfterABanger", "MAP3", [(917.5, "top"), (920.1, "middle")], hold=3.4, label="AFTER A BANGER",
         rows=[["Not", "Another top funnel video"], ["Instead", "Middle or bottom funnel"]]),
    spec("IMPACT42_ShowTeamMQLs", "METRIC", [(979.26, "mqls")], hold=4.0, label="SHOW YOUR TEAM", big="MQLs per video", sub="ARE WE WINNING"),
    spec("IMPACT43_Place1Pinned", "METRIC", [(1341.33, "pinned")], hold=3.4, label="CTA PLACE 01", big="Pinned comment"),
    spec("IMPACT44_Place2Description", "METRIC", [(1373.63, "description")], hold=3.4, label="CTA PLACE 02", big="Description", sub="MOBILE NEEDS A TAP"),
    spec("IMPACT45_TwoCTAs", "TIMELINE", [(1397.67, "first"), (1400.62, "end")], hold=3.6, label="CTA PLACE 03  TWO PER VIDEO",
         marks=[[1 / 3, "First third"], [1.0, "End"]], lead=2.94),
    spec("IMPACT46_LeadMagnets", "KINETIC", [(1459.14, "lead")], hold=2.4, head="Lead magnets", sub="not a hard CTA"),
    spec("IMPACT47_AudienceMatch", "MAP3", [(1464.41, "advanced"), (1480.6, "beginner")], hold=6.0, label="MATCH THE CTA",
         rows=[["Advanced audience", "Lead magnet"], ["Beginner audience", "Book a call"]]),
    spec("IMPACT48_Place4Bio", "METRIC", [(1491.74, "last")], hold=3.4, label="CTA PLACE 04", big="Channel bio"),
    spec("IMPACT49_TimePassing", "METRIC", [(1531.51, "mistakes")], hold=4.0, label="CTA MISTAKE", big="Showing the time passing"),
    spec("IMPACT50_FreeValue", "KINETIC", [(1558.48, "cta"), (1560.58, "free")], hold=2.4, head="A CTA is free value", pill="value"),
    spec("IMPACT51_Testing", "KINETIC", [(1768.97, "remember"), (1770.93, "testing")], hold=2.4, head="It's all about testing", pill="testing"),
    spec("IMPACT52_TheLoop", "NODES", [(1811.57, "best"), (1819.91, "run"), (1821.41, "iterate")], hold=2.8, label="THE LOOP",
         items=["Best assumption", "Run with it", "Iterate"]),
    spec("IMPACT53_AnyPlatform", "PILLS", [(1852.71, "youtube"), (1853.21, "instagram"), (1853.75, "whatever")], hold=2.6, label="I LEAD YOUR TEAM",
         items=["YouTube", "Instagram", "Any platform"]),
    spec("IMPACT54_TheBridge", "NODES", [(1868.6, "founder"), (1869.58, "and"), (1870.09, "content")], hold=1.6, label="THE ONE IN BETWEEN",
         items=["Founder", "Bridge", "Content team"]),
    spec("IMPACT55_TwoLanguages", "PILLS", [(1872.29, "business"), (1873.65, "content")], hold=2.6, label="SPEAKS BOTH LANGUAGES",
         items=["Business", "Content"]),
    spec("IMPACT56_DoneForYou", "KINETIC", [(1927.22, "done"), (1931.49, "disconnected")], hold=1.6, head="Done for you agency", sub="disconnected from you"),
    spec("IMPACT57_InYourBusiness", "KINETIC", [(1948.57, "someone"), (1950.75, "business")], hold=2.4, head="Someone in your business", pill="business"),
]

# pass 3 (overnight, after the coverage check): fill the longest graphic-free non-board stretches (35-55 s)
NEW += [
    spec("IMPACT58_NewPeople", "KINETIC", [(428.66, "people"), (430.34, "three")], hold=2.4, head="New people", sub="entering the 3 to 6 month cycle"),
    spec("IMPACT59_AlreadyWorking", "KINETIC", [(586.11, "already"), (586.95, "working")], hold=2.4, head="Already working", sub="during the 3 to 6 months"),
    spec("IMPACT60_TrainYourTeam", "KINETIC", [(705.97, "train"), (707.19, "team")], hold=2.2, head="Train your team", pill="team"),
    spec("IMPACT61_Banger", "METRIC", [(904.27, "banger")], hold=3.5, label="WHEN YOU GET A", big="Banger"),
    spec("IMPACT62_SetExpectations", "KINETIC", [(938.32, "set"), (938.76, "expectations")], hold=2.6, head="Set the right expectations", pill="expectations"),
    spec("IMPACT63_YouTubeStudio", "METRIC", [(970.5, "studio")], hold=3.0, label="YOUR TEAM ONLY SEES", big="YouTube Studio"),
    spec("IMPACT64_EnoughValue", "KINETIC", [(1410.22, "enough"), (1412.29, "cta")], hold=2.2, head="Enough value", sub="before the CTA"),
    spec("IMPACT65_MorePeopleSee", "KINETIC", [(1452.45, "more"), (1453.17, "cta")], hold=2.0, head="More people see your CTA", pill="CTA"),
    spec("IMPACT66_FreeRoadmap", "METRIC", [(1566.5, "free")], hold=3.2, label="ALEX HORMOZI", big="Free roadmap"),
    spec("IMPACT67_TwoRealities", "MAP3", [(1876.69, "editor"), (1886.91, "founder")], hold=3.0, lead=0.2, label="TWO REALITIES",
         rows=[["Editor", "Monday's video"], ["Founder", "The business"]]),
]

def in_board(a, b, m=0.7): return any(a < y + m and b > x - m for x, y in BOARD)

keep = [s for s in OLD if not in_board(s["t0"], s["t1"], 0)]
dropped = [s["name"] for s in OLD if s not in keep]
allspec = sorted(keep + NEW, key=lambda s: s["t0"])
problems = []
for s in NEW:
    if in_board(s["t0"], s["t1"]): problems.append(f"{s['name']} touches a board range {s['t0']}-{s['t1']}")
    if not (1.5 <= s["t1"] - s["t0"] <= 26): problems.append(f"{s['name']} duration {s['t1'] - s['t0']:.2f}")
for a, b in zip(allspec, allspec[1:]):
    if b["t0"] < a["t1"] - 0.15: problems.append(f"overlap {a['name']} {a['t0']}-{a['t1']} / {b['name']} {b['t0']}-{b['t1']}")
print("dropped (board):", dropped)
print("new", len(NEW), "total", len(allspec))
for s in NEW: print(f"  {s['name']:28s} {s['t0']:8.2f}-{s['t1']:8.2f} beats {s['beats']}")
print("PROBLEMS:" if problems else "no problems", *problems, sep="\n  ")
if "--write" in sys.argv and not problems:
    json.dump(allspec, open(ROOT + "data/impacts_spec_v2.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote data/impacts_spec_v2.json")
