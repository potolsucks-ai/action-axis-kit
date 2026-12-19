"""Idea gate (hard rule 16): every graphic must SHOW something happening, not put his words in a box. usage: python aa_ideas.py <project> [cues.json]
Needs per graphic cue: object, action, why, ideas (3), and beats (2+) on full-screen scenes. Text-only cues: "text_only": true, at most 1 in 4 and never two in a row.
Each beat = "spoken word(s): what changes". With _axis/cut_words.json the word must be said inside the cue, in the order of the beats;
the real times are written to _axis/event_plan.md (the narration timeline the scene is built from).
Exit 0 = IDEAS OK. It checks the plan's wording; the sound-off page (mockups/mute.html) checks the pictures."""
import difflib
import json
import os
import re
import sys

from aa_common import tc, work

LAYOUT = set("a an the of with and in on to for his her one two three four five small big large white glass dark light green split side full screen "
             "card cards text list lists pill pills panel panels box boxes tile tiles chip chips flow caption captions statement quote stat stats number numbers "
             "checklist compare comparison row rows column columns grid title heading label labels line key kinetic layout roadmap shape shapes circle icon icons "
             "bar bars chart graph progress word words typography block blocks".split())
ENTER = re.compile(r"^\W*(it |they |the \w+ |text |words? |rows? |cards? |items? |each \w+ )*"
                   r"(appears?|fades?|slides?|pops?|comes?|enters?|reveals?|animates?|shows?|highlights?|types?|zooms?|moves?)( \w+){0,5}\W*$", re.I)


def words(s):
    return re.findall(r"[a-z]+", str(s or "").lower())


def norm(s):
    return re.sub(r"[^a-z0-9]", "", str(s).lower())


def beat_times(c, spoken):
    """[(time or None, word, change)] - every beat found forward-only in what he says during the cue."""
    st, en = float(c.get("start", 0)), float(c.get("end", c.get("start", 0)))
    W = [(w[0], norm(w[2])) for w in spoken if st - 0.3 <= w[0] <= en + 0.3 and norm(w[2])]
    out, i = [], 0
    for b in c.get("beats") or []:
        word, _, change = str(b).partition(":")
        want = [norm(x) for x in word.split() if norm(x)]
        same = lambda a, b: a == b or (len(b) >= 4 and difflib.SequenceMatcher(None, a, b).ratio() >= 0.74)   # names the transcript misspells
        hit = next((k for k in range(i, len(W) - len(want) + 1) if want and all(same(W[k + j][1], x) for j, x in enumerate(want))), None)
        out.append((W[hit][0] if hit is not None else None, word.strip(), change.strip()))
        i = hit + 1 if hit is not None else i
    return out


def check(cues, spoken=None, plan=None):
    issues, text_only = [], []
    cues = sorted((c for c in cues if isinstance(c, dict)), key=lambda c: float(c.get("start", 0)))
    cues = [c for c in cues if not c.get("disclaimer") and str(c.get("kind", "")).lower() not in ("broll", "clip")]
    prev = False
    for c in cues:
        at = f"{tc(float(c.get('start', 0)))} {c.get('id', '?')}"
        if c.get("text_only"):
            text_only.append(at)
            if prev:
                issues.append(f"{at}: second text-only graphic in a row")
            prev = True
            continue
        prev = False
        miss = [k for k in ("object", "action", "why") if not words(c.get(k))]
        if miss:
            issues.append(f"{at}: no {', '.join(miss)} (planned as: {str(c.get('visual') or c.get('recipe') or '?')[:60]})")
        if words(c.get("object")) and not [w for w in words(c["object"]) if w not in LAYOUT]:
            issues.append(f"{at}: object \"{c['object']}\" is a text layout, not a thing")
        if words(c.get("action")) and (len(words(c["action"])) < 5 or ENTER.match(str(c["action"]))):
            issues.append(f"{at}: action \"{c['action']}\" is only an entrance - what changes?")
        beats = c.get("beats")
        if str(c.get("kind", "")).lower().startswith("full") and (not isinstance(beats, list) or len([b for b in beats if words(b)]) < 2):
            issues.append(f"{at}: needs 2-5 beats (word: what changes)")
        if spoken and isinstance(beats, list):
            rows = beat_times(c, spoken)
            for t, word, change in rows:
                if t is None:
                    issues.append(f"{at}: beat \"{word[:30]}\" - he does not say that here (or not in this order); use his exact word")
            if plan is not None:
                plan.append((at, c, rows))
        ideas = c.get("ideas")
        if not isinstance(ideas, list) or len({str(x).strip().lower() for x in ideas if str(x).strip()}) < 3:
            issues.append(f"{at}: needs 3 different ideas")
    if cues and len(text_only) > max(1, len(cues) // 4):
        issues.append(f"{len(text_only)} of {len(cues)} graphics are text only (max 1 in 4)")
    return cues, text_only, issues


if __name__ == "__main__":
    project = os.path.abspath(sys.argv[1])
    path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(work(project), "cues.json")
    data = json.load(open(path, encoding="utf-8"))
    wp = os.path.join(work(project), "cut_words.json")
    spoken = sorted(json.load(open(wp, encoding="utf-8"))["words"], key=lambda w: w[0]) if os.path.exists(wp) else None
    plan = []
    cues, t, issues = check(data.get("cues", []) if isinstance(data, dict) else data, spoken, plan)
    if plan:
        L = ["# Event plan: what changes on which word (times measured from his audio)", ""]
        for at, c, rows in plan:
            L += [f"## {at}  {c.get('object', '')}", "", "| Sequence time | He says | What changes |", "|---|---|---|"]
            L += [f"| {tc(x) if x is not None else '**not said**'} | {w} | {ch} |" for x, w, ch in rows]
            L += [f"| {tc(float(c.get('end', 0)))} | | finished picture has held, graphic leaves |", ""]
        open(os.path.join(work(project), "event_plan.md"), "w", encoding="utf-8").write("\n".join(L))
    if not os.path.exists(os.path.join(work(project), "idea_notes.md")):
        issues.insert(0, "no _axis/idea_notes.md - study the reference / this client's earlier video first (references/scene-ideas.md step 1)")
    print(f"{len(cues)} graphics, {len(t)} text only: " + ("IDEAS OK" if not issues else f"{len(issues)} issues - rethink, see references/scene-ideas.md"))
    for i in issues:
        print("  " + i)
    sys.exit(1 if issues else 0)
