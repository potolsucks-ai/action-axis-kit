# demo_episode.py ts te name -- A/B (current / restored) of an edit-time stretch, reference = good speech within 8 s around it
import sys, os, subprocess, wave, json, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); import restore_lib as R
V2 = "F:/Adobe PR X Claude/allegory1/V 2/"; OUT = V2 + "_review/audio_fix/"
REV = V2 + "_review/Pierre_500KContentTeam_02_V6_AROLL_REVIEW_2026-10-14.mp4"
ts, te, name = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
T0, T1 = ts - 3, te + 3
p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(T0 - 6), "-t", str(T1 - T0 + 12), "-i", REV, "-map", "0:a:0", "-ac", "1", "-ar", "48000", "-f", "f32le", "-"], capture_output=True)
X = np.frombuffer(p.stdout, np.float32).astype(np.float64); s = lambda t: int((t - (T0 - 6)) * 48000)
good = np.concatenate([X[:s(ts - 0.1)], X[s(te + 0.1):]])
Y, g = R.match(X, s(ts), s(te), R.ltas(good)); Y = Y / max(1.0, np.abs(Y).max() / 0.89)
A, B = X[s(T0):s(T1)], Y[s(T0):s(T1)]
def save(n, x):
    w = wave.open(OUT + n, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
save(name + "_A_current.wav", A); save(name + "_B_restored.wav", B); save(name + "_AB_compare.wav", np.concatenate([A, np.zeros(38400), B]))
def hf(y): L = R.ltas(y); return [round(float(10 * np.log10(L[(R.FR >= a) & (R.FR < b)].mean() / L[(R.FR >= 400) & (R.FR < 1200)].mean())), 1) for a, b in ((2000, 4000), (4000, 6000), (6000, 8000), (8000, 10000))]
print(name, "good", hf(good), "| A", hf(X[s(ts):s(te)]), "| B", hf(Y[s(ts):s(te)]), "| max gain %.1f dB" % g.max())
