"""build_cut.py <paper_edit.txt> : paper edit -> frame-accurate cut (source pieces at 25 fps) + report.
Paper edit syntax (one item per line, '#' comments):
  @SECTION name     label for the following items
  L012              keep the whole line (lines from _transcript_source_TC.md / data/lines.json)
  L012-L020         keep whole lines 12..20
  L012:3-17         keep words 3..17 (inclusive, indices from `fmt_transcript.py words L012`)
  L012:5-   L012:-8 open ranges;  L012:0-4,9-20 several ranges
  @BEAT 0.5         keep a deliberate pause of 0.5 s after the previous kept word
Pause policy: gaps between kept words longer than the target are shortened by a cut that keeps `target` seconds of air
(sentence end .?! 0.36 s, clause ,;: 0.24 s, inside a phrase 0.16 s). Fillers (um/uh/...) are dropped.
Cut points are refined on the 10 ms energy envelope, never cut into a kept word, never keep the onset/tail of a dropped word,
and snapped to the 25 fps grid. Outputs data/cut.json, data/cut_text.txt, V 2/_review/cut_report.md."""
import sys, json, re, math, numpy as np
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
FPS = 25; FR = 1.0 / FPS
TGT = {"sent": 0.36, "clause": 0.24, "mid": 0.16}
SLACK = 0.08          # keep a gap uncut if it is at most target + SLACK
FILLERS = {"um", "uh", "uhm", "umm", "erm", "er", "ah", "hmm", "mm", "mhm"}
W = json.load(open(D + "words.json", encoding="utf-8")); L = json.load(open(D + "lines.json", encoding="utf-8"))
DB = np.load(D + "src_env_db.npy"); THR = json.load(open(D + "src_pauses.json"))["thr"]
SRC_END = len(DB) / 100.0


def repair():
    """aligned words sometimes swallow a pause or a skipped retake: clamp ends at the first real silence (>=150 ms under the
    threshold) and move starts that sit in silence forward to the first voiced frame"""
    n = 0
    for w in W:
        if w["e"] - w["s"] > 0.3:
            i, j, run = int((w["s"] + 0.12) * 100), int(w["e"] * 100), 0
            for k in range(i, j):
                run = run + 1 if DB[k] < THR else 0
                if run >= 15: w["e"] = max(w["s"] + 0.1, (k - 14) / 100.0); n += 1; break
        i, j = int(w["s"] * 100), int(w["e"] * 100); k = i
        while k < j and DB[k] < THR: k += 1
        if k - i >= 15 and k < j: w["s"] = k / 100.0 - 0.02; n += 1
    return n


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return "%02d:%02d:%02d:%02d" % (h, m, sec, f)


def kind(w):
    t = w["w"].strip()
    if re.search(r"[.?!]['\"]?$", t): return "sent"
    if re.search(r"[,;:\u2014-]$", t): return "clause"
    return "mid"


def nrm(w): return re.sub(r"[^a-z]", "", w.lower())


def parse(path):
    items, sec = [], "?"
    for raw in open(path, encoding="utf-8"):
        l = raw.split("#", 1)[0].strip()
        if not l: continue
        if l.startswith("@SECTION"): sec = l.split(None, 1)[1]; continue
        if l.startswith("@BEAT"): items.append(("beat", float(l.split()[1]), sec)); continue
        if l.startswith("@FIX"):   # @FIX <word index> <start> <end> : correct a mis-aligned word (checked on the energy envelope)
            _, i, a, b = l.split(); W[int(i)]["s"] = float(a); W[int(i)]["e"] = float(b); continue
        m = re.match(r"^W(\d+)(?:-(\d+))?$", l)
        if m: items.append(("words", (int(m.group(1)), int(m.group(2) or m.group(1))), sec)); continue
        m = re.match(r"^L(\d+)-L(\d+)$", l)
        if m:
            for n in range(int(m.group(1)), int(m.group(2)) + 1): items.append(("line", (n, None), sec))
            continue
        m = re.match(r"^L(\d+)(?::(.+))?$", l)
        if not m: raise SystemExit("bad paper-edit line: " + raw)
        rng = None
        if m.group(2):
            rng = []
            for r in m.group(2).split(","):
                a, b = r.split("-")
                rng.append((int(a) if a.strip() else 0, int(b) if b.strip() else 10 ** 6))
        items.append(("line", (int(m.group(1)), rng), sec))
    return items


