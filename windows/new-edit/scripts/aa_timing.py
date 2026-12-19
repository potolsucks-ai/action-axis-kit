"""aa_timing.py - TIMING GATE for every graphic (hard rule since 2026-12-14, Ryan 2 "Best Franchises").

Why it exists: on Ryan 2 the editor flagged ~15 comps in one review - boxes, separator lines, photos and logos on screen seconds
before their words, text before its box had landed, roadmap rows in random order, a graph drawing before he talked about it.
Every one of those comps had passed AX.smoothCheck + AX.textKeyCheck + designCheck, because none of them looks at TIMING.
Root causes: build engines staggered elements on fixed offsets (a pattern, not speech); a later pass moved only TEXT onto the
words and left boxes / lines / photos behind; the editor re-cut the timeline and nobody re-mapped the words.

Usage (Premiere open, after every AE batch, after every timeline change, and before anything is shown to the editor):
  1. Premiere: AA.snapshot("PROJ/_axis/snapshots/timing.tsv", "<seq>")      (the LIVE timeline)
  2. python aa_diff.py "PROJ" PROJ/_axis/snapshots/timing.tsv --words         (words re-mapped onto the editor's cut)
  3. AE (per .aep): $.evalFile("S/aa_ae.jsx"); $.evalFile("S/aa_timing.jsx");
                    AX.timingDump(null, "PROJ/_axis/qc/timing_<aep>.json")
  4. python aa_timing.py "PROJ" PROJ/_axis/snapshots/timing.tsv PROJ/_axis/qc/timing_*.json [--comp RH_S1_08]
Exit 0 = TIMING OK. Exit 1 = fails listed in PROJ/_axis/qc/timing.md - fix them (move the WHOLE beat: box + text + line +
photo together), then run 1-4 again. Never show a comp that fails.

Checks per graphic clip on the timeline (times are the editor's live sequence):
  EARLY       text / logo / photo shows > 0.6 s before the first time he says its words (names in file names count for images)
  LATE        text shows > 0.5 s after he said its words and he does not say them again near it
  NOT SAID    (listed, not a fail) a text whose words he never says in this clip - check it is a fair label for what he says
  BEFORE BOX  text / image starts before the box it sits in, or less than 0.25 s after it (container first)
  EMPTY WAIT  a box or line waits > 1.5 s for the content inside or right next to it (60 px)
  NEVER SEEN  an element starts after the clip has already ended on the timeline
Roadmap comps (name ends _00 or contains ROADMAP) skip NOT SAID for rows (the list is shown whole, the current name
reveals on its word - its EFFECT Opacity / mosaic clear key is what is checked).
timing_ok.json: {"RH_S1_06": {"TXT 3 ": "context card, he compares against it"}} - layer-name prefixes that may stay NOT SAID.
"""
import argparse
import difflib
import glob
import json
import os
import re
import sys

TICKS = 254016000000.0
STOP = set("""a an the and or of to in on for with at by from is are was be been it its it's this that these those my your our their his her
as so but if then than not no yes very really just also about into over under up down out more most less least every each any all some
i you we they he she me us them do does did done have has had get got can could would should will may might must one two three""".split())
GENERIC = set("logo logos white black dark darkbg bg light png jpg jpeg webp img image photo pic screenshot screen crop cropped final copy new old v".split())
NUMWORD = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "7": "seven", "8": "eight", "9": "nine", "10": "ten"}


def norm(w):
    return "".join(ch for ch in w.lower() if ch.isalnum())


def text_keys(s):
    """Key tokens of an on-screen text: content words (>= 3 letters, not stop words) and real numbers (>= 3 digits, or $ / % / + / K / M)."""
    keys = []
    for raw in re.split(r"[\s·|/–—\-]+", s):
        if not raw:
            continue
        m = re.match(r"^[#$]?(\d[\d,.]*)([kKmM%+x]?)", raw)
        if m:
            lead = m.group(1).split(",")[0].split(".")[0]
            digits = m.group(1).replace(",", "").replace(".", "")
            if raw.startswith("#") or (len(digits) <= 2 and not m.group(2) and not raw.startswith("$")) or m.group(2) == "x":
                continue                         # list index (01, #3) or 1x / 2x labels: not spoken words
            keys.append(("num", lead))
            continue
        w = norm(raw)
        if len(w) >= 3 and w not in STOP:
            keys.append(("word", w))
    return keys


def src_keys(src):
    base = os.path.splitext(src)[0]
    return [("word", w) for w in (norm(x) for x in re.split(r"[_\-.\s\d]+", base)) if len(w) >= 3 and w not in GENERIC and w not in STOP]


