"""Variety check - "your animations are way too repetitive, all look the same". Two gates, both must exit 0.
usage:
  python aa_variety.py <project> [cues.json]                    PLAN gate, before building
  python aa_variety.py <project> --built <fingerprints.json>    BUILT gate, after building (AX.fingerprints writes the file)

PLAN: reads _axis/cues.json (or the given file): a list of cues, or {"cues": [...]}, each with
  "device" (references/animation-ideas.md table, or "tpl" if no device), "entrance", "camera", "layout", "text"
  (the text reveal: TextEvo dir / style), "start", "end", "track"/"kind".
  Fails: the same device twice in a row, a device used for > 20 % of cues, the same entrance / camera / layout / text
  reveal on either of the 2 cues before, 3+ full-screen scenes in a row with the same device family, and cues missing
  device / entrance / camera / layout.
BUILT: compares what was really built (effects, keyed properties, move lengths, easing, layer mix, camera) - a cue
  labelled differently but built the same way still fails. Fails: a comp >= 70 % similar to either of the 2 comps
  before it, the same motion signature (keyed properties + timings) on > 25 % of comps, and fewer distinct
  signatures than half the comps.
RECIPES (scene library, references/scene-library/): every graphic cue also needs "recipe" (a library id), "variant" (A / B / C)
  and "ref" (the reference it copies: a library reference URL or a still path). Fails: unknown recipe, missing variant / ref,
  the same recipe + variant twice in one video, a recipe used more than 3 times, and a recipe that needs real assets
  (front matter "real_media: required") with no "asset" path on the cue (or a path that does not exist).
Fix the plan / rebuild the flagged comps with a different device, entrance, layout and timing, re-run, then continue.
"""
import collections
import json
import os
import sys

from aa_common import load, tc, work

project = os.path.abspath(sys.argv[1])
issues = []
# recurring elements that are SUPPOSED to repeat (Viewz roadmap revisits, disclaimer card) are left out of every variety rule:
# project.json "recurring_devices" (Viewz sets ["roadmap"]); disclaimer cues / DISCLAIMER* comps are always exempt
P = load(os.path.join(work(project), "project.json"), {}) or {}
RECUR = [str(x).lower() for x in (P.get("recurring_devices") or (["roadmap"] if P.get("viewz") else []))] + ["disclaimer"]


def recurring(name_or_cue):
    if isinstance(name_or_cue, dict):
        if name_or_cue.get("disclaimer"):
            return True
        name_or_cue = " ".join(str(name_or_cue.get(k, "")) for k in ("device", "id"))
    s = str(name_or_cue).lower()
    return any(r in s for r in RECUR)


if "--built" in sys.argv:
    path = sys.argv[sys.argv.index("--built") + 1]
    rows = json.load(open(path, encoding="utf-8"))
    sets = [(r["name"], set(r["tokens"])) for r in rows if not recurring(r["name"])]

    def jac(a, b):
        return len(a & b) / max(1, len(a | b))

    for i, (n, s) in enumerate(sets):
        for back in (1, 2):
            if i - back < 0:
                continue
            pn, ps = sets[i - back]
            j = jac(s, ps)
            if j >= 0.70:
                same = sorted(t for t in s & ps if ":" in t and not t.startswith("mix:"))[:6]
                issues.append(f"{n}: {100 * j:.0f} % the same as {pn} ({back} before) - shared: {', '.join(same)}"
                              " -> rebuild with another device / entrance / layout / timing")
    # motion signature = which properties move and how long (ignores effects/text content)
    sig = collections.Counter()
    for n, s in sets:
        sig[tuple(sorted(t for t in s if t.count(":") >= 3))] += 1
    total = len(sets)
    for k, c in sig.most_common():
        if k and total >= 4 and c / total > 0.25:
            issues.append(f"one motion signature on {c}/{total} comps ({100 * c / total:.0f} %, max 25 %): {', '.join(k[:5])}")
    if total >= 6 and len(sig) < total / 2:
        issues.append(f"only {len(sig)} distinct motion signatures for {total} comps - at least {total // 2 + 1}")
    print(f"{total} built comps, {len(sig)} motion signatures, {len(issues)} variety issues")
