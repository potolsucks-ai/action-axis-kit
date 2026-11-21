"""Rev 5 graphics spec on the USER-EDITED timeline clock, forced-aligned word times (words_new.json).
User notes applied to the whole video: exact word timing; graphics start/end on A-roll cuts (no slivers); captions big,
readable, held until she finishes the sentence; ref step scenes (roadmap2); high-effort hook; literal visuals; real UI.
Reuses body.py / illus_scenes.py / ui_scenes.py / captions.py, then drops/replaces scenes named in the notes."""
import json, re, bisect
D = r"F:\Adobe PR X Claude\Joanna\_work\gfx"
FPS = 24000/1001
W = json.load(open(D + r"\words_new.json", encoding="utf-8"))
STEPS = json.load(open(D + r"\steps_new.json"))
CUTS = json.load(open(D + r"\aroll_cuts.json"))
norm = lambda s: re.sub(r"[^a-z0-9%]", "", s.lower())
snap = lambda t: round(round(t*FPS)/FPS, 4)
NAME_SFX = "_s3"
MAXDUR = 10.0

def find(phrase, after, before=None):
    toks = [norm(x) for x in phrase.split()]
    for i, w in enumerate(W):
        if w["t"] < after - 0.05: continue
        if before is not None and w["t"] > before: break
        j, k, out = i, 0, []
        while k < len(toks) and j < len(W):
            a = norm(W[j]["w"])
            if not a: j += 1; continue
            if a == toks[k] or (toks[k].startswith(a) and a) or a.startswith(toks[k]):
                out.append(W[j]["t"]); k += 1; j += 1; continue
            break
        if k == len(toks): return out
    raise SystemExit(f"NOT FOUND: '{phrase}' after {after}")
def words(labels, times, t0, colors=None):
    colors = colors or {}
    return [[lab, snap(t - t0), colors.get(lab)] for lab, t in zip(labels, times)]
scenes, cues = [], []
def shift_times(o, dt):
    if isinstance(o, list): return [shift_times(x, dt) for x in o]
    if isinstance(o, dict):
        r = {}
        for k, v in o.items():
            if k in ("t", "t0", "t1", "thl") and isinstance(v, (int, float)): r[k] = max(0.0, snap(v - dt))
            elif k in ("words", "prevWords") and v is None: r[k] = None
            elif k in ("words", "prevWords"): r[k] = [[w[0], max(0.0, snap(w[1] - dt)) if w[1] is not None else None] + w[2:] for w in v]
            elif k == "recolor": r[k] = [[max(0.0, snap(x[0] - dt)), x[1]] for x in v]
            elif k == "keys" and o.get("type") == "bar": r[k] = [[max(0.0, snap(x[0] - dt))] + x[1:] for x in v]
            elif k in ("dim", "move") and isinstance(v, list): r[k] = list(v); r[k][0 if k == "dim" else 2] = max(0.0, snap(v[0 if k == "dim" else 2] - dt))
            else: r[k] = shift_times(v, dt)
        return r
    return o
DROP = {"B01_billboard", "B02_two_things", "B04_implied_promise", "B05_niche_line", "B08_positioning",
        "I04_should_i_niche", "I06_two_reels", "U03_instagram", "U04_link_in_bio", "I08_sheet_of_paper"}
def scene(name, t_start, t_end, els, **kw):
    if name in DROP and not kw.pop("keep", False): return
    t_start, t_end = snap(t_start), snap(t_end)
    if t_end - t_start > kw.pop("maxdur", MAXDUR) and not name.startswith("H"):
        dt = snap(t_end - MAXDUR - t_start); t_start = snap(t_start + dt); els = shift_times(els, dt)
    name = name + NAME_SFX
    scenes.append(dict(name=name, dur=round(t_end - t_start, 4), els=els, **kw))
    cues.append(dict(name=name, t=t_start, end=t_end, track=kw.get("track", "full")))
def cap_scene(name, t0, t1, l1, l2):
    els = []
    if l1: els.append(dict(type="line", words=l1, x=1920, y=1715, size=110, color="tan"))
    if l2: els.append(dict(type="line", words=l2, x=1920, y=1895, size=150))
    scene(name, t0, t1, els, bg=False, land=False, push=0, track="cap")
IL, UI = "assets/illus/out/", "assets/ui/"
FIG = lambda n: IL + n + ".png"

