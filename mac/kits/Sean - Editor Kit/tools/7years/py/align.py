"""align.py -> data/src_aligned.json: whisper words re-timed by wav2vec2 forced alignment (whisperx, CPU).
Same word tokens as data/src.json (segment text = word tokens joined by spaces, so the alignment is 1:1);
tokens wav2vec2 cannot align (digits, symbols) keep whisper's times (flag a=0)."""
import json, time, numpy as np, whisperx
D = r"F:/Adobe PR X Claude/7 years if brutal trading/_pipeline/data/"
src = json.load(open(D + "src.json", encoding="utf-8"))
x = np.fromfile(D + "src16k.f32", np.float32)
model, meta = whisperx.load_align_model(language_code="en", device="cpu")
t0 = time.time(); out = []; nal = 0; ntot = 0
for si, sg in enumerate(src["segments"]):
    ws = [w for w in sg["words"] if w["w"]]
    if not ws: out.append(sg); continue
    a, b = max(0.0, ws[0]["s"] - 0.3), min(len(x) / 16000, ws[-1]["e"] + 0.3)
    txt = " ".join(w["w"] for w in ws)
    try:
        r = whisperx.align([dict(start=0.0, end=b - a, text=txt)], model, meta, x[int(a * 16000):int(b * 16000)], "cpu")
        aw = [w for s in r["segments"] for w in s["words"]]
    except Exception as e:
        print("seg", si, "align failed", e, flush=True); aw = []
    nw = []
    if len(aw) == len(ws):
        for w, q in zip(ws, aw):
            ntot += 1
            if "start" in q and q.get("score", 0) > 0.05:
                nw.append(dict(w=w["w"], s=round(a + q["start"], 3), e=round(a + q["end"], 3), p=w["p"], a=1, ws=w["s"], we=w["e"])); nal += 1
            else: nw.append(dict(w["w"] and w, a=0))
    else:
        print("seg", si, "token mismatch", len(ws), len(aw), flush=True)
        nw = [dict(w, a=0) for w in ws]; ntot += len(ws)
    out.append(dict(sg, words=nw))
    if si % 50 == 0: print("seg", si, "/", len(src["segments"]), "%.0fs" % (time.time() - t0), flush=True)
json.dump(dict(segments=out), open(D + "src_aligned.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print("DONE aligned %d/%d words in %.0fs" % (nal, ntot, time.time() - t0), flush=True)
