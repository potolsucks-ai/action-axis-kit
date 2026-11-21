"""aa_cues.py PROJ SPEC.json OUT.jsx
Resolves a graphics cue spec against _axis/cut_words.json (sequence clock) and the A-roll cut points
(_axis/v1v3_clips.csv, V1 starts), then writes _axis/cues.json and a JSX data file `var CUES=[...]`.

Spec item: {"id", "tpl", "start": "phrase", "end": "phrase", "p": {...params...}}
 - phrases match normalised words in order, searching forward from the previous cue's start
 - comp start = last A-roll cut <= (start phrase - 0.12 s); comp end = first cut >= (end phrase end + hold)
 - any string value "@phrase" or "@phrase+0.3" in p becomes seconds from comp start (word onset)
 - gaps < 10 frames between consecutive comps are closed (butted) so the host never flashes for 1-9 frames
"""
import csv, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from aa_common import work, load  # noqa

proj, spec_p, out_p = sys.argv[1], sys.argv[2], sys.argv[3]
SUF = sys.argv[4] if len(sys.argv) > 4 else ""   # comp-name suffix: new suffix whenever lengths change (Dynamic Link cache)
W = work(proj)
fps = load(os.path.join(W, "cut.json"))["fps"]
words = load(os.path.join(W, "cut_words.json"))["words"]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
toks = [norm(w[2]) for w in words]
cuts = sorted({round(float(r[0]), 4) for r in csv.reader(open(os.path.join(W, "v1v3_clips.csv")))})
seq_end = float(list(csv.reader(open(os.path.join(W, "v1v3_clips.csv"))))[-1][1])
spec = json.load(open(spec_p, encoding="utf8"))
HOLD = 0.45

def find(phrase, after):
    ph = [norm(x) for x in phrase.split() if norm(x)]
    for i in range(len(toks)):
        if words[i][0] < after - 0.01: continue
        if toks[i:i + len(ph)] == ph:
            return i, i + len(ph) - 1
    raise SystemExit(f"phrase not found after {after:.2f}: '{phrase}'")
TIME_KEYS = {"t", "t0", "t1", "tv", "tRight", "t2", "tTitle", "check"}
def shift(v, d, key=None):
    if isinstance(v, dict): return {k: shift(x, d, k) for k, x in v.items()}
    if isinstance(v, list): return [shift(x, d, key) for x in v]
    if key in TIME_KEYS and isinstance(v, (int, float)): return round(max(0.0, v + d), 3)
    return v
def cut_le(t): return max([c for c in cuts if c <= t + 1e-6] or [0.0])
def cut_ge(t): return min([c for c in cuts if c >= t - 1e-6] or [seq_end])

out, after, notes = [], 0.0, []
for c in spec:
    i0, _ = find(c["start"], after)
    t_word = words[i0][0]
    j0, j1 = find(c["end"], words[i0][0])
    # resolve "@phrase" to ABSOLUTE seconds first
    def res(v, key=None):
        if isinstance(v, str) and v.startswith("@"):
            m = re.match(r"@(.+?)([+-][\d.]+)?$", v)
            k0, _ = find(m.group(1), t_word - 0.5)
            return round(words[k0][0] + (float(m.group(2)) if m.group(2) else 0.0), 3)
        if isinstance(v, dict): return {k: res(x, k) for k, x in v.items()}
        if isinstance(v, list): return [res(x, key) for x in v]
        return v
    pa = res(c.get("p", {}))
    # the scene starts ~0.7 s before its FIRST spoken point (spec "first" phrase, else the earliest item time) - never seconds early
    if c.get("first"):
        tf = words[find(c["first"], t_word - 0.5)[0]][0]
    else:
        ts = []
        def walk(v, key=None):
            if isinstance(v, dict): [walk(x, k) for k, x in v.items()]
            elif isinstance(v, list): [walk(x, key) for x in v]
            elif key in TIME_KEYS and isinstance(v, (int, float)) and v > t_word - 0.5: ts.append(v)
        walk(pa); tf = min(ts) if ts else t_word
    prev_st = max([o["start"] for o in out if o["track"] == c.get("track", 4)] or [-1])
    cands = [x for x in cuts if tf - 1.4 <= x <= tf - 0.08 and x > prev_st + 0.3]
    if cands: st = max(cands)
    else:
        st = max(0.0, round(int((tf - 0.7) * fps) / fps, 4)); notes.append(f"{c['id']}: no cut in [-1.4,-0.25] s of first point -> starts mid-clip at {st:.2f}")
    e = words[j1][1] + c.get("hold", HOLD)
    c2 = cut_ge(e)
    en = c2 if c2 - e <= 1.0 else round(int((e + 0.3) * fps) / fps, 4)
    p = shift(pa, -st)
    if "num" not in p and "l1" not in p:  # clamp item times inside the comp
        p = shift(p, 0)
    out.append({"id": c["id"] + SUF, "tpl": c["tpl"], "track": c.get("track", 4), "start": st, "end": en, "p": p,
                "line": " ".join(w[2] for w in words[i0:j1 + 1])})
    after = t_word
# overlays (track > 4) never sit on top of a full-screen scene
full = [c for c in out if c["track"] == 4]
for o in [c for c in out if c["track"] > 4]:
    for f in full:
        if f["start"] < o["start"] < f["end"]:
            d = f["end"] - o["start"]; o["start"] = f["end"]; notes.append(f"{o['id']} starts after {f['id']}")
            o["p"] = shift(o["p"], -d)
        if o["start"] < f["start"] < o["end"]:
            o["end"] = f["start"]; notes.append(f"{o['id']} ends before {f['id']}")
# close tiny gaps / overlaps (same track)
out = full + [c for c in out if c["track"] > 4]
out.sort(key=lambda c: (c["track"], c["start"]))
for a, b in zip(out, out[1:]):
    if b["start"] < a["end"]:
        if a["track"] == b["track"]: a["end"] = b["start"]; notes.append(f"{a['id']} trimmed to butt {b['id']}")
    elif b["start"] - a["end"] < 10 / fps and a["track"] == b["track"]:
        a["end"] = b["start"]; notes.append(f"{a['id']} butted to {b['id']} (gap < 10 f)")
for c in out:
    c["frames"] = int(round((c["end"] - c["start"]) * fps)); c["dur"] = round(c["frames"] / fps, 4)
    c["p"]["line"] = c["line"]
json.dump(out, open(os.path.join(W, "cues.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
open(out_p, "w", encoding="utf8").write("var CUES = " + json.dumps(out, ensure_ascii=False) + ";\n")
for c in out:
    print(f"{c['id']:<28} {c['tpl']:<10} {c['start']:7.2f}-{c['end']:7.2f} ({c['dur']:5.2f}s) V{c['track']}  {c['line'][:60]}")
print("\n".join(notes))
gfx = sum(c["dur"] for c in out if c["track"] == 4)
print(f"{len(out)} cues | full-screen {gfx:.1f}s of {seq_end:.1f}s ({100 * gfx / seq_end:.0f}%) | first 3 min: {sum(1 for c in out if c['start'] < 180)} cues")
