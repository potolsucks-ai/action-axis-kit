"""cut.py -> ppro/plan.jsx + data/keep.json + data/keep_report.txt: refined A-roll for sequence "Main" (25 fps) from the 30 fps footage mp4.

Words: data/words_flat.json (WhisperX large-v3 + wav2vec2 alignment, source seconds, id per word). Editorial drops: data/drops.txt
(word-id ranges: retakes, false starts, stutters, fillers). Same pacing as the Cashflow edit the client approved: tight jump cuts, no audible
pauses, but a word is never cut before it finishes (edges come from the 10 ms RMS envelope, not from word end times).
  build    write the plan
  report   print every join with the words around it (to review cuts)"""
import json, sys, numpy as np
D = r"F:/Adobe PR X Claude/template/_pipeline/data/"
PP = r"F:/Adobe PR X Claude/template/_pipeline/ppro/"
SEQ_FPS, SRC_FPS = 25, 30
R = np.load(D + "rms10ms.npy")
HI = -60.0          # speech (this mic sits ~20 dB under the 9 Ways one: floor -74, speech median -49 dBFS)
LO = -67.0          # word tail / soft onset (floor + 7 dB)
SIL_MIN = 0.22      # a silence inside kept speech at least this long is removed ...
TAIL = 0.10         # ... leaving this much air after the voice decays below LO
HEAD = 0.05         # ... and this much before the next onset
DECAY_MAX = 0.30    # how far an edge may follow a word's decay past its aligned end
ONSET_MAX = 0.20
# hook (source up to the end of "Let's jump in."): user 2026-10-19 "a lot of silences in the hook, keep it fast paced, all words must finish"
HOOK_SRC_END = 1e9   # user 2026-10-19: "build the rest of the body, also keep no silences" -> tight pacing everywhere
HOOK = dict(SIL_MIN=0.10, TAIL=0.03, HEAD=0.02, PAD=0.02)
BODY = dict(SIL_MIN=SIL_MIN, TAIL=TAIL, HEAD=HEAD, PAD=0.04)    # how far an edge may reach back for a soft onset (breath, consonant)
W = json.load(open(D + "words_flat.json", encoding="utf-8"))

def drops():
    s = set()
    for ln in open(D + "drops.txt", encoding="utf-8"):
        ln = ln.split("#")[0].strip()
        if not ln: continue
        a, b = ln.split("-") if "-" in ln else (ln, ln)
        s.update(range(int(a), int(b) + 1))
    return s

def fr(t): return int(round(t * 100))
def decay_end(t, limit):   # follow the voice past t until it falls under LO (bounded)
    i = fr(t)
    while i < len(R) and R[i] > LO and (i + 1) / 100 < limit: i += 1
    return i / 100
def onset_start(t, limit):  # reach back from t while the voice is above LO (bounded)
    i = fr(t)
    while i > 0 and R[i - 1] > LO and (i - 1) / 100 > limit: i -= 1
    return i / 100

