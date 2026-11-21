"""sfx.py - Phase 4 SFX: leveled copies in <root>/SFX + data/sfx_cues.json (+ data/sfx_log.tsv) from data/gfx_spec.json.

Brief: clean and minimal, subtle whooshes/hits only on key graphic entrances; ~-18..-24 dB under dialogue.
  - whoosh (A2) on every full-screen scene entrance (V2): waveform peak on the scene's fastest motion frame (start + 3 f)
  - soft low hit (A3) layered under the whoosh on the 9 lesson cards, peak on the card's scale landing (start + 6 f)
  - soft pop (A3) on stat cards (start) and on the CTA pill's arrow circle (start + 12 f)
  - nothing on A-roll cuts or captions
Levels: every file is rendered so its loudest 100 ms window sits REL dB under the dialogue's median 100 ms speech level,
so the clips sit at 0 dB in Premiere and can be ridden by hand.
"""
import json, subprocess, os, numpy as np
ROOT = r"F:/Adobe PR X Claude/7 years if brutal trading/"
D = ROOT + "_pipeline/data/"; OUT = ROOT + "SFX/"
REL = -21.0
LIB = r"F:/Adobe PR X Claude/"
SRC = {
    "whoosh_a": LIB + "If you dont know cash flow/sfx/whoosh_soft_a.wav",
    "whoosh_c": LIB + "If you dont know cash flow/sfx/whoosh_soft_c.wav",
    "hit_soft": LIB + "allegory1/V 2/sfx/ImpactHit_Hit_Impact_No_FX_1.wav",
    "pop_soft": LIB + "If you dont know cash flow/sfx/pop_soft.wav",
}
TRIM = {"hit_soft": 1.6}   # the hit has a 4 s tail: keep 1.6 s with a fade

def load(f, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32)
def win(x):
    n = len(x) // 160; r = np.mean(x[:n * 160].reshape(n, 160) ** 2, axis=1)
    return 10 * np.log10(np.convolve(r, np.ones(10) / 10, "same") + 1e-12)

os.makedirs(OUT, exist_ok=True)
dw = win(np.fromfile(D + "qa_edit16k.f32", np.float32)); dia = float(np.median(dw[dw > -45]))
target = dia + REL
info = {}
for k, f in SRC.items():
    w = win(load(f)); pk = float(w.max()); at = int(np.argmax(w)) / 100
    g = target - pk
    dst = OUT + "%s_%+.0fdB.wav" % (k, REL)
    af = "volume=%.2fdB" % g
    if k in TRIM: af += ",atrim=0:%.2f,afade=t=out:st=%.2f:d=0.6" % (TRIM[k], TRIM[k] - 0.6)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f, "-af", af, "-ar", "48000", "-ac", "2", dst], check=True)
    info[k] = dict(file=dst, peak_at=at, gain=round(g, 1), len=float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst], capture_output=True, text=True).stdout))
print("dialogue median 100 ms level %.1f dB -> SFX peak target %.1f dB" % (dia, target))
for k, v in info.items(): print(k, v)

S = json.load(open(D + "gfx_spec.json", encoding="utf-8"))["cues"]
cues, n = [], 0
for c in S:
    t0 = c["start"]
    if c["track"] == 2:
        w = "whoosh_a" if n % 2 == 0 else "whoosh_c"; n += 1
        cues.append(dict(kind=w, t=t0 + 3 / 25 - info[w]["peak_at"], track=2, why="whoosh into " + c["name"]))
        if c["type"] == "chapter":
            cues.append(dict(kind="hit_soft", t=t0 + 6 / 25 - info["hit_soft"]["peak_at"], track=3, why="hit under the whoosh, " + c["name"] + " card lands"))
    elif c["type"] == "stat":
        cues.append(dict(kind="pop_soft", t=t0 + 1 / 25 - info["pop_soft"]["peak_at"], track=3, why="pop, " + c["name"] + " card in"))
    elif c["type"] in ("bubble", "pricetag", "spark", "videocard", "post", "gauge"):   # practical overlays on the A-roll (revision 3)
        cues.append(dict(kind="pop_soft", t=t0 + 1 / 25 - info["pop_soft"]["peak_at"], track=3, why="pop, " + c["name"] + " in"))
    elif c["type"] == "cta":
        cues.append(dict(kind="pop_soft", t=t0 + 12 / 25 - info["pop_soft"]["peak_at"], track=3, why="pop, " + c["name"] + " arrow circle"))
for q in cues:
    q["t"] = max(0.0, round(q["t"] * 25) / 25); q["file"] = info[q["kind"]]["file"]; q["dur"] = round(info[q["kind"]]["len"], 3)
cues.sort(key=lambda q: (q["track"], q["t"]))
for a, b in zip(cues, cues[1:]):   # same track: never overlap (trim the earlier clip)
    if a["track"] == b["track"] and a["t"] + a["dur"] > b["t"]: a["dur"] = round(b["t"] - a["t"], 3)
cues.sort(key=lambda q: q["t"])
json.dump(cues, open(D + "sfx_cues.json", "w", encoding="utf-8"), indent=1)
with open(D + "sfx_log.tsv", "w", encoding="utf-8") as f:
    for q in cues: f.write("%d:%05.2f\tA%d\t%s\t%s\n" % (q["t"] // 60, q["t"] % 60, q["track"], os.path.basename(q["file"]), q["why"]))
print("cues", len(cues), {k: sum(1 for q in cues if q["kind"] == k) for k in info})
