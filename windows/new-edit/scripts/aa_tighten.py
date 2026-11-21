"""aa_tighten.py PROJ [--thr -40] [--head 0.04] [--tail 0.08] [--soft-tail 0.12] [--min-gap 0.08]

AUDIO-ACCURATE CUT: the transcript decides WHAT stays, the audio decides WHERE the cut goes.

Re-times _axis/cut.json from the AUDIO, not from recogniser word times (Whisper stretches words over pauses and
cuts soft endings short). Content decisions (which words stay) come from the current cut.json segments; cut points
come from measured silence:
  1. RMS envelope (10 ms) of each A-roll file's audio -> speech islands above --thr dBFS (with 40 ms hangover).
  2. An island is kept if most of its recognised words sit inside a current segment; islands with no words
     (breaths, clicks, mouth noise) are dropped.
  3. Each kept island gets --head s before and --tail s after; neighbours closer than that merge.
  4. An island holding both kept and dropped words cannot be split in silence: it is kept whole if the kept words
     win, dropped if not, and listed as CONFLICT in _axis/tighten_review.txt so Claude decides it.
  5. Word protection (aligned word edges from aa_align.py): every kept word keeps --head before it and --tail after it
     (--soft-tail after s / t / th / f endings, +0.03 s each side when the project is unaligned); padding never runs
     into a dropped word; a kept word with no island is restored. Nothing here can remove a kept word.
  6. Gaps shorter than --min-gap after padding are kept whole (no micro-cuts); each edge then snaps OUTWARD to the
     quietest 10 ms within 20 ms (outward only, so a snap can never clip).
Settles CONFLICTs itself (split at the quietest point between aligned words) - no review needed.
Backs up cut.json to cut_pre_tighten.json first (refreshed whenever aa_cut.py wrote a new cut). Writes new segments; aa_qa.py / aa_plan.py read them as usual.
"""
import json, os, subprocess, sys, shutil
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from aa_common import fit_to_sound, work, load, soft_end, transcript_words  # noqa

args = sys.argv[1:]
project = args[0]
def opt(name, d):
    return float(args[args.index(name) + 1]) if name in args else d
# ---- CONFIG (seconds / dBFS) - tune here. Air at a cut = tail + head ~ 0.12-0.16 s (editors: longer reads as dead air) ----
THR, TAIL, HEAD = opt("--thr", -40.0), opt("--tail", 0.08), opt("--head", 0.04)
SOFT_TAIL, MIN_GAP = opt("--soft-tail", 0.12), opt("--min-gap", 0.08)
UNALIGNED_EXTRA, SNAP, MIN_PAD = 0.03, 0.02, 0.04   # wider pads without alignment; outward snap; floor for breath stops
BREATH_DB = opt("--breath", -32.0)
BR_MAX, BR_FLAT, BR_RUN = opt("--br-max", -34.0), opt("--br-flat", 0.5), opt("--br-run", 0.12)
BREATHS = []
SR, HOP = 16000, 160  # 10 ms
W = work(project)
cut = load(os.path.join(W, "cut.json"))
# a cut.json without "tighten" is a fresh aa_cut.py result: its content decisions become the new base
if "tighten" not in cut or not os.path.exists(os.path.join(W, "cut_pre_tighten.json")):
    shutil.copy(os.path.join(W, "cut.json"), os.path.join(W, "cut_pre_tighten.json"))
base = load(os.path.join(W, "cut_pre_tighten.json"))  # content decisions always from the word-based cut
segs = base["segments"]

