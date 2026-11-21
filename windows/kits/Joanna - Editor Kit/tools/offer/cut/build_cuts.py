"""Turn keeps.py into word-accurate, silence-snapped, frame-snapped cut list for Main.
Outputs cuts.json + report.txt. Times are SEQ time in Main (= C0756 time - 13.847)."""
import json, re, sys, numpy as np, soundfile as sf
sys.path.insert(0, r"F:\Adobe PR X Claude\Joanna\_work\cut")
from keeps import KEEPS
W = r"F:\Adobe PR X Claude\Joanna\_work"
IN = 13.847; FPS = 24000/1001; MAXGAP = 1.2; GAPKEEP = 0.30

norm = lambda t: re.sub(r"[^a-z0-9]", "", t.lower())
def index(path, off):
    ws = [{"w": w["w"].strip(), "s": w["s"] - off, "e": w["e"] - off}
          for s in json.load(open(path, encoding="utf-8")) for w in s["words"]]
    ws.sort(key=lambda x: x["s"])
    ch, ow = [], []
    for i, w in enumerate(ws):
        for c in norm(w["w"]):
            ch.append(c); ow.append(i)
    return ws, ow, "".join(ch)
IDX = {"A": index(W + r"\tx\C0756.json", IN), "B": index(W + r"\tx\B.json", 21.48)}

audio, sr = sf.read(W + r"\audio\C0756.wav", dtype="float32")
hop = sr // 100
nfr = len(audio) // hop
env = np.sqrt((audio[:nfr*hop].reshape(nfr, hop) ** 2).mean(1)) + 1e-6
db = 20*np.log10(env)
def at(t): return int(round((t + IN) * 100))           # seq time -> env frame
def lvl(a, b):
    i, j = at(a), max(at(b), at(a)+1); return float(np.percentile(db[i:j], 90))
def quiet_point(a, b):                                   # min-energy instant in [a,b]
    i, j = at(a), max(at(b), at(a)+1)
    k = i + int(np.argmin(np.convolve(db[i:j], np.ones(3)/3, "same")))
    return k/100 - IN
def tsec(h):
    p = [float(x) for x in h.split(":")]; t = 0
    for x in p: t = t*60 + x
    return t

def find(phrase, after):
    p = norm(phrase.replace(" ", ""))
    first_char = next((k for k, o in enumerate(owner) if words[o]["s"] >= after), None)
    k = text.find(p, first_char)
    if k < 0: return None
    return owner[k], owner[k + len(p) - 1]

cuts, report, problems = [], [], []
for k_ in KEEPS:
    after, sp, ep, lab = k_[:4]; src = k_[4] if len(k_) > 4 else "A"
    words, owner, text = IDX[src]
    t0 = tsec(after) - 3
    a = find(sp, t0)
    if not a: problems.append(f"START NOT FOUND {lab} {after} '{sp}'"); continue
    b = find(ep, words[a[0]]["s"])
    if not b: problems.append(f"END NOT FOUND {lab} {after} '{ep}'"); continue
    i0, i1 = a[0], b[1]
    if words[i1]["e"] - words[i0]["s"] > 240:
        problems.append(f"SUSPICIOUSLY LONG {lab} {after} {words[i1]['e']-words[i0]['s']:.0f}s"); continue
    # split only where the AUDIO is really silent (whisper word timings can be wrong)
    SIL = -40.0
    sil = lambda i, j: db[i:j] < SIL
    def longest_run(i, j):
        best, cur, st_, bs = 0, 0, 0, 0
        for k, v in enumerate(sil(i, j)):
            if v:
                if cur == 0: st_ = k
                cur += 1
                if cur > best: best, bs = cur, st_
            else: cur = 0
        return best, i + bs
    def voice_end(t, maxs=0.8):       # first >=0.15 s silence at/after t
        i = at(t) - 5; m = sil(i, i + int(maxs*100) + 15)
        for k in range(len(m) - 15):
            if m[k:k+15].all(): return (i + k)/100 - IN + 0.10
        return t + 0.12
    def voice_start(t, maxs=0.5):     # end of last >=0.15 s silence before t
        i = at(t) + 5; lo_ = i - int(maxs*100) - 15
        m = sil(lo_, i)
        for k in range(len(m), 15, -1):
            if m[k-15:k].all(): return (lo_ + k)/100 - IN - 0.06
        return t - 0.08
    ws0, we0 = words[i0]["s"], words[i1]["e"]
    # stretched first/last words: snap to real onset/offset
    if words[i0]["e"] - ws0 > 0.8:
        i, j = at(ws0), at(words[i0]["e"]); n_, st_ = longest_run(i, j)
        if n_ >= 30: ws0 = (st_ + n_)/100 - IN - 0.05
    if we0 - words[i1]["s"] > 0.8:
        i, j = at(words[i1]["s"]), at(we0)
        idx = np.nonzero(db[i:j] > SIL)[0]
        if len(idx): we0 = (i + idx[-1])/100 - IN + 0.08
    nxt = words[i1+1]["s"] if i1+1 < len(words) else we0 + 9
    prv = words[i0-1]["e"] if i0 > 0 else ws0 - 9
    vs = voice_start(ws0); lim = min(prv, ws0) - 0.25
    bounds = [vs if vs >= lim else quiet_point(lim, ws0 - 0.03)]
    for k in range(i0, i1):
        if words[k+1]["s"] - words[k]["e"] > MAXGAP:
            n_, st_ = longest_run(at(words[k]["e"]), at(words[k+1]["s"]))
            if n_ >= 100:
                bounds += [ (st_)/100 - IN + GAPKEEP, (st_ + n_)/100 - IN - 0.25 ]
    ve = voice_end(we0); lim = max(nxt, we0) + 0.35
    bounds.append(ve if ve <= lim else quiet_point(we0 + 0.05, lim))
    for q in range(0, len(bounds), 2):
        cin, cout = bounds[q], bounds[q+1]
        p0 = next((k for k in range(i0, i1+1) if words[k]["e"] > cin), i0)
        p1 = max((k for k in range(i0, i1+1) if words[k]["s"] < cout), default=i1)
        fin = np.floor(cin*FPS)/FPS; fout = np.ceil(cout*FPS)/FPS
        prev_e = words[p0-1]["e"] if p0 > 0 else cin
        txt = " ".join(w["w"] for w in words[p0:p1+1])
        wl = [lvl(w["s"], w["e"]) for w in words[p0:p1+1]]
        quiet = [words[p0+j]["w"] for j, v in enumerate(wl) if v < -30]
        cuts.append({"label": lab, "src": src, "in": round(fin, 5), "out": round(fout, 5), "text": txt,
                     "lvl_med": round(float(np.median(wl)), 1)})
        report.append(f"[{lab}] {fin:8.2f}-{fout:8.2f} ({fout-fin:5.1f}s) med {np.median(wl):5.1f}dB"
                      + (f"  QUIET: {' '.join(quiet)}" if quiet else "") + f"\n    {txt}")

