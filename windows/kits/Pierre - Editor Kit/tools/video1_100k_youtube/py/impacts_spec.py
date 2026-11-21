"""Impact animation spec (edit-timeline seconds from the re-transcription of the final cut).
Writes data/impacts_spec.json. Beat times are absolute edit seconds; the AE builder makes them comp-relative.
Rules: host's words only; no claim-type numbers (skipped list in the morning report); one idea per graphic."""
import json

LAYOUT_BOARD = [(29.56, 44.08), (185.0, 228.2), (991.2, 1308.08), (1598.28, 1748.8)]
def board(t): return any(a <= t <= b for a, b in LAYOUT_BOARD)

S = []
def add(name, card, t0, t1, tpl, **kw):
    S.append(dict(name=name, card=card, t0=t0, t1=t1, tpl=tpl, board=board(t0), **kw))

# Step cards [typography/title-demote-to-label]
steps = [(1, "Define your ICP", 47.20), (2, "The 3-6 month lag", 164.75), (3, "What content should you make", 590.45),
         (4, "When a video does not perform", 1116.60), (5, "A conversion machine", 1308.55), (6, "Iterate faster than you plan", 1749.50)]
for n, title, t in steps:
    add(f"STEP0{n}_Card", "typography/title-demote-to-label", t, t + 2.8, "STEP", num=f"STEP 0{n}", title=title, beats=[t])

add("IMPACT01_SalesNotViews", "typography/lead-word-zoom-assemble + strike", 50.00, 52.70, "KINETIC",
    head="Sales", sub="not random views", strike="views", beats=[50.22, 51.10])
add("IMPACT02_KnownLikedTrusted", "typography/pill-slot-cycle", 53.90, 57.20, "PILLS",
    label="YOUR ICP", items=["Known", "Liked", "Trusted"], beats=[54.18, 54.84, 55.60])
add("IMPACT03_ICPSheetLower3", "ui-entrance/list-reveal (lower third)", 90.30, 94.80, "LOWER3",
    tag="FREE", text="ICP sheet in the description", beats=[90.52])
add("IMPACT04_FilterKLT", "ui-entrance/bezier-source-converge-merge + interaction/chip-grid-single-select", 104.80, 111.70, "FILTER",
    label="THE FILTER", items=["Know me", "Like me", "Trust me"], beats=[105.00, 109.64, 110.31, 110.99])
add("IMPACT05_KLTMap", "ui-entrance/list-reveal", 111.60, 118.60, "MAP3",
    label="WHERE IT COMES FROM", rows=[["Known", "Views"], ["Liked", "Personality"], ["Trusted", "Proof"]], beats=[111.75, 113.47, 116.29])
add("IMPACT06_ProofLevels", "data/gauge-readout-moves (3-step meter)", 119.10, 134.40, "LEVELS",
    label="THREE LEVELS OF PROOF", rows=["What you say", "What others say", "What your ICP experiences"], tags=["WEAKEST", "BETTER", "BEST"],
    beats=[121.59, 125.78, 129.92])
add("IMPACT07_15_85", "data/chart-live-moves (split bar)", 176.00, 184.80, "SPLIT",
    segs=[[15, "TODAY"], [85, "IN 3-6 MONTHS"]], beats=[176.26, 181.74])
add("IMPACT08_Trap", "effects/impact-feedback (mistake card)", 273.40, 276.60, "METRIC",
    big="Changing strategy", label="THE BIGGEST TRAP", beats=[273.65])
add("IMPACT09_MQLs", "data/gauge-readout-moves (metric card)", 298.90, 302.40, "METRIC",
    big="MQLs", label="THE GOLDEN METRIC", sub="MARKETING QUALIFIED LEADS", beats=[299.18])
add("IMPACT10_TrackingLink", "interaction/type-and-filter (typed URL)", 383.90, 389.20, "TYPE",
    label="ONE LINK PER VIDEO", text="yourwebsite.com/yt/147", beats=[384.29])
add("IMPACT11_Pipeline", "ui-entrance/list-reveal on a flow line", 605.90, 612.80, "NODES",
    label="EVERY VIDEO", items=["Idea", "Packaging", "Script", "Edit", "Publish", "Data"], beats=[606.22, 606.92, 608.81, 609.69, 611.11, 612.00])
add("IMPACT12_PeopleBuyYou", "typography/lead-word-zoom-assemble", 638.70, 641.40, "KINETIC",
    head="People buy you", pill="you", beats=[638.98])
add("IMPACT13_70_20_10", "data/chart-live-moves (stacked bar)", 841.50, 853.20, "SPLIT",
    segs=[[70, "WHAT ALREADY WORKS"], [20, "ADJACENT"], [10, "NEW WILD IDEAS"]], beats=[841.83, 847.18, 850.38])
add("IMPACT14_ViewsNoSales", "data/chart-live-moves (callback to hook)", 872.50, 877.40, "CHART",
    up="VIEWS", flat="SALES", beats=[875.33, 876.20])
add("IMPACT15_DontTrack", "typography/lead-word-zoom-assemble", 1322.30, 1325.20, "KINETIC",
    head="Don't track", sub="don't care", beats=[1322.50, 1323.60])
add("IMPACT16_FivePlaces", "ui-entrance/list-reveal (5 slots)", 1331.30, 1334.80, "SLOTS",
    label="CTAS IN FIVE PLACES", n=5, beats=[1331.55])
add("IMPACT17_LowerThirdDemo", "ui-entrance/list-reveal (live lower third)", 1510.00, 1515.00, "LOWER3",
    tag="FREE", text="ICP sheet in the description", beats=[1510.12])
add("IMPACT18_SpeedOfAction", "typography/lead-word-zoom-assemble", 1804.40, 1807.20, "KINETIC",
    head="Speed of action", beats=[1804.67])
add("IMPACT19_BuildHireTrain", "typography/pill-slot-cycle", 1840.30, 1846.00, "PILLS",
    label="FRACTIONAL HEAD OF MEDIA", items=["Build", "Hire", "Train"], beats=[1840.52, 1841.08, 1841.58])
add("IMPACT20_100kReprise", "data/odometer-digit-roll (reprise)", 1915.50, 1920.00, "COUNTER",
    value=100000, label="PER MONTH", sub="NOT A GUARANTEE", beats=[1915.74, 1916.32, 1918.76])
add("END_Card", "outro/logo-shrink-wordmark-lockup", 1965.48, 1969.48, "END", beats=[1965.48])

json.dump(S, open(r"F:/Adobe PR X Claude/allegory1/_pipeline/data/impacts_spec.json", "w", encoding="utf-8"), indent=1)
tot = sum(s["t1"] - s["t0"] for s in S if s["tpl"] != "END")
print(len(S), "graphics;", f"{tot:.1f}s on screen = {100 * tot / 1965.48:.1f}% of runtime;", sum(1 for s in S if s["board"]), "over the board")
