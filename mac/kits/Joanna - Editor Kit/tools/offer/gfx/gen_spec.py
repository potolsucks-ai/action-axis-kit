"""Build the graphics spec (scenes + word-synced elements) from the final timeline word times.
Times inside a scene are relative to the scene start. Output: spec.json (AE) + cues.json (Premiere placement)."""
import json, re
D = r"F:\Adobe PR X Claude\Joanna\_work\gfx"
FPS = 24000/1001
W = json.load(open(D + r"\words_tl.json", encoding="utf-8"))
STEPS = json.load(open(D + r"\steps.json"))
norm = lambda s: re.sub(r"[^a-z0-9%]", "", s.lower())
snap = lambda t: round(round(t*FPS)/FPS, 4)

def find(phrase, after, before=None):
    """word times (timeline s) for each word of phrase, first match at/after `after`"""
    toks = [norm(x) for x in phrase.split()]
    for i, w in enumerate(W):
        if w["t"] < after - 0.05: continue
        if before is not None and w["t"] > before: break
        j, k, out = i, 0, []
        while k < len(toks) and j < len(W):
            a = norm(W[j]["w"])
            if not a: j += 1; continue
            if a == toks[k] or (toks[k].startswith(a) and a) or a.startswith(toks[k]):
                out.append(W[j]["t"]); k += 1; j += 1
                # tokens like "15step" may span 2 whisper words
                continue
            break
        if k == len(toks): return out
    raise SystemExit(f"NOT FOUND: '{phrase}' after {after}")

def words(labels, times, t0, colors=None):
    colors = colors or {}
    return [[lab, snap(t - t0), colors.get(lab)] for lab, t in zip(labels, times)]

scenes, cues = [], []
def shift_times(o, dt):
    if isinstance(o, list):
        return [shift_times(x, dt) for x in o]
    if isinstance(o, dict):
        r = {}
        for k, v in o.items():
            if k in ("t", "t0", "t1") and isinstance(v, (int, float)): r[k] = max(0.0, snap(v - dt))
            elif k == "words": r[k] = [[w[0], max(0.0, snap(w[1] - dt)) if w[1] is not None else None] + w[2:] for w in v]
            elif k == "recolor": r[k] = [[max(0.0, snap(x[0] - dt)), x[1]] for x in v]
            else: r[k] = shift_times(v, dt)
        return r
    return o
MAXDUR = 10.0
NAME_SFX = "_s2"
def scene(name, t_start, t_end, els, **kw):
    t_start, t_end = snap(t_start), snap(t_end)
    if t_end - t_start > MAXDUR and not name.startswith("H"):
        dt = snap(t_end - MAXDUR - t_start); t_start = snap(t_start + dt); els = shift_times(els, dt)
    name = name + NAME_SFX
    scenes.append(dict(name=name, dur=round(t_end - t_start, 4), els=els, **kw))
    cues.append(dict(name=name, t=t_start, end=t_end, track=kw.get("track", "full")))

# ---------------- HOOK (ref: opens on A-roll + caption, graphics in bursts, A-roll + captions between) ----------------
def cap_scene(name, t0, t1, l1, l2):
    """A-roll caption (ref sizes): small off-white line 1, bigger blue line 2 right under it; one line = line 2 size"""
    els = [dict(type="shade", op=70)]
    if l1: els.append(dict(type="line", words=l1, x=1920, y=1715, size=110, color="tan"))
    if l2: els.append(dict(type="line", words=l2, x=1920, y=1895, size=150))
    scene(name, t0, t1, els, bg=False, land=False, push=0, track="cap")

