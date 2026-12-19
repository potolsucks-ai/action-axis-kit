"""TEXT FIT gate (editor 2026-12-18: "the text are out of the phone" B30, B45 vet text past its bubble, B43 "the text
position the ui is not correct", B02 chips over "Sources"). Uses the settled rects in AX.timingDump output.

For every text layer, its box = the smallest shape layer whose rect contains the text's centre.
FAIL OVERFLOW    the text runs past its box edge by > 2 px (wrap it with \\n or widen the box)
FAIL OFF-CENTRE  a small box (height < 3x the text height) and the text centre is > 20 % of the box height off its middle
FAIL COLLIDE     two text layers' rects overlap by > 4 px when neither box contains the other

usage: python aa_textfit_check.py PROJ "<timing dump glob>" [<snapshot.tsv> to check only comps on the timeline]
Exit 1 on any fail.
"""
import glob, json, sys

pat = sys.argv[2]
placed = None
if len(sys.argv) > 3:
    placed = {l.split("\t")[7].split("/")[0] for l in open(sys.argv[3], encoding="utf-8") if l.count("\t") >= 7}
fails, n = [], 0
area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
inside = lambda p, r: r[0] <= p[0] <= r[2] and r[1] <= p[1] <= r[3]
for f in sorted(glob.glob(pat)):
    for name, C in json.load(open(f, encoding="utf-8")).items():
        if placed is not None and name not in placed:
            continue
        T = [x for x in C["layers"] if x["type"] == "text" and x["rect"] and x["text"].strip()]
        S = [x for x in C["layers"] if x["type"] == "shape" and x["rect"] and not x.get("full") and area(x["rect"]) > 400]
        for t in T:
            n += 1
            r = t["rect"]; c = ((r[0] + r[2]) / 2, (r[1] + r[3]) / 2)
            boxes = sorted([s for s in S if inside(c, s["rect"])], key=lambda s: area(s["rect"]))
            if not boxes:
                continue
            b = boxes[0]["rect"]
            over = max(b[0] - r[0], r[2] - b[2], b[1] - r[1], r[3] - b[3])
            if over > 2:
                fails.append(f"OVERFLOW   {name}: '{t['text'][:40]}' runs {over} px past its box")
                continue
            bh, th = b[3] - b[1], r[3] - r[1]
            if bh < 3 * th and abs(c[1] - (b[1] + b[3]) / 2) > 0.2 * bh:
                fails.append(f"OFF-CENTRE {name}: '{t['text'][:40]}' sits {c[1] - (b[1] + b[3]) / 2:+.0f} px off its box middle (box h {bh})")
        for i, a in enumerate(T):
            for b2 in T[i + 1:]:
                ra, rb = a["rect"], b2["rect"]
                ox, oy = min(ra[2], rb[2]) - max(ra[0], rb[0]), min(ra[3], rb[3]) - max(ra[1], rb[1])
                swap = lambda x, y: x.get("acts") and abs(max(float(t) for t in x["acts"]) - y["start"]) < 0.1   # x fades off on y's frame
                if swap(a, b2) or swap(b2, a):
                    continue
                if ox > 4 and oy > 4 and a["out"] - b2["start"] > 0.05 and b2["out"] - a["start"] > 0.05:   # a swap on the same frame is not a collision
                    fails.append(f"COLLIDE    {name}: '{a['text'][:24]}' x '{b2['text'][:24]}' overlap {ox}x{oy} px")
print("\n".join(fails))
print(f"TEXT FIT OK ({n} texts)" if not fails else f"TEXT FIT FAIL: {len(fails)}")
sys.exit(1 if fails else 0)
