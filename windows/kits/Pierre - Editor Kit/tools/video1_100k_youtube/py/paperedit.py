"""Paper-edit tooling for allegory1.

  words  <line> [<line> ...]        print words (index, seq start/end) of transcript lines
  build  <paper_edit.txt> <out.json> build frame-accurate keep ranges + report

Transcript lines = line numbers in allegory1/_transcript_Pieree_TC.md (segment lines "[TC - TC] text").
Paper edit syntax (one item per line, '#' comments):
  @SECTION name        label following items
  @GAP seconds         insert an empty gap (all tracks) in the edit
  152                  keep whole segment on md line 152
  152:12-46            keep words 12..46 (inclusive) of that segment
  334:0-4,17-60        several word ranges
"""
import json, re, sys, os
import numpy as np

ROOT = r"F:/Adobe PR X Claude/allegory1"
DATA = ROOT + "/_pipeline/data/"
MD = ROOT + "/_transcript_Pieree_TC.md"
FPS = 25
CLIPS = [("C0170", 0.0, 1133.76), ("C0171", 1133.76, 4875.36), ("C0172", 4950.0, 5140.56)]
SPLIT_GAP = 0.40      # silences longer than this are removed
AIR_IN = 3            # frames of air before speech onset
AIR_OUT = 4           # frames of air after speech offset
MAX_TAIL = 0.30       # max energy-tail extension (s)
MAX_HEAD = 0.20       # max energy-head extension (s)
VOICED_KEEP = 0.55    # gap with >= this much voiced audio is kept (untranscribed speech)
FILLERS = {"um", "uh", "uhm", "erm", "er", "ah", "hmm", "mm"}


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return f"{h:02d}:{m:02d}:{sec:02d}:{f:02d}"


def load():
    segs = []
    env = {}
    for name, off, end in CLIPS:
        d = json.load(open(DATA + name + ".json", encoding="utf-8"))
        db = np.load(DATA + name + "_rms10ms.npy")
        thr = float(np.percentile(db, 10)) + 14.0
        env[name] = (db, thr, off)
        for s in d["segments"]:
            ws = [dict(w=w["word"], s=w.get("start"), e=w.get("end")) for w in s.get("words", [])]
            # interpolate untimed words inside the segment
            for i, w in enumerate(ws):
                if w["s"] is None:
                    pe = next((ws[j]["e"] for j in range(i - 1, -1, -1) if ws[j]["e"] is not None), s["start"])
                    ns = next((ws[j]["s"] for j in range(i + 1, len(ws)) if ws[j]["s"] is not None), s["end"])
                    k0 = i
                    while k0 - 1 >= 0 and ws[k0 - 1]["s"] is None: k0 -= 1
                    k1 = i
                    while k1 + 1 < len(ws) and ws[k1 + 1]["s"] is None: k1 += 1
                    tot = sum(max(1, len(ws[k]["w"])) for k in range(k0, k1 + 1))
                    acc = sum(max(1, len(ws[k]["w"])) for k in range(k0, i))
                    span = max(0.05, ns - pe)
                    w["s"] = pe + span * acc / tot
                    w["e"] = pe + span * (acc + max(1, len(w["w"]))) / tot
                    w["interp"] = True
            for w in ws:
                w["s"] += off; w["e"] += off
            segs.append(dict(clip=name, off=off, start=s["start"] + off, end=s["end"] + off, text=s["text"].strip(), words=ws))
    lines = open(MD, encoding="utf-8").read().split("\n")
    pat = re.compile(r"^\[(\d\d:\d\d:\d\d:\d\d) - (\d\d:\d\d:\d\d:\d\d)\] ")
    line2seg = {}
    k = 0
    for i, l in enumerate(lines, start=1):
        if pat.match(l):
            line2seg[i] = k; k += 1
    assert k == len(segs), (k, len(segs))
    return segs, line2seg, env


def energy(env, clip, t0, t1):
    db, thr, off = env[clip]
    a = int(max(0, (t0 - off) * 100)); b = int(max(a + 1, (t1 - off) * 100))
    return db[a:b], thr


def cmd_words(argv):
    segs, l2s, env = load()
    for a in argv:
        s = segs[l2s[int(a)]]
        print(f"L{a} [{tc(s['start'])}] {s['text']}")
        print("   " + "  ".join(f"{i}:{w['w']}@{w['s']:.2f}" + ("*" if w.get("interp") else "") for i, w in enumerate(s["words"])))