t = find("how you build an offer so good your clients feel stupid saying no", 0)
H1s = snap(t[5] - 0.08)
cap_scene("H00_cap", 0.0, H1s, None, [[w, snap(x), "tan"] for w, x in zip("HOW YOU BUILD AN OFFER".split(), t[0:5])])
H1e = find("now most business owners", 3)[0] - 0.25
H2s = find("copy and paste the same offer", H1e)[0] - 0.1   # A-roll carries "now most business owners" (ref rhythm)
scene("H01_offer_title", H1s, H1e, [
    dict(type="line", words=words("SO GOOD YOUR CLIENTS".split(), t[5:9], H1s, {"SO": "blue", "GOOD": "blue"}), x=1920, y=1010, size=160),
    dict(type="line", words=words("FEEL STUPID SAYING NO".split(), t[9:13], H1s), x=1920, y=1154, size=160)])

t = find("copy and paste the same offer to every customer and wonder why they never get anywhere", H2s)
H3s = find("but the top", t[-1])[0] - 0.2
els = [dict(type="line", words=words("COPY AND PASTE".split(), t[0:3], H2s), x=1920, y=640, size=140),
       dict(type="line", words=words("THE SAME OFFER".split(), t[3:6], H2s, {"SAME": "blue"}), x=1920, y=766, size=140)]
for i in range(8):
    r, cpos = divmod(i, 4)
    els.append(dict(type="pill", label="SAME OFFER", x=1920 + (cpos - 1.5)*860, y=1300 + r*360, size=96, minW=760,
                    t=snap(t[7] - H2s + i*3/FPS), recolor=[[snap(t[12] - H2s), "red"]]))
scene("H02_same_offer", H2s, H3s, els)

t = find("the top 1 % have a step by step method of determining how to price their services that are customized to every client", H3s)
H4s = find("i have landed", t[-1])[0] - 0.2
scene("H03_top_1pct", H3s, H4s, [
    dict(type="text", str="THE TOP", x=1920, y=560, size=110, t=snap(t[1] - H3s)),
    dict(type="text", str="1%", x=1920, y=1180, size=620, color="blue", font="serif", t=snap(t[2] - H3s)),
    dict(type="line", words=words("A STEP-BY-STEP METHOD".split(), [t[4], t[5], t[8]], H3s), x=1920, y=1520, size=120),
    dict(type="line", words=words("CUSTOMIZED TO EVERY CLIENT".split(), t[-4:], H3s, {"CUSTOMIZED": "blue"}), x=1920, y=1630, size=120)])

t = find("i have landed massive companies like canva aws and shopify as clients", H4s)
H4g = snap(t[6] - 0.12)
cap_scene("H03b_cap", H4s, H4g, [[w, snap(x - H4s), "tan"] for w, x in zip("I HAVE LANDED".split(), t[0:3])],
          [[w, snap(x - H4s), "blue"] for w, x in zip("MASSIVE COMPANIES".split(), t[3:5])])
H5s = find("and ive taught over", t[-1])[0] - 0.15
scene("H04_logos", H4g, H5s, [
    dict(type="logo", png="assets/logos/canva_white.png", x=1920 - 760, y=1080, d=560, t=snap(t[6] - H4g + 2/FPS), k=0.62),
    dict(type="logo", png="assets/logos/amazonwebservices_white.png", x=1920, y=1080, d=560, t=snap(t[7] - H4g), k=0.62),
    dict(type="logo", png="assets/logos/shopify_white.png", x=1920 + 760, y=1080, d=560, t=snap(t[9] - H4g), k=0.56)])

t = find("and ive taught over 70 000 marketers how to sell", H5s)
H6s = find("and this is the exact", t[-1])[0] - 0.1
cap_scene("H05_cap", H5s, H6s, [[w, snap(x - H5s), "tan"] for w, x in zip("I'VE TAUGHT OVER".split(), t[1:4])],
          [[w, snap(x - H5s), "blue"] for w, x in zip(["70,000", "MARKETERS"], [t[4], t[6]])])

t = find("this is the exact 15 step method", H6s)
H7s = find("from figuring out what your clients", t[-1])[0] - 0.15
scene("H06_roadmap_intro", H6s, H7s, [
    dict(type="line", words=words("THE EXACT 15-STEP METHOD".split(), [t[2], t[3], t[4], t[-1]], H6s, {"15-STEP": "blue"}), x=1920, y=300, size=110),
    dict(type="roadmap", intro=True, t=snap(t[4] - H6s))], push=2.5)