cuts.sort(key=lambda c: c["in"])
for x, y in zip(cuts, cuts[1:]):
    if y["in"] < x["out"] and x["out"] - y["in"] < 0.6: y["in"] = x["out"]   # contiguous join
for x, y in zip(cuts, cuts[1:]):
    if y["in"] < x["out"]: problems.append(f"OVERLAP {x['label']} {x['out']:.2f} > {y['in']:.2f}  '{y['text'][:40]}'")
tot = sum(c["out"] - c["in"] for c in cuts)
json.dump(cuts, open(W + r"\cut\cuts.json", "w", encoding="utf-8"), indent=1)
open(W + r"\cut\report.txt", "w", encoding="utf-8").write("\n".join(problems + [""] + report))
print(f"{len(cuts)} pieces, total {tot/60:.1f} min"); print("\n".join(problems))

# ---- final pass: snap non-contiguous edges to the deepest inter-word dip (5 ms resolution)
hop5 = sr // 200
db5 = 20*np.log10(np.sqrt((audio[:len(audio)//hop5*hop5].reshape(-1, hop5)**2).mean(1)) + 1e-6)
f5 = lambda t: int(round((t + IN) * 200))
def dip(t0, t1):
    i, j = f5(t0), f5(t1)
    sm = np.convolve(db5[i:j], np.ones(4)/4, "same")
    return (i + int(np.argmin(sm)))/200 - IN
def hot(t, side):
    k = f5(t); return db5[k:k+8].max() if side == "in" else db5[k-8:k].max()
for n, c in enumerate(cuts):
    joined_prev = n > 0 and abs(cuts[n-1]["out"] - c["in"]) < 0.01
    joined_next = n+1 < len(cuts) and abs(cuts[n+1]["in"] - c["out"]) < 0.01
    if not joined_prev and hot(c["in"], "in") > -36:
        c["in"] = round(np.floor(dip(c["in"]-0.22, c["in"]+0.12)*FPS)/FPS, 5)
    if not joined_next and hot(c["out"], "out") > -36:
        c["out"] = round(np.ceil(dip(c["out"]-0.08, c["out"]+0.30)*FPS)/FPS, 5)
json.dump(cuts, open(W + r"\cut\cuts.json", "w", encoding="utf-8"), indent=1)
still = [(c["label"], c["in"], c["out"], round(hot(c["in"], "in")), round(hot(c["out"], "out"))) for c in cuts
         if hot(c["in"], "in") > -32 or hot(c["out"], "out") > -32]
print("edges still hot:", len(still)); [print("  ", s) for s in still]
print(f"final {len(cuts)} pieces, {sum(c['out']-c['in'] for c in cuts)/60:.1f} min")