KEEPGAPS = []   # gap start seconds whose voiced audio is real speech (from @KEEPGAP)


def parse(path):
    items = []
    section = "?"
    for raw in open(path, encoding="utf-8"):
        l = raw.split("#", 1)[0].strip()
        if not l: continue
        if l.startswith("@SECTION"): section = l.split(None, 1)[1]; continue
        if l.startswith("@GAP"): items.append(("gap", float(l.split()[1]), section)); continue
        if l.startswith("@KEEPGAP"): KEEPGAPS.append(float(l.split()[1])); continue
        if l.startswith("@RAW"):
            p = l.split(); exact = p[0] == "@RAWX"
            items.append(("raw", (float(p[1]), float(p[2]), " ".join(p[3:]), exact), section)); continue
        if ":" in l:
            ln, rr = l.split(":", 1)
            ranges = []
            for r in rr.split(","):
                a, b = r.split("-"); ranges.append((int(a), int(b) if b.strip() else 9999))
        else:
            ln, ranges = l, None
        items.append(("seg", (int(ln), ranges), section))
    return items


def cmd_build(argv):
    pe_path, out_path = argv[0], argv[1]
    segs, l2s, env = load()
    items = parse(pe_path)
    # flatten to an ordered list of kept words (keeping source order info)
    flat = []  # (word, seg_index, word_index, section)
    order = []
    for kind, val, sec in items:
        if kind == "gap": flat.append(("GAP", val, sec)); continue
        if kind == "raw": flat.append(("RAW", val, sec)); continue
        ln, ranges = val
        si = l2s[ln]; s = segs[si]
        idxs = range(len(s["words"])) if ranges is None else [i for a, b in ranges for i in range(a, b + 1)]
        for wi in idxs:
            w = s["words"][wi]
            if re.sub(r"[^a-z]", "", w["w"].lower()) in FILLERS: continue
            flat.append(("W", (si, wi), sec))
    # global source-order index of every word to know neighbours
    allw = []
    for si, s in enumerate(segs):
        for wi, w in enumerate(s["words"]):
            allw.append((si, wi))
    gidx = {k: i for i, k in enumerate(allw)}

    def W(k): return segs[k[0]]["words"][k[1]]

    # group into runs: consecutive in source order (or same segment adjacency) with small gaps
    runs = []
    cur = None
    log = []
    for f in flat:
        if f[0] == "GAP":
            if cur: runs.append(cur); cur = None
            runs.append(dict(gap=f[1], section=f[2])); continue
        if f[0] == "RAW":
            if cur: runs.append(cur); cur = None
            runs.append(dict(raw=f[1], section=f[2])); continue
        k, sec = f[1], f[2]
        if cur is not None:
            pk = cur["words"][-1]
            contiguous = gidx[k] == gidx[pk] + 1 and segs[k[0]]["clip"] == segs[pk[0]]["clip"]
            gap = W(k)["s"] - W(pk)["e"]
            if contiguous and gap <= SPLIT_GAP:
                cur["words"].append(k); continue
            if contiguous and gap > SPLIT_GAP:
                e, thr = energy(env, segs[k[0]]["clip"], W(pk)["e"] + 0.05, W(k)["s"] - 0.05)
                voiced = float((e > thr).sum()) / 100.0
                if voiced >= VOICED_KEEP and not any(abs(W(pk)["e"] - g) < 0.6 for g in KEEPGAPS):
                    log.append(f"CUT-GAP voiced {voiced:.2f}s at {tc(W(pk)['e'])} ({W(pk)['w']} .. {W(k)['w']}) secs {W(pk)['e']:.2f}-{W(k)['s']:.2f}")
                elif voiced >= VOICED_KEEP:
                    vidx = np.nonzero(e > thr)[0]
                    last_v = W(pk)["e"] + 0.05 + (vidx[-1] + 1) / 100.0
                    log.append(f"KEEP-GAP voiced {voiced:.2f}s at {tc(W(pk)['e'])} ({W(pk)['w']} .. {W(k)['w']}) speech to {last_v:.2f}")
                    if W(k)["s"] - last_v > SPLIT_GAP:
                        cur["out_override"] = last_v
                        runs.append(cur); cur = dict(words=[k], section=sec); continue
                    cur["words"].append(k); continue
            runs.append(cur)
        cur = dict(words=[k], section=sec)
    if cur: runs.append(cur)

    # cut points per run with energy refinement
    out = []
    t_edit = 0.0
    for r in runs:
        if "gap" in r:
            n = int(round(r["gap"] * FPS))
            out.append(dict(type="gap", frames=n, section=r["section"], edit_in=round(t_edit * FPS)))
            t_edit += n / FPS; continue
        if "raw" in r:
            a, b, txt = r["raw"]
            clip = next(c for c, off, end in CLIPS if off <= a < end)
            db, thr, off = env[clip]
            def quiet(t):  # lowest-energy 10 ms within +-0.12 s
                i0 = int((t - 0.12 - off) * 100); i1 = int((t + 0.12 - off) * 100)
                seg = db[max(0, i0):max(i0 + 1, i1)]
                return off + (max(0, i0) + int(np.argmin(seg))) / 100.0
            fin = int(np.floor(quiet(a) * FPS + 1e-6)); fout = int(np.ceil(quiet(b) * FPS - 1e-6))
            out.append(dict(type="keep", clip=clip, seq_in=fin, seq_out=fout, frames=fout - fin, section=r["section"],
                            edit_in=round(t_edit * FPS), text="[RAW] " + txt, flags=[]))
            t_edit += (fout - fin) / FPS; continue
        k0, k1 = r["words"][0], r["words"][-1]
        clip = segs[k0[0]]["clip"]
        ws, we = W(k0)["s"], W(k1)["e"]
        g0, g1 = gidx[k0], gidx[k1]
        prev_end = W(allw[g0 - 1])["e"] if g0 > 0 and segs[allw[g0 - 1][0]]["clip"] == clip else ws - 1.0
        next_start = W(allw[g1 + 1])["s"] if g1 + 1 < len(allw) and segs[allw[g1 + 1][0]]["clip"] == clip else we + 1.0
        # head: extend back while energy above thr (onset), bounded
        db, thr, off = env[clip]
        t = ws
        while t - 0.01 > ws - MAX_HEAD and t - 0.01 > prev_end + 0.02:
            i = int((t - 0.01 - off) * 100)
            if i < 0 or db[i] <= thr: break
            t -= 0.01
        tin = max(t - AIR_IN / FPS, prev_end + 0.02)
        t = we
        if "out_override" in r:
            we = t = r["out_override"]
        while t + 0.01 < we + MAX_TAIL and t + 0.01 < next_start - 0.02:
            i = int((t - off) * 100)
            if i >= len(db) or db[i] <= thr: break
            t += 0.01
        tout = min(t + AIR_OUT / FPS, next_start - 0.02)
        fin = int(np.floor(tin * FPS + 1e-6)); fout = int(np.ceil(tout * FPS - 1e-6))
        if fout <= fin: fout = fin + 1
        # boundary energy check (flag possible clipped words)
        eb_in = energy(env, clip, fin / FPS, fin / FPS + 0.02)[0]
        eb_out = energy(env, clip, fout / FPS - 0.02, fout / FPS)[0]
        flags = []
        if len(eb_in) and eb_in.max() > thr + 6: flags.append("loud-in")
        if len(eb_out) and eb_out.max() > thr + 6: flags.append("loud-out")
        text = " ".join(W(k)["w"] for k in r["words"])
        out.append(dict(type="keep", clip=clip, seq_in=fin, seq_out=fout, frames=fout - fin, section=r["section"],
                        edit_in=round(t_edit * FPS), text=text, flags=flags))
        t_edit += (fout - fin) / FPS
    # merge keeps that are contiguous in sequence time (same clip, touching)
    merged = []
    for o in out:
        if merged and o["type"] == "keep" and merged[-1]["type"] == "keep" and merged[-1]["clip"] == o["clip"] and o["seq_in"] <= merged[-1]["seq_out"] and o["seq_in"] >= merged[-1]["seq_in"]:
            m = merged[-1]; m["seq_out"] = max(m["seq_out"], o["seq_out"]); m["frames"] = m["seq_out"] - m["seq_in"]; m["text"] += " " + o["text"]; m["flags"] += o["flags"]
        else:
            merged.append(o)
    # recompute edit positions
    pos = 0
    for o in merged:
        o["edit_in"] = pos; pos += o["frames"]
    json.dump(dict(fps=FPS, total_frames=pos, items=merged), open(out_path, "w", encoding="utf-8"), indent=1)
    keeps = [o for o in merged if o["type"] == "keep"]
    rep = [f"total {tc(pos / FPS)} ({pos} f) | keeps {len(keeps)} | gaps {len(merged) - len(keeps)}"]
    secs = {}
    for o in merged: secs[o["section"]] = secs.get(o["section"], 0) + o["frames"]
    rep += [f"  {k:14s} {tc(v / FPS)}" for k, v in secs.items()]
    rep += log
    fl = [o for o in keeps if o["flags"]]
    rep.append(f"flagged boundaries: {len(fl)}")
    rep += [f"  FLAG {o['flags']} {tc(o['seq_in'] / FPS)}-{tc(o['seq_out'] / FPS)} | {o['text'][:90]}" for o in fl]
    open(out_path.replace(".json", "_report.txt"), "w", encoding="utf-8").write("\n".join(rep) + "\n\n" + "\n".join(
        (f"[{tc(o['edit_in'] / FPS)}] " + (f"GAP {o['frames']}f" if o['type'] == 'gap' else f"{o['clip']} {tc(o['seq_in'] / FPS)}-{tc(o['seq_out'] / FPS)} | {o['text']}")) for o in merged))
    print("\n".join(rep[:12 + len(log)]))


