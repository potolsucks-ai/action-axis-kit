"""timeline.json + cuts.json -> batch_v1.json / batch_v2.json / batch_v3.json for add_to_timeline_batch."""
import json
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
FPS = 24000/1001
A_IN, B_IN = 13.8471666667, 21.4797916667
A_ITEM, B_ITEM = "000f424c", "000f424d"
tl = json.load(open(D + r"\timeline.json"))
r = lambda x: round(x, 6)
v1, v2, v3 = [], [], []
for s in tl:
    t, s0, d = s["rec_f"]/FPS, s["seq_f0"]/FPS, s["dur_f"]/FPS
    v1.append({"projectItemId": A_ITEM, "trackIndex": 0, "time": r(t), "linkAudio": True,
               "sourceInPoint": r(s0 + A_IN), "sourceOutPoint": r(s0 + d + A_IN)})
    if s["cam"] == "B":
        v2.append({"projectItemId": B_ITEM, "trackIndex": 1, "time": r(t), "linkAudio": False,
                   "sourceInPoint": r(s0 + B_IN), "sourceOutPoint": r(s0 + d + B_IN)})
# V3 backup: B for every piece (one clip per cut piece, contiguous shots merged)
run = None
for s in tl:
    if run and s["seq_f0"] == run["seq_end"]:
        run["seq_end"] += s["dur_f"]; continue
    if run: v3.append(run)
    run = {"rec_f": s["rec_f"], "seq_f0": s["seq_f0"], "seq_end": s["seq_f0"] + s["dur_f"]}
v3.append(run)
v3 = [{"projectItemId": B_ITEM, "trackIndex": 2, "time": r(x["rec_f"]/FPS), "linkAudio": False,
       "sourceInPoint": r(x["seq_f0"]/FPS + B_IN), "sourceOutPoint": r(x["seq_end"]/FPS + B_IN)} for x in v3]
for n, b in (("v1", v1), ("v2", v2), ("v3", v3)):
    json.dump(b, open(D + rf"\batch_{n}.json", "w"))
print(len(v1), len(v2), len(v3))
