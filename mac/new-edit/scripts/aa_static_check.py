"""STATIC SCENE gate (editor 2026-12-18: "why is all animation static? ... it could start by searching on google then the
results come, not just a static page"). 23 of 35 full scenes had nearly every layer on screen at frame 1 and passed every other check.

A full-screen scene acts out what the host says: only its frame (window, phone, card shell) is there on frame 1, the rest arrives as
actions on the words (types, loads row by row, opens, pushes, draws, counts). This reads AX.timingDump output (layer start times).

FAIL  STATIC     >= 70 % of the visible layers are on screen in the first 0.1 s and never change after (a focus camera move counts as change) (and the scene is longer than 2.5 s)
FAIL  IDLE       nothing new starts for > 3.0 s while she is still talking (gap between layer starts, final hold excluded)
FAIL  FROZEN     with --stills PROJ/_axis/qc/motion: nothing on screen moves for > 0.6 s, the end hold included. Objects travel, then keep a little life
Layers that animate in place with an effect (typing, draw, grow) count by their start, so a scene can pass on those alone.

usage: python aa_static_check.py PROJ "<timing dump glob>" [<snapshot.tsv> to check only comps on the timeline] [--stills PROJ/_axis/qc/motion]
Exit 1 on any fail.
"""
import glob, json, os, re, sys

stills = None
if "--stills" in sys.argv:
    i = sys.argv.index("--stills")
    stills = sys.argv[i + 1]
    del sys.argv[i:i + 2]


def frozen(folder):
    """longest stretch (s) in which no 8 fps still differs from the one before, and where it starts"""
    import numpy as np
    from PIL import Image
    fr = sorted(glob.glob(os.path.join(glob.escape(folder), "f*.png")))
    if len(fr) < 3:
        return None
    try:
        step = float(open(os.path.join(folder, "_step.txt")).read())
    except (OSError, ValueError):
        step = 1 / 8
    ims = [np.asarray(Image.open(f).convert("L").resize((480, 270))).astype(int) for f in fr]
    best, run, at = 0, 0, 0
    for k in range(1, len(ims)):
        run = 0 if (np.abs(ims[k] - ims[k - 1]) > 3).mean() > 0.0005 else run + 1
        if run > best:
            best, at = run, k - run
    return best * step, at * step


proj, pat = sys.argv[1], sys.argv[2]
placed = None
if len(sys.argv) > 3:
    placed = {l.split("\t")[7].split("/")[0] for l in open(sys.argv[3], encoding="utf-8") if l.count("\t") >= 7}
fails, ok = [], 0
for f in sorted(glob.glob(pat)):
    for name, C in json.load(open(f, encoding="utf-8")).items():
        if placed is not None and name not in placed:
            continue
        L = [x for x in C["layers"] if x["type"] not in ("solid", "null", "adjustment") and not x.get("full")]
        full = any(x["type"] == "solid" and x.get("full") for x in C["layers"])
        if not full or not L or C["dur"] <= 2.5:
            continue
        on0 = sum(1 for x in L if x["start"] < 0.1 and not any(0.1 < a < C["dur"] - 0.05 for a in x.get("acts", [])))   # there at frame 1 and never changes
        starts = sorted({round(x["start"], 2) for x in L} | {round(a, 2) for x in L for a in x.get("acts", []) if a < C["dur"]})   # any change counts
        idle = max((b - a for a, b in zip(starts, starts[1:])), default=0.0)
        if on0 >= 0.7 * len(L):
            fails.append(f"STATIC  {name}: {on0}/{len(L)} layers on frame 1 - act it out on her words (type, load, open, push, draw, count)")
        elif idle > 3.0:
            a = max(zip(starts, starts[1:]), key=lambda p: p[1] - p[0])
            fails.append(f"IDLE    {name}: nothing new from {a[0]:.1f} s to {a[1]:.1f} s ({idle:.1f} s) - give that stretch of her words an action")
        else:
            fz = frozen(os.path.join(stills, re.sub(r"[^A-Za-z0-9_\-]", "_", name))) if stills else None
            if fz and fz[0] > 0.6:
                fails.append(f"FROZEN  {name}: nothing moves from {fz[1]:.1f} s for {fz[0]:.1f} s - overlap the moves, then AX.life / drifting light")
            else:
                ok += 1
print("\n".join(fails))
print(f"STATIC SCENES OK ({ok} scenes)" if not fails else f"STATIC SCENES FAIL: {len(fails)} ({ok} ok)")
sys.exit(1 if fails else 0)
