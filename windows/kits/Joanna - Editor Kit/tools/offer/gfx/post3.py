# Rev 5 post-passes (exec'd by gen_spec3.py). Order matters.
import bisect as _bi
byname = lambda: {s["name"]: s for s in scenes}
def cue_of(n): return next(c for c in cues if c["name"] == n)
def trim_overlaps():
    cs = sorted(cues, key=lambda c: c["t"]); B = byname()
    for a_, b_ in zip(cs, cs[1:]):
        if b_["t"] < a_["end"] - 0.001:
            a_["end"] = b_["t"]; B[a_["name"]]["dur"] = round(a_["end"] - a_["t"], 4)
def shift_scene(sc_, cu, dt):   # move the scene start by dt (content keeps its absolute timing; things present at frame 1 stay at frame 1)
    old = sc_["els"]; new = shift_times(old, dt)
    if dt < 0:
        for o_, n_ in zip(old, new):
            if o_.get("t") == 0.0: n_["t"] = 0.0
            if o_.get("t0") == 0.0: n_["t0"] = 0.0
    sc_["els"] = new; sc_["dur"] = round(sc_["dur"] - dt, 4); cu["t"] = snap(cu["t"] + dt)

# 1) text-only scenes -> captions (B04 was deleted by the user)
CONVERT = {"B07_proof", "B16_momentum_dies", "B17_closer_to_firing", "B21_new_devil"}
for sc_ in scenes:
    if sc_["name"][:-len(NAME_SFX)] not in CONVERT: continue
    lines = [e for e in sc_["els"] if e["type"] == "line"]; ws = [w for e in lines for w in e["words"]]
    if len(lines) >= 2 and sum(len(w[0]) + 1 for w in lines[0]["words"]) <= 34:
        l1 = [[w[0], w[1], w[2] if w[2] in ("red", "blue") else "tan"] for w in lines[0]["words"]]
        l2 = [[w[0], w[1], "red" if w[2] == "red" else "blue"] for e in lines[1:] for w in e["words"]]
    else: l1, l2 = None, [[w[0], w[1], w[2] if w[2] in ("red", "blue") else "tan"] for w in ws]
    els = []
    if l1: els.append(dict(type="line", words=l1, x=1920, y=1715, size=110, color="tan"))
    els.append(dict(type="line", words=l2, x=1920, y=1895, size=150))
    sc_.update(els=els, bg=False, land=False, push=0, track="cap"); cue_of(sc_["name"])["track"] = "cap"
for sc_ in scenes: sc_["els"] = [e for e in sc_["els"] if e["type"] != "shade"]

# 2) title lines on full scenes: same size, tight leading (skip step/roadmap scenes, captions, maps)
for sc_ in scenes:
    if sc_["name"].startswith(("RM_", "M0", "H06")) or sc_.get("track") == "cap": continue
    els_ = sc_["els"]; i = 0
    while i < len(els_):
        if els_[i]["type"] != "line" or els_[i].get("align"): i += 1; continue
        j = i
        while j + 1 < len(els_) and els_[j+1]["type"] == "line" and not els_[j+1].get("align") and els_[j+1]["x"] == els_[i]["x"] \
                and 0 < els_[j+1]["y"] - els_[j]["y"] < 2.3 * max(els_[j]["size"], els_[j+1]["size"]): j += 1
        if j > i:
            S_ = min(min(e["size"] for e in els_[i:j+1]), 170)
            for k_ in range(i, j + 1): els_[k_]["size"] = S_; els_[k_]["y"] = round(els_[i]["y"] + (k_ - i) * 0.9 * S_)
        i = j + 1

# 3) captions (ref + user): readable sizes, held until she finishes the sentence
WT = [w["t"] for w in W]
def sentence_end(t_abs):
    i = max(0, _bi.bisect_left(WT, t_abs - 0.01))
    while i + 1 < len(W):
        w = W[i]
        if re.search(r"[.?!]$", w["w"]) or W[i + 1]["t"] - (w["t"] + w.get("d", 0.3)) > 0.55 or w["t"] - t_abs > 5.0: break
        i += 1
    return W[i]["t"] + W[i].get("d", 0.3) + 0.35
