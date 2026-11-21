"""Build the SFX cue sheet (hook + body animations + layout switches) from sfx_index.json and impacts_spec.json.
Placement rule: clip start = target_time - file_peak_offset (whooshes: peak 2-4 f before the move). Levels: clip gain so the
file peak lands at the target peak dBFS (body -26..-20, hook hits up to -12). Writes data/sfx_cues.json + ppro/sfx_cues.jsx."""
import json, itertools

D = r"F:/Adobe PR X Claude/allegory1/_pipeline/"
IDX = json.load(open(D + "data/sfx_index.json", encoding="utf-8"))
SPEC = json.load(open(D + "data/impacts_spec.json", encoding="utf-8"))
BOARD = json.load(open(D + "data/board_edit_ranges.json"))
FPS = 25
def by(name):
    for o in IDX:
        if o["name"].strip() == name: return o
    raise KeyError(name)
POOLS = {
    "click": ["Button, Cursor, Select  (3)", "Button, Cursor, Select  (4)", "Button, Cursor, Select  (5)", "Correct, Approve , Button (1)"],
    "whoosh": ["Deep, Mini, Whoosh (1)", "Deep, Mini, Whoosh (2)", "Deep, Mini, Whoosh (3)", "Deep, Mini, Whoosh (4)", "Deep, Mini, Whoosh (5)"],
    "hit": ["Hit Impact (No FX) (2)", "Hit Impact (No FX) (3)", "Hit Impact (No FX) (4)"],
    "count": ["Count-up (2)", "Count-up (3)"],
    "type": ["v1) Space+Typing (short)", "v1) Space+Typing"],
    "tick": ["Countdown, List, Numbers (1)", "Countdown, List, Numbers (2)", "Countdown, List, Numbers (3)"],
    "sparkle": ["Shimmer, Sparkle, Glimmer (2)", "Shimmer, Sparkle, Glimmer (3)"],
}
cyc = {k: itertools.cycle(v) for k, v in POOLS.items()}
last = {}
def pick(pool):
    for _ in range(len(POOLS[pool])):
        n = next(cyc[pool])
        if last.get(pool) != n: last[pool] = n; return by(n)
    return by(POOLS[pool][0])
cues = []
def cue(t_target, o, peak_db, label, lead_f=0, max_len=None, cat=""):
    start = t_target - o["peak"] - lead_f / FPS
    gain = round(peak_db - o["peak_db"], 1)
    cues.append(dict(t=round(max(0, start), 3), file=o["file"], name=o["name"], gain_db=gain, len=round(min(o["dur"], max_len or 99), 3), label=label, cat=cat or o["cat"]))

F = lambda f: f / FPS
# ---------------- HOOK (frame-exact, from hook_words_edit.json / build_hook.jsx) ----------------
cue(F(0), by("Shimmer, Sparkle, Glimmer (3)"), -26, "hook hairline draws (first event)", cat="light")
cue(F(22), pick("type"), -26, "hook label 'THE EXACT SYSTEM' types", cat="text")
cue(F(44), pick("whoosh"), -20, "proof badge card flies in", lead_f=3, cat="transition")
cue(F(44), by("Camera Shutter"), -18, "proof badge lands (shutter)", cat="mech")
cue(F(88) + by("Count-up (2)")["peak"], by("Count-up (2)"), -22, "$100,000 counter rolls 88-122f", cat="counter")
cue(F(122), by("Hit Impact (No FX) (3)"), -14, "counter locks (hook hit)", cat="impact")
cue(F(129), pick("click"), -24, "PER MONTH pill", cat="ui")
cue(F(152), pick("click"), -26, "WITH YOUTUBE ALONE label", cat="ui")
cue(F(181), pick("whoosh"), -20, "act 2 villain (camera pulls back)", lead_f=3, cat="transition")
for f, lv in [(259, -22), (278, -24), (308, -26)]:
    cue(F(f), pick("click"), lv, f"advice pill at {f}f", cat="ui")
