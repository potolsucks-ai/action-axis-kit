"""qa_cut.py <export audio/video> <retranscript _fw.json or ''> : Phase 2 proof checks on an EXPORT of the edit.
  1 re-transcription vs intended text (data/cut_text.txt): missing / extra / changed words with edit timecodes
  2 silences > 0.5 s (below speech floor) ; clicks and level jumps at every cut point (cut.json edit times)
  3 repeated sentences / restarts that survived (repeated 5-grams close together in the re-transcript)
Writes V 2/_review/qa_phase2.md and prints a summary."""
import sys, json, re, difflib, subprocess, numpy as np
ROOT = "F:/Adobe PR X Claude/allegory1/V 2/"
D = ROOT + "_pipeline/data/"
FPS = 25
media, rt = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else "")
C = json.load(open(D + "cut.json", encoding="utf-8")); P = C["pieces"]
cuts = [p["edit_in"] / FPS for p in P[1:]]


def tc(s):
    f = int(round(s * FPS)); h, f = divmod(f, 3600 * FPS); m, f = divmod(f, 60 * FPS); sec, f = divmod(f, FPS)
    return "%02d:%02d:%02d:%02d" % (h, m, sec, f)


def nrm(w): return re.sub(r"[^a-z0-9%$]", "", w.lower().replace("’", "'"))


rep, summary = ["# Phase 2 QA — %s" % media.split("/")[-1], ""], []
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", media, "-map", "0:a:0", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True).stdout
x = np.frombuffer(raw, np.float32); dur = len(x) / 48000.0
H = 480; n = len(x) // H; fr = x[: n * H].reshape(n, H)
db = 20 * np.log10(np.sqrt((fr.astype(np.float64) ** 2).mean(1)) + 1e-9)
speech = np.percentile(db, 70); floor = np.percentile(db, 3); thr = min(-38.0, floor + 6.0)   # processed dialogue: room tone sits near -45 dBFS
rep.append("audio %.2f s (plan %.2f s), speech p70 %.1f dBFS, floor p3 %.1f dBFS, silence threshold %.1f dBFS" % (dur, C["frames"] / FPS, speech, floor, thr))
# --- 2a silences
sm = np.convolve(db, np.ones(3) / 3, mode="same"); low = sm < thr; S = []; i = 0
while i < n:
    if low[i]:
        j = i
        while j < n and low[j]: j += 1
        if (j - i) > 50 and i > 0 and j < n: S.append((i / 100.0, (j - i) / 100.0))
        i = j
    else: i += 1
rep += ["", "## Silences > 0.5 s (%d)" % len(S)] + ["- %s  %.2f s" % (tc(a), l) for a, l in S]
summary.append("silences>0.5s: %d" % len(S))
# --- 2b clicks / level jumps at cuts
hp = np.diff(x, prepend=x[0]); K, J = [], []
for t in cuts:
    c = int(t * 48000)
    if c < 4800 or c > len(x) - 4800: continue
    win = np.abs(hp[c - 240:c + 240]).max(); ref = np.percentile(np.abs(hp[c - 24000:c + 24000]), 99.5) + 1e-6
    if win > 2.5 * ref and win > 0.05: K.append((t, win / ref))
    k = int(t * 100); A = db[max(0, k - 50):k - 1]; B = db[k + 1:k + 50]; A = A[A > speech - 12]; B = B[B > speech - 12]
    if len(A) >= 12 and len(B) >= 12:
        a, b = float(np.median(A)), float(np.median(B))
        if abs(a - b) > 6: J.append((t, a, b))
rep += ["", "## Clicks at cuts (%d of %d cuts)" % (len(K), len(cuts))] + ["- %s  transient %.1fx local p99.5" % (tc(t), r) for t, r in K]
rep += ["", "## Speech level jumps > 6 dB across a cut (median of voiced 10 ms frames, 0.5 s each side) (%d)" % len(J)] + ["- %s  %.1f -> %.1f dBFS" % (tc(t), a, b) for t, a, b in J]
summary += ["clicks: %d" % len(K), "level jumps: %d" % len(J)]
# --- 1 re-transcription diff, 3 repeats
if rt:
    Sg = json.load(open(rt, encoding="utf-8")); RW = [w for s in Sg for w in s["words"]]
    want = [w for w in open(D + "cut_text.txt", encoding="utf-8").read().split()]
    a = [nrm(w) for w in want]; b = [nrm(w["w"]) for w in RW]
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False); ops = []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op == "equal": continue
        t = RW[min(j1, len(RW) - 1)]["s"] if RW else 0
        ops.append("- %s %-7s intended: «%s»  heard: «%s»" % (tc(t), op, " ".join(want[i1:i2]), " ".join(w["w"] for w in RW[j1:j2])))
    rep += ["", "## Re-transcription vs intended text: similarity %.4f, %d differences (word level)" % (sm.ratio(), len(ops))] + ops
    summary.append("retranscript similarity %.4f, diffs %d" % (sm.ratio(), len(ops)))
    R5 = []; seen = {}
    for k in range(len(b) - 5):
        g = tuple(b[k:k + 5])
        if "" in g: continue
        if g in seen and RW[k]["s"] - RW[seen[g]]["s"] < 45: R5.append((RW[seen[g]]["s"], RW[k]["s"], " ".join(w["w"] for w in RW[k:k + 5])))
        seen[g] = k
    rep += ["", "## Repeated 5-word phrases within 45 s (%d)" % len(R5)] + ["- %s and %s: «%s»" % (tc(p), tc(q), s) for p, q, s in R5]
    summary.append("repeated 5-grams: %d" % len(R5))
open(ROOT + "_review/qa_phase2.md", "w", encoding="utf-8").write("\n".join(rep) + "\n")
print(" | ".join(summary))