for sc_ in scenes:
    if sc_.get("track") != "cap" or sc_["name"].startswith("CTA"): continue
    cu = cue_of(sc_["name"]); ls_ = [e for e in sc_["els"] if e["type"] == "line"]
    if len(ls_) == 1: ls_[0]["size"] = 190; ls_[0]["y"] = 1900
    elif len(ls_) == 2: ls_[0]["size"] = 108; ls_[0]["y"] = 1764; ls_[1]["size"] = 158; ls_[1]["y"] = 1900   # ref: baselines ~6 % of frame apart
    last = max(w[1] for e in ls_ for w in e["words"] if w[1] is not None) + cu["t"]
    new_end = snap(min(max(cu["end"], sentence_end(last)), cu["t"] + 8.0))
    if new_end > cu["end"]: cu["end"] = new_end; sc_["dur"] = round(new_end - cu["t"], 4)
    for e in ls_:   # fit inside the frame
        n_ = sum(len(w[0]) + 1 for w in e["words"]) - 1; e["size"] = int(min(e["size"], 3400 / (0.72 * max(1, n_))))
    if len(ls_) == 2 and ls_[0]["size"] > 0.72 * ls_[1]["size"]: ls_[0]["size"] = int(0.72 * ls_[1]["size"])

# 4) durations: no full scene under 3.0 s (scenes "ending too fast"), real-UI cards stay short
for sc_ in scenes:
    if sc_.get("track") == "cap": continue
    cu = cue_of(sc_["name"])
    if cu["end"] - cu["t"] < 3.0: cu["end"] = snap(cu["t"] + 3.0); sc_["dur"] = round(cu["end"] - cu["t"], 4)

# 5) graphics start and end ON an A-roll cut (no sliver of A-roll before/after a graphic)
def near(lo, hi, ref, prefer_late=False):
    c = [x for x in CUTS if lo <= x <= hi]
    if not c: return None
    return min(c, key=lambda x: (abs(x - ref) - (0.15 if (x > ref) == prefer_late else 0)))
for sc_ in sorted([s for s in scenes if s.get("track") != "cap"], key=lambda s: cue_of(s["name"])["t"]):
    cu = cue_of(sc_["name"])
    cs_ = near(cu["t"] - 1.0, cu["t"] + 0.35, cu["t"])
    if cs_ is not None and abs(cs_ - cu["t"]) > 0.02: shift_scene(sc_, cu, snap(cs_ - cu["t"]))
    ce_ = near(cu["end"] - 0.6, cu["end"] + 1.2, cu["end"], prefer_late=True)
    if ce_ is not None and ce_ - cu["t"] > 2.0: cu["end"] = snap(ce_); sc_["dur"] = round(cu["end"] - cu["t"], 4)
trim_overlaps()
# close tiny A-roll gaps between consecutive graphics (they become a push)
fulls = sorted([c for c in cues if c["track"] != "cap"], key=lambda c: c["t"]); B_ = byname()
for a_, b_ in zip(fulls, fulls[1:]):
    if 0.02 < b_["t"] - a_["end"] < 1.0: a_["end"] = b_["t"]; B_[a_["name"]]["dur"] = round(a_["end"] - a_["t"], 4)

# 6) graphic -> graphic: smooth sideways push (16 f); incoming starts early on the other gfx track
PF = 16
fulls = sorted([c for c in cues if c["track"] != "cap"], key=lambda c: c["t"]); B_ = byname()
for a_, b_ in zip(fulls, fulls[1:]):
    if abs(b_["t"] - a_["end"]) < 0.06:
        dt = snap(-PF / FPS); A_, Bb = B_[a_["name"]], B_[b_["name"]]
        A_["pout"] = PF; Bb["pin"] = PF
        Bb["els"] = shift_times(Bb["els"], dt); Bb["dur"] = round(Bb["dur"] - dt, 4); b_["t"] = snap(b_["t"] + dt)
        b_["track"] = "full2" if a_["track"] == "full" else "full"
