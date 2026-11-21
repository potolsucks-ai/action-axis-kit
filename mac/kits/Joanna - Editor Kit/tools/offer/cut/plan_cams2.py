"""Camera plan on the tightened cut (segs.json). Shot boundaries prefer segment edges (every removed pause is
a picture jump; switching angle there hides it). Rules: B whenever she writes on the board; otherwise alternate
A-wide <-> B (B needs her face visible); punch-in on A only as a fallback. -> timeline.json (atoms, frames)"""
import json, numpy as np
from collections import Counter
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
FPS = 24000/1001
A_IN, B_IN = 13.8471666667, 21.4797916667
PUNCH, W, H = 115.0, 3840, 2160
MIN_SHOT, MAX_SHOT = 2.5, 11.0
segs = json.load(open(D + r"\segs.json"))
fa, fb = json.load(open(D + r"\faces2_A.json")), json.load(open(D + r"\faces2_B.json"))
vad = json.load(open(D + r"\vad.json"))

def faces(track, s0, s1):
    sl = [r for r in track[int(s0*2):max(int(s1*2), int(s0*2)+1)] if r is not None]
    return [r for r in sl if len(r) == 7], len(sl)
def b_usable(t0, t1):
    fsb, nb = faces(fb, t0 + B_IN, t1 + B_IN)
    return nb > 0 and sum(1 for r in fsb if r[3] >= 0.05)/nb >= 0.7
def at_board(t0, t1):
    fsa, na = faces(fa, t0 + A_IN, t1 + A_IN)
    if not na: return False
    return (sum(1 for r in fsa if abs(r[6]) > 0.45) + (na - len(fsa)))/na >= 0.4
def a_punch(t0, t1):
    fs, n = faces(fa, t0 + A_IN, t1 + A_IN)
    good = [r for r in fs if abs(r[6]) < 0.45]
    if n == 0 or len(good)/n < 0.8: return None
    return float(np.median([r[1] + r[3]/2 for r in good])), float(np.median([r[2] + r[4]/2 for r in good]))

# record-timeline positions of every segment
rec, pos = [], 0
for s in segs:
    rec.append(pos); pos += s["f1"] - s["f0"]
total = pos
seg_edges = rec[1:]                                   # every one of these is a jump in picture
# inner pauses (between VAD regions) as secondary split points, in record frames
inner = []
for s, r0 in zip(segs, rec):
    t0, t1 = s["f0"]/FPS, s["f1"]/FPS
    rr = [v for v in vad if v[1] > t0 and v[0] < t1]
    for x, y in zip(rr, rr[1:]):
        if y[0] - x[1] >= 0.12: inner.append(r0 + round(((x[1] + y[0])/2 - t0)*FPS))