def word_hits(key, words, i0, i1):
    """Times (onsets) in words[i0:i1] that say this key. Fuzzy for names (Hotworx ~ Hotworks, PlanetBeach = Planet Beach)."""
    kind, k = key
    out = []
    for i in range(i0, i1):
        a, t = words[i][0], norm(words[i][2])
        if not t:
            continue
        if kind == "num":
            if t == k or t == NUMWORD.get(k, "\0"):
                out.append(a)
            continue
        two = t + (norm(words[i + 1][2]) if i + 1 < len(words) else "")
        if t == k or (len(k) >= 4 and (t.startswith(k) or k.startswith(t) and len(t) >= 4)) \
                or (len(k) >= 5 and len(t) >= 4 and difflib.SequenceMatcher(None, t, k).ratio() >= 0.8) \
                or (len(k) >= 7 and difflib.SequenceMatcher(None, two, k).ratio() >= 0.85):
            out.append(a)
    return out


def area(r):
    return max(0, r[2] - r[0]) * max(0, r[3] - r[1])


def inter(a, b):
    return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))


def gap(a, b):
    dx = max(0, max(a[0], b[0]) - min(a[2], b[2]))
    dy = max(0, max(a[1], b[1]) - min(a[3], b[3]))
    return max(dx, dy)


