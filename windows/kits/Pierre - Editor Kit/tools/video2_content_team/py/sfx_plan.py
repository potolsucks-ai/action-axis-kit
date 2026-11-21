"""sfx_plan.py : animation events (data/events.json, read from the AE comps) + clip placement (data/gfx_clips.json) -> SFX cue list
(data/sfx_plan.json). Rules from the motion-sound-design skill: hit on frame 1, whoosh on every scene change (peak on the cut / fastest
frame), pops on small elements, hit + whoosh layered on big landings, risers ending on reveals, diegetic UI sounds (clicks, ticks,
typing, notifications), sting at the end. Hook (0 - 96.08) packed; body only the main beats. Gains: per category target loudness
from each file's measured RMS (data/sfx_index.json) -> well under the dialogue."""
import json, re, os, shutil, collections
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"
SFXDIR = "F:/Adobe PR X Claude/allegory1/V 2/sfx/"
IDX = json.load(open(D + "sfx_index.json", encoding="utf-8"))
EV = json.load(open(D + "events.json", encoding="utf-8"))
CL = json.load(open(D + "gfx_clips.json"))
HOOK_END = 96.08

def pool(cat, pat, maxdur=99, maxpeak=99):
    return [r for r in IDX if r["cat"].startswith(cat) and re.search(pat, r["name"]) and r["dur"] <= maxdur and r["peak_t"] <= maxpeak]
P = {
    "whS": pool("Transition", r"^Deep, Mini, Whoosh", 1.8),
    "whM": pool("Transition", r"^Deep, Mini, Whoosh", 2.7) + pool("Transition", r"^Sparkle Whoosh", 2.4),
    "hit": pool("Impact", r"^Hit Impact", 99, 0.2),
    "hitBig": pool("Impact", r"^(Middle Impact|Impact, Sub, Drop)"),
    "pop": pool("Button", r"^Granular, Button, Select", 0.45),
    "pop2": pool("Button", r"^Magnetic, Button", 0.5),
    "click": pool("Button", r"^(Mouse, Cursor, Click|Button, Cursor, Select)", 1.2),
    "check": pool("Button", r"^Correct, Approve", 2.4),
    "neg": pool("Button", r"^Error, Button", 1.1),
    "notif": pool("Button", r"^Pop-up", 2.0),
    "count": pool("Countdown", r"^(Count-up|Number Count-Down&up)", 2.2),
    "tick": pool("Countdown", r"^(Countdown, List, Numbers|Mini list up)", 1.1),
    "list": pool("Countdown", r"^Mini list down", 1.2),
    "type": pool("Typing", r"^v[23]\) (Typing|Type)", 1.8),
    "riser": pool("Transition", r"^(Riser Faster|Riser Starter|Riser Granular|Riser Spinner)", 2.5),
    "spark": pool("Transition", r"^Shimmer, Sparkle") + pool("Button", r"^Sparkle Button"),
    "paper": pool("Foley", r"^(Paper Flip|Camera Shutter 2)"),
    "glitch": pool("Glitch", r"^Glitch, Flicker, Text", 0.9),
    "swoosh": pool("Transform", r"^(Speed Transform|Spin, Rotation, Flip|Flip)$|^(Speed Transform|Spin, Rotation, Flip|Flip) ", 2.6),
}
for k, v in P.items(): assert v, k
# target loudness (dB RMS of the active part) per category; the dialogue sits around -20 dB RMS
TGT = {"whS": -33, "whM": -32, "hit": -29, "hitBig": -29, "pop": -34, "pop2": -34, "click": -33, "check": -34, "neg": -34, "notif": -34,
       "count": -35, "tick": -35, "list": -35, "type": -36, "riser": -37, "spark": -36, "paper": -34, "glitch": -36, "swoosh": -34}
MAXLEN = {"whS": 1.4, "whM": 2.0, "hit": 1.6, "hitBig": 2.2, "pop": 0.5, "pop2": 0.6, "click": 0.6, "check": 1.6, "neg": 0.9, "notif": 1.2,
          "count": 2.0, "tick": 0.9, "list": 1.0, "type": 1.4, "riser": 2.5, "spark": 2.0, "paper": 1.2, "glitch": 0.8, "swoosh": 1.6}
