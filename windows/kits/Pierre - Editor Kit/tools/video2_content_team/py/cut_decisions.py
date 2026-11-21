"""cut_decisions.py : V 2/_review/cut_decisions.md from the paper edit + cut.json (moves, removed profanity, claim numbers)."""
import json, re
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
FPS = 25
W = json.load(open(D + "words.json", encoding="utf-8")); C = json.load(open(D + "cut.json", encoding="utf-8")); P = C["pieces"]
keep = set(C["words"])


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return "%02d:%02d:%02d:%02d" % (h, m, sec, f)


def edit_time(src):   # where a source moment lands in the edit (nearest piece)
    for p in P:
        if p["src_in"] - 0.05 <= src <= p["src_out"] + 0.05: return p["edit_in"] / FPS + (src - p["src_in"])
    return None


out = ["# Cut decisions — Pierre Video 2 A-roll", "",
       "Edit: %d pieces, %s (from 38:26 of raw). Paper edit: `_pipeline/data/paper_edit.txt` (every take choice is commented there)." % (len(P), tc(C["frames"] / FPS)), "",
       "## Structure moves (both follow the host's own words)",
       "- **Leadership definition** -> intro (after the problem). He started it at 2:17 and stopped; at 18:34 he says \"I forgot to define this earlier\". The script has it in the intro.",
       "- **Meeting structure** (wins, scorecards, action items, who-what-when) recorded at 23:35 -> right after the weekly meeting system and scorecards. At 23:38 he says: \"for the editor editing this, I think we can put this part as I was talking about the meeting\".",
       "- **Step 4** (daily calls for new people, time study, Eisenhower matrix) is ordered as in the script and his agenda: after the meeting system, before culture.", "",
       "## Profanity removed (B2B; Video 1 precedent) — restore any in Premiere if you prefer the raw delivery", "| source TC | edit TC | word | context |", "|---|---|---|---|"]
for w in W:
    if re.search(r"fuck|shit", w["w"].lower()):
        ctx = " ".join(x["w"] for x in W[max(0, w["i"] - 5): w["i"] + 5])
        if w["i"] in keep: state = "**KEPT**"
        else:
            nb = [i for i in (w["i"] - 1, w["i"] + 1) if i in keep]
            state = tc(edit_time(W[nb[0]]["e"] if nb and nb[0] < w["i"] else (W[nb[0]]["s"] if nb else w["s"])) or 0) if nb else "(line not used)"
        out.append("| %s | %s | %s | %s |" % (tc(w["s"]), state, w["w"], ctx))
out += ["", "## Claim-type numbers the host says (for your sign-off before any goes on screen)"]
claims = [("multiple seven figure(s) directly from organic", 61), ("over 350 million views", 72), ("YouTube manager for Alex Hormozi, Leila Hormozi, Sharran Srivatsaa", 80),
          ("100% of productive meetings finish with who/what/when", 3912), ("3-4 responsibilities / bullet points per team member", 1522), ("time study every 30 minutes for three days", 3218),
          ("daily calls 10 / 20 / 8 minutes", 4045), ("dashboard: three goals per quarter", 5626), ("six team members (example)", 5709)]
EWm = {w["i"]: w for w in json.load(open(D + "edit_words.json", encoding="utf-8"))}
for lab, wi in claims:
    near = min(EWm, key=lambda k: abs(k - wi))
    out.append("- %s  — edit %s" % (lab, tc(EWm[near]["s"])))
open(ROOT + "_review/cut_decisions.md", "w", encoding="utf-8").write("\n".join(out) + "\n")
print("written", sum(1 for l in out if l.startswith("| 0")), "profanity rows")
