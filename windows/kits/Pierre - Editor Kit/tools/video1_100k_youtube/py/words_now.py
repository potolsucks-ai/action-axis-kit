"""words_now.py -> data/words_now.json + data/transcript_now.txt : word timings on the CURRENT timeline (Pieree_EDIT), mapped through the V3 camera
clips (data/inv/V3.txt) from the per-source WhisperX JSONs. User-made AE linked-comp zones on V3 are listed as 'blind' (no words, not touched)."""
import json, re
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
SRC = {n: json.load(open(D + n.split(".")[0] + ".json", encoding="utf-8"))["word_segments"] for n in ("C0170.MP4", "C0171.mp4", "C0172.MP4")}
SRC = {k: [w for w in v if "start" in w] for k, v in SRC.items()}
words, blind = [], []
for ln in open(D + "inv/V3.txt", encoding="utf-8"):
    p = ln.rstrip("\n").split("|")
    if len(p) < 7: continue
    name, s, e, i, o = p[0], float(p[1]), float(p[2]), float(p[3]), float(p[4])
    if name not in SRC: blind.append((s, e, name[:40])); continue
    for w in SRC[name]:
        ws = w["start"]
        if i - 1e-6 <= ws < o - 0.02:   # word starts inside the clip (and not in its last 20 ms)
            words.append(dict(w=w["word"].strip(), s=round(s + (ws - i), 3), e=round(min(e, s + (w["end"] - i)), 3), src=name, st=round(ws, 3)))
words.sort(key=lambda x: x["s"])
json.dump(words, open(D + "words_now.json", "w", encoding="utf-8"), ensure_ascii=False)
# readable transcript: a new line at each gap > 0.45 s or sentence end
L, cur, t0, last = [], [], None, None
for w in words:
    if cur and (w["s"] - last > 0.45 or cur[-1][-1:] in ".?!"):
        L.append("%7.2f  %s" % (t0, " ".join(cur))); cur = []
    if not cur: t0 = w["s"]
    cur.append(w["w"]); last = w["e"]
if cur: L.append("%7.2f  %s" % (t0, " ".join(cur)))
open(D + "transcript_now.txt", "w", encoding="utf-8").write("\n".join(L))
print(len(words), "words;", len(L), "lines; blind zones:", [(round(a, 1), round(b, 1)) for a, b, n in blind])
print("first words after 29 s:", " ".join(w["w"] for w in words if w["s"] > 29)[:200])
