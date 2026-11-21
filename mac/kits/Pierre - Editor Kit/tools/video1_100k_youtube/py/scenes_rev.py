"""scenes_rev.py : client revisions 2026-10-12 (V11).  New comps (ids 147+) -> data/scenes_rev.json; the $ fix edits the N50 entry in data/scenes_extra2.json.
Timeline times are snapped to the words the host says (data/words_now.json; the A-roll cut is unchanged apart from one blade at 185.4 s).
  147 R1  1:00   lower third + PDF icon  "Download your free ICP sheet / in the description"
  148 R4  9:30   definition card (TAM style) "YouTube strategist"  (the word is said at 9:30.8; client note marked 9:21)
  149 R5  15:46  awareness ladder: unaware -> problem -> solution -> offer -> most aware (replaces the busy board moves while he explains)
  150 R6  25:01  CTA in the video + link in the description -> hidden YouTube VSL (replaces the dollar highlight BH_12)
  151 R7  28:51  people icons: founder 1 / the one in between / content team 8 (replaces the user's IMPACT54 "THE ONE IN BETWEEN")
  152 R8  29:32  lower third + link icon "Link in the description"
"""
import json, re
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
norm = lambda s: re.sub(r"[^a-z0-9%$]", "", s.lower())
NW = [norm(w["w"]) for w in W]


def t_at(phrase, near, win=4.0):
    toks = [norm(t) for t in phrase.split()]
    best = None
    for i in range(len(W) - len(toks) + 1):
        if abs(W[i]["s"] - near) > win: continue
        if all(NW[i + k] == toks[k] for k in range(len(toks))):
            if best is None or abs(W[i]["s"] - near) < abs(W[best]["s"] - near): best = i
    if best is None: raise SystemExit("phrase not found: %r near %s" % (phrase, near))
    return W[best]["s"]


OUT = []
def add(**k): OUT.append(k)

# R1 lower third with PDF icon (between the user's "Your best customers" caption, which ends 60.08, and the 200K scene at 64.16)
add(id="147_R1_icp_download", mode="overlay", tpl="L3ICON", icon="pdf", lines=["Download your free ICP sheet", "in the description"], beats=[60.2], t0=60.2, t1=64.05, wipe=False)
# R4 definition card at "YouTube strategist"
ts = t_at("youtube strategist", 570.8)
add(id="148_R4_def_yt_strategist", mode="overlay", tpl="DEF", tag="YOUTUBE STRATEGIST",
    text="A YouTube expert who decides what videos to make and how to package them so they get views and sales",
    beats=[ts], t0=round(ts - 0.2, 3), t1=round(ts + 6.6, 3), wipe=False)
# R5 awareness ladder (after he names the stages on Miro, while he explains each one)
b = [t_at("unaware is people", 947.5), t_at("problem aware which", 958.8), t_at("the next level", 964.8), t_at("they're offer aware", 976.1), t_at("is most aware", 980.4)]
b = [b[0], b[1], t_at("solution aware solution", 965.9), t_at("offer aware offer", 976.9), t_at("most aware when", 980.6)]
add(id="149_R5_awareness", mode="scene", tpl="LADDER", title="LEVELS OF AWARENESS", items=["Unaware", "Problem aware", "Solution aware", "Offer aware", "Most aware"],
    defs=["Do not know they have a problem", "Know the problem but not the solution", "Know solutions exist", "Know your solution", "Ready to buy"],
    beats=b, t0=946.0, t1=985.95, wipe=True)
# R6 CTA in the video + link in the description -> hidden YouTube VSL (exactly over the old dollar highlight BH_12 1500.96-1511.60)
add(id="150_R6_cta_to_vsl", mode="scene", tpl="CONVERGE", title="EVERY VIDEO SENDS PEOPLE TO", items=["CTA in the video", "Link in the description"], target="Hidden YouTube VSL",
    beats=[1501.35, 1501.95, t_at("from that video", 1503.1)], t0=1500.96, t1=1511.6, wipe=True)
# R7 people icons (the user's IMPACT54 sits at 1734.0; start where he says "this one guy that was in between")
add(id="151_R7_people", mode="scene", tpl="PEOPLE", labels=["Founder", "Content team"],
    beats=[t_at("one guy", 1731.8), t_at("the founder", 1734.1) + 0.6, t_at("content team and he", 1736.2)], t0=1731.5, t1=1738.6, wipe=False)
# R8 link on screen in the description
add(id="152_R8_link_description", mode="overlay", tpl="L3ICON", icon="link", lines=["Link in the description"], beats=[1772.6], t0=1772.6, t1=1777.9, wipe=False)

json.dump(OUT, open(D + "scenes_rev.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for o in OUT: print("%-26s %-8s %-9s %8.2f-%8.2f  beats %s" % (o["id"], o["mode"], o["tpl"], o["t0"], o["t1"], [round(x, 2) for x in o["beats"]]))

# R2: dollar signs in the N50 scene (same id, rebuilt in place)
p = D + "scenes_extra2.json"; S = json.load(open(p, encoding="utf-8"))
for o in S:
    if o["id"] == "111_N50_example_200k_1m":
        o["title"] = "People at $200K a month"; o["items"] = ["Do not watch $200K videos", "Watch videos for $1M a month"]
        print("N50 ->", o["title"], o["items"])
json.dump(S, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