# ================= HOOK =================
t = find("how you build an offer so good your clients feel stupid saying no", 0)
H1s = snap(t[5] - 0.08)
cap_scene("H00_cap", 0.0, H1s, None, [[w, snap(x), "tan"] for w, x in zip("HOW YOU BUILD AN OFFER".split(), t[0:5])])
H1e = find("now most business owners", 3)[0] - 0.25
cap_scene("H01_offer_title", H1s, H1e, [[w, snap(x - H1s), c] for w, x, c in zip("SO GOOD YOUR CLIENTS".split(), t[5:9], ["blue", "blue", "tan", "tan"])],
          [[w, snap(x - H1s), "blue"] for w, x in zip("FEEL STUPID SAYING NO".split(), t[9:13])])
H2s = find("copy and paste the same offer", H1e)[0] - 0.1
t = find("copy and paste the same offer to every customer and wonder why they never get anywhere", H2s)
H3s = find("but the top", t[-1])[0] - 0.2
els = [dict(type="line", words=words("COPY AND PASTE".split(), t[0:3], H2s), x=1920, y=560, size=140),
       dict(type="line", words=words("THE SAME OFFER".split(), t[3:6], H2s, {"SAME": "blue"}), x=1920, y=686, size=140)]
for i in range(8):
    r, cpos = divmod(i, 4)
    els.append(dict(type="pill", label="SAME OFFER", x=1920 + (cpos - 1.5)*860, y=1250 + r*360, size=96, minW=760,
                    t=snap(t[7] - H2s + i*3/FPS), recolor=[[snap(t[12] - H2s), "red"]]))
scene("H02_same_offer", H2s, H3s, els)
# the top 1%: ref dot matrix - 100 dots wave in, 99 fade, one turns blue and grows on "1%"
t = find("the top 1 % have a step by step method of determining how to price their services that are customized to every client", H3s)
H4s = find("i have landed", t[-1])[0] - 0.2
scene("H03_top_1pct", H3s, H4s, [
    dict(type="line", words=words(["THE", "TOP", "1%"], [t[0], t[1], t[2]], H3s, {"1%": "blue"}), x=1920, y=300, size=150),
    dict(type="dots", rows=10, cols=10, x=1920, y=1130, gap=118, d=74, t=0.0, wave=max(0.3, min(0.8, snap(t[2] - H3s) - 0.55)), hl=54, thl=max(1.0, snap(t[2] - H3s)), hlScale=260),
    dict(type="line", words=words(["HAVE", "A", "STEP-BY-STEP", "METHOD"], [t[4], t[5], t[6], t[9]], H3s, {"STEP-BY-STEP": "blue"}), x=1920, y=1930, size=110),
    dict(type="line", words=words("CUSTOMIZED TO EVERY CLIENT".split(), t[-4:], H3s, {"CUSTOMIZED": "blue"}), x=1920, y=2040, size=110)])
t = find("i have landed massive companies like canva aws and shopify as clients", H4s)
H4g = snap(t[6] - 0.12)
cap_scene("H03b_cap", H4s, H4g, [[w, snap(x - H4s), "tan"] for w, x in zip("I HAVE LANDED".split(), t[0:3])],
          [[w, snap(x - H4s), "blue"] for w, x in zip("MASSIVE COMPANIES".split(), t[3:5])])
H5s = find("and ive taught over", t[-1])[0] - 0.15
scene("H04_logos", H4g, H5s, [
    dict(type="logo", png="assets/logos/canva_white.png", x=1920 - 760, y=1080, d=560, t=snap(t[6] - H4g + 2/FPS), k=0.62),
    dict(type="logo", png="assets/logos/amazonwebservices_white.png", x=1920, y=1080, d=560, t=snap(t[7] - H4g), k=0.62),
    dict(type="logo", png="assets/logos/shopify_white.png", x=1920 + 760, y=1080, d=560, t=snap(t[9] - H4g), k=0.56)])
# 70,000 marketers: count-up + a crowd of charcoal figures rising along the bottom (pushed in from the logos, ref transition)
t = find("and ive taught over 70 000 marketers how to sell", H5s)
H6s = find("and this is the exact", t[-1])[0] - 0.1
els = [dict(type="line", words=words(["I'VE", "TAUGHT", "OVER"], t[1:4], H5s), x=1920, y=330, size=120),
       dict(type="count", **{"from": 0}, to=70000, t=snap(t[4] - H5s), dur=1.1, x=1920, y=820, size=400, show=0.0),
       dict(type="line", words=words(["MARKETERS", "HOW", "TO", "SELL"], t[6:10], H5s, {"SELL": "blue"}), x=1920, y=1030, size=120),
       dict(type="people", rows=3, cols=16, x=1920, y=1640, gap=190, gapY=230, s=150, t=0.0, wave=max(0.8, snap(t[4] - H5s) + 0.9), blueEvery=7, blueOff=3)]