def build():
    dr = drops(); K = [w for w in W if w["id"] not in dr]
    # runs of consecutive kept ids (a dropped word in between always splits)
    runs, cur = [], [K[0]]
    for a, b in zip(K, K[1:]):
        if b["id"] == a["id"] + 1: cur.append(b)
        else: runs.append(cur); cur = [b]
    runs.append(cur)
    # frames inside a kept word's aligned span count as speech: a quiet word ("on") or an unaligned one (numbers, interpolated span) is never cut as a pause
    WM = np.zeros(len(R), bool)
    for w in K:
        a0, b0 = max(0, fr(w["s"])), fr(w["e"]) + 1
        if w["e"] - w["s"] <= 0.8: WM[a0:b0] = True
        else: WM[a0:b0] = R[a0:b0] > LO   # mis-aligned span (stretched over a pause): only its audible frames count
    pieces = []
    for run in runs:
        i0, i1 = run[0]["id"], run[-1]["id"]
        Q = HOOK if run[0]["s"] < HOOK_SRC_END else BODY
        Qe = HOOK if run[-1]["e"] < HOOK_SRC_END else BODY   # run end edge
        def qq(t): return HOOK if t < HOOK_SRC_END else BODY   # per pause: a run can span the hook/body boundary
        prev_end = W[i0 - 1]["e"] if i0 > 0 else 0.0               # never reach into a dropped neighbour
        next_start = W[i1 + 1]["s"] if i1 + 1 < len(W) else len(R) / 100
        a = onset_start(run[0]["s"], max(prev_end + 0.03, run[0]["s"] - ONSET_MAX)) - Q["HEAD"]
        b = decay_end(run[-1]["e"], min(next_start - 0.03, run[-1]["e"] + DECAY_MAX)) + Qe["PAD"]
        a = max(a, prev_end + 0.02); b = min(b, next_start - 0.02)
        # remove silences inside the run
        seg_a = a; i = fr(a); end = fr(b); sil = None
        while i < end:
            if R[i] < HI and not WM[i]:
                if sil is None: sil = i
            else:
                if sil is not None and (i - sil) / 100 >= qq(sil / 100)["SIL_MIN"]:
                    s_end = decay_end(sil / 100 - 0.01, sil / 100 + DECAY_MAX) + qq(sil / 100)["TAIL"]   # voice tail before the pause
                    n_on = onset_start(i / 100, i / 100 - ONSET_MAX) - qq(i / 100)["HEAD"]
                    if n_on - s_end > 0.04: pieces.append([seg_a, s_end]); seg_a = n_on
                sil = None
            i += 1
        pieces.append([seg_a, b])
    # only pieces that carry a kept word (breaths, mouth clicks, desk noise between sentences go)
    mids = sorted((w["s"] + w["e"]) / 2 for w in K)
    import bisect
    pieces = [p for p in pieces if bisect.bisect_left(mids, p[0]) < bisect.bisect_right(mids, p[1])]
    # sub-word cuts (stutters inside one aligned word): data/cuts.txt = source-second ranges "a-b  # note", cut at envelope dips
    import os
    CUTS = []
    if os.path.exists(D + "cuts.txt"):
        for ln in open(D + "cuts.txt", encoding="utf-8"):
            ln = ln.split("#")[0].strip()
            if not ln: continue
            ca, cb = map(float, ln.split("-")); nxt = []; CUTS.append((ca, cb))
            for a, b in pieces:
                if cb <= a or ca >= b: nxt.append([a, b]); continue
                if ca > a: nxt.append([a, ca])
                if cb < b: nxt.append([cb, b])
            pieces = nxt
    GONE = [(w["s"], w["e"]) for w in W if w["id"] in dr] + CUTS
    # 25 fps sequence: in on a source frame, duration a whole number of sequence frames (rounded up = never shorter)
    plan, t = [], 0
    for a, b in pieces:
        if b - a < 0.12: continue
        fin = int(np.floor(a * SEQ_FPS + 1e-6)); fout = int(np.ceil(b * SEQ_FPS - 1e-6))   # Premiere snaps source in-points to the 25 fps grid
        # grid rounding must not pull a dropped word / cut stutter back in: round inward on that side
        if any(s0 < a and e0 > fin / SEQ_FPS for s0, e0 in GONE): fin = int(np.ceil(a * SEQ_FPS - 1e-6))
        if any(e0 > b and s0 < fout / SEQ_FPS for s0, e0 in GONE): fout = int(np.floor(b * SEQ_FPS + 1e-6))
        dur = fout - fin
        if dur <= 0: continue
        plan.append([fin, dur, t]); t += dur
    open(PP + "plan.jsx", "w").write("// generated by py/cut.py: [source in frame @25 grid, duration in sequence frames @25, sequence start frame @25]\nvar PLAN = " + json.dumps(plan) + ";\n")
    json.dump(dict(plan=plan, pieces=pieces), open(D + "keep.json", "w"))
    print("pieces %d | edit %.1f s (%d:%02d) of %.1f s source | words kept %d / %d" % (len(plan), t / SEQ_FPS, t // SEQ_FPS // 60, t // SEQ_FPS % 60, len(R) / 100, len(K), len(W)))

def report():
    P = json.load(open(D + "keep.json"))["plan"]; out = []
    for k, (fin, dur, st) in enumerate(P):
        a = fin / SEQ_FPS; b = a + dur / SEQ_FPS
        ws = [w["w"] for w in W if a - 0.02 < (w["s"] + w["e"]) / 2 < b]
        out.append("%4d  edit %7.2f  src %7.2f-%7.2f  %s" % (k, st / SEQ_FPS, a, b, " ".join(ws)))
    open(D + "keep_report.txt", "w", encoding="utf-8").write("\n".join(out)); print("wrote keep_report.txt", len(out))

if __name__ == "__main__":
    {"build": build, "report": report}[sys.argv[1]]()
