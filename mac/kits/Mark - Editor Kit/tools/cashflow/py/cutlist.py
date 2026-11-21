"""Cut-list tooling for the Cashflow A-roll (sequence 'Cashflow', 60 fps).

  dump                      write data/transcript.txt: one line per segment, "L<n> [timeline tc] #<first word id> text"
  words <id0> <id1>         print word ids/times in a range (to write precise drops)
  build [drops.txt]         keep everything except drops + fillers, cut pauses -> data/keep.json + data/keep_report.txt

drops.txt syntax (one per line, '#' comments):
  1234-1250                 drop word ids 1234..1250 inclusive (bad take, false start, repeat)
  1234                      drop one word
  keepgap 812.40 813.10     timeline seconds: voiced audio here is real speech, keep it
  ext a 541.50 546.05       extend the keep range that touches this SOURCE interval to cover it (clipped word)
  cut a 185.60 188.80       remove a SOURCE interval of clip a (22-36-43) / b (22-58-26) from the keep ranges
                            (stumbles the transcript missed; times from py/align_probe.py); new edges snap to speech
"""
import json, re, sys
import numpy as np

ROOT = r"F:/Adobe PR X Claude/If you dont know cash flow"
DATA = ROOT + "/_pipeline/data/"
FPS = 60
# timeline layout of the original 'Cashflow' sequence: (clip, source in, source out, timeline start)
CLIPS = [("2026-10-11 22-36-43", 66.2666666666667, 1219.35, 0.0),
         ("2026-10-11 22-58-26", 0.0, 658.883333333333, 1153.08333333333)]
PAUSE = 0.30        # word-gap split (v1 only; v2 removes silences by energy in tighten())
# v2 tight pacing (energy based, 10 ms RMS; hi = speech threshold, lo = hi - LO_DB = word-tail / decay threshold)
LO_DB = 7.0         # dB below the speech threshold that still counts as an audible word tail
SIL_MIN = 0.16      # silences (below hi) at least this long are removed
DECAY_MAX = 0.15    # max tail kept after speech while still above lo (word decay, never cut a word mid-ring)
PAD_OUT = 0.04      # extra air after the decay
HEADLO_MAX = 0.08   # max lead-in kept before an onset while above lo (soft consonants, breath-in to the word)
PAD_IN = 0.03       # extra air before that
AIR_IN = 0.07       # air before speech onset (s)
AIR_OUT = 0.12      # air after speech offset (s)
MAX_HEAD = 0.15     # max energy-head extension (s)
MAX_TAIL = 0.30     # max energy-tail extension (s)
VOICED_FLAG = 0.45  # removed gap with >= this much voiced audio is reported (possible untranscribed speech)
TIGHT = True        # v2 (2026-10-16 user note: remove ALL silences, tight pacing; words were cut before they finished)
FILLERS = {"um", "uh", "uhm", "umm", "erm", "er", "ah", "hmm", "mm", "mhm"}


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return f"{h:02d}:{m:02d}:{sec:02d}:{f:02d}"


def load():
    words, segs, env = [], [], {}
    for name, sin, sout, tl in CLIPS:
        d = json.load(open(DATA + name + ".json", encoding="utf-8"))
        db = np.load(DATA + name + "_rms10ms.npy")
        sp = db[db > -90]
        thr = float(np.percentile(sp, 10)) + 14.0
        env[name] = (db, thr)
        for s in d["segments"]:
            ws = [w for w in s["words"] if w["e"] > sin + 0.02 and w["s"] < sout - 0.02]
            if not ws: continue
            seg = dict(clip=name, ids=[])
            for w in ws:
                w = dict(w, clip=name, id=len(words), tl=tl + w["s"] - sin, tl0=tl - sin)
                words.append(w); seg["ids"].append(w["id"])
            segs.append(seg)
    fix_timing(words, env)
    return words, segs, env


def fix_timing(words, env):
    """faster-whisper often pins the first word of a segment to the segment start, seconds before it is spoken
    ("If [3.3 s] you don't know me"). A word that is silent in its own interval and followed by a pause is moved
    to the voiced run right before the next word."""
    n = 0
    for i in range(len(words) - 1):
        w, x = words[i], words[i + 1]
        if w["clip"] != x["clip"] or x["s"] - w["e"] <= 0.4: continue
        db, thr = env[w["clip"]]
        a, b = int(w["s"] * 100), max(int(w["e"] * 100), int(w["s"] * 100) + 1)
        if float((db[a:b] > thr).mean()) >= 0.3: continue
        j, lo, quiet = int(x["s"] * 100), int((x["s"] - 0.8) * 100), 0
        k = j
        while k - 1 > lo:
            if db[k - 1] > thr: quiet = 0
            else:
                quiet += 1
                if quiet > 8: break
            k -= 1
        onset = (k + quiet) / 100.0
        d = w["e"] - w["s"]
        w["s"], w["e"] = (onset, x["s"]) if onset < x["s"] - 0.1 else (x["s"] - min(d, 0.2), x["s"])
        w["tl"] = w["tl0"] + w["s"]; w["moved"] = True; n += 1
    return n