t = find("from figuring out what your clients will pay you for to the exact offers you pitch on the sales call to the extra offers you sell once theyre already paying you which is where the real money is", H7s)
H7g = snap(t[11] - 0.1)   # A-roll breathes first (ref), graphic comes in on "the exact offers"
endH = snap(max(0, STEPS["S1"]["start"] - 0.45))
els = [dict(type="string", pts=[[1920, 640], [1920, 1600]], t0=0.0, t1=snap(t[30] - H7g), sw=12),
       dict(type="pill", label="WHAT CLIENTS PAY FOR", x=1920, y=640, size=84, minW=1500),
       dict(type="pill", label="THE OFFER YOU PITCH", x=1920, y=1120, size=84, minW=1500, t=snap(t[12] - H7g)),
       dict(type="pill", label="THE EXTRA OFFERS", x=1920, y=1600, size=84, minW=1500, t=snap(t[21] - H7g), recolor=[[snap(t[-3] - H7g), "blue"]]),
       dict(type="text", str="where the real money is", x=2760, y=1850, size=110, color="blue", font="serifIt", just="L", t=snap(t[-5] - H7g))]
scene("H07_three_offers", H7g, endH, els)

# ---------------- ROADMAP STEPS ----------------
LABELS = {  # (spoken phrase to sync, displayed caps)
 "S1": (None, "STOP HIDING FROM THE PROMISE"),
 "S2": ("pick whether youre selling leads revenue or celebrity", None),
 "S3": ("drawing a client money map", None),
 "S4": ("backing up the map to everything", None),
 "S5": ("identify on the map where the money is", None),
 "S6": ("a promise with a number on it", None),
 "S7": ("offering what we call turbo mode", None),
 "S8": ("what has to be true about a client", None),
 "S9": ("drawing what we call a client lifeline", None),
 "S10": ("a deliberately early win", None),
 "S11": ("where the client starts dreading the next meeting", None),
 "S12": ("within 24 hours of your client saying yes", None),
 "S13": ("selling more of what worked", None),
 "S14": ("from a single new hire", None),
 "S15": ("your results create a new problem", None),
}
ACCENT = {"S2": ["LEADS", "REVENUE", "CELEBRITY"], "S3": ["MONEY", "MAP"], "S5": ["MONEY"], "S6": ["NUMBER"], "S7": ["TURBO", "MODE"],
          "S9": ["LIFELINE"], "S10": ["EARLY", "WIN"], "S11": ["DREADING"], "S12": ["24", "HOURS"], "S13": ["WHAT", "WORKED"],
          "S14": ["NEW", "HIRE"], "S15": ["NEW", "PROBLEM"]}
REDACC = {"S11": ["DREADING"], "S15": ["NEW", "PROBLEM"], "S14": ["NEW", "HIRE"]}

def wrap(tokens, maxc=15):
    lines, cur = [], []
    for k, tok in enumerate(tokens):
        if cur and sum(len(x[0]) + 1 for x in cur) + len(tok[0]) > maxc: lines.append(cur); cur = []
        cur.append(tok)
    if cur: lines.append(cur)
    return lines

