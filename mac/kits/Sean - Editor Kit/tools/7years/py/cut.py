"""cut.py - A-roll cut list for Main_v2.

  python cut.py review            -> data/review.txt   (word-id transcript, one line per phrase, for choosing drops)
  python cut.py cands             -> data/cands.txt    (retake candidates: phrases that restart within 90 s)
  python cut.py build             -> data/keep.json, ppro/plan.jsx, data/edit_words.json, data/build_report.txt

Drops live in data/drops.txt: one range per line, "i0-i1  # reason" or "i0  # reason" (word ids from review.txt).
Fillers (um/uh/erm/ah) are dropped automatically unless listed in data/keepfill.txt.
Cut rules: gaps > MAXGAP between kept words are closed to ~HEAD+TAIL; word edges come from the 10 ms RMS envelope
(the recording is gated, so silence is digital zero), never from whisper times alone, so word starts/ends are not clipped.
"""
import sys, json, re, math, numpy as np
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
P = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/ppro/"
SEQ_FPS, SRC_FPS, TPS = 25, 30, 254016000000
MAXGAP = 0.25      # keep natural gaps up to this inside a span (0.25 + frame rounding stays under the 0.3 s rule)
HEAD, TAIL = 0.06, 0.10   # pads before a word onset / after a word offset at a cut (gap at a cut ~0.16 s)
THR = -52.0        # dB, speech-active threshold on the 10 ms envelope
FILL = {"um", "uh", "erm", "uhm", "ah", "er", "hmm", "mm", "umm", "uhh"}

rms = np.load(D + "src_rms10ms.npy")
def act(t): i = int(t * 100); return 0 <= i < len(rms) and rms[i] > THR

def load_words():
    import os
    # word times from wav2vec2 forced alignment when available (py/align.py); whisper's own times drift and collapse doubled words
    src = json.load(open(D + ("src_aligned.json" if os.path.exists(D + "src_aligned.json") else "src.json"), encoding="utf-8"))
    W = []
    for sg in src["segments"]:
        for w in sg["words"]:
            if not w["w"]: continue
            W.append(dict(i=len(W), w=w["w"], s=w["s"], e=w["e"], p=w["p"]))
    if os.path.exists(D + "wordfix.json"):   # hand-set word times (doubled words the aligner collapsed)
        for k, v in json.load(open(D + "wordfix.json")).items(): W[int(k)]["s"], W[int(k)]["e"] = v
    return W

def norm(w): return re.sub(r"[^a-z0-9$%']", "", w.lower())

def phrases(W, gap=0.7):
    out, cur = [], []
    for w in W:
        if cur and (w["s"] - cur[-1]["e"] > gap or re.search(r"[.?!]$", cur[-1]["w"])):
            out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return out