def norm(w): return re.sub(r"[^a-z']", "", w.lower())


def cmd_dump(argv):
    words, segs, env = load()
    out = []
    for i, s in enumerate(segs, 1):
        w0 = words[s["ids"][0]]
        out.append(f"L{i} [{tc(w0['tl'])}] #{w0['id']} " + " ".join(words[k]["w"] for k in s["ids"]))
    open(DATA + "transcript.txt", "w", encoding="utf-8").write("\n".join(out) + "\n")
    print(len(segs), "segments", len(words), "words")


def cmd_words(argv):
    words, segs, env = load()
    a, b = int(argv[0]), int(argv[1])
    print("  ".join(f"{k}:{words[k]['w']}@{words[k]['tl']:.2f}" for k in range(a, b + 1)))


CUTS = []


def parse_drops(path):
    drop, keepgaps = set(), []
    for raw in open(path, encoding="utf-8"):
        l = raw.split("#", 1)[0].strip()
        if not l: continue
        if l.startswith("cut ") or l.startswith("ext "):
            p = l.split(); CUTS.append((CLIPS[0 if p[1] == "a" else 1][0], float(p[2]), float(p[3]), p[0])); continue
        if l.startswith("keepgap"):
            p = l.split(); keepgaps.append((float(p[1]), float(p[2]))); continue
        if "-" in l:
            a, b = l.split("-"); drop.update(range(int(a), int(b) + 1))
        else:
            drop.add(int(l))
    return drop, keepgaps


def apply_cuts(items, env, log):
    """subtract CUTS (source seconds) from the keep ranges; edges created by a cut move onto speech (+air)."""
    for clip, a, b, kind in CUTS:
        db, thr = env[clip]
        out, hit = [], 0
        if kind == "ext":
            for o in items:
                if o["clip"] == clip and a - 0.3 <= o["src_out"] / FPS and o["src_in"] / FPS <= b + 0.3:
                    o["src_in"] = min(o["src_in"], int(np.floor(a * FPS))); o["src_out"] = max(o["src_out"], int(np.ceil(b * FPS))); o["frames"] = o["src_out"] - o["src_in"]; hit += 1
            log.append(f"EXT {clip[-8:]} {a:.2f}-{b:.2f}: {hit} range(s)" + ("" if hit else "  <-- NOTHING HIT"))
            continue
        for o in items:
            s0, s1 = o["src_in"] / FPS, o["src_out"] / FPS
            if o["clip"] != clip or b <= s0 or a >= s1:
                out.append(o); continue
            hit += 1
            if a > s0:   # left piece: trim trailing silence back from a
                t = a
                while t - 0.01 > s0 and db[int((t - 0.01) * 100)] <= thr: t -= 0.01
                e = min(a, t + AIR_OUT)
                if e - s0 >= 0.12: out.append(dict(o, src_out=int(np.ceil(e * FPS - 1e-6)), text=o["text"] + " [cut]", hard_out=a))
            if b < s1:   # right piece: skip leading silence forward from b
                t = b
                while t + 0.01 < s1 and db[int(t * 100)] <= thr: t += 0.01
                st = max(b, t - AIR_IN)
                if s1 - st >= 0.12: out.append(dict(o, src_in=int(np.floor(st * FPS + 1e-6)), text="[cut]" if a > s0 and e - s0 >= 0.12 else o["text"], hard_in=b))
        for o in out: o["frames"] = o["src_out"] - o["src_in"]
        log.append(f"CUT {clip[-8:]} {a:.2f}-{b:.2f}: {hit} range(s)" + ("" if hit else "  <-- NOTHING HIT"))
        items = out
    return items