# captions never under a full-screen graphic
for c_ in [c for c in cues if c["track"] == "cap"]:
    for f_ in [c for c in cues if c["track"] != "cap"]:
        if f_["t"] < c_["end"] and f_["end"] > c_["t"]:
            if f_["t"] > c_["t"] + 1.0: c_["end"] = f_["t"]
            else: c_["t"] = c_["end"]   # fully covered -> drop below
            byname()[c_["name"]]["dur"] = round(c_["end"] - c_["t"], 4)
for c_ in [c for c in cues if c["end"] - c["t"] < 0.8]:
    cues.remove(c_); scenes[:] = [s for s in scenes if s["name"] != c_["name"]]; print("dropped (no room):", c_["name"])
# 6b) never an empty tan frame: whatever shows first is on screen from frame 1 (pushed-in scenes carry it in with the push)
def first_vis(els_):
    ts = []
    for e in els_:
        if e["type"] in ("string",): continue
        if e["type"] == "roadmap2": ts.append((e.get("t") or 0.0) if e.get("intro") else 0.0); continue
        if e["type"] == "browser": ts.append(0.0); continue
        if e["type"] == "line": ts += [w[1] for w in e["words"] if w[1] is not None]
        else: ts.append(e.get("t") or 0.0)
    return min(ts) if ts else 0.0
for sc_ in scenes:   # roadmap intro: badges start revealing as the push lands, title already up
    for e in sc_["els"]:
        if e["type"] == "roadmap2" and e.get("intro"):
            e["t"] = snap((sc_.get("pin") or 0) / FPS)
            for l_ in sc_["els"]:
                if l_["type"] == "line":
                    for w in l_["words"]:
                        if w[1] is not None: w[1] = 0.0
for sc_ in scenes:
    if sc_.get("track") == "cap": continue
    fv = first_vis(sc_["els"]); lim = (sc_.get("pin") or 0) / FPS + 0.2
    if fv <= lim: continue
    vis = [e for e in sc_["els"] if e["type"] not in ("line", "string") and (e.get("t") or 0.0) <= fv + 0.4]
    if any(e["type"] == "roadmap2" for e in vis):   # roadmap intro: badges reveal during the push; title is already up
        for e in sc_["els"]:
            if e["type"] == "line":
                for w in e["words"]:
                    if w[1] is not None: w[1] = min(w[1], 0.0)
    if vis:
        for e in vis: e["t"] = 0.0
    else:
        for e in sc_["els"]:
            if e["type"] == "line":
                for w in e["words"]:
                    if w[1] is not None and w[1] <= fv + 0.25: w[1] = 0.0
    print("first visible -> frame 1:", sc_["name"], round(fv, 2))
# 7) fit long title lines
for sc_ in scenes:
    if sc_.get("track") == "cap": continue
    for e in sc_["els"]:
        if e["type"] == "line":
            n_ = sum(len(w[0]) + 1 for w in e["words"]) - 1; e["size"] = int(min(e["size"], 3300 / (0.74 * max(1, n_))))

for sc_ in scenes:
    if sc_.get("track") == "cap": continue
    fv = first_vis(sc_["els"])
    if fv > (sc_.get("pin") or 0) / FPS + 0.25: print("STILL EMPTY START:", sc_["name"], round(fv, 2))
json.dump({"scenes": scenes}, open(D + r"\spec3.json", "w"), indent=1)
json.dump(cues, open(D + r"\cues3.json", "w"), indent=1)
cs = sorted(cues, key=lambda c: c["t"])
for c in cs: print(f"{c['name']:26s} {c['track']:5s} {c['t']:8.2f} -> {c['end']:8.2f}  ({c['end']-c['t']:.1f}s)")
for tr in ("full", "full2", "cap"):
    x = sorted([c for c in cues if c["track"] == tr], key=lambda c: c["t"])
    for a, b in zip(x, x[1:]):
        if b["t"] < a["end"] - 0.01: print("SAME-TRACK OVERLAP", tr, a["name"], b["name"])
print(len(cues), "cues")
