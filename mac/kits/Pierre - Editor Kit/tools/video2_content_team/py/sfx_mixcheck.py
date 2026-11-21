"""sfx_mixcheck.py : offline check of the SFX levels against the dialogue. Rebuilds the edited dialogue from the source (timeline_actual 'a'
clips) and the SFX bus from sfx_plan.json (same gains as in Premiere), then reports per section the SFX loudness vs the dialogue
(400 ms windows) and writes a hook preview mix (_review/sfx_hook_preview.wav, 0-96 s)."""
import json, subprocess, numpy as np, wave
D = "F:/Adobe PR X Claude/allegory1/V 2/_pipeline/data/"; SR = 24000
def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32)
T = json.load(open(D + "timeline_actual.json", encoding="utf-8"))
src = load("F:/Adobe PR X Claude/allegory1/V 2/footage/2026-10-05 21-44-30_dialogue_v7.mov")
N = int(T["end"] * SR) + SR; dia = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
for a in T["a"]:
    s0, e0, si = a[0], a[1], a[2]; n = int((e0 - s0) * SR); i0 = int(si * SR); o = int(s0 * SR)
    seg = src[i0:i0 + n]; dia[o:o + len(seg)] += seg
P = json.load(open(D + "sfx_plan.json")); cache = {}
for c in P:
    if c["local"] not in cache: cache[c["local"]] = load(c["local"])
    x = cache[c["local"]][int(c["src_in"] * SR): int((c["src_in"] + c["len"]) * SR)] * (10 ** (c["gain"] / 20))
    o = int(c["start"] * SR); sfx[o:o + len(x)] += x[:max(0, N - o)]
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
W = int(0.4 * SR); nw = N // W
dw = np.array([db(dia[i * W:(i + 1) * W]) for i in range(nw)]); sw = np.array([db(sfx[i * W:(i + 1) * W]) for i in range(nw)])
speech = dw > -40
print("dialogue RMS (speech windows) %.1f dB" % np.median(dw[speech]))
for name, a, b in [("hook", 0, 96.08), ("body", 96.08, T["end"])]:
    m = (np.arange(nw) * 0.4 >= a) & (np.arange(nw) * 0.4 < b) & (sw > -70)
    d = sw[m] - np.median(dw[speech])
    print("%s: SFX windows %d  SFX vs dialogue: median %.1f dB, 95th pct %.1f dB, max %.1f dB" % (name, m.sum(), np.median(d), np.percentile(d, 95), d.max()))
loud = [(i * 0.4, sw[i] - dw[i]) for i in range(nw) if sw[i] > -70 and speech[i] and sw[i] - dw[i] > -6]
print("windows where SFX is within 6 dB of the speech under it:", len(loud), [("%.1f" % t, "%.1f" % v) for t, v in loud[:12]])
mix = dia + sfx; seg = mix[:int(96.08 * SR)]; seg = seg / max(1e-6, np.abs(seg).max()) * 0.9
with wave.open("F:/Adobe PR X Claude/allegory1/V 2/_review/sfx_hook_preview.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((seg * 32767).astype(np.int16).tobytes())
json.dump([[i * 0.4, float(sw[i]), float(dw[i])] for i in range(nw) if sw[i] > -70], open(D + "sfx_levels.json", "w"))