def tc(t, fps=24):
    f = int(round(t * fps))
    return f"{f // (fps * 3600):02d}:{f // (fps * 60) % 60:02d}:{f // fps % 60:02d}:{f % fps:02d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("snapshot")
    ap.add_argument("dumps", nargs="+")
    ap.add_argument("--comp", action="append", help="only these comps")
    ap.add_argument("--fps", type=float, default=0)
    ap.add_argument("--ok", help="allow-list json (default PROJ/_axis/timing_ok.json)")
    a = ap.parse_args()
    ax = os.path.join(a.project, "_axis")
    W = json.load(open(os.path.join(ax, "cut_words.json"), encoding="utf-8"))
    words = sorted(W["words"], key=lambda w: w[0])
    fps = int(round(a.fps or W.get("fps") or 24))
    ok_list = {}
    p_ok = a.ok or os.path.join(ax, "timing_ok.json")
    if os.path.exists(p_ok):
        ok_list = json.load(open(p_ok, encoding="utf-8"))
    comps = {}
    for pat in a.dumps:
        for p in glob.glob(pat) or [pat]:
            comps.update(json.load(open(p, encoding="utf-8-sig")))
    clips = []
    for line in open(a.snapshot, encoding="utf-8"):
        if line.startswith("#"):
            continue
        f = line.rstrip("\n").split("\t")
        if len(f) < 8 or f[0] != "V" or f[6] not in ("0", "false", "False"):
            continue
        name = f[7]
        comp = name.split("/")[0] if "/" in name else os.path.splitext(name)[0]
        if comp in comps and (not a.comp or comp in a.comp):
            clips.append((int(f[2]) / TICKS, int(f[3]) / TICKS, int(f[4]) / TICKS, comp, int(f[1])))
    clips.sort()
    fails, notes, n_el = [], [], 0
    for st, en, ip, comp, trk in clips:
        C = comps[comp]
        road = bool(re.search(r"_00(_[A-Za-z0-9]+)?$", comp)) or "ROADMAP" in comp.upper() or bool(re.search(r"(^|_)RM_\d+", comp))
        allow = ok_list.get(comp, {})
        seq = lambda ct: st + (ct - ip)
        lo = next((i for i, w in enumerate(words) if w[0] >= st - 1.0), len(words))
        hi = next((i for i, w in enumerate(words) if w[0] > en + 0.5), len(words))
        Ls = [L for L in C["layers"] if L.get("rect")]
        content = [L for L in Ls if not L["full"] and L["type"] in ("text", "footage", "precomp")]
        boxes = [L for L in Ls if not L["full"] and L["type"] in ("shape", "solid")]
        where = f"{comp} (V{trk} {tc(st, fps)})"

        def fail(kind, L, msg):
            fails.append(f"{kind:<11} {where}  {L['name'][:34]:<34} {msg}")

        for L in content:
            n_el += 1
            vis = L["reveal"] if L.get("reveal") is not None else L["start"]
            vs = seq(max(vis, ip))
            if seq(vis) > en - 0.05:
                fail("NEVER SEEN", L, f"starts {seq(vis) - st:.2f} s into a {en - st:.2f} s clip")
                continue
            keys = text_keys(L["text"]) if L["type"] == "text" else src_keys(L["src"] or L["name"])
            if not keys:
                continue
            per = [sorted(t for t in word_hits(k, words, lo, hi) if t >= st - 0.3) for k in keys]
            per = [h for h in per if h]
            hits = sorted(t for h in per for t in h)
            label = (L["text"] or L["src"])[:40]
            if not hits:
                if L["type"] == "text" and not road and not any(L["name"].startswith(p) for p in allow):
                    notes.append(f"NOT SAID   {where}  {L['name'][:34]} \"{label}\" - a label / paraphrase? look at the still: it must belong to what he says right then")
                elif L["type"] != "text":
                    notes.append(f"unchecked  {where}  {L['name'][:34]} (no spoken name for '{label}')")
                continue
            if road and L.get("reveal") is None:
                continue                                         # roadmap rows are shown whole; only reveals are timed
            first = hits[0]
            lead = per[0]                                        # its first spoken word in reading order (said again near the reveal = fine)
            if vs < first - 0.6 and seq(vis) >= st - 0.01 and vis <= ip + 0.05 and any(X.get("full") for X in C["layers"]):
                notes.append(f"FRAME 1    {where}  {L['name'][:34]} \"{label}\" is part of the opening picture (skeleton / scene set-up), said at {first - st:.2f} s - look at the still: a dim slot or label is fine, the answer itself is not")
            elif vs < first - 0.6 and seq(vis) >= st - 0.01:
                fail("EARLY", L, f'"{label}" shows {vs - st:.2f} s, he says it {first - st:.2f} s ({first - vs:.1f} s early)')
            elif vs > lead[0] + 0.5 and not any(vs - 0.5 <= h <= vs + 0.6 for h in lead) and L["type"] == "text":
                fail("LATE", L, f'"{label}" shows {vs - st:.2f} s, he said it {lead[0] - st:.2f} s ({vs - lead[0]:.1f} s late)')
        # containers: content inside a box never before the box has landed; boxes / lines never wait empty
        for B in boxes:
            br = B["rect"]
            thin = min(br[2] - br[0], br[3] - br[1]) < 10
            inside = [L for L in content if not thin and area(br) > 1.05 * area(L["rect"]) and inter(br, L["rect"]) >= 0.85 * area(L["rect"])]
            for L in inside:
                together = abs(L["start"] - B["start"]) <= 0.1 and B.get("land", B["start"]) - B["start"] <= 0.3   # in-place fade, card + content as one unit (2026-12-18)
                housed = any(X is not B and X["start"] <= L["start"] + 0.1 and area(X["rect"]) > 1.05 * area(L["rect"]) and inter(X["rect"], L["rect"]) >= 0.85 * area(L["rect"]) for X in boxes)   # already in its own card: a later highlight/ring is not its container (2026-12-18)
                if not together and not housed and L["start"] < B["start"] + 0.25 and B["start"] > ip + 0.04 and B["start"] <= L["start"] + 6:
                    fail("BEFORE BOX", L, f"starts {seq(L['start']) - st:.2f} s, its box {B['name'][:18]} only starts {seq(B['start']) - st:.2f} s (container first, >= 0.25 s)")
            inner = [X for X in boxes if X is not B and not thin and area(br) > 1.05 * area(X["rect"]) and inter(br, X["rect"]) >= 0.85 * area(X["rect"])]
            near = (inside + inner) or [L for L in content if gap(br, L["rect"]) <= 60]
            if not near:
                continue
            first_c = min(L["start"] for L in near)
            wait = first_c - max(B["land"], ip)
            if wait > 1.5 and seq(first_c) < en and B["start"] <= ip + 0.05 and not thin and area(br) >= 0.12 * 1920 * 1080 and any(X.get("full") for X in C["layers"]):
                notes.append(f"SKELETON   {where}  {B['name'][:34]} window / panel is the opening picture, fills at {seq(first_c) - st:.2f} s - look at the still: it must read as an app or page waiting, never as an empty card")
            elif wait > 1.5 and seq(first_c) < en:
                fail("EMPTY WAIT", B, f"{'line' if thin else 'box'} on screen {seq(max(B['start'], ip)) - st:.2f} s, waits {wait:.1f} s for its content")
    rep = [f"# Timing gate - {len(clips)} graphic clips, {n_el} elements checked", ""]
    rep += ["## FAILS (fix: move the whole beat on his word, then run again)", ""] + (fails or ["none"]) + [""]
    if notes:
        rep += ["## Not checkable automatically (look at the still on his word)", ""] + notes
    out = os.path.join(ax, "qc", "timing.md")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, "w", encoding="utf-8").write("\n".join(rep) + "\n")
    sys.stdout.reconfigure(encoding="utf-8", errors="replace"); print("\n".join(rep[:5 + len(fails)]))
    print(("TIMING OK" if not fails else f"TIMING FAIL: {len(fails)}") + f"  -> {out}")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