rot = collections.defaultdict(int)
def pick(cat):
    p = P[cat]; r = p[rot[cat] % len(p)]; rot[cat] += 1; return r

cues = []
def cue(cat, t, align="onset", hook=False, gain_adj=0, why=""):
    r = pick(cat)
    off = r["peak_t"] if align == "peak" else (r["dur"] if align == "end" else r["onset_t"])
    start = t - off; src_in = 0.0
    if start < 0: src_in = -start; start = 0.0
    ln = min(r["dur"] - src_in, MAXLEN[cat] if align != "end" else r["dur"])
    g = TGT[cat] - r["rms_db"] + (2 if hook else 0) + gain_adj
    cues.append(dict(cat=cat, file=r["path"], name=r["name"], start=round(start, 3), src_in=round(src_in, 3), len=round(ln, 3), gain=round(max(-30, min(8, g)), 1), at=round(t, 3), why=why))

# ---- map events to sequence time
clips = [c for c in CL if c[0] != "Adjustment Layer"]
byc = collections.defaultdict(list)
for e in EV: byc[e[0]].append(e)
moments = []   # (seq time, comp, [events])
for name, st, en, inp, trk in clips:
    evs = sorted([e for e in byc[name] if e[2] not in ("hide", "expr")], key=lambda e: e[3])
    cur = []
    for e in evs:
        t = st + (e[3] - inp)
        if t < st - 0.01 or t > en - 0.05: continue
        if cur and t - cur[0][0] > 0.12: moments.append((cur[0][0], name, [x[1] for x in cur])); cur = []
        cur.append((t, e))
    if cur: moments.append((cur[0][0], name, [x[1] for x in cur]))
moments.sort(key=lambda m: m[0])

# ---- scene changes: whoosh peak on the cut; STEP cards: riser into it + hit + whoosh
starts = sorted(set((round(c[1], 2), c[0]) for c in clips))
for st, name in starts:
    if name.startswith("STEP"):
        cue("riser", st, align="end", why="riser into " + name); cue("hit", st, why=name); cue("whM", st, align="peak", why=name)
    elif st > 0.05:
        cue("whS" if st > HOOK_END else "whM", st, align="peak", hook=st < HOOK_END, why="cut " + name)
cue("hitBig", 0.0, hook=True, why="frame 1"); cue("whM", 0.15, align="peak", hook=True, why="frame 1")
for st in (4.52, 63.36):   # risers into the big hook reveals (proof, roadmap)
    cue("riser", st, align="end", hook=True, gain_adj=-2, why="riser into reveal")

# ---- per moment
last = collections.defaultdict(lambda: -9)
def gap_ok(key, t, g):
    if t - last[key] < g: return False
    last[key] = t; return True
