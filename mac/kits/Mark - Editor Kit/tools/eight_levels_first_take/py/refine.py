"""refine.py -> ppro/plan.jsx + data/v2_keep.json + data/v2_report.txt: the refined A-roll, built from "8 Levels - v1 cut (looser)".

  candidates   print retake / stumble / filler candidates inside the v1 pieces (data/v2_candidates.txt), from data/nest_words2.json
  build        keep = v1 pieces - drops (data/drops.txt), fix chopped edges, tighten pauses -> plan

The recording is gated (digital silence between phrases), so the gate is the speech detector: 10 ms RMS of audio/nest_original.wav
> OPEN dB = voice. Every edge is moved to where the gate opens/closes, so no word is ever cut while it still sounds.
drops.txt (nest seconds, '#' comments):
  412.30 415.10          drop this nest range (bad take, false start, repeat, filler); edges snap to the gate
  keep 512.0 513.4       force this nest range in (sentence ending the v1 cut lost)
"""
import json, csv, re, sys, numpy as np
D = r"F:/Adobe PR X Claude/8 Levels/_pipeline/data/"
PP = r"F:/Adobe PR X Claude/8 Levels/_pipeline/ppro/"
FPS = 60
OPEN = -66          # dB, gate open = voice
BRIDGE = 0.06       # gate flicker shorter than this inside a word is not a pause
GAP_MAX = 0.35      # a closed-gate pause longer than this is shortened (shorter ones would add a jump cut for < 0.2 s) ...
TAIL = 0.10         # ... to TAIL of air after the voice stops
HEAD = 0.07         # ... plus HEAD of air before it starts again (joint pause = 0.17 s)
MIN_PIECE = 0.25    # shorter keep pieces are merged into a neighbour or dropped if silent
R = np.load(D + "nest_rms10ms.npy")
V1 = [list(map(float, r[:4])) for r in csv.reader(open(D + "v1cut_ppro.csv"))]
FILL = {"um", "uh", "uhm", "umm", "erm", "er", "ah", "hmm", "mm"}

def words():
    J = json.load(open(D + "nest_words2.json", encoding="utf-8"))
    return [dict(w, lp=s["lp"]) for s in J["segments"] for w in s["words"]]

def voiced(a, b):
    """gate-open runs inside [a, b] (seconds), flicker-bridged"""
    i0, i1 = int(np.floor(a * 100)), int(np.ceil(b * 100)); on = R[i0:i1] > OPEN; out = []; k = 0
    while k < len(on):
        if on[k]:
            j = k
            while j < len(on) and on[j]: j += 1
            if out and (k - out[-1][1]) / 100 < BRIDGE: out[-1][1] = j
            else: out.append([k, j])
            k = j
        else: k += 1
    return [((i0 + s) / 100, (i0 + e) / 100) for s, e in out]

def grow(a, b):
    """extend an edge that lands on open gate out to where the gate closes (never chop a sounding word)"""
    i = int(round(a * 100))
    while i > 0 and R[i - 1] > OPEN: i -= 1
    j = int(round(b * 100))
    while j < len(R) and R[j] > OPEN: j += 1
    return min(a, i / 100), max(b, j / 100)

