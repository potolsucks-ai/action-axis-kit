"""sfx_more.py -> ppro/sfx_more.jsx: second, still-subtle SFX layer (user 2026-10-16: "its very less sfx now lets add some more").
On top of the 39 entrance whooshes/clicks from py/sfx_cues.py (A2, untouched):
  pop   (A3/A4) soft pop as each list item / ledger row / pill / key viz element builds (pop_soft; pills and tags get pop_click)
  tick  (A5)    gentle counter tick when a number counts up/down (results, big numbers, HOOK_02, HOOK_06 rows, cycle days)
  sweep (A6)    quieter whoosh as a full-screen scene cuts back to the host (peak on the cut)
Event times are REF seconds (word times) mapped into the placed comp exactly like ae/lib.jsx: comp time = tREF - toRef(zeroNOW),
NOW = piece zero + comp time (only if that piece is still on the timeline). Levels ~14 LU under the dialogue (-32.6 LUFS)."""
import json
D = r"F:/Adobe PR X Claude/If you dont know cash flow/"
NOW = json.load(open(D + "_pipeline/data/timeline25.json")); REF = json.load(open(D + "_pipeline/data/timeline25_ref.json"))
B = {s["id"]: s for s in json.load(open(D + "_pipeline/data/body_spec.json", encoding="utf-8"))}
G = json.load(open(D + "_pipeline/data/close_gaps.json"))
BASE = json.loads(open(D + "_pipeline/ppro/sfx_list.jsx").read().split("var SFX = ", 1)[1].rstrip().rstrip(";"))
# file, peak offset (s), clip gain dB (file LUFS: pop_soft -33.4, pop_click -31.1, tick -29.6, sweep -28.2 -> ~-47 LUFS each), length
SND = {"pop": ("pop_soft.wav", 0.033, -14, 0.23), "tag": ("pop_click.wav", 0.169, -16, 0.60),
       "tick": ("tick_counter.wav", 0.0, -18, 1.07), "sweep": ("sweep_soft.wav", 0.334, -19, 1.30)}

rmap = {a[0] + "|%.3f" % a[3]: a[1] for a in REF["aroll"]}
def to_ref(t):
    best = None
    for a in NOW["aroll"]:
        if a[1] <= t + 1e-6: best = a
        else: break
    k = best[0] + "|%.3f" % best[3] if best else None
    return rmap[k] + (t - best[1]) if k in rmap else t
pieces = {}
for c in NOW["comps"]: pieces.setdefault(c[0], []).append((c[1], c[2], c[1] - (c[4] if len(c) > 4 else 0)))
def zr(n): return to_ref(G[n]["start"] if n in G and "start" in G[n] else min(p[2] for p in pieces[n]))
def at(n, tref, lead=0.0):
    """REF event time inside comp n -> NOW timeline seconds, or None if the user trimmed that part away"""
    if n not in pieces: return None
    c = tref - zr(n) - lead
    for s, e, z in pieces[n]:
        if s - 1e-3 <= z + c < e - 0.15: return z + c
    return None

ev = []   # (NOW t, kind, why)
def add(n, tref, kind, why, lead=0.0):
    t = at(n, tref, lead)
    if t is not None: ev.append((t, kind, n + " " + why))
