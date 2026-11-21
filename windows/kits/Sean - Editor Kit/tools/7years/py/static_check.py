"""static_check.py - empty / static stretches in the full-screen comps (review/seq: one frame every 0.5 s).
first = first frame with any content; static = a stretch >= 2.5 s where consecutive frames differ in < 0.01 % of pixels
by more than 40 levels, measured after undoing the known push-in (so the push-in alone does not count as motion)."""
import glob, re, os, sys, json, numpy as np
from PIL import Image
SPEC = json.load(open("data/gfx_spec.json"))["cues"]
DUR = {c["name"]: c["dur"] for c in SPEC}
VIS = {c["name"]: c.get("pdur", c["dur"]) for c in SPEC}   # visible length in Premiere (trimmed clips)
def unzoom(img, t, dur):   # undo the comp's push-in (CTRL null scales 100 -> 106 about the frame centre over the comp)
    k = (100 + 6 * t / dur) / 100.0; w, h = img.size
    return img.transform((w, h), Image.AFFINE, (k, 0, w / 2 * (1 - k), 0, k, h / 2 * (1 - k)), resample=Image.BILINEAR)
seq = {}
for f in sorted(glob.glob("review/seq/*.png")):
    m = re.match(r"(.+)_(\d{6})\.png$", os.path.basename(f)); seq.setdefault(m.group(1), []).append((int(m.group(2)) / 1000, f))
bad = 0
for name, fr in sorted(seq.items()):
    fr = [(t, f) for t, f in fr if t <= VIS[name] - 0.05]
    ims = [(t, np.asarray(unzoom(Image.open(f).convert("L"), t, DUR[name]).resize((960, 540)), dtype=np.int16)) for t, f in fr]
    first = next((t for t, a in ims if (a > 70).mean() > 0.002), None)
    ch = [0.0] + [float((np.abs(ims[i][1] - ims[i - 1][1]) > 40).mean() * 100) for i in range(1, len(ims))]
    runs, s0 = [], 0
    for i in range(1, len(ims)):
        if ch[i] > 0.01:
            if ims[i - 1][0] - ims[s0][0] >= 2.5: runs.append((round(ims[s0][0], 1), round(ims[i - 1][0], 1)))
            s0 = i
    if ims[-1][0] - ims[s0][0] >= 2.5: runs.append((round(ims[s0][0], 1), round(ims[-1][0], 1)))
    flag = first is None or first > 0.6 or bool(runs); bad += flag
    print(("FLAG " if flag else "ok   ") + name, ("first %.1fs" % first) if first is not None else "EMPTY", "static:", runs)
print("flagged", bad, "of", len(seq))
