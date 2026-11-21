"""make_aroll_master.py : ae/aroll_master.jsx from data/timeline_actual.json (read by ppro/read_timeline.jsx). Video of the
dialogue_v2 .mov = same stream-copied picture as the v7 file Premiere uses (only the audio differs), so no 1.6 GB re-import."""
import json
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/"
T = json.load(open(D + "data/timeline_actual.json", encoding="utf-8"))
R = ",".join("[%.4f,%.4f,%.4f,%.3f,%.2f,%.2f]" % (v[0], v[1], v[2], v[5], v[6], v[7]) for v in T["v"])
src = open(D + "ae/aroll_master.jsx", encoding="utf-8").read()
a = src.index("var L = V2, R = [") + len("var L = V2, R = ["); b = src.index("];", a)
src = src[:a] + R + src[b:]
import re
src = re.sub(r'L\.comp\("AROLL_MASTER", [0-9.]+,', 'L.comp("AROLL_MASTER", %.4f,' % T["end"], src)
open(D + "ae/aroll_master.jsx", "w", encoding="utf-8").write(src)
print("clips", len(T["v"]), "end", T["end"])
