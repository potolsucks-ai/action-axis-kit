"""board_static.py : find the periods inside the CURRENT board (Miro) windows where the board picture does not move, and what is said then.
Reads data/inv/V1.txt (Miro clips after 29 s), samples the recordings at 2 fps (96x54 gray), maps back to timeline time.
Writes data/board_static.json: [{t0,t1,mid,words}] and prints a summary. READ-ONLY on all media."""
import json, subprocess, numpy as np
D = "F:/Adobe PR X Claude/allegory1/_pipeline/data/"
W = json.load(open(D + "words_now.json", encoding="utf-8"))
clips = []
for ln in open(D + "inv/V1.txt", encoding="utf-8"):
    p = ln.rstrip("\n").split("|")
    if len(p) >= 7 and float(p[1]) >= 29.0 and p[0].startswith("2026-"):
        clips.append(dict(name=p[0], s=float(p[1]), e=float(p[2]), i=float(p[3]), o=float(p[4]), mp=p[6]))
print("miro clips", len(clips), "total", round(sum(c["e"] - c["s"] for c in clips), 1), "s")
FPS = 2
T, DIFF = [], []
for c in clips:
    dur = c["e"] - c["s"]
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", "%.3f" % c["i"], "-t", "%.3f" % dur, "-i", c["mp"], "-vf", "fps=%d,scale=96:54,format=gray" % FPS, "-f", "rawvideo", "-"], capture_output=True)
    a = np.frombuffer(r.stdout, np.uint8)
    n = len(a) // (96 * 54)
    if n == 0: continue
    a = a[:n * 96 * 54].reshape(n, 54 * 96).astype(np.int16)
    d = np.abs(np.diff(a, axis=0)).mean(axis=1)
    for k in range(1, n):
        T.append(c["s"] + k / FPS); DIFF.append(float(d[k - 1]))
T = np.array(T); DIFF = np.array(DIFF)
# static = diff < 0.35 (cursor movement only); merge samples, tolerate gaps between clips
STAT = DIFF < 0.35
runs = []; i = 0
while i < len(T):
    if STAT[i]:
        j = i
        while j + 1 < len(T) and STAT[j + 1] and T[j + 1] - T[j] < 1.0: j += 1
        if T[j] - T[i] >= 5.0: runs.append((float(T[i]), float(T[j])))
        i = j + 1
    else: i += 1
out = []
for a, b in runs:
    ws = " ".join(w["w"] for w in W if a - 0.5 <= w["s"] <= b)
    out.append(dict(t0=round(a, 2), t1=round(b, 2), mid=round((a + b) / 2, 2), dur=round(b - a, 1), words=ws[:260]))
json.dump(out, open(D + "board_static.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
tot = sum(r["dur"] for r in out)
print("static runs >= 5 s:", len(out), "totalling", round(tot), "s of", round(sum(c["e"] - c["s"] for c in clips)), "s of board")
tc = lambda x: "%d:%04.1f" % (x // 60, x % 60)
for r in out: print("  %s-%s (%4.0fs) %s" % (tc(r["t0"]), tc(r["t1"]), r["dur"], r["words"][:90]))
