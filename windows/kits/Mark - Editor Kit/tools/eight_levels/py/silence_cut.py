"""silence_cut.py -> data/silence_cuts.json: pauses to remove from the CURRENT edit (all tracks at once, ripple), 8 Levels user 2026-10-24 on V4 (same note as 9 Ways V7):
"there are a lot of silences throughout the video, we need to delete them".
Edit-time envelope from data/timeline.json (A-roll pieces) + data/rms10ms.npy. A pause = run of frames under TH (breaths count as pause) of at
least MINRUN; KEEP_L of air stays after the voice, KEEP_R before the next onset. Aligned word spans are protected (spans > 0.8 s are stretched
alignments over a pause: only their audible frames count). Ranges snap inward to the 25 fps grid; ranges under 2 frames are skipped."""
import json, math, numpy as np
D = r"F:/Adobe PR X Claude/the 8 Levels of Business in 12 Minutes/_pipeline/data/"
TH, MINRUN, KEEP_L, KEEP_R, FR = -48.0, 0.20, 0.06, 0.05, 0.04   # 8 Levels: recording ~5 dB quieter than 9 Ways
R = np.load(D + "rms10ms.npy")
T = json.load(open(D + "timeline.json")); AR = [(a, b, i) for n, a, b, i in T["aroll"]]
W = json.load(open(D + "words_flat.json", encoding="utf-8"))
END = AR[-1][1]
env = np.full(int(round(END * 100)) + 1, -99.0)
for a, b, i in AR:
    s0, n, e0 = int(round(i * 100)), int(round((b - a) * 100)), int(round(a * 100))
    env[e0:e0 + n] = R[s0:s0 + n]
def edit(s):
    for a, b, i in AR:
        if i - 0.005 <= s < i + (b - a): return a + (s - i)
prot = np.zeros(len(env), bool)
for w in W:
    t, te = edit(w["s"]), edit(max(w["s"], w["e"] - 0.01))
    if t is None or te is None or te < t: continue
    a0, b0 = int(t * 100), int(math.ceil((te + 0.01) * 100))
    if w["e"] - w["s"] <= 0.8: prot[a0:b0] = True
    else: prot[a0:b0] = env[a0:b0] >= TH
quiet = (env < TH) & ~prot
k = 0   # close blips inside a pause (clicks, short breath bumps): <= 60 ms, under -38 dB, not inside a word
while k < len(env):
    if quiet[k]: k += 1; continue
    j = k
    while j < len(env) and not quiet[j]: j += 1
    if k > 0 and j < len(env) and j - k <= 6 and env[k:j].max() < -38 and not prot[k:j].any(): quiet[k:j] = True
    k = j
cuts, k, n = [], 0, len(env)
while k < n:
    if not quiet[k]: k += 1; continue
    j = k
    while j < n and quiet[j]: j += 1
    if (j - k) / 100 >= MINRUN and k > 0 and j < n - 1:
        a = math.ceil((k / 100 + KEEP_L) / FR - 1e-6) * FR; b = math.floor((j / 100 - KEEP_R) / FR + 1e-6) * FR
        if b - a >= 2 * FR - 1e-6: cuts.append((round(a, 2), round(b, 2)))
    k = j
tot = sum(b - a for a, b in cuts)
json.dump(cuts, open(D + "silence_cuts.json", "w"))
print("%d cuts, %.1f s removed, %.2f -> %.2f s" % (len(cuts), tot, END, END - tot))
import collections; print(collections.Counter(round(b - a, 2) for a, b in cuts).most_common(8))
print("first:", cuts[:12])