scene("H05_70000", H5s, H6s, els)
# roadmap intro: badges revealed one by one, string draws, title builds; ends after "all 15 steps", A-roll caption carries the rest
t = find("this is the exact 15 step method", H6s)
tw = find("walking you through all 15 steps", t[-1])
H6e = snap(tw[-1] + 0.55)
scene("H06_roadmap_intro", H6s, H6e, [
    dict(type="line", words=words("HOW TO MAKE AN OFFER SO GOOD".split(), [t[2]] * 7, H6s), x=1920, y=170, size=96),
    dict(type="line", words=words("CLIENTS FEEL STUPID SAYING NO".split(), [t[2]] * 5, H6s), x=1920, y=256, size=96),
    dict(type="roadmap2", intro=True, t=snap(t[4] - H6s - 0.1))], push=3.5)
tc = find("to create an irresistible offer", H6e - 1)
H7c = find("from figuring out what your clients", tc[-1])[0]
cap_scene("H06b_cap", H6e, snap(H7c - 0.05), [[w, snap(x - H6e), "tan"] for w, x in zip("TO CREATE AN".split(), tc[0:3])],
          [[w, snap(x - H6e), "blue"] for w, x in zip(["IRRESISTIBLE", "OFFER"], tc[3:5])])
# three offers: three cards on a string; the last turns blue on "the real money"
t = find("from figuring out what your clients will pay you for to the exact offers you pitch on the sales call to the extra offers you sell once theyre already paying you which is where the real money is", H7c - 1)
H7g = snap(t[0] - 0.1)
endH = snap(max(0, STEPS["S1"]["start"] - 0.45))
# three offers (rev 7, user: high-effort hook, text must move with its card): one wide canvas, the camera glides card -> card
# on her words, then pulls back to all three while card 03 fills blue on "the real money"
R7 = lambda i: snap(t[i] - H7g)
SPX = 2400; CW, CH = 1700, 1300; X = [1920 - SPX, 1920, 1920 + SPX]; CY = 1120
tA, tB, tC, tD = R7(11), R7(21), R7(33), R7(35)
els = [dict(type="group", id="cam", keys=[[0.0, SPX, 0, 100], [tA, SPX, 0, 100], [tA + 1.0, 0, 0, 100], [tB, 0, 0, 100], [tB + 1.0, -SPX, 0, 100],
                                          [tC, -SPX, 0, 100], [tC + 1.3, 0, 0, 50]])]
txt = [(["WHAT", "CLIENTS"], [3, 5], ["WILL", "PAY", "YOU", "FOR"], [6, 7, 8, 9]),
       (["THE", "EXACT", "OFFERS"], [11, 12, 13], ["YOU", "PITCH"], [14, 15]),
       (["THE", "EXTRA", "OFFERS"], [21, 22, 23], ["YOU", "SELL"], [24, 25])]
for k in range(3):
    x = X[k]
    els.append(dict(type="rect", w=CW, h=CH, x=x, y=CY, fill="card", r=60, grp="cam"))
    if k == 2: els.append(dict(type="rect", w=CW, h=CH, x=x, y=CY, fill="blue", r=60, t=tD, fade=True, grp="cam"))
    els.append(dict(type="text", str="0%d" % (k + 1), x=x - CW / 2 + 190, y=CY - CH / 2 + 230, size=170, color="blue" if k < 2 else "dark", grp="cam"))
    l1, i1, l2, i2 = txt[k]
    els.append(dict(type="line", words=[[w, (R7(i) if k == 0 else max(R7(i), [tA, tB][k - 1] + 0.5)), None] for w, i in zip(l1, i1)], x=x, y=CY + 330, size=130, grp="cam"))
    els.append(dict(type="line", words=[[w, (R7(i) if k == 0 else max(R7(i), [tA, tB][k - 1] + 0.5)), None] for w, i in zip(l2, i2)], x=x, y=CY + 460, size=130, grp="cam"))
    if k < 2:
        tk = [tA, tB][k]
        els.append(dict(type="string", pts=[[x + CW / 2 + 90, CY], [x + SPX - CW / 2 - 90, CY]], t0=snap(tk), t1=snap(tk + 0.7), sw=16, grp="cam"))
