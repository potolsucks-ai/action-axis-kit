"""Remove dead air inside every kept piece (cuts.json) using Silero VAD speech regions.
Each speech edge is first grown along the real audio (protects soft word endings / onsets), then
pauses longer than MAXPAUSE are shortened to ~KEEP_AFTER + KEEP_BEFORE. -> segs.json"""
import json, numpy as np, soundfile as sf
D = r"F:\Adobe PR X Claude\Joanna\_work\cut"
FPS = 24000/1001; IN = 13.8471666667
MAXPAUSE, KEEP_AFTER, KEEP_BEFORE = 0.30, 0.12, 0.09
cuts = json.load(open(D + r"\cuts.json")); vad = json.load(open(D + r"\vad.json"))
_a, _sr = sf.read(D + r"\..\audio\C0756.wav", dtype="float32"); _h = _sr // 100
_db = 20*np.log10(np.sqrt((_a[:len(_a)//_h*_h].reshape(-1, _h)**2).mean(1)) + 1e-6)
# local room tone (8th percentile over +-10 s), then anything 9 dB above it for >=40 ms counts as voice
from numpy.lib.stride_tricks import sliding_window_view as _sw
_fl = np.percentile(_sw(np.pad(_db[::50], 10, mode="edge"), 21), 8, axis=1)
_floor = np.repeat(_fl, 50)[:len(_db)]
_loud = _db > _floor + 9
_k, _n = 0, len(_loud)
while _k < _n:
    if _loud[_k]:
        _j = _k
        while _j < _n and _loud[_j]: _j += 1
        if _j - _k >= 4: vad.append([_k/100 - IN, _j/100 - IN])
        _k = _j
    else: _k += 1
vad.sort()
a, sr = sf.read(D + r"\..\audio\C0756.wav", dtype="float32"); hop = sr // 200        # 5 ms frames
db = 20*np.log10(np.sqrt((a[:len(a)//hop*hop].reshape(-1, hop)**2).mean(1)) + 1e-6)
fi = lambda t: int(round((t + IN) * 200))
def floor_at(t):                                   # local room-tone level
    i = fi(t); return float(np.percentile(db[max(0, i-2000):i+2000], 8))

def grow(s, e):
    """extend a speech region while the audio is clearly above local room tone"""
    thr = floor_at((s + e)/2) + 7
    i = fi(s); lim = fi(s - 0.15)
    while i > lim and db[i-1] > thr: i -= 1
    j = fi(e); lim = fi(e + 0.25)
    while j < lim and db[j] > thr: j += 1
    return i/200 - IN, j/200 - IN

segs, removed = [], 0.0
for pid, c in enumerate(cuts):
    regs = [grow(max(s, c["in"]), min(e, c["out"])) for s, e in vad if e > c["in"] and s < c["out"]]
    regs = [[max(s, c["in"]), min(e, c["out"])] for s, e in regs]
    regs = [r for r in regs if r[1] - r[0] > 0.05]
    if not regs:
        continue
    # merge overlaps / short pauses
    m = [regs[0]]
    for s, e in regs[1:]:
        if s - m[-1][1] <= MAXPAUSE: m[-1][1] = max(m[-1][1], e)
        else: m.append([s, e])
    out = []
    for k, (s, e) in enumerate(m):
        cin = c["in"] if k == 0 else s - KEEP_BEFORE
        cout = c["out"] if k == len(m)-1 else e + KEEP_AFTER
        out.append([cin, cout])
    # head / tail dead air of the piece itself
    out[0][0] = max(c["in"], m[0][0] - 0.10)
    out[-1][1] = min(c["out"], m[-1][1] + 0.15)
    for k, (cin, cout) in enumerate(out):
        f0, f1 = int(np.floor(cin*FPS + 1e-6)), int(np.ceil(cout*FPS - 1e-6))
        if segs and segs[-1]["pid"] == pid and f0 <= segs[-1]["f1"]:    # frame rounding overlap -> merge
            segs[-1]["f1"] = max(segs[-1]["f1"], f1); continue
        segs.append({"pid": pid, "label": c["label"], "f0": f0, "f1": f1, "first": k == 0})
    removed += (c["out"] - c["in"]) - sum(o[1] - o[0] for o in out)

json.dump(segs, open(D + r"\segs.json", "w"), indent=0)
tot = sum(s["f1"] - s["f0"] for s in segs)/FPS
print(f"{len(cuts)} pieces -> {len(segs)} segments; runtime {tot/60:.2f} min (removed {removed/60:.2f} min of dead air)")
# show the user's example
for s in segs:
    if 830*FPS < s["f0"] < 845*FPS: print("  seg", round(s["f0"]/FPS, 2), round(s["f1"]/FPS, 2))