BLOCK_FILL = 0.25     # pauses shorter than this stay inside a speech block
BLOCK_MIN = 0.06      # drop speech islands shorter than this (clicks)
KEEPGAP_IV = []       # (a, b) intervals: keep word-less speech blocks inside (from "@KEEPGAP a b")


def speech_blocks(env):
    """Energy-based speech blocks per clip in sequence seconds."""
    blocks = []
    for name, off, end in CLIPS:
        db, thr, _ = env[name]
        sp = db > thr
        n = len(sp); i = 0; runs = []
        while i < n:
            if sp[i]:
                j = i
                while j < n and sp[j]: j += 1
                runs.append([i, j]); i = j
            else:
                i += 1
        merged = []
        for r in runs:
            if merged and (r[0] - merged[-1][1]) / 100.0 < BLOCK_FILL: merged[-1][1] = r[1]
            else: merged.append(r)
        for a, b in merged:
            if (b - a) / 100.0 >= BLOCK_MIN:
                blocks.append(dict(clip=name, s=off + a / 100.0, e=off + b / 100.0, words=[]))
    return blocks


def cmd_build2(argv):
    pe_path, out_path = argv[0], argv[1]
    segs, l2s, env = load()
    for raw in open(pe_path, encoding="utf-8"):
        l = raw.split("#", 1)[0].strip()
        if l.startswith("@KEEPGAP"):
            p = l.split()
            if len(p) >= 3: KEEPGAP_IV.append((float(p[1]), float(p[2])))
    items = [it for it in parse(pe_path)]
    allw = [(si, wi) for si, s in enumerate(segs) for wi in range(len(s["words"]))]
    gidx = {k: i for i, k in enumerate(allw)}
    def W(k): return segs[k[0]]["words"][k[1]]
    blocks = speech_blocks(env)
    # assign each word to a block (max overlap, else nearest within 0.6 s)
    bi_of = {}
    bstarts = np.array([b["s"] for b in blocks])
    for g, k in enumerate(allw):
        w = W(k); clip = segs[k[0]]["clip"]
        j = int(np.searchsorted(bstarts, w["s"])) - 1
        best, bo = None, -1.0
        for c in range(max(0, j - 2), min(len(blocks), j + 4)):
            b = blocks[c]
            if b["clip"] != clip: continue
            ov = min(b["e"], w["e"]) - max(b["s"], w["s"])
            if ov > bo: best, bo = c, ov
        if best is None or bo < 0:
            mid = (w["s"] + w["e"]) / 2
            cand = [c for c in range(max(0, j - 2), min(len(blocks), j + 4)) if blocks[c]["clip"] == clip]
            if cand:
                c = min(cand, key=lambda c: min(abs(blocks[c]["s"] - mid), abs(blocks[c]["e"] - mid)))
                if min(abs(blocks[c]["s"] - mid), abs(blocks[c]["e"] - mid)) < 0.6: best = c
        if best is not None:
            bi_of[g] = best; blocks[best]["words"].append(g)

    def quiet_between(clip, t0, t1):
        db, thr, off = env[clip]
        a = int((t0 - off) * 100); b = int((t1 - off) * 100)
        if b <= a: return (t0 + t1) / 2
        return off + (a + int(np.argmin(db[a:b]))) / 100.0

    # flatten paper edit into ordered units
    seq = []
    for kind, val, sec in items:
        if kind == "gap": seq.append(("GAP", val, sec)); continue
        if kind == "raw": seq.append(("RAW", val, sec)); continue
        ln, ranges = val
        si = l2s[ln]; s = segs[si]
        idxs = range(len(s["words"])) if ranges is None else [i for a, b in ranges for i in range(a, min(b, len(s["words"]) - 1) + 1)]
        for wi in idxs:
            if re.sub(r"[^a-z]", "", s["words"][wi]["w"].lower()) in FILLERS: continue
            seq.append(("W", gidx[(si, wi)], sec))
    # build source intervals
    ivs = []
    log = []
    cur = None
    def close():
        nonlocal cur
        if cur is None: return
        g0, g1, b = cur["g0"], cur["g1"], blocks[cur["b"]]
        clip = b["clip"]
        bw = b["words"]
        if g0 == bw[0]:
            st = b["s"] - AIR_IN / FPS; partial_s = False
        else:
            st = quiet_between(clip, W(allw[g0 - 1])["e"] - 0.03, W(allw[g0])["s"] + 0.05); partial_s = True
        if g1 == bw[-1]:
            en = b["e"] + AIR_OUT / FPS; partial_e = False
        else:
            en = quiet_between(clip, W(allw[g1])["e"] - 0.05, W(allw[g1 + 1])["s"] + 0.03); partial_e = True
        ivs.append(dict(clip=clip, s=st, e=en, ps=partial_s, pe=partial_e, block=cur["b"], g0=g0, g1=g1, section=cur["sec"]))
        cur = None
    for kind, val, sec in seq:
        if kind in ("GAP", "RAW"):
            close(); ivs.append(dict(kind=kind, val=val, section=sec)); continue
        g = val
        if g not in bi_of:
            log.append(f"UNBLOCKED word '{W(allw[g])['w']}' @{W(allw[g])['s']:.2f} (in silence?) skipped"); continue
        b = bi_of[g]
        if cur is not None and cur["b"] == b and g == cur["g1"] + 1:
            cur["g1"] = g; continue
        if cur is not None and b > cur["b"] + 1 and b < cur["b"] + 40:
            # whitelisted word-less blocks between previous and this block
            pb = cur["b"]; close()
            for c in range(pb + 1, b):
                bb = blocks[c]
                if not bb["words"] and any(a <= bb["s"] <= z for a, z in KEEPGAP_IV):
                    ivs.append(dict(clip=bb["clip"], s=bb["s"] - AIR_IN / FPS, e=bb["e"] + AIR_OUT / FPS, ps=False, pe=False, block=c, g0=None, g1=None, section=sec, note="keepgap"))
                    log.append(f"KEEPGAP block {bb['s']:.2f}-{bb['e']:.2f}")
        else:
            close()
        cur = dict(b=b, g0=g, g1=g, sec=sec)
    close()
    # clamp air so neighbouring (non-kept) speech never leaks in
    for i, v in enumerate(ivs):
        if "kind" in v: continue
        b = v["block"]
        if not v["ps"] and b > 0 and blocks[b - 1]["clip"] == v["clip"]:
            v["s"] = max(v["s"], blocks[b - 1]["e"] + 0.03)
        if not v["pe"] and b + 1 < len(blocks) and blocks[b + 1]["clip"] == v["clip"]:
            v["e"] = min(v["e"], blocks[b + 1]["s"] - 0.03)
    # merge consecutive intervals contiguous in source with short gap
    out = []
    for v in ivs:
        if "kind" in v: out.append(v); continue
        if out and "kind" not in out[-1] and out[-1]["clip"] == v["clip"] and 0 <= v["s"] - out[-1]["e"] <= SPLIT_GAP - 0.28 + 0.01:
            out[-1]["e"] = v["e"]; out[-1]["g1"] = v["g1"] if v["g1"] is not None else out[-1]["g1"]; out[-1]["pe"] = v["pe"]
            continue
        if out and "kind" not in out[-1] and out[-1]["clip"] == v["clip"] and v["s"] < out[-1]["e"] and v["s"] >= out[-1]["s"]:
            out[-1]["e"] = max(out[-1]["e"], v["e"]); out[-1]["g1"] = v["g1"] if v["g1"] is not None else out[-1]["g1"]
            continue
        out.append(v)
    # frames + text
    final = []
    pos = 0
    for v in out:
        if v.get("kind") == "GAP":
            n = int(round(v["val"] * FPS)); final.append(dict(type="gap", frames=n, section=v["section"], edit_in=pos)); pos += n; continue
        if v.get("kind") == "RAW":
            a, b, txt, exact = v["val"]
            clip = next(c for c, off, end in CLIPS if off <= a < end)
            db, thr, off = env[clip]
            def quiet(t):
                i0 = int((t - 0.12 - off) * 100); i1 = int((t + 0.12 - off) * 100)
                sg = db[max(0, i0):max(i0 + 1, i1)]
                return off + (max(0, i0) + int(np.argmin(sg))) / 100.0
            qa, qb = (a, b) if exact else (quiet(a), quiet(b))
            fin = int(np.floor(qa * FPS + 1e-6)); fout = int(np.ceil(qb * FPS - 1e-6))
            final.append(dict(type="keep", clip=clip, seq_in=fin, seq_out=fout, frames=fout - fin, section=v["section"], edit_in=pos, text="[RAW] " + txt, flags=[]))
            pos += fout - fin; continue
        fin = int(np.floor(v["s"] * FPS + 1e-6)); fout = int(np.ceil(v["e"] * FPS - 1e-6))
        if fout <= fin: continue
        txt = "" if v["g0"] is None else " ".join(W(allw[g])["w"] for g in range(v["g0"], v["g1"] + 1) if g in bi_of)
        if v.get("note") == "keepgap": txt = "[untranscribed speech]"
        flags = (["partial-in"] if v["ps"] else []) + (["partial-out"] if v["pe"] else [])
        final.append(dict(type="keep", clip=v["clip"], seq_in=fin, seq_out=fout, frames=fout - fin, section=v["section"], edit_in=pos, text=txt, flags=flags))
        pos += fout - fin
    # text must reflect exactly the kept words: rebuild from kept set within each interval
    keptset = set(g for k, g, s in seq if k == "W")
    for o, v in zip([f for f in final if f["type"] == "keep" and not f["text"].startswith("[RAW]") and f["text"] != "[untranscribed speech]"],
                    [v for v in out if "kind" not in v and v.get("note") != "keepgap"]):
        if v["g0"] is not None:
            o["text"] = " ".join(W(allw[g])["w"] for g in range(v["g0"], v["g1"] + 1) if g in keptset)
    json.dump(dict(fps=FPS, total_frames=pos, items=final), open(out_path, "w", encoding="utf-8"), indent=1)
    keeps = [o for o in final if o["type"] == "keep"]
    rep = [f"[blocks mode] total {tc(pos / FPS)} ({pos} f) | keeps {len(keeps)} | blocks {len(blocks)}"]
    secs = {}
    for o in final: secs[o["section"]] = secs.get(o["section"], 0) + o["frames"]
    rep += [f"  {k:14s} {tc(v / FPS)}" for k, v in secs.items()]
    rep += log
    rep.append(f"partial boundaries: {sum(1 for o in keeps if o['flags'])}")
    open(out_path.replace(".json", "_report.txt"), "w", encoding="utf-8").write("\n".join(rep) + "\n\n" + "\n".join(
        (f"[{tc(o['edit_in'] / FPS)}] " + (f"GAP {o['frames']}f" if o['type'] == 'gap' else f"{o['clip']} {tc(o['seq_in'] / FPS)}-{tc(o['seq_out'] / FPS)} {o['flags']} | {o['text']}")) for o in final))
    print("\n".join(rep[:40]))


if __name__ == "__main__":
    {"words": cmd_words, "build": cmd_build, "build2": cmd_build2}[sys.argv[1]](sys.argv[2:])