# greedy shot boundaries
bounds, cur = [0], 0
while total - cur > MAX_SHOT*FPS:
    lo, hi = cur + MIN_SHOT*FPS, cur + MAX_SHOT*FPS
    cand = [e for e in seg_edges if lo <= e <= hi and total - e >= MIN_SHOT*FPS]
    if cand: nxt = cand[0]                            # take the first jump that gives a >=2.5 s shot
    else:
        cand = [e for e in inner if cur + 5*FPS <= e <= hi]
        nxt = cand[len(cand)//2] if cand else int(hi)
    bounds.append(nxt); cur = nxt
# remaining jumps after cur that leave >=2.5 s on both sides
bounds.append(total)
bounds = sorted(set(bounds))

# map record frame -> source seq time
def src_at(rf):
    k = max(i for i, r in enumerate(rec) if r <= rf)
    return segs[k]["f0"] + (rf - rec[k])

shots = []
for b0, b1 in zip(bounds, bounds[1:]):
    t0, t1 = src_at(b0)/FPS, src_at(b1 - 1)/FPS
    shots.append({"r0": b0, "r1": b1, "board": at_board(t0, t1), "bok": b_usable(t0, t1), "pp": a_punch(t0, t1)})
prev = None
for s in shots:
    if s["board"]: cam = "B"
    elif prev in (None, "B", "P"): cam = "A"
    else: cam = "B" if s["bok"] else ("P" if s["pp"] else "A")
    s["cam"] = cam; prev = cam

# atoms = segment pieces cut at shot boundaries
atoms = []
for k, (s, r0) in enumerate(zip(segs, rec)):
    r1 = r0 + s["f1"] - s["f0"]
    cuts_in = [b for b in bounds if r0 < b < r1]
    edges = [r0] + cuts_in + [r1]
    for e0, e1 in zip(edges, edges[1:]):
        sh = next(x for x in shots if x["r0"] <= e0 < x["r1"])
        a = {"rec_f": e0, "dur_f": e1 - e0, "seq_f0": s["f0"] + (e0 - r0), "cam": sh["cam"],
             "label": s["label"], "jump": e0 == r0 and k > 0, "seg": k}
        if sh["cam"] == "P":
            fx, fy = sh["pp"]; kk = 1 - PUNCH/100
            a["position"] = {"x": round(W/2 + (fx*W - W/2)*kk), "y": round(H/2 + (fy*H - H/2)*kk)}
        atoms.append(a)
json.dump(atoms, open(D + r"\timeline.json", "w"), indent=0)
jumps = [x for x in atoms if x["jump"]]
hidden = sum(1 for k, x in enumerate(atoms) if x["jump"] and atoms[k-1]["cam"] != x["cam"])
lens = np.array([(s["r1"] - s["r0"])/FPS for s in shots])
cnt = Counter(s["cam"] for s in shots)
print(f"{len(atoms)} clips, {len(shots)} shots, {total/FPS/60:.2f} min; cams {dict(cnt)}; "
      f"time share " + str({c: round(sum(l for l, s in zip(lens, shots) if s['cam'] == c)/lens.sum(), 2) for c in cnt}))
print(f"jump cuts {len(jumps)}: hidden by angle change {hidden}, same angle {len(jumps)-hidden}")
print("shot s: median %.1f p10 %.1f p90 %.1f max %.1f" % (np.median(lens), np.percentile(lens, 10), np.percentile(lens, 90), lens.max()))

# ---- hide remaining same-angle jumps: toggle a punch-in at every jump inside a same-angle run
def a_loose(t0, t1):
    fs, n = faces(fa, t0 + A_IN, t1 + A_IN)
    if not fs: return 0.5, 0.4
    return float(np.median([r[1] + r[3]/2 for r in fs])), float(np.median([r[2] + r[4]/2 for r in fs]))
zoom, fixed = False, 0
for k, x in enumerate(atoms):
    if k == 0 or x["cam"] != atoms[k-1]["cam"].rstrip("z") and not (x["cam"] == "P"):
        zoom = False
    if k > 0 and x["jump"] and x["cam"] in ("A", "B") and atoms[k-1]["cam"].rstrip("z") == x["cam"]:
        zoom = not zoom; fixed += 1
    if zoom and x["cam"] in ("A", "B"):
        t0 = x["seq_f0"]/FPS; t1 = t0 + x["dur_f"]/FPS
        if x["cam"] == "A":
            fx, fy = a_loose(t0, t1); kk = 1 - PUNCH/100; x["scale"] = PUNCH
            x["position"] = {"x": round(W/2 + (fx*W - W/2)*kk), "y": round(H/2 + (fy*H - H/2)*kk)}
        else:
            x["scale"] = 112.0; x["position"] = {"x": W//2, "y": H//2}
        x["cam"] = x["cam"] + "z"
for x in atoms:
    if x["cam"] == "P": x["scale"] = PUNCH
json.dump(atoms, open(D + r"\timeline.json", "w"), indent=0)
same = sum(1 for k, x in enumerate(atoms) if x["jump"] and atoms[k-1]["cam"] == x["cam"] and atoms[k-1].get("scale") == x.get("scale"))
print(f"punch toggles added at {fixed} jumps; jumps left on identical framing: {same}")
print(Counter(x["cam"] for x in atoms))
