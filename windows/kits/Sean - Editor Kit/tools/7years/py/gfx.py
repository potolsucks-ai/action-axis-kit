"""gfx.py - graphics cue sheet -> data/gfx_spec.json (+ data/gfx_log.tsv).

Every cue is anchored to SPOKEN WORDS in data/edit_words.json (the cut A-roll), so a re-cut only needs `python gfx.py` again.
  find("lesson number one")  -> the kept words matching that phrase (fuzzy on punctuation/case), searched after `after` seconds.
Comp start = onset of the anchor word (snapped DOWN to a frame, so the graphic is on screen on the frame the word starts).
Times inside a cue are relative to the comp start. Durations end on a word end (+ a few frames), never mid-word.
"""
import json, re, math, sys
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
FPS = 25
EW = json.load(open(D + "edit_words.json", encoding="utf-8"))
def norm(w): return re.sub(r"[^a-z0-9%$]", "", w.lower().replace(",", ""))
NW = [norm(w["w"]) for w in EW]
def fl(t): return math.floor(t * FPS + 1e-6) / FPS
def ce(t): return math.ceil(t * FPS - 1e-6) / FPS

def find(phrase, after=0.0, before=1e9):
    toks = [norm(x) for x in phrase.split() if norm(x)]
    for i in range(len(EW)):
        if EW[i]["t"] < after or EW[i]["t"] > before: continue
        if NW[i:i + len(toks)] == toks: return EW[i:i + len(toks)]
    raise KeyError("phrase not found after %.2f: %s" % (after, phrase))

def has(phrase, after=0.0):
    try: find(phrase, after); return True
    except KeyError: return False

def wordtimes(ws, t0):
    return [round(max(0.0, w["t"] - t0), 3) for w in ws]

CUES, LOG = [], []
def add(cue, line, track):
    cue["start"] = round(cue["start"], 3); cue["dur"] = round(cue["dur"], 3); cue["track"] = track
    CUES.append(cue); LOG.append((cue["start"], cue["name"], cue["type"], track, cue["dur"], line))

STOP = {"the", "a", "an", "of", "to", "is", "as", "on", "in", "and", "your", "you", "it", "its", "it's", "for", "with", "not", "be"}
def text_times(ws, text, t0):
    """one reveal time per on-screen word of `text`, mapped in order onto the spoken words `ws`.
    Content words are matched (exact, or same first 4 letters); the first one may be anywhere ahead, later ones within
    12 spoken words. Stop-words and unmatched words take the time of the next matched word (so they appear with it)."""
    toks = text.split(); res = [None] * len(toks); j = 0; first = True
    for q, tok in enumerate(toks):
        n = norm(tok)
        if not n or n in STOP: continue
        lim = len(ws) if first else min(j + 30, len(ws))
        for k in range(j, lim):
            m = norm(ws[k]["w"])
            if m == n or (len(n) >= 4 and m.startswith(n[:4])): res[q] = ws[k]["t"] - t0; j = k + 1; first = False; break
    nxt = None
    for q in range(len(toks) - 1, -1, -1):
        if res[q] is None: res[q] = nxt
        else: nxt = res[q]
    prev = 0.0
    for q in range(len(toks)):
        if res[q] is None: res[q] = prev
        prev = res[q]
    return [round(max(0, x), 3) for x in res]