def tighten(items, env, words, log):
    """v2: inside every keep range remove silences >= SIL_MIN by energy, keep each word's decay (DECAY_MAX above lo)
    so words finish before the cut. Range edges grow onto audible tails/onsets but never past a dropped word or a cut."""
    out = []
    removed = 0.0
    for o in items:
        db, hi = env[o["clip"]]; lo = hi - LO_DB
        s0, s1 = o["src_in"] / FPS, o["src_out"] / FPS
        # limits: neighbouring (not kept) words of the same clip, cut boundaries
        prv = words[o["w0"] - 1] if o["w0"] > 0 and words[o["w0"] - 1]["clip"] == o["clip"] else None
        nxt = words[o["w1"] + 1] if o["w1"] + 1 < len(words) and words[o["w1"] + 1]["clip"] == o["clip"] else None
        def quietest(t0, t1):   # lowest-energy 10 ms between two words (whisper boundaries drift by ~50 ms)
            x0, x1 = int(round(t0 * 100)), max(int(round(t1 * 100)), int(round(t0 * 100)) + 1)
            return (x0 + int(np.argmin(db[x0:x1]))) / 100.0
        if "hard_in" in o: lim0 = quietest(o["hard_in"] - 0.04, o["hard_in"] + 0.04)
        else: lim0 = quietest(prv["e"] - 0.08, words[o["w0"]]["s"] + 0.04) if prv else s0 - 0.3
        if "hard_out" in o: lim1 = quietest(o["hard_out"] - 0.04, o["hard_out"] + 0.04)
        else: lim1 = quietest(words[o["w1"]]["e"] - 0.04, nxt["s"] + 0.08) if nxt else s1 + 0.4
        i0, i1 = int(round(max(lim0, s0 - 0.3) * 100)), int(round(min(lim1, s1 + 0.4) * 100))
        if "hard_in" in o: i0 = int(round(lim0 * 100))
        if "hard_out" in o: i1 = int(round(lim1 * 100))
        a0, a1 = max(i0, int(round(s0 * 100))), min(i1, int(round(s1 * 100)))
        sp = db[i0:i1] > hi
        idx = np.nonzero(sp[a0 - i0:a1 - i0])[0]
        if len(idx) < 5: log.append(f"DROP-SILENT {o['clip'][-8:]} {s0:.2f}-{s1:.2f} | {o['text'][:60]}"); continue
        # speech islands inside the original range, merged across short gaps
        isl = []
        for k in idx + a0:
            if isl and k - isl[-1][1] <= SIL_MIN * 100: isl[-1][1] = k + 1
            else: isl.append([k, k + 1])
        # extend the first onset / last offset beyond the original range if speech continues there (unfinished word)
        k = isl[0][0]
        while k - 1 >= i0 and db[k - 1] > hi: k -= 1
        isl[0][0] = k
        k = isl[-1][1]
        while k < i1 and db[k] > hi: k += 1
        isl[-1][1] = k
        pieces = []
        for a, b in isl:
            h = a
            while h - 1 >= i0 and a - (h - 1) <= HEADLO_MAX * 100 and db[h - 1] > lo: h -= 1
            t = b
            while t < i1 and t - b <= DECAY_MAX * 100 and db[t] > lo: t += 1
            ps, pe = max(i0, h - PAD_IN * 100) / 100.0, min(i1, t + PAD_OUT * 100) / 100.0
            if pieces and ps <= pieces[-1][1]: pieces[-1][1] = max(pieces[-1][1], pe)
            else: pieces.append([ps, pe])
        removed += (s1 - s0) - sum(e - s for s, e in pieces)
        for n, (ps, pe) in enumerate(pieces):
            fin, fout = int(np.floor(ps * FPS + 1e-6)), int(np.ceil(pe * FPS - 1e-6))
            if out and out[-1]["clip"] == o["clip"] and fin <= out[-1]["src_out"] and fin >= out[-1]["src_in"]:
                out[-1]["src_out"] = max(out[-1]["src_out"], fout); out[-1]["w1"] = o["w1"]
                if n == 0: out[-1]["text"] += " " + o["text"]
                continue
            out.append(dict(clip=o["clip"], src_in=fin, src_out=fout, w0=o["w0"], w1=o["w1"], text=o["text"] if n == 0 else "~"))
    for o in out: o["frames"] = o["src_out"] - o["src_in"]
    log.append(f"TIGHTEN: removed {removed:.1f} s of silence inside ranges -> {len(out)} pieces")
    return out


