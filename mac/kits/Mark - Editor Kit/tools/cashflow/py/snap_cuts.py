"""snap_cuts.py -> data/close_gaps.json: line graphics up with the A-roll cuts (user 2026-10-16: graphics start mid-shot, "misplaced").
start: moves back to the A-roll cut right before it (<= MAX_BACK s, never into the previous graphic).
end:   moves forward to the next A-roll cut when that cut is <= MAX_FWD s away (never into the next graphic).
Skips host scenes (they replace the A-roll anyway) and clips the user split. Read by ae/lib.jsx + py/body_spec.py; applied by ppro/close_gaps.jsx."""
import json, sys
D = r"F:/Adobe PR X Claude/If you dont know cash flow/_pipeline/data/"
MAX_BACK, MAX_FWD, START_FWD, END_BACK, EPS = 2.0, 1.5, 0.25, 0.6, 0.021
SKIP = {"HOOK_01_THESIS", "HOOK_03_NAMETAG", "HOOK_05B_ASSUME"}
T = json.load(open(D + "timeline25.json"))
cuts = sorted(set(round(a[1], 3) for a in T["aroll"][1:]))
C = sorted([c for c in T["comps"] if c[3] >= 1 and (c[0].startswith("HOOK") or c[0].startswith("BODY"))], key=lambda c: c[1])
names = [c[0] for c in C]
out, rep = {}, []
for i, c in enumerate(C):
    n, s, e = c[0], c[1], c[2]
    if n in SKIP or names.count(n) > 1 or (len(c) > 4 and c[4] > 0.001): continue
    prev_end = C[i - 1][2] if i > 0 else 0.0
    next_start = C[i + 1][1] if i + 1 < len(C) else 1e9
    if not any(abs(s - k) < EPS for k in cuts):
        back = [k for k in cuts if s - MAX_BACK <= k < s and k >= prev_end - EPS]
        fwd = [k for k in cuts if s < k <= s + START_FWD and k < e - 1.0]
        if back: out.setdefault(n, {})["start"] = back[-1]; rep.append(f"{n}: start {s:.2f} -> {back[-1]:.2f} ({s - back[-1]:.2f} s earlier)")
        elif fwd: out.setdefault(n, {})["start"] = fwd[0]; rep.append(f"{n}: start {s:.2f} -> {fwd[0]:.2f} ({fwd[0] - s:.2f} s later)")
        else: rep.append(f"{n}: start {s:.2f} mid-shot, no cut near (left)")
    if not any(abs(e - k) < EPS for k in cuts) and abs(e - next_start) > EPS:
        s2 = out.get(n, {}).get("start", s)
        bk = [k for k in cuts if e - END_BACK <= k < e and k > s2 + 1.5]
        fwd = [k for k in cuts if e < k <= e + MAX_FWD and k <= next_start + EPS]
        if bk: out.setdefault(n, {})["end"] = bk[-1]; rep.append(f"{n}: end {e:.2f} -> {bk[-1]:.2f} ({bk[-1] - e:.2f} s, trimmed back to the cut)")
        elif fwd: out.setdefault(n, {})["end"] = fwd[0]; rep.append(f"{n}: end {e:.2f} -> {fwd[0]:.2f} (+{fwd[0] - e:.2f} s)")
json.dump(out, open(D + "close_gaps.json", "w"), indent=1)
print("\n".join(rep)); print(len(out), "graphics to move")
