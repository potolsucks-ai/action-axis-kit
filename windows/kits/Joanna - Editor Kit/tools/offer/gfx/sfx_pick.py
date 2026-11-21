"""Pick the best SFX *window* inside each candidate: template match + the ref's measured numbers
(whoosh: ~0.4-0.55 s, peak 0.10-0.22 s after onset, centroid 1.1-2.0 kHz; stinger: centroid 350-750 Hz, early peak, echo tail)."""
import json, glob, os, subprocess, numpy as np
exec(open(r"F:\Adobe PR X Claude\Joanna\_work\gfx\sfx_match.py", encoding="utf-8").read().split("res = {}")[0])
def measure(x):
    S = np.abs(np.fft.rfft(x*np.hanning(len(x)))); f = np.fft.rfftfreq(len(x), 1/SR)
    env = np.convolve(np.abs(x), np.ones(220)/220, "same")
    return float(np.sum(f*S)/np.sum(S)), float(np.argmax(env)/SR)
def search(sub, T, dur, cmin, cmax, pmin, pmax):
    best = []
    for p in glob.glob(os.path.join(CAND, sub, "*.mp3")):
        x = load(p)
        if len(x) < SR*0.3: continue
        x = x/ (np.abs(x).max() + 1e-9)
        env = np.convolve(np.abs(x), np.ones(441)/441, "same")
        # candidate onsets: rising points of the envelope
        on = [i for i in range(0, len(x) - int(dur*SR), int(0.025*SR)) if env[i] < 0.06 and env[min(len(x)-1, i + int(0.12*SR))] > 0.25]
        for i in on[:40]:
            w = x[i:i + int(dur*SR)]
            c, pk = measure(w[:int(min(dur, 0.6)*SR)])
            if not (cmin <= c <= cmax and pmin <= pk <= pmax): continue
            best.append((score(T, feat(w, SR, dur)), round(c), round(pk, 2), os.path.basename(p), round(i/SR, 3)))
    best.sort(reverse=True)
    return best[:6]
W = search("w", TW, 0.6, 1100, 2100, 0.08, 0.24)
H = search("h", TS, 1.6, 330, 800, 0.0, 0.15)
print("whoosh windows"); [print("  ", b) for b in W]
print("stinger windows"); [print("  ", b) for b in H]
json.dump({"whoosh": W, "stinger": H}, open(r"F:\Adobe PR X Claude\Joanna\assets\sfx\pick.json", "w"), indent=1)