cue(F(362), by("1 sec Power Up"), -22, "VIEWS line rises 346-362f", cat="riser")
cue(F(370), by("Glitch, Flicker, Text  (1)"), -26, "'nothing' (hook glitch 1 of max 2)", cat="scifi")
cue(F(406), pick("tick"), -24, "MONEY flat marker", cat="data")
cue(F(425), pick("whoosh"), -18, "act 3 reveal (camera push)", lead_f=3, cat="transition")
cue(F(510), by("Hit Impact (No FX) (2)"), -18, "'Sales' lands", cat="impact")
cue(F(587), by("Sparkle Whoosh (1)"), -24, "chip 'New strategy'", lead_f=2, cat="light")
cue(F(624), by("Deep, Mini, Whoosh (5)"), -24, "chip 'New idea'", lead_f=2, cat="transition")
r = by("3 sec Power Up"); cue(F(712), r, -16, "riser into the silence (cut at 714f)", max_len=F(714) - (F(712) - r["peak"]), cat="riser")
cue(F(726), by("Hit Impact (No FX) (1)"), -12, "TITLE HIT (after 12 f silence)", cat="impact")
cue(F(726), by("Hit Impact (No FX) (4)"), -18, "title hit layer 2 (low body)", cat="impact")  # no whoosh: keeps the 12 f silence pure
cue(F(751), by("Shimmer, Sparkle, Glimmer (2)"), -28, "title sheen tail", cat="light")
# ---------------- BODY: animations + layout switches ----------------
for s in SPEC:
    b = s["beats"]; tpl = s["tpl"]
    if tpl == "STEP": cue(s["t0"] + 0.48, pick("whoosh"), -24, s["name"] + " card in", lead_f=3); cue(s["t0"] + 0.5, pick("click"), -26, s["name"] + " settle")
    elif tpl == "KINETIC": cue(b[0] + 0.32, pick("hit"), -22, s["name"] + " headline lands")
    elif tpl in ("PILLS", "FILTER", "MAP3", "LEVELS", "NODES"):
        bb = b[1:] if tpl == "FILTER" else b
        for i, t in enumerate(bb): cue(t + 0.24, pick("click"), -24 - min(i, 3), f"{s['name']} item {i + 1}")
    elif tpl == "LOWER3": cue(b[0] + 0.48, pick("whoosh"), -24, s["name"] + " slides up", lead_f=3); cue(b[0] + 0.5, pick("click"), -24, s["name"] + " settle")
    elif tpl == "SPLIT":
        for i, t in enumerate(b): cue(t + 0.48, pick("tick"), -23, f"{s['name']} segment {i + 1}")
    elif tpl == "METRIC": cue(b[0] + 0.32, pick("hit"), -22, s["name"] + " lands")
    elif tpl == "TYPE": cue(b[0] + 0.3 + 0.1, pick("type"), -24, s["name"] + " URL types")
    elif tpl == "CHART": cue(b[0] + 0.6, by("1 sec Power Up"), -26, s["name"] + " views line"); cue(b[1] + 0.3, pick("tick"), -24, s["name"] + " flat line")
    elif tpl == "SLOTS": cue(b[0] + 0.3, pick("tick"), -24, s["name"] + " slots")
    elif tpl == "COUNTER": cue(b[0] + by("Count-up (3)")["peak"], by("Count-up (3)"), -24, s["name"] + " counter"); cue(b[1] + 0.3, pick("click"), -24, s["name"] + " lock")
    elif tpl == "END": cue(s["t0"] + 0.2, by("Shimmer, Sparkle, Glimmer (3)"), -26, "end card wordmark")
for a, bnd in BOARD:
    if a > 31: cue(a, pick("whoosh"), -24, f"layout switch to board @{a:.2f}", lead_f=3)  # B1 start is covered by the title hit (keeps the 12 f silence clean)
    cue(bnd, pick("whoosh"), -24, f"layout switch to full A-roll @{bnd:.2f}", lead_f=3)
cues.sort(key=lambda c: c["t"])
# track assignment A3..A5 without overlap
ends = [0, 0, 0]
for c in cues:
    k = next((i for i in range(3) if ends[i] <= c["t"]), min(range(3), key=lambda i: ends[i]))
    c["trk"] = 2 + k; ends[k] = c["t"] + c["len"]
json.dump(cues, open(D + "data/sfx_cues.json", "w", encoding="utf-8"), indent=0)
js = "// generated by sfx_cues.py\nvar SFX = [\n" + ",\n".join('{t:%s,file:"%s",gain:%s,len:%s,trk:%d,label:"%s"}' % (c["t"], c["file"].replace("\\", "/"), c["gain_db"], c["len"], c["trk"], c["label"].replace('"', "'")) for c in cues) + "\n];\n"
open(D + "ppro/sfx_cues.jsx", "w", encoding="utf-8").write(js)
hook = [c for c in cues if c["t"] < 31]
print(len(cues), "cues;", len(hook), "in hook;", len({c['file'] for c in cues}), "distinct files")
for c in hook: print(f"  {c['t']:7.3f}s A{c['trk'] + 1} {c['gain_db']:6.1f} dB  {c['name'][:34]:34s} | {c['label']}")