def env_tail(t, lim):          # first time after t where the energy falls under the threshold (<= lim)
    i = int(t * 100); j = int(min(lim, t + 0.25) * 100)
    while i < j and DB[i] > THR: i += 1
    return i / 100.0


def env_head(t, lim):          # word onset before t: louder than a breath (THR + 10 dB), at most 0.12 s earlier, not before lim
    i = int(t * 100); j = int(max(lim, t - 0.12) * 100)
    while i > j and DB[i - 1] > THR + 10: i -= 1
    return i / 100.0


def quietest(a, b):            # time of the lowest energy in [a, b]
    i, j = int(a * 100), max(int(a * 100) + 1, int(b * 100))
    return (i + int(np.argmin(DB[i:j]))) / 100.0


def build(pe):
    nrep = repair()
    items = parse(pe)
    seq, beats, secs = [], {}, {}
    for k, val, sec in items:
        if k == "beat":
            if seq: beats[seq[-1]] = val
            continue
        if k == "words": pick = list(range(val[0], val[1] + 1))
        else:
            n, rng = val; ln = L[n - 1]; ids = ln["words"]
            pick = ids if rng is None else [ids[q] for a, b in rng for q in range(a, min(b, len(ids) - 1) + 1)]
        for i in pick:
            if nrm(W[i]["w"]) in FILLERS: continue
            if seq and i <= seq[-1] and i in seq: continue
            seq.append(i); secs[i] = sec
    # segments: list of [in, out, first_word, last_word]
    segs, flags = [], []
    cur_in = None
    for k, i in enumerate(seq):
        w = W[i]
        if cur_in is None:
            prev_dropped_end = W[i - 1]["e"] if i > 0 else 0.0
            cur_in = (i, prev_dropped_end)
        nxt = seq[k + 1] if k + 1 < len(seq) else None
        adjacent = nxt == i + 1
        tgt = beats.get(i, TGT[kind(w)])
        if nxt is not None and adjacent:
            g = W[nxt]["s"] - w["e"]
            if g <= tgt + SLACK and i not in beats: continue      # natural, keep running
        # close the segment after word i
        first, lim_in = cur_in
        lim_out = W[i + 1]["s"] if i + 1 < len(W) else SRC_END   # next source word (dropped or not)
        air_out = tgt * 0.55 if nxt is not None else 0.30
        tail = env_tail(w["e"], lim_out - 0.02)
        out = max(w["e"] + air_out, tail + 0.04)
        out = min(out, lim_out - 0.03 if not adjacent else w["e"] + air_out + 0.02)
        if not adjacent and i + 1 < len(W) and lim_out - w["e"] < 0.10:
            out = quietest(w["e"], lim_out); flags.append("tight out after '%s' @%s (next word %.2f s later)" % (w["w"], tc(w["e"]), lim_out - w["e"]))
        fw = W[first]
        prev_w = W[seq[seq.index(first) - 1]] if seq.index(first) > 0 else None
        p_tgt = beats.get(prev_w["i"], TGT[kind(prev_w)]) if prev_w else 0.30
        air_in = max(0.06, p_tgt * 0.45)
        head = env_head(fw["s"], lim_in + 0.02)
        inn = min(fw["s"] - air_in, head - 0.03)
        inn = max(inn, lim_in + 0.03) if first > 0 and (prev_w is None or prev_w["i"] != first - 1) else max(inn, lim_in)
        if first > 0 and fw["s"] - lim_in < 0.10 and (prev_w is None or prev_w["i"] != first - 1):
            inn = quietest(lim_in, fw["s"]); flags.append("tight in before '%s' @%s (prev word %.2f s earlier)" % (fw["w"], tc(fw["s"]), fw["s"] - lim_in))
        # snap to the 25 fps grid: in down, out up, but never across the limits
        fin = math.floor(inn * FPS + 1e-6); fout = math.ceil(out * FPS - 1e-6)
        if fin * FR < lim_in and first > 0 and (prev_w is None or prev_w["i"] != first - 1): fin += 1
        if fout * FR > lim_out and not adjacent and i + 1 < len(W): fout -= 1
        if fin * FR > fw["s"] - 0.02: fin = math.floor((fw["s"] - 0.02) * FPS)
        if fout * FR < w["e"] + 0.02: fout = math.ceil((w["e"] + 0.02) * FPS)
        segs.append(dict(fin=fin, fout=fout, w0=first, w1=i, sec=secs[first],
                         air_in=round(fw["s"] - fin * FR, 3), air_out=round(fout * FR - w["e"], 3)))
        cur_in = None
    # merge overlaps (can happen with tiny gaps) and lay out on the edit timeline
    out, t = [], 0
    for s in segs:
        if out and s["fin"] <= out[-1]["fout"] + 3 and s["w0"] == out[-1]["w1"] + 1:   # overlapping or < 3 frames removed: no cut
            out[-1]["fout"] = max(out[-1]["fout"], s["fout"]); out[-1]["w1"] = s["w1"]; out[-1]["air_out"] = s.get("air_out", 0); continue
        if out and out[-1]["fin"] <= s["fin"] < out[-1]["fout"]: s["fin"] = out[-1]["fout"]   # overlapping neighbours: never repeat source frames
        out.append(s)
    for k, s in enumerate(out):
        s["n"] = k; s["edit_in"] = t; s["frames"] = s["fout"] - s["fin"]; t += s["frames"]
        s["text"] = " ".join(W[i]["w"] for i in seq if s["w0"] <= i <= s["w1"])
        s["src_in"] = round(s["fin"] * FR, 2); s["src_out"] = round(s["fout"] * FR, 2)
        if k:
            s["removed"] = round((s["fin"] - out[k - 1]["fout"]) * FR, 2)
            # crossfade at this cut: 3 frames when both sides have air (cut in a pause), 1 frame on tight word-level cuts
            s["xf"] = 3 if (out[k - 1].get("air_out", 0) >= 0.06 and s.get("air_in", 0) >= 0.06) else 1
    kept = sorted((W[i]["s"] - 0.06, W[i]["e"] + 0.06) for i in seq)
    for s in out:
        a, b = int(s["src_in"] * 100), int(s["src_out"] * 100); cov = np.zeros(b - a, bool)
        for p, q in kept:
            if q * 100 < a or p * 100 > b: continue
            cov[max(0, int(p * 100) - a):max(0, min(b - a, int(q * 100) - a))] = True
        unv = (DB[a:b] > THR + 12) & ~cov; run = best = 0; at = None
        for k, v in enumerate(unv):
            run = run + 1 if v else 0
            if run > best: best = run; at = (a + k - run + 1) / 100.0
        if best >= 35: flags.append("UNCOVERED speech %.2f s at src %.2f (piece %d: %s...)" % (best / 100.0, at, s["n"], s["text"][:50]))
    json.dump(dict(fps=FPS, frames=t, pieces=out, words=seq), open(D + "cut.json", "w", encoding="utf-8"), ensure_ascii=False)
    open(D + "cut_text.txt", "w", encoding="utf-8").write(" ".join(W[i]["w"] for i in seq) + "\n")
    rep = ["# Cut report — %d pieces, %s (%d frames at 25 fps)" % (len(out), tc(t * FR), t), ""]
    sec = None
    for s in out:
        if s["sec"] != sec: sec = s["sec"]; rep.append("\n## " + sec)
        short = "  **SHORT**" if s["frames"] < 15 else ""
        rep.append("%3d  edit %s  src %s-%s (%4.1fs)%s  %s" % (s["n"], tc(s["edit_in"] * FR), tc(s["src_in"]), tc(s["src_out"]), s["frames"] * FR, short, s["text"]))
    rep += ["", "## Flags"] + ["- " + f for f in flags]
    open(ROOT + "_review/cut_report.md", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("pieces %d  duration %s  words %d  flags %d  (repaired word times %d)" % (len(out), tc(t * FR), len(seq), len(flags), nrep))


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else D + "paper_edit.txt")