for n in range(1, 16):
    key = f"S{n}"; st = STEPS[key]["start"]; spoken, shown = LABELS[key]
    if key == "S12": st = find("and step 12 is the one", st)[1] - 0.05
    t0 = snap(max(0, st - 0.45))
    if spoken:
        tt = find(spoken, st - 1.0, st + 25)
        caps = [x.upper().replace("YOURE", "YOU'RE") for x in spoken.split()]
        t_end = tt[-1] + 1.0
    else:
        caps = shown.split(); tt = [t0 + 0.75 + i*5/FPS for i in range(len(caps))]
        t_end = t0 + 4.5
    acc = ACCENT.get(key, []); red = REDACC.get(key, [])
    toks = [[c, snap(x - t0), ("red" if c in red else ("blue" if c in acc else None))] for c, x in zip(caps, tt)]
    lines = wrap(toks, 15 if len(caps) > 6 else 13)
    size = 150 if len(lines) <= 3 else 120
    lh = size * 1.18
    y0 = 1080 - (len(lines) - 1) * lh / 2 + size*0.35
    els = [dict(type="roadmap", active=n, t=0.12, bx=-1180, by=40, bs=200),
           dict(type="text", str=f"STEP {n:02d}", x=1640, y=y0 - size*1.25, size=84, color="blue", just="L", t=0.3)]
    for li, ln in enumerate(lines):
        els.append(dict(type="line", words=ln, x=1640, y=y0 + li*lh, size=size, align="L"))
    scene(f"RM_{n:02d}", t0, t_end, els, push=2.5)

exec(open(D + "/body.py", encoding="utf-8").read())
exec(open(D + "/illus_scenes.py", encoding="utf-8").read())
exec(open(D + "/ui_scenes.py", encoding="utf-8").read())
exec(open(D + "/captions.py", encoding="utf-8").read())
cs = sorted(range(len(cues)), key=lambda i: cues[i]["t"])
for a_, b_ in zip(cs, cs[1:]):
    if cues[b_]["t"] < cues[a_]["end"] - 0.001:
        cues[a_]["end"] = cues[b_]["t"]
        for sc_ in scenes:
            if sc_["name"] == cues[a_]["name"]: sc_["dur"] = round(cues[a_]["end"] - cues[a_]["t"], 4)
# ref text layout: stacked title lines share one size and sit tight (leading 0.9 x size), first baseline kept
for sc_ in scenes:
    if sc_["name"].startswith("RM_") or sc_.get("track") == "cap": continue
    els_ = sc_["els"]; i = 0
    while i < len(els_):
        if els_[i]["type"] != "line" or els_[i].get("align"): i += 1; continue
        j = i
        while j + 1 < len(els_) and els_[j+1]["type"] == "line" and not els_[j+1].get("align") and els_[j+1]["x"] == els_[i]["x"]                 and 0 < els_[j+1]["y"] - els_[j]["y"] < 2.3 * max(els_[j]["size"], els_[j+1]["size"]): j += 1
        if j > i:
            textonly = all(e["type"] in ("line", "text") for e in els_)
            S_ = 200 if textonly else min(min(e["size"] for e in els_[i:j+1]), 170)
            if textonly:
                mid = (els_[i]["y"] + els_[j]["y"]) / 2; y0 = mid - (j - i) * 0.9 * S_ / 2
            else: y0 = els_[i]["y"]
            for k_ in range(i, j + 1): els_[k_]["size"] = S_; els_[k_]["y"] = round(y0 + (k_ - i) * 0.9 * S_)
        i = j + 1
# text-only scenes -> plain A-roll captions (user: too many identical text screens; ref keeps text simple over A-roll)
CONVERT = {"H01_offer_title", "B04_implied_promise", "B07_proof", "B16_momentum_dies", "B17_closer_to_firing", "B21_new_devil"}
for sc_ in scenes:
    if sc_["name"][:-len(NAME_SFX)] not in CONVERT: continue
    lines = [e for e in sc_["els"] if e["type"] == "line"]
    ws = [w for e in lines for w in e["words"]]
    if len(lines) >= 2 and sum(len(w[0]) + 1 for w in lines[0]["words"]) <= 34:
        l1 = [[w[0], w[1], w[2] if w[2] in ("red", "blue") else "tan"] for w in lines[0]["words"]]
        l2 = [[w[0], w[1], "red" if w[2] == "red" else "blue"] for e in lines[1:] for w in e["words"]]
    else:
        l1, l2 = None, [[w[0], w[1], w[2] if w[2] in ("red", "blue") else "tan"] for w in ws]
    els = [dict(type="shade", op=70)]
    if l1: els.append(dict(type="line", words=l1, x=1920, y=1715, size=110, color="tan"))
    els.append(dict(type="line", words=l2, x=1920, y=1895, size=150))
    sc_.update(els=els, bg=False, land=False, push=0, track="cap")
    for c_ in cues:
        if c_["name"] == sc_["name"]: c_["track"] = "cap"