def candidates():
    W = words(); out = []
    norm = lambda x: re.sub(r"[^a-z0-9']", "", x.lower())
    for k, (s, e, a, b) in enumerate(V1):
        ws = [w for w in W if a < (w["s"] + w["e"]) / 2 < b]; T = [norm(w["w"]) for w in ws]
        txt = " ".join("%s" % w["w"] for w in ws)
        fl = []
        for i, t in enumerate(T):
            if t in FILL: fl.append("FILLER '%s'@%.2f" % (ws[i]["w"], ws[i]["s"]))
        i = 0
        while i < len(T):   # repeated n-gram (n = 4..1) right after itself = stutter / restart
            hit = False
            for n in (5, 4, 3, 2, 1):
                if i + 2 * n <= len(T) and T[i:i + n] == T[i + n:i + 2 * n] and (n > 1 or len(T[i]) > 2):
                    fl.append("REPEAT '%s' %.2f-%.2f" % (" ".join(w["w"] for w in ws[i:i + n]), ws[i]["s"], ws[i + n]["s"])); i += n; hit = True; break
            if not hit: i += 1
        low = [w for w in ws if w["p"] < 0.35]
        if low: fl.append("LOWCONF %d" % len(low))
        out.append("#%03d nest %.2f-%.2f %s\n   %s" % (k, a, b, " | ".join(fl), txt))
    # cross-piece restarts: next piece starts with the same 3+ words as this piece (or ends with)
    for k in range(len(V1) - 1):
        A = [norm(w["w"]) for w in W if V1[k][2] < (w["s"] + w["e"]) / 2 < V1[k][3]]
        B = [norm(w["w"]) for w in W if V1[k + 1][2] < (w["s"] + w["e"]) / 2 < V1[k + 1][3]]
        for n in (6, 5, 4, 3):
            if len(A) >= n and len(B) >= n and (A[:n] == B[:n] or any(A[i:i + n] == B[:n] for i in range(len(A) - n + 1))):
                out.append("RETAKE #%03d -> #%03d starts again with '%s'" % (k, k + 1, " ".join(B[:n]))); break
    open(D + "v2_candidates.txt", "w", encoding="utf-8").write("\n".join(out)); print("wrote v2_candidates.txt", len(out))

def build():
    drops, keeps = [], []
    try:
        for ln in open(D + "drops.txt", encoding="utf-8"):
            ln = ln.split("#")[0].split()
            if not ln: continue
            if ln[0] == "keep": keeps.append((float(ln[1]), float(ln[2])))
            else: drops.append((float(ln[0]), float(ln[1])))
    except FileNotFoundError: pass
    rng = [grow(a, b) for s, e, a, b in V1] + keeps
    rng.sort(); merged = []
    for a, b in rng:
        if merged and a <= merged[-1][1] + 1e-3: merged[-1][1] = max(merged[-1][1], b)
        else: merged.append([a, b])
    for da, db in drops:   # subtract drops
        nx = []
        for a, b in merged:
            if db <= a or da >= b: nx.append([a, b]); continue
            if da > a: nx.append([a, da])
            if db < b: nx.append([db, b])
        merged = nx
    # inside every range: keep the voiced runs, shorten long pauses, edges on the gate
    pieces = []
    for a, b in merged:
        vs = voiced(a, b)
        if not vs: continue
        cur = [max(a, vs[0][0] - HEAD), None]; last = vs[0][1]
        for s, e in vs[1:]:
            if s - last > GAP_MAX: cur[1] = last + TAIL; pieces.append(cur); cur = [s - HEAD, None]
            last = e
        cur[1] = min(b, last + TAIL) if b - last > TAIL else max(b, last); pieces.append(cur)
    pieces = [p for p in pieces if p[1] - p[0] >= MIN_PIECE or voiced(*p)]
    # frames: in floor, out ceil (never trims voice), then merge touching
    fr = []
    for a, b in pieces:
        fa, fb = int(np.floor(a * FPS + 1e-6)), int(np.ceil(b * FPS - 1e-6))
        if fr and fa <= fr[-1][1]: fr[-1][1] = max(fr[-1][1], fb)
        else: fr.append([fa, fb])
    plan, t = [], 0
    for fa, fb in fr: plan.append([fa, fb, t]); t += fb - fa
    open(PP + "plan.jsx", "w").write("// generated by py/refine.py: [nestIn frame, nestOut frame, editIn frame] @60 fps\nvar PLAN = " + json.dumps(plan) + ";\n")
    json.dump(dict(fps=FPS, plan=plan), open(D + "v2_keep.json", "w"))
    v1len = sum(b - a for s, e, a, b in V1)
    print("pieces %d (v1 %d) | length %.1f s (v1 %.1f s, -%.1f s) | drops %d keeps %d" % (len(plan), len(V1), t / FPS, v1len, v1len - t / FPS, len(drops), len(keeps)))

if __name__ == "__main__":
    {"candidates": candidates, "build": build}[sys.argv[1]]()