def env_db(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    n = len(a) // HOP
    r = np.sqrt(np.mean(a[:n * HOP].reshape(n, HOP) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(r)
    # spectral flatness on a 20 ms window per 10 ms hop: breath = noise-like (flat), voiced speech = tonal
    flat = np.zeros(n, np.float32)
    win = np.hanning(2 * HOP)
    pad = np.concatenate([a, np.zeros(2 * HOP, np.float32)])
    for i in range(n):
        if db[i] < THR or db[i] > BR_MAX:
            continue
        sp = np.abs(np.fft.rfft(pad[i * HOP:i * HOP + 2 * HOP] * win)) + 1e-9
        flat[i] = np.exp(np.mean(np.log(sp))) / np.mean(sp)
    return db, flat

def islands(dbf):
    db, flat = dbf
    on = db > THR
    # breath frames (quiet + noise-like) count as silence when they form a run >= BR_RUN s
    br = (db <= BR_MAX) & (flat >= BR_FLAT)
    i, n0 = 0, len(br)
    nb = 0
    while i < n0:
        if br[i]:
            j = i
            while j < n0 and br[j]: j += 1
            dur = (j - i) * HOP / SR
            # a breath sits next to silence; a fricative (f/s/sh/th) sits between voiced sounds -> keep those
            near_sil = (db[max(0, i - 3):i] < THR).any() or (db[j:j + 3] < THR).any()
            if dur >= BR_RUN and (near_sil or dur >= 0.30):
                on[i:j] = False; nb += 1
            i = j
        else:
            i += 1
    BREATHS.append(nb)
    # 40 ms hangover both ways so word decays/onsets just under the threshold stay inside
    k = 4
    on2 = on.copy()
    for s in range(1, k + 1):
        on2[s:] |= on[:-s]; on2[:-s] |= on[s:]
    out, i, n = [], 0, len(on2)
    while i < n:
        if on2[i]:
            j = i
            while j < n and on2[j]: j += 1
            out.append([i * HOP / SR, j * HOP / SR]); i = j
        else:
            i += 1
    return out

review, new = [], []
files = []
for s in segs:
    if s["file"] not in files: files.append(s["file"])
tdir = os.path.join(W, "transcripts")
for f in files:
    stem = os.path.splitext(os.path.basename(f))[0]
    words = load(os.path.join(tdir, stem + ".json"))["words"]          # Whisper times: content decisions (as aa_cut)
    aw, aligned = transcript_words(project, f)                          # aligned edges: cut geometry
    xh, xt = (0.0, 0.0) if aligned else (UNALIGNED_EXTRA, UNALIGNED_EXTRA)
    fs = [s for s in segs if s["file"] == f]
    def kept(t):
        return any(s["in"] <= t <= s["out"] for s in fs)
    dbf = env_db(f)
    db = dbf[0]
    fit_to_sound(aw, db, THR)
    isl = islands(dbf)
    lo, hi = min(s["in"] for s in fs) - 1.0, max(s["out"] for s in fs) + 1.0
    keep = []
    for a, b in isl:
        if b < lo or a > hi: continue
        # words by OVERLAP with the island (recogniser times drift; midpoints miss short words)
        ws = [w for w in words if min(b, w[1]) - max(a, w[0]) > 0 and w[2].strip() not in ("-", "")]
        peak = db[int(a * 100):int(b * 100) + 1].max()
        if peak < BREATH_DB and b - a < 0.8:  # breath / click / mouth noise: real words peak well above this
            review.append(f"drop  {a:8.2f}-{b:8.2f}  breath/noise ({b - a:.2f}s, peak {peak:.0f} dB) words={[w[2].strip() for w in ws]}")
            continue
        if not ws:
            # nearest word within 0.6 s decides; a loud island with nothing near is kept and flagged (never silently drop speech)
            near = [w for w in words if min(abs(w[0] - b), abs(w[1] - a)) < 0.6 and w[2].strip() not in ("-", "")]
            if peak > -25 and (not near or kept((near[0][0] + near[0][1]) / 2)):
                review.append(f"KEEP? {a:8.2f}-{b:8.2f}  loud island, no word ({b - a:.2f}s, peak {peak:.0f} dB) - check by ear / QA")
                keep.append([a, b])
            else:
                review.append(f"drop  {a:8.2f}-{b:8.2f}  no words ({b - a:.2f}s, peak {peak:.0f} dB)")
            continue
        k = [w for w in ws if kept((w[0] + w[1]) / 2)]
        if len(k) == len(ws):
            keep.append([a, b])
        elif not k:
            continue
        else:
            txt = " ".join(("[" + w[2].strip() + "]") if not kept((w[0] + w[1]) / 2) else w[2].strip() for w in ws)
            # split at the quietest 10 ms between each kept/dropped word boundary
            pieces, cur, cur_kept = [], a, kept((ws[0][0] + ws[0][1]) / 2)
            for w0, w1 in zip(ws, ws[1:]):
                k1 = kept((w1[0] + w1[1]) / 2)
                if k1 != cur_kept:
                    i0, i1 = int(min(w0[1], w1[0]) * 100), int(max(w0[1], w1[0]) * 100) + 1
                    i0, i1 = max(i0 - 3, int(a * 100)), min(i1 + 3, int(b * 100))
                    m = (i0 + int(np.argmin(db[i0:i1]))) / 100 if i1 > i0 else w1[0]
                    pieces.append([cur, m, cur_kept]); cur, cur_kept = m, k1
            pieces.append([cur, b, cur_kept])
            for p0, p1, pk in pieces:
                # split edges get NO padding (padding would run into the dropped word); marked with a flag
                if pk: keep.append([p0, p1, p0 != a, p1 != b])
            review.append(f"CONFLICT {a:8.2f}-{b:8.2f}  split at {', '.join('%.2f' % p[0] for p in pieces[1:])} "
                          f"(min {min(db[int(p[0]*100)] for p in pieces[1:]):.0f} dB): {txt}")
    # manual overrides (_axis/tighten_overrides.json): [{"near": src_s, "in": s, "out": s}] or [{"near": src_s, "drop": true}]
    ov = load(os.path.join(W, "tighten_overrides.json"), []) or []
    # pad + merge
    padded = []
    for k in keep:
        a, b = k[0], k[1]
        split_a, split_b = (k[2], k[3]) if len(k) > 2 else (False, False)
        # padding never runs into breath: stop at the first breath-like frame (quiet + flat)
        fl = dbf[1]
        def isbr(t):
            i = int(t * 100)
            return 0 <= i < len(db) and db[i] <= BR_MAX and fl[i] >= BR_FLAT
        if not split_a:
            na = a
            while na > a - HEAD - xh and (na > a - MIN_PAD or not isbr(na - 0.01)): na -= 0.01
            a = max(0, na)
        if not split_b:
            nb_ = b
            while nb_ < b + TAIL + xt and (nb_ < b + MIN_PAD or not isbr(nb_ + 0.01)): nb_ += 0.01
            b = nb_
        if padded and a <= padded[-1][1] + 1e-3:
            padded[-1][1] = max(padded[-1][1], b)
        else:
            padded.append([a, b])
    # ---- word protection: every kept word whole, with air; never into a dropped word ----
    kw = [(w, kept((wh[0] + wh[1]) / 2)) for w, wh in zip(aw, words) if wh[2].strip() not in ("-", "")]
    dropped = [(w[0], w[1]) for w, k in kw if not k]

    def free_left(t, limit):   # earliest start >= limit that stays out of dropped words
        for d0, d1 in dropped:
            if d0 < t and d1 > limit:
                limit = max(limit, d1 + 0.01)
        return min(t, max(limit, 0.0))

    def free_right(t, limit):
        for d0, d1 in dropped:
            if d1 > t and d0 < limit:
                limit = min(limit, d0 - 0.01)
        return max(t, limit)

    restored = 0
    for w, k in kw:
        if not k or w[0] < lo or w[1] > hi:
            continue
        need_a = free_left(w[0], w[0] - HEAD - xh)
        need_b = free_right(w[1], w[1] + (SOFT_TAIL if soft_end(w[2]) else TAIL) + xt)
        hit = [p for p in padded if p[0] < w[1] and p[1] > w[0]]
        if not hit:
            i0, i1 = int(w[0] * 100), int(w[1] * 100) + 1
            if i1 > i0 and db[i0:i1].max() > THR - 6:   # real sound under the word -> restore it
                padded.append([need_a, need_b]); restored += 1
                review.append(f"RESTORED {w[0]:8.2f}-{w[1]:8.2f}  kept word with no speech island: '{w[2].strip()}'")
            continue
        p = hit[0]
        p[0], p[1] = min(p[0], need_a), max(p[1], need_b)
    # min-gap merge (keep short pauses whole), then snap each edge OUTWARD to the quietest 10 ms
    padded.sort()
    merged = []
    for p in padded:
        if merged and p[0] <= merged[-1][1] + MIN_GAP:
            merged[-1][1] = max(merged[-1][1], p[1])
        else:
            merged.append([p[0], p[1]])
    for i, p in enumerate(merged):
        lim_a = merged[i - 1][1] if i else 0.0
        lim_b = merged[i + 1][0] if i + 1 < len(merged) else p[1] + SNAP
        i0, i1 = int(max(p[0] - SNAP, lim_a, free_left(p[0], p[0] - SNAP)) * 100), int(p[0] * 100) + 1
        if i1 > i0:
            p[0] = (i0 + int(np.argmin(db[i0:i1]))) / 100
        i0, i1 = int(p[1] * 100), int(min(p[1] + SNAP, lim_b, free_right(p[1], p[1] + SNAP)) * 100) + 1
        if i1 > i0 and i0 < len(db):
            p[1] = (i0 + int(np.argmin(db[i0:min(i1, len(db))]))) / 100 + 0.01
    padded = merged
    if restored:
        print(f"{stem}: restored {restored} kept word(s) the islands missed")
    for o in ov:
        hit = [p for p in padded if p[0] - 0.3 <= o["near"] <= p[1] + 0.3]
        if not hit:
            review.append(f"OVERRIDE near {o['near']} matched nothing"); continue
        p = min(hit, key=lambda p: min(abs(p[0] - o["near"]), abs(p[1] - o["near"])))
        if o.get("drop"):
            padded.remove(p); review.append(f"OVERRIDE drop {p[0]:.2f}-{p[1]:.2f} ({o.get('why', '')})")
        else:
            review.append(f"OVERRIDE {p[0]:.2f}-{p[1]:.2f} -> {o.get('in', p[0]):.2f}-{o.get('out', p[1]):.2f} ({o.get('why', '')})")
            p[0], p[1] = o.get("in", p[0]), o.get("out", p[1])
    padded.sort()
    for a, b in padded:
        txt = " ".join(w[2].strip() for w in words if a <= (w[0] + w[1]) / 2 <= b)
        new.append({"file": f, "in": round(a, 4), "out": round(b, 4), "text": txt})

old_len = sum(s["out"] - s["in"] for s in segs)
new_len = sum(s["out"] - s["in"] for s in new)
cut["segments"] = new
cut["tighten"] = {"thr": THR, "head": HEAD, "tail": TAIL, "soft_tail": SOFT_TAIL, "min_gap": MIN_GAP}
json.dump(cut, open(os.path.join(W, "cut.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
head = f"tighten thr {THR} dB head {HEAD} tail {TAIL} | {len(segs)} -> {len(new)} segments | {old_len:.2f}s -> {new_len:.2f}s"
open(os.path.join(W, "tighten_review.txt"), "w", encoding="utf8").write(head + "\n" + "\n".join(review) + "\n")
print(head)
print(f"breath runs treated as silence: {sum(BREATHS)}")
print(f"{sum(1 for r in review if r.startswith('CONFLICT'))} conflicts, {sum(1 for r in review if r.startswith('drop'))} wordless islands dropped -> _axis/tighten_review.txt")