# graphic -> graphic: push sideways (ref ~10 f, slow-fast-slow). Incoming starts PF earlier on the other gfx track.
PF = 16   # scene push frames (user: smoother, slower)
fulls = sorted([c for c in cues if c["track"] != "cap"], key=lambda c: c["t"])
byname = {sc_["name"]: sc_ for sc_ in scenes}
for a_, b_ in zip(fulls, fulls[1:]):
    if abs(b_["t"] - a_["end"]) < 0.06:
        dt = snap(-PF / FPS)
        A_, B_ = byname[a_["name"]], byname[b_["name"]]
        A_["pout"] = PF; B_["pin"] = PF
        B_["els"] = shift_times(B_["els"], dt); B_["dur"] = round(B_["dur"] - dt, 4)
        b_["t"] = snap(b_["t"] + dt)
        b_["track"] = "full2" if a_["track"] == "full" else "full"
for sc_ in scenes:   # captions sit on one constant A-roll bottom gradient (Premiere V4) - no per-caption shade popping on/off
    sc_["els"] = [e for e in sc_["els"] if e["type"] != "shade"]
for sc_ in scenes:
    for e in sc_["els"]:
        if e["type"] == "line":
            n_ = sum(len(w[0]) + 1 for w in e["words"]) - 1
            e["size"] = int(min(e["size"], 3300 / (0.74 * max(1, n_))))
    if sc_.get("track") == "cap":   # caption line 1 always smaller than line 2 (ref)
        ls_ = [e for e in sc_["els"] if e["type"] == "line"]
        if len(ls_) == 2 and ls_[0]["size"] > 0.75 * ls_[1]["size"]: ls_[0]["size"] = int(0.75 * ls_[1]["size"])
# no empty tan at a scene start: start on the first visible thing (pushed-in scenes show it during the push)
def first_vis(els_):
    ts = []
    for e in els_:
        if e["type"] in ("shade", "string", "roadmap"): ts.append(0.0 if e["type"] != "roadmap" else e.get("t", 0)); continue
        if e["type"] == "line": ts += [w[1] for w in e["words"] if w[1] is not None]
        else: ts.append(e.get("t") or 0.0)
    return min(ts) if ts else 0.0
for sc_ in scenes:
    if sc_.get("track") == "cap": continue
    fv = first_vis(sc_["els"])
    if fv <= 0.3: continue
    cu = next(c for c in cues if c["name"] == sc_["name"])
    if sc_.get("pin"):
        for e in sc_["els"]:
            if e["type"] == "line":
                for w in e["words"]:
                    if w[1] is not None and abs(w[1] - fv) < 0.01: w[1] = 0.0
            elif e.get("t") is not None and abs(e["t"] - fv) < 0.01: e["t"] = 0.0
    else:
        dt = snap(fv - 0.08)
        sc_["els"] = shift_times(sc_["els"], dt); sc_["dur"] = round(sc_["dur"] - dt, 4); cu["t"] = snap(cu["t"] + dt)
        print("start trimmed", sc_["name"], dt)
json.dump({"scenes": scenes}, open(D + r"\spec.json", "w"), indent=1)
json.dump(cues, open(D + r"\cues.json", "w"), indent=1)
for c in cues: print(f"{c['name']:22s} {c['t']:8.2f} -> {c['end']:8.2f}  ({c['end']-c['t']:.1f}s)")
# overlap check
cs = sorted(cues, key=lambda c: c["t"])
for a, b in zip(cs, cs[1:]):
    if b["t"] < a["end"] - 0.01: print("OVERLAP", a["name"], b["name"], round(a["end"] - b["t"], 2))