def cmd_build(argv):
    words, segs, env = load()
    drop, keepgaps = parse_drops(argv[0]) if argv else (set(), [])
    src_of = {name: (sin, sout, tl) for name, sin, sout, tl in CLIPS}
    keep = [w for w in words if w["id"] not in drop and norm(w["w"]) not in FILLERS]
    log = []

    def voiced(clip, a, b):
        db, thr = env[clip]
        i, j = int(max(0, a * 100)), int(max(0, b * 100))
        return float((db[i:j] > thr).sum()) / 100.0

    # runs of kept words: same clip, no removed word between, gap <= PAUSE (or a whitelisted gap)
    runs, cur = [], None
    for w in keep:
        if cur is not None:
            p = cur[-1]
            gap = w["s"] - p["e"]
            adjacent = w["clip"] == p["clip"] and w["id"] == p["id"] + 1
            whitelisted = any(a <= p["tl"] + (p["e"] - p["s"]) + 0.05 and w["tl"] - 0.05 <= b for a, b in keepgaps)
            if adjacent and (TIGHT or gap <= PAUSE or whitelisted):
                cur.append(w); continue
            if adjacent and gap > PAUSE:
                v = voiced(w["clip"], p["e"] + 0.05, w["s"] - 0.05)
                if v >= VOICED_FLAG:
                    tl0 = p["tl"] + p["e"] - p["s"]
                    log.append(f"VOICED-GAP {v:.2f}s removed at {tc(tl0)} (tl {tl0:.2f}-{w['tl']:.2f}) '{p['w']}' .. '{w['w']}'")
            runs.append(cur)
        cur = [w]
    if cur: runs.append(cur)

    items = []
    for r in runs:
        clip = r[0]["clip"]; db, thr = env[clip]; sin, sout, tl = src_of[clip]
        a, b = r[0], r[-1]
        prev_e = words[a["id"] - 1]["e"] if a["id"] > 0 and words[a["id"] - 1]["clip"] == clip else a["s"] - 1.0
        next_s = words[b["id"] + 1]["s"] if b["id"] + 1 < len(words) and words[b["id"] + 1]["clip"] == clip else b["e"] + 1.0
        t = a["s"]
        while t - 0.01 > a["s"] - MAX_HEAD and t - 0.01 > prev_e + 0.03:
            i = int((t - 0.01) * 100)
            if i < 0 or db[i] <= thr: break
            t -= 0.01
        tin = max(t - AIR_IN, prev_e + 0.03, sin)
        t = b["e"]
        while t + 0.01 < b["e"] + MAX_TAIL and t + 0.01 < next_s - 0.03:
            i = int(t * 100)
            if i >= len(db) or db[i] <= thr: break
            t += 0.01
        tout = min(t + AIR_OUT, next_s - 0.03, sout)
        fin, fout = int(np.floor(tin * FPS + 1e-6)), int(np.ceil(tout * FPS - 1e-6))
        if fout <= fin: fout = fin + 1
        items.append(dict(clip=clip, src_in=fin, src_out=fout, frames=fout - fin, w0=a["id"], w1=b["id"], text=" ".join(w["w"] for w in r)))
    # merge overlapping/touching ranges of the same clip
    merged = []
    for o in items:
        m = merged[-1] if merged else None
        if m and m["clip"] == o["clip"] and o["src_in"] <= m["src_out"] and o["src_in"] >= m["src_in"]:
            m["src_out"] = max(m["src_out"], o["src_out"]); m["frames"] = m["src_out"] - m["src_in"]; m["w1"] = o["w1"]; m["text"] += " " + o["text"]
        else:
            merged.append(o)
    merged = apply_cuts(merged, env, log)
    if TIGHT: merged = tighten(merged, env, words, log)
    pos = 0
    for o in merged:
        o["edit_in"] = pos; pos += o["frames"]
    orig = sum(sout - sin for _, sin, sout, _ in CLIPS)
    json.dump(dict(fps=FPS, total_frames=pos, items=merged), open(DATA + "keep.json", "w", encoding="utf-8"), indent=1)
    cidx = {name: i for i, (name, _, _, _) in enumerate(CLIPS)}
    open(ROOT + "/_pipeline/ppro/plan.jsx", "w", encoding="utf-8").write(
        "// generated by py/cutlist.py build: [clipIndex, srcIn, srcOut (exclusive), editIn] frames @60\nvar PLAN = [\n" +
        ",\n".join(f"[{cidx[o['clip']]},{o['src_in']},{o['src_out']},{o['edit_in']}]" for o in merged) + "\n];\n")
    rep = [f"original {tc(orig)} -> edit {tc(pos / FPS)} ({pos} f) | {len(merged)} ranges | dropped words {len(drop)} | fillers removed "
           f"{sum(1 for w in words if w['id'] not in drop and norm(w['w']) in FILLERS)}"] + log
    rep += [f"[{tc(o['edit_in'] / FPS)}] {o['clip'][-8:]} {o['src_in'] / FPS:8.2f}-{o['src_out'] / FPS:8.2f} #{o['w0']}-{o['w1']} | {o['text']}" for o in merged]
    open(DATA + "keep_report.txt", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print("\n".join(rep[:1 + len(log)]))


if __name__ == "__main__":
    {"dump": cmd_dump, "words": cmd_words, "build": cmd_build}[sys.argv[1]](sys.argv[2:])