els += [dict(type="text", str="?", x=X[0], y=CY + 60, size=520, color="blue", font="serif", grp="cam"),
        dict(type="card", path=UI + "zoom_c.png", x=X[1], y=CY - 90, w=1300, t=snap(tA + 0.3), grp="cam"),
        dict(type="text", str="$", x=X[2], y=CY + 80, size=560, color="dark", font="serif", grp="cam"),
        dict(type="text", str="where the real money is", x=1920, y=1950, size=120, color="blue", font="serifIt", t=snap(tC + 1.0))]
scene("H07_three_offers", H7g, endH, els)

# ================= STEPS (ref roadmap scene) =================
LABELS = {"S1": None, "S2": "pick whether youre selling leads revenue or celebrity", "S3": "drawing a client money map",
 "S4": "backing up the map to everything", "S5": "identify on the map where the money is", "S6": "a promise with a number on it",
 "S7": "offering what we call turbo mode", "S8": "what has to be true about a client", "S9": "drawing what we call a client lifeline",
 "S10": "a deliberately early win", "S11": "where the client starts dreading the next meeting", "S12": "within 24 hours of your client saying yes",
 "S13": "selling more of what worked", "S14": "from a single new hire", "S15": "your results create a new problem"}
S1_SHOWN = "STOP HIDING FROM THE PROMISE"
ACCENT = {"S1": ["PROMISE"], "S2": ["LEADS", "REVENUE", "CELEBRITY"], "S3": ["MONEY", "MAP"], "S5": ["MONEY"], "S6": ["NUMBER"], "S7": ["TURBO", "MODE"],
          "S9": ["LIFELINE"], "S10": ["EARLY", "WIN"], "S11": ["DREADING"], "S12": ["24", "HOURS"], "S13": ["WHAT", "WORKED"],
          "S14": ["NEW", "HIRE"], "S15": ["NEW", "PROBLEM"]}
REDACC = {"S11": ["DREADING"], "S15": ["NEW", "PROBLEM"], "S14": ["NEW", "HIRE"]}
TITLE = [dict(type="line", words=[[w, None, None] for w in "HOW TO MAKE AN OFFER SO GOOD".split()], x=1920, y=170, size=96),
         dict(type="line", words=[[w, None, None] for w in "CLIENTS FEEL STUPID SAYING NO".split()], x=1920, y=256, size=96)]
prev_caps = None
for n in range(1, 16):
    key = f"S{n}"; st = STEPS[key]["start"]; spoken = LABELS[key]
    if key == "S12": st = find("and step 12 is the one", st)[1] - 0.05
    t0 = snap(max(0, st - 0.45))
    if spoken:
        tt = find(spoken, st - 1.0, st + 25); caps = [x.upper().replace("YOURE", "YOU'RE") for x in spoken.split()]; t_end = tt[-1] + 1.1
        rel = [snap(x - t0) for x in tt]
    else:
        caps = S1_SHOWN.split(); rel = [snap(1.2 + i * 6 / FPS) for i in range(len(caps))]; t_end = t0 + 4.2
    acc = ACCENT.get(key, []); red = REDACC.get(key, [])
    wl = [[c, r, ("red" if c in red else ("blue" if c in acc else None))] for c, r in zip(caps, rel)]
    els = [dict(TITLE[0]), dict(TITLE[1]), dict(type="roadmap2", active=n, t=0.12, words=wl,
           prevWords=[[w[0], None, w[2]] for w in prev_caps] if prev_caps else None)]
    scene(f"RM_{n:02d}", t0, t_end, els, push=2.0)
    prev_caps = wl

exec(open(D + "/body.py", encoding="utf-8").read())
AFTER = lambda src: re.sub(r"after=(\d+)", lambda m: "after=%d" % max(0, int(m.group(1)) - 8), src)
exec(AFTER(open(D + "/illus_scenes.py", encoding="utf-8").read()).replace('{"CLIENT": "blue"}, tail=1.8, after=470)', '{"CLIENT": "blue"}, tail=1.8, after=457)').replace("tail=1.8, after=220)", "tail=3.2, after=220)"))
exec(AFTER(open(D + "/ui_scenes.py", encoding="utf-8").read()).replace("after=0, dur=3.6", "after=0, dur=2.6"))
exec(open(D + "/redesign.py", encoding="utf-8").read())
exec(open(D + "/captions.py", encoding="utf-8").read())
exec(open(D + "/post3.py", encoding="utf-8").read())