if __name__ == "__main__":
    exec(open(D + "../py/cues.py", encoding="utf-8").read())
    CUES.sort(key=lambda c: c["start"])
    # user rule: a graphic starts on the A-roll cut where its footage clip begins, never mid-clip. The comp start moves back
    # to the start of the clip that holds the anchor word; every time inside the cue shifts by the same amount, so the
    # word-by-word builds still land on the spoken words. The end moves forward to the next cut when that is < 0.6 s away.
    KP = json.load(open(D + "keep.json"))
    cuts = [k["edit_in"] for k in KP] + [KP[-1]["edit_in"] + KP[-1]["frames"] / FPS]
    TK = {"t", "tNum", "tSub", "tGrid", "tTwo", "tLabel", "tNodes", "markT", "tA", "tB", "tDraw", "tTweet", "tDrop", "tL", "tEq", "tR",
          "tStart", "tTags", "tWin", "tTilt", "tTotal", "tEnd", "tMark", "tLoss", "tKick", "ict", "bb", "rsi", "sr", "sd",
          # builders3 templates
          "tV", "tArc", "tNote", "tFill", "tBig", "tPeak", "tFall", "tRisk", "tFlow", "tCost", "tPay", "tRoi", "tPin", "tBar", "tStop",
          "tSide", "tPrice", "tStamp", "tCompare"}
    TL = {"times", "titleTimes"}
    def shift(o, d):
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("start", "dur", "track"): continue
                # setup elements written at 0 (grid, chart line, an all-zero title) stay at the comp start = the cut,
                # so a lead-in shows the scene being set up; the key reveals keep their spoken-word times
                if k in ("tGrid", "tDraw", "tNodes") and v == 0: continue
                if k == "titleTimes" and isinstance(v, list) and not any(v): continue
                if k in TK and isinstance(v, (int, float)): o[k] = round(v + d, 3)
                elif k in TL and isinstance(v, list): o[k] = [round(x + d, 3) for x in v]
                elif isinstance(v, (dict, list)): shift(v, d)
        elif isinstance(o, list):
            for x in o: shift(x, d)
    # Limits: full-screen scenes may lead in up to 9 s (their setup builds during the lead-in, the key reveal stays on the
    # word); a scene that starts inside the same clip where the previous scene ended is butted to it instead (no footage
    # shows mid-clip). Captions follow speech (snap only if the cut is <= 1 s away); CTA pills <= 4.5 s.
    MAXPRE = {"caption": 30.0, "cta": 4.5}   # a caption comp is transparent until its first word, so it can start on the cut
    SNAPLOG = []
    def vis(c): return c["start"] + c.get("pdur", c["dur"])          # visible end in Premiere (trimmed scenes)
    def pace(c):
        # user 2026-10-18: no empty/static stretch. When a scene has a lead-in before its key word, its build sequence
        # starts on the first frames and is paced so it LANDS on the spoken word (instead of waiting, then starting).
        T0 = 0.3; ty = c["type"]; ts = c.get("tStart", 0)
        if ty in ("weekbars", "hop", "subscription", "resets", "fan") and ts > 0.8:
            n_it = {"weekbars": len(c.get("values", [])) or 5, "hop": c.get("n", 40), "subscription": 12, "resets": c.get("n", 7), "fan": c.get("n", 40)}[ty]
            c["stepF"] = round(max(1.0, (ts - T0) * FPS / n_it), 2); c["tStart"] = T0
        elif ty == "streak" and ts > 0.8:
            c["tStart"] = T0; c["stepF"] = round(max(1.0, (c["tWin"] - T0) * FPS / 39), 2)
        elif ty == "progress" and ts > 0.8:
            c["fillF"] = int(round((ts - T0) * FPS)); c["tStart"] = T0
        elif ty == "indicators":
            c["revealF"] = max(16, int(c["marks"]["ict"] * FPS) - 2)   # candles draw in across the lead-in up to "ICT"
        elif ty == "habit" and ts > 0.8:
            c["tStart"] = T0
        elif ty == "curve" and c.get("tDraw", 0) > 0.8:
            c["drawF"] = c.get("drawF", 40) + int(round((c["tDraw"] - T0) * FPS)); c["tDraw"] = T0
        first = {"gauge": c.get("tV"), "pie": c.get("tFill"), "roi": c.get("tCost"), "expect": c.get("tA"),
                 "meters": min([it["t"] for it in c.get("items", [])] or [0])}.get(ty)
        if first is not None and first > 1.2: c["m0"] = T0   # these builders start their main motion at m0 and land on the word
    def move(c, new_start, why):
        d = round(c["start"] - new_start, 3)
        if d > 0:
            shift(c, d); c["start"] = round(new_start, 3); c["dur"] = round(c["dur"] + d, 3)
            if c["type"] in ("balance", "chart") and c.get("tDraw", 1) == 0: c["drawF"] = c.get("drawF", 30) + int(round(d * FPS))   # line lands on the word
        SNAPLOG.append("%s: %s (lead-in %.2fs)" % (c["name"], why, max(d, 0)))
    ANCH = {c["name"]: c["start"] for c in CUES}                       # anchor-word start of every cue (before snapping)
    END0 = {c["name"]: c["start"] + c["dur"] for c in CUES}
    V2 = [c for c in CUES if c["track"] == 2]; V3 = [c for c in CUES if c["track"] == 3]
    # PASS A - full-screen scenes start on the cut of the clip holding their anchor word (lead-in <= 9 s), but never before
    # the previous scene's end or under an overlay that is already on screen in that clip (then they follow it directly).
    prev = None
    for c in V2:
        st = c["start"]; cut = max([x for x in cuts if x <= st + 1e-6] or [0.0]); tgt = cut; why = "start on the cut at %.2f" % cut
        if prev is not None and prev["start"] + prev["dur"] > tgt + 1e-6: tgt = prev["start"] + prev["dur"]; why = "starts where %s ends (same clip)" % prev["name"]
        for o in V3:
            if tgt - 1e-6 <= ANCH[o["name"]] < st and END0[o["name"]] > tgt: tgt = END0[o["name"]]; why = "follows overlay %s (same clip)" % o["name"]
        if st - tgt > 9.0: tgt = st; why = "KEPT on its word (cut is %.2fs earlier, inside one continuous take)" % (st - cut)
        move(c, min(tgt, st), why)
        end = c["start"] + c["dur"]; nxt = min([x for x in cuts if x >= end - 1e-6] or [end])
        if nxt - end < 0.6: c["dur"] = round(nxt - c["start"], 3)
        pace(c); prev = c
    # PASS B - a full-screen scene's Premiere clip ends HOLD s after its last reveal (back to the host) instead of holding a
    # finished picture; the AE comp keeps its full length (Dynamic Link caches comp lengths).
    HOLD = 2.8   # last reveal + its own 0.5-1 s animation + time to read it
    def last_key(o):
        m = 0.0
        if isinstance(o, dict):
            for k, v in o.items():
                if k in ("start", "dur", "track"): continue
                if k in TK and isinstance(v, (int, float)): m = max(m, v)
                elif k in TL and isinstance(v, list) and v: m = max(m, max(v))
                elif isinstance(v, (dict, list)): m = max(m, last_key(v))
        elif isinstance(o, list):
            for x in o: m = max(m, last_key(x))
        return m
    for x, y in zip(V2, V2[1:]):   # same track: an earlier scene ends where the next one starts
        if x["start"] + x["dur"] > y["start"] - 1e-6: x["dur"] = round(y["start"] - x["start"], 3)
    for c in V2:
        lk = last_key(c); ty = c["type"]
        if "tDraw" in c and "drawF" in c: lk = max(lk, c["tDraw"] + c["drawF"] / FPS)          # draw-ons (balance, chart, curve)
        if ty == "expect": lk = max(lk, c.get("tB", 0) + c.get("drawF", 50) / FPS)
        if ty == "progress": lk = max(lk, c.get("tStart", 0) + c.get("fillF", 30) / FPS)
        if ty in ("stop", "spike"): lk = max(lk, c.get("tStop", c.get("tFall", 0)) + 1.6)
        if any(abs(y["start"] - (c["start"] + c["dur"])) < 0.05 for y in V2 if y is not c): continue   # next scene butts on: no trim (no footage mid-clip)
        if ty in ("weekbars", "hop", "subscription", "resets", "fan"):
            n_it = {"weekbars": len(c.get("values", [])) or 5, "hop": c.get("n", 40), "subscription": 12, "resets": c.get("n", 7), "fan": c.get("n", 40)}[ty]
            lk = max(lk, c.get("tStart", 0) + n_it * c.get("stepF", 3) / FPS)
        if c["dur"] - lk > HOLD + 0.8:
            end = c["start"] + lk + HOLD; nxt = min([x for x in cuts if x >= end - 1e-6] or [end])
            if nxt - end < 0.8 and nxt < c["start"] + c["dur"]: end = nxt
            c["pdur"] = round(round((end - c["start"]) * FPS) / FPS, 3)
            SNAPLOG.append("%s: clip trimmed to %.2fs (last reveal at %.2fs, comp %.2fs)" % (c["name"], c["pdur"], lk, c["dur"]))
    # PASS C - overlays (captions, CTA pills, practical widgets on the A-roll) start on their clip's cut too (a caption comp is
    # transparent until its first word), but never under a visible full-screen scene: at the earliest where it ends.
    MAXPRE = {"cta": 4.5}
    prev3 = -1.0
    for o in V3:
        st = o["start"]; cut = max([x for x in cuts if x <= st + 1e-6] or [0.0]); tgt = cut; why = "start on the cut at %.2f" % cut
        if prev3 > tgt: tgt = min(prev3, st); why = "follows the previous overlay (same clip)"
        for f in V2:
            if f["start"] < st + 1e-6 and vis(f) > tgt: tgt = max(tgt, vis(f)); why = "starts where %s ends" % f["name"]
        if st - tgt > MAXPRE.get(o["type"], 30.0): tgt = st; why = "KEPT on its word"
        if tgt > st + 1e-6:   # a scene still covers the anchor word: start right after it (drop the early words)
            d = round(tgt - st, 3); shift(o, -d); o["start"] = round(tgt, 3); o["dur"] = round(o["dur"] - d, 3); SNAPLOG.append("%s: starts after %s (%.2fs late)" % (o["name"], why, d))
        else: move(o, tgt, why)
        end = o["start"] + o["dur"]; nxt = min([x for x in cuts if x >= end - 1e-6] or [end])
        if nxt - end < 0.6: o["dur"] = round(nxt - o["start"], 3)
        prev3 = o["start"] + o["dur"]
    for x, y in zip(V3, V3[1:]):   # same track: an earlier overlay ends where the next one starts
        if x["start"] + x["dur"] > y["start"] - 1e-6: x["dur"] = round(y["start"] - x["start"], 3)
    for o in V3:                   # an overlay ends where a full-screen scene starts
        for f in V2:
            if o["start"] < f["start"] < o["start"] + o["dur"] - 1e-6: o["dur"] = round(f["start"] - o["start"], 3)
    CUES[:] = [c for c in CUES if c["dur"] > 0.6]   # an overlay squeezed to nothing is dropped
    for o in [c for c in CUES if c["track"] == 3]:
        for f in [c for c in CUES if c["track"] == 2]:
            if o["start"] < vis(f) - 1e-6 and f["start"] < o["start"] + o["dur"] - 1e-6:
                print("CROSS-TRACK OVERLAP: %s (%.2f-%.2f) on %s (%.2f-%.2f)" % (o["name"], o["start"], o["start"] + o["dur"], f["name"], f["start"], vis(f)))
    CUES.sort(key=lambda c: c["start"])
    # number every comp in time order (01_, 02_ ...); the log keeps the spoken line of each cue
    LINES = {n: line for s0, n, t, tr, d0, line in LOG}; LOG[:] = []
    for i, c in enumerate(CUES):
        old = c["name"]; c["name"] = "%02d_%s" % (i + 1, old.split("_", 1)[1]); LOG.append((c["start"], c["name"], c["type"], c["track"], c["dur"], LINES[old]))
        SNAPLOG[:] = [ln.replace(old + ":", c["name"] + ":", 1) if ln.startswith(old + ":") else ln for ln in SNAPLOG]
    open(D + "snap_log.txt", "w").write("\n".join(SNAPLOG) + "\n")
    for c in CUES: c["dur"] = round(round(c["dur"] * FPS) / FPS, 3); c["start"] = round(round(c["start"] * FPS) / FPS, 3)
    json.dump(dict(cues=CUES), open(D + "gfx_spec.json", "w", encoding="utf-8"), indent=1)
    with open(D + "gfx_log.tsv", "w", encoding="utf-8") as f:
        lines = {n: line for s, n, t, tr, d, line in LOG}
        for c in CUES:
            s = c["start"]
            f.write("%d:%05.2f\tV%d\t%s\t%s\t%.2fs\t%s\n" % (int(s // 60), s % 60, c["track"], c["name"], c["type"], c["dur"], lines[c["name"]]))
    print("cues", len(CUES))
