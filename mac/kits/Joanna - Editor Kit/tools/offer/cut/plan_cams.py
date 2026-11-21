"""Camera plan for Main: A-wide / A-punch (115 %) / B per shot, built from cuts.json + YuNet face tracks.
Output: timeline.json (integer frames). V1 = A shots (+ linked A audio), V2 = B shots (video only)."""
import json, numpy as np, soundfile as sf
from collections import Counter
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
FPS = 24000/1001
A_IN, B_IN = 13.8471666667, 21.4797916667          # source time = seq time + IN
PUNCH = 115.0
W, H = 3840, 2160
cuts = json.load(open(D + r"\cuts.json"))
fa, fb = json.load(open(D + r"\faces2_A.json")), json.load(open(D + r"\faces2_B.json"))

a, sr = sf.read(D + r"\..\audio\C0756.wav", dtype="float32"); hop = sr // 100
db = 20*np.log10(np.sqrt((a[:len(a)//hop*hop].reshape(-1, hop)**2).mean(1)) + 1e-6)

def pauses(t0, t1, min_len=0.15):
    """silent runs (< -40 dB) inside seq range -> list of (centre_seq_time, length)"""
    i0, i1 = int((t0 + A_IN)*100), int((t1 + A_IN)*100)
    m = db[i0:i1] < -40; out, run = [], 0
    for k, v in enumerate(m):
        if v: run += 1
        else:
            if run >= min_len*100: out.append(((i0 + k - run/2)/100 - A_IN, run/100))
            run = 0
    return out

def faces(track, s0, s1):
    sl = [r for r in track[int(s0*2):max(int(s1*2), int(s0*2)+1)] if r is not None]
    return [r for r in sl if len(r) == 7], len(sl)

def b_usable(t0, t1):
    """B (board angle): usable whenever her face is visible on B for most of the shot"""
    fsb, nb = faces(fb, t0 + B_IN, t1 + B_IN)
    return nb > 0 and sum(1 for r in fsb if r[3] >= 0.05)/nb >= 0.7

def at_board(t0, t1):
    """writing / pointing at the board: on A she is turned away (big yaw) or her face is lost"""
    fsa, na = faces(fa, t0 + A_IN, t1 + A_IN)
    if not na: return False
    turned = sum(1 for r in fsa if abs(r[6]) > 0.45) + (na - len(fsa))
    return turned/na >= 0.4

def a_punch(t0, t1):
    fs, n = faces(fa, t0 + A_IN, t1 + A_IN)
    good = [r for r in fs if abs(r[6]) < 0.45]
    if n == 0 or len(good)/n < 0.8: return None
    return float(np.median([r[1] + r[3]/2 for r in good])), float(np.median([r[2] + r[4]/2 for r in good]))

# 1) shots: split pieces at real pauses, ~5-10 s per shot
shots = []
for c in cuts:
    f0, f1 = round(c["in"]*FPS), round(c["out"]*FPS)
    ps = pauses(c["in"], c["out"])
    edges, start = [f0], c["in"]
    while c["out"] - start > 12:
        win = [p for p in ps if start + 5 <= p[0] <= start + 10 and c["out"] - p[0] >= 3]
        if not win: win = [p for p in ps if start + 10 < p[0] <= start + 20 and c["out"] - p[0] >= 3]
        if not win: win = [p for p in pauses(start + 4, c["out"] - 3, 0.08)][:1]
        if not win: break
        t = max(win, key=lambda p: p[1])[0]
        edges.append(round(t*FPS)); start = t
    edges.append(f1)
    for k in range(len(edges)-1):
        shots.append({"f0": edges[k], "f1": edges[k+1], "label": c["label"], "jump": k == 0})

# 2) camera per shot: alternate A-wide with B (main alternate); punch-in on A only when B isn't usable
prev = None
for n, s in enumerate(shots):
    t0, t1 = s["f0"]/FPS, s["f1"]/FPS
    bok, pp = b_usable(t0, t1), a_punch(t0, t1)
    if prev in (None, "B", "P"):
        cam = "A"
        if s["jump"] and prev == "P" and bok: cam = "B"     # jump from punch: go to B rather than wide
    else:
        cam = "B" if bok else ("P" if pp else "A")
    if s["jump"] and prev == cam == "A": cam = "B" if bok else ("P" if pp else "A")
    if at_board(t0, t1): cam = "B"                      # writing on the board -> always the board angle
    s["cam"], s["punch_at"], s["board"] = cam, pp, at_board(t0, t1); prev = cam

# 3) timeline in frames
tl, pos_f = [], 0
for s in shots:
    dur = s["f1"] - s["f0"]
    item = {"rec_f": pos_f, "dur_f": dur, "seq_f0": s["f0"], "cam": s["cam"], "label": s["label"], "jump": s["jump"]}
    if s["cam"] == "P":
        fx, fy = s["punch_at"]; k = 1 - PUNCH/100
        item["position"] = {"x": round(W/2 + (fx*W - W/2)*k), "y": round(H/2 + (fy*H - H/2)*k)}
    tl.append(item); pos_f += dur
json.dump(tl, open(D + r"\timeline.json", "w"), indent=0)
cnt = Counter(s["cam"] for s in shots)
same = sum(1 for x, y in zip(tl, tl[1:]) if y["jump"] and x["cam"] == y["cam"] and x["cam"] != "P")
lens = np.array([s["f1"]-s["f0"] for s in shots])/FPS
print(f"{len(shots)} shots, {pos_f/FPS/60:.1f} min, cams {dict(cnt)}, jump cuts on same framing: {same}")
print("shot s: median %.1f p90 %.1f max %.1f" % (np.median(lens), np.percentile(lens, 90), lens.max()))
print("time share:", {c: round(sum(l for l, s in zip(lens, shots) if s["cam"] == c)/lens.sum(), 2) for c in cnt})
