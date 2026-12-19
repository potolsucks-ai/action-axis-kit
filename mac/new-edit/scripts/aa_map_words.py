"""aa_map_words.py PROJ -> _axis/cut_words.json + cut_words.txt (sequence clock) WITHOUT re-transcribing.
Maps the source transcripts' words through cut.json segments (frame-rounded exactly like aa_plan's timeline).
A word belongs to the segment holding its midpoint; its start is clamped into that segment (recogniser starts drift
early after pauses). Use when the GPU is not available; aa_qa.py remains the proof that the cut sounds right.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from aa_common import between_aligned, transcript_words, work, load  # noqa

project = sys.argv[1]
W = work(project)
cut = load(os.path.join(W, "cut.json")); fps = cut["fps"]
segs = cut["segments"]
cache = {}
def words_of(f):
    if f not in cache:
        cache[f] = between_aligned(transcript_words(project, f)[0])   # forced-aligned edges where they exist, not Whisper's drifting ones
    return cache[f]
out, pos_f = [], 0
seq0s = []
for s in segs:
    seq0s.append(pos_f / fps); pos_f += int(round((s["out"] - s["in"]) * fps))
# each word -> the segment it overlaps most (midpoints fall in removed breath gaps for stretched sentence starts)
for f in {s["file"] for s in segs}:
    idx = [i for i, s in enumerate(segs) if s["file"] == f]
    for w in words_of(f):
        if w[2].strip() in ("-", ""): continue
        best, bo = None, 0.0
        for i in idx:
            s = segs[i]; o = min(w[1], s["out"]) - max(w[0], s["in"])
            if o > bo: best, bo = i, o
        if best is None or bo < min(0.03, (w[1] - w[0]) / 2): continue   # aligned 'I' / 'a' last 0.02 s: keep them
        s = segs[best]; st = max(w[0], s["in"]); en = min(w[1], s["out"])
        out.append([round(seq0s[best] + st - s["in"], 3), round(seq0s[best] + en - s["in"], 3), w[2].strip(), w[3]])
out.sort(key=lambda w: w[0])
json.dump({"words": out, "source": "mapped"}, open(os.path.join(W, "cut_words.json"), "w", encoding="utf8"), ensure_ascii=False)
def tc(t):
    f = int(round(t * fps)); fb = int(round(fps))
    return "%02d:%02d:%02d:%02d" % (f // (3600 * fb), f // (60 * fb) % 60, f // fb % 60, f % fb)
lines, cur, t0 = [], [], None
for w in out:
    if t0 is None: t0 = w[0]
    cur.append(w[2])
    if w[2][-1:] in ".?!" or len(cur) >= 16:
        lines.append(f"{tc(t0)}  {' '.join(cur)}"); cur, t0 = [], None
if cur: lines.append(f"{tc(t0)}  {' '.join(cur)}")
open(os.path.join(W, "cut_words.txt"), "w", encoding="utf8").write("\n".join(lines) + "\n")
print(f"mapped {len(out)} words onto {pos_f / fps:.2f} s -> _axis/cut_words.txt")
