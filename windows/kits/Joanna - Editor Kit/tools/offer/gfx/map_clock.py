"""Move everything to the user's edited timeline (rev5): old-clock word times (forced-aligned) + step starts -> new clock via
_work/cut/timemap.json (built from the user's current A1 clips). Words inside ranges the user cut are dropped.
Also writes the A-roll cut points on the new clock (every V1/V2 clip edge) for snapping graphics to cuts."""
import json, bisect
D = r"F:\Adobe PR X Claude\Joanna\_work"
P = json.load(open(D + r"\cut\timemap.json"))            # [old_s, old_e, delta]
starts = [p[0] for p in P]
def to_new(t):
    i = bisect.bisect_right(starts, t) - 1
    if i < 0: return None
    s, e, d = P[i]
    return round(t + d, 4) if t <= e + 0.02 else None
src = D + r"\gfx\words_tl_fa.json"
try: W = json.load(open(src, encoding="utf-8"))
except FileNotFoundError: W = json.load(open(D + r"\gfx\words_tl.json", encoding="utf-8")); print("WARNING: no forced alignment, using whisper times")
out, dropped = [], 0
for w in W:
    n = to_new(w["t"])
    if n is None: dropped += 1; continue
    o = dict(w); o["t_old"] = w["t"]; o["t"] = n; out.append(o)
json.dump(out, open(D + r"\gfx\words_new.json", "w", encoding="utf-8"), indent=0)
S = json.load(open(D + r"\gfx\steps.json"))
SN = {}
for k, v in S.items():
    v2 = dict(v)
    for f in ("start", "end"):
        if f in v2 and isinstance(v2[f], (int, float)):
            n = to_new(v2[f]); v2[f] = n if n is not None else round(v2[f] + P[max(0, bisect.bisect_right(starts, v2[f]) - 1)][2], 4)
    SN[k] = v2
json.dump(SN, open(D + r"\gfx\steps_new.json", "w"), indent=1)
U = json.load(open(D + r"\cut\tl_user.json"))
cuts = sorted({round(u["s"], 3) for u in U if u["tr"] in ("V1", "V2")} | {round(u["e"], 3) for u in U if u["tr"] in ("V1", "V2")})
json.dump(cuts, open(D + r"\gfx\aroll_cuts.json", "w"))
print("words", len(out), "dropped", dropped, "| cuts", len(cuts), "| S1", SN["S1"]["start"], "S15", SN["S15"]["start"])
