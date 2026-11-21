# demo_2723.py -- listen test for 00:00:27:23: A current / B restored (match EQ) / C alternate take of the same line.
import subprocess, json, sys, os, wave
import numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import restore_lib as R
V2 = "F:/Adobe PR X Claude/allegory1/V 2/"; OUT = V2 + "_review/audio_fix/"; os.makedirs(OUT, exist_ok=True)
REV = V2 + "_review/Pierre_500KContentTeam_02_V6_AROLL_REVIEW_2026-10-14.mp4"
DLG = V2 + "footage/2026-10-05 21-44-30_dialogue_v2.mov"
def grab(path, t0, dur):
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t0), "-t", str(dur), "-i", path, "-map", "0:a:0", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True)
    return np.frombuffer(p.stdout, np.float32).astype(np.float64)
def save(name, x):
    x = np.clip(x, -1, 1); w = wave.open(OUT + name, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
    w.writeframes((x * 32767).astype(np.int16).tobytes()); w.close()
T0, T1 = 24.0, 32.6                     # edit time window around the problem
A = grab(REV, T0, T1 - T0)
# muffled stretch = clip 11 (27.44-29.84) ; good reference = clips 10 + 12-13 (from the same export)
sa, sb = int((27.44 - T0) * 48000), int((29.84 - T0) * 48000)
good = np.concatenate([A[:int((27.40 - T0) * 48000)], A[int((29.90 - T0) * 48000):]])
B, g = R.match(A, sa, sb, R.ltas(good))
print("gain dB at 2k/3k/4k/6k/8k/10k:", [round(float(g[np.argmin(abs(R.FR - f))]), 1) for f in (2000, 3000, 4000, 6000, 8000, 10000)])
B = B / max(1.0, np.abs(B).max() / 0.89)   # keep the peak under -1 dBFS
# C: the same line from the earlier take (source 79.43-81.74 "I've been a creative a manager and") spliced over clip 11's words
C = A.copy(); alt = grab(DLG, 79.33, 2.55)
w0 = int((27.52 - T0) * 48000); L = min(len(alt), sb - w0 + int(0.05 * 48000))
fade = np.linspace(0, 1, 960)
seg = alt[:L].copy(); seg[:960] *= fade; seg[-960:] *= fade[::-1]
C[w0:w0 + L] = C[w0:w0 + L] * 0 + seg
C[w0 - 960:w0] *= fade[::-1]
save("2723_A_current.wav", A); save("2723_B_restored.wav", B); save("2723_C_alt_take.wav", C)
gap = np.zeros(int(0.8 * 48000)); save("2723_ABC_compare.wav", np.concatenate([A, gap, B, gap, C]))
for nm, y in (("A", A), ("B", B), ("C", C)):
    print(nm, "HF 4-10k vs 400-1.2k over the clip-11 part: %.1f dB" % (10 * np.log10(R.ltas(y[sa:sb])[(R.FR >= 4000) & (R.FR < 10000)].mean() / R.ltas(y[sa:sb])[(R.FR >= 400) & (R.FR < 1200)].mean())))