# hook (builders use LEAD 0.03)
for t in (4.40,): add("HOOK_02_PROFIT", t, "tick", "bars count up", 0.03)
add("HOOK_02_PROFIT", 6.42, "tick", "profit drains to $0", 0.03)
for t, w in ((29.80, "revenue"), (30.05, "expenses")): add("HOOK_06_PNL", t, "tick", w, 0.03)
add("HOOK_06_PNL", 30.37, "pop", "net income rule", 0.03)
for t, w in ((31.62, "+$400K"), (32.78, "-$120K"), (41.70, "back to +")): add("HOOK_06_PNL", t, "tag", w, 0.03)
for i, t in enumerate((44.405, 45.649, 46.492, 47.234, 48.438)): add("HOOK_07_ROADMAP", t, "pop", "card %d" % (i + 1), 0.03)
# body
TICK_KEYS = {"tBig", "t10", "t30", "t60", "t45", "t15", "t5", "tFill0", "tRing0", "tNeedle"}
TAG_KEYS = {"tPill", "tNote", "tWait", "tDeliver", "tRisk", "tShort", "tNeg", "tPin", "tBank"}
SKIP = {"t0", "t0now", "tTitle", "tSub", "tFill1", "tWip1", "tWipLabel", "tPaid1", "tPaid30", "tLine0", "tLine1", "tSlow", "tDivide", "tHigh", "tLow"}   # line draws, sub-labels and fill ends: no pop
for n, s in B.items():
    for k, v in s.items():
        if k in SKIP or not k.startswith("t") or not isinstance(v, (int, float)): continue
        add(n, v, "tick" if k in TICK_KEYS else "tag" if k in TAG_KEYS else "pop", k)
    for it in s.get("items", []) if isinstance(s.get("items"), list) else []: add(n, it[1], "pop", "item")
    for r in s.get("rows", []) if isinstance(s.get("rows"), list) else []: add(n, r[2], "pop", "row " + r[0])
    res = s.get("result")
    if isinstance(res, dict):
        for st in res.get("steps", []): add(n, st[1], "tick", "result " + st[0])
# exit sweeps: a full-screen graphic whose end is not butted by another graphic -> back to host
full = {n for n, s in B.items() if s.get("full") or s.get("type") in ("chapter", "recap")} | {"HOOK_02_PROFIT", "HOOK_05_TITLE", "HOOK_06_PNL", "HOOK_07_ROADMAP", "HOOK_08_CAPTION"}
starts = [c[1] for c in NOW["comps"] if c[3] >= 1]
for n in full:
    if n not in pieces or n == "BODY_36_END": continue
    e = max(p[1] for p in pieces[n])
    if e - min(p[0] for p in pieces[n]) < 3.5: continue   # short stings (chapters): the entrance whoosh is enough
    if not any(abs(s - e) < 0.1 for s in starts): ev.append((e - SND["sweep"][1], "sweep", n + " exit"))

# thin out: nothing within 0.7 s of any cue already placed (base or new), pops >= 4 s, tags and ticks 3 s apart (calm: ~7 cues per minute in total)
taken = [(q["t"] + (0.85 * 0.7 if q["file"].startswith("whoosh") else 0.12)) for q in BASE]   # rough audible centre of the base cues
cues, lastk = [], {}
PRI = {"tick": 0, "tag": 1, "sweep": 2, "pop": 3}
for t, k, why in sorted(ev, key=lambda e: (round(e[0], 1), PRI[e[1]])):
    hit = t + SND[k][1]
    if any(abs(hit - x) < 0.7 for x in taken): continue
    if hit - lastk.get(k, -9) < {"pop": 4.0, "tag": 3.0, "tick": 3.0, "sweep": 2.0}[k]: continue
    cues.append(dict(t=round(max(0, t - SND[k][1] if k != "sweep" else t), 3), file=SND[k][0], gain=SND[k][2], len=SND[k][3], why=why, k=k))
    taken.append(hit); lastk[k] = hit
# lanes: pops A3 (avoid HOOK_03 clip 8.40-14.52), overflow A4; ticks A5; sweeps A6
busy = {2: [(8.40, 14.52)], 3: [], 4: [], 5: []}
for q in cues:
    for trk in {"pop": (2, 3), "tag": (2, 3), "tick": (4, 3), "sweep": (5, 3)}[q["k"]]:
        if all(q["t"] >= b or q["t"] + q["len"] <= a for a, b in busy[trk]): q["trk"] = trk; busy[trk].append((q["t"], q["t"] + q["len"])); break
    else: q["trk"] = None
cues = [q for q in cues if q["trk"] is not None]
open(D + "_pipeline/ppro/sfx_more.jsx", "w").write("// generated by py/sfx_more.py\nvar SFX = " + json.dumps(cues, indent=0) + ";\n")
mins = NOW["aroll"][-1][2] / 60
from collections import Counter
print(len(cues), "new cues", dict(Counter(q["k"] for q in cues)), "| total %d = %.1f / min" % (len(cues) + len(BASE), (len(cues) + len(BASE)) / mins))
print("dropped events:", len(ev) - len(cues))
for q in cues[:14]: print("  %.2f A%d %-6s %s" % (q["t"], q["trk"] + 1, q["k"], q["why"]))
