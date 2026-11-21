"""close_gaps.py -> data/close_gaps.json: graphics that leave a short gap (< MAX_GAP s) before the next graphic are stretched to touch it.
Default: the earlier comp's END moves to the next start. START_EARLY: the later comp starts earlier instead (host scenes that should
open on the line before them). Read by ae/lib.jsx (CF.PLACED) and py/body_spec.py; applied in Premiere by ppro/close_gaps.jsx."""
import json
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
MAX_GAP = 1.5
START_EARLY = {"HOOK_03_NAMETAG"}   # "If you don't know me, my name is..." belongs to the name-tag host scene, not the chart
T = json.load(open(D + "timeline25.json"))
C = sorted([c for c in T["comps"] if c[3] >= 1 and (c[0].startswith("HOOK") or c[0].startswith("BODY"))], key=lambda c: c[1])
out = {}
for a, b in zip(C, C[1:]):
    g = round(b[1] - a[2], 3)
    if 0 < g < MAX_GAP:
        if b[0] in START_EARLY and (len(b) < 5 or b[4] == 0): out.setdefault(b[0], {})["start"] = a[2]
        else: out.setdefault(a[0], {})["end"] = b[1]
json.dump(out, open(D + "close_gaps.json", "w"), indent=1)
for k, v in out.items(): print(k, v)
