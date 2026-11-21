"""scenes_extra_place.py : placement list for the extra scenes (data/scenes_extra2.json) -> ppro/scenes_place_extra2.jsx (var SCN3 = [[name, c0, trackIdx], ...]); same pre/post/rounding as build_scenes.jsx."""
import json, math
D = "F:/Adobe PR X Claude/allegory1/_pipeline/"
S = json.load(open(D + "data/scenes_extra2.json", encoding="utf-8")); FPS = 25
rows = []
for o in S:
    scene = o["mode"] == "scene"; wipe = bool(scene and o.get("wipe"))
    pre = (0.31 if wipe else 0.04) if scene else 0.05; post = (0.31 if wipe else 0.06) if scene else 0.10
    c0 = math.floor((o["t0"] - pre) * FPS + 0.5) / FPS; dur = math.ceil((o["t1"] + post - c0) * FPS) / FPS
    rows.append(["SC_" + o["id"], c0, 9 if scene else 5, round(dur, 3)])
json.dump(rows, open(D + "data/scenes_place_extra2.json", "w"), indent=0)
open(D + "ppro/scenes_place_extra2.jsx", "w", encoding="utf-8").write("var SCN3 = " + json.dumps([[r[0], r[1], r[2]] for r in rows]) + ";\n")
for r in rows: print(r)