for t, comp, evs in moments:
    hook = t < HOOK_END
    names = " ".join(e[1] for e in evs); types = set(e[2] for e in evs)
    nap = sum(1 for e in evs if e[2] == "appear"); mv = max([e[5] for e in evs if e[2] == "move"] + [0])
    pops = [e for e in evs if e[2] == "scale" and isinstance(e[5], (int, float)) and e[5] < 0.75]
    gap = 0.18 if hook else 0.45
    # special UI events first
    if "FX_Cursor" in names and any(e[2] == "scale" and e[1] == "FX_Cursor" for e in evs):
        if gap_ok("ui", t, 0.2): cue("click", t, why=comp + " click")
        continue
    if re.search(r"Check|Approve|Submitted|Pick\d", names) and ("draw" in types or nap):
        if gap_ok("ui", t, 0.25): cue("check" if "Pick" not in names else "click", t, hook=hook, why=comp + " check")
        continue
    if re.search(r"FX_\w*X\b|Strike", names) and "draw" in types:
        if gap_ok("ui", t, 0.25): cue("neg", t, hook=hook, why=comp + " strike")
        continue
    if re.search(r"FX_Typed|TXT_Composer", names) and nap:
        if gap_ok("ui", t, 0.3): cue("type", t, why=comp + " typing")
        continue
    if re.search(r"TXT_Digit|TXT_Seven|TXT_Timer", names) and ("text" in types or "expr" in types or nap):
        if gap_ok("count", t, 1.0): cue("count", t, hook=hook, why=comp + " counter")
        continue
    if re.search(r"IMG_|PHOTO_|IMG_Badge", names) and (nap or mv):
        if gap_ok("paper", t, 0.25): cue("paper", t, hook=hook, why=comp + " photo")
        continue
    if re.search(r"RespectFill|HEART_|RespectBurst|FX_Spark\d", names) and nap:
        if gap_ok("spark", t, 0.4): cue("spark", t, why=comp + " respect")
        continue
    if re.search(r"React|Reply|TXT_\w*Name\b|_Hi\b|CARD_\w*Hi", names) and nap and comp in ("S25_ShareRespect", "S30_Step05ShoutOuts", "S22_PhoneScorecard"):
        if gap_ok("notif", t, 0.8): cue("notif", t, why=comp + " message")
        continue
    # generic motion
    if mv > 260 and gap_ok("wh", t, 0.6 if hook else 1.2):
        cue("whS", t + 0.12, align="peak", hook=hook, why=comp + " move %d" % mv)
        if hook and pops: cue("hit", t + 0.2, hook=hook, gain_adj=-4, why=comp + " land")
        continue
    if pops and gap_ok("pop", t, gap):
        cue("pop2" if (hook and len(pops) > 2) else "pop", t, hook=hook, why=comp + " pop x%d" % len(pops))
        continue
    if "draw" in types and gap_ok("draw", t, 0.6 if hook else 2.0):
        cue("tick" if not hook else "glitch", t, hook=hook, why=comp + " draw")
        continue
    if nap and hook and gap_ok("txt", t, 0.22):
        cue("glitch" if re.search(r"TXT_", names) else "pop", t, hook=True, why=comp + " appear x%d" % nap)
    elif nap >= 3 and not hook and gap_ok("pop", t, 0.8):
        cue("pop", t, why=comp + " appear x%d" % nap)

cue("spark", 1226.6, why="end sting"); cue("hit", 1228.2, gain_adj=-3, why="end sting")
cues.sort(key=lambda c: c["start"])
# lanes (one event per lane at a time; staircase)
lanes = []
for c in cues:
    for i, end in enumerate(lanes):
        if end <= c["start"] - 0.02: c["lane"] = i; lanes[i] = c["start"] + c["len"]; break
    else: c["lane"] = len(lanes); lanes.append(c["start"] + c["len"])
# copy the used files to an ASCII folder inside the project (Premiere + emoji paths = trouble); keep the originals untouched
os.makedirs(SFXDIR, exist_ok=True)
names = {}
for c in cues:
    if c["file"] not in names:
        base = re.sub(r"[^A-Za-z0-9]+", "_", os.path.splitext(c["name"])[0]).strip("_")
        cat = re.sub(r"[^A-Za-z]+", "", c["file"].split("Botanica V4/")[-1].split("/")[0])[:10]
        dst = SFXDIR + cat + "_" + base + ".wav"; n = 2
        while dst in names.values(): dst = SFXDIR + cat + "_" + base + "_%d.wav" % n; n += 1
        names[c["file"]] = dst
        if not os.path.exists(dst): shutil.copy2(c["file"], dst)
    c["local"] = names[c["file"]]
json.dump(cues, open(D + "sfx_plan.json", "w"), indent=0)
cnt = collections.Counter(c["cat"] for c in cues)
print("cues", len(cues), "lanes", len(lanes), "files", len(names), dict(cnt))
print("hook cues", sum(1 for c in cues if c["at"] < HOOK_END), " body cues", sum(1 for c in cues if c["at"] >= HOOK_END))