def mmss(t): return "%d:%05.2f" % (int(t // 60), t % 60)

def review():
    W = load_words()
    with open(D + "review.txt", "w", encoding="utf-8") as f:
        for ph in phrases(W):
            low = " ".join("(%s)" % w["w"] if w["p"] < 0.5 else w["w"] for w in ph)
            f.write("[%d-%d] %s-%s %s\n" % (ph[0]["i"], ph[-1]["i"], mmss(ph[0]["s"]), mmss(ph[-1]["e"]), low))
    print("review lines", len(phrases(W)), "words", len(W))

def cands():
    W = load_words(); PH = phrases(W, 0.5); o = []
    for a in range(len(PH)):
        ka = [norm(w["w"]) for w in PH[a] if norm(w["w"]) not in FILL]
        if len(ka) < 2: continue
        for b in range(a + 1, len(PH)):
            if PH[b][0]["s"] - PH[a][-1]["e"] > 90: break
            kb = [norm(w["w"]) for w in PH[b] if norm(w["w"]) not in FILL]
            n = 0
            while n < min(len(ka), len(kb)) and ka[n] == kb[n]: n += 1
            if n >= 3 or (n >= 2 and n == len(ka)):
                o.append("RETAKE? [%d-%d] %s  ==> later [%d-%d] %s  (%d common)\n   A: %s\n   B: %s" % (
                    PH[a][0]["i"], PH[a][-1]["i"], mmss(PH[a][0]["s"]), PH[b][0]["i"], PH[b][-1]["i"], mmss(PH[b][0]["s"]), n,
                    " ".join(w["w"] for w in PH[a]), " ".join(w["w"] for w in PH[b])))
                break
    open(D + "cands.txt", "w", encoding="utf-8").write("\n".join(o) + "\n")
    print("candidates", len(o))

def read_ranges(path):
    S = set()
    try:
        for ln in open(path, encoding="utf-8"):
            ln = ln.split("#")[0].strip()
            if not ln: continue
            for part in ln.split(","):
                part = part.strip()
                if not part: continue
                if "-" in part: a, b = part.split("-"); S.update(range(int(a), int(b) + 1))
                else: S.add(int(part))
    except FileNotFoundError: pass
    return S

def onset(t, lo):
    """earliest active 10 ms frame of the run around whisper start t, not before lo"""
    i = int(t * 100)
    if not act(t):   # whisper start in silence: look forward up to 0.25 s for the real onset
        for k in range(1, 26):
            if act((i + k) / 100): i = i + k; break
    while i - 1 >= lo * 100 and rms[i - 1] > THR and (t * 100 - (i - 1)) < 40: i -= 1
    return i / 100

def offset(t, hi):
    i = int(t * 100)
    if not act(t):   # whisper end in silence: look back up to 0.3 s for the real end
        for k in range(1, 31):
            if act((i - k) / 100): i = i - k; break
    while (i + 1) / 100 < hi and rms[i + 1] > THR and ((i + 1) - t * 100) < 40: i += 1
    return (i + 1) / 100

def build():
    W = load_words()
    drop = read_ranges(D + "drops.txt"); keepfill = read_ranges(D + "keepfill.txt")
    for w in W:
        if norm(w["w"]) in FILL and w["i"] not in keepfill: drop.add(w["i"])
    kept = [w for w in W if w["i"] not in drop]
    # refined edges, bounded by neighbouring words (kept or dropped) so a cut never takes in a dropped word
    for w in kept:
        i = w["i"]
        lo = W[i - 1]["e"] if i > 0 else 0.0
        hi = W[i + 1]["s"] if i + 1 < len(W) else len(rms) / 100
        if i > 0 and (i - 1) in drop: lo = max(lo, offset(W[i - 1]["e"], w["s"]))
        w["on"] = max(onset(w["s"], lo), lo) if i > 0 else onset(w["s"], 0)
        w["off"] = min(offset(w["e"], hi), hi) if i + 1 < len(W) else offset(w["e"], hi)
        w["on"] = min(w["on"], w["s"] + 0.05)          # never trust a later onset than whisper's start + 50 ms
        w["off"] = max(w["off"], w["on"] + 0.08)
    spans, cur = [], None
    for w in kept:
        if cur and w["i"] == cur["last"]["i"] + 1:   # consecutive kept words share a span; real pauses are split by the silence pass
            cur["words"].append(w); cur["last"] = w
        else:
            if cur: spans.append(cur)
            cur = dict(words=[w], last=w)
    if cur: spans.append(cur)
    # span edges from SPEECH ISLANDS (runs of sound in the gated envelope, gaps < 60 ms merged), not from whisper times:
    # start = start of the first island that ends after the first word's whisper start, end = end of the last island that
    # starts before the last word's whisper end. If that island runs into a neighbouring source word (no silence between
    # a kept and a dropped word) the cut falls on the whisper word boundary instead -> listed as "tight".
    act = rms > THR
    isl, k = [], 0
    while k < len(act):
        if act[k]:
            j = k
            while j < len(act) and act[j]: j += 1
            if isl and k - isl[-1][1] < 6: isl[-1][1] = j
            else: isl.append([k, j])
            k = j
        else: k += 1
    import bisect
    def valley(t0, t1):   # quietest 10 ms frame between t0 and t1 (the cut point between two glued words)
        i0, i1 = int(t0 * 100), max(int(t0 * 100) + 1, int(t1 * 100))
        return (i0 + int(np.argmin(rms[i0:i1]))) / 100
    ist = [s for s, e in isl]
    tight = []
    for k, sp in enumerate(spans):
        f, l = sp["words"][0], sp["words"][-1]
        LO = W[f["i"] - 1]["e"] if f["i"] > 0 else 0.0
        HI = W[l["i"] + 1]["s"] if l["i"] + 1 < len(W) else len(rms) / 100
        # first island ending after (whisper start - 50 ms)
        q = bisect.bisect_left(ist, int(f["s"] * 100)) - 1; q = max(q, 0)
        while q < len(isl) and isl[q][1] <= f["s"] * 100 - 5: q += 1
        q = min(q, len(isl) - 1)
        s_snd = isl[q][0] / 100
        pm = (W[f["i"] - 1]["s"] + W[f["i"] - 1]["e"]) / 2 if f["i"] > 0 else -1
        if f["i"] > 0 and isl[q][0] <= pm * 100 < isl[q][1]:   # previous source word sounds in the same island: glued
            sp["a"] = valley(W[f["i"] - 1]["e"] - 0.03, f["s"] + 0.03); tight.append((k, "start")); sp["gs"] = 1
        else:
            prev_end = isl[q - 1][1] / 100 if q > 0 else 0.0
            sp["a"] = max(s_snd - HEAD, prev_end + 0.02, 0.0)
        # last island starting before (whisper end + 50 ms)
        r = bisect.bisect_right(ist, int(l["e"] * 100) + 5) - 1; r = max(r, q)
        e_snd = isl[r][1] / 100
        nm = (W[l["i"] + 1]["s"] + W[l["i"] + 1]["e"]) / 2 if l["i"] + 1 < len(W) else 1e9
        if l["i"] + 1 < len(W) and isl[r][0] <= nm * 100 < isl[r][1]:   # next source word sounds in the same island: glued
            sp["b"] = valley(l["e"] - 0.03, W[l["i"] + 1]["s"] + 0.03); tight.append((k, "end")); sp["ge"] = 1
        else:
            nxt = isl[r + 1][0] / 100 if r + 1 < len(isl) else len(rms) / 100
            sp["b"] = min(e_snd + TAIL, nxt - 0.02)
        if sp["b"] <= sp["a"] + 0.08: sp["b"] = sp["a"] + 0.08
    # silence pass: whisper word times can stretch across a pause, so scan every span's envelope and split it at any
    # inactive run longer than MAXGAP (keeping TAIL after the sound stops and HEAD before it resumes)
    split = []
    for sp in spans:
        i0, i1 = int(sp["a"] * 100), int(math.ceil(sp["b"] * 100))
        cuts, k = [], i0
        while k < i1:
            if rms[k] <= THR:
                j = k
                while j < i1 and rms[j] <= THR: j += 1
                if (j - k) / 100 > MAXGAP and k > i0 and j < i1: cuts.append((k / 100, j / 100))
                k = j
            else: k += 1
        if not cuts: split.append(sp); continue
        bounds = [sp["a"]] + [x for c in cuts for x in (c[0] + TAIL, c[1] - HEAD)] + [sp["b"]]
        parts = []
        for q in range(0, len(bounds), 2):
            nact = sum(1 for f in range(int(bounds[q] * 100), int(bounds[q + 1] * 100)) if rms[f] > THR)
            parts.append(dict(words=[], a=bounds[q], b=bounds[q + 1], nact=nact))
        # an island inside a kept span is kept-word speech (fillers between kept words already break spans); only pure
        # clicks/breaths (< 80 ms of sound) are dropped. Words go to the part holding their onset (nearest if mis-timed).
        parts = [p for p in parts if p["nact"] >= 8] or parts
        if sp.get("gs") and parts[0]["a"] == sp["a"]: parts[0]["gs"] = 1
        if sp.get("ge") and parts[-1]["b"] == sp["b"]: parts[-1]["ge"] = 1
        for w in sp["words"]:
            best = min(parts, key=lambda p: 0 if p["a"] - 0.05 <= w["on"] < p["b"] else min(abs(w["on"] - p["a"]), abs(w["on"] - p["b"])))
            best["words"].append(w)
        for p in parts:
            if not p["words"]:   # sound without a transcribed word: keep it, attach to the nearest word for timing only
                p["words"] = []
            p["last"] = p["words"][-1] if p["words"] else None
            split.append(p)
    nsil = len(split) - len(spans); spans = split
    # hand cuts in SOURCE seconds (data/cutsrc.txt "t0 t1 # reason"): repeats the transcript missed; a span inside a range
    # is removed, a span overlapping it is trimmed (ranges are chosen on silence so the trim needs no pad)
    try:
        for ln in open(D + "cutsrc.txt", encoding="utf-8"):
            ln = ln.split("#")[0].split()
            if len(ln) < 2: continue
            t0, t1 = float(ln[0]), float(ln[1]); keep2 = []
            for sp in spans:
                if sp["b"] <= t0 or sp["a"] >= t1: keep2.append(sp); continue
                if sp["a"] < t0: keep2.append(dict(sp, b=t0, words=[w for w in sp["words"] if w["on"] < t0], ge=0))
                if sp["b"] > t1: keep2.append(dict(sp, a=t1, words=[w for w in sp["words"] if w["on"] >= t1], gs=0))
            spans = keep2
    except FileNotFoundError: pass
    # frame snap: src in floored to a 30 fps frame; duration ceiled to 25 fps frames (ends never clipped)
    keep, plan, ew, ed = [], [], [], 0
    for k, sp in enumerate(spans):
        # glued edges round INTO the kept word (never into the neighbour that was dropped); free edges round outward
        a = (math.ceil(sp["a"] * SRC_FPS - 1e-6) if sp.get("gs") else math.floor(sp["a"] * SRC_FPS + 1e-6)) / SRC_FPS
        n = max(1, (math.floor((sp["b"] - a) * SEQ_FPS + 1e-6) if sp.get("ge") else math.ceil((sp["b"] - a) * SEQ_FPS - 1e-6)))
        keep.append(dict(k=k, src_in=round(a, 4), src_out=round(a + n / SEQ_FPS, 4), edit_in=ed / SEQ_FPS, frames=n,
                         w0=sp["words"][0]["i"] if sp["words"] else -1, w1=sp["words"][-1]["i"] if sp["words"] else -1,
                         text=" ".join(w["w"] for w in sp["words"]) or "(untranscribed speech)"))
        # source out rounded UP to a 30 fps source frame (Premiere floors a mid-frame out point, which left 1-frame gaps);
        # the overhang (< 1 frame) is overwritten by the next clip, which is placed after this one
        so = math.ceil(round((a + n / SEQ_FPS) * SRC_FPS, 6)) / SRC_FPS
        plan.append("[%d,%d,%d]" % (round(a * TPS), round(so * TPS), ed))
        for w in sp["words"]:
            ew.append(dict(i=w["i"], w=w["w"], t=round(ed / SEQ_FPS + (w["on"] - a), 3), te=round(ed / SEQ_FPS + (w["off"] - a), 3),
                           s=w["s"], e=w["e"], k=k))
        ed += n
    json.dump(keep, open(D + "keep.json", "w", encoding="utf-8"), indent=0)
    json.dump(ew, open(D + "edit_words.json", "w", encoding="utf-8"), indent=0)
    open(P + "plan.jsx", "w").write("PLAN = [" + ",\n".join(plan) + "];\n")
    src_speech = sum(w["e"] - w["s"] for w in W)
    with open(D + "build_report.txt", "w", encoding="utf-8") as f:
        f.write("words %d kept %d dropped %d (fillers auto)\nspans %d (+%d from the silence pass)  edit length %s (source %s)\ntight edges (span idx before silence pass): %s\n" % (
            len(W), len(kept), len(W) - len(kept), len(spans), nsil, mmss(ed / SEQ_FPS), mmss(len(rms) / 100), tight[:200]))
    print(open(D + "build_report.txt", encoding="utf-8").read())

if __name__ == "__main__":
    {"review": review, "cands": cands, "build": build}[sys.argv[1]]()
