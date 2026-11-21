"""timeline.json (atoms) + segs.json -> batches for V1 (A + linked audio), V2 (B shots), V3 (B backup per segment),
plus motion.json (scale/position per V1/V2 clip index) and jumps.json (A1 clip indexes ending on a jump)."""
import json
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
FPS = 24000/1001; F = 1/FPS
A_IN, B_IN = 13.8471666667, 21.4797916667
A_ITEM, B_ITEM = "000f424c", "000f424d"
at = json.load(open(D + r"\timeline.json")); segs = json.load(open(D + r"\segs.json"))
r = lambda x: round(x, 6)
def clip(item, tr, rec_f, src0, dur_f, tail):
    return {"projectItemId": item, "trackIndex": tr, "time": r(rec_f/FPS),
            "sourceInPoint": r(src0 + F/2), "sourceOutPoint": r(src0 + dur_f*F + F/2 + tail*F)}
v1 = [clip(A_ITEM, 0, a["rec_f"], a["seq_f0"]/FPS + A_IN, a["dur_f"], 1) for a in at]
v2 = [clip(B_ITEM, 1, a["rec_f"], a["seq_f0"]/FPS + B_IN, a["dur_f"], 0) for a in at if a["cam"].startswith("B")]
v2_exact_end = [r((a["rec_f"] + a["dur_f"])/FPS) for a in at if a["cam"].startswith("B")]
# V3: one B clip per segment
rec, pos = [], 0
for s in segs: rec.append(pos); pos += s["f1"] - s["f0"]
v3 = [clip(B_ITEM, 2, rf, s["f0"]/FPS + B_IN, s["f1"] - s["f0"], 1) for s, rf in zip(segs, rec)]
m1 = [{"i": k, "scale": a["scale"], "x": a["position"]["x"]/3840, "y": a["position"]["y"]/2160}
      for k, a in enumerate(at) if "scale" in a and not a["cam"].startswith("B")]
bat = [a for a in at if a["cam"].startswith("B")]
m2 = [{"i": k, "scale": a["scale"], "x": a["position"]["x"]/3840, "y": a["position"]["y"]/2160}
      for k, a in enumerate(bat) if "scale" in a]
jumps = [k - 1 for k, a in enumerate(at) if a["jump"]]
for n, b in (("v1", v1), ("v2", v2), ("v3", v3)): json.dump(b, open(D + rf"\b2_{n}.json", "w"))
json.dump({"v1": m1, "v2": m2, "v2_end": v2_exact_end}, open(D + r"\motion.json", "w"))
json.dump(jumps, open(D + r"\jumps.json", "w"))
print(len(v1), len(v2), len(v3), "motion v1", len(m1), "v2", len(m2), "jumps", len(jumps))