else:
    path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(work(project), "cues.json")
    data = json.load(open(path, encoding="utf-8"))
    cues = data.get("cues", data) if isinstance(data, dict) else data
    cues = sorted([c for c in cues if isinstance(c, dict) and not recurring(c)], key=lambda c: float(c.get("start", 0)))

    def dev(c):
        return str(c.get("recipe") or c.get("device") or c.get("tpl") or "?").lower()

    LIB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "references", "scene-library")
    recipes = {}
    for r, _, fs in os.walk(LIB):
        for f in fs:
            if f.endswith(".md") and f.upper() not in ("INDEX.MD", "LESSONS.MD", "README.MD"):
                txt = open(os.path.join(r, f), encoding="utf-8").read()
                fm = txt.split("---")[1] if txt.startswith("---") else ""
                meta = dict((ln.split(":", 1)[0].strip(), ln.split(":", 1)[1].strip()) for ln in fm.splitlines() if ":" in ln)
                recipes[meta.get("id") or f[:-3]] = meta
    if recipes:
        used = collections.Counter()
        for c in cues:
            t, cid, rid = tc(float(c.get("start", 0))), c.get("id", "?"), str(c.get("recipe") or "")
            if not rid:
                issues.append(f"{t} {cid}: no \"recipe\" - pick one from references/scene-library/INDEX.md")
                continue
            if rid not in recipes:
                issues.append(f"{t} {cid}: unknown recipe '{rid}' (not in references/scene-library)")
                continue
            if not c.get("variant"):
                issues.append(f"{t} {cid}: recipe {rid} without \"variant\" (A / B / C from the recipe)")
            if not c.get("ref"):
                issues.append(f"{t} {cid}: no \"ref\" - name the reference this scene copies (recipe reference URL or a still)")
            used[(rid, str(c.get("variant", "")).upper())] += 1
            if recipes[rid].get("real_media", "optional").lower() == "required":
                a = c.get("asset")
                if not a:
                    issues.append(f"{t} {cid}: {rid} needs real material ({recipes[rid].get('assets')}) - set \"asset\" to the file, or ask the client")
                elif not any(os.path.exists(x if os.path.isabs(x) else os.path.join(project, x)) for x in (a if isinstance(a, list) else [a])):
                    issues.append(f"{t} {cid}: asset not found: {a}")
        for (rid, v), k in used.items():
            if k > 1:
                issues.append(f"recipe {rid} variant {v or '?'} used {k} times - use another variant or recipe")
        per = collections.Counter()
        for (rid, _), k in used.items():
            per[rid] += k
        for rid, k in per.items():
            if k > 3:
                issues.append(f"recipe {rid} used {k} times (max 3 per video)")

    for c in cues:
        miss = [k for k in ("device", "entrance", "camera", "layout") if not c.get(k) and not (k == "device" and c.get("tpl"))]
        if miss:
            issues.append(f"{tc(float(c.get('start', 0)))} {c.get('id', '?')}: missing {', '.join(miss)}")
    for i, b in enumerate(cues):
        t = tc(float(b.get("start", 0)))
        if i and dev(cues[i - 1]) == dev(b):
            issues.append(f"{t} {b.get('id', '?')}: same device as previous ({dev(b)}) - pick another device for this beat")
        for k in ("entrance", "camera", "layout", "text"):
            for back in (1, 2):
                if i - back >= 0 and b.get(k) and str(b.get(k)).lower() == str(cues[i - back].get(k) or "").lower():
                    issues.append(f"{t} {b.get('id', '?')}: same {k} as {back} cue(s) before ({b.get(k)})")
                    break
    n = len(cues)
    for d, k in collections.Counter(dev(c) for c in cues).most_common():
        if n >= 8 and k / n > 0.20:
            issues.append(f"device '{d}' used {k}/{n} times ({100 * k / n:.0f} %) - max ~20 %")
    full = [c for c in cues if str(c.get("kind") or c.get("track") or "").lower() in ("full", "fullscreen", "full-screen", "scene")]
    for i in range(len(full) - 2):
        if len({dev(full[i]), dev(full[i + 1]), dev(full[i + 2])}) < 3:
            issues.append(f"{tc(float(full[i].get('start', 0)))}: 3 full-screen scenes in a row reuse a device - alternate with an overlay or real clip")
    print(f"{n} cues, {len(set(dev(c) for c in cues))} different devices, {len(issues)} variety issues")
for i in issues:
    print("  " + i)
sys.exit(1 if issues else 0)
